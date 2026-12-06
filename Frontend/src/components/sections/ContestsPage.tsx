import { useState, useEffect, useCallback } from 'react';
import {
  Trophy,
  Clock,
  ChevronRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  XCircle,
  Timer,
  Lock,
  LogIn,
  RefreshCw,
  RotateCcw,
  Lightbulb,
  BarChart3,
  X,
} from 'lucide-react';
import { Button } from '../ui/button';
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

// ─── Formatters ─────────────────────────────────────────────────────────────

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

const formatElapsedTime = (ms?: number) => {
  if (!ms || ms <= 0) return '00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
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

// ─── Contest List Item (Monochrome List View) ───────────────────────────────

const ContestListItem = ({
  contest,
  currentTime,
  onEnter,
}: {
  contest: Contest;
  currentTime: number;
  onEnter: (c: Contest) => void;
}) => {
  const startTime = new Date(contest.scheduledAt).getTime();
  const endTime = new Date(contest.endsAt).getTime();

  const isLive = currentTime >= startTime && currentTime < endTime;
  const isEnded = currentTime >= endTime;
  const isUpcoming = currentTime < startTime;

  const isContestToday = (() => {
    const d = new Date(contest.scheduledAt);
    const now = new Date(currentTime);
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  })();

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
      className={`group relative flex flex-col lg:flex-row lg:items-center justify-between p-5 md:p-6 rounded-xl border transition-all ${
        isUpcoming ? 'cursor-default' : 'cursor-pointer'
      } ${
        isLive
          ? 'border-white bg-zinc-900 shadow-[0_0_30px_rgba(255,255,255,0.18)] ring-1 ring-white/40'
          : isContestToday
          ? 'border-zinc-400 bg-zinc-950 shadow-[0_0_26px_rgba(255,255,255,0.12)] ring-1 ring-zinc-500/40 hover:border-white hover:shadow-[0_0_32px_rgba(255,255,255,0.18)]'
          : 'border-zinc-800 bg-zinc-950 hover:bg-zinc-900 hover:border-zinc-700'
      }`}
    >
      {/* Left: Series, Title, Metadata */}
      <div className="flex items-start gap-4 flex-1 min-w-0 mb-4 lg:mb-0">
        <div
          className={`shrink-0 w-11 h-11 rounded-lg flex items-center justify-center font-mono font-bold text-sm transition-colors ${
            isLive || isContestToday
              ? 'border border-white bg-white text-black'
              : 'border border-zinc-700 bg-zinc-900 text-white'
          }`}
        >
          {contest.series}
        </div>

        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
              {contest.contestId}
            </span>
            <h3 className="text-base font-semibold text-white truncate">
              {contest.title}
            </h3>
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-white text-black">
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                Live
              </span>
            ) : isContestToday ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-white text-black shadow-sm">
                Today
              </span>
            ) : (
              <span className="text-[10px] font-mono text-zinc-400 uppercase px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                {SERIES_LABELS[contest.series]}
              </span>
            )}
          </div>

          {/* Schedule line */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400">
            <span className="flex items-center gap-1 text-zinc-300">
              <Clock size={12} className="text-zinc-500" />
              {formatDate(contest.scheduledAt)}
            </span>
            <span className="text-zinc-700">·</span>
            <span>
              {formatTime(contest.scheduledAt)} – {formatTime(contest.endsAt)}
            </span>
            <span className="text-zinc-700">·</span>
            <span className="font-mono text-zinc-400">
              6 SQL Questions · {contest.durationMinutes}m
            </span>
          </div>

          {/* Difficulty breakdown pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {Object.entries(contest.difficultyMix).map(([diff, count]) =>
              count > 0 ? (
                <span
                  key={diff}
                  className="text-[10px] font-mono font-medium px-2 py-0.5 rounded border border-zinc-800 bg-zinc-900 text-zinc-300 capitalize"
                >
                  {count}× {diff}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {/* Center: Countdown Timer */}
      <div className="flex items-center justify-between lg:justify-center gap-4 my-3 lg:my-0 lg:px-6">
        <div className="text-left lg:text-center">
          <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">
            {isLive ? 'Ends In' : isUpcoming ? 'Starts In' : 'Status'}
          </p>

          {!isEnded ? (
            <div className="flex items-center gap-1 font-mono text-sm font-bold">
              {days > 0 && (
                <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                  <span>{days}</span>
                  <span className="text-[10px] text-zinc-500 font-normal">d</span>
                </div>
              )}
              <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                <span>{hours}</span>
                <span className="text-[10px] text-zinc-500 font-normal">h</span>
              </div>
              <span className="text-zinc-600">:</span>
              <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                <span>{mins}</span>
                <span className="text-[10px] text-zinc-500 font-normal">m</span>
              </div>
              <span className="text-zinc-600">:</span>
              <div className="flex items-baseline gap-0.5 px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-white">
                <span>{secs}</span>
                <span className="text-[10px] text-zinc-500 font-normal">s</span>
              </div>
            </div>
          ) : (
            <span className="text-xs font-mono text-zinc-500">Concluded</span>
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
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            isLive
              ? 'bg-white text-black hover:bg-zinc-200 cursor-pointer'
              : isUpcoming
              ? 'bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed select-none'
              : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 hover:border-zinc-700 cursor-pointer'
          }`}
        >
          {isLive ? (
            <>
              Enter Arena
              <ChevronRight size={13} />
            </>
          ) : isUpcoming ? (
            <>
              <Lock size={12} className="text-zinc-600" />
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

// ─── Contest Arena (Monochrome Solving Arena) ───────────────────────────────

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
  const [reattempting, setReattempting] = useState<Record<number, boolean>>({});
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
      setReattempting((prev) => ({ ...prev, [questionNo]: false }));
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
        <Loader2 className="w-8 h-8 text-zinc-600 animate-spin" />
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 min-h-[60vh]">
        <p className="text-zinc-400 mb-4 text-sm font-mono">{error || 'Contest not found'}</p>
        <Button onClick={onBack} variant="outline" className="border-zinc-800 bg-zinc-900 text-white hover:bg-zinc-800">
          Back to Contests
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 min-h-[60vh]">
        <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 text-white">
          <Lock size={20} />
        </div>
        <h3 className="text-white text-lg font-bold mb-1">Login Required</h3>
        <p className="text-zinc-400 text-sm mb-6">Sign in to participate in contests.</p>
        <div className="flex gap-3">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
            className="px-6 py-2.5 rounded-lg bg-white text-black text-xs font-bold hover:bg-zinc-200 transition-colors"
          >
            Sign In
          </button>
          <Button onClick={onBack} variant="outline" className="border-zinc-800 bg-zinc-900 text-white hover:bg-zinc-800 text-xs">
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
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors text-xs font-mono group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            Back
          </button>
          <span className="text-zinc-700">|</span>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-zinc-900 border border-zinc-700 text-white">
              {details.series}
            </span>
            <h1 className="text-lg font-bold text-white">{details.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isActive && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-white font-mono text-xs font-bold">
              <Timer size={13} className="text-zinc-400" />
              <span>{formatCountdown(timeRemaining)}</span>
            </div>
          )}
          <button
            onClick={() => {
              setShowLeaderboard(!showLeaderboard);
              if (!showLeaderboard) fetchLeaderboard();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              showLeaderboard
                ? 'bg-white text-black border-white'
                : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <Trophy size={13} />
            Leaderboard
          </button>
        </div>
      </div>

      {/* Leaderboard Panel */}
      {showLeaderboard && (
        <div className="border border-zinc-800 rounded-xl bg-zinc-950 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <Trophy size={13} />
              Contest Rankings
            </h3>
            <div className="flex items-center gap-3">
              <button
                onClick={() => fetchLeaderboard()}
                disabled={lbLoading}
                className="text-zinc-400 hover:text-white text-xs font-mono flex items-center gap-1"
              >
                <RefreshCw size={11} className={lbLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button onClick={() => setShowLeaderboard(false)} className="text-zinc-500 hover:text-white">
                <X size={14} />
              </button>
            </div>
          </div>

          {lbLoading ? (
            <div className="text-center py-8 text-zinc-600">
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            </div>
          ) : leaderboard.length === 0 ? (
            <p className="text-zinc-500 text-xs text-center py-4 font-mono">No submissions recorded yet</p>
          ) : (
            <div className="space-y-1">
              {leaderboard.slice(0, 20).map((entry) => (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs ${
                    entry.userId === user?.id ? 'bg-zinc-900 border border-zinc-700' : 'hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold w-6 text-zinc-400">
                      #{entry.rank}
                    </span>
                    <span className="font-semibold text-white">{entry.name || entry.username}</span>
                    <span className="text-[11px] text-zinc-500 font-mono">@{entry.username}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-zinc-500 font-mono">{entry.questionsAnswered}/6 solved</span>
                    {typeof entry.totalTime === 'number' && entry.totalTime > 0 && (
                      <span className="text-zinc-400 font-mono">{formatElapsedTime(entry.totalTime)}</span>
                    )}
                    <span className="font-mono font-bold text-white">{entry.totalScore} pts</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Question Tabs */}
      {questions.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {questions.map((q, i) => {
            const qRes = results[q.question_no];
            const isSubmitted = !!qRes;
            const isPassed = qRes ? (qRes.isCorrect !== undefined ? qRes.isCorrect : qRes.compositeScore > 0 && qRes.aiScore > 0) : false;
            return (
              <button
                key={q.question_no}
                onClick={() => setActiveQ(i)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition-colors border ${
                  activeQ === i
                    ? 'bg-white text-black border-white'
                    : isSubmitted
                    ? 'bg-zinc-900 text-white border-zinc-700'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white'
                }`}
              >
                {isSubmitted && (isPassed ? <CheckCircle2 size={12} /> : <XCircle size={12} className="text-zinc-500" />)}
                Q{i + 1}
                <span className="text-zinc-500 capitalize text-[11px]">
                  · {q.difficulty}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Question + Code Editor */}
      {currentQ && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Question Panel */}
          <div className="border border-zinc-800 rounded-xl bg-zinc-950 p-6 space-y-4 overflow-y-auto max-h-[70vh]">
            <div className="flex items-center gap-2.5">
              <span className="text-zinc-500 font-mono text-sm">#{currentQ.question_no}</span>
              <h2 className="text-base font-bold text-white capitalize">{currentQ.title}</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono capitalize bg-zinc-900 border border-zinc-800 text-zinc-300">
                {currentQ.difficulty}
              </span>
              {currentQ.topics.map(t => (
                <span key={t} className="px-2 py-0.5 rounded text-[11px] font-mono capitalize bg-zinc-900 border border-zinc-800 text-zinc-400">
                  {t}
                </span>
              ))}
            </div>
            <div className="border-t border-zinc-800 pt-4 space-y-4">
              {parseContent(currentQ.question).map((block, i) => {
                if (block.type === 'text') {
                  return <p key={i} className="text-zinc-300 leading-relaxed whitespace-pre-wrap text-sm">{block.content}</p>;
                }
                if (block.type === 'img') {
                  return <img key={i} src={block.content} className="rounded border border-zinc-800 max-w-full h-auto" alt="" />;
                }
                if (block.type === 'code') {
                  return (
                    <div key={i} className="rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900">
                      {block.file && (
                        <div className="bg-zinc-850 px-3 py-1.5 border-b border-zinc-800 text-xs font-mono text-zinc-400">{block.file}</div>
                      )}
                      <pre className="p-4 overflow-x-auto">
                        <code className="text-xs font-mono leading-relaxed text-zinc-200">{block.content}</code>
                      </pre>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>

          {/* Code Editor / Result Panel */}
          <div className="border border-zinc-800 rounded-xl bg-zinc-950 p-6 flex flex-col space-y-4 max-h-[70vh]">
            {(() => {
              const currentRes = results[currentQ.question_no];
              const isCurrentPassed = currentRes
                ? currentRes.isCorrect !== undefined
                  ? currentRes.isCorrect
                  : currentRes.compositeScore > 0 && currentRes.aiScore > 0
                : false;
              const showResultView =
                Boolean(currentRes) && (isCurrentPassed || !reattempting[currentQ.question_no]);

              if (showResultView && currentRes) {
                const totalContestScore =
                  currentRes.totalScore ??
                  Object.values(results).reduce((sum, r) => sum + (r.compositeScore || 0), 0);

                return (
                  <div className="flex-1 space-y-5 overflow-y-auto">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-white">
                        {isCurrentPassed ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <XCircle size={13} className="text-zinc-400" />
                        )}
                        <span>{isCurrentPassed ? 'Correct Solution' : 'Incorrect Solution'}</span>
                      </div>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                          isCurrentPassed
                            ? 'bg-white text-black border-white font-bold'
                            : 'bg-zinc-900 text-zinc-400 border-zinc-700'
                        }`}
                      >
                        {isCurrentPassed ? 'Accepted' : 'Wrong Answer · 0 pts'}
                      </span>
                    </div>

                    <div className="p-5 rounded-lg border border-zinc-800 bg-zinc-900 text-center space-y-2">
                      <div className="flex items-center justify-center gap-6">
                        <div>
                          <span className="text-2xl font-mono font-bold text-white">
                            {currentRes.aiScore}
                          </span>
                          <span className="text-xs text-zinc-500 font-mono">/10</span>
                          <p className="text-[10px] text-zinc-400 font-mono uppercase mt-0.5">AI Quality</p>
                        </div>
                        <div className="w-px h-10 bg-zinc-800" />
                        <div>
                          <span className="text-2xl font-mono font-bold text-white">
                            {currentRes.compositeScore}
                          </span>
                          <p className="text-[10px] text-zinc-400 font-mono uppercase mt-0.5">Points Earned</p>
                        </div>
                        <div className="w-px h-10 bg-zinc-800" />
                        <div>
                          <span className="text-lg font-mono font-semibold text-zinc-300">
                            +{currentRes.timeBonus}
                          </span>
                          <p className="text-[10px] text-zinc-400 font-mono uppercase mt-0.5">Time Bonus</p>
                        </div>
                      </div>
                    </div>

                    {currentRes.betterments?.length > 0 && (
                      <div className="space-y-2.5">
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                          <Lightbulb size={12} />
                          Feedback
                        </h4>
                        {currentRes.betterments.map((tip, i) => (
                          <div key={i} className="flex gap-2.5 p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                            {isCurrentPassed ? (
                              <CheckCircle2 size={12} className="text-zinc-400 mt-0.5 shrink-0" />
                            ) : (
                              <XCircle size={12} className="text-zinc-400 mt-0.5 shrink-0" />
                            )}
                            <p className="text-zinc-300 text-xs leading-relaxed">{tip}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-400">
                      Total Contest Score: <span className="text-white font-bold">{totalContestScore} pts</span>
                    </div>

                    {!isCurrentPassed && isActive && (
                      <div className="flex justify-end pt-1">
                        <Button
                          onClick={() =>
                            setReattempting((prev) => ({
                              ...prev,
                              [currentQ.question_no]: true,
                            }))
                          }
                          className="bg-white text-black hover:bg-zinc-200 border-none px-5 h-10 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <RotateCcw size={13} />
                          Reattempt Problem
                        </Button>
                      </div>
                    )}
                  </div>
                );
              }

              // Code editor (initial attempt or reattempt after failed attempt)
              return (
                <>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <label className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">SQL Solution</label>
                      {currentRes && !isCurrentPassed && (
                        <span className="text-[10px] font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                          Reattempt
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {currentRes && !isCurrentPassed && (
                        <button
                          onClick={() =>
                            setReattempting((prev) => ({
                              ...prev,
                              [currentQ.question_no]: false,
                            }))
                          }
                          className="text-[11px] font-mono text-zinc-400 hover:text-white underline cursor-pointer"
                        >
                          View Last Feedback
                        </button>
                      )}
                      {!isActive && isCompleted && (
                        <span className="text-xs text-zinc-500 font-mono">Contest ended</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-h-[300px] bg-zinc-900 border border-zinc-800 rounded-lg overflow-auto focus-within:border-zinc-600 transition-colors">
                    <CodeEditor
                      value={solutions[currentQ.question_no] || ''}
                      language="sql"
                      placeholder="-- Write your SQL query here..."
                      onChange={(e) =>
                        setSolutions((prev) => ({
                          ...prev,
                          [currentQ.question_no]: e.target.value,
                        }))
                      }
                      padding={16}
                      data-color-mode="dark"
                      readOnly={!isActive}
                      style={{
                        fontSize: 13,
                        lineHeight: '22px',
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
                        className="bg-white text-black hover:bg-zinc-200 border-none px-6 h-10 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            Evaluating...
                          </>
                        ) : currentRes && !isCurrentPassed ? (
                          'Resubmit Solution'
                        ) : (
                          'Submit Solution'
                        )}
                      </Button>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Scheduled contest message */}
      {details.status === 'scheduled' && (
        <div className="text-center py-16 space-y-3">
          <Timer size={36} className="text-zinc-600 mx-auto" />
          <h2 className="text-base font-bold text-white">Contest Has Not Started</h2>
          <p className="text-zinc-400 text-xs font-mono">
            Scheduled for {formatDate(details.scheduledAt)} at {formatTime(details.scheduledAt)} IST
          </p>
          <Button onClick={onBack} variant="outline" className="border-zinc-800 bg-zinc-900 text-white hover:bg-zinc-800 text-xs mt-2">
            Back to Contests
          </Button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-mono text-center">
          {error}
          <button onClick={() => setError(null)} className="ml-3 underline">Dismiss</button>
        </div>
      )}
    </div>
  );
};

// ─── Contest History Section (Monochrome) ───────────────────────────────────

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
        <Loader2 className="w-5 h-5 animate-spin mx-auto text-zinc-600" />
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-12 border border-zinc-800 rounded-xl bg-zinc-950">
        <BarChart3 size={28} className="text-zinc-600 mx-auto mb-2" />
        <p className="text-zinc-400 text-sm">No contest history recorded yet</p>
        <p className="text-zinc-600 text-xs mt-1 font-mono">Participate in an upcoming contest to see your rankings.</p>
      </div>
    );
  }

  const maxScore = Math.max(...history.map((h) => h.totalScore), 1);
  const sortedHistory = [...history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="border border-zinc-800 rounded-xl bg-zinc-950 p-6 space-y-6">
      <h3 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">
        Contest Performance History
      </h3>

      {/* SVG Ranking Graph */}
      <div className="relative h-44 w-full overflow-hidden">
        <svg viewBox={`0 0 ${Math.max(sortedHistory.length * 80, 400)} 170`} className="w-full h-full" preserveAspectRatio="none">
          {[0, 0.25, 0.5, 0.75, 1].map((frac, i) => (
            <line
              key={i}
              x1="0"
              y1={150 - frac * 130}
              x2="100%"
              y2={150 - frac * 130}
              stroke="#27272a"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
          ))}

          {sortedHistory.length > 1 && (
            <polyline
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinejoin="round"
              points={sortedHistory
                .map((h, i) => {
                  const x = 40 + i * 70;
                  const y = 150 - (h.totalScore / maxScore) * 130;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
          )}

          {sortedHistory.map((h, i) => {
            const x = 40 + i * 70;
            const y = 150 - (h.totalScore / maxScore) * 130;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="4" fill="#ffffff" stroke="#000000" strokeWidth="2" />
                <text x={x} y={165} textAnchor="middle" fill="#71717a" fontSize="9" fontFamily="monospace">
                  {h.series}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* History List */}
      <div className="space-y-1.5 max-h-60 overflow-y-auto">
        {sortedHistory.reverse().map((h, i) => (
          <div key={i} className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-white bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                {h.series}
              </span>
              <span className="text-zinc-400 font-mono">{formatDate(h.date)}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-zinc-300">Rank #{h.rank}</span>
              <span className="font-mono font-bold text-white">{h.totalScore} pts</span>
            </div>
          </div>
        ))}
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
  const [activeContestId, setActiveContestId] = useState<string | null>(() => {
    const path = window.location.pathname;
    if (path.startsWith('/contests/')) {
      return path.split('/')[2] || null;
    }
    return null;
  });

  // Sync activeContestId with browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/contests/')) {
        setActiveContestId(path.split('/')[2] || null);
      } else {
        setActiveContestId(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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
    window.history.pushState({}, '', `/contests/${contest.contestId}`);
  };

  if (activeContestId) {
    return (
      <ContestArena
        contestId={activeContestId}
        onBack={() => {
          setActiveContestId(null);
          window.history.pushState({}, '', '/contests');
        }}
      />
    );
  }

  const contests = tab === 'upcoming' ? upcomingContests : pastContests;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Competitive Contests
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm mt-1">
            Timed SQL sprint contests. 6 questions, 2 hours, deterministic AI evaluation.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-zinc-900 p-1 border border-zinc-800 rounded-lg select-none">
          {(['upcoming', 'past', ...(user ? ['my-history'] : [])] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as typeof tab)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                tab === t
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t === 'my-history' ? 'My History' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 border border-zinc-800 bg-zinc-900 rounded-lg text-center space-y-2 max-w-md mx-auto">
          <p className="text-zinc-300 text-xs font-mono">{error}</p>
          <button
            onClick={fetchContests}
            className="px-4 py-1.5 bg-white text-black font-semibold rounded text-xs hover:bg-zinc-200"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !error && (
        <div className="flex flex-col gap-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl border border-zinc-800 bg-zinc-900 animate-pulse" />
          ))}
        </div>
      )}

      {/* My History Tab */}
      {!loading && tab === 'my-history' && user && <ContestHistorySection />}

      {/* Contest List View with Auth Lock */}
      {!loading && !error && tab !== 'my-history' && (
        <div className="relative min-h-[300px] rounded-xl overflow-hidden">
          {/* Lock Overlay for logged-out users */}
          {!user && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/90 rounded-xl p-8 text-center border border-zinc-800">
              <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-white mb-3">
                <Lock size={20} />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">Sign in to Access Contests</h3>
              <p className="text-zinc-400 text-xs max-w-sm mb-5 leading-relaxed">
                Sign in to participate in live coding contests, enter the arena, and view your ranking graph.
              </p>
              <Button
                onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
                className="bg-white text-black hover:bg-zinc-200 font-bold px-6 h-10 rounded-lg transition-colors text-xs"
              >
                <LogIn size={13} className="mr-1.5" />
                Sign In
              </Button>
            </div>
          )}

          {contests.length === 0 ? (
            <div className="text-center py-16 border border-zinc-800 rounded-xl bg-zinc-950">
              <Trophy size={28} className="text-zinc-600 mx-auto mb-2" />
              <p className="text-zinc-400 text-xs font-mono">
                {tab === 'upcoming' ? 'No upcoming contests scheduled' : 'No past contests found'}
              </p>
            </div>
          ) : (
            <div className={`flex flex-col gap-3 w-full ${!user ? 'filter blur-[4px] select-none pointer-events-none' : ''}`}>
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

      {/* Scoring & Ranking Scheme */}
      {tab !== 'my-history' && (
        <div className="border border-zinc-800 rounded-xl bg-zinc-950 p-5 md:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              Scoring & Ranking Rules
            </h2>
            <span className="text-[11px] font-mono text-zinc-500">
              Points = round((AI Quality / 10) × 80 × Multiplier + Time Bonus)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5">
              <p className="font-mono font-semibold text-white">Correctness & Reattempts</p>
              <p className="text-zinc-400 leading-relaxed">
                Any valid SQL approach producing the right answer passes (AI score 7–10). Wrong answers earn <span className="text-white font-mono">0 pts</span> with no time bonus and can be reattempted while live.
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5">
              <p className="font-mono font-semibold text-white">Difficulty Multipliers</p>
              <p className="text-zinc-400 leading-relaxed">
                <span className="text-white font-mono">1.0×</span> Easy (up to 95 pts) ·{' '}
                <span className="text-white font-mono">1.3×</span> Medium (up to 119 pts) ·{' '}
                <span className="text-white font-mono">1.6×</span> Tough (up to 143 pts).
              </p>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5">
              <p className="font-mono font-semibold text-white">Time Bonus & Ranking</p>
              <p className="text-zinc-400 leading-relaxed">
                Passed answers earn <span className="text-white font-mono">+15 → 0</span> speed bonus decaying over 2 hours. Rankings sort by <span className="text-white">highest points</span>, then <span className="text-white">fastest finish time</span>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContestsPage;
