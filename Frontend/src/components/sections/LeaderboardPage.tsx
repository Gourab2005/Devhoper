import { useState, useEffect } from 'react';
import { 
  Search, 
  RefreshCw, 
  Calendar, 
  Sparkles, 
  TrendingUp, 
  AlertCircle,
  Building2,
  Play,
  Pause,
  Compass,
  List,
  Eye,
  ArrowUpRight,
  RotateCcw,
  Activity
} from 'lucide-react';
import { getLeaderboard, type LeaderboardUser } from '@/services/leaderboardService';

interface ThemeConfig {
  glow: string;
  glowIntensity: string;
  border: string;
  accentBg: string;
  textColor: string;
  windowGlow: string;
  gradient: string;
  roofColor: string;
  antennaColor: string;
  hologramBorder: string;
  title: string;
}

const getBuildingTheme = (rank: number): ThemeConfig => {
  if (rank === 1) {
    return {
      glow: 'rgba(234, 179, 8, 0.85)', // gold
      glowIntensity: 'shadow-[0_0_50px_rgba(234,179,8,0.7)]',
      border: 'border-yellow-450 shadow-[0_0_18px_rgba(234,179,8,0.65)]',
      accentBg: 'bg-yellow-500/30',
      textColor: 'text-yellow-400 font-extrabold',
      windowGlow: 'bg-yellow-250 shadow-[0_0_15px_#fbbf24,0_0_5px_#fff]',
      gradient: 'from-yellow-500/50 via-yellow-400/30 to-yellow-300/45',
      roofColor: 'bg-yellow-500/40',
      antennaColor: 'bg-yellow-400',
      hologramBorder: 'border-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.7)]',
      title: 'Grandmaster'
    };
  }
  if (rank === 2) {
    return {
      glow: 'rgba(14, 165, 233, 0.8)', // cyan
      glowIntensity: 'shadow-[0_0_45px_rgba(14,165,233,0.65)]',
      border: 'border-sky-450 shadow-[0_0_18px_rgba(14,165,233,0.65)]',
      accentBg: 'bg-sky-500/30',
      textColor: 'text-sky-400 font-bold',
      windowGlow: 'bg-sky-250 shadow-[0_0_15px_#38bdf8,0_0_5px_#fff]',
      gradient: 'from-sky-500/50 via-sky-400/30 to-sky-300/45',
      roofColor: 'bg-sky-500/40',
      antennaColor: 'bg-sky-400',
      hologramBorder: 'border-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.7)]',
      title: 'Master'
    };
  }
  if (rank === 3) {
    return {
      glow: 'rgba(236, 72, 153, 0.8)', // rose/pink
      glowIntensity: 'shadow-[0_0_40px_rgba(236,72,153,0.6)]',
      border: 'border-pink-450 shadow-[0_0_18px_rgba(236,72,153,0.65)]',
      accentBg: 'bg-pink-500/30',
      textColor: 'text-pink-400 font-bold',
      windowGlow: 'bg-pink-250 shadow-[0_0_15px_#f472b6,0_0_5px_#fff]',
      gradient: 'from-pink-500/50 via-pink-400/30 to-pink-300/45',
      roofColor: 'bg-pink-500/40',
      antennaColor: 'bg-pink-400',
      hologramBorder: 'border-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.7)]',
      title: 'Expert'
    };
  }
  if (rank <= 6) {
    return {
      glow: 'rgba(34, 197, 94, 0.7)', // emerald
      glowIntensity: 'shadow-[0_0_35px_rgba(34,197,94,0.5)]',
      border: 'border-emerald-400 shadow-[0_0_14px_rgba(34,197,94,0.55)]',
      accentBg: 'bg-emerald-500/25',
      textColor: 'text-emerald-400',
      windowGlow: 'bg-emerald-250 shadow-[0_0_12px_#10b981,0_0_4px_#fff]',
      gradient: 'from-emerald-500/40 via-emerald-450/25 to-emerald-300/35',
      roofColor: 'bg-emerald-500/30',
      antennaColor: 'bg-emerald-400',
      hologramBorder: 'border-emerald-400 shadow-[0_0_10px_rgba(34,197,94,0.4)]',
      title: 'Specialist'
    };
  }
  return {
    glow: 'rgba(161, 161, 170, 0.5)', // silver/zinc
    glowIntensity: 'shadow-[0_0_25px_rgba(161,161,170,0.3)]',
    border: 'border-zinc-450 shadow-[0_0_10px_rgba(161,161,170,0.4)]',
    accentBg: 'bg-zinc-800/25',
    textColor: 'text-zinc-400',
    windowGlow: 'bg-zinc-100 shadow-[0_0_10px_rgba(255,255,255,0.85),0_0_3px_#fff]',
    gradient: 'from-zinc-550/40 via-zinc-450/25 to-zinc-350/35',
    roofColor: 'bg-zinc-800/25',
    antennaColor: 'bg-zinc-500',
    hologramBorder: 'border-zinc-500/50',
    title: 'Pupil'
  };
};

// Session Cache for single-visit persistent state (retains data when switching tabs)
let cachedUsers: LeaderboardUser[] = [];
let cachedLastUpdated: string | null = null;
let cachedNextUpdate: string | null = null;

