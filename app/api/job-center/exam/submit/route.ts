import { NextResponse, after } from 'next/server'
import { GoogleGenAI, Type } from '@google/genai'
import { createRouteClient } from '@/lib/supabase-server'
import { createSupabaseClientForServer } from '@/lib/supabase-client'
import { PREBUILT_EXAMS } from '@/components/skillverify/data/mockData'
import { getEntitlements } from '@/lib/plans'
import { generateInterviewCode, sendCandidateInterviewCodeEmail } from '@/lib/interview-code'
import { emailLayout, fieldRows, sendSupportEmail } from '@/lib/support-mail'

// Authoritative, server-side grading + XP/badge issuance for the Job
// Center's in-app anti-cheat exams (components/skillverify/*).
//
// Previously, components/skillverify/components/AntiCheatExamModal.tsx
// graded the whole exam in the browser (MCQs against the answer key that
// ships in the client bundle, plus a scenario score fetched mid-flow) and
// App.tsx wrote the resulting XP/badge straight to Supabase from the
// client using its own local state as the source of truth. Since
// current_xp / level directly gate access to Certified Roles (real,
// higher-paying freelance work), that meant a candidate could open
// devtools and either edit local state before the "sync" fired, or call
// supabase.from('job_center_progress').update(...) /
// .from('job_center_badges').insert(...) directly — no exam attempt
// required at all. See the job_center_ranking_integrity_fix migration for
// the RLS side of this fix (those direct client writes are no longer
// permitted); this route is the only remaining way XP/badges get written
// for an in-app exam, and it recomputes everything itself rather than
// trusting the request body's score/passed/xpEarned/badge fields.
//
// This mirrors the pattern already used correctly elsewhere in this same
// codebase for the public candidate-invite flow (app/api/exam/submit,
// app/api/exam/evaluate) — same idea, adapted to also be authenticated and
// to write into job_center_progress / job_center_badges instead of
// exam_candidate_submissions.
//
// Known remaining limitation (flagged, not fixed here): PREBUILT_EXAMS —
// including correctAnswerIndex — is still imported directly into the
// client bundle for the in-app exam UI (ExamsHub / AntiCheatExamModal), so
// a candidate who digs through devtools can still find the answer key
// before answering. This route closes the bigger, trivially-exploitable
// hole (forging a result, or writing XP/a badge without the server ever
// re-grading anything); it does not hide the answer key itself. Doing that
// fully means changing the in-app exam flow to fetch questions without
// answers the way the public candidate page already does — a larger,
// separate change that's a reasonable next step, not done silently here.
//
// Attempts (Sept 2026): every submission must belong to an attempt started
// through /api/job-center/exam/attempts (one attempt per exam every N days,
// N from the member's plan). The attempt is claimed atomically, so the same
// attempt can't be submitted twice, and it must arrive within the exam's time
// limit (+ a short grace). The exam's XP reward is paid only the first time
// someone passes an exam; a retake that scores higher just updates the badge.

let aiClient: GoogleGenAI | null = null
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || ''
    aiClient = new GoogleGenAI({ apiKey })
  }
  return aiClient
}

async function gradeScenarioAnswer(question: string, answer: string, skillName: string) {
  if (!answer || !answer.trim()) {
    return { score: 0, feedback: 'No answer submitted.' }
  }
  try {
    const ai = getAI()
    const prompt = `You are a strict, senior hiring examiner for the skill "${skillName}".
Question: "${question}"
Candidate's answer: "${answer}"

Score the answer 0-100 for technical/professional soundness and judgment. Be strict — this is a hiring screen, not a class assignment. Give one short sentence of feedback.`

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            feedback: { type: Type.STRING },
          },
          required: ['score', 'feedback'],
        },
      },
    })

    const parsed = JSON.parse(response.text || '{}')
    const score = Math.max(0, Math.min(100, Number(parsed.score) || 0))
    return { score, feedback: parsed.feedback || '' }
  } catch (error) {
    console.error('Job Center scenario grading error:', error)
    // Fail closed on score (0) rather than silently passing a candidate
    // because the AI grader errored, but don't block the whole submission.
    return { score: 0, feedback: 'Automated grading unavailable for this answer.' }
  }
}

