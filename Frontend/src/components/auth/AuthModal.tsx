import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Mail, Lock, User, ArrowRight, ShieldCheck, Zap, Trophy, Code2, Brain, X } from 'lucide-react';
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import * as authService from '@/services/authService';
import { useAuth } from '@/context/AuthContext';

interface AuthModalProps {
  type: 'signin' | 'signup';
  isOpen: boolean;
  onClose: () => void;
}

const motivationalSlides = [
  {
    icon: Code2,
    title: "Master Dev Interviews",
    body: "500+ curated questions covering frontend, backend, DevOps and system design — written by engineers who've been there.",
    accent: "from-zinc-400 to-zinc-200",
    glow: "bg-zinc-400",
  },
  {
    icon: Trophy,
    title: "Earn Real Badges",
    body: "Solve problems. Earn ranks. From Novice to Legendary — every badge you unlock is a milestone worth sharing.",
    accent: "from-zinc-500 to-zinc-300",
    glow: "bg-zinc-500",
  },
  {
    icon: Brain,
    title: "AI-Powered Feedback",
    body: "Your personal AI teacher scores your answers, suggests improvements, and helps you understand every concept deeply.",
    accent: "from-zinc-600 to-zinc-400",
    glow: "bg-zinc-600",
  },
  {
    icon: Zap,
    title: "Build Momentum Daily",
    body: "Track your streaks, climb the leaderboard and stay consistent. Real growth happens one day at a time.",
    accent: "from-zinc-400 to-zinc-200",
    glow: "bg-zinc-400",
  },
];

