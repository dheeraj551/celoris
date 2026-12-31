"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Gift, Share2, Users } from "lucide-react";

interface CreatorReferralCardProps {
  compact?: boolean;
}

const SITE_URL = "https://celorisdesigns.com";

export function CreatorReferralCard({ compact = false }: CreatorReferralCardProps) {
  const [signedIn, setSignedIn] = useState(false);
  const [referralCode, setReferralCode] = useState<string>("");
  const [invitedCount, setInvitedCount] = useState(0);
  const [creditsEarned, setCreditsEarned] = useState(0);
  const [copied, setCopied] = useState(false);
  const [claimBanner, setClaimBanner] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    // 1. Capture ?ref= from URL if present
    try {
      const urlRef = new URLSearchParams(window.location.search).get("ref");
      if (urlRef && urlRef.length > 8) {
        localStorage.setItem("celoris_pending_ref", urlRef);
      }
    } catch {}

    // 2. Fetch current user's referral stats & auto-claim any pending referral
    (async () => {
      try {
        const res = await fetch("/api/referrals");
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!active) return;

        setSignedIn(!!data.signedIn);
        setReferralCode(data.referralCode || "");
        setInvitedCount(Number(data.invitedCount || 0));
        setCreditsEarned(Number(data.creditsEarned || 0));

        if (data.signedIn && !data.hasClaimedReferral) {
          let pendingRef: string | null = null;
          try {
            pendingRef = localStorage.getItem("celoris_pending_ref");
          } catch {}

          if (pendingRef && pendingRef !== data.referralCode) {
            const claimRes = await fetch("/api/referrals", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ref: pendingRef }),
            });
            const claimJson = await claimRes.json().catch(() => ({}));
            try {
              localStorage.removeItem("celoris_pending_ref");
            } catch {}
            if (active && claimJson?.success && claimJson?.creditsAwarded > 0) {
              setClaimBanner(`+${claimJson.creditsAwarded} Welcome Referral Credits added to your wallet!`);
            }
          }
        }
      } catch {}
    })();

    return () => {
      active = false;
    };
  }, []);

  const referralUrl = referralCode ? `${SITE_URL}/community/contests?ref=${referralCode}` : "";
  const seatsProgress = Math.min(2, invitedCount % 2 === 0 && invitedCount > 0 ? 2 : invitedCount % 2);
  const progressPct = Math.min(100, (seatsProgress / 2) * 100);

  const handleCopy = () => {
    if (!referralUrl) return;
    navigator.clipboard?.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappShareUrl = referralUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        `Join me on Celoris (India's AI Creator Studio & Remote Job Center) and we both get +250 FREE Credits! 🎁\n\nUse my invite link:\n${referralUrl}`
      )}`
    : "";

  return (
    <div
      className={`rounded-3xl border border-[#FACC15]/25 bg-gradient-to-br from-[#0e1218] via-[#0a0d14] to-[#06130f] ${
        compact ? "p-5" : "p-6 sm:p-7"
      } shadow-[0_18px_50px_rgba(0,0,0,0.55)] relative overflow-hidden`}
    >
      <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#FACC15]/10 blur-[70px]" />

      <div className="relative z-10 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FACC15]/15 border border-[#FACC15]/30 text-[#FDE68A] text-[10px] font-mono font-bold uppercase tracking-wider">
              <Gift className="w-3 h-3" />
              <span>+250 Credits Each</span>
            </div>
            <h4 className={`${compact ? "text-sm" : "text-lg sm:text-xl"} font-extrabold text-white leading-snug`}>
              Invite 2 Creators → Free 500-Cr Contest Seat
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Share your link. Every friend who joins gets <strong className="text-emerald-300">+250 Credits</strong> and you earn <strong className="text-[#FACC15]">+250 Credits</strong> instantly.
            </p>
          </div>
        </div>

        {claimBanner && (
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold">
            🎉 {claimBanner}
          </div>
        )}

        {/* Stats & 2-Invite Progress */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1">
              <Users className="w-3 h-3 text-emerald-400" />
              Friends Invited
            </div>
            <div className="text-xl font-black text-white font-mono mt-0.5">{invitedCount}</div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
              Credits Earned
            </div>
            <div className="text-xl font-black text-[#FACC15] font-mono mt-0.5">
              +{creditsEarned}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-neutral-300">Free 500-Cr Contest Seat Progress</span>
            <span className="font-mono text-[#d9ff00]">{seatsProgress} / 2 invites</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FACC15] via-[#d9ff00] to-emerald-400 transition-all duration-500"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Copy & Share Actions */}
        {signedIn && referralUrl ? (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl px-3 py-2">
              <span className="text-[11px] font-mono text-neutral-300 truncate flex-1 select-all">
                {referralUrl}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FACC15] to-[#d9ff00] hover:brightness-110 text-black text-xs font-black transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Link Copied!" : "Copy Invite Link"}</span>
              </button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-300 text-xs font-bold transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <a
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-colors"
          >
            Sign in to get your personal +250 Cr invite link
          </a>
        )}
      </div>
    </div>
  );
}
