import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '../auth/AuthModal';
import { motion } from 'framer-motion';

const floatingIcons = [
  // Left Side
  {
    left: '8%',
    top: '15%',
    color: '#61dafb',
    size: 'text-2xl',
    duration: 6,
    delay: 0,
    baseRotate: -15,
    render: () => <i className="fa-brands fa-react animate-[spin_15s_linear_infinite]"></i>
  },
  {
    left: '14%',
    top: '32%',
    color: '#f7df1e',
    size: 'text-2xl',
    duration: 5,
    delay: 1.5,
    baseRotate: 10,
    render: () => <i className="fa-brands fa-js"></i>
  },
  {
    left: '6%',
    top: '50%',
    color: '',
    size: 'text-2xl',
    duration: 7,
    delay: 0.5,
    baseRotate: -5,
    render: () => (
      <svg viewBox="0 0 100 100" className="w-6 h-6 fill-[#3178c6]">
        <rect width="100" height="100" rx="15" />
        <text x="30" y="78" fontFamily="sans-serif" fontWeight="900" fontSize="55" fill="black">TS</text>
      </svg>
    )
  },
  {
    left: '22%',
    top: '10%',
    color: '#ffffff',
    size: 'text-2xl',
    duration: 8,
    delay: 2,
    baseRotate: 5,
    render: () => (
      <svg viewBox="0 0 100 100" className="w-6 h-6 stroke-white fill-none" strokeWidth="8">
        <circle cx="50" cy="50" r="44" stroke="white" />
        <path d="M35 70V30 M35 38 L65 72 M65 70V45" stroke="white" strokeLinecap="round" />
      </svg>
    )
  },
  {
    left: '24%',
    top: '60%',
    color: '#10b981',
    size: 'text-2xl',
    duration: 6.5,
    delay: 1,
    baseRotate: 12,
    render: () => <i className="fa-solid fa-microchip"></i>
  },
  {
    left: '15%',
    top: '70%',
    color: '#eab308',
    size: 'text-xl',
    duration: 5.5,
    delay: 2.5,
    baseRotate: -8,
    render: () => <i className="fa-solid fa-bolt"></i>
  },

  // Right Side
  {
    right: '8%',
    top: '15%',
    color: '#e11d48',
    size: 'text-2xl',
    duration: 6.2,
    delay: 0.8,
    baseRotate: 15,
    render: () => <i className="fa-brands fa-java"></i>
  },
  {
    right: '14%',
    top: '32%',
    color: '#06b6d4',
    size: 'text-2xl',
    duration: 5.2,
    delay: 1.8,
    baseRotate: -10,
    render: () => <i className="fa-solid fa-database"></i>
  },
  {
    right: '6%',
    top: '50%',
    color: '',
    size: 'text-2xl',
    duration: 7.2,
    delay: 0.3,
    baseRotate: 8,
    render: () => (
      <svg viewBox="0 0 64 64" className="w-6 h-6 fill-[#336791]">
        <path d="M47.7 22.8c-1.4-1.9-3.6-3.2-6.1-3.6-2.5-.4-5.1.2-7.2 1.6-1.1-.9-2.5-1.4-4-1.4h-2.1c-1.5 0-2.9.5-4 1.4-2.1-1.4-4.7-2-7.2-1.6-2.5.4-4.7 1.7-6.1 3.6-1.7 2.3-2.3 5.2-1.8 8.1.6 3.6 2.8 6.7 6 8.3v7.3c0 2.2 1.8 4 4 4h18.2c2.2 0 4-1.8 4-4v-7.3c3.2-1.6 5.4-4.7 6-8.3.5-2.9-.1-5.8-1.8-8.1zM28.4 48H18c-.6 0-1-.4-1-1v-4.9c1 .4 2.1.6 3.2.7h8.2V48zm2.6-8.9h-8.2c-.9-.1-1.9-.2-2.8-.5-.8-.3-1.6-.7-2.3-1.2 2-2.1 4.7-3.3 7.6-3.3H26c1.1 0 2 .9 2 2v2.7c0 .2.4.3.5.3s.5-.1.5-.3v-2.7c0-2.2-1.8-4-4-4h-2.7c-3.6 0-7 1.5-9.4 4.1.3-1.5.9-2.8 1.9-3.9 1.4-1.6 3.4-2.6 5.6-2.9 2.2-.3 4.4.2 6.2 1.4 1 1 2.3 1.5 3.8 1.5h2.1c1.5 0 2.8-.5 3.8-1.5 1.8-1.2 4-1.7 6.2-1.4 2.2.3 4.2 1.3 5.6 2.9 1 1.1 1.6 2.4 1.9 3.9-2.4-2.6-5.8-4.1-9.4-4.1H38c-2.2 0-4 1.8-4 4v2.7c0 .2.4.3.5.3s.5-.1.5-.3V38c0-1.1.9-2 2-2h2.7c2.9 0 5.6 1.2 7.6 3.3-.7.5-1.5.9-2.3 1.2-.9.3-1.9.4-2.8.5H31v8.9zm16 1.9c0 .6-.4 1-1 1H33.6v-5.2H42c1.1-.1 2.2-.3 3.2-.7v4.9z"/>
      </svg>
    )
  },
  {
    right: '22%',
    top: '10%',
    color: '#f05032',
    size: 'text-2xl',
    duration: 7.8,
    delay: 2.2,
    baseRotate: -5,
    render: () => <i className="fa-brands fa-git-alt"></i>
  },
  {
    right: '24%',
    top: '60%',
    color: '#ffffff',
    size: 'text-2xl',
    duration: 6.8,
    delay: 1.2,
    baseRotate: -12,
    render: () => <i className="fa-brands fa-github"></i>
  },
  {
    right: '15%',
    top: '70%',
    color: '#f3f4f6',
    size: 'text-xl',
    duration: 5.8,
    delay: 2.8,
    baseRotate: 8,
    render: () => <i className="fa-brands fa-linux"></i>
  }
];