export default function AuthModal({ type, isOpen, onClose }: AuthModalProps) {
  const { login: setAuth } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup' | 'otp' | 'forgot' | 'forgot-otp'>(type);
  const [slideIndex, setSlideIndex] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setMode(type);
    setError(null);
    setSuccess(null);
  }, [type, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setSlideIndex(i => (i + 1) % motivationalSlides.length);
        setAnimating(false);
      }, 350);
    }, 3500);
    return () => clearInterval(timer);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen]);

  const [formData, setFormData] = useState({ name: '', username: '', email: '', password: '', confirmPassword: '', otp: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignUp = mode === 'signup';
  const isOtp = mode === 'otp';
  const isForgot = mode === 'forgot';
  const isForgotOtp = mode === 'forgot-otp';
  const slide = motivationalSlides[slideIndex];
  const SlideIcon = slide.icon;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    if (e.target.name === 'username') {
      value = value.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (/^\d/.test(value)) {
        setError("Username must not start with a number");
        value = value.replace(/^\d+/, '');
      } else {
        setError(null);
      }
    }
    setFormData({ ...formData, [e.target.name]: value });
    if (e.target.name !== 'username') {
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (mode === 'signup') {
        if (/[^a-z0-9]/.test(formData.username)) {
          throw new Error("Username must contain only letters and numbers with no spaces");
        }
        if (formData.username !== formData.username.toLowerCase()) {
          throw new Error("Username must be all lowercase");
        }
        if (/^\d/.test(formData.username)) {
          throw new Error("Username must not start with a number");
        }
        if (formData.password !== formData.confirmPassword) throw new Error("Passwords do not match");
        await authService.signup({ email: formData.email, password: formData.password, name: formData.name, username: formData.username });
        setMode('otp');
      } else if (mode === 'otp') {
        const result = await authService.verifyOtp({ email: formData.email, otp: formData.otp });
        setAuth(result.user, result.token);
        onClose();
      } else if (mode === 'forgot') {
        if (formData.password !== formData.confirmPassword) throw new Error("Passwords do not match");
        await authService.requestForgotPassword({ email: formData.email, password: formData.password });
        setMode('forgot-otp');
      } else if (mode === 'forgot-otp') {
        await authService.verifyForgotPassword({ email: formData.email, otp: formData.otp });
        setSuccess("Password reset successful! Please sign in with your new password.");
        setMode('signin');
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '', otp: '' }));
      } else {
        const result = await authService.login({ email: formData.email, password: formData.password });
        setAuth(result.user, result.token);
        onClose();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputCls = "pl-9 h-11 bg-white/5 border-white/10 focus:border-zinc-400/60 focus:ring-1 focus:ring-zinc-400/20 text-white placeholder:text-white/20 rounded-xl text-sm";

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Card — horizontal flex */}
      <div
        className="relative flex flex-row w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
        style={{ maxWidth: '780px', minHeight: '540px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Left: Motivational Panel ── */}
        <div
          className="flex flex-col relative overflow-hidden p-8"
          style={{ width: '42%', background: '#050810', flexShrink: 0 }}
        >
          {/* Animated glow blob */}
          <div
            className={`absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-15 transition-all duration-700 ${slide.glow}`}
          />
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-zinc-900/50 blur-2xl" />

          {/* Logo */}
          <div className="relative z-10 flex flex-col items-start gap-4">
            <img src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" alt="Devhoper" className="h-24 w-24 object-contain drop-shadow-2xl" />
            <span className="text-white font-black text-4xl tracking-tighter">Devhoper</span>
          </div>

          {/* Slide content wrapper to center vertically */}
          <div className="flex-1 flex flex-col justify-center">
            {/* Slide content */}
            <div
              className="relative z-10 flex flex-col gap-5"
              style={{
                opacity: animating ? 0 : 1,
                transform: animating ? 'translateY(10px)' : 'translateY(0)',
                transition: 'opacity 0.35s ease, transform 0.35s ease',
              }}
            >
              {/* Animated icon */}
              <div className="relative w-16 h-16">
                <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${slide.accent} opacity-25 animate-ping`} style={{ animationDuration: '2s' }} />
                <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${slide.accent} opacity-15 animate-pulse`} />
                <div className={`relative w-16 h-16 rounded-full bg-gradient-to-br ${slide.accent} flex items-center justify-center shadow-lg`}>
                  <SlideIcon className="w-7 h-7 text-white" />
                </div>
              </div>

              <div>
                <h2 className="text-[1.4rem] font-black text-white leading-tight mb-2">{slide.title}</h2>
                <p className="text-sm text-white/45 leading-relaxed">{slide.body}</p>
              </div>

              {/* Dot indicators */}
              <div className="flex gap-1.5">
                {motivationalSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIndex(i)}
                    className="h-1 rounded-full transition-all duration-300"
                    style={{ width: i === slideIndex ? '1.5rem' : '0.5rem', background: i === slideIndex ? '#e4e4e7' : 'rgba(255,255,255,0.15)' }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Removed Stats Block */}
        </div>

        {/* ── Right: Form Panel ── */}
        <div
          className="flex-1 flex flex-col justify-center relative p-8"
          style={{ background: '#09090b' }}
        >
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zinc-400/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/10 transition-all"
          >
            <X size={16} />
          </button>

          <div className="max-w-[320px] w-full mx-auto space-y-5">
            {/* Header */}
            <div>
              <h3 className="text-2xl font-black text-white">
                {isOtp || isForgotOtp ? 'Check your email' : isSignUp ? 'Create account' : isForgot ? 'Reset Password' : 'Welcome back'}
              </h3>
              <p className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                {isOtp || isForgotOtp ? `OTP sent to ${formData.email}` : isSignUp ? 'Start your dev journey today' : isForgot ? 'Enter your details to reset your password' : 'Sign in to continue to Devhoper'}
              </p>
            </div>

            {/* Success */}
            {success && (
              <div className="p-3 rounded-xl text-sm border" style={{ background: 'rgba(34,197,94,0.08)', borderColor: 'rgba(34,197,94,0.2)', color: '#4ade80' }}>
                {success}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="p-3 rounded-xl text-sm border" style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.2)', color: '#f87171' }}>
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              {isOtp || isForgotOtp ? (
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold text-white/40 uppercase tracking-wider">OTP Code</Label>
                  <div className="relative">
                    <ShieldCheck size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                    <Input name="otp" type="text" placeholder="123456" value={formData.otp} onChange={handleChange} required className={inputCls} />
                  </div>
                </div>
              ) : (
                <>
                  {isSignUp && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Full Name</Label>
                        <div className="relative">
                          <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                          <Input name="name" type="text" placeholder="John Doe" value={formData.name} onChange={handleChange} required className={inputCls} />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Username</Label>
                        <div className="relative">
                          <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                          <Input name="username" type="text" placeholder="johndoe" value={formData.username} onChange={handleChange} required className={inputCls} />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Email</Label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                      <Input name="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required className={inputCls} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <Label className="text-[11px] font-bold text-white/40 uppercase tracking-wider">
                        {isForgot ? 'New Password' : 'Password'}
                      </Label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setError(null);
                            setSuccess(null);
                          }}
                          className="text-[11px] font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                      <Input name="password" type="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required className={inputCls} />
                    </div>
                  </div>

                  {(isSignUp || isForgot) && (
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-bold text-white/40 uppercase tracking-wider">Confirm Password</Label>
                      <div className="relative">
                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
                        <Input name="confirmPassword" type="password" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} required className={inputCls} />
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 mt-1 relative overflow-hidden group transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #18181b, #27272a)', boxShadow: '0 4px 20px rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
                ) : (
                  <>{isOtp || isForgotOtp ? 'Verify OTP' : isSignUp ? 'Create Account' : isForgot ? 'Proceed' : 'Sign In'} <ArrowRight size={15} /></>
                )}
              </button>
            </form>

            {/* Toggle link */}
            <p className="text-center text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
              {isOtp ? (
                <>Didn't receive code?{' '}<button onClick={() => { setMode('signup'); setError(null); }} className="text-zinc-300 hover:text-white font-semibold transition-colors cursor-pointer">Try again</button></>
              ) : isForgotOtp ? (
                <>Didn't receive code?{' '}<button onClick={() => { setMode('forgot'); setError(null); }} className="text-zinc-300 hover:text-white font-semibold transition-colors cursor-pointer">Try again</button></>
              ) : isForgot ? (
                <>Remember your password?{' '}<button onClick={() => { setMode('signin'); setError(null); }} className="text-zinc-300 hover:text-white font-semibold transition-colors cursor-pointer">Sign in</button></>
              ) : isSignUp ? (
                <>Already have an account?{' '}<button onClick={() => { setMode('signin'); setError(null); }} className="text-zinc-300 hover:text-white font-semibold transition-colors cursor-pointer">Sign in</button></>
              ) : (
                <>Don't have an account?{' '}<button onClick={() => { setMode('signup'); setError(null); }} className="text-zinc-300 hover:text-white font-semibold transition-colors cursor-pointer">Sign up</button></>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
