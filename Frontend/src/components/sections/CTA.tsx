import { useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import AuthModal from '../auth/AuthModal';

export default function CTA() {
  const [authModal, setAuthModal] = useState<'signin' | 'signup' | null>(null);
  const [email, setEmail] = useState('');

  return (
    <>
      <section className="w-full section-padding bg-gradient-to-b from-black to-gray-950 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gray-600 rounded-full blur-3xl" />
        </div>

        <div className="container-center relative z-10 max-w-4xl">
          <div className="text-center w-full">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 w-full">
              Ready to Master{' '}
              <span className="text-gradient">
                Development?
              </span>
            </h2>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Join over 10,000 developers mastering real-world problems with AI-powered feedback
            </p>

            {/* Email Signup */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mb-6">
              <div className="flex-1 relative">
                <Mail size={18} className="absolute left-3 top-3 text-gray-600 z-10" />
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 h-12 bg-gray-900 border-gray-700 focus:border-gray-500 text-white placeholder-gray-500"
                />
              </div>
              <Button
                size="lg"
                onClick={() => setAuthModal('signup')}
                className="h-12 bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white font-semibold"
              >
                Get Started
                <ArrowRight className="ml-2" size={18} />
              </Button>
            </div>

            {/* Secondary CTA */}
            <div className="text-sm text-gray-400">
              or{' '}
              <button
                onClick={() => setAuthModal('signin')}
                className="text-white hover:text-gray-300 font-medium transition-colors"
              >
                sign in to your account
              </button>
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