export default function Hero({ 
  onNavigate 
}: { 
  onNavigate: (view: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests') => void 
}) {
  const { user } = useAuth();
  const [authModal, setAuthModal] = useState<'signin' | 'signup' | null>(null);

  return (
    <>
      <section className="relative w-full min-h-screen bg-transparent overflow-hidden flex flex-col items-center justify-center section-padding">
        {/* Floating Background Icons */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
          {floatingIcons.map((ico, idx) => (
            <motion.div
              key={idx}
              className="absolute hidden md:flex items-center justify-center rounded-2xl bg-zinc-950/40 border border-white/5 backdrop-blur-sm shadow-xl p-3.5 cursor-pointer select-none"
              style={{
                left: ico.left,
                right: ico.right,
                top: ico.top,
                color: ico.color || undefined,
              }}
              animate={{
                y: [0, -20, 20, -10, 10, 0],
                x: [0, 10, -10, 15, -15, 0],
                rotate: [ico.baseRotate, ico.baseRotate + 15, ico.baseRotate - 15, ico.baseRotate],
              }}
              whileHover={{
                x: (Math.random() - 0.5) * 120,
                y: (Math.random() - 0.5) * 120,
                scale: 1.15,
                rotate: (Math.random() - 0.5) * 60,
                transition: { type: "spring", stiffness: 350, damping: 10 }
              }}
              transition={{
                duration: ico.duration + 4,
                delay: ico.delay,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
            >
              <div className={ico.size}>
                {ico.render()}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 text-white leading-tight tracking-tight flex flex-wrap justify-center gap-x-3 sm:gap-x-4 select-none">
            {["Master", "Development", "Like", "Never", "Before"].map((word, i) => (
              <motion.span
                key={word + i}
                className="inline-block bg-gradient-to-r from-zinc-100 via-zinc-400 to-white bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift cursor-default"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                whileHover={{ y: -5, scale: 1.05, filter: "drop-shadow(0 0 10px rgba(255,255,255,0.25))" }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.08,
                  ease: [0.2, 0.65, 0.3, 0.9],
                  type: "spring",
                  stiffness: 150,
                  damping: 12
                }}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            Learn from real-world development problems, compete with peers, and get AI-powered feedback to accelerate your growth
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-5 justify-center items-center mb-12">
            {user ? (
              <Button
                onClick={() => onNavigate('problems')}
                className="group bg-white hover:bg-zinc-100 text-black text-base font-bold px-8 h-14 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_4px_20px_rgba(255,255,255,0.12)] hover:shadow-[0_4px_30px_rgba(255,255,255,0.22)] flex items-center justify-center gap-2 cursor-pointer"
              >
                Go to Problems
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" size={18} />
              </Button>
            ) : (
              <Button
                onClick={() => setAuthModal('signup')}
                className="group bg-white hover:bg-zinc-100 text-black text-base font-bold px-8 h-14 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_4px_20px_rgba(255,255,255,0.12)] hover:shadow-[0_4px_30px_rgba(255,255,255,0.22)] flex items-center justify-center gap-2 cursor-pointer"
              >
                Start Learning Free
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" size={18} />
              </Button>
            )}
            <Button
              onClick={() => onNavigate('contests')}
              className="bg-transparent hover:bg-white/5 text-white border border-white/10 hover:border-white/20 text-base font-bold px-8 h-14 rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center cursor-pointer"
            >
              Give Contest
            </Button>
          </div>


        </div>
      </section>

      {/* Auth Modal */}
      {authModal && (
        <AuthModal
          type={authModal}
          isOpen={!!authModal}
          onClose={() => setAuthModal(null)}
        />
      )}
    </>
  );
}
