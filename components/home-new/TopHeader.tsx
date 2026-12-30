"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Video,
    Image as ImageIcon,
    Box,
    BookOpen,
    GraduationCap,
    Coffee,
    Briefcase,
    Info,
    Mail,
    Lightbulb,
    ChevronDown,
    Menu,
    Heart,
    Plus,
    LogIn,
    LogOut,
    Wallet,
    User as UserIcon,
    Sparkles,
    Cpu,
    Search,
    X,
    IndianRupee,
    ArrowLeftRight,
    Megaphone,
    Cloud,
    Trophy,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/providers/AuthProvider';
import { XpMenuRow } from '@/components/xp/XpHeaderBits';
import { cn } from '@/lib/utils';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetTrigger,
} from "@/components/ui/sheet";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { XpEvolvingAvatar, canUseCustomSocialPhoto } from "@/components/social/XpEvolvingAvatar";
import { Button } from '@/components/ui/button';
import { MandatoryPhoneModal } from '@/components/auth/MandatoryPhoneModal';

export function TopHeader({ headerContent }: { headerContent?: React.ReactNode }) {
    const pathname = usePathname();
    const { user, profile, loading, signOut } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleSignOut = async () => {
        try {
            await signOut();
            window.location.href = "/";
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    const isStudioActive = pathname.startsWith('/video-studio') || pathname.startsWith('/photolite') || pathname.startsWith('/polyvault') || pathname.startsWith('/vio-studio') || pathname.startsWith('/marketing-studio') || pathname.startsWith('/vibe-marketer') || pathname.startsWith('/genjutsu') || pathname.startsWith('/motion-swap');

    return (
        <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#08080c]/85 backdrop-blur-3xl shadow-[0_10px_30px_rgba(0,0,0,0.8),inset_0_-1px_0_rgba(255,255,255,0.06)]">
            <MandatoryPhoneModal />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">

                {/* Left: Brand Logo */}
                <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <img
                            src="/celoris-logo.png"
                            alt="Celoris Logo"
                            className="h-8 sm:h-9 w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                        />
                    </Link>
                </div>

                {/* Center: Desktop Navigation Links & Dropdowns */}
                <nav className="hidden lg:flex items-center gap-1.5">
                    {/* Creator Hub Nav Pill — Living Sonar + Liquid Emerald Shimmer */}
                    <Link
                        href="/social"
                        className={cn(
                            "relative overflow-hidden inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-300 group hover:-translate-y-0.5",
                            pathname.startsWith('/social')
                                ? "bg-emerald-500/20 border border-emerald-400/60 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.4)]"
                                : "text-emerald-200 hover:text-white bg-[#071913]/90 hover:bg-emerald-500/20 border border-emerald-400/40 hover:border-emerald-300/75 shadow-[0_0_18px_rgba(16,185,129,0.22)]"
                        )}
                        title="Creator Hub — Live Reels, Polls & Creators"
                    >
                        {/* Sweeping light shimmer */}
                        <motion.span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-emerald-300/30 to-transparent"
                            animate={{ x: ["-140%", "360%"] }}
                            transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 2.2, ease: "easeInOut" }}
                        />
                        {/* Dual-ring live sonar beacon */}
                        <span className="relative flex h-2 w-2 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 shadow-[0_0_8px_#34D399]" />
                        </span>
                        <span className="relative z-10 tracking-tight">Creator Hub</span>
                    </Link>

                    {/* Sunday Contests Nav Pill — Kinetic Gold Glint + Animated Trophy + 5K Tag */}
                    <Link
                        href="/community/contests"
                        className={cn(
                            "relative overflow-hidden inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all duration-300 group hover:-translate-y-0.5",
                            pathname.startsWith('/community/contests') || pathname.startsWith('/contests')
                                ? "bg-gradient-to-r from-[#d9ff00]/25 via-[#FACC15]/20 to-emerald-400/20 border border-[#d9ff00]/70 text-[#d9ff00] shadow-[0_0_26px_rgba(217,255,0,0.35)]"
                                : "text-[#FACC15] hover:text-black hover:bg-[#d9ff00] bg-gradient-to-r from-[#1a1707] to-[#12160a] border border-[#FACC15]/45 hover:border-[#d9ff00] shadow-[0_0_18px_rgba(250,204,21,0.18)]"
                        )}
                        title="Sunday Creative Reel Contests — Win 5,000 Credits"
                    >
                        {/* Diagonal golden sheen sweep */}
                        <motion.span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-[#d9ff00]/35 to-transparent"
                            animate={{ x: ["-140%", "380%"] }}
                            transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2.6, ease: "easeInOut" }}
                        />
                        <motion.span
                            className="relative z-10 inline-flex shrink-0"
                            animate={{ rotate: [0, -10, 10, -4, 0], scale: [1, 1.12, 1] }}
                            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
                        >
                            <Trophy className="w-3.5 h-3.5" />
                        </motion.span>
                        <span className="relative z-10 tracking-tight">Contests</span>
                        <span className="relative z-10 px-1.5 py-0.2 rounded-full bg-[#d9ff00] text-black text-[9px] font-mono font-black leading-tight group-hover:bg-black group-hover:text-[#d9ff00] transition-colors">
                            5K
                        </span>
                    </Link>

                    {/* Creative Studios Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className={cn(
                                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer select-none",
                                    isStudioActive
                                        ? "bg-blue-500/15 border border-blue-400/30 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                                        : "text-neutral-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                                )}
                            >
                                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                                <span>Studios</span>
                                <ChevronDown className="w-3 h-3 text-neutral-400" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="start"
                            className="w-72 bg-[#08090d]/95 backdrop-blur-3xl border border-white/[0.12] p-1.5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.15)] text-slate-200 z-50 mt-2"
                        >
                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/motion-swap" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#d4f634]/15 border border-[#d4f634]/30 flex items-center justify-center text-[#d4f634] shrink-0">
                                        <ArrowLeftRight className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">Motion Swap Studio</span>
                                            <span className="text-[9px] font-mono font-bold text-[#d4f634] bg-[#d4f634]/10 px-1.5 py-0.5 rounded-full">New</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Motion transfer & object swap</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/vio-studio" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#D4FF00]/15 border border-[#D4FF00]/30 flex items-center justify-center text-[#D4FF00] shrink-0">
                                        <Megaphone className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">ViO Studio</span>
                                            <span className="text-[9px] font-mono font-bold text-[#D4FF00] bg-[#D4FF00]/10 px-1.5 py-0.5 rounded-full">Marketing</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Product ads & viral content</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/video-studio" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                                        <Video className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">Video Studio</span>
                                            <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded-full">4K AI</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Timeline & generative video</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/prompt-box" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                        <Lightbulb className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">Prompt Box</span>
                                            <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">Seedance</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Copy-paste AI video &amp; image prompts</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/photolite" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                                        <ImageIcon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">PhotoLite</span>
                                            <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded-full">Retouch</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Filters, cutouts & enhancements</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/polyvault" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                        <Box className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">PolyVault</span>
                                            <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">3D Vault</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Meshes, textures & materials</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator className="bg-white/[0.08] my-1" />

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/open-psd-online" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                                        <span className="text-[10px] font-black">PSD</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">Open PSD Online</span>
                                            <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded-full">Free</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Browser Photoshop &amp; PSD layers</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/free-image-editor" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                        <Sparkles className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">Free Image Editor</span>
                                            <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">Web</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Client-side high-res photo editing</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild className="rounded-xl p-2.5 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/free-video-upscaler" className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
                                        <Cpu className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-white">AI Video Upscaler</span>
                                            <span className="text-[9px] font-mono font-bold text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded-full">4K</span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate">Private WebGPU 4K reel enhancer</p>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Learn */}
                    <Link
                        href="/learn"
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                            pathname.startsWith('/learn')
                                ? "bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                                : "text-neutral-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                        )}
                    >
                        <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Learn</span>
                    </Link>

                    {/* Teach */}
                    <Link
                        href="/teach"
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                            pathname.startsWith('/teach')
                                ? "bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                                : "text-neutral-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                        )}
                    >
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Teach</span>
                    </Link>

                    {/* Classrooms */}
                    <Link
                        href="/classrooms"
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                            pathname.startsWith('/classrooms')
                                ? "bg-purple-500/15 border border-purple-400/30 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                                : "text-neutral-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                        )}
                    >
                        <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
                        <span>Classrooms</span>
                    </Link>

                    {/* Job Center */}
                    <Link
                        href="/job-center"
                        className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                            pathname.startsWith('/job-center')
                                ? "bg-amber-500/15 border border-amber-400/30 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                                : "text-neutral-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                        )}
                    >
                        <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                        <span>Jobs</span>
                    </Link>

                    {/* Company / More Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-all duration-200 cursor-pointer select-none"
                            >
                                <span>More</span>
                                <ChevronDown className="w-3 h-3" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-48 bg-[#08090d]/95 backdrop-blur-3xl border border-white/[0.12] p-1.5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.15)] text-slate-200 z-50 mt-2"
                        >
                            <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/about" className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white">
                                    <Info className="w-3.5 h-3.5 text-blue-400" />
                                    <span>About Us</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/contact" className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white">
                                    <Mail className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Contact Us</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] cursor-pointer focus:bg-white/[0.06] transition-colors">
                                <Link href="/blog" className="flex items-center gap-2.5 text-xs text-neutral-300 hover:text-white">
                                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                                    <span>Blog & Stories</span>
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </nav>

                {/* Right: Actions, Pricing, Auth & Mobile Menu */}
                <div className="flex items-center gap-2 sm:gap-3">

                    {/* Student Mailbox Pill Button */}
                    <Link
                        href="/inbox"
                        className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-emerald-500/[0.12] border border-white/[0.08] hover:border-emerald-400/40 text-neutral-300 hover:text-emerald-200 text-xs font-medium backdrop-blur-2xl transition-all duration-200 shadow-sm cursor-pointer"
                        title="Student Mailbox (Trainer Replies & Inquiries)"
                    >
                        <Mail className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
                        <span className="hidden sm:inline tracking-tight">Mailbox</span>
                    </Link>

                    {/* Pricing Pill Button (Apple Dynamic Nano-Glass Capsule) */}
                    <Link
                        href="/pricing"
                        className="group relative hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-b from-purple-500/[0.16] to-purple-500/[0.08] hover:from-purple-500/[0.26] hover:to-purple-500/[0.16] border border-purple-400/40 hover:border-purple-300/70 text-purple-200 hover:text-white text-xs font-medium backdrop-blur-2xl shadow-[0_4px_16px_rgba(168,85,247,0.18),inset_0_1px_1px_rgba(255,255,255,0.22)] hover:shadow-[0_0_25px_rgba(168,85,247,0.45)] transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                    >
                        <div className="w-4 h-4 rounded-full bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300 group-hover:scale-110 transition-transform shadow-[0_0_8px_rgba(168,85,247,0.4)]">
                            <IndianRupee className="w-2.5 h-2.5 stroke-[2.5]" />
                        </div>
                        <span className="tracking-tight">Pricing</span>
                    </Link>

                    {/* Credits and XP live in the account menu (and the XP chip, bottom-left) to keep the bar uncluttered. */}
                    {/* Auth Status: Avatar or Sign In */}
                    {loading ? (
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 animate-pulse" />
                    ) : user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="relative h-8 w-8 rounded-full p-0 border border-white/20 hover:border-emerald-400/60 transition-all duration-300 hover:scale-105 shadow-[0_0_12px_rgba(0,0,0,0.5)] hover:shadow-[0_0_16px_rgba(16,185,129,0.35)] cursor-pointer overflow-hidden group"
                                >
                                    <div className="h-8 w-8 rounded-full overflow-hidden">
                                        <XpEvolvingAvatar
                                            lifetimeXp={(profile as any)?.lifetime_xp ?? 0}
                                            customPhotoUrl={(profile as any)?.profile_pic_url || profile?.avatar_url}
                                            allowCustomPhoto={canUseCustomSocialPhoto(profile)}
                                            alt={profile?.full_name || 'User'}
                                        />
                                    </div>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-64 bg-[#08090d]/95 backdrop-blur-3xl border border-white/[0.12] text-slate-200 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.95),inset_0_1px_1px_rgba(255,255,255,0.18)] z-50 p-2 mt-2"
                            >
                                {/* User Profile Card */}
                                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] mb-2 flex items-center gap-2.5">
                                    <div className="h-9 w-9 rounded-full overflow-hidden border border-white/15 shrink-0 shadow-sm">
                                        <XpEvolvingAvatar
                                            lifetimeXp={(profile as any)?.lifetime_xp ?? 0}
                                            customPhotoUrl={(profile as any)?.profile_pic_url || profile?.avatar_url}
                                            allowCustomPhoto={canUseCustomSocialPhoto(profile)}
                                            alt={profile?.full_name || 'User'}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-1">
                                            <p className="text-xs font-bold text-white tracking-tight truncate">
                                                {profile?.full_name || user.email?.split('@')[0]}
                                            </p>
                                            <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-400/25 px-1.5 py-0.5 rounded-full shrink-0">
                                                Active
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-neutral-400 truncate mt-0.5 font-normal">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                {/* Quick Wallet Balance */}
                                <Link
                                    href="/account/payment-settings"
                                    className="mx-0.5 mb-2 p-2 rounded-xl bg-gradient-to-r from-emerald-500/[0.10] via-teal-500/[0.06] to-transparent hover:from-emerald-500/[0.16] hover:via-teal-500/[0.10] border border-emerald-500/25 hover:border-emerald-400/40 transition-all flex items-center justify-between group/wallet cursor-pointer"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400 group-hover/wallet:scale-105 transition-transform shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                                            <IndianRupee className="w-3 h-3 stroke-[2.5]" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-neutral-400 leading-none font-medium">Wallet Credits</p>
                                            <p className="text-xs font-mono font-bold text-white leading-tight mt-0.5">
                                                ₹{profile?.wallet_balance || '0'} <span className="text-[9px] font-sans font-semibold text-emerald-400">Available</span>
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-semibold text-emerald-300 group-hover/wallet:text-white px-2 py-0.5 rounded-md bg-emerald-500/20 group-hover/wallet:bg-emerald-500/30 border border-emerald-400/30 transition-all">
                                        Manage →
                                    </span>
                                </Link>

                                {/* XP */}
                                <XpMenuRow />

                                <div className="h-[1px] bg-white/[0.08] mb-1.5" />

                                {/* Menu Items */}
                                <div className="space-y-0.5">
                                    <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] focus:bg-white/[0.06] cursor-pointer transition-colors">
                                        <Link href="/learn" className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                                <BookOpen className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-semibold text-neutral-200 group-hover:text-white block">My Courses</span>
                                                <span className="text-[10px] text-neutral-400 block -mt-0.5 font-normal">Classes &amp; curriculum</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] focus:bg-white/[0.06] cursor-pointer transition-colors">
                                        <Link href="/inbox" className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                                <Mail className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-semibold text-neutral-200 group-hover:text-white block">Student Mailbox</span>
                                                <span className="text-[10px] text-neutral-400 block -mt-0.5 font-normal">Trainer replies &amp; inquiries</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] focus:bg-white/[0.06] cursor-pointer transition-colors">
                                        <Link href="/teach" className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                                                <GraduationCap className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-semibold text-neutral-200 group-hover:text-white block">Teach</span>
                                                <span className="text-[10px] text-neutral-400 block -mt-0.5 font-normal">Instructor dashboard</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] focus:bg-white/[0.06] cursor-pointer transition-colors">
                                        <Link href="/job-center" className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                                                <Briefcase className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-semibold text-neutral-200 group-hover:text-white block">Job Center</span>
                                                <span className="text-[10px] text-neutral-400 block -mt-0.5 font-normal">Freelance gigs &amp; contracts</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] focus:bg-white/[0.06] cursor-pointer transition-colors">
                                        <Link href="/social/profile" className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                                                <UserIcon className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-semibold text-neutral-200 group-hover:text-white block">Profile</span>
                                                <span className="text-[10px] text-neutral-400 block -mt-0.5 font-normal">Creator portfolio</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem asChild className="rounded-xl p-2 hover:bg-white/[0.06] focus:bg-white/[0.06] cursor-pointer transition-colors">
                                        <Link href="/account/payment-settings" className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
                                                <Wallet className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-xs font-semibold text-neutral-200 group-hover:text-white block">Payment Settings</span>
                                                <span className="text-[10px] text-neutral-400 block -mt-0.5 font-normal">Bank, UPI &amp; GST info</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                </div>

                                <div className="h-[1px] bg-white/[0.08] my-1.5" />

                                {/* Sign Out */}
                                <DropdownMenuItem
                                    onClick={handleSignOut}
                                    className="rounded-xl p-2 text-neutral-400 hover:text-rose-300 hover:bg-rose-500/10 focus:text-rose-300 focus:bg-rose-500/10 cursor-pointer transition-colors flex items-center gap-2.5"
                                >
                                    <div className="w-7 h-7 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                                        <LogOut className="w-3.5 h-3.5" />
                                    </div>
                                    <span className="text-xs font-semibold">Sign Out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Link href="/login">
                            <Button
                                size="sm"
                                className="h-8 sm:h-9 px-4 sm:px-5 gap-1.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black text-[10px] font-black uppercase tracking-widest rounded-full shadow-[0_0_18px_rgba(16,185,129,0.35)] hover:shadow-[0_0_26px_rgba(16,185,129,0.55)] transition-all duration-300 hover:scale-105 cursor-pointer"
                            >
                                <LogIn className="w-3.5 h-3.5" />
                                <span>Sign In</span>
                            </Button>
                        </Link>
                    )}

                    {/* Mobile Navigation Drawer Trigger */}
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden text-slate-300 hover:text-white hover:bg-white/10 rounded-full w-9 h-9 cursor-pointer"
                                aria-label="Open Navigation Menu"
                            >
                                <Menu className="w-5 h-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="p-0 bg-[#08090d]/98 backdrop-blur-3xl border-l border-white/10 w-80 text-slate-200 overflow-y-auto"
                        >
                            <SheetHeader className="p-6 border-b border-white/10 text-left">
                                <div className="flex items-center justify-between">
                                    <img
                                        src="/celoris-logo.png"
                                        alt="Celoris Logo"
                                        className="h-8 w-auto object-contain"
                                    />
                                </div>
                                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                                <SheetDescription className="text-xs text-neutral-400 mt-1">
                                    Free creative tools, AI models &amp; courses
                                </SheetDescription>
                            </SheetHeader>

                            <div className="p-6 space-y-6">
                                {/* Creative Studio Section */}
                                <div>
                                    <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-400 mb-3">
                                        Creative Studios
                                    </h4>
                                    <div className="space-y-1">
                                        <Link
                                            href="/open-psd-online"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                                                <span className="text-[10px] font-black">PSD</span>
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">Open PSD Online</span>
                                                <span className="text-[10px] text-neutral-400">Browser Photoshop &amp; PSD Editor</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/motion-swap"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-[#d4f634]/15 border border-[#d4f634]/30 flex items-center justify-center text-[#d4f634]">
                                                <ArrowLeftRight className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">Motion Swap Studio</span>
                                                <span className="text-[10px] text-neutral-400">Motion Transfer & Object Swap</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/vio-studio"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-[#D4FF00]/15 border border-[#D4FF00]/30 flex items-center justify-center text-[#D4FF00]">
                                                <Megaphone className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">ViO Studio</span>
                                                <span className="text-[10px] text-neutral-400">AI Marketing Studio</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/video-studio"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                                                <Video className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">Video Studio</span>
                                                <span className="text-[10px] text-neutral-400">4K AI Editor</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/prompt-box"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                                <Lightbulb className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">Prompt Box</span>
                                                <span className="text-[10px] text-neutral-400">Seedance-Tested Prompts</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/photolite"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                                                <ImageIcon className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">PhotoLite</span>
                                                <span className="text-[10px] text-neutral-400">Photo Retouch</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/free-image-editor"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                                <Sparkles className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">Free Image Editor</span>
                                                <span className="text-[10px] text-neutral-400">PC &amp; Web Photo Tool</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/free-video-upscaler"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
                                                <Cpu className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">AI Video Upscaler</span>
                                                <span className="text-[10px] text-neutral-400">Private 4K WebGPU Upscaler</span>
                                            </div>
                                        </Link>
                                        <Link
                                            href="/polyvault"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                                <Box className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1">
                                                <span className="text-sm font-bold text-white block">PolyVault</span>
                                                <span className="text-[10px] text-neutral-400">3D Asset Repository</span>
                                            </div>
                                        </Link>
                                    </div>
                                </div>

                                {/* Explore & Community Section */}
                                <div>
                                    <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-400 mb-3">
                                        Ecosystem
                                    </h4>
                                    <div className="space-y-1">
                                        <Link
                                            href="/learn"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
                                        >
                                            <BookOpen className="w-4 h-4 text-emerald-400" />
                                            <span className="text-sm font-medium">Learn</span>
                                        </Link>
                                        <Link
                                            href="/inbox"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
                                        >
                                            <Mail className="w-4 h-4 text-emerald-400" />
                                            <span className="text-sm font-medium">Student Mailbox</span>
                                        </Link>
                                        <Link
                                            href="/teach"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
                                        >
                                            <GraduationCap className="w-4 h-4 text-emerald-400" />
                                            <span className="text-sm font-medium">Teach</span>
                                        </Link>
                                        <Link
                                            href="/classrooms"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
                                        >
                                            <GraduationCap className="w-4 h-4 text-purple-400" />
                                            <span className="text-sm font-medium">Classrooms</span>
                                        </Link>
                                        <Link
                                            href="/job-center"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
                                        >
                                            <Briefcase className="w-4 h-4 text-amber-400" />
                                            <span className="text-sm font-medium">Job Center</span>
                                        </Link>
                                        <Link
                                            href="/social"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 hover:text-white transition-colors"
                                        >
                                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                                            <span className="text-sm font-semibold">Creator Hub</span>
                                        </Link>
                                        <Link
                                            href="/pricing"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-colors"
                                        >
                                            <IndianRupee className="w-4 h-4 text-purple-400 stroke-[2.5]" />
                                            <span className="text-sm font-medium">Pricing &amp; Plans</span>
                                        </Link>
                                    </div>
                                </div>

                                {/* Pricing & Plans Card */}
                                <Link
                                    href="/pricing"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block p-3.5 rounded-2xl bg-gradient-to-br from-purple-500/15 via-indigo-500/10 to-emerald-500/10 border border-purple-500/25 hover:border-purple-400/50 transition-all group shadow-[0_10px_25px_rgba(0,0,0,0.5)]"
                                >
                                    <div className="flex items-center justify-between mb-1.5">
                                        <div className="flex items-center gap-2">
                                            <IndianRupee className="w-4 h-4 text-purple-400 stroke-[2.5]" />
                                            <span className="text-xs font-bold text-white">AI Tools &amp; Plans</span>
                                        </div>
                                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                            From ₹0
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-neutral-400 mb-2.5 leading-relaxed">
                                        Free tier, unlimited models, 100% free classes &amp; zero-fee job portal.
                                    </p>
                                    <div className="text-[11px] font-bold text-purple-300 group-hover:text-purple-200 flex items-center gap-1.5">
                                        <span>Explore Plans &amp; Pricing</span>
                                        <span>→</span>
                                    </div>
                                </Link>

                                {/* Mobile User Profile & Log Out */}
                                {user ? (
                                    <div className="pt-4 mt-2 border-t border-white/10 space-y-3 pb-6">
                                        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                                            <div className="h-10 w-10 rounded-full overflow-hidden border border-white/15 shrink-0 shadow-sm">
                                                <XpEvolvingAvatar
                                                    lifetimeXp={(profile as any)?.lifetime_xp ?? 0}
                                                    customPhotoUrl={(profile as any)?.profile_pic_url || profile?.avatar_url}
                                                    allowCustomPhoto={canUseCustomSocialPhoto(profile)}
                                                    alt={profile?.full_name || 'User'}
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-white tracking-tight truncate">
                                                    {profile?.full_name || user.email?.split('@')[0]}
                                                </p>
                                                <p className="text-[10px] text-neutral-400 truncate mt-0.5">
                                                    {user.email}
                                                </p>
                                            </div>
                                            <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 rounded-full shrink-0">
                                                Active
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <Link
                                                href="/social/profile"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-neutral-200 border border-white/10 transition-colors"
                                            >
                                                <UserIcon className="w-3.5 h-3.5 text-purple-400" />
                                                <span>Profile</span>
                                            </Link>
                                            <Link
                                                href="/account/payment-settings"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-neutral-200 border border-white/10 transition-colors"
                                            >
                                                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                                                <span>Wallet</span>
                                            </Link>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={async () => {
                                                setIsMobileMenuOpen(false);
                                                await handleSignOut();
                                            }}
                                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 font-bold text-xs transition-all cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.1)] active:scale-[0.98]"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            <span>Sign Out / Log Out</span>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="pt-4 mt-2 border-t border-white/10 pb-6">
                                        <Link
                                            href="/login"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-black font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(16,185,129,0.35)] active:scale-[0.98]"
                                        >
                                            <LogIn className="w-4 h-4" />
                                            <span>Sign In / Log In</span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>

                </div>

            </div>
        </header>
    );
}
