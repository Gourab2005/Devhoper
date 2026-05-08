import BadgeCarousel from './BadgeCarousel';
import { SOLVE_BADGES, STREAK_BADGES } from '../../constants/badges';

const BadgeShowcase = () => {
  return (
    <section className="py-24 bg-transparent relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Gamified <span className="text-gradient">Rewards</span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
            Stay motivated with our multi-tier badge system. Earn prestigious ranks as you solve problems and maintain your daily streak.
          </p>
        </div>

        <div className="space-y-32">
          {/* Problem Solving Badges */}
          <div className="space-y-12">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
              <h3 className="text-xl font-bold text-zinc-300 uppercase tracking-[0.3em]">Problem Solver Series</h3>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
            </div>
            
            <BadgeCarousel badges={SOLVE_BADGES} type="solved" />
          </div>

          {/* Streak Badges */}
          <div className="space-y-12">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
              <h3 className="text-xl font-bold text-zinc-300 uppercase tracking-[0.3em]">Streak Master Series</h3>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
            </div>

            <BadgeCarousel badges={STREAK_BADGES} type="streak" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default BadgeShowcase;
