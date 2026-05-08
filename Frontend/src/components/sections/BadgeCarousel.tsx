import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Badge {
  id: string;
  label: string;
  color: string;
  border: string;
  shadow: string;
  threshold: number;
  icon: string;
  description: string;
}

interface BadgeCarouselProps {
  badges: Badge[];
  type: 'solved' | 'streak';
}

const BadgeCarousel: React.FC<BadgeCarouselProps> = ({ badges, type }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const autoScrollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const startAutoScroll = () => {
    stopAutoScroll();
    autoScrollTimer.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % badges.length);
    }, 2500); // Slightly faster for a more dynamic feel
  };

  const stopAutoScroll = () => {
    if (autoScrollTimer.current) {
      clearInterval(autoScrollTimer.current);
      autoScrollTimer.current = null;
    }
  };

  useEffect(() => {
    startAutoScroll();
    return () => stopAutoScroll();
  }, [badges.length, currentIndex]);

  const getVisibleBadges = () => {
    const len = badges.length;
    const prevIdx = (currentIndex - 1 + len) % len;
    const nextIdx = (currentIndex + 1) % len;
    
    return [
      { badge: badges[prevIdx], position: -1, realIndex: prevIdx },
      { badge: badges[currentIndex], position: 0, realIndex: currentIndex },
      { badge: badges[nextIdx], position: 1, realIndex: nextIdx },
    ];
  };

  return (
    <div className="relative w-full py-24 flex items-center justify-center overflow-visible">
      <div className="relative w-full max-w-5xl h-[350px] flex items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {getVisibleBadges().map(({ badge, position, realIndex }) => (
            <motion.div
              key={`${badge.id}-${realIndex}`}
              initial={{ 
                opacity: 0, 
                scale: 0.5,
                x: position * 400,
                rotateY: position * -45,
              }}
              animate={{ 
                opacity: position === 0 ? 1 : 0.4, 
                scale: position === 0 ? 1.3 : 0.8,
                x: position * 280, 
                zIndex: position === 0 ? 50 : 10,
                rotateY: position * -30,
                filter: position === 0 ? 'blur(0px)' : 'blur(2px)',
              }}
              exit={{ 
                opacity: 0, 
                scale: 0.5,
                x: position * -400,
              }}
              transition={{ 
                type: "spring", 
                stiffness: 150, 
                damping: 20,
              }}
              className="absolute"
              onClick={() => setCurrentIndex(realIndex)}
            >
              <div className="group relative cursor-pointer">
                {/* Large Decorative Badge Container (Inspired by StreakStats) */}
                <div className="relative w-48 h-48 md:w-56 md:h-56 flex items-center justify-center">
                  
                  {/* Outer Rotating Frame */}
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className={`absolute inset-0 rounded-full border-2 border-dashed ${badge.border.split(' ')[0].replace('from', 'border')} opacity-30 shadow-[0_0_30px_currentColor] text-zinc-500`} 
                  />

                  {/* Secondary Inner Ring */}
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className={`absolute inset-4 rounded-full border-2 border-dotted ${badge.border.split(' ')[0].replace('from', 'border')} opacity-50`} 
                  />

                  {/* Main Badge Body */}
                  <div className={`relative w-36 h-36 md:w-40 md:h-40 rounded-full p-[3px] bg-gradient-to-tr ${badge.border} ${badge.shadow} transition-all duration-700 shadow-2xl`}>
                    <div className="w-full h-full rounded-full bg-zinc-900 flex flex-col items-center justify-center relative overflow-hidden shadow-inner border border-white/5">
                      {/* Glass effect */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent pointer-events-none" />
                      
                      {/* Inner Circular Bezel */}
                      <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-zinc-950 flex flex-col items-center justify-center relative z-10 shadow-2xl border border-white/5">
                        <i className={`${badge.icon} text-4xl md:text-5xl ${badge.color} drop-shadow-[0_0_15px_currentColor] mb-2`} />
                        
                        {position === 0 && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center"
                          >
                            <h4 className="text-xs font-black text-white uppercase tracking-[0.2em]">{badge.label}</h4>
                            <p className="text-[8px] text-zinc-500 font-bold uppercase mt-1">
                              {type === 'solved' ? `${badge.threshold}+ Solved` : `${badge.threshold}+ Days`}
                            </p>
                          </motion.div>
                        )}
                      </div>

                      {/* Ambient Glow */}
                      <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${badge.border} to-transparent`} />
                    </div>
                  </div>

                  {/* Decorative High Rank Star */}
                  {position === 0 && (
                    <div className="absolute -top-2 -right-2">
                       <div className={`w-8 h-8 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center shadow-lg animate-bounce`}>
                          <i className="fa-solid fa-star text-yellow-500 text-xs" />
                       </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Navigation Dots */}
      <div className="absolute bottom-4 flex gap-3">
        {badges.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              currentIndex === idx ? 'w-10 bg-gradient-to-r from-blue-500 to-purple-500' : 'w-2 bg-zinc-800 hover:bg-zinc-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default BadgeCarousel;
