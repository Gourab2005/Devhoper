import { useState, useEffect, useCallback } from 'react';
import {
  Trophy,
  Clock,
  ChevronRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Sparkles,
  Timer,
  Lock,
  LogIn,
  Medal,
  Zap,
  TrendingUp,
  RefreshCw,
  Lightbulb,
  BarChart3,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useAuth } from '../../context/AuthContext';
import CodeEditor from '@uiw/react-textarea-code-editor';
import '@uiw/react-textarea-code-editor/dist.css';
import {
  getUpcomingContests,
  getPastContests,
  getContestDetails,
  submitContestSolution,
  getContestLeaderboard,
  getContestHistory,
  invalidateContestCaches,
} from '../../services/contestService';
import type {
  Contest,
  ContestDetails,
  ContestSubmitResult,
  LeaderboardEntry,
  ContestHistoryEntry,
} from '../../types/contest';

// ─── Helpers ────────────────────────────────────────────────────────────────

const SERIES_COLORS: Record<string, { bg: string; text: string; border: string; glow: string }> = {
  L1: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', glow: 'shadow-emerald-500/10' },
  L2: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/20', glow: 'shadow-sky-500/10' },
  L3: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', glow: 'shadow-amber-500/10' },
  L4: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', glow: 'shadow-red-500/10' },
};

const SERIES_LABELS: Record<string, string> = {
  L1: 'Beginner',
  L2: 'Intermediate',
  L3: 'Advanced',
  L4: 'Expert',
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
};

