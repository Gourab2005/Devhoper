import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '../auth/AuthModal';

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
        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center w-full">
          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white leading-tight">
            Master Development{' '}
            <span className="bg-gradient-to-r from-gray-200 via-gray-100 to-gray-300 bg-clip-text text-transparent">
              Like Never Before
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            Learn from real-world development problems, compete with peers, and get AI-powered feedback to accelerate your growth
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            {user ? (
              <Button
                size="lg"
                onClick={() => onNavigate('problems')}
                className="bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white text-base font-semibold shadow-lg hover:shadow-xl transition-shadow"
              >
                Go to Problems
                <ArrowRight className="ml-2" size={20} />
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => setAuthModal('signup')}
                className="bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white text-base font-semibold shadow-lg hover:shadow-xl transition-shadow"
              >
                Start Learning Free
                <ArrowRight className="ml-2" size={20} />
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              onClick={() => onNavigate('contests')}
              className="text-white border-gray-700 hover:border-gray-500 hover:bg-gray-900/50 text-base font-semibold"
            >
              Give Contest
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl mx-auto pt-12">
            <div>
              <div className="text-3xl md:text-4xl font-bold text-white">500+</div>
              <div className="text-sm text-gray-400">Development Problems</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-white">10K+</div>
              <div className="text-sm text-gray-400">Active Students</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-white">99%</div>
              <div className="text-sm text-gray-400">Satisfaction Rate</div>
            </div>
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
