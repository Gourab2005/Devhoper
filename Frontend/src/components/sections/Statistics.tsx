import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView, useSpring, useTransform } from 'framer-motion';
import { Users, TrendingUp, Award, Clock, Globe, Code2, Rocket, Zap } from 'lucide-react';

const CountUp = ({ value }: { value: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  
  // Parse numeric part
  const numericValue = parseInt(value.replace(/[^0-9]/g, '')) || 0;
  const suffix = value.replace(/[0-9]/g, '');

  const springValue = useSpring(0, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    if (isInView) {
      springValue.set(numericValue);
    }
  }, [isInView, numericValue, springValue]);

  const displayValue = useTransform(springValue, (latest) => 
    Math.floor(latest).toLocaleString() + suffix
  );

  return <motion.span ref={ref}>{displayValue}</motion.span>;
};

const stats = [
  {
    id: 1,
    icon: Users,
    value: '12000+',
    label: 'Active Learners',
    description: 'A thriving community of developers leveling up daily.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20'
  },
  {
    id: 2,
    icon: Code2,
    value: '850+',
    label: 'Curated Problems',
    description: 'Expertly designed challenges across all tech stacks.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20'
  },
  {
    id: 3,
    icon: Award,
    value: '99%',
    label: 'Success Rate',
    description: 'Users report significant career growth and skill improvement.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20'
  },
  {
    id: 4,
    icon: Zap,
    value: '24/7',
    label: 'AI Guidance',
    description: 'Real-time pedagogical support from our AI mentors.',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20'
  },
];

export default function Statistics() {
  return (
    <section className="py-24 bg-transparent relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-sm font-black text-blue-500 uppercase tracking-[0.3em]">Our Impact</h2>
          <p className="text-3xl md:text-4xl font-bold text-white">Metrics that define our <span className="text-gradient">excellence</span></p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={stat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className={`group relative p-8 rounded-3xl bg-zinc-900/40 border ${stat.border} hover:bg-zinc-800/50 transition-all duration-500`}
              >
                {/* Hover Glow */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl bg-gradient-to-br ${stat.bg.replace('10', '5')} pointer-events-none`} />
                
                <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                  <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center border ${stat.border} group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                    <Icon size={28} className={stat.color} />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="text-4xl font-black text-white tracking-tight">
                      <CountUp value={stat.value} />
                    </div>
                    <div className={`text-sm font-bold uppercase tracking-widest ${stat.color}`}>
                      {stat.label}
                    </div>
                  </div>
                  
                  <p className="text-sm text-zinc-500 leading-relaxed">
                    {stat.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
