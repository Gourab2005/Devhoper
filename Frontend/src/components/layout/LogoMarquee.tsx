import React from 'react';

const LogoMarquee: React.FC = () => {
  const logos = [
    { name: 'Firebase', color: '#FFCA28' },
    { name: 'Supabase', color: '#3ECF8E' },
    { name: 'GitHub', color: '#FFFFFF' },
    { name: 'HuggingFace', color: '#FFD21E' },
    { name: 'Groq', color: '#F55036' },
    { name: 'Vercel', color: '#FFFFFF' },
  ];

  // Duplicate logos for seamless infinite scroll
  const displayLogos = [...logos, ...logos, ...logos, ...logos];

  return (
    <div className="py-12 bg-black border-y border-zinc-900/50 overflow-hidden relative">
      {/* Gradient Fades for edges */}
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-black to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-black to-transparent z-10" />

      <div className="flex gap-16 animate-marquee whitespace-nowrap items-center">
        {displayLogos.map((logo, index) => (
          <div 
            key={index} 
            className="flex items-center gap-3 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all duration-500 cursor-default"
          >
            <div 
              className="w-2 h-2 rounded-full" 
              style={{ backgroundColor: logo.color }} 
            />
            <span className="text-xl font-bold tracking-tighter text-white uppercase italic">
              {logo.name}
            </span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          animation: marquee 30s linear infinite;
          width: max-content;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default LogoMarquee;
