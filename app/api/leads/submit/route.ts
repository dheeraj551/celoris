import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import { maskContactInfo } from '@/lib/contact-shield';

function hasRealLetters(val: string, minLetters = 2): boolean {
  const letters = val.replace(/[^a-zA-Z]/g, '');
  return letters.length >= minLetters;
}

function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  // Reject obvious repeated-digit or sequential junk
  if (/^(\d)\1{7,}$/.test(digits)) return false;
  if ('01234567890123456789'.includes(digits) || '98765432109876543210'.includes(digits)) return false;
  // Valid 10-digit Indian mobile (6-9xxxxxxxxx) or +91 10-digit Indian mobile
  if (/^[6-9]\d{9}$/.test(digits)) return true;
  if (/^91[6-9]\d{9}$/.test(digits)) return true;
  // Valid international number explicitly prefixed with '+' (10-15 digits)
  if (raw.trim().startsWith('+') && digits.length >= 10 && digits.length <= 15) return true;
  return false;
}

function isValidEmail(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      phone,
      email,
      contact,
      course,
      mode,
      location,
      requirement,
      budget,
      source,
    } = body;

    const cleanName = (name || '').toString().trim();
    const cleanCourse = (course || 'General Inquiry').toString().trim();
    const rawRequirement = (requirement || '').toString().trim();

    if (!cleanName || (!phone && !email && !contact)) {
      return NextResponse.json(
        { error: 'Name and contact information are required' },
        { status: 400 }
      );
    }

    if (!hasRealLetters(cleanName, 2) || cleanName.length > 100) {
      return NextResponse.json(
        { error: 'Please enter a valid full name.' },
        { status: 400 }
      );
    }

    if (!hasRealLetters(cleanCourse, 3) || cleanCourse.length > 150) {
      return NextResponse.json(
        { error: 'Please enter a valid course or subject name.' },
        { status: 400 }
      );
    }

    // Determine contact fields intelligently
    const rawContact = (contact || phone || email || '').toString().trim();
    let parsedPhone = phone ? phone.toString().trim() : null;
    let parsedEmail = email ? email.toString().trim().toLowerCase() : null;

    if (!parsedEmail && rawContact.includes('@')) {
      const emailMatch = rawContact.match(/[\w.-]+@[\w.-]+\.\w+/);
      if (emailMatch) parsedEmail = emailMatch[0].toLowerCase();
    }

    if (!parsedPhone) {
      const phoneDigits = rawContact.replace(/\D/g, '');
      if (phoneDigits.length >= 10) {
        parsedPhone = rawContact;
      } else if (!rawContact.includes('@')) {
        parsedPhone = rawContact;
      }
    }

    // Validate contact information (must have a valid phone OR valid email)
    const phoneOk = parsedPhone ? isValidPhone(parsedPhone) : false;
    const emailOk = parsedEmail ? isValidEmail(parsedEmail) : false;
    if (!phoneOk && !emailOk) {
      return NextResponse.json(
        { error: 'Please provide a valid 10-digit Indian mobile number (starting with 6–9) or a valid email address.' },
        { status: 400 }
      );
    }
    if (parsedPhone && !phoneOk) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number (or include country code with +).' },
        { status: 400 }
      );
    }
    if (parsedEmail && !emailOk) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const shieldedRequirement = maskContactInfo(rawRequirement);
    if (rawRequirement && (shieldedRequirement === '[Phone Number Shielded]' || /^\d+$/.test(rawRequirement))) {
      return NextResponse.json(
        { error: 'Please describe what you would like to learn instead of entering only numbers.' },
        { status: 400 }
      );
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      'https://suaqywhmaheoansrinzw.supabase.co';
    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      '';

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auto-resolve authentic avatar_url from body or users table
    let resolvedAvatarUrl = (body.avatar_url || '').toString().trim() || null;
    if (!resolvedAvatarUrl || resolvedAvatarUrl.includes('78b7a852')) {
      try {
        const phoneDigits = (parsedPhone || '').replace(/\D/g, '').slice(-10);
        if (phoneDigits.length === 10) {
          const { data: phoneUser } = await supabase
            .from('users')
            .select('profile_pic_url')
            .ilike('phone', `%${phoneDigits}%`)
            .not('profile_pic_url', 'is', null)
            .order('created_at', { ascending: false })
            .limit(1);
          if (phoneUser?.[0]?.profile_pic_url && !phoneUser[0].profile_pic_url.includes('78b7a852')) {
            resolvedAvatarUrl = phoneUser[0].profile_pic_url;
          }
        }

        if (!resolvedAvatarUrl && name) {
          const { data: nameUser } = await supabase
            .from('users')
            .select('profile_pic_url')
            .ilike('full_name', name.toString().trim())
            .not('profile_pic_url', 'is', null)
            .order('created_at', { ascending: false })
            .limit(1);
          if (nameUser?.[0]?.profile_pic_url && !nameUser[0].profile_pic_url.includes('78b7a852')) {
            resolvedAvatarUrl = nameUser[0].profile_pic_url;
          }
        }
      } catch (_) {
        // Silently continue if lookup fails
      }
    }

    const payload = {
      name: cleanName,
      phone: parsedPhone,
      email: parsedEmail,
      contact_info: rawContact || `${parsedPhone || ''} ${parsedEmail || ''}`.trim(),
      course: cleanCourse,
      mode: (mode || 'Online').toString().trim(),
      location: location ? location.toString().trim() : null,
      requirement: shieldedRequirement,
      budget: budget ? budget.toString().trim() : null,
      source: source || 'website_learn_page',
      status: 'open',
      avatar_url: resolvedAvatarUrl,
    };

    // Rapid duplicate/spam cooldown (block identical contact submitting again within 5 minutes)
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { data: recentDup } = await supabase
      .from('leads')
      .select('id')
      .eq('contact_info', payload.contact_info)
      .gte('created_at', fiveMinAgo)
      .limit(1);
    if (recentDup && recentDup.length > 0) {
      return NextResponse.json(
        { error: 'You already submitted a learning request moments ago. Please wait a few minutes before submitting again.' },
        { status: 429 }
      );
    }

    const { data, error } = await supabase
      .from('leads')
      .insert([payload])
      .select();

    if (error) {
      console.error('Lead submission insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const savedLead = data?.[0] || payload;

    // Send email alert to admin / support asynchronously
    try {
      if (process.env.MAIL_USERNAME && process.env.MAIL_PASSWORD) {
        const transporter = nodemailer.createTransport({
          host: process.env.MAIL_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.MAIL_PORT || '587'),
          secure: false,
          auth: {
            user: process.env.MAIL_USERNAME,
            pass: process.env.MAIL_PASSWORD,
          },
          tls: { rejectUnauthorized: false },
        });

        const mailOptions = {
          from: `"Celoris Academy" <${process.env.MAIL_FROM_ADDRESS || 'support@celorisdesigns.com'}>`,
          to: 'support@celorisdesigns.com',
          subject: `🎓 New Student Lead: ${payload.name} — ${payload.course}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
              <div style="background: #059669; color: #ffffff; padding: 24px; text-align: center;">
                <h1 style="margin: 0; font-size: 20px; font-weight: bold;">New Student Learning Request</h1>
                <p style="margin: 6px 0 0; opacity: 0.9; font-size: 13px;">Posted directly to public leads table for Teach section</p>
              </div>
              <div style="padding: 24px;">
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold; width: 35%;">Student Name:</td>
                    <td style="padding: 8px 0; font-weight: bold; color: #111827;">${payload.name}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Course / Subject:</td>
                    <td style="padding: 8px 0; color: #059669; font-weight: bold;">${payload.course}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Preferred Mode:</td>
                    <td style="padding: 8px 0; color: #111827;">${payload.mode}</td>
                  </tr>
                  ${payload.location ? `
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Location:</td>
                    <td style="padding: 8px 0; color: #111827;">${payload.location}</td>
                  </tr>` : ''}
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Phone / WhatsApp:</td>
                    <td style="padding: 8px 0; color: #111827;">${payload.phone || 'Not provided'}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold;">Email:</td>
                    <td style="padding: 8px 0; color: #111827;">${payload.email || 'Not provided'}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #6b7280; font-weight: bold; vertical-align: top;">Requirement:</td>
                    <td style="padding: 8px 0; color: #374151; white-space: pre-wrap;">${payload.requirement || 'None'}</td>
                  </tr>
                </table>
                <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
                  <a href="https://celorisdesigns.com/teach/dashboard/trainer/enquiries" style="display: inline-block; background: #059669; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px;">Open Teach Enquiries Dashboard</a>
                </div>
              </div>
            </div>
          `,
          text: `New Student Learning Request\nName: ${payload.name}\nCourse: ${payload.course}\nMode: ${payload.mode}\nPhone: ${payload.phone}\nEmail: ${payload.email}\nRequirement: ${payload.requirement}`,
        };

        transporter.sendMail(mailOptions).catch((err) => console.error('Lead mail alert error:', err));
      }
    } catch (mailErr) {
      console.error('Mail setup error:', mailErr);
    }

    return NextResponse.json({ success: true, lead: savedLead }, { status: 201 });
  } catch (err: any) {
    console.error('Error submitting lead:', err);
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
