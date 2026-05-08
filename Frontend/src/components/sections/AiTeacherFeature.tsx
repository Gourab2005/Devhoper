import React from 'react';
import EngineerAvatar from '../ai-teacher/EngineerAvatar';
import { Sparkles, Brain, Mic, MessageSquare, Shield } from 'lucide-react';

const AiTeacherFeature: React.FC = () => {
  const features = [
    {
      title: "Pedagogical Hints",
      description: "GD guides you through logic without spoiling the final solution.",
      icon: <Brain size={20} className="text-blue-500" />
    },
    {
      title: "Voice-First Mentorship",
      description: "Natura English speech synthesis for realistic interaction.",
      icon: <Mic size={20} className="text-purple-500" />
    },
    {
      title: "Real-time Feedback",
      description: "Instant analysis of your code quality and edge case handling.",
      icon: <Sparkles size={20} className="text-yellow-500" />
    }
  ];

  return (
    <section className="py-32 bg-transparent relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-20">
          
          {/* Left: Content */}
          <div className="flex-1 max-w-xl space-y-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/50 border border-zinc-700 text-zinc-400 text-xs font-bold uppercase tracking-widest">
                <Shield size={14} className="text-emerald-500" />
                AI Engineering Mentor
              </div>
              <h2 className="text-5xl md:text-6xl font-black text-white leading-[1.1]">
                Meet <span className="text-gradient">GD</span>.
              </h2>
              <p className="text-xl text-zinc-400 leading-relaxed">
                Your personal senior engineer, available 24/7. GD doesn't just judge your code—he helps you think like a developer.
              </p>
            </div>

            <div className="space-y-6">
              {features.map((f, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-2xl hover:bg-zinc-900/40 transition-colors border border-transparent hover:border-zinc-800 group">
                  <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-800 group-hover:scale-110 transition-transform">
                    {f.icon}
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg mb-1">{f.title}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed">{f.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Visual */}
          <div className="flex-1 w-full max-w-md">
            <div className="relative aspect-square">
              {/* Minimal "GD" Interface */}
              <div className="absolute inset-0 bg-zinc-950 rounded-[48px] border border-zinc-800 flex flex-col items-center justify-center shadow-2xl overflow-hidden">
                {/* Status Bar */}
                <div className="absolute top-8 inset-x-0 px-10 flex justify-between items-center text-[10px] font-black text-zinc-600 uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    Online
                  </div>
                  <div>ID: GD-001</div>
                </div>

                {/* Avatar Core */}
                <div className="scale-[2.5] mt-4">
                   <EngineerAvatar isTalking={true} />
                </div>

              </div>

              {/* Decorative Glow */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-blue-600/10 to-purple-600/10 blur-2xl rounded-[60px] -z-10" />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AiTeacherFeature;
