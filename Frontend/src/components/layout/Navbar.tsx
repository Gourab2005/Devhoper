import { useState, useEffect } from 'react';
import { Menu, User as UserIcon, LogOut } from 'lucide-react';
import { Button } from '../ui/button';
import AuthModal from '../auth/AuthModal';
import ProfileModal from '../profile/ProfileModal';
import { useAuth } from '@/context/AuthContext';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export default function Navbar({ 
  onNavigate, 
  currentView 
}: { 
  onNavigate: (view: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile' | 'partnership' | 'dsa' | 'practice-interview') => void,
  currentView: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile' | 'partnership' | 'dsa' | 'practice-interview'
}) {
  const { user, logout } = useAuth();
  const [authModal, setAuthModal] = useState<'signin' | 'signup' | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Listen for global auth modal trigger (e.g. from SolvePage auth gate)
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail === 'signin' || detail === 'signup') {
        setAuthModal(detail);
      } else {
        setAuthModal('signin');
      }
    };
    window.addEventListener('openAuthModal', handler);
    return () => window.removeEventListener('openAuthModal', handler);
  }, []);

  const navLinks = [
    { label: 'Features', href: '#features', view: 'home' as const },
    { label: 'Problems', href: '#problems', view: 'problems' as const },
    { label: 'DSA Prep', href: '#dsa', view: 'dsa' as const },
    { label: 'Practice Interview', href: '#practice-interview', view: 'practice-interview' as const },
    { label: 'Leaderboard', href: '#leaderboard', view: 'leaderboard' as const },
    { label: 'Contests', href: '#contests', view: 'contests' as const },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-black/40 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div 
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => onNavigate('home')}
            >
              <img src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" alt="Devhoper" className="h-8 w-8" />
              <span className="text-xl font-bold text-gradient">
                Devhoper
              </span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const isActive = currentView === link.view && (link.view !== 'home' || link.label === 'Features');
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.view);
                    }}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 border ${
                      isActive
                        ? 'text-white bg-white/5 border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                        : 'text-zinc-400 hover:text-white bg-transparent border-transparent hover:bg-white/5 hover:border-white/5'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-3.5">
              {user ? (
                <div className="flex items-center gap-3.5">
                  <button 
                    onClick={() => setIsProfileOpen(true)}
                    className="flex items-center gap-2.5 px-4 py-1.5 bg-zinc-900/60 border border-zinc-800 rounded-full hover:border-zinc-700 hover:bg-zinc-800/80 transition-all active:scale-95 cursor-pointer shadow-sm"
                  >
                    {user.profilePic ? (
                      <img src={user.profilePic} alt={user.name} className="h-6 w-6 rounded-full border border-zinc-700" />
                    ) : (
                      <UserIcon size={14} className="text-zinc-400" />
                    )}
                    <span className="text-sm text-zinc-300 font-semibold">{user.name || user.email.split('@')[0]}</span>
                  </button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="text-zinc-400 hover:text-red-400 hover:bg-red-500/10 p-2 rounded-full h-9 w-9 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <LogOut size={16} />
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthModal('signin')}
                    className="text-zinc-300 hover:text-white hover:bg-zinc-900/50 px-4 py-2 rounded-full font-semibold transition-all cursor-pointer border border-transparent hover:border-zinc-800"
                  >
                    Sign In
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setAuthModal('signup')}
                    className="bg-white text-black hover:bg-zinc-200 px-5 py-2 rounded-full font-bold transition-all active:scale-95 cursor-pointer shadow-md shadow-white/5"
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Trigger */}
            <Sheet>
              <SheetTrigger className="md:hidden p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/80 text-zinc-400 hover:text-white transition-all active:scale-95 focus:outline-none cursor-pointer">
                <Menu size={20} />
              </SheetTrigger>
              <SheetContent 
                side="right" 
                className="bg-zinc-950/98 border-l border-zinc-900 text-white p-6 backdrop-blur-3xl w-[300px] sm:w-[380px] flex flex-col justify-between h-full gap-0"
              >
                <SheetHeader className="p-0 border-b border-zinc-900 pb-5 flex flex-row items-center justify-between pr-8">
                  <div className="flex items-center space-x-2">
                    <img 
                      src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" 
                      alt="Devhoper" 
                      className="h-8 w-8" 
                    />
                    <SheetTitle className="text-xl font-bold text-gradient">
                      Devhoper
                    </SheetTitle>
                  </div>
                </SheetHeader>

                <div className="flex flex-col gap-2 py-6 flex-grow">
                  {navLinks.map((link) => {
                    const isActive = currentView === link.view && (link.view !== 'home' || link.label === 'Features');
                    return (
                      <a
                        key={link.label}
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(link.view);
                        }}
                        className={`flex items-center px-4 py-3 rounded-xl text-base font-semibold transition-all duration-200 border ${
                          isActive
                            ? 'text-white bg-white/5 border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                            : 'text-zinc-400 hover:text-white bg-transparent border-transparent hover:bg-white/5 hover:border-white/5'
                        }`}
                      >
                        {link.label}
                      </a>
                    );
                  })}
                </div>

                <div className="pt-6 border-t border-zinc-900 mt-auto flex flex-col gap-4">
                  {user ? (
                    <>
                      <div className="flex flex-col gap-2.5">
                        <button 
                          onClick={() => setIsProfileOpen(true)}
                          className="flex items-center gap-3 px-4 py-3 bg-zinc-900/40 border border-zinc-800/60 rounded-xl text-left hover:bg-zinc-800/60 hover:border-zinc-700/60 transition-all active:scale-98 cursor-pointer"
                        >
                          {user.profilePic ? (
                            <img src={user.profilePic} alt={user.name} className="h-10 w-10 rounded-full border border-zinc-800" />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                              <UserIcon size={18} className="text-zinc-400" />
                            </div>
                          )}
                          <div className="flex flex-col min-w-0">
                            <span className="text-zinc-200 font-bold truncate text-sm">
                              {user.name || user.email.split('@')[0]}
                            </span>
                            <span className="text-xs text-zinc-500 font-medium">Edit Profile</span>
                          </div>
                        </button>
                        
                        {user.username && (
                          <button 
                            onClick={() => {
                              window.history.pushState({}, '', `/u/${user.username}`);
                              window.dispatchEvent(new Event('popstate'));
                            }}
                            className="flex items-center gap-3 px-4 py-3 bg-zinc-900/40 border border-zinc-800/60 rounded-xl text-left hover:bg-zinc-800/60 hover:border-zinc-700/60 transition-all active:scale-98 cursor-pointer"
                          >
                            <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                              <UserIcon size={18} className="text-zinc-400" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-zinc-200 font-bold truncate text-sm">Public Profile</span>
                              <span className="text-xs text-zinc-500 font-medium">View public page</span>
                            </div>
                          </button>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        onClick={logout}
                        className="w-full justify-center text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl py-6 font-semibold border border-red-500/5 hover:border-red-500/20 transition-all cursor-pointer"
                      >
                        <LogOut size={18} className="mr-2" />
                        Logout
                      </Button>
                    </>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <Button
                        variant="ghost"
                        onClick={() => setAuthModal('signin')}
                        className="w-full text-zinc-300 hover:text-white hover:bg-zinc-900/60 rounded-xl py-6 font-semibold transition-all border border-transparent hover:border-zinc-800 cursor-pointer"
                      >
                        Sign In
                      </Button>
                      <Button
                        onClick={() => setAuthModal('signup')}
                        className="w-full bg-white text-black hover:bg-zinc-200 font-bold rounded-xl py-6 transition-all shadow-md active:scale-98 cursor-pointer"
                      >
                        Get Started
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      {/* Auth Modal */}
      {authModal && (
        <AuthModal
          type={authModal}
          isOpen={!!authModal}
          onClose={() => setAuthModal(null)}
        />
      )}

      {/* Profile Modal */}
      {user && (
        <ProfileModal 
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
        />
      )}
    </>
  );
}
