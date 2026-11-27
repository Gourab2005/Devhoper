import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Code2, Target, CheckCircle2, Award, ExternalLink, Zap, TrendingUp, ChevronRight, X, Medal, Calendar } from 'lucide-react';
import { SOLVE_BADGES } from '../../constants/badges';

interface ContestHistoryItem {
  contestId: string;
  series: string;
  rank: number;
  totalScore: number;
  date: string;
}

interface PublicProfileData {
  username: string;
  name?: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  toughSolved: number;
  solvedQuestions: string[];
  profilePic?: string;
  bio?: string;
  github?: string;
  linkedin?: string;
  website?: string;
  hoperCoin?: number;
  contestHistory?: ContestHistoryItem[];
}

interface PublicProfilePageProps {
  username: string;
  onSolve: (questionNo: number) => void;
}

const StatCard = ({ label, value, sub }: { label: string; value: number | string; sub?: string }) => (
  <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all duration-300 group">
    <span className="text-3xl font-black text-white group-hover:text-blue-300 transition-colors">{value}</span>
    {sub && <span className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest mt-0.5">{sub}</span>}
    <span className="text-xs text-white/40 mt-1">{label}</span>
  </div>
);

const CoinStatCard = ({ value }: { value: number }) => (
  <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-amber-500/[0.02] border border-amber-500/10 hover:border-amber-500/30 hover:bg-amber-500/5 transition-all duration-300 group shadow-[0_0_15px_rgba(245,158,11,0.02)]">
    <span className="text-3xl font-black text-amber-400 group-hover:text-amber-300 transition-colors">{value}</span>
    <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mt-0.5">Coins</span>
    <span className="text-xs text-white/40 mt-1">Hopercoins Balance</span>
  </div>
);

// Simple caching and promise deduplication to prevent duplicate API requests
const profileCache: { [key: string]: any } = {};
const pendingPromises: { [key: string]: Promise<any> | undefined } = {};

const fetchProfileData = (username: string): Promise<any> => {
  if (profileCache[username]) {
    return Promise.resolve(profileCache[username]);
  }
  if (pendingPromises[username]) {
    return pendingPromises[username];
  }
  const promise = fetch(`${import.meta.env.VITE_API_URL}/profile/u/${username}`)
    .then((res) => {
      if (!res.ok) throw new Error('Profile not found');
      return res.json();
    })
    .then((data) => {
      profileCache[username] = data;
      delete pendingPromises[username];
      return data;
    })
    .catch((err) => {
      delete pendingPromises[username];
      throw err;
    });
  pendingPromises[username] = promise;
  return promise;
};

const PublicProfilePage: React.FC<PublicProfilePageProps> = ({ username, onSolve }) => {
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showContestModal, setShowContestModal] = useState(false);

  useEffect(() => {
    if (!username) return;

    let isMounted = true;
    const loadProfile = async () => {
      try {
        setLoading(true);
        const data = await fetchProfileData(username);
        if (isMounted) {
          setProfile(data);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-blue-500/20" />
          <div className="absolute inset-0 rounded-full border-t-2 border-blue-500 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] text-white/30">
        <Target className="w-16 h-16 mb-4 opacity-20" />
        <h2 className="text-2xl font-bold text-white">User Not Found</h2>
        <p className="mt-2 text-sm text-white/40">The user "{username}" does not exist.</p>
      </div>
    );
  }

  const unlockedBadges = SOLVE_BADGES.filter(b => (profile.totalSolved || 0) >= b.threshold);
  const nextBadge = SOLVE_BADGES.find(b => (profile.totalSolved || 0) < b.threshold);
  const displayName = profile.name || profile.username;

  return (
    <div className="w-full min-h-screen px-4 py-12">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── Hero / Identity Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-black"
        >
          {/* Background glow */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8 p-8 md:p-12">
            {/* Avatar */}
            <div className="shrink-0">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full blur-md opacity-60" />
                <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden border-2 border-blue-500/40 bg-[#0a0a0a]">
                  {profile.profilePic ? (
                    <img src={profile.profilePic} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl font-black text-blue-400 select-none">
                      {displayName[0].toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Name / username / bio */}
            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-none">
                {displayName}
              </h1>
              <p className="mt-1 text-sm font-medium text-blue-400 tracking-widest">@{profile.username}</p>

              {profile.bio && (
                <p className="mt-4 text-sm text-white/50 leading-relaxed max-w-xl">{profile.bio}</p>
              )}

              {/* Social links */}
              {(profile.github || profile.linkedin || profile.website) && (
                <div className="mt-5 flex flex-wrap gap-3">
                  {profile.github && (
                    <a
                      href={profile.github} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white/60 hover:text-white hover:border-blue-500/40 hover:bg-blue-500/10 transition-all"
                    >
                      <i className="fa-brands fa-github text-sm" /> GitHub
                    </a>
                  )}
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white/60 hover:text-white hover:border-blue-500/40 hover:bg-blue-500/10 transition-all"
                    >
                      <i className="fa-brands fa-linkedin text-sm" /> LinkedIn
                    </a>
                  )}
                  {profile.website && (
                    <a
                      href={profile.website} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white/60 hover:text-white hover:border-blue-500/40 hover:bg-blue-500/10 transition-all"
                    >
                      <i className="fa-solid fa-globe text-sm" /> Website
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Hopercoin and Active badge */}
            <div className="shrink-0 flex flex-row md:flex-col gap-3 items-center md:items-end">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold shadow-[0_0_15px_rgba(245,158,11,0.15)] select-none">
                <div className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-black flex items-center justify-center text-[10px] font-black">H</div>
                <span>{profile.hoperCoin ?? 0} Hopercoins</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active Member
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Stats Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
        >
          <StatCard label="Total Solved" value={profile.totalSolved || 0} />
          <StatCard label="Easy Problems" value={profile.easySolved || 0} sub="Easy" />
          <StatCard label="Medium Problems" value={profile.mediumSolved || 0} sub="Med" />
          <StatCard label="Hard Problems" value={profile.toughSolved || 0} sub="Hard" />
          <CoinStatCard value={profile.hoperCoin ?? 0} />
        </motion.div>

        {/* ── Solving Breakdown + Achievements ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Progress Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-white/10 bg-black p-8"
          >
            <h2 className="text-base font-bold text-white mb-8 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-blue-500" />
              Difficulty Breakdown
            </h2>

            <div className="flex items-center gap-8 mb-8">
              {/* Ring */}
              <div className="relative w-28 h-28 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="white" strokeOpacity="0.05" strokeWidth="8" fill="none" />
                  <circle
                    cx="50" cy="50" r="42" stroke="#3b82f6" strokeWidth="8" fill="none"
                    strokeDasharray={263.9}
                    strokeDashoffset={263.9 - (263.9 * Math.min((profile.totalSolved || 0) / 200, 1))}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-black text-white">{profile.totalSolved || 0}</span>
                  <span className="text-[9px] text-white/40 uppercase tracking-widest">Solved</span>
                </div>
              </div>

              {/* Bars */}
              <div className="flex-1 space-y-4">
                {[
                  { label: 'Easy', val: profile.easySolved || 0, color: 'bg-green-500' },
                  { label: 'Medium', val: profile.mediumSolved || 0, color: 'bg-yellow-500' },
                  { label: 'Hard', val: profile.toughSolved || 0, color: 'bg-red-500' },
                ].map(({ label, val, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/50">{label}</span>
                      <span className="text-white font-semibold">{val}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((val / (profile.totalSolved || 1)) * 100, 100)}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className={`h-full rounded-full ${color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next target */}
            {nextBadge && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <Target className="w-4 h-4 text-blue-500 shrink-0" />
                <div>
                  <p className="text-xs text-white/40">Next milestone</p>
                  <p className="text-sm font-semibold text-white">{nextBadge.label} — {nextBadge.threshold - (profile.totalSolved || 0)} problems to go</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="rounded-2xl border border-white/10 bg-black p-8"
          >
            <h2 className="text-base font-bold text-white mb-8 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-500" />
              Achievements
              <span className="ml-auto text-xs text-white/30 font-normal">{unlockedBadges.length}/{SOLVE_BADGES.length} unlocked</span>
            </h2>

            {unlockedBadges.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-white/20">
                <Award className="w-10 h-10 mb-3" />
                <p className="text-sm">No badges earned yet</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-8">
                {/* Current / highest badge — large animated display */}
                {(() => {
                  const topBadge = unlockedBadges[unlockedBadges.length - 1];
                  return (
                    <div className="flex flex-col items-center gap-3">
                      <div className="relative w-28 h-28 flex items-center justify-center">
                        {/* Outer rotating dashed ring */}
                        <div className={`absolute inset-0 rounded-full border-2 border-dashed ${topBadge.color.replace('text', 'border')} opacity-40 animate-[spin_20s_linear_infinite]`} />
                        {/* Inner rotating dotted ring */}
                        <div className={`absolute inset-3 rounded-full border-2 border-dotted ${topBadge.color.replace('text', 'border')} opacity-60 animate-[spin_15s_linear_reverse_infinite]`} />
                        {/* Badge body */}
                        <div className={`relative w-20 h-20 rounded-full p-[2.5px] bg-gradient-to-tr ${topBadge.border} ${topBadge.shadow} transition-all duration-700`}>
                          <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center relative overflow-hidden shadow-inner">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-b from-white/10 to-transparent border border-white/5 flex items-center justify-center relative z-10">
                              <i className={`${topBadge.icon} text-3xl ${topBadge.color} drop-shadow-[0_0_8px_currentColor]`}></i>
                            </div>
                            <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${topBadge.color.replace('text', 'from')} to-transparent`} />
                            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent pointer-events-none" />
                          </div>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className={`text-sm font-black uppercase tracking-widest ${topBadge.color} drop-shadow-md`}>{topBadge.label}</p>
                        <p className="text-[10px] text-white/30 mt-0.5">Highest Rank</p>
                      </div>
                    </div>
                  );
                })()}

                {/* All badges milestone grid */}
                <div className="w-full">
                  <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest text-center mb-4 border-t border-white/5 pt-4">All Milestones</p>
                  <div className="grid grid-cols-6 gap-3 justify-items-center">
                    {SOLVE_BADGES.map((b) => {
                      const isLocked = (profile.totalSolved || 0) < b.threshold;
                      return (
                        <div
                          key={b.id}
                          title={`${b.label} — ${b.description}`}
                          className={`relative w-10 h-10 rounded-full p-[1.5px] transition-all duration-500 cursor-default bg-gradient-to-tr ${b.border} ${isLocked ? 'opacity-30 grayscale' : `${b.shadow} scale-110`}`}
                        >
                          <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center relative overflow-hidden">
                            {isLocked && <div className="absolute inset-0 bg-black/40 z-20" />}
                            <i className={`${b.icon} text-[13px] relative z-10 ${isLocked ? 'opacity-40' : 'opacity-100'} ${b.color}`}></i>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* ── Contest History & Performance ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="rounded-2xl border border-white/10 bg-black p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Contests Participated
              <span className="text-xs text-white/30 font-normal ml-1">
                ({(profile.contestHistory || []).length} total)
              </span>
            </h2>
            {profile.contestHistory && profile.contestHistory.length > 0 && (
              <button
                onClick={() => setShowContestModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400 hover:bg-blue-500/20 hover:text-blue-300 transition-all active:scale-95 cursor-pointer"
              >
                <TrendingUp size={13} />
                Details & Ranking Graph
                <ChevronRight size={13} />
              </button>
            )}
          </div>

          {profile.contestHistory && profile.contestHistory.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {profile.contestHistory.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => setShowContestModal(true)}
                  className="group flex flex-col justify-between p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-blue-500/30 hover:bg-blue-500/5 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                      {item.contestId}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {item.series}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/40 pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1">
                      <Medal size={12} className={item.rank <= 3 ? 'text-amber-400' : 'text-zinc-500'} />
                      Rank #{item.rank}
                    </span>
                    <span className="font-mono font-bold text-white/80">{item.totalScore} pts</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-10 text-white/20">
              <Trophy className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">No contests given yet</p>
            </div>
          )}
        </motion.div>

        {/* ── Solved Questions ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-white/10 bg-black p-8"
        >
          <h2 className="text-base font-bold text-white mb-6 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-500" />
            Solved Questions
            <span className="ml-auto text-xs text-white/30 font-normal">{(profile.solvedQuestions || []).length} total</span>
          </h2>

          {profile.solvedQuestions && profile.solvedQuestions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.solvedQuestions.map((id) => (
                <button
                  key={id}
                  onClick={() => onSolve(Number(id))}
                  className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs font-medium text-white/50 hover:bg-blue-500/10 hover:border-blue-500/30 hover:text-blue-300 transition-all active:scale-95"
                >
                  <span className="text-white/20 group-hover:text-blue-500/50">#</span>
                  {id}
                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-12 text-white/20">
              <Code2 className="w-10 h-10 mb-3" />
              <p className="text-sm">No questions solved yet</p>
            </div>
          )}
        </motion.div>

      </div>

      {/* ── Contest Ranking Graph Modal ── */}
      <AnimatePresence>
        {showContestModal && profile.contestHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                    <TrendingUp size={18} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Contest Ranking Graph</h3>
                    <p className="text-xs text-zinc-500 font-mono">@{profile.username}'s performance trajectory</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowContestModal(false)}
                  className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="py-6 overflow-y-auto space-y-6">
                {/* Stats Summary */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Contests Given</p>
                    <p className="text-2xl font-black text-white mt-1">{profile.contestHistory.length}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Best Rank</p>
                    <p className="text-2xl font-black text-amber-400 mt-1">
                      #{Math.min(...profile.contestHistory.map(h => h.rank))}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 text-center">
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Peak Points</p>
                    <p className="text-2xl font-black text-blue-400 mt-1">
                      {Math.max(...profile.contestHistory.map(h => h.totalScore))}
                    </p>
                  </div>
                </div>

                {/* SVG Performance Graph */}
                <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800">
                  <p className="text-xs font-semibold text-zinc-400 mb-4 flex items-center gap-1.5">
                    <Medal size={14} className="text-blue-400" />
                    Rank Progression (Lower rank number is better)
                  </p>
                  {(() => {
                    const sorted = [...profile.contestHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                    const maxRank = Math.max(...sorted.map(h => h.rank), 10);
                    const width = Math.max(sorted.length * 90, 360);
                    const height = 150;

                    return (
                      <div className="w-full overflow-x-auto">
                        <svg viewBox={`0 0 ${width} ${height + 40}`} className="w-full min-w-[360px]" style={{ minHeight: '180px' }}>
                          {/* Horizontal Grid lines */}
                          {[1, 2, 3, 4].map(idx => (
                            <line
                              key={idx}
                              x1="30"
                              y1={(height / 4) * idx}
                              x2={width - 20}
                              y2={(height / 4) * idx}
                              stroke="#27272a"
                              strokeWidth="1"
                              strokeDasharray="4,4"
                            />
                          ))}

                          {/* Line Connectors */}
                          {sorted.length > 1 && (
                            <polyline
                              fill="none"
                              stroke="#3b82f6"
                              strokeWidth="2.5"
                              strokeLinejoin="round"
                              points={sorted.map((item, idx) => {
                                const x = 50 + idx * ((width - 80) / Math.max(sorted.length - 1, 1));
                                // Invert: rank 1 is highest (near y=20), rank maxRank is lower (near y=140)
                                const y = 20 + ((item.rank - 1) / Math.max(maxRank - 1, 1)) * (height - 30);
                                return `${x},${y}`;
                              }).join(' ')}
                            />
                          )}

                          {/* Points */}
                          {sorted.map((item, idx) => {
                            const x = 50 + idx * ((width - 80) / Math.max(sorted.length - 1, 1));
                            const y = 20 + ((item.rank - 1) / Math.max(maxRank - 1, 1)) * (height - 30);
                            return (
                              <g key={idx} className="group">
                                <circle
                                  cx={x}
                                  cy={y}
                                  r="5"
                                  fill="#3b82f6"
                                  stroke="#000"
                                  strokeWidth="2"
                                />
                                <text
                                  x={x}
                                  y={y - 10}
                                  textAnchor="middle"
                                  fill="#fff"
                                  fontSize="10"
                                  fontWeight="bold"
                                  fontFamily="monospace"
                                >
                                  #{item.rank}
                                </text>
                                <text
                                  x={x}
                                  y={height + 25}
                                  textAnchor="middle"
                                  fill="#71717a"
                                  fontSize="9"
                                  fontFamily="monospace"
                                >
                                  {item.series}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    );
                  })()}
                </div>

                {/* Detailed Contest Rows */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-zinc-400">Past Participations</p>
                  {[...profile.contestHistory].reverse().map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {item.series}
                        </span>
                        <div>
                          <p className="font-semibold text-white">{item.contestId}</p>
                          <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                            <Calendar size={10} />
                            {item.date}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-amber-400 text-sm">Rank #{item.rank}</span>
                        <p className="text-[10px] text-zinc-400 font-mono">{item.totalScore} pts</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PublicProfilePage;
