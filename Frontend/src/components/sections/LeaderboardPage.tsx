import { useState, useEffect } from 'react';
import { 
  Search, 
  RefreshCw, 
  Calendar, 
  Sparkles, 
  TrendingUp, 
  AlertCircle
} from 'lucide-react';
import { getLeaderboard, type LeaderboardUser } from '@/services/leaderboardService';

const LeaderboardPage = () => {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [nextUpdate, setNextUpdate] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const fetchLeaderboardData = async (showRefreshIndicator = false) => {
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

  // Filter top 20 users based on search
  const filteredUsers = users.filter(user => 
    (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (user.username || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative min-h-screen py-20 px-4 md:px-8 max-w-5xl mx-auto text-zinc-100 selection:bg-white selection:text-black">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-800/60 pb-10 mb-10">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-[0.2em] text-zinc-500 uppercase flex items-center gap-1.5">
            <Sparkles size={12} className="text-zinc-400" />
            Global Rankings
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
            Leaderboard
          </h1>
          <p className="text-zinc-500 text-sm md:text-base font-medium max-w-xl">
            Top performing developers ranked by total questions resolved. This list updates every 24 hours.
          </p>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-grow md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600" size={15} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-800/85 rounded-lg text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-800 transition-all text-xs font-mono"
            />
          </div>
          
          <button
            onClick={() => fetchLeaderboardData(true)}
            disabled={isRefreshing}
            className="flex items-center justify-center p-2.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800/85 rounded-lg text-zinc-400 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
            title="Refresh leaderboard"
          >
            <RefreshCw size={14} className={`${isRefreshing ? 'animate-spin text-white' : ''}`} />
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-8 border border-zinc-800 bg-zinc-950/40 rounded-xl text-center space-y-4 max-w-md mx-auto">
          <AlertCircle size={32} className="text-zinc-500 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-zinc-200">Sync Error</h3>
            <p className="text-zinc-500 text-xs font-mono">{error}</p>
          </div>
          <button 
            onClick={() => fetchLeaderboardData()} 
            className="px-5 py-2 bg-zinc-100 hover:bg-white text-black font-semibold rounded-lg transition-all active:scale-95 text-xs cursor-pointer"
          >
            Reconnect
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && !error && (
        <div className="border border-zinc-900 bg-zinc-950/20 rounded-xl divide-y divide-zinc-900/60 overflow-hidden">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 animate-pulse">
              <div className="w-8 h-4 bg-zinc-900 rounded" />
              <div className="w-8 h-8 rounded-full bg-zinc-900" />
              <div className="h-4 w-1/4 bg-zinc-900 rounded" />
              <div className="ml-auto h-4 w-12 bg-zinc-900 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      {!loading && !error && (
        <div className="space-y-8">
          
          {/* Empty State */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-20 border border-zinc-900 rounded-xl bg-zinc-950/20">
              <p className="text-zinc-500 font-mono text-xs uppercase tracking-wider">No Developers Found</p>
              <p className="text-zinc-600 text-xs mt-1">Adjust your filter query and try again.</p>
            </div>
          )}

          {/* Unified Row-wise Leaderboard list */}
          {filteredUsers.length > 0 && (
            <div className="border border-zinc-900/80 bg-zinc-950/30 rounded-xl overflow-hidden backdrop-blur-md">
              {/* Header Title labels */}
              <div className="flex items-center px-6 py-3.5 border-b border-zinc-900/80 text-[10px] font-mono tracking-widest uppercase text-zinc-500 font-bold">
                <div className="w-12 text-center">Rank</div>
                <div className="flex-1 pl-4">Developer</div>
                <div className="w-24 text-right">Resolved</div>
                <div className="w-28 text-right">Action</div>
              </div>

              {/* Row List */}
              <div className="divide-y divide-zinc-900/40">
                {filteredUsers.map((user, idx) => {
                  const rank = idx + 1;
                  const isTopOne = rank === 1;
                  const isTopThree = rank <= 3;
                  
                  return (
                    <div 
                      key={user.username}
                      className="group flex items-center px-6 py-4 hover:bg-zinc-900/20 transition-all duration-200"
                    >
                      {/* Rank Column */}
                      <div className="w-12 flex items-center justify-center">
                        <span className={`font-mono text-sm tracking-tight ${
                          isTopOne 
                            ? 'text-white font-extrabold underline underline-offset-4 decoration-zinc-500' 
                            : isTopThree 
                              ? 'text-zinc-300 font-bold' 
                              : 'text-zinc-500 font-medium'
                        }`}>
                          {formatRank(rank)}
                        </span>
                      </div>

                      {/* Developer Profile Column */}
                      <div className="flex-1 flex items-center gap-4 pl-4 min-w-0">
                        {user.profilePic ? (
                          <img 
                            src={user.profilePic} 
                            alt={user.name} 
                            className="w-8 h-8 rounded-full object-cover border border-zinc-800" 
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-xs font-bold text-zinc-400">
                            {getInitials(user.name, user.username)}
                          </div>
                        )}
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors truncate">
                            {user.name || user.username}
                          </span>
                          
                          {/* Champion Tag */}
                          {isTopOne && (
                            <span className="inline-flex items-center h-4.5 px-2 text-[9px] font-mono uppercase tracking-widest text-zinc-400 border border-zinc-800 rounded bg-zinc-950 max-w-max">
                              Leader of the day
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Problems Resolved Column */}
                      <div className="w-24 text-right">
                        <span className="font-mono text-sm font-bold text-zinc-200 group-hover:text-zinc-100 transition-colors">
                          {user.totalSolved}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono ml-1.5 uppercase tracking-wider">
                          Solved
                        </span>
                      </div>

                      {/* Action Column */}
                      <div className="w-28 text-right">
                        <button
                          onClick={() => {
                            window.history.pushState({}, '', `/u/${user.username}`);
                            window.dispatchEvent(new Event('popstate'));
                          }}
                          className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded text-[10px] font-mono text-zinc-400 hover:text-white transition-all active:scale-95 cursor-pointer"
                        >
                          View Profile
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Caching / Scheduled Update Meta Details */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-900 pt-6 text-[11px] font-mono text-zinc-500">
            <div className="flex items-center gap-2">
              <Calendar size={13} className="text-zinc-600" />
              <span>Last updated :</span>
              <span className="text-zinc-400">{formatDate(lastUpdated)}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <TrendingUp size={13} className="text-zinc-600" />
              <span>Next Revalidation:</span>
              <span className="text-zinc-400">{formatDate(nextUpdate)}</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default LeaderboardPage;
