import { X, ArrowRight, Brain } from 'lucide-react';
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
    <div className="fixed bottom-6 right-6 z-[100] max-w-sm w-full p-4 sm:p-0 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="bg-zinc-950/95 border border-amber-500/20 p-5 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl relative overflow-hidden flex flex-col gap-3">
        {/* Subtle decorative glow */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header Row */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 inline-flex items-center gap-1">
              <Brain size={10} className="animate-pulse" />
              Daily Challenge
            </span>
          </div>
          <button 
            onClick={onClose} 
            className="text-zinc-500 hover:text-white transition-colors duration-200 cursor-pointer"
            aria-label="Close notification"
          >
            <X size={16} />
          </button>
        </div>

        {/* Middle Problem Info Row */}
        <div className="flex items-start gap-3 relative z-10">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] font-mono text-zinc-500">
                #{question.question_no.toString().padStart(2, '0')}
              </span>
              <Badge 
                variant="outline" 
                className="text-[9px] h-4.5 px-1.5 capitalize font-semibold border-amber-500/20 bg-amber-500/5 text-amber-400 py-0"
              >
                {question.difficulty}
              </Badge>
            </div>
            <h3 className="text-sm font-bold text-white tracking-tight capitalize truncate">
              {question.title}
            </h3>
          </div>
        </div>

        {/* Action Button Row */}
        <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-white/5 relative z-10">
          <span className="text-[10px] text-zinc-500">Keep your streak alive!</span>
          <Button 
            onClick={() => onSolve(question.question_no)} 
            className="bg-amber-500 hover:bg-amber-600 text-zinc-950 h-8 px-3.5 rounded-lg text-xs font-bold transition-all duration-300 shadow-md shadow-amber-500/10 hover:shadow-lg hover:shadow-amber-500/25 active:scale-95 flex items-center gap-1 cursor-pointer"
          >
            Solve
            <ArrowRight size={12} />
          </Button>
        </div>
      </div>
    </div>
  );
}
