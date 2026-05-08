import React from 'react';
import { Trophy, Rocket, Sparkles } from 'lucide-react';

const LeaderboardPage = () => {
  return (
    <div className="relative min-h-[80vh] flex items-center justify-center overflow-hidden py-20 px-4">
      {/* Blurred Background Mockup */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20 filter blur-xl scale-110">
        <div className="max-w-4xl mx-auto space-y-8 p-12">
           {[...Array(10)].map((_, i) => (
             <div key={i} className="flex items-center gap-6 p-6 bg-zinc-900/50 rounded-2xl border border-zinc-800">
               <div className="w-12 h-12 rounded-full bg-zinc-800" />
               <div className="h-4 w-48 bg-zinc-800 rounded" />
               <div className="ml-auto h-4 w-24 bg-zinc-800 rounded" />
             </div>
           ))}
        </div>
      </div>

      {/* Coming Soon Overlay */}
      <div className="relative z-10 text-center space-y-8 max-w-2xl mx-auto">
        {/* <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-bold uppercase tracking-widest animate-pulse">
          <Sparkles size={16} />
          Development in Progress
        </div> */}

        <div className="space-y-4">
          <h1 className="text-6xl md:text-7xl font-black text-white tracking-tight">
            Leaderboard <br />
            <span className="text-gradient">Coming Soon</span>
          </h1>
          <p className="text-xl text-zinc-400 leading-relaxed">
            We're building a global arena for top-tier developers. Soon you'll be able to track your rank, compete for prizes, and climb to the top.
          </p>
        </div>

        {/* <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
           <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
             <Trophy className="text-yellow-500" size={20} />
             Global Ranking
           </div>
           <div className="w-1 h-1 rounded-full bg-zinc-700 hidden sm:block" />
           <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
             <Rocket className="text-purple-500" size={20} />
             Weekly Prizes
           </div>
        </div> */}
      </div>
    </div>
  );
};

export default LeaderboardPage;