const formatCountdown = (ms: number) => {
  if (ms <= 0) return '00:00:00';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const parseContent = (rawString: string) => {
  if (!rawString) return [];
  const regex = /\[\[(TEXT|IMG|CODE)(?:\|(.*?))?\]\]([\s\S]*?)::ENDBLOCK::/g;
  const blocks: Array<{ type: string; content: string; [key: string]: any }> = [];
  let match;
  while ((match = regex.exec(rawString)) !== null) {
    const type = match[1].toLowerCase();
    const metaStr = match[2] || '';
    const content = match[3];
    const meta: Record<string, string> = {};
    if (metaStr) {
      metaStr.split('|').forEach(part => {
        const [key, value] = part.split(':');
        if (key) meta[key] = value;
      });
    }
    blocks.push({ type, content, ...meta });
  }
  if (blocks.length === 0 && rawString.trim()) {
    blocks.push({ type: 'text', content: rawString });
  }
  return blocks;
};

// ─── Sub-Components ─────────────────────────────────────────────────────────

const ContestListItem = ({
  contest,
  currentTime,
  onEnter,
}: {
  contest: Contest;
  currentTime: number;
  onEnter: (c: Contest) => void;
}) => {
  const colors = SERIES_COLORS[contest.series] || SERIES_COLORS.L1;
  const startTime = new Date(contest.scheduledAt).getTime();
  const endTime = new Date(contest.endsAt).getTime();

  const isLive = currentTime >= startTime && currentTime < endTime;
  const isEnded = currentTime >= endTime;
  const isUpcoming = currentTime < startTime;

  const msRemaining = isLive ? Math.max(0, endTime - currentTime) : Math.max(0, startTime - currentTime);

  const days = Math.floor(msRemaining / (24 * 3600 * 1000));
  const hours = String(Math.floor((msRemaining % (24 * 3600 * 1000)) / (3600 * 1000))).padStart(2, '0');
  const mins = String(Math.floor((msRemaining % (3600 * 1000)) / (60 * 1000))).padStart(2, '0');
  const secs = String(Math.floor((msRemaining % (60 * 1000)) / 1000)).padStart(2, '0');

  return (
    <div
      onClick={() => {
        if (!isUpcoming) {
          onEnter(contest);
        }
      }}
      className={`group relative flex flex-col lg:flex-row lg:items-center justify-between p-5 md:p-6 rounded-2xl border transition-all duration-300 ${
        isUpcoming ? 'cursor-default' : 'cursor-pointer'
      } ${
        isLive
          ? `${colors.border} bg-gradient-to-r from-zinc-900/90 via-zinc-900/60 to-zinc-950 shadow-lg ${colors.glow} ring-1 ring-emerald-500/30`
          : 'border-zinc-800/70 bg-zinc-950/70 hover:border-zinc-700 hover:bg-zinc-900/40'
      }`}
    >
      {/* Left: Identity, Title, Metadata */}
      <div className="flex items-start gap-4 flex-1 min-w-0 mb-4 lg:mb-0">
        <div className={`shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center border font-mono font-black ${colors.bg} ${colors.text} ${colors.border}`}>
          <span className="text-sm leading-none">{contest.series}</span>
          <span className="text-[8px] tracking-tighter uppercase font-semibold text-zinc-400 mt-0.5">Tier</span>
        </div>

        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md">
              #{contest.contestId}
            </span>
            <h3 className="text-base md:text-lg font-bold text-white group-hover:text-zinc-100 transition-colors truncate">
              {contest.title}
            </h3>
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live Now
              </span>
            ) : (
              <span className="text-[10px] font-mono text-zinc-500 uppercase px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                {SERIES_LABELS[contest.series]}
              </span>
            )}
          </div>

          {/* Schedule line */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-300 font-medium">
              <Clock size={13} className="text-zinc-500" />
              {formatDate(contest.scheduledAt)}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="flex items-center gap-1.5">
              <Timer size={13} className="text-zinc-500" />
              {formatTime(contest.scheduledAt)} – {formatTime(contest.endsAt)}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-500 font-mono text-[11px]">
              6 SQL Questions · {contest.durationMinutes}m
            </span>
          </div>

          {/* Difficulty breakdown pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {Object.entries(contest.difficultyMix).map(([diff, count]) =>
              count > 0 ? (
                <span
                  key={diff}
                  className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border capitalize ${
                    diff === 'easy'
                      ? 'text-green-400 border-green-500/20 bg-green-500/5'
                      : diff === 'medium'
                      ? 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5'
                      : 'text-red-400 border-red-500/20 bg-red-500/5'
                  }`}
                >
                  {count}× {diff}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {/* Center: Live Back Timer / Countdown */}
      <div className="flex items-center justify-between lg:justify-center gap-6 my-3 lg:my-0 lg:px-8 lg:border-x lg:border-zinc-800/60">
        <div className="text-left lg:text-center">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-500 mb-1 flex items-center gap-1.5 justify-start lg:justify-center">
            {isLive ? (
              <>
                <Timer size={12} className="text-emerald-400 animate-spin" />
                <span className="text-emerald-400">Ends In</span>
              </>
            ) : isUpcoming ? (
              <>
                <Clock size={12} className="text-blue-400" />
                <span>Starts In</span>
              </>
            ) : (
              <span>Contest Ended</span>
            )}
          </p>

          {!isEnded ? (
            <div className="flex items-center gap-1.5 font-mono text-sm md:text-base font-black">
              {days > 0 && (
                <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                  <span>{days}</span>
                  <span className="text-[9px] text-zinc-500 font-normal">d</span>
                </div>
              )}
              <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                <span>{hours}</span>
                <span className="text-[9px] text-zinc-500 font-normal">h</span>
              </div>
              <span className="text-zinc-600">:</span>
              <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                <span>{mins}</span>
                <span className="text-[9px] text-zinc-500 font-normal">m</span>
              </div>
              <span className="text-zinc-600">:</span>
              <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                <span className={isLive ? 'text-emerald-400' : 'text-blue-400'}>{secs}</span>
                <span className="text-[9px] text-zinc-500 font-normal">s</span>
              </div>
            </div>
          ) : (
            <span className="text-xs font-mono text-zinc-600">Finished</span>
          )}
        </div>
      </div>

      {/* Right: CTA Button */}
      <div className="flex items-center justify-end gap-3 shrink-0 pt-2 lg:pt-0">
        <button
          disabled={isUpcoming}
          onClick={(e) => {
            e.stopPropagation();
            if (!isUpcoming) {
              onEnter(contest);
            }
          }}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
            isLive
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20 cursor-pointer'
              : isUpcoming
              ? 'bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed select-none opacity-80'
              : 'bg-zinc-900 hover:bg-zinc-850 text-zinc-400 border border-zinc-800 cursor-pointer'
          }`}
        >
          {isLive ? (
            <>
              <Sparkles size={13} />
              Enter Arena
            </>
          ) : isUpcoming ? (
            <>
              <Lock size={12} className="text-zinc-500" />
              Opens at {formatTime(contest.scheduledAt)}
            </>
          ) : (
            <>
              Leaderboard
              <ChevronRight size={13} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Contest Arena (Active contest solving view) ────────────────────────────

const ContestArena = ({
  contestId,
  onBack,
}: {
  contestId: string;
  onBack: () => void;
}) => {
  const { user } = useAuth();
  const [details, setDetails] = useState<ContestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeQ, setActiveQ] = useState(0);
  const [solutions, setSolutions] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, ContestSubmitResult>>({});
  const [submitting, setSubmitting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lbLoading, setLbLoading] = useState(false);

  // Fetch contest details
  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const data = await getContestDetails(contestId);
        setDetails(data);
        setTimeRemaining(data.timeRemaining || 0);

        // Mark already-submitted questions
        if (data.userScores) {
          for (const [qNo, scoreStr] of Object.entries(data.userScores)) {
            if (qNo === 'username' || qNo === 'totalTime') continue;
            try {
              const parsed = JSON.parse(scoreStr);
              setResults((prev) => ({
                ...prev,
                [parseInt(qNo)]: parsed,
              }));
            } catch (e) {
              // skip
            }
          }
        }
      } catch (err: any) {
        setError(err.response?.data?.error || err.message || 'Failed to load contest');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [contestId]);

  // Countdown timer
  useEffect(() => {
    if (timeRemaining <= 0) return;
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1000) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeRemaining]);

  // Handle solution submit
  const handleSubmit = async (questionNo: number) => {
    const solution = solutions[questionNo];
    if (!solution?.trim()) return;
    setSubmitting(true);
    try {
      const result = await submitContestSolution(contestId, questionNo, solution);
      setResults((prev) => ({ ...prev, [questionNo]: result }));
      invalidateContestCaches();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    setLbLoading(true);
    try {
      const data = await getContestLeaderboard(contestId, true);
      setLeaderboard(data.leaderboard);
    } catch (err: any) {
      console.error('Leaderboard error:', err);
    } finally {
      setLbLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-zinc-700 animate-spin" />
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 min-h-[60vh]">
        <p className="text-red-400 mb-4">{error || 'Contest not found'}</p>
        <Button onClick={onBack} variant="outline" className="border-zinc-800">
          Go Back
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 min-h-[60vh]">
        <Lock className="w-12 h-12 text-zinc-600 mb-4" />
        <h3 className="text-white text-xl font-bold mb-2">Login Required</h3>
        <p className="text-zinc-400 text-sm mb-6">Sign in to participate in contests.</p>
        <div className="flex gap-3">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-all"
          >
            <LogIn size={16} />
            Sign In
          </button>
          <Button onClick={onBack} variant="outline" className="border-zinc-800">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const isActive = details.status === 'active';
  const isCompleted = details.status === 'completed';
  const questions = details.questions || [];
  const currentQ = questions[activeQ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/50 pb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back
          </button>
          <div>
            <div className="flex items-center gap-2">
              <Badge className={`${SERIES_COLORS[details.series]?.bg} ${SERIES_COLORS[details.series]?.text} ${SERIES_COLORS[details.series]?.border} border font-bold text-xs`}>
                {details.series}
              </Badge>
              <h1 className="text-xl font-bold text-white">{details.title}</h1>
            </div>
            <p className="text-zinc-500 text-xs mt-1">
              {formatDate(details.scheduledAt)} · {formatTime(details.scheduledAt)} – {formatTime(details.endsAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isActive && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Timer size={14} className="text-emerald-400" />
              <span className="font-mono text-sm font-bold text-emerald-400">
                {formatCountdown(timeRemaining)}
              </span>
            </div>
          )}
          <button
            onClick={() => {
              setShowLeaderboard(!showLeaderboard);
              if (!showLeaderboard) fetchLeaderboard();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              showLeaderboard
                ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <Trophy size={14} />
            Leaderboard
          </button>
        </div>
      </div>

      {/* Leaderboard Overlay */}
      {showLeaderboard && (
        <div className="border border-zinc-800 rounded-2xl bg-zinc-950/80 p-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <Trophy size={14} className="text-yellow-500" />
              Live Rankings
            </h3>
            <button
              onClick={() => fetchLeaderboard()}
              disabled={lbLoading}
              className="text-zinc-500 hover:text-white text-xs flex items-center gap-1"
            >
              <RefreshCw size={12} className={lbLoading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
          {lbLoading ? (
            <div className="text-center py-8 text-zinc-600">
              <Loader2 className="w-6 h-6 animate-spin mx-auto" />
            </div>
          ) : leaderboard.length === 0 ? (
            <p className="text-zinc-600 text-sm text-center py-4">No submissions yet</p>
          ) : (
            <div className="space-y-1">
              {leaderboard.slice(0, 20).map((entry) => (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-lg transition-colors ${
                    entry.userId === user?.id ? 'bg-zinc-800/60 border border-zinc-700' : 'hover:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`font-mono text-sm font-bold w-8 ${entry.rank <= 3 ? 'text-yellow-400' : 'text-zinc-500'}`}>
                      #{entry.rank}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden">
                      {entry.profilePic ? (
                        <img src={entry.profilePic} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[10px] font-bold text-zinc-400">
                          {(entry.name || entry.username || '?').substring(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{entry.name || entry.username}</p>
                      <p className="text-[10px] text-zinc-500 font-mono">@{entry.username}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-zinc-400">{entry.questionsAnswered}/6 solved</span>
                    <span className="font-mono text-sm font-bold text-white">{entry.totalScore} pts</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Question Tabs */}
      {questions.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {questions.map((q, i) => {
            const isSubmitted = !!results[q.question_no];
            return (
              <button
                key={q.question_no}
                onClick={() => setActiveQ(i)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeQ === i
                    ? 'bg-zinc-800 text-white border border-zinc-700'
                    : isSubmitted
                    ? 'bg-emerald-500/5 text-emerald-400 border border-emerald-500/20'
                    : 'bg-zinc-950 text-zinc-500 border border-zinc-800 hover:border-zinc-700 hover:text-zinc-300'
                }`}
              >
                {isSubmitted && <CheckCircle2 size={12} />}
                Q{i + 1}
                <span className={`capitalize ${
                  q.difficulty === 'easy' ? 'text-green-400' :
                  q.difficulty === 'medium' ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  · {q.difficulty}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Question + Code Editor */}
      {currentQ && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Question Panel */}
          <div className="border border-zinc-800 rounded-2xl bg-zinc-950/50 p-6 space-y-4 overflow-y-auto max-h-[70vh]">
            <div className="flex items-center gap-3">
              <span className="text-zinc-600 font-mono text-lg">#{currentQ.question_no}</span>
              <h2 className="text-lg font-bold text-white capitalize">{currentQ.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`capitalize ${
                currentQ.difficulty === 'easy' ? 'text-green-500 border-green-500/20 bg-green-500/5' :
                currentQ.difficulty === 'medium' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/5' :
                'text-red-500 border-red-500/20 bg-red-500/5'
              }`}>
                {currentQ.difficulty}
              </Badge>
              {currentQ.topics.map(t => (
                <Badge key={t} variant="outline" className="border-zinc-800 text-zinc-400 capitalize bg-zinc-900/50 text-xs">
                  {t}
                </Badge>
              ))}
            </div>
            <div className="border-t border-zinc-800/50 pt-4 space-y-4">
              {parseContent(currentQ.question).map((block, i) => {
                if (block.type === 'text') {
                  return <p key={i} className="text-zinc-300 leading-relaxed whitespace-pre-wrap text-sm">{block.content}</p>;
                }
                if (block.type === 'img') {
                  return <img key={i} src={block.content} className="rounded-lg border border-zinc-800 max-w-full h-auto" alt="" />;
                }
                if (block.type === 'code') {
                  return (
                    <div key={i} className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950/50">
                      {block.file && (
                        <div className="bg-zinc-900/80 px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">{block.file}</div>
                      )}
                      <pre className="p-4 overflow-x-auto">
                        <code className="text-[13px] font-mono leading-relaxed text-zinc-300">{block.content}</code>
                      </pre>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>

          {/* Code Editor / Result Panel */}
          <div className="border border-zinc-800 rounded-2xl bg-zinc-950/50 p-6 flex flex-col space-y-4 max-h-[70vh]">
            {results[currentQ.question_no] ? (
              // Result display
              <div className="flex-1 space-y-6 overflow-y-auto">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Submitted</span>
                </div>

                <div className={`p-6 rounded-2xl border text-center space-y-2 ${
                  results[currentQ.question_no].aiScore >= 8 ? 'bg-emerald-500/5 border-emerald-500/20' :
                  results[currentQ.question_no].aiScore >= 5 ? 'bg-yellow-500/5 border-yellow-500/20' :
                  'bg-red-500/5 border-red-500/20'
                }`}>
                  <div className="flex items-center justify-center gap-6">
                    <div>
                      <span className={`text-3xl font-black ${
                        results[currentQ.question_no].aiScore >= 8 ? 'text-emerald-500' :
                        results[currentQ.question_no].aiScore >= 5 ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {results[currentQ.question_no].aiScore}
                      </span>
                      <span className="text-xs text-zinc-600">/10</span>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-1">AI Score</p>
                    </div>
                    <div className="w-px h-12 bg-zinc-800" />
                    <div>
                      <span className="text-3xl font-black text-white">
                        {results[currentQ.question_no].compositeScore}
                      </span>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-1">Contest Points</p>
                    </div>
                    <div className="w-px h-12 bg-zinc-800" />
                    <div>
                      <span className="text-xl font-bold text-sky-400">+{results[currentQ.question_no].timeBonus}</span>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-1">Time Bonus</p>
                    </div>
                  </div>
                </div>

                {results[currentQ.question_no].betterments?.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                      <Lightbulb size={12} className="text-yellow-500" />
                      Feedback
                    </h4>
                    {results[currentQ.question_no].betterments.map((tip, i) => (
                      <div key={i} className="flex gap-3 p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50">
                        <CheckCircle2 size={12} className="text-emerald-500 mt-0.5 shrink-0" />
                        <p className="text-zinc-400 text-xs leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-800/50">
                  <p className="text-zinc-500 text-xs">
                    Total contest score so far: <span className="text-white font-bold">{results[currentQ.question_no].totalScore} pts</span>
                  </p>
                </div>
              </div>
            ) : (
              // Code editor
              <>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Your SQL Solution</label>
                  {!isActive && isCompleted && (
                    <span className="text-xs text-zinc-600">Contest ended — view only</span>
                  )}
                </div>
                <div className="flex-1 min-h-[300px] bg-zinc-900/40 border border-zinc-800 rounded-xl overflow-auto focus-within:border-zinc-600 transition-all">
                  <CodeEditor
                    value={solutions[currentQ.question_no] || ''}
                    language="sql"
                    placeholder="Write your SQL query here..."
                    onChange={(e) =>
                      setSolutions((prev) => ({
                        ...prev,
                        [currentQ.question_no]: e.target.value,
                      }))
                    }
                    padding={20}
                    data-color-mode="dark"
                    readOnly={!isActive}
                    style={{
                      fontSize: 14,
                      lineHeight: '24px',
                      fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
                      backgroundColor: 'transparent',
                      whiteSpace: 'pre',
                      minHeight: '100%',
                    }}
                    className="w-full text-zinc-200 focus:outline-none"
                  />
                </div>
                {isActive && (
                  <div className="flex justify-end pt-2">
                    <Button
                      onClick={() => handleSubmit(currentQ.question_no)}
                      disabled={submitting || !(solutions[currentQ.question_no]?.trim())}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white border-none px-8 h-11 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Judging...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Submit Solution
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Scheduled contest message */}
      {details.status === 'scheduled' && (
        <div className="text-center py-16 space-y-4">
          <Timer size={48} className="text-zinc-700 mx-auto" />
          <h2 className="text-xl font-bold text-white">Contest hasn't started yet</h2>
          <p className="text-zinc-400 text-sm">
            Starts on {formatDate(details.scheduledAt)} at {formatTime(details.scheduledAt)} IST
          </p>
          <Button onClick={onBack} variant="outline" className="border-zinc-800 mt-4">
            Back to Contests
          </Button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
          {error}
          <button onClick={() => setError(null)} className="ml-3 text-xs underline">Dismiss</button>
        </div>
      )}
    </div>
  );
};

// ─── Contest History Graph ──────────────────────────────────────────────────

const ContestHistorySection = () => {
  const [history, setHistory] = useState<ContestHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getContestHistory();
        setHistory(data);
      } catch (err) {
        console.error('History fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-zinc-600" />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-12 border border-zinc-800/50 rounded-2xl bg-zinc-950/30">
        <BarChart3 size={32} className="text-zinc-700 mx-auto mb-3" />
        <p className="text-zinc-500 text-sm">No contest history yet</p>
        <p className="text-zinc-600 text-xs mt-1">Participate in a contest to see your ranking graph!</p>
      </div>
    );
  }

  // Build a simple ranking graph from contestHistory
  const maxScore = Math.max(...history.map((h) => h.totalScore), 1);
  const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="border border-zinc-800/50 rounded-2xl bg-zinc-950/30 p-6 space-y-6">
      <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
        <TrendingUp size={14} className="text-sky-400" />
        Your Contest Journey
      </h3>

      {/* SVG Ranking Graph */}
      <div className="relative h-48 w-full overflow-hidden">
        <svg viewBox={`0 0 ${Math.max(sortedHistory.length * 80, 400)} 180`} className="w-full h-full" preserveAspectRatio="none">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
            <line key={i} x1="0" y1={160 - frac * 140} x2="100%" y2={160 - frac * 140}
              stroke="#27272a" strokeWidth="1" strokeDasharray="4,4" />
          ))}

          {/* Line path */}
          {sortedHistory.length > 1 && (
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeLinejoin="round"
              points={sortedHistory
                .map((h, i) => {
                  const x = 40 + i * 70;
                  const y = 160 - (h.totalScore / maxScore) * 140;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          )}

          {/* Data points */}
          {sortedHistory.map((h, i) => {
            const x = 40 + i * 70;
            const y = 160 - (h.totalScore / maxScore) * 140;
            const colors: Record<string, string> = { L1: '#10b981', L2: '#38bdf8', L3: '#f59e0b', L4: '#ef4444' };
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="5" fill={colors[h.series] || '#38bdf8'} stroke="#09090b" strokeWidth="2" />
                <text x={x} y={175} textAnchor="middle" fill="#71717a" fontSize="9" fontFamily="monospace">
                  {h.series}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* History List */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {sortedHistory.reverse().map((h, i) => {
          const colors = SERIES_COLORS[h.series] || SERIES_COLORS.L1;
          return (
            <div key={i} className="flex items-center justify-between px-4 py-3 rounded-lg bg-zinc-900/30 border border-zinc-800/30 hover:border-zinc-700/50 transition-colors">
              <div className="flex items-center gap-3">
                <Badge className={`${colors.bg} ${colors.text} ${colors.border} border font-bold text-[10px]`}>
                  {h.series}
                </Badge>
                <span className="text-zinc-400 text-xs">{formatDate(h.date)}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 text-xs">
                  <Medal size={12} className={h.rank <= 3 ? 'text-yellow-400' : 'text-zinc-500'} />
                  <span className={`font-bold ${h.rank <= 3 ? 'text-yellow-400' : 'text-zinc-400'}`}>
                    #{h.rank}
                  </span>
                </span>
                <span className="font-mono text-sm font-bold text-white">{h.totalScore} pts</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Main ContestsPage Component ────────────────────────────────────────────

const ContestsPage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'upcoming' | 'past' | 'my-history'>('upcoming');
  const [upcomingContests, setUpcomingContests] = useState<Contest[]>([]);
  const [pastContests, setPastContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeContestId, setActiveContestId] = useState<string | null>(null);

  // Live ticking clock for countdown timers
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchContests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === 'upcoming') {
        const data = await getUpcomingContests(true);
        setUpcomingContests(data);
      } else if (tab === 'past') {
        const data = await getPastContests(true);
        setPastContests(data);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to load contests');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    if (tab !== 'my-history') fetchContests();
    else setLoading(false);
  }, [tab, fetchContests]);

  const handleEnterContest = (contest: Contest) => {
    setActiveContestId(contest.contestId);
  };

  // If a contest is active/open, show the arena
  if (activeContestId) {
    return (
      <ContestArena
        contestId={activeContestId}
        onBack={() => setActiveContestId(null)}
      />
    );
  }

  const contests = tab === 'upcoming' ? upcomingContests : pastContests;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-800/50 pb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-950/80 border border-zinc-800/80 rounded-full max-w-max">
            <Zap size={12} className="text-yellow-400" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase">
              SQL Contests
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white">
            Competitive <span className="text-gradient">Contests</span>
          </h1>
          <p className="text-zinc-400 text-sm max-w-md">
            Battle against developers in timed SQL sprints. 6 questions, 2 hours, AI-judged with equal fairness for all.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-zinc-950 p-1 border border-zinc-800/60 rounded-xl select-none">
          {(['upcoming', 'past', ...(user ? ['my-history'] : [])] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as typeof tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all ${
                tab === t
                  ? 'bg-zinc-800 text-white shadow-lg'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {t === 'my-history' ? 'My History' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-6 border border-zinc-800 bg-zinc-950/40 rounded-xl text-center space-y-3 max-w-md mx-auto">
          <p className="text-zinc-400 text-sm">{error}</p>
          <button
            onClick={fetchContests}
            className="px-5 py-2 bg-zinc-100 hover:bg-white text-black font-semibold rounded-lg transition-all text-xs"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && !error && (
        <div className="flex flex-col gap-3.5">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl border border-zinc-900 bg-zinc-950/40 animate-pulse" />
          ))}
        </div>
      )}

      {/* My History Tab */}
      {!loading && tab === 'my-history' && user && <ContestHistorySection />}

      {/* Contest List View with Auth Blur Overlay */}
      {!loading && !error && tab !== 'my-history' && (
        <div className="relative min-h-[320px] rounded-2xl overflow-hidden">
          {/* Lock Overlay for logged-out users */}
          {!user && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/75 backdrop-blur-[12px] rounded-2xl p-8 text-center animate-fade-in border border-white/5">
              <div className="p-4 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-4 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                <Lock size={32} className="animate-pulse" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Unlock Competitive Contests</h3>
              <p className="text-zinc-400 text-sm max-w-sm mb-6 leading-relaxed">
                Sign in to participate in live coding contests, enter the challenge arena, and track your ranking graph.
              </p>
              <Button
                onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
                className="bg-white text-black hover:bg-zinc-200 font-bold px-7 h-11 rounded-xl active:scale-95 transition-all shadow-lg hover:shadow-white/10 cursor-pointer text-sm"
              >
                Sign In to Unlock
              </Button>
            </div>
          )}

          {contests.length === 0 ? (
            <div className="text-center py-20 border border-zinc-900/50 rounded-2xl bg-zinc-950/10">
              <Trophy size={32} className="text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">
                {tab === 'upcoming' ? 'No upcoming contests right now' : 'No past contests found'}
              </p>
              <p className="text-zinc-600 text-xs mt-1">
                {tab === 'upcoming' ? 'Contests are auto-scheduled for Fri, Sat, and Sun!' : ''}
              </p>
            </div>
          ) : (
            <div className={`flex flex-col gap-3.5 w-full ${!user ? 'filter blur-[4px] select-none pointer-events-none' : ''}`}>
              {contests.map((contest) => (
                <ContestListItem
                  key={contest.contestId}
                  contest={contest}
                  currentTime={currentTime}
                  onEnter={handleEnterContest}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Series Legend */}
      <div className="border-t border-zinc-800/50 pt-8">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Contest Series</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(SERIES_LABELS).map(([series, label]) => {
            const colors = SERIES_COLORS[series];
            const mixes: Record<string, string> = {
              L1: '4 easy + 2 medium',
              L2: '2 easy + 3 medium + 1 tough',
              L3: '1 easy + 2 medium + 3 tough',
              L4: '6 tough',
            };
            const days: Record<string, string> = {
              L1: 'Every Friday',
              L2: 'Every Saturday',
              L3: 'Every Sunday',
              L4: 'Rotates Fri/Sat/Sun',
            };
            return (
              <div key={series} className={`p-4 rounded-xl border ${colors.border} ${colors.bg}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={`${colors.bg} ${colors.text} ${colors.border} border font-black text-xs`}>
                    {series}
                  </Badge>
                  <span className={`text-xs font-bold ${colors.text}`}>{label}</span>
                </div>
                <p className="text-zinc-400 text-[10px] font-mono">{mixes[series]}</p>
                <p className="text-zinc-500 text-[10px] mt-1">{days[series]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ContestsPage;
