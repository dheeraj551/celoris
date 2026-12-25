import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, Navigate } from 'react-router-dom';
import { BookOpen, Calendar, MessageSquare, Mail, LogOut, LayoutDashboard, User as UserIcon, Radio, Send, Volume2, VolumeX, Award, ShieldAlert, Lock, ArrowRight, GraduationCap, Briefcase, Loader2, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { createClient } from '@/lib/supabase-client';
import { TrainerAvatar } from '../../TrainerAvatar';

import { motion, AnimatePresence } from 'framer-motion';

function LiveBoothManager({ trainerId, trainerName }: { trainerId: string, trainerName: string }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Preload the notification sound
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
    
    const supabase = createClient();
    const channelId = `chat:${trainerId}`;
    const channel = supabase.channel(channelId);

    channel
      .on('broadcast', { event: 'message' }, ({ payload }: any) => {
        // Play notification sound if message is from a student and sound is enabled
        if (payload.sender_id !== trainerId && soundEnabled && audioRef.current) {
          audioRef.current.play().catch(err => console.log('Notification sound block by browser:', err));
        }
        setMessages((prev) => [...prev, payload]);
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [trainerId, soundEnabled]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessage = {
      id: Date.now(),
      sender_id: trainerId,
      sender_name: trainerName,
      text: input,
      timestamp: new Date().toISOString()
    };

    const supabase = createClient();
    const channelId = `chat:${trainerId}`;
    
    await supabase.channel(channelId).send({
      type: 'broadcast',
      event: 'message',
      payload: newMessage,
    });

    setMessages((prev) => [...prev, newMessage]);
    setInput('');
  };

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-3xl shadow-2xl border border-emerald-100 flex flex-col z-[100] overflow-hidden"
    >
      <div className="p-4 bg-emerald-600 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span className="font-bold text-sm tracking-tight uppercase">Live Booth Chat</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
            title={soundEnabled ? "Mute notifications" : "Unmute notifications"}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <div className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full uppercase">Recording</div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <MessageSquare className="text-emerald-100 mb-3" size={40} />
            <p className="text-gray-400 text-xs font-medium">No students in the booth yet.<br/>Your status is public on the Learn page.</p>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex flex-col ${m.sender_id === trainerId ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                m.sender_id === trainerId 
                  ? 'bg-emerald-500 text-white rounded-tr-none shadow-md shadow-emerald-500/10' 
                  : 'bg-gray-100 text-gray-700 rounded-tl-none'
              }`}>
                {m.text}
              </div>
              <span className="text-[8px] text-gray-400 font-bold uppercase mt-1 px-1">
                {m.sender_id === trainerId ? 'You' : m.sender_name} • {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center gap-2">
           <input
             type="text"
             value={input}
             onChange={(e) => setInput(e.target.value)}
             onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
             placeholder="Reply to student..."
             className="flex-1 bg-white border border-gray-200 rounded-xl px-4 h-11 text-xs text-gray-700 focus:outline-none focus:border-emerald-500 transition-all"
           />
           <button onClick={sendMessage} className="h-11 w-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
             <Send size={16} />
           </button>
        </div>
      </div>
    </motion.div>
  );
}

export function TrainerDashboard() {
  const location = useLocation();
  const { user, profile, loading, signOut } = useAuth();
  const [isLive, setIsLive] = useState(false);
  const [boothTitle, setBoothTitle] = useState('');
  const [showLiveMonitor, setShowLiveMonitor] = useState(true);

  // Sync profile title to boothTitle state when profile loads
  useEffect(() => {
    if (profile && !boothTitle) {
      const initialTitle = profile.profession || profile.title || (profile.role !== 'user' ? profile.role : null) || 'Celoris Trainer';
      setBoothTitle(initialTitle);
    }
  }, [profile, boothTitle]);
  
  // Broadcast presence when "Go Live" is active
  useEffect(() => {
    if (!profile || !isLive) return;

    const supabase = createClient();
    const channel = supabase.channel('booth:online_trainers', {
      config: {
        presence: {
          key: profile.id,
        },
      },
    });

    channel.subscribe(async (status: any) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({
          user_id: profile.id,
          name: profile.full_name || 'Expert Trainer',
          avatar: profile.profile_pic_url || profile.avatar_url || null,
          role: boothTitle || 'Celoris Trainer', 
          online_at: new Date().toISOString(),
        });
      }
    });

    return () => {
      channel.unsubscribe();
    };
  }, [isLive, profile, boothTitle]);
  
  // Helper to get page title based on route
  const getPageTitle = () => {

    if (location.pathname.includes('/progression')) return 'Progression';
    if (location.pathname.includes('/enquiries')) return 'Enquiries';
    if (location.pathname.includes('/calendar')) return 'Calendar';
    if (location.pathname.includes('/inbox')) return 'Inbox';
    if (location.pathname.includes('/profile')) return 'Trainer Profile';
    return 'Dashboard Overview';
  };

  const isTrainer = Boolean(
    profile &&
    (profile.role === 'tutor' ||
     profile.role === 'trainer' ||
     profile.role === 'instructor' ||
     profile.role === 'admin' ||
     profile.role === 'superadmin' ||
     profile.is_trainer === true) &&
    profile.role !== 'student'
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-600 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-gray-800">Verifying Trainer Credentials</h2>
          <p className="text-sm text-gray-500 mt-1">Securing your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/teach/login" state={{ from: location }} replace />;
  }

  if (!isTrainer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-emerald-50/30 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-8 text-center relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-100/50 rounded-full blur-2xl" />
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-6 text-amber-600 shadow-sm">
            <ShieldAlert className="h-8 w-8" />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 mb-3">
            <Lock className="w-3.5 h-3.5" /> Trainer Access Restricted
          </span>

          <h2 className="text-2xl font-black text-gray-900 mb-2">Student Account Detected</h2>
          <p className="text-gray-600 text-sm mb-6 leading-relaxed">
            You are currently signed in as <span className="font-semibold text-gray-900">{profile?.full_name || user.email}</span>. 
            To protect student privacy and platform security, trainer dashboards, student leads, and communication tools are accessible only to verified Celoris Trainers.
          </p>

          <div className="space-y-3">
            <a
              href="/learn"
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-600/20"
            >
              <GraduationCap className="h-4 w-4" /> Go to Student Learning Hub
            </a>

            <Link
              to="/teach/trainers"
              className="w-full flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold py-3 px-4 rounded-xl text-sm border border-gray-200 transition-colors"
            >
              <Briefcase className="h-4 w-4" /> Explore Courses & Find Trainers
            </Link>

            <button
              onClick={() => signOut()}
              className="w-full text-xs text-gray-400 hover:text-red-600 font-medium py-2 transition-colors"
            >
              Sign out or switch to a trainer account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-4 pt-5">
          <div className="flex items-center gap-3 mb-5 px-2 py-2 rounded-xl bg-gray-50 border border-gray-100">
            <TrainerAvatar
              src={profile?.profile_pic_url || profile?.avatar_url}
              name={profile?.full_name || 'Trainer Account'}
              className="w-10 h-10 rounded-full"
              textClassName="text-sm"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-gray-900 line-clamp-1">{profile?.full_name || 'Trainer Account'}</p>
              <p className="text-[11px] font-medium text-emerald-700">Trainer Studio</p>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { to: '/teach/dashboard/trainer/overview', icon: LayoutDashboard, label: 'Overview' },
              { to: '/teach/dashboard/trainer/progression', icon: Award, label: 'Progression' },
              { to: '/teach/dashboard/trainer/enquiries', icon: MessageSquare, label: 'Enquiries' },
              { to: '/teach/dashboard/trainer/inbox', icon: Mail, label: 'Inbox' },
              { to: '/teach/dashboard/trainer/calendar', icon: Calendar, label: 'Calendar' },
              { to: '/teach/dashboard/trainer/profile', icon: UserIcon, label: 'Trainer Profile' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `relative flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive ? 'text-emerald-700' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="trainerNavPill"
                        className="absolute inset-0 bg-emerald-50 rounded-lg"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <item.icon className="relative h-5 w-5" />
                    <span className="relative">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Embedded 9:16 Celoris Live Monitor */}
        <div className="px-3.5 pb-4">
          <div className="rounded-2xl bg-[#05070A] border border-gray-200/80 shadow-md overflow-hidden">
            <div className="px-3 py-2 bg-[#0B0F14] border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-white truncate">
                  Live Monitor
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href="/live-monitor"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open Live Monitor full screen"
                  className="p-1 rounded-md text-gray-400 hover:text-emerald-400 hover:bg-white/10 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowLiveMonitor((v) => !v)}
                  title={showLiveMonitor ? 'Hide Live Monitor' : 'Show Live Monitor'}
                  className="p-1 rounded-md text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  {showLiveMonitor ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </button>
              </div>
            </div>

            {showLiveMonitor && (
              <a
                href="/live-monitor"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block w-full aspect-[9/16] bg-[#05070A] overflow-hidden"
              >
                <iframe
                  src="/live-monitor"
                  title="Celoris Live Monitor"
                  loading="lazy"
                  scrolling="no"
                  className="w-full h-full border-0 pointer-events-none select-none"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end justify-center p-2.5 opacity-0 group-hover:opacity-100">
                  <span className="px-2.5 py-1 rounded-full bg-[#0B0F14]/90 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 flex items-center gap-1 shadow-lg">
                    Open Full Screen <ExternalLink className="w-2.5 h-2.5" />
                  </span>
                </div>
              </a>
            )}
          </div>
        </div>

        <div className="mt-auto p-4 border-t border-gray-200">
          <nav className="space-y-1">
            <button 
              onClick={() => signOut()}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-lg font-medium"
            >
              <LogOut className="h-5 w-5" /> Sign out
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
            <span>Trainer Studio</span>
            <span>/</span>
            <span className="text-gray-700">{getPageTitle()}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border transition-all ${isLive ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-gray-200 focus-within:border-emerald-500'}`}>
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">Booth:</span>
               <input 
                 type="text" 
                 value={boothTitle} 
                 onChange={(e) => setBoothTitle(e.target.value)}
                 disabled={isLive}
                 placeholder="e.g. Master Yoga Trainer"
                 className="bg-transparent border-none text-xs font-bold text-gray-700 focus:outline-none w-36"
               />
            </div>

            <div className="flex items-center gap-2.5 bg-gray-50 border border-gray-200 rounded-full px-3 py-1">
               <div className="flex items-center gap-1.5">
                   {isLive ? (
                      <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                   ) : (
                      <Radio className="w-3.5 h-3.5 text-gray-400" />
                   )}
                   <span className={`text-xs font-bold uppercase tracking-wider ${isLive ? 'text-emerald-600' : 'text-gray-500'}`}>
                     {isLive ? 'Live' : 'Open Booth'}
                   </span>
               </div>
               
               <button
                 onClick={() => setIsLive(!isLive)}
                 className={`relative w-10 h-5 rounded-full transition-colors duration-300 focus:outline-none shadow-inner ${isLive ? 'bg-emerald-500' : 'bg-gray-300'}`}
               >
                 <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-300 shadow-sm ${isLive ? 'translate-x-5' : 'translate-x-0'}`} />
               </button>
            </div>
          </div>
        </div>

        <Outlet />
      </main>

      <AnimatePresence>
        {isLive && profile && (
          <LiveBoothManager 
            trainerId={profile.id} 
            trainerName={profile.full_name || 'Trainer'} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
