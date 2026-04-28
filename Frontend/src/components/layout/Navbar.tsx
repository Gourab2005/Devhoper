import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '../ui/button';
import AuthModal from '../auth/AuthModal';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export default function Navbar() {
  const [authModal, setAuthModal] = useState<'signin' | 'signup' | null>(null);

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'Problems', href: '#problems' },
    { label: 'Leaderboard', href: '#leaderboard' },
    { label: 'Contests', href: '#contests' },
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <img src="/D.png" alt="Devhoper" className="h-8 w-8" />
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
                  className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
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
            </div>

            {/* Mobile Menu Trigger */}
            <Sheet>
              <SheetTrigger>
                <button
                  className="md:hidden text-gray-400 hover:text-white"
                >
                  <Menu size={24} />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-black border-gray-800 text-white">
                <SheetHeader>
                  <SheetTitle className="text-white">Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-6 mt-8">
                  {navLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      className="text-gray-300 hover:text-white text-lg font-medium"
                    >
                      {link.label}
                    </a>
                  ))}
                  <div className="flex flex-col gap-4 pt-6 border-t border-gray-800">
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
    </>
  );
}
