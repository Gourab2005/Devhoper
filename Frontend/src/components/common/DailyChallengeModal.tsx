import { X, Calendar, ArrowRight, Brain } from 'lucide-react';
import type { Question } from '../../types/question';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface DailyChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSolve: (questionNo: number) => void;
  question: Question;
}

export default function DailyChallengeModal({ isOpen, onClose, onSolve, question }: DailyChallengeModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
      <div className="bg-zinc-950 border border-amber-500/20 p-6 md:p-8 rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.15)] max-w-md w-full relative animate-in fade-in zoom-in duration-300 overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-12 -left-12 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors duration-200"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center space-y-5 relative z-10">
          {/* Logo container */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-2xl blur-md opacity-40 group-hover:opacity-70 transition-opacity duration-300" />
            <div className="relative w-20 h-20 bg-zinc-900 border border-amber-500/30 rounded-2xl flex items-center justify-center p-3 shadow-xl">
              <Brain className="w-10 h-10 text-amber-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 inline-flex items-center gap-1.5">
              <Calendar size={12} />
              Daily Challenge
            </span>
            <h2 className="text-2xl font-black text-white tracking-tight mt-2">Solve Daily Problem</h2>
            <p className="text-zinc-400 text-xs max-w-xs mx-auto">
              Sharpen your coding skills, earn points, and keep your streak alive!
            </p>
          </div>

          {/* Problem Details Card */}
          <div className="w-full bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-4 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500">
                PROBLEM #{question.question_no.toString().padStart(2, '0')}
              </span>
              <Badge 
                variant="outline" 
                className="text-[10px] h-5 px-2.5 capitalize font-semibold border-amber-500/20 bg-amber-500/5 text-amber-400"
              >
                {question.difficulty}
              </Badge>
            </div>
            <h3 className="text-md font-bold text-white tracking-tight capitalize line-clamp-1">
              {question.title}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {question.topics.slice(0, 3).map((topic) => (
                <span 
                  key={topic} 
                  className="text-[9px] text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-900 capitalize font-medium"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="w-full pt-2 flex flex-col gap-2.5">
            <Button 
              onClick={() => onSolve(question.question_no)} 
              className="w-full bg-amber-500 hover:bg-amber-600 text-zinc-950 h-12 rounded-xl font-extrabold transition-all duration-300 shadow-md shadow-amber-500/10 hover:shadow-lg hover:shadow-amber-500/25 active:scale-98 flex items-center justify-center gap-2"
            >
              Solve Challenge
              <ArrowRight size={16} />
            </Button>
            <button 
              onClick={onClose} 
              className="text-zinc-400 hover:text-zinc-300 text-xs font-semibold py-2 transition-colors duration-200"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
