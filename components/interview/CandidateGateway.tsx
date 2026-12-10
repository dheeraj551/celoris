"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  KeyRound,
  Laptop,
  Lock,
  Mic,
  ShieldCheck,
  User,
  Video,
  VideoOff,
  Wifi,
  AlertCircle,
} from "lucide-react";

function extractRoomCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  // If candidate pastes a full URL like https://celorisdesigns.com/interviews/ABC-123, extract the last path segment
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const last = parts[parts.length - 1] || "";
      return decodeURIComponent(last).trim();
    }
  } catch {
    // Fall through to raw code
  }
  return trimmed.replace(/\s+/g, "-");
}

export function CandidateGateway() {
  const router = useRouter();
  const [meetingCode, setMeetingCode] = useState("");
  const [candidateName, setCandidateName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  // Local camera & mic pre-check state
  const [testingMedia, setTestingMedia] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopMediaTest = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setTestingMedia(false);
    setMicLevel(0);
  };

  useEffect(() => {
    return () => {
      stopMediaTest();
    };
  }, []);

  const startMediaTest = async () => {
    setMediaError(null);
    if (testingMedia) {
      stopMediaTest();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 360, facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      setTestingMedia(true);
      setMediaReady(true);

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);

      // Lightweight mic level meter
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;
          setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (err: any) {
      setMediaError(
        err?.name === "NotAllowedError"
          ? "Camera or microphone access was blocked. Allow permissions in your browser address bar and try again."
          : "Could not access camera or microphone. Check that no other app is using them."
      );
      stopMediaTest();
    }
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const code = extractRoomCode(meetingCode);
    if (!code || code.length < 3) {
      setError("Please enter the unique interview code provided in your invitation.");
      return;
    }

    stopMediaTest();
    setJoining(true);

    const params = new URLSearchParams();
    params.set("role", "candidate");
    if (candidateName.trim()) {
      params.set("name", candidateName.trim());
    }

    router.push(`/interviews/${encodeURIComponent(code)}?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#05070A] text-white flex flex-col font-sans relative overflow-x-clip selection:bg-emerald-500/30">
      {/* Subtle studio ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 20% 10%, rgba(16,185,129,0.12), transparent 42%), radial-gradient(circle at 85% 90%, rgba(250,204,21,0.06), transparent 40%)",
        }}
      />

      {/* Minimalist Official Gateway Header — No Nav Clutter, No Sales Links */}
      <header className="relative z-10 border-b border-white/[0.08] bg-[#05070A]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/celoris-logo.png"
              alt="Celoris"
              className="h-7 sm:h-8 w-auto object-contain"
            />
            <span className="h-4 w-px bg-white/[0.14]" />
            <span className="text-xs sm:text-sm font-semibold tracking-tight text-zinc-300">
              Interview Gateway
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-semibold text-emerald-300">
            <Lock className="w-3 h-3" />
            <span>Private Candidate Session</span>
          </div>
        </div>
      </header>

      {/* Main Centered Candidate Gateway */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Join Interview Form Card (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl border border-white/[0.09] bg-[#0A0E14] p-6 sm:p-9 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-[11px] font-semibold text-emerald-300 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Celoris Hiring &amp; Assessment Room
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.12]">
              Welcome to your interview.
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-zinc-400 leading-relaxed max-w-xl">
              Enter the unique interview code shared with you by the Celoris hiring team to join
              your private session. No account or software download is required.
            </p>

            <form onSubmit={handleJoin} className="mt-7 space-y-5">
              {/* Unique Code Input */}
              <div>
                <label
                  htmlFor="interview-code"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2"
                >
                  Unique Interview Code *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-emerald-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="interview-code"
                    type="text"
                    required
                    autoFocus
                    autoComplete="off"
                    value={meetingCode}
                    onChange={(e) => {
                      setMeetingCode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter your code (e.g. CEL-8492)"
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#05070A] border border-white/[0.12] focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-base font-mono font-semibold text-white placeholder:text-zinc-500 placeholder:font-sans placeholder:font-normal outline-none transition-all"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  You can paste either the code itself or the full interview link from your invite.
                </p>
              </div>

              {/* Candidate Display Name */}
              <div>
                <label
                  htmlFor="candidate-name"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2"
                >
                  Your Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="candidate-name"
                    type="text"
                    autoComplete="name"
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="How your interviewer will see your name"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#05070A] border border-white/[0.1] focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 text-sm text-white placeholder:text-zinc-500 outline-none transition-all"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs text-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={joining}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#FACC15] hover:bg-[#fde047] disabled:opacity-60 text-black font-black text-sm sm:text-base tracking-tight transition-all shadow-[0_0_28px_rgba(250,204,21,0.22)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{joining ? "Entering Interview Room..." : "Join Interview Room"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Where to get your code */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] space-y-2.5 text-xs text-zinc-400">
              <div className="flex items-center gap-2 text-zinc-200 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Where do I get my unique interview code?</span>
              </div>
              <ul className="space-y-1.5 pl-6 list-disc marker:text-emerald-400 leading-relaxed">
                <li>
                  <strong className="text-zinc-200">Certified Roles:</strong> Your unique code is
                  issued after you clear the certification exam under{" "}
                  <a
                    href="/job-center"
                    className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
                  >
                    Celoris Job Center
                  </a>
                  .
                </li>
                <li>
                  <strong className="text-zinc-200">Public Jobs:</strong> Your unique code is
                  provided directly by <strong className="text-zinc-200">Celoris Support</strong>{" "}
                  once your interview slot is confirmed.
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT: Instructions & Pre-Flight Device Check (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Step-by-Step Guide */}
            <div className="rounded-3xl border border-white/[0.08] bg-[#0A0E14] p-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4">
                How to Join
              </h2>
              <ol className="space-y-4">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">Enter your unique code</p>
                    <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                      Use the code received after clearing your Job Center certified exam, or the
                      code shared by Celoris Support for public jobs.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Allow camera &amp; microphone
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                      Click <strong className="text-zinc-200">Allow</strong> when your browser asks
                      for camera and mic access.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">Stay in the room</p>
                    <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                      If you arrive early, keep the tab open — your interviewer will connect at your
                      scheduled time.
                    </p>
                  </div>
                </li>
              </ol>
            </div>

            {/* Interactive Camera & Mic Pre-Check */}
            <div className="rounded-3xl border border-white/[0.08] bg-[#0A0E14] p-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-200">
                    Quick Device Check
                  </h2>
                </div>
                {mediaReady && !mediaError && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Ready
                  </span>
                )}
              </div>

              {testingMedia ? (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-white/[0.1]">
                    <video
                      ref={videoRef}
                      muted
                      playsInline
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <div className="flex-1 h-2 rounded-full bg-white/[0.08] overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 transition-all duration-75"
                        style={{ width: `${Math.max(6, micLevel)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-zinc-400 shrink-0">Speak to test</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-400 leading-relaxed mb-3">
                  Verify your camera and microphone before entering so your interview starts
                  smoothly.
                </p>
              )}

              {mediaError && (
                <div className="mt-2 mb-3 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-[11px] text-red-200">
                  {mediaError}
                </div>
              )}

              <button
                type="button"
                onClick={startMediaTest}
                className="mt-3 w-full py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {testingMedia ? (
                  <>
                    <VideoOff className="w-3.5 h-3.5 text-zinc-300" />
                    Stop Camera Preview
                  </>
                ) : (
                  <>
                    <Video className="w-3.5 h-3.5 text-emerald-400" />
                    Test Camera &amp; Microphone
                  </>
                )}
              </button>

              {/* Quick Checklist */}
              <div className="mt-4 pt-4 border-t border-white/[0.07] grid grid-cols-2 gap-2.5 text-[11px] text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <Laptop className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>Chrome / Edge / Safari</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  <span>Stable internet</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] py-4 px-4 text-center text-[11px] text-zinc-500">
        Celoris Designs LLP · Internal Candidate Interview Gateway · End-to-End Encrypted
      </footer>
    </div>
  );
}
