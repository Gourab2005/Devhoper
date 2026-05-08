import React from 'react';
import { Trophy, Rocket, Sparkles, Timer, Users } from 'lucide-react';

const ContestsPage = () => {
  return (
    <div className="relative min-h-[80vh] flex items-center justify-center overflow-hidden py-20 px-4">
      {/* Blurred Background Mockup */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20 filter blur-xl scale-110">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 p-12">
           {[...Array(6)].map((_, i) => (
             <div key={i} className="p-8 bg-zinc-900/50 rounded-3xl border border-zinc-800 space-y-4">
               <div className="h-4 w-32 bg-zinc-800 rounded" />
               <div className="h-8 w-64 bg-zinc-800 rounded" />
               <div className="flex gap-4">
                 <div className="h-4 w-16 bg-zinc-800 rounded" />
                 <div className="h-4 w-16 bg-zinc-800 rounded" />
               </div>
             </div>
           ))}
        </div>
      </div>

      {/* Coming Soon Overlay */}
      <div className="relative z-10 text-center space-y-8 max-w-2xl mx-auto">
        {/* <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-bold uppercase tracking-widest animate-pulse">
          <Timer size={16} />
          Scheduled for Q3 2024
        </div> */}

        <div className="space-y-4">
          <h1 className="text-6xl md:text-7xl font-black text-white tracking-tight">
            Competitive <br />
            <span className="text-gradient">Contests</span>
          </h1>
          <p className="text-xl text-zinc-400 leading-relaxed">
            Real-time coding battles are on the horizon. Face off against developers in timed sprints, earn prestige, and win exclusive digital assets.
          </p>
        </div>

        {/* <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-8">
           <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
             <Users className="text-blue-500" size={20} />
             Live Multiplayer
           </div>
           <div className="w-1 h-1 rounded-full bg-zinc-700 hidden sm:block" />
           <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
             <Trophy className="text-yellow-500" size={20} />
             Cash Rewards
           </div>
           <div className="w-1 h-1 rounded-full bg-zinc-700 hidden sm:block" />
           <div className="flex items-center gap-3 text-zinc-500 text-sm font-medium">
             <Rocket className="text-emerald-500" size={20} />
             Global Prestige
           </div>
        </div> */}
      </div>
    </div>
  );
};

export default ContestsPage;