const LeaderboardPage = () => {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [nextUpdate, setNextUpdate] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  
  // 3D Viewport Controls State
  const [viewMode, setViewMode] = useState<'3d' | 'list'>('3d');
  const [rotationZ, setRotationZ] = useState<number>(-45);
  const [rotationX, setRotationX] = useState<number>(60);
  const [isRotating, setIsRotating] = useState<boolean>(false); // Disabled by default
  const [zoom, setZoom] = useState<number>(0.95);
  const [hoveredUser, setHoveredUser] = useState<LeaderboardUser | null>(null);
  const [selectedUser, setSelectedUser] = useState<LeaderboardUser | null>(null);

  // Auto-rotation handling
  useEffect(() => {
    if (!isRotating || viewMode !== '3d') return;
    const interval = setInterval(() => {
      setRotationZ(prev => (prev + 0.15) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isRotating, viewMode]);

  const fetchLeaderboardData = async (showRefreshIndicator = false) => {
    // If we have cached data and this is not a manual refresh request, use cached data instantly
    if (!showRefreshIndicator && cachedUsers.length > 0) {
      setUsers(cachedUsers);
      setLastUpdated(cachedLastUpdated);
      setNextUpdate(cachedNextUpdate);
      setLoading(false);
      return;
    }

    if (showRefreshIndicator) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await getLeaderboard();
      setUsers(data.users);
      setLastUpdated(data.lastUpdated);
      setNextUpdate(data.nextUpdate);
      
      // Store in single-visit session cache
      cachedUsers = data.users;
      cachedLastUpdated = data.lastUpdated;
      cachedNextUpdate = data.nextUpdate;
    } catch (err: any) {
      setError(err.message || 'Failed to load leaderboard. Please try again.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeaderboardData();
  }, []);

  const getInitials = (name: string, username: string) => {
    const text = name || username || "?";
    return text.substring(0, 2).toUpperCase();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + date.toLocaleDateString();
  };

  const formatRank = (rank: number) => {
    return rank < 10 ? `0${rank}` : `${rank}`;
  };

  // Filter users based on search
  const filteredUsers = users.filter(user => 
    (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.username || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Set default display user in Hologram Terminal once loaded
  useEffect(() => {
    if (users.length > 0 && !selectedUser) {
      setSelectedUser(users[0]);
    }
  }, [users]);

  // Handle active search selection to automatically snap-focus 3D tooltip
  useEffect(() => {
    if (searchQuery.trim() !== '') {
      const bestMatch = filteredUsers[0];
      if (bestMatch) {
        setHoveredUser(bestMatch);
      }
    } else {
      setHoveredUser(null);
    }
  }, [searchQuery]);

  // Dimensions of the 3D grid layout
  const plotWidth = 56;
  const plotDepth = 56;
  const gap = 44; 
  
  // Dynamic grid setup to fit ALL loaded/filtered developers dynamically
  const totalUsers = filteredUsers.length;
  let cols = 4;
  if (totalUsers <= 4) cols = Math.max(1, totalUsers);
  else if (totalUsers <= 8) cols = 4;
  else if (totalUsers <= 12) cols = 4;
  else if (totalUsers <= 16) cols = 4;
  else if (totalUsers <= 20) cols = 5;
  else if (totalUsers <= 24) cols = 6;
  else cols = Math.ceil(Math.sqrt(totalUsers));

  const rows = Math.max(1, Math.ceil(totalUsers / cols));

  const totalW = cols * plotWidth + (cols - 1) * gap;
  const totalD = rows * plotDepth + (rows - 1) * gap;

  // Symmetric column alignment to make highest ranks sit symmetrically in central districts
  const getSymmetricCol = (colInRow: number, numCols: number) => {
    const mid = Math.floor(numCols / 2);
    if (colInRow === 0) return mid;
    const offset = Math.ceil(colInRow / 2);
    const sign = colInRow % 2 === 1 ? -1 : 1;
    const result = mid + sign * offset;
    return Math.max(0, Math.min(numCols - 1, result));
  };

  const getPlotPosition = (index: number) => {
    const row = Math.floor(index / cols);
    const colInRow = index % cols;
    const col = getSymmetricCol(colInRow, cols);
    return { row, col };
  };

  // Safe user selection
  const activeUser = hoveredUser || selectedUser || users[0] || null;
  const activeUserRank = activeUser ? users.findIndex(u => u.username === activeUser.username) + 1 : 0;
  const activeUserTheme = activeUserRank > 0 ? getBuildingTheme(activeUserRank) : null;

  // Determine window lit and blink states deterministically so they remain stable
  const isWindowLit = (username: string, floorIdx: number, winIdx: number) => {
    const code = username.charCodeAt(0) || 0;
    const hash = code + floorIdx * 7 + winIdx * 13;
    return hash % 3 !== 0; 
  };

  const isWindowPulsing = (username: string, floorIdx: number, winIdx: number) => {
    const code = username.charCodeAt(0) || 0;
    const hash = code + floorIdx * 9 + winIdx * 17;
    return hash % 5 === 0; 
  };

  // CSS variables to bind road wrapping bounds dynamically to the grid size
  const cityscapeCSSVariables = {
    '--half-w': `${(totalW + 68) / 2}px`,
    '--half-d': `${(totalD + 68) / 2}px`,
  } as React.CSSProperties;

  return (
    <div className="relative min-h-screen py-20 px-4 md:px-8 max-w-7xl mx-auto text-zinc-100 selection:bg-white selection:text-black">
      
      {/* Dynamic Scanline & Floating Particle Animation Style Injector */}
      <style>{`
        @keyframes hologramScan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        @keyframes slowFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-6px) rotate(1deg); }
        }
        .holo-scanner {
          position: relative;
          overflow: hidden;
        }
        .holo-scanner::after {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(to bottom, transparent, rgba(56, 189, 248, 0.08) 15%, rgba(56, 189, 248, 0.15) 20%, transparent 25%);
          animation: hologramScan 4s linear infinite;
          pointer-events: none;
        }
        .neon-glow-card {
          box-shadow: 0 0 20px rgba(0, 0, 0, 0.6), inset 0 0 15px rgba(255, 255, 255, 0.02);
        }

        /* 3D loop road traffic directions */
        @keyframes driveEast {
          0% { transform: translateX(calc(-1 * var(--half-w))); }
          100% { transform: translateX(var(--half-w)); }
        }
        @keyframes driveWest {
          0% { transform: translateX(var(--half-w)); }
          100% { transform: translateX(calc(-1 * var(--half-w))); }
        }
        @keyframes driveSouth {
          0% { transform: translateY(calc(-1 * var(--half-d))); }
          100% { transform: translateY(var(--half-d)); }
        }
        @keyframes driveNorth {
          0% { transform: translateY(var(--half-d)); }
          100% { transform: translateY(calc(-1 * var(--half-d))); }
        }
      `}</style>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-800/50 pb-8 mb-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-950/80 border border-zinc-800/80 rounded-full max-w-max mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-400 uppercase flex items-center gap-1">
              
              Developer Metropolis
            </p>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white bg-clip-text">
            Leaderboard
          </h1>
        </div>

        {/* Global Controls & Layout Selectors */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          
          {/* Layout View Mode Switcher */}
          <div className="flex bg-zinc-950 p-1 border border-zinc-800/60 rounded-lg select-none">
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
                viewMode === '3d' 
                  ? 'bg-zinc-850 text-white shadow-lg shadow-black/45 border border-zinc-700/30' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Building2 size={13} />
              3D City
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-mono font-bold transition-all cursor-pointer ${
                viewMode === 'list' 
                  ? 'bg-zinc-850 text-white shadow-lg shadow-black/45 border border-zinc-700/30' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <List size={13} />
              Directory
            </button>
          </div>

          <div className="flex items-center gap-3 flex-grow md:flex-grow-0">
            {/* Filter Search Input */}
            <div className="relative flex-grow md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Scan by developer..."
                className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-850 rounded-lg text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-800 transition-all text-xs font-mono"
              />
            </div>
            
            <button
              onClick={() => fetchLeaderboardData(true)}
              disabled={isRefreshing}
              className="flex items-center justify-center p-2.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 rounded-lg text-zinc-400 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
              title="Refresh Global Nodes"
            >
              <RefreshCw size={13} className={`${isRefreshing ? 'animate-spin text-white' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-8 border border-zinc-800 bg-zinc-950/40 rounded-xl text-center space-y-4 max-w-md mx-auto my-12">
          <AlertCircle size={32} className="text-zinc-500 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-zinc-200">Terminal Sync Interrupted</h3>
            <p className="text-zinc-500 text-xs font-mono">{error}</p>
          </div>
          <button 
            onClick={() => fetchLeaderboardData()} 
            className="px-5 py-2 bg-zinc-100 hover:bg-white text-black font-semibold rounded-lg transition-all active:scale-95 text-xs cursor-pointer"
          >
            Re-Establish Handshake
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && !error && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 h-[450px] rounded-2xl border border-zinc-900 bg-zinc-950/40 animate-pulse" />
            <div className="lg:col-span-8 h-[450px] rounded-2xl border border-zinc-900 bg-zinc-950/20 animate-pulse" />
          </div>
        </div>
      )}

      {/* Main Content View */}
      {!loading && !error && (
        <div className="space-y-8">
          
          {/* Empty State */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-20 border border-zinc-900/50 rounded-xl bg-zinc-950/10">
              <p className="text-zinc-500 font-mono text-xs uppercase tracking-wider">Empty Vector Coordinates</p>
              <p className="text-zinc-600 text-xs mt-1 font-mono">No nodes match the requested filter sequence.</p>
            </div>
          )}

          {filteredUsers.length > 0 && (
            <>
              {/* 3D METROPOLIS VIEW */}
              {viewMode === '3d' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  
                  {/* Holographic Diagnostic Terminal & Camera Console */}
                  <div className="lg:col-span-4 flex flex-col gap-6 justify-between">
                    
                    {/* Diagnostic Screen */}
                    <div className="holo-scanner flex-1 border border-zinc-800/80 rounded-2xl bg-zinc-950/75 p-5 flex flex-col gap-5 select-none text-zinc-200 neon-glow-card relative">
                      
                      {activeUser && activeUserTheme ? (
                        <>
                          {/* Profile Header */}
                          <div className="flex items-center gap-4 border-b border-zinc-900 pb-4">
                            <div className="relative">
                              {/* Glowing Outer Ring */}
                              <div className={`absolute -inset-1 rounded-full opacity-60 blur-sm bg-gradient-to-r from-zinc-700 to-zinc-900 ${
                                activeUserRank === 1 ? 'from-yellow-500 to-amber-600' :
                                activeUserRank === 2 ? 'from-sky-450 to-blue-600' :
                                activeUserRank === 3 ? 'from-pink-500 to-rose-600' : ''
                              }`} />
                              <div className={`w-14 h-14 rounded-full border-2 bg-zinc-950 flex items-center justify-center overflow-hidden relative z-10 ${activeUserTheme.border}`}>
                                {activeUser.profilePic ? (
                                  <img 
                                    src={activeUser.profilePic} 
                                    alt={activeUser.name} 
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="font-mono text-base font-black text-zinc-400">
                                    {getInitials(activeUser.name, activeUser.username)}
                                  </span>
                                )}
                              </div>
                              <div className={`absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full border border-zinc-950 flex items-center justify-center font-mono text-[9px] font-black bg-zinc-900 ${activeUserTheme.textColor}`}>
                                {activeUserRank}
                              </div>
                            </div>

                            <div className="min-w-0">
                              <p className={`font-mono text-[9px] font-bold tracking-[0.15em] uppercase ${activeUserTheme.textColor}`}>
                                {activeUserTheme.title}
                              </p>
                              <h3 className="text-base font-extrabold text-white truncate leading-snug">
                                {activeUser.name || activeUser.username}
                              </h3>
                              <p className="text-zinc-500 text-xs font-mono truncate">
                                @{activeUser.username}
                              </p>
                            </div>
                          </div>

                          {/* Tech Metrics Grid */}
                          <div className="grid grid-cols-2 gap-3 flex-1 justify-center py-2">
                            <div className="bg-zinc-900/35 border border-zinc-900/50 p-3 rounded-lg flex flex-col justify-center">
                              <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider">Problems Solved</p>
                              <div className="flex items-baseline gap-1 mt-1">
                                <span className="font-mono text-xl md:text-2xl font-black text-white">
                                  {activeUser.totalSolved}
                                </span>
                                <span className="text-[9px] font-mono text-zinc-500 uppercase">Blocks</span>
                              </div>
                            </div>

                            <div className="bg-zinc-900/35 border border-zinc-900/50 p-3 rounded-lg flex flex-col justify-center">
                              <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider">Skyscraper Height</p>
                              <div className="flex items-baseline gap-1 mt-1">
                                <span className={`font-mono text-xl md:text-2xl font-black ${activeUserTheme.textColor}`}>
                                  {Math.round(50 + (activeUser.totalSolved / Math.max(1, (users[0]?.totalSolved || 1))) * 170)}m
                                </span>
                                <span className="text-[9px] font-mono text-zinc-500 uppercase">Elev</span>
                              </div>
                            </div>

                            <div className="bg-zinc-900/35 border border-zinc-900/50 p-3 rounded-lg flex flex-col justify-center">
                              <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider">City Sector</p>
                              <p className="font-mono text-xs font-bold text-zinc-300 mt-1 truncate">
                                {activeUserRank <= 3 ? 'Elite Plaza' : activeUserRank <= 6 ? 'Neon District' : 'Outskirts'}
                              </p>
                            </div>

                            <div className="bg-zinc-900/35 border border-zinc-900/50 p-3 rounded-lg flex flex-col justify-center">
                              <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider">Metropolis Share</p>
                              <p className="font-mono text-xs font-bold text-zinc-300 mt-1">
                                {((activeUser.totalSolved / (users.reduce((acc, curr) => acc + curr.totalSolved, 0) || 1)) * 100).toFixed(1)}%
                              </p>
                            </div>
                          </div>

                          {/* Command Interface */}
                          <div className="border-t border-zinc-900/80 pt-4 flex flex-col gap-2">
                            <button
                              onClick={() => {
                                window.history.pushState({}, '', `/u/${activeUser.username}`);
                                window.dispatchEvent(new Event('popstate'));
                              }}
                              className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all group cursor-pointer"
                            >
                              Profile
                              <ArrowUpRight size={13} className="text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center flex-1 text-center py-10 space-y-2">
                          <Eye size={24} className="text-zinc-700" />
                          <p className="font-mono text-[10px] text-zinc-500 uppercase">Awaiting Node Selection</p>
                          <p className="text-zinc-600 text-xs font-mono max-w-[200px]">Hover or click a skyscraper to align diagnostic arrays.</p>
                        </div>
                      )}
                    </div>

                    {/* Camera Control Panel Console */}
                    <div className="border border-zinc-900 bg-zinc-950/40 p-4 rounded-2xl flex flex-col gap-4 select-none">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase flex items-center gap-1.5 font-bold">
                          <Compass size={11} className="text-zinc-500" />
                          Camera Matrix
                        </p>
                        <button
                          onClick={() => {
                            setRotationX(60);
                            setRotationZ(-45);
                            setZoom(0.95);
                          }}
                          className="p-1 bg-zinc-900 hover:bg-zinc-800 rounded border border-zinc-800 text-[9px] font-mono font-semibold text-zinc-400 hover:text-white flex items-center gap-1 transition-all cursor-pointer"
                          title="Reset View"
                        >
                          <RotateCcw size={10} />
                          Reset
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {/* Z Rotation Slider */}
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-mono text-[9px] text-zinc-500 uppercase w-12">Spin City</span>
                          <input 
                            type="range" 
                            min="-180" 
                            max="180" 
                            value={Math.round(rotationZ)}
                            onChange={(e) => {
                              setIsRotating(false);
                              setRotationZ(parseFloat(e.target.value));
                            }}
                            className="flex-1 accent-zinc-400 h-1 bg-zinc-900 rounded-lg cursor-pointer appearance-none" 
                          />
                          <span className="font-mono text-[9px] text-zinc-400 w-8 text-right">{Math.round(rotationZ)}°</span>
                        </div>

                        {/* X Tilt Slider */}
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-mono text-[9px] text-zinc-500 uppercase w-12">Tilt Camera</span>
                          <input 
                            type="range" 
                            min="30" 
                            max="85" 
                            value={Math.round(rotationX)}
                            onChange={(e) => setRotationX(parseFloat(e.target.value))}
                            className="flex-1 accent-zinc-400 h-1 bg-zinc-900 rounded-lg cursor-pointer appearance-none" 
                          />
                          <span className="font-mono text-[9px] text-zinc-400 w-8 text-right">{Math.round(rotationX)}°</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-zinc-900/60 pt-3">
                        {/* Auto Spin Toggle */}
                        <button
                          onClick={() => setIsRotating(!isRotating)}
                          className={`flex-1 py-1.5 rounded-lg border text-[10px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            isRotating 
                              ? 'bg-zinc-900 text-sky-400 border-sky-500/20 shadow-md shadow-sky-950/10' 
                              : 'bg-zinc-950 text-zinc-500 border-zinc-900 hover:border-zinc-800 hover:text-zinc-300'
                          }`}
                        >
                          {isRotating ? <Pause size={10} /> : <Play size={10} />}
                          {isRotating ? 'Orbital Orbiting' : 'Orbit Stopped'}
                        </button>

                        {/* Zoom Matrix Buttons */}
                        <div className="flex bg-zinc-950 border border-zinc-900 rounded-lg overflow-hidden p-0.5">
                          <button
                            onClick={() => setZoom(prev => Math.max(0.6, prev - 0.1))}
                            className="w-7 h-7 flex items-center justify-center text-xs font-mono font-bold text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900 rounded transition-all cursor-pointer"
                            title="Zoom Out"
                          >
                            -
                          </button>
                          <span className="w-8 flex items-center justify-center text-[10px] font-mono text-zinc-400 select-none border-x border-zinc-900">
                            {zoom.toFixed(2)}x
                          </span>
                          <button
                            onClick={() => setZoom(prev => Math.min(1.5, prev + 0.1))}
                            className="w-7 h-7 flex items-center justify-center text-xs font-mono font-bold text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900 rounded transition-all cursor-pointer"
                            title="Zoom In"
                          >
                            +
                          </button>
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* 3D Viewport Scene Canvas */}
                  <div className="lg:col-span-8 relative aspect-[4/3] md:aspect-[16/10] xl:aspect-[16/9] w-full bg-zinc-950 rounded-2xl border border-zinc-900/80 shadow-2xl shadow-black overflow-hidden flex items-center justify-center">
                    
                    {/* Background Grid Pattern Overlay */}
                    <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(to_right,rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

                    {/* High-intensity Ambient City Underglow for Maximum Brightness & Luminous Clarity */}
                    <div className="absolute w-[450px] h-[450px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.22)_0%,transparent_75%)] pointer-events-none z-0 mix-blend-screen" />

                    {/* 3D PERSPECTIVE WRAPPER CONTAINER */}
                    <div 
                      className="absolute w-[450px] h-[360px] flex items-center justify-center"
                      style={{
                        perspective: '1400px',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      {/* Tilted City Floor Node */}
                      <div 
                        style={{
                          transform: `rotateX(${rotationX}deg) rotateZ(${rotationZ}deg) scale(${zoom})`,
                          transformStyle: 'preserve-3d',
                          transition: isRotating ? 'none' : 'transform 0.25s cubic-bezier(0.1, 0.8, 0.2, 1)',
                          width: `${totalW + 70}px`,
                          height: `${totalD + 70}px`,
                          ...cityscapeCSSVariables
                        }}
                        className="relative flex items-center justify-center"
                      >
                        {/* Digital Glowing Foundation Pedestal */}
                        <div
                          style={{
                            width: `${totalW + 70}px`,
                            height: `${totalD + 70}px`,
                            transform: 'translate3d(0, 0, -4px)',
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            marginLeft: `${-(totalW + 70) / 2}px`,
                            marginTop: `${-(totalD + 70) / 2}px`,
                            backgroundImage: `
                              linear-gradient(to right, rgba(255,255,255,0.015) 1px, transparent 1px),
                              linear-gradient(to bottom, rgba(255,255,255,0.015) 1px, transparent 1px)
                            `,
                            backgroundSize: '24px 24px',
                          }}
                          className="rounded-2xl border border-zinc-800/85 bg-zinc-950/90 shadow-[0_0_40px_rgba(0,0,0,0.9)] text-zinc-800"
                        />

                        {/* Glowing Grid Laser Borders */}
                        <div
                          style={{
                            width: `${totalW + 24}px`,
                            height: `${totalD + 24}px`,
                            transform: 'translate3d(0, 0, -2px)',
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            marginLeft: `${-(totalW + 24) / 2}px`,
                            marginTop: `${-(totalD + 24) / 2}px`,
                          }}
                          className="rounded-xl border border-zinc-800/50 shadow-[0_0_20px_rgba(255,255,255,0.01)]"
                        />

                        {/* -------------------- Loop Highway Grid Roads -------------------- */}
                        {/* Horizontal Road South (front) */}
                        <div
                          style={{
                            width: `${totalW + 68}px`,
                            height: '10px',
                            transform: `translate3d(0px, ${totalD / 2 + 18}px, 1px)`,
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            marginLeft: `${-(totalW + 68) / 2}px`,
                            marginTop: '-5px',
                          }}
                          className="bg-zinc-900 border-y border-zinc-800/40"
                        >
                          <div className="w-full h-[1px] border-t border-dashed border-zinc-700/60 mt-[4px]" />
                        </div>

                        {/* Horizontal Road North (back) */}
                        <div
                          style={{
                            width: `${totalW + 68}px`,
                            height: '10px',
                            transform: `translate3d(0px, ${-totalD / 2 - 18}px, 1px)`,
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            marginLeft: `${-(totalW + 68) / 2}px`,
                            marginTop: '-5px',
                          }}
                          className="bg-zinc-900 border-y border-zinc-800/40"
                        >
                          <div className="w-full h-[1px] border-t border-dashed border-zinc-700/60 mt-[4px]" />
                        </div>

                        {/* Vertical Road West (left) */}
                        <div
                          style={{
                            width: '10px',
                            height: `${totalD + 68}px`,
                            transform: `translate3d(${-totalW / 2 - 18}px, 0px, 1px)`,
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            marginLeft: '-5px',
                            marginTop: `${-(totalD + 68) / 2}px`,
                          }}
                          className="bg-zinc-900 border-x border-zinc-800/40"
                        >
                          <div className="w-[1px] h-full border-l border-dashed border-zinc-700/60 ml-[4px]" />
                        </div>

                        {/* Vertical Road East (right) */}
                        <div
                          style={{
                            width: '10px',
                            height: `${totalD + 68}px`,
                            transform: `translate3d(${totalW / 2 + 18}px, 0px, 1px)`,
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            marginLeft: '-5px',
                            marginTop: `${-(totalD + 68) / 2}px`,
                          }}
                          className="bg-zinc-900 border-x border-zinc-800/40"
                        >
                          <div className="w-[1px] h-full border-l border-dashed border-zinc-700/60 ml-[4px]" />
                        </div>

                        {/* -------------------- Dynamic Traffic (Tiny Cars) -------------------- */}
                        {/* South Lane Traffic (Going East) */}
                        {Array.from({ length: 3 }).map((_, carIdx) => (
                          <div
                            key={`car-south-${carIdx}`}
                            style={{
                              width: '0px',
                              height: '0px',
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              transformStyle: 'preserve-3d',
                              transform: `translate3d(0px, ${totalD / 2 + 18}px, 1px)`,
                            }}
                          >
                            <div
                              style={{
                                width: '7px',
                                height: '3px',
                                animation: 'driveEast 6s linear infinite',
                                animationDelay: `${carIdx * 2.0}s`,
                              }}
                              className={`rounded-[1px] shadow-sm ${
                                carIdx === 0 ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24,0_0_2px_#fff]' :
                                carIdx === 1 ? 'bg-sky-400 shadow-[0_0_8px_#38bdf8,0_0_2px_#fff]' :
                                'bg-rose-500 shadow-[0_0_8px_#f43f5e,0_0_2px_#fff]'
                              }`}
                            />
                          </div>
                        ))}

                        {/* North Lane Traffic (Going West) */}
                        {Array.from({ length: 3 }).map((_, carIdx) => (
                          <div
                            key={`car-north-${carIdx}`}
                            style={{
                              width: '0px',
                              height: '0px',
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              transformStyle: 'preserve-3d',
                              transform: `translate3d(0px, ${-totalD / 2 - 18}px, 1px)`,
                            }}
                          >
                            <div
                              style={{
                                width: '7px',
                                height: '3px',
                                animation: 'driveWest 6s linear infinite',
                                animationDelay: `${carIdx * 2.0}s`,
                              }}
                              className={`rounded-[1px] shadow-sm ${
                                carIdx === 0 ? 'bg-sky-450 shadow-[0_0_8px_#38bdf8,0_0_2px_#fff]' :
                                carIdx === 1 ? 'bg-emerald-450 shadow-[0_0_8px_#34d399,0_0_2px_#fff]' :
                                'bg-yellow-450 shadow-[0_0_8px_#fbbf24,0_0_2px_#fff]'
                              }`}
                            />
                          </div>
                        ))}

                        {/* West Lane Traffic (Going South) */}
                        {Array.from({ length: 2 }).map((_, carIdx) => (
                          <div
                            key={`car-west-${carIdx}`}
                            style={{
                              width: '0px',
                              height: '0px',
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              transformStyle: 'preserve-3d',
                              transform: `translate3d(${-totalW / 2 - 18}px, 0px, 1px)`,
                            }}
                          >
                            <div
                              style={{
                                width: '3px',
                                height: '7px',
                                animation: 'driveSouth 5s linear infinite',
                                animationDelay: `${carIdx * 2.5}s`,
                              }}
                              className={`rounded-[1px] shadow-sm ${
                                carIdx === 0 ? 'bg-pink-400 shadow-[0_0_8px_#f472b6,0_0_2px_#fff]' :
                                'bg-sky-300 shadow-[0_0_8px_#7dd3fc,0_0_2px_#fff]'
                              }`}
                            />
                          </div>
                        ))}

                        {/* East Lane Traffic (Going North) */}
                        {Array.from({ length: 2 }).map((_, carIdx) => (
                          <div
                            key={`car-east-${carIdx}`}
                            style={{
                              width: '0px',
                              height: '0px',
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              transformStyle: 'preserve-3d',
                              transform: `translate3d(${totalW / 2 + 18}px, 0px, 1px)`,
                            }}
                          >
                            <div
                              style={{
                                width: '3px',
                                height: '7px',
                                animation: 'driveNorth 5s linear infinite',
                                animationDelay: `${carIdx * 2.5}s`,
                              }}
                              className={`rounded-[1px] shadow-sm ${
                                carIdx === 0 ? 'bg-amber-300 shadow-[0_0_8px_#fde047,0_0_2px_#fff]' :
                                'bg-emerald-450 shadow-[0_0_8px_#34d399,0_0_2px_#fff]'
                              }`}
                            />
                          </div>
                        ))}


                        {/* Rendering Skyscrapers of ALL Loaded Users */}
                        {filteredUsers.map((user, index) => {
                          const originalIdx = users.findIndex(u => u.username === user.username);
                          const rank = originalIdx !== -1 ? originalIdx + 1 : index + 1;
                          
                          // Plot coordinates centered around origin (0, 0)
                          const { row, col } = getPlotPosition(index);
                          const x = col * (plotWidth + gap) - totalW / 2 + plotWidth / 2;
                          const y = row * (plotDepth + gap) - totalD / 2 + plotDepth / 2;

                          const theme = getBuildingTheme(rank);
                          const isHovered = hoveredUser?.username === user.username;
                          const isSelected = selectedUser?.username === user.username;
                          
                          // Dynamic highlighting during filter search matching
                          const matchesSearch = searchQuery.trim() !== '' && 
                            ((user.username || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                             (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()));
                          
                          const isDimmed = searchQuery.trim() !== '' && !matchesSearch;

                          // Skyscraper height mapped proportionally to solved count
                          const maxSolved = users[0]?.totalSolved || 10;
                          const H = Math.round(50 + (user.totalSolved / maxSolved) * 170); // heights between 50px and 220px
                          const W = plotWidth;
                          const D = plotDepth;

                          return (
                            <div
                              key={user.username}
                              style={{
                                transform: `translate3d(${x}px, ${y}px, 0px) ${isHovered || matchesSearch ? 'translateZ(14px)' : 'translateZ(0px)'}`,
                                transformStyle: 'preserve-3d',
                                width: `${W}px`,
                                height: `${D}px`,
                                position: 'absolute',
                                left: '50%',
                                top: '50%',
                                marginLeft: `${-W / 2}px`,
                                marginTop: `${-D / 2}px`,
                                filter: isDimmed ? 'grayscale(0.8) opacity(0.18)' : 'none',
                              }}
                              className="group/node transition-all duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] cursor-pointer"
                              onMouseEnter={() => setHoveredUser(user)}
                              onMouseLeave={() => setHoveredUser(null)}
                              onClick={() => setSelectedUser(user)}
                            >
                              {/* 3D Shadow Plate on the ground */}
                              <div
                                style={{
                                  transform: `translate3d(0, 0, -1px) scale(${isHovered || matchesSearch ? 1.25 : 0.95})`,
                                  width: `${W}px`,
                                  height: `${D}px`,
                                  position: 'absolute',
                                  left: '50%',
                                  top: '50%',
                                  marginLeft: `${-W / 2}px`,
                                  marginTop: `${-D / 2}px`,
                                  backgroundColor: 'rgba(0,0,0,0.8)',
                                  filter: isHovered || matchesSearch ? 'blur(10px)' : 'blur(4px)',
                                  borderRadius: '4px',
                                }}
                                className="transition-all duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] pointer-events-none"
                              />

                              {/* SKYSCRAPER 3D BODY */}
                              <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
                                
                                {/* 1. FRONT FACE (South-West) */}
                                <div
                                  style={{
                                    width: `${W}px`,
                                    height: `${H}px`,
                                    transform: `translate3d(0px, ${D / 2}px, ${H / 2}px) rotateX(-90deg)`,
                                    transformStyle: 'preserve-3d',
                                    marginLeft: `${-W / 2}px`,
                                    marginTop: `${-H / 2}px`,
                                  }}
                                  className={`absolute left-1/2 top-1/2 bg-gradient-to-t ${theme.gradient} border border-zinc-800/85 ${theme.border} text-white overflow-hidden transition-all duration-300`}
                                >
                                  {/* Window glow pattern */}
                                  <div className="w-full h-full p-1.5 flex flex-col justify-between">
                                    {Array.from({ length: Math.max(2, Math.floor(H / 22)) }).map((_, fIdx) => (
                                      <div key={fIdx} className="flex justify-around items-center h-2">
                                        {Array.from({ length: 3 }).map((_, wIdx) => {
                                          const lit = isWindowLit(user.username, fIdx, wIdx);
                                          const pulsing = isWindowPulsing(user.username, fIdx, wIdx);
                                          return (
                                            <div
                                              key={wIdx}
                                              className={`w-1.5 h-1.5 rounded-[1px] transition-all duration-500 ${
                                                lit 
                                                  ? theme.windowGlow 
                                                  : 'bg-zinc-950/90 border-t border-zinc-900/50'
                                              } ${pulsing && lit ? 'animate-pulse' : ''}`}
                                            />
                                          );
                                        })}
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* 2. RIGHT FACE (South-East - Rotated correctly vertical) */}
                                <div
                                  style={{
                                    width: `${D}px`,
                                    height: `${H}px`,
                                    transform: `translate3d(${W / 2}px, 0px, ${H / 2}px) rotateX(-90deg) rotateY(90deg)`,
                                    transformStyle: 'preserve-3d',
                                    marginLeft: `${-D / 2}px`,
                                    marginTop: `${-H / 2}px`,
                                  }}
                                  className={`absolute left-1/2 top-1/2 bg-gradient-to-t ${theme.gradient} border border-zinc-800/85 ${theme.border} brightness-[0.95] text-white overflow-hidden transition-all duration-300`}
                                >
                                  {/* Window glow pattern */}
                                  <div className="w-full h-full p-1.5 flex flex-col justify-between">
                                    {Array.from({ length: Math.max(2, Math.floor(H / 22)) }).map((_, fIdx) => (
                                      <div key={fIdx} className="flex justify-around items-center h-2">
                                        {Array.from({ length: 3 }).map((_, wIdx) => {
                                          const lit = isWindowLit(user.username, fIdx, wIdx + 5);
                                          const pulsing = isWindowPulsing(user.username, fIdx, wIdx + 5);
                                          return (
                                            <div
                                              key={wIdx}
                                              className={`w-1.5 h-1.5 rounded-[1px] transition-all duration-500 ${
                                                lit 
                                                  ? theme.windowGlow 
                                                  : 'bg-zinc-950/90 border-t border-zinc-900/50'
                                              } ${pulsing && lit ? 'animate-pulse' : ''}`}
                                            />
                                          );
                                        })}
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* 3. BACK FACE (North-East) */}
                                <div
                                  style={{
                                    width: `${W}px`,
                                    height: `${H}px`,
                                    transform: `translate3d(0px, ${-D / 2}px, ${H / 2}px) rotateX(90deg)`,
                                    transformStyle: 'preserve-3d',
                                    marginLeft: `${-W / 2}px`,
                                    marginTop: `${-H / 2}px`,
                                  }}
                                  className={`absolute left-1/2 top-1/2 bg-gradient-to-t ${theme.gradient} border border-zinc-900/60 brightness-[0.70] overflow-hidden`}
                                />

                                {/* 4. LEFT FACE (North-West - Rotated correctly vertical) */}
                                <div
                                  style={{
                                    width: `${D}px`,
                                    height: `${H}px`,
                                    transform: `translate3d(${-W / 2}px, 0px, ${H / 2}px) rotateX(-90deg) rotateY(-90deg)`,
                                    transformStyle: 'preserve-3d',
                                    marginLeft: `${-D / 2}px`,
                                    marginTop: `${-H / 2}px`,
                                  }}
                                  className={`absolute left-1/2 top-1/2 bg-gradient-to-t ${theme.gradient} border border-zinc-900/60 ${theme.border} brightness-[0.80] overflow-hidden`}
                                />

                                {/* 5. ROOF TOP FACE */}
                                <div
                                  style={{
                                    width: `${W}px`,
                                    height: `${D}px`,
                                    transform: `translate3d(0px, 0px, ${H}px)`,
                                    transformStyle: 'preserve-3d',
                                    marginLeft: `${-W / 2}px`,
                                    marginTop: `${-D / 2}px`,
                                  }}
                                  className={`absolute left-1/2 top-1/2 bg-zinc-900 border border-zinc-800 flex items-center justify-center p-1 text-white transition-all duration-300 ${theme.border}`}
                                >
                                  {/* Heli-pad decorative landing ring with rank */}
                                  <div className={`w-full h-full flex items-center justify-center rounded-sm border border-zinc-800/80 ${theme.roofColor} p-1`}>
                                    <div className={`w-6 h-6 rounded-full border border-dashed flex items-center justify-center text-[8px] font-mono font-black ${theme.textColor} border-zinc-700/60`}>
                                      {formatRank(rank)}
                                    </div>
                                  </div>
                                </div>

                              </div>

                              {/* FLOATING BILLBOARD HOLOGRAM (Faces the Camera Matrix) */}
                              <div
                                style={{
                                  transform: `translate3d(0px, 0px, ${H + 24}px) rotateZ(${-rotationZ}deg) rotateX(${-rotationX}deg)`,
                                  transformStyle: 'preserve-3d',
                                }}
                                className="absolute left-1/2 top-1/2 w-10 h-10 -ml-5 -mt-5 transition-transform duration-500 select-none z-30 pointer-events-none"
                              >
                                <div className="relative flex flex-col items-center">
                                  {/* Floating Trophy/Crowns above Top 3 per request */}
                                  {rank === 1 && (
                                    <div className="absolute -top-3.5 text-yellow-400 drop-shadow-[0_0_8px_rgba(234,179,8,0.95)] animate-bounce text-xs leading-none select-none">
                                      👑
                                    </div>
                                  )}
                                  {rank === 2 && (
                                    <div className="absolute -top-3.5 text-sky-300 drop-shadow-[0_0_8px_rgba(14,165,233,0.9)] animate-bounce text-xs leading-none select-none">
                                      🥈
                                    </div>
                                  )}
                                  {rank === 3 && (
                                    <div className="absolute -top-3.5 text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.9)] animate-bounce text-xs leading-none select-none">
                                      🥉
                                    </div>
                                  )}

                                  {/* Micro Circular Hologram Frame */}
                                  <div className={`w-7 h-7 rounded-full border-2 bg-zinc-950 flex items-center justify-center overflow-hidden shadow-[0_0_12px_rgba(0,0,0,0.8)] ${
                                    isHovered || matchesSearch ? `scale-115 border-white shadow-[0_0_15px_${theme.glow}]` : theme.hologramBorder
                                  } transition-all duration-300`}>
                                    {user.profilePic ? (
                                      <img 
                                        src={user.profilePic} 
                                        alt={user.name} 
                                        className="w-full h-full object-cover" 
                                      />
                                    ) : (
                                      <span className="font-mono text-[8px] font-black text-zinc-400">
                                        {getInitials(user.name, user.username)}
                                      </span>
                                    )}
                                  </div>

                                  {/* Compact Rank Tag */}
                                  <div className={`absolute -bottom-2.5 px-1 py-0.5 bg-zinc-950/95 border border-zinc-850 rounded text-[7px] font-mono font-black leading-none ${theme.textColor} shadow-md`}>
                                    #{rank}
                                  </div>
                                </div>
                              </div>

                            </div>
                          );
                        })}

                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* DIRECTORY VIEW (TABLE LIST) */}
              {viewMode === 'list' && (
                <div className="border border-zinc-900/80 bg-zinc-950/30 rounded-xl overflow-hidden backdrop-blur-md">
                  {/* Table Headers */}
                  <div className="flex items-center px-6 py-3.5 border-b border-zinc-900/80 text-[10px] font-mono tracking-widest uppercase text-zinc-500 font-bold">
                    <div className="w-12 text-center">Rank</div>
                    <div className="flex-1 pl-4">Developer Node</div>
                    <div className="w-24 text-right">Resolved</div>
                    <div className="w-28 text-right">Action</div>
                  </div>

                  {/* Table Rows */}
                  <div className="divide-y divide-zinc-900/40">
                    {filteredUsers.map((user, idx) => {
                      const originalIdx = users.findIndex(u => u.username === user.username);
                      const rank = originalIdx !== -1 ? originalIdx + 1 : idx + 1;
                      const isTopOne = rank === 1;
                      const isTopThree = rank <= 3;
                      const theme = getBuildingTheme(rank);
                      
                      return (
                        <div 
                          key={user.username}
                          className="group flex items-center px-6 py-4 hover:bg-zinc-900/15 transition-all duration-250"
                        >
                          {/* Rank */}
                          <div className="w-12 flex items-center justify-center">
                            <span className={`font-mono text-sm tracking-tight ${
                              isTopOne 
                                ? 'text-yellow-400 font-extrabold underline underline-offset-4 decoration-yellow-500/40' 
                                : isTopThree 
                                  ? `${theme.textColor} font-bold` 
                                  : 'text-zinc-500 font-medium'
                            }`}>
                              {formatRank(rank)}
                            </span>
                          </div>

                          {/* Profile details */}
                          <div className="flex-1 flex items-center gap-4 pl-4 min-w-0">
                            {user.profilePic ? (
                              <img 
                                src={user.profilePic} 
                                  alt={user.name} 
                                  className={`w-8 h-8 rounded-full object-cover border ${
                                    isTopThree ? theme.border : 'border-zinc-850'
                                  }`} 
                              />
                            ) : (
                              <div className={`w-8 h-8 rounded-full bg-zinc-950 border flex items-center justify-center font-mono text-xs font-bold ${
                                isTopThree ? `${theme.border} ${theme.textColor}` : 'border-zinc-850 text-zinc-400'
                              }`}>
                                {getInitials(user.name, user.username)}
                              </div>
                            )}
                            <div className="min-w-0 flex items-center gap-2">
                              <span className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors truncate">
                                {user.name || user.username}
                              </span>
                              
                              {/* Champion custom badge */}
                              {isTopOne && (
                                <span className="inline-flex items-center h-4.5 px-2 text-[9px] font-mono uppercase tracking-widest text-yellow-500/80 border border-yellow-500/20 rounded bg-yellow-500/5 max-w-max">
                                  Apex Developer
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Problems Resolved */}
                          <div className="w-24 text-right">
                            <span className="font-mono text-sm font-bold text-zinc-200 group-hover:text-zinc-100 transition-colors">
                              {user.totalSolved}
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono ml-1.5 uppercase tracking-wider">
                              Solved
                            </span>
                          </div>

                          {/* Navigation Profile Action */}
                          <div className="w-28 text-right">
                            <button
                              onClick={() => {
                                window.history.pushState({}, '', `/u/${user.username}`);
                                window.dispatchEvent(new Event('popstate'));
                              }}
                              className="px-3 py-1 bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 hover:border-zinc-750 rounded text-[10px] font-mono text-zinc-400 hover:text-white transition-all active:scale-95 cursor-pointer"
                            >
                              View profile
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Chronological Caching Update Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-900/60 pt-6 text-[10px] font-mono text-zinc-500">
            <div className="flex items-center gap-2">
              <Calendar size={12} className="text-zinc-600" />
              <span>LAST UPDATED:</span>
              <span className="text-zinc-400">{formatDate(lastUpdated)}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <TrendingUp size={12} className="text-zinc-600" />
              <span>NEXT UPDATE:</span>
              <span className="text-zinc-400">{formatDate(nextUpdate)}</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default LeaderboardPage;
