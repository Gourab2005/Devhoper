import React, { useState, useEffect } from 'react';
import { SOLVE_BADGES as ALL_BADGES, STREAK_BADGES } from '../../constants/badges';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { getStreak } from '../../services/streakService';
import type { StreakData } from '../../services/streakService';
// Lucide icons replaced by Font Awesome
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/button';

interface StreakStatsProps {
  onSolve?: (questionNo: number) => void;
}

const StreakStats: React.FC<StreakStatsProps> = ({ onSolve }) => {
  const now = new Date();
  const { user } = useAuth();
  const [data, setData] = useState<StreakData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [activeDay, setActiveDay] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'solve' | 'streak'>('solve');

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  const years = [2024, 2025, 2026, 2027];

  const fetchStreak = async (forceRefresh = false) => {
    if (!user) return;

    const monthStr = selectedMonth.toString().padStart(2, '0');
    const yearStr = selectedYear.toString();
    const cacheKey = `streak_${user.id}_${yearStr}_${monthStr}`;
    const cachedData = localStorage.getItem(cacheKey);
    const isCurrentMonth = selectedMonth === (now.getMonth() + 1) && selectedYear === now.getFullYear();

    if (!forceRefresh && cachedData) {
      const parsedCache = JSON.parse(cachedData);
      const lastFetched = new Date(parsedCache.lastFetched);
      const isSameDay = lastFetched.toDateString() === now.toDateString();

      if (!isCurrentMonth) {
        setData(parsedCache.data);
        return;
      }

      if (isSameDay) {
        setData(parsedCache.data);
        return;
      }
    }

    setLoading(true);
    try {
      const streakData = await getStreak(yearStr, monthStr);
      setData(streakData);
      localStorage.setItem(cacheKey, JSON.stringify({
        data: streakData,
        lastFetched: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error fetching streak:', error);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      const isDirty = localStorage.getItem('streak_dirty') === 'true';
      if (isDirty) {
        localStorage.removeItem('streak_dirty');
        fetchStreak(true);
      } else {
        fetchStreak();
      }
    } else {
      setData(null);
      setLoading(false);
    }
  }, [selectedMonth, selectedYear, !!user]);

  useEffect(() => {
    const handleUpdate = () => {
      const isCurrentMonth = selectedMonth === (now.getMonth() + 1) && selectedYear === now.getFullYear();
      if (isCurrentMonth) {
        fetchStreak(true);
      }
    };
    window.addEventListener('streakUpdated', handleUpdate);
    return () => window.removeEventListener('streakUpdated', handleUpdate);
  }, [selectedMonth, selectedYear]);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const dayBoxes = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const getIntensity = (count: number) => {
    if (count === 0) return 'bg-zinc-800';
    if (count === 1) return 'bg-emerald-900';
    if (count === 2) return 'bg-emerald-700';
    if (count === 3) return 'bg-emerald-500';
    return 'bg-emerald-400';
  };

  const getCurrentStreak = () => {
    if (!data) return 0;
    const today = now.getDate();
    const isThisMonth = selectedMonth === (now.getMonth() + 1) && selectedYear === now.getFullYear();
    
    let maxInMonth = 0;
    let temp = 0;
    const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
    for (let i = 1; i <= daysInMonth; i++) {
        const dayStr = i.toString().padStart(2, '0');
        if (data.days[dayStr] && data.days[dayStr].count > 0) {
            temp++;
            maxInMonth = Math.max(maxInMonth, temp);
        } else {
            temp = 0;
        }
    }
    
    if (!isThisMonth) return maxInMonth;
    
    let streak = 0;
    for (let i = today; i > 0; i--) {
      const dayStr = i.toString().padStart(2, '0');
      if (data.days[dayStr] && data.days[dayStr].count > 0) {
        streak++;
      } else {
        if (i === today) continue;
        break;
      }
    }
    return streak;
  };

  const getBadge = () => {
    const total = data?.totalSolved || 0;
    if (total >= 200) return ALL_BADGES[5];
    if (total >= 100) return ALL_BADGES[4];
    if (total >= 50) return ALL_BADGES[3];
    if (total >= 25) return ALL_BADGES[2];
    if (total >= 10) return ALL_BADGES[1];
    return ALL_BADGES[0];
  };

  const getStreakBadge = () => {
    const streak = getCurrentStreak();
    if (streak >= 30) return STREAK_BADGES[5];
    if (streak >= 21) return STREAK_BADGES[4];
    if (streak >= 14) return STREAK_BADGES[3];
    if (streak >= 7) return STREAK_BADGES[2];
    if (streak >= 3) return STREAK_BADGES[1];
    return STREAK_BADGES[0];
  };

  const currentBadge = activeTab === 'solve' ? getBadge() : getStreakBadge();
  const currentMilestones = activeTab === 'solve' ? ALL_BADGES : STREAK_BADGES;
  const currentMetric = activeTab === 'solve' ? (data?.totalSolved || 0) : getCurrentStreak();
  const metricLabel = activeTab === 'solve' ? 'Solved' : 'Streak';

  // const badge = getBadge();

  return (
    <Card className="bg-zinc-900/30 border-zinc-800 text-white shadow-xl backdrop-blur-sm h-fit">
      <CardHeader className="pb-4 border-b border-zinc-800/50">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-base font-semibold text-zinc-100">Activity Streak</CardTitle>
          <div className="flex gap-2">
            <Select
              value={selectedMonth.toString()}
              onValueChange={(val) => setSelectedMonth(parseInt(val || '0'))}
            >
              <SelectTrigger className="w-[100px] h-8 bg-zinc-800/50 border-zinc-700 text-[11px] focus:ring-1 focus:ring-zinc-600">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                {months.map(m => (
                  <SelectItem key={m.value} value={m.value.toString()} className="text-xs">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedYear.toString()}
              onValueChange={(val) => setSelectedYear(parseInt(val || '0'))}
            >
              <SelectTrigger className="w-[75px] h-8 bg-zinc-800/50 border-zinc-700 text-[11px] focus:ring-1 focus:ring-zinc-600">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                {years.map(y => (
                  <SelectItem key={y} value={y.toString()} className="text-xs">
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        {!user ? (
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-zinc-800/50 flex items-center justify-center text-zinc-500">
              <i className="fa-solid fa-lock text-[20px]"></i>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-300">Authentication Required</p>
              <p className="text-[11px] text-zinc-500 max-w-[180px] mx-auto">Sign in to track your progress and see your activity streak.</p>
            </div>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <i className="fa-solid fa-circle-notch fa-spin text-zinc-700 text-[32px]"></i>
            <p className="text-xs text-zinc-500 font-medium">Loading streak...</p>
          </div>
        ) : (
          <div className="flex gap-4">
            {/* Left side: Stats and Grid */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl font-black tracking-tighter ${activeTab === 'solve' ? 'text-emerald-400' : 'text-orange-400'}`}>
                    {currentMetric}
                  </span>
                  <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
                    {metricLabel}
                  </span>
                </div>
                <p className="text-[9px] text-zinc-600 font-medium uppercase tracking-wider">
                  In {months[selectedMonth - 1].label} {selectedYear}
                </p>
              </div>

              <div className="grid grid-cols-7 gap-1 p-1 min-w-[140px] max-w-[160px]">
                {dayBoxes.map(day => {
                  const dayStr = day.toString().padStart(2, '0');
                  const dayData = data?.days[dayStr];
                  const count = dayData?.count || 0;

                  return (
                    <Tooltip key={day}>
                      <TooltipTrigger>
                        <div
                          onClick={() => count > 0 && setActiveDay(dayStr)}
                          className={`w-full aspect-square rounded-[2px] ${getIntensity(count)} transition-all duration-300 cursor-pointer hover:scale-110 hover:ring-2 hover:ring-white/20 ${activeDay === dayStr ? 'ring-2 ring-white/50 shadow-[0_0_8px_rgba(255,255,255,0.2)]' : ''}`}
                        />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-[10px] px-2 py-1 shadow-2xl">
                        <p className="font-bold">{day} {months[selectedMonth - 1].label}</p>
                        <p className="text-emerald-400">{count} problems solved</p>
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              {activeDay && data?.days[activeDay] && (
                <div className="pt-4 mt-4 border-t border-zinc-800/50 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                      Solved on {parseInt(activeDay)} {months[selectedMonth - 1].label}
                    </p>
                    <button 
                      onClick={() => setActiveDay(null)} 
                      className="text-[9px] text-zinc-600 hover:text-zinc-400 font-bold uppercase tracking-tighter"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.days[activeDay].questions.map((qNo) => (
                      <Button
                        key={qNo}
                        variant="outline"
                        size="sm"
                        onClick={() => onSolve?.(parseInt(qNo))}
                        className="h-7 px-2.5 bg-zinc-900/50 border-zinc-800 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-400 text-[10px] font-mono group/btn"
                      >
                        <i className="fa-solid fa-bullseye mr-1.5 opacity-40 group-hover/btn:opacity-100 group-hover/btn:scale-110 transition-all text-[10px]"></i>
                        #{qNo.toString().padStart(2, '0')}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right side: Premium Badge Gallery */}
            <div className="w-[140px] flex flex-col items-center gap-4 shrink-0 border-l border-zinc-800/50 pl-4">
              <div className="flex gap-1 p-0.5 bg-zinc-800/50 rounded-lg w-full">
                <button 
                  onClick={() => setActiveTab('solve')}
                  className={`flex-1 text-[8px] font-bold py-1 rounded-md transition-all ${activeTab === 'solve' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                >SOLVE</button>
                <button 
                  onClick={() => setActiveTab('streak')}
                  className={`flex-1 text-[8px] font-bold py-1 rounded-md transition-all ${activeTab === 'streak' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                >STREAK</button>
              </div>

              <div className="flex flex-col items-center space-y-3 group cursor-default">
                {/* Large Decorative Badge Container */}
                <div className="relative w-20 h-20 flex items-center justify-center">
                  {/* Outer Rotating Frame */}
                  <div className={`absolute inset-0 rounded-full border-2 border-dashed ${currentBadge.color.replace('text', 'border')} opacity-40 animate-[spin_20s_linear_infinite] shadow-[0_0_20px_${currentBadge.color.replace('text', '')}/10]`} />

                  {/* Secondary Inner Ring */}
                  <div className={`absolute inset-2 rounded-full border-2 border-dotted ${currentBadge.color.replace('text', 'border')} opacity-60 animate-[spin_15s_linear_reverse_infinite]`} />

                  {/* Main Badge Body */}
                  <div className={`relative w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-tr ${currentBadge.border} ${currentBadge.shadow} transition-all duration-700`}>
                    <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center relative overflow-hidden shadow-inner">
                      {/* Inner Circular Cover / Bezel */}
                      <div className="w-10 h-10 rounded-full bg-gradient-to-b from-white/10 to-transparent border border-white/5 flex items-center justify-center relative z-10 shadow-lg">
                        {/* Rank Icon */}
                        <i className={`${currentBadge.icon} text-2xl ${currentBadge.color} drop-shadow-[0_0_8px_currentColor] z-10 relative`}></i>
                      </div>

                      {/* Ambient background glow */}
                      <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${currentBadge.color.replace('text', 'from')} to-transparent`} />

                      {/* Glass Reflection */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent pointer-events-none" />
                    </div>
                  </div>

                  {/* Decorative corner stars for high ranks */}
                  {currentMilestones.indexOf(currentBadge) >= 2 && (
                    <div className="absolute -top-1 -right-1">
                      <div className={`p-1 rounded-full bg-zinc-900 border ${currentBadge.border.split(' ')[0].replace('from', 'border')} shadow-lg animate-bounce`}>
                        <div className={`w-1 h-1 rounded-full ${currentBadge.color.replace('text', 'bg')}`} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <p className={`text-[10px] font-black uppercase tracking-[0.25em] ${currentBadge.color} drop-shadow-md`}>
                    {currentBadge.label}
                  </p>
                  <p className="text-[8px] text-zinc-600 font-bold uppercase tracking-tighter">Current Rank</p>
                </div>
              </div>

              <div className="w-full space-y-3">
                <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.1em] text-center px-1 py-1 border-y border-zinc-800/30">
                  {activeTab === 'solve' ? 'Solved' : 'Streak'} Milestones
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {currentMilestones.map(b => {
                    const isLocked = currentMilestones.indexOf(b) > currentMilestones.indexOf(currentBadge);
                    return (
                      <Tooltip key={b.id}>
                        <TooltipTrigger>
                          <div className={`relative aspect-square rounded-full p-[1.5px] transition-all duration-500 cursor-pointer bg-gradient-to-tr ${b.border} ${isLocked ? 'opacity-40 grayscale-[0.5]' : 'shadow-lg shadow-white/5 scale-110'}`}>
                            <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center relative overflow-hidden">
                              {isLocked && <div className="absolute inset-0 bg-black/40 z-20" />}
                              <i className={`${b.icon} text-[12px] relative z-10 ${isLocked ? 'opacity-40' : 'opacity-100'} ${b.color}`}></i>
                            </div>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="bg-zinc-950 border border-zinc-800 text-[9px] text-zinc-300">
                          <p className="font-bold text-white">{b.label}</p>
                          <p className="text-zinc-500">{typeof b.threshold === 'number' ? `${b.threshold}+ Solved` : b.threshold}</p>
                          {isLocked && <p className="text-[8px] text-zinc-600 mt-1 italic">Locked</p>}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StreakStats;
