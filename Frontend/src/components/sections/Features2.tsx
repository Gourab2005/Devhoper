import { CheckCircle, ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';

export default function Features2() {
  const leftFeatures = [
    'Problem of the Day (POTD)',
    'Weekly Contests',
    'Global Leaderboard',
    'Topic-wise Learning Path',
  ];

  const rightFeatures = [
    'Real-time AI Judging',
    'Detailed Feedback & Tips',
    'Streak Maintenance System',
    'Achievement Badges System',
  ];

  return (
    <section className="w-full section-padding bg-gradient-to-b from-gray-950 to-black relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-gray-600 rounded-full blur-3xl" />
      </div>

      <div className="container-center relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Column */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">
              Competitive Learning at{' '}
              <span className="bg-gradient-to-r from-gray-200 to-gray-400 bg-clip-text text-transparent">
                Its Best
              </span>
            </h2>
            <div className="space-y-4">
              {leftFeatures.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <CheckCircle className="text-gray-300" size={24} />
                  </div>
                  <span className="text-lg text-gray-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column */}
          <div>
            <div className="space-y-4">
              {rightFeatures.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    <CheckCircle className="text-gray-300" size={24} />
                  </div>
                  <span className="text-lg text-gray-300">{feature}</span>
                </div>
              ))}
            </div>
            <Button
              size="lg"
              className="mt-8 bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white text-base font-semibold"
            >
              Start Your Journey
              <ArrowRight className="ml-2" size={20} />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
