"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase-client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  User,
  MapPin,
  Camera,
  Crown,
  Save,
  ArrowLeft,
  AtSign,
  FileText,
  Calendar,
  Lightbulb,
  Layers,
  Activity,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Mail,
  Phone,
  GraduationCap,
  Presentation,
  Sparkles,
  Lock,
  Clock
} from "lucide-react"
import { useAuth } from "@/components/providers/AuthProvider"
import { motion, AnimatePresence } from "framer-motion"
import {
  XpEvolvingAvatar,
  AVATAR_STAGES,
  getAvatarStageForXp,
  canUseCustomSocialPhoto,
} from "@/components/social/XpEvolvingAvatar"
import { PageWrapper } from "@/components/PageWrapper"
import { EliteUpgradeDialog } from "@/components/EliteUpgradeDialog"

export default function SocialProfilePage() {
  const { user, profile: authProfile, refreshProfile, loading: authLoading } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [lifetimeXp, setLifetimeXp] = useState<number>(0)
  const [preferences, setPreferences] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | 'creator' | ''>('')
  const [declaringRole, setDeclaringRole] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    phone: '',
    bio: '',
    location: '',
    gender: '',
    date_of_birth: '',
  })

  const [preferencesData, setPreferencesData] = useState({
    min_age: 18,
    max_age: 100,
    max_distance: 50,
    gender_preference: 'all',
    looking_for: 'friends',
    interests: [] as string[]
  })

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    if (!user) return
    try {
      const supabase = createClient()
      const [{ data: profile }, { data: userProfile }, { data: xpWallet }] = await Promise.all([
        supabase.from('users').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('profiles').select('contact').eq('id', user.id).maybeSingle(),
        (supabase as any).from('xp_wallets').select('lifetime_xp').eq('user_id', user.id).maybeSingle(),
      ])
      if (xpWallet && typeof xpWallet.lifetime_xp === 'number') {
        setLifetimeXp(xpWallet.lifetime_xp)
      }

      if (profile) {
        const profileData = profile as any

        // Ensure profile pic public URL is resolved
        if (profileData.profile_pic_url && !profileData.profile_pic_url.startsWith('http')) {
          const { data: publicUrlData } = supabase.storage
            .from('avatars')
            .getPublicUrl(profileData.profile_pic_url)
          profileData.profile_pic_url = publicUrlData.publicUrl
        }

        const resolvedPhone = profileData.phone || userProfile?.contact || authProfile?.phone || authProfile?.contact || (user.user_metadata as any)?.phone || ''

        setProfile(profileData)
        setFormData({
          username: profileData.username || '',
          full_name: profileData.full_name || '',
          phone: resolvedPhone,
          bio: profileData.bio || '',
          location: profileData.location || '',
          gender: profileData.gender || '',
          date_of_birth: profileData.date_of_birth || '',
        })
      }

      const { data: userPrefs } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (userPrefs) {
        setPreferences(userPrefs)
        setPreferencesData({
          min_age: (userPrefs as any).min_age || 18,
          max_age: (userPrefs as any).max_age || 100,
          max_distance: (userPrefs as any).max_distance || 50,
          gender_preference: (userPrefs as any).gender_preference || 'all',
          looking_for: (userPrefs as any).looking_for || 'friends',
          interests: (userPrefs as any).interests || []
        })
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    setMessage({ type: '', text: '' })

    // Validation: Phone number is mandatory for all Celoris members
    const rawPhone = (formData.phone || '').trim()
    const digitsOnly = rawPhone.replace(/\D/g, '')

    if (!rawPhone || digitsOnly.length < 10) {
      setMessage({
        type: 'error',
        text: 'A valid 10-digit WhatsApp mobile number is mandatory to save your profile.'
      })
      setSaving(false)
      return
    }

    let formattedPhone = rawPhone
    if (digitsOnly.length === 10) {
      formattedPhone = `+91 ${digitsOnly}`
    } else if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      formattedPhone = `+91 ${digitsOnly.slice(2)}`
    }

    try {
      const supabase = createClient()
      const { error: profileError } = await (supabase as any)
        .from('users')
        .upsert({
          id: user.id,
          username: formData.username || user.user_metadata?.username || user.email?.split('@')[0] || `user_${user.id.substring(0, 8)}`,
          full_name: formData.full_name,
          phone: formattedPhone,
          bio: formData.bio,
          location: formData.location,
          gender: formData.gender,
          date_of_birth: formData.date_of_birth,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' })

      if (profileError) throw profileError

      // Sync to profiles table as well
      await (supabase as any)
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: formData.full_name,
          contact: formattedPhone,
          email: user.email,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' })

      // Update auth user metadata
      await supabase.auth.updateUser({
        data: {
          phone: formattedPhone,
          full_name: formData.full_name
        }
      })

      await (supabase as any)
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          ...preferencesData,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' })

      setMessage({ type: 'success', text: 'Profile updated successfully.' })
      if (refreshProfile) refreshProfile()
      setTimeout(() => setMessage({ type: '', text: '' }), 5000)
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile.' })
    } finally {
      setSaving(false)
    }
  }

  const handleDeclareRole = async () => {
    if (!user || !selectedRole) return
    const label = selectedRole === 'teacher' ? 'Teacher (requires admin approval)' : selectedRole === 'creator' ? 'Creator' : 'Student'
    const confirmed = window.confirm(
      `Declare your account role as "${label}"? Once locked, you cannot change it yourself — only an admin can update it.`
    )
    if (!confirmed) return

    setDeclaringRole(true)
    setMessage({ type: '', text: '' })
    try {
      const res = await fetch('/api/profile/declare-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: selectedRole }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Failed to declare role.')
      }
      await loadProfile()
      if (refreshProfile) await refreshProfile()
      setSelectedRole('')
      setMessage({ type: 'success', text: data.message || 'Account role updated and locked.' })
      setTimeout(() => setMessage({ type: '', text: '' }), 6000)
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.message || 'Failed to declare role.' })
    } finally {
      setDeclaringRole(false)
    }
  }

  const uploadProfilePhoto = async (file: File) => {
    if (!canUseCustomSocialPhoto(profile)) {
      setMessage({
        type: 'error',
        text: 'Personal Photo DP is unlocked for Pro members, Credit holders, and Verified Trainers. Free accounts evolve their Celoris XP Avatar automatically!',
      })
      return
    }
    try {
      setUploadingPhoto(true)
      const supabase = createClient()
      if (!user) return

      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/profile-photo.${fileExt}`
      const filePath = fileName // Removed redundant 'avatars/' prefix to avoid avatars/avatars/ doubling

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      // Add timestamp to bust cache
      const uniqueUrl = `${publicUrl}?t=${Date.now()}`

      const { error: updateError } = await (supabase as any)
        .from('users')
        .upsert({
          id: user.id,
          username: formData.username || user.user_metadata?.username || user.email?.split('@')[0] || `user_${user.id.substring(0, 8)}`,
          profile_pic_url: uniqueUrl,
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' })

      if (updateError) throw updateError

      await loadProfile()
      if (refreshProfile) refreshProfile()
      setMessage({ type: 'success', text: 'Profile photo updated.' })
    } catch (error: any) {
      console.error('Upload error:', error)
      setMessage({ type: 'error', text: `Photo upload failed: ${error.message || 'Please try again.'}` })
    } finally {
      setUploadingPhoto(false)
    }
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[#050810] flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-400 rounded-full mx-auto mb-6"
          />
          <p className="text-blue-300 text-sm font-medium">Loading profile...</p>
        </div>
      </div>
    )
  }

  const isPremium = profile?.subscription_status === 'premium'
  const canCustomPhoto = canUseCustomSocialPhoto(profile)
  const avatarStage = getAvatarStageForXp(lifetimeXp)
  const currentRole = (profile?.role || authProfile?.role || '').toLowerCase()
  const isAdminUser = currentRole === 'admin' || currentRole === 'superadmin'
  const requestedRole = (profile?.requested_role || '').toLowerCase()
  const isApprovedTeacher = currentRole === 'tutor' || currentRole === 'trainer' || currentRole === 'instructor'
  const isPendingTeacher = requestedRole === 'teacher' && !isApprovedTeacher
  const isRoleLocked = Boolean(
    profile?.role_declared_at ||
    requestedRole ||
    currentRole === 'student' ||
    currentRole === 'creator' ||
    isApprovedTeacher
  )

  return (
    <PageWrapper className="min-h-screen bg-[#050810] text-slate-200 selection:bg-blue-500/30 overflow-x-hidden font-sans py-16 px-6 relative">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.22, 0.15] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-32 -right-32 w-[550px] h-[550px] bg-gradient-to-br from-teal-400/30 via-blue-500/20 to-purple-600/10 rounded-full blur-[130px]"
        />
        <motion.div
          animate={{ scale: [1.15, 1, 1.15], opacity: [0.1, 0.18, 0.1] }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute -bottom-32 -left-32 w-[550px] h-[550px] bg-gradient-to-tr from-purple-600/25 via-blue-600/15 to-transparent rounded-full blur-[130px]"
        />
      </div>

      <div className="container mx-auto max-w-5xl relative z-10 px-4 md:px-0">
        {/* Decorative handwritten accent */}
        <div className="hidden lg:block absolute -top-2 right-0 text-right pointer-events-none select-none">
          <span className="italic font-serif text-slate-500/60 text-lg leading-tight">Make it<br />you</span>
          <svg width="70" height="14" viewBox="0 0 70 14" className="ml-auto mt-1 text-emerald-400/50" fill="none">
            <path d="M2 8C15 2 30 12 45 6C52 3 60 5 68 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        {/* Header */}
        <div className="mb-16">
          <div className="space-y-4">
            <motion.div whileHover={{ x: -2 }} className="w-fit">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/social')}
                className="bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-full border border-white/10 px-5 mb-4"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
              Edit <span className="bg-gradient-to-r from-teal-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">Profile</span>
            </h1>
            <p className="text-slate-400 text-sm md:text-base">Update your personal info and account settings.</p>
          </div>
        </div>

        {/* Feedback Message */}
        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`p-5 rounded-2xl mb-12 flex items-center gap-3 border ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-rose-500/10 border-rose-500/20 text-rose-300'} shadow-xl backdrop-blur-xl`}
            >
              {message.type === 'success' ? <CheckCircle2 className="h-5 w-5 flex-shrink-0" /> : <AlertCircle className="h-5 w-5 flex-shrink-0" />}
              <span className="text-sm font-medium">{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Sidebar: XP-Evolving Avatar & Pro Custom Photo */}
          <div className="space-y-6">
            <Card className="relative overflow-hidden bg-gradient-to-br from-[#0e151c] to-[#080c12] border border-white/10 rounded-[2rem] p-7 shadow-2xl">
              <div className="absolute -top-10 -right-10 w-56 h-56 bg-gradient-to-br from-emerald-400/20 via-teal-500/10 to-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="relative">
                  <div className="w-40 h-40 rounded-full p-[3px] bg-gradient-to-tr from-emerald-400 via-teal-400 to-[#FACC15] shadow-xl">
                    <div className="w-full h-full rounded-full bg-[#070b10] flex items-center justify-center overflow-hidden relative">
                      <XpEvolvingAvatar
                        lifetimeXp={lifetimeXp}
                        customPhotoUrl={profile?.profile_pic_url}
                        allowCustomPhoto={canCustomPhoto}
                        alt={formData.full_name || 'Celoris Creator'}
                      />
                      {uploadingPhoto && (
                        <div className="absolute inset-0 bg-[#070b10]/80 flex items-center justify-center rounded-full">
                          <div className="animate-spin rounded-full h-8 w-8 border-4 border-emerald-400 border-t-transparent"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  {canCustomPhoto ? (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      title="Upload custom photo"
                      className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#05070A] border-2 border-[#080c12] flex items-center justify-center transition-all shadow-lg cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  ) : (
                    <Link
                      href="/pricing"
                      title="Upgrade to Pro to unlock Personal Photo DP"
                      className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-[#0B0F14] hover:bg-[#141b24] text-[#FACC15] border-2 border-[#FACC15]/50 flex items-center justify-center transition-all shadow-lg"
                    >
                      <Lock className="h-4 w-4" />
                    </Link>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && uploadProfilePhoto(e.target.files[0])}
                    className="hidden"
                  />
                </div>

                {/* Current XP Evolution Stage */}
                <div className="mt-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-bold tracking-wide" style={{ color: avatarStage.current.accent }}>
                  <span>Lv {avatarStage.level}</span>
                  <span className="text-white/30">·</span>
                  <span>{avatarStage.current.name}</span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-white">
                  {canCustomPhoto ? 'Your Creator Identity' : 'XP-Evolving Avatar'}
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-[240px]">
                  {avatarStage.next
                    ? `${avatarStage.current.tagline}. Earn ${avatarStage.xpToNextStage.toLocaleString('en-IN')} more XP to evolve into ${avatarStage.next.name}!`
                    : `${avatarStage.current.tagline}. Maximum evolution unlocked!`}
                </p>

                {/* 6-Stage Mini Evolution Strip */}
                <div className="mt-5 w-full grid grid-cols-6 gap-1.5 pt-4 border-t border-white/10">
                  {AVATAR_STAGES.map((s) => {
                    const unlocked = avatarStage.level >= s.minLevel
                    const isCurrent = s.stage === avatarStage.current.stage
                    return (
                      <div
                        key={s.stage}
                        title={`Lv ${s.minLevel}: ${s.name} — ${s.tagline}`}
                        className={`relative rounded-full p-0.5 transition-all ${
                          isCurrent
                            ? 'ring-2 ring-emerald-400 scale-105'
                            : unlocked
                              ? 'opacity-90'
                              : 'opacity-30 grayscale'
                        }`}
                      >
                        <div className="w-full aspect-square rounded-full overflow-hidden">
                          <XpEvolvingAvatar lifetimeXp={s.minXp} allowCustomPhoto={false} />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {canCustomPhoto ? (
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingPhoto}
                    className="mt-5 w-full h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#05070A] font-bold text-sm shadow-lg shadow-emerald-500/20 border-none transition-colors cursor-pointer"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    {uploadingPhoto ? 'Uploading...' : 'Upload Personal Photo'}
                  </Button>
                ) : (
                  <div className="mt-5 w-full space-y-2">
                    <Link
                      href="/pricing"
                      className="w-full h-11 rounded-full bg-[#FACC15] hover:bg-[#fde047] text-[#05070A] font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors"
                    >
                      <Crown className="h-4 w-4" />
                      <span>Unlock Personal Photo (Pro)</span>
                    </Link>
                    <p className="text-[11px] text-slate-500">
                      Free Creator Hub accounts use evolving XP avatars to keep the community fun &amp; spam-free.
                    </p>
                  </div>
                )}
              </div>
            </Card>

            <Card className="bg-[#0d1424]/70 border border-white/10 rounded-[2rem] p-6 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <User className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Account Info</h3>
                  <p className="text-xs text-slate-400">Manage your account settings.</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between px-4 py-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="flex items-center gap-2 text-sm text-slate-300"><Layers className="h-4 w-4 text-slate-500" /> Account Type</span>
                  <span className={`flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full ${isPremium ? 'bg-yellow-500 text-black' : 'bg-blue-600 text-white'}`}>
                    {isPremium && <Crown className="h-3 w-3" />}
                    {isPremium ? 'Elite' : 'Standard'}
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="flex items-center gap-2 text-sm text-slate-300"><Activity className="h-4 w-4 text-slate-500" /> Status</span>
                  <span className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500 text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                    Online
                  </span>
                </div>
                {profile?.subscription_status === 'free' && (
                  <EliteUpgradeDialog
                    defaultName={formData.full_name}
                    defaultEmail={user?.email || ''}
                    username={formData.username}
                    buttonClassName="w-full h-12 rounded-full bg-gradient-to-r from-teal-400 via-blue-500 to-purple-600 hover:opacity-90 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 border-none mt-4 transition-opacity"
                  />
                )}
              </div>
            </Card>

            <div className="px-2 pt-2">
              <p className="italic text-slate-500 text-sm leading-relaxed">&ldquo;A better you builds a brighter tomorrow.&rdquo;</p>
              <div className="w-10 h-0.5 bg-gradient-to-r from-teal-400 to-transparent mt-3 rounded-full" />
            </div>
          </div>

          {/* Main Content: Info & Preferences */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Information */}
            <Card className="bg-[#0d1424]/70 border border-white/10 rounded-[2rem] md:rounded-[2.5rem] p-6 sm:p-10 shadow-xl">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Public Profile</h2>
                  <p className="text-sm text-slate-400">This information will be visible to everyone.</p>
                </div>
              </div>
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 px-1">Username *</label>
                    <div className="relative">
                      <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="bg-white/5 border-white/10 focus:bg-white/10 focus:border-blue-500/50 text-white rounded-xl pl-11 h-12"
                        placeholder="username"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 px-1">Name *</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        value={formData.full_name}
                        onChange={(e) => handleInputChange('full_name', e.target.value)}
                        className="bg-white/5 border-white/10 focus:bg-white/10 focus:border-blue-500/50 text-white rounded-xl pl-11 h-12"
                        placeholder="Your Name"
                      />
                    </div>
                  </div>
                </div>

                {/* Mobile Number (Mandatory) & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 px-1 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        WhatsApp Mobile Number *
                      </span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        Mandatory
                      </span>
                    </label>
                    <div className="relative">
                      <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400" />
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="bg-white/5 border-white/10 focus:bg-white/10 focus:border-emerald-500/50 text-white rounded-xl pl-11 h-12 tracking-wide font-mono"
                        placeholder="+91 98765 43210"
                        required
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 px-1">
                      Required for live classroom links, mentor batch invites, and Job Center alert notifications.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 px-1">Account Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        value={user?.email || ''}
                        disabled
                        className="bg-white/[0.02] border-white/5 text-slate-400 rounded-xl pl-11 h-12 cursor-not-allowed"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 px-1">Tied to your secure Celoris login credentials.</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300 px-1">Bio</label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-4 h-4 w-4 text-slate-500" />
                    <textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Tell us about yourself..."
                      className="w-full bg-white/5 border border-white/10 focus:bg-white/10 focus:border-blue-500/50 text-white rounded-2xl pl-11 pr-5 py-4 h-32 focus:outline-none transition-all resize-none text-sm"
                      maxLength={500}
                    />
                  </div>
                  <div className="flex justify-end pr-1">
                    <span className="text-xs text-slate-500">{formData.bio.length}/500 characters</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 px-1">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="bg-white/5 border-white/10 focus:bg-white/10 focus:border-blue-500/50 text-white rounded-xl pl-11 h-12"
                        placeholder="Your Location"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300 px-1">Birthday</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <Input
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                        className="bg-white/5 border-white/10 focus:bg-white/10 focus:border-blue-500/50 text-white rounded-xl pl-11 h-12"
                      />
                    </div>
                  </div>
                </div>

                {/* Role Declaration (Student / Teacher / Creator) — Hidden for Admins */}
                {!isAdminUser && (
                  <div className="space-y-4 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <div>
                        <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
                          Account Role
                          {isRoleLocked && (
                            <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                              <Lock className="h-3 w-3" /> Locked
                            </span>
                          )}
                        </label>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {isRoleLocked
                            ? 'Your role is locked. Only an admin can change it.'
                            : 'Declare whether you are a Student, Teacher, or Creator. This can only be set once.'}
                        </p>
                      </div>
                    </div>

                    {isRoleLocked ? (
                      <div className={`flex items-center justify-between gap-4 p-4 rounded-2xl border ${
                        isPendingTeacher
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                          : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isPendingTeacher ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                          }`}>
                            {isPendingTeacher ? (
                              <Clock className="h-5 w-5" />
                            ) : isApprovedTeacher ? (
                              <Presentation className="h-5 w-5" />
                            ) : currentRole === 'creator' ? (
                              <Sparkles className="h-5 w-5" />
                            ) : (
                              <GraduationCap className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">
                              {isPendingTeacher
                                ? 'Teacher — Pending Admin Approval'
                                : isApprovedTeacher
                                  ? 'Teacher (Verified)'
                                  : currentRole === 'creator'
                                    ? 'Creator'
                                    : 'Student'}
                            </p>
                            <p className="text-xs text-slate-300/80">
                              {isPendingTeacher
                                ? 'Your teacher declaration is submitted and awaiting admin review.'
                                : 'Only an administrator can modify this role.'}
                            </p>
                          </div>
                        </div>
                        <Lock className="h-4 w-4 shrink-0 opacity-60" />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            {
                              id: 'student' as const,
                              label: 'Student',
                              desc: 'Learn courses & join live classrooms',
                              icon: GraduationCap,
                              badge: null,
                            },
                            {
                              id: 'teacher' as const,
                              label: 'Teacher',
                              desc: 'Teach students & host batches',
                              icon: Presentation,
                              badge: 'Admin approval',
                            },
                            {
                              id: 'creator' as const,
                              label: 'Creator',
                              desc: 'Create content & join contests',
                              icon: Sparkles,
                              badge: null,
                            },
                          ].map((option) => {
                            const Icon = option.icon
                            const active = selectedRole === option.id
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => setSelectedRole(option.id)}
                                className={`text-left p-4 rounded-2xl border transition-all ${
                                  active
                                    ? 'bg-teal-500/15 border-teal-400/70 shadow-lg shadow-teal-500/10'
                                    : 'bg-white/5 border-white/10 hover:bg-white/[0.08] hover:border-white/20'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                    active ? 'bg-teal-400/20 text-teal-300' : 'bg-white/10 text-slate-300'
                                  }`}>
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  {option.badge && (
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                      {option.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm font-bold text-white">{option.label}</p>
                                <p className="text-xs text-slate-400 mt-0.5 leading-snug">{option.desc}</p>
                              </button>
                            )
                          })}
                        </div>

                        {selectedRole && (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                            <p className="text-xs text-slate-300">
                              {selectedRole === 'teacher'
                                ? 'Teacher accounts require admin approval before trainer tools unlock. Once submitted, only an admin can change your role.'
                                : `Confirming "${selectedRole === 'creator' ? 'Creator' : 'Student'}" will lock your role. Only an admin can change it later.`}
                            </p>
                            <Button
                              type="button"
                              onClick={handleDeclareRole}
                              disabled={declaringRole}
                              className="shrink-0 h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs border-none"
                            >
                              {declaringRole ? 'Submitting...' : selectedRole === 'teacher' ? 'Request Teacher Role' : 'Confirm & Lock Role'}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
                  <Lightbulb className="h-5 w-5 text-amber-300 flex-shrink-0" />
                  <p className="text-sm text-slate-400">A complete profile helps you connect with the right people and get the best experience.</p>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-4 pt-4">
              <motion.div whileHover={{ x: -5 }} className="w-full sm:w-auto">
                <Button
                  variant="ghost"
                  asChild
                  className="w-full sm:w-auto h-12 px-10 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white rounded-full font-semibold text-sm"
                >
                  <Link href="/social">Cancel</Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full sm:w-auto">
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full sm:w-auto h-12 px-10 bg-gradient-to-r from-teal-400 via-blue-500 to-purple-600 hover:opacity-90 text-white rounded-full font-semibold text-sm shadow-lg shadow-blue-500/20 border-none transition-opacity"
                >
                  {saving ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Saving...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      Save Profile
                    </div>
                  )}
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
                input[type="date"]::-webkit-calendar-picker-indicator {
                    filter: invert(1);
                    opacity: 0.5;
                }
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.05);
                    border-radius: 10px;
                }
            `}</style>
    </PageWrapper>
  )
}
