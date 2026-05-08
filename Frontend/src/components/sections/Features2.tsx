import { ArrowRight, Trophy, Zap, Target, Sparkles, Code2 } from 'lucide-react';
import { Button } from '../ui/button';

interface Features2Props {
  onNavigate: (view: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests') => void;
}

export default function Features2({ onNavigate }: Features2Props) {
  const pillars = [
    {
      title: 'Global Contests',
      description: 'Compete in timed sprints with developers from around the world.',
      icon: <Trophy className="text-blue-500" size={24} />
    },
    {
      title: 'Real-time AI Judging',
      description: 'Get instant feedback on logic, performance, and code quality.',
      icon: <Zap className="text-yellow-500" size={24} />
    },
    {
      title: 'Curated Tracks',
      description: 'Master specific technologies through hand-picked problem sets.',
      icon: <Code2 className="text-emerald-500" size={24} />
    }
  ];

  return (
    <section className="py-32 bg-transparent relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 items-start">
          
          {/* Left: Content */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-6">
              <h2 className="text-5xl md:text-6xl font-black text-white leading-[1.1] tracking-tight">
                Competitive <br />
                Learning at <br />
                <span className="text-gradient">Its Best.</span>
              </h2>
              <p className="text-xl text-zinc-400 leading-relaxed">
                Join a high-performance ecosystem designed to push your limits and accelerate your engineering growth.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                onClick={() => onNavigate('problems')}
                className="bg-white text-black hover:bg-zinc-200 h-14 px-8 text-base font-bold shadow-2xl"
              >
                Start Journey
                <ArrowRight className="ml-2" size={20} />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => onNavigate('leaderboard')}
                className="border-zinc-800 text-white hover:bg-zinc-900 h-14 px-8 text-base font-bold"
              >
                View Ranking
              </Button>
            </div>
          </div>

          {/* Right: Pillars */}
          <div className="lg:col-span-7 space-y-4">
            {pillars.map((pillar, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-8 p-8 rounded-[32px] bg-zinc-900/20 border border-zinc-800/50 hover:border-zinc-700 transition-all duration-300 group"
              >
                <div className="w-16 h-16 rounded-2xl bg-zinc-950 flex items-center justify-center border border-zinc-800 group-hover:scale-110 transition-transform">
                  {pillar.icon}
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">{pillar.title}</h3>
                  <p className="text-zinc-500 leading-relaxed max-w-sm">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