export async function POST(request: Request) {
  try {
    const routeClient = await createRouteClient()
    const {
      data: { user },
    } = await routeClient.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const { examId, attemptId, answers, timeSpentSeconds, violationsCount } = body as {
      examId?: string
      attemptId?: string
      answers?: Record<string, number | string>
      timeSpentSeconds?: number
      violationsCount?: number
    }

    if (!examId || !answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'examId and answers are required' }, { status: 400 })
    }

    const exam = PREBUILT_EXAMS.find((e) => e.id === examId)
    if (!exam) {
      return NextResponse.json({ error: 'Exam not found' }, { status: 404 })
    }

    const supabase = createSupabaseClientForServer()

    // The attempt this submission belongs to.
    if (!attemptId || typeof attemptId !== 'string') {
      return NextResponse.json(
        { error: 'This exam session has expired. Please refresh the page and start the exam again.' },
        { status: 409 }
      )
    }
    const { data: attempt } = await (supabase as any)
      .from('job_center_exam_attempts')
      .select('id, status, started_at')
      .eq('id', attemptId)
      .eq('user_id', user.id)
      .eq('exam_id', exam.id)
      .maybeSingle()
    if (!attempt || attempt.status !== 'started') {
      return NextResponse.json({ error: 'This attempt has already been submitted or closed.' }, { status: 409 })
    }
    const deadline = Date.parse(attempt.started_at) + (exam.timeLimitMinutes + 3) * 60_000
    if (Date.now() > deadline) {
      await (supabase as any)
        .from('job_center_exam_attempts')
        .update({ status: 'abandoned', finished_at: new Date().toISOString() })
        .eq('id', attempt.id)
        .eq('status', 'started')
      return NextResponse.json({ error: 'Time ran out for this attempt, so it could not be graded.' }, { status: 410 })
    }

    // strikeCount is client-reported anti-cheat telemetry (tab switches,
    // window blur, clipboard use) — that stays an accepted, existing
    // limitation of browser-only proctoring. What we don't do anymore is
    // also trust the client's claimed honorScore/score/xpEarned/badge; all
    // of those are recomputed here from strikes + the raw per-question
    // answers.
    const strikes = Math.max(0, Math.min(3, Math.round(Number(violationsCount) || 0)))
    const honorScore = strikes > 0 ? Math.max(20, 100 - strikes * 25) : 100

    let mcqCorrect = 0
    let mcqTotal = 0
    let scenarioScoreSum = 0
    let scenarioCount = 0
    let lastScenarioFeedback = ''

    for (const q of exam.questions) {
      const candidateAnswer = (answers as Record<string, number | string>)[q.id]
      if (q.type === 'mcq') {
        mcqTotal += 1
        if (typeof candidateAnswer === 'number' && candidateAnswer === q.correctAnswerIndex) {
          mcqCorrect += 1
        }
      } else {
        scenarioCount += 1
        const { score, feedback } = await gradeScenarioAnswer(
          q.question,
          typeof candidateAnswer === 'string' ? candidateAnswer : '',
          exam.skillName
        )
        scenarioScoreSum += score
        lastScenarioFeedback = feedback
      }
    }

    const mcqPercent = mcqTotal > 0 ? (mcqCorrect / mcqTotal) * 100 : null
    const scenarioPercent = scenarioCount > 0 ? scenarioScoreSum / scenarioCount : null

    let finalScore: number
    if (mcqPercent !== null && scenarioPercent !== null) {
      const mcqWeight = mcqTotal / exam.questions.length
      const scenarioWeight = scenarioCount / exam.questions.length
      finalScore = Math.round(mcqPercent * mcqWeight + scenarioPercent * scenarioWeight)
    } else if (mcqPercent !== null) {
      finalScore = Math.round(mcqPercent)
    } else {
      finalScore = Math.round(scenarioPercent ?? 0)
    }

    const passed = finalScore >= exam.passingScorePercent && strikes < 3

    // Already certified for this exam? Then a retake doesn't pay the XP again.
    const { data: existingBadge } = await supabase
      .from('job_center_badges')
      .select('id, score, interview_code, verification_hash')
      .eq('user_id', user.id)
      .eq('badge_title', exam.badgeTitle)
      .maybeSingle()
    const xpEarned = passed ? (existingBadge ? 0 : exam.xpReward) : 35

    // Claim the attempt — only one submission per attempt can get past this.
    const { data: claimed } = await (supabase as any)
      .from('job_center_exam_attempts')
      .update({
        status: 'submitted',
        finished_at: new Date().toISOString(),
        score: finalScore,
        passed,
        xp_awarded: xpEarned,
      })
      .eq('id', attempt.id)
      .eq('status', 'started')
      .select('id')
    if (!claimed || claimed.length === 0) {
      return NextResponse.json({ error: 'This attempt has already been submitted.' }, { status: 409 })
    }

    const { data: existingProgress } = await supabase
      .from('job_center_progress')
      .select('current_xp, honor_score')
      .eq('id', user.id)
      .maybeSingle()

    const nextXP = (existingProgress?.current_xp ?? 0) + xpEarned
    const nextHonor = existingProgress ? Math.round((existingProgress.honor_score + honorScore) / 2) : honorScore

    await supabase.from('job_center_progress').upsert({
      id: user.id,
      current_xp: nextXP,
      honor_score: nextHonor,
      updated_at: new Date().toISOString(),
    })

    let badgeEarned: any = undefined
    let interviewCode: string | undefined = existingBadge?.interview_code || undefined

    if (passed) {
      if (!interviewCode) {
        interviewCode = generateInterviewCode()
      }

      let badgeRow: any = null
      let badgeError: any = null
      if (existingBadge) {
        const updatePayload: Record<string, any> = {}
        if (finalScore > (existingBadge.score ?? 0)) {
          updatePayload.score = finalScore
          updatePayload.proctor_score = honorScore
          updatePayload.earned_date = new Date().toISOString()
        }
        if (!existingBadge.interview_code) {
          updatePayload.interview_code = interviewCode
        }
        if (Object.keys(updatePayload).length > 0) {
          const res = await supabase
            .from('job_center_badges')
            .update(updatePayload)
            .eq('id', existingBadge.id)
            .select('*')
            .single()
          badgeRow = res.data
          badgeError = res.error
        } else {
          const res = await supabase
            .from('job_center_badges')
            .select('*')
            .eq('id', existingBadge.id)
            .single()
          badgeRow = res.data
          badgeError = res.error
        }
      } else {
        const randomHash = Math.random().toString(36).substring(2, 6).toUpperCase()
        const verificationHash = `SV-2026-${exam.skillName.substring(0, 4).toUpperCase()}-${randomHash}`
        const res = await supabase
          .from('job_center_badges')
          .upsert(
            {
              user_id: user.id,
              badge_title: exam.badgeTitle,
              skill_name: exam.skillName,
              industry: exam.industry,
              verification_hash: verificationHash,
              interview_code: interviewCode,
              score: finalScore,
              proctor_score: honorScore,
              badge_color: exam.badgeColor,
              earned_date: new Date().toISOString(),
            },
            { onConflict: 'user_id,badge_title' }
          )
          .select('*')
          .single()
        badgeRow = res.data
        badgeError = res.error
      }

      if (badgeError) {
        console.error('Job Center badge save error:', badgeError)
      }

      if (badgeRow) {
        interviewCode = badgeRow.interview_code || interviewCode
        badgeEarned = {
          id: badgeRow.id,
          badgeTitle: badgeRow.badge_title,
          skillName: badgeRow.skill_name,
          industry: badgeRow.industry,
          verificationHash: badgeRow.verification_hash,
          interviewCode,
          earnedDate: 'Just now',
          score: badgeRow.score,
          proctorScore: badgeRow.proctor_score,
          badgeColor: badgeRow.badge_color,
        }
      }

      // Send the candidate their instant Interview Code via Brevo + notify support@celorisdesigns.com
      const issuedCode = interviewCode
      const issuedHash = badgeRow?.verification_hash || existingBadge?.verification_hash || ''
      after(async () => {
        try {
          const [{ data: u }, { data: p }] = await Promise.all([
            supabase.from('users').select('full_name, email').eq('id', user.id).maybeSingle(),
            supabase.from('profiles').select('full_name, name, contact').eq('id', user.id).maybeSingle(),
          ])
          const candidateName = u?.full_name || p?.full_name || p?.name || user.user_metadata?.full_name || 'Celoris Candidate'
          const candidateEmail = u?.email || user.email || ''

          if (candidateEmail && issuedCode) {
            await sendCandidateInterviewCodeEmail({
              toEmail: candidateEmail,
              toName: candidateName,
              interviewCode: issuedCode,
              contextTitle: `You Passed: ${exam.badgeTitle}`,
              contextSubtitle: `Congratulations! Your proctored skill assessment (${exam.title}) is verified and Certified Roles in ${exam.industry} are now unlocked.`,
              score: finalScore,
              verificationHash: issuedHash,
              ctaLabel: 'Apply to Unlocked Roles →',
            })
          }

          const rows = fieldRows([
            ['Interview Code', issuedCode],
            ['Exam Passed', exam.title],
            ['Verified Badge', exam.badgeTitle],
            ['Score / Honor', `${finalScore}% · Honor ${honorScore}%`],
            ['Verification Hash', issuedHash],
            ['Candidate', candidateName],
            ['Email', candidateEmail, { href: candidateEmail ? `mailto:${candidateEmail}` : undefined }],
            ['Phone', p?.contact],
          ])
          await sendSupportEmail({
            subject: `Exam Passed (${issuedCode}): ${exam.badgeTitle} — ${candidateName}`,
            html: emailLayout(
              'Job Center Exam Passed — Interview Code Issued',
              `${candidateName} passed "${exam.title}" (${finalScore}%) and received instant Interview Code ${issuedCode}.`,
              rows
            ),
            replyTo: candidateEmail,
          })
        } catch (mailErr) {
          console.error('Exam pass interview code email error:', mailErr)
        }
      })
    }

    // When the next attempt at this exam opens (for the result screen).
    let nextAttemptAt: string | null = null
    try {
      const ent = await getEntitlements(supabase as any, user.id)
      nextAttemptAt = new Date(Date.parse(attempt.started_at) + ent.features.exam_retake_days * 86_400_000).toISOString()
    } catch {
      // Not critical for the result.
    }

    return NextResponse.json({
      success: true,
      result: {
        id: `result-${Date.now()}`,
        examId: exam.id,
        examTitle: exam.title,
        skillName: exam.skillName,
        date: new Date().toLocaleDateString(),
        score: finalScore,
        passed,
        timeSpentSeconds: Number(timeSpentSeconds) || 0,
        honorScore,
        violationsCount: strikes,
        badgeEarned,
        interviewCode: passed ? interviewCode : undefined,
        xpEarned,
        detailedFeedback: lastScenarioFeedback || undefined,
        nextAttemptAt,
        alreadyCertified: !!existingBadge,
      },
      progress: {
        currentXP: nextXP,
        honorScore: nextHonor,
      },
    })
  } catch (error: any) {
    console.error('Job Center exam submit error:', error)
    return NextResponse.json({ error: error.message || 'Failed to submit exam' }, { status: 500 })
  }
}
