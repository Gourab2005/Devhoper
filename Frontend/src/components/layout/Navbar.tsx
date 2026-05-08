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
  onNavigate: (view: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile') => void,
  currentView: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile'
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
            <div className="hidden md:flex items-center space-x-8">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.view);
                  }}
                  className={`transition-colors text-sm font-medium ${
                    currentView === link.view && (link.view !== 'home' || link.label === 'Features')
                      ? 'text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsProfileOpen(true)}
                    className="flex items-center gap-2 px-3 py-1 bg-gray-900 border border-gray-800 rounded-full hover:border-gray-600 transition-colors"
                  >
                    {user.profilePic ? (
                      <img src={user.profilePic} alt={user.name} className="h-6 w-6 rounded-full" />
                    ) : (
                      <UserIcon size={16} className="text-gray-400" />
                    )}
                    <span className="text-sm text-gray-300 font-medium">{user.name || user.email.split('@')[0]}</span>
                  </button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="text-gray-400 hover:text-white"
                  >
                    <LogOut size={18} />
                  </Button>
                </div>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthModal('signin')}
                    className="text-gray-300 hover:text-white hover:bg-gray-800"
                  >
                    Sign In
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setAuthModal('signup')}
                    className="bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white"
                  >
                    Get Started
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Trigger */}
            <Sheet>
              <SheetTrigger className="md:hidden text-gray-400 hover:text-white">
                <Menu size={24} />
              </SheetTrigger>
              <SheetContent side="right" className="bg-black border-gray-800 text-white">
                <SheetHeader>
                  <SheetTitle className="text-white text-left">Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-6 mt-8">
                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.view);
                      }}
                      className={`text-lg font-medium transition-colors ${
                        currentView === link.view && (link.view !== 'home' || link.label === 'Features')
                          ? 'text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}
                  <div className="flex flex-col gap-4 pt-6 border-t border-gray-800">
                    {user ? (
                      <>
                        <button 
                          onClick={() => setIsProfileOpen(true)}
                          className="flex items-center gap-3 px-3 py-2 bg-gray-900 rounded-lg text-left"
                        >
                          <UserIcon size={20} className="text-gray-400" />
                          <div className="flex flex-col">
                            <span className="text-gray-200 font-medium">{user.name || user.email.split('@')[0]}</span>
                            <span className="text-xs text-gray-500">Edit Profile</span>
                          </div>
                        </button>
                        {user.username && (
                          <button 
                            onClick={() => {
                              window.history.pushState({}, '', `/u/${user.username}`);
                              window.dispatchEvent(new Event('popstate'));
                            }}
                            className="flex items-center gap-3 px-3 py-2 bg-gray-900 rounded-lg text-left"
                          >
                            <UserIcon size={20} className="text-gray-400" />
                            <div className="flex flex-col">
                              <span className="text-gray-200 font-medium">Public Profile</span>
                              <span className="text-xs text-gray-500">View Public Page</span>
                            </div>
                          </button>
                        )}
                        <Button
                          variant="ghost"
                          onClick={logout}
                          className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <LogOut size={18} className="mr-2" />
                          Logout
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="ghost"
                          onClick={() => setAuthModal('signin')}
                          className="w-full text-gray-300 hover:text-white hover:bg-gray-800"
                        >
                          Sign In
                        </Button>
                        <Button
                          onClick={() => setAuthModal('signup')}
                          className="w-full bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white"
                        >
                          Get Started
                        </Button>
                      </>
                    )}
                  </div>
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
