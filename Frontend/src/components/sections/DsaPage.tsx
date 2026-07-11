import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  Sparkles, 
  Loader2,
  ListFilter,
  ExternalLink,
  Lock,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { useAuth } from '../../context/AuthContext';

interface DsaQuestion {
  id: number;
  topic: string;
  question: string;
  solution: string;
}

const DsaPage: React.FC = () => {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  const [questions, setQuestions] = useState<DsaQuestion[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 12;

  const [completedQuestions, setCompletedQuestions] = useState<number[]>([]);

  useEffect(() => {
    if (isLoggedIn && user) {
      const stored = localStorage.getItem(`dsa_completed_${user.id}`);
      if (stored) {
        try {
          setCompletedQuestions(JSON.parse(stored));
        } catch (e) {
          console.error('Error parsing completed DSA questions', e);
        }
      } else {
        setCompletedQuestions([]);
      }
    } else {
      setCompletedQuestions([]);
    }
  }, [user, isLoggedIn]);

  const toggleQuestionCompletion = (qId: number) => {
    if (!isLoggedIn) return;
    const isCompleted = completedQuestions.includes(qId);
    let updated: number[];
    if (isCompleted) {
      updated = completedQuestions.filter(id => id !== qId);
    } else {
      updated = [...completedQuestions, qId];
    }
    setCompletedQuestions(updated);
    if (user) {
      localStorage.setItem(`dsa_completed_${user.id}`, JSON.stringify(updated));
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchQuestions();
    } else {
      // Mock questions for the blurred background visual representation
      setQuestions([
        { id: 1, topic: 'Arrays', question: 'Two Sum', solution: '' },
        { id: 2, topic: 'Strings', question: 'Reverse String', solution: '' },
        { id: 3, topic: 'Linked List', question: 'Reverse Linked List', solution: '' },
        { id: 4, topic: 'Trees', question: 'Binary Tree Inorder Traversal', solution: '' },
        { id: 5, topic: 'Dynamic Programming', question: 'Climbing Stairs', solution: '' },
        { id: 6, topic: 'Arrays', question: 'Merge Sorted Array', solution: '' },
        { id: 7, topic: 'Strings', question: 'Valid Palindrome', solution: '' }
      ]);
      setLoading(false);
      setError(null);
    }
  }, [isLoggedIn]);

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const url = 'https://script.google.com/macros/s/AKfycbxD6AcK9tZxQzKByNRIu058pdZRukIFYLIjPx-bV-mC0MZv2QnjiRkLNt7vIf6KSXPjlw/exec';
      const response = await axios.get(url);
      const data = response.data;
      
      // Clean duplicate or empty elements if any, and sort by ID
      const cleanedData = data
        .filter((q: any) => q && q.question)
        .map((q: any) => ({
          id: Number(q.id || 0),
          topic: q.topic || 'General',
          question: q.question || '',
          solution: q.solution || ''
        }))
        .sort((a: DsaQuestion, b: DsaQuestion) => a.id - b.id);

      setQuestions(cleanedData);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError('Could not retrieve practice questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Get unique topics for filters
  const topics = useMemo(() => {
    const unique = new Set(questions.map(q => q.topic));
    return ['All', ...Array.from(unique)];
  }, [questions]);

  // perform search/filters
  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchesSearch = q.question.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            q.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            q.id.toString() === searchTerm;
      const matchesTopic = selectedTopic === 'All' || q.topic === selectedTopic;

      return matchesSearch && matchesTopic;
    });
  }, [questions, searchTerm, selectedTopic]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage);
  const currentQuestions = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredQuestions.slice(start, start + itemsPerPage);
  }, [filteredQuestions, currentPage, itemsPerPage]);

  // Adjust page number if filter changes results count
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedTopic]);

  const getStats = useMemo(() => {
    return { total: isLoggedIn ? questions.length : 100 }; // display a realistic count when locked
  }, [questions, isLoggedIn]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl relative">
      {/* Decorative Glow Elements */}
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 border-b border-white/5 pb-8 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="bg-blue-500/10 border-blue-500/20 text-blue-400 py-0.5 px-2.5 text-[11px] font-bold tracking-wider uppercase">
              <Sparkles size={12} className="mr-1 animate-pulse" />
              Service-Based Companies Special
            </Badge>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
            DSA <span className="text-gradient">Prep Hub</span>
          </h1>
          <p className="text-zinc-400 mt-2 max-w-2xl text-sm sm:text-base leading-relaxed">
            Practice handpicked Data Structures and Algorithms questions commonly asked in interviews at <strong className="text-zinc-200">TCS, Accenture, Wipro, Infosys, and Cognizant</strong>.
          </p>
          {isLoggedIn && !loading && !error && (
            <div className="mt-4 max-w-md">
              <div className="flex justify-between text-xs text-zinc-400 mb-1 font-semibold">
                <span>Overall Progress</span>
                <span>
                  {completedQuestions.length} / {getStats.total} ({getStats.total > 0 ? Math.round((completedQuestions.length / getStats.total) * 100) : 0}%)
                </span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${getStats.total > 0 ? Math.min((completedQuestions.length / getStats.total) * 100, 100) : 0}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards & Donut Chart */}
        {!loading && !error && (
          <div className="flex flex-wrap gap-4 shrink-0 items-center justify-start md:justify-end">
            <Card className="bg-white/[0.02] border-white/5 px-5 py-3.5 flex items-center gap-4 backdrop-blur-md min-w-[170px] h-[78px]">
              <div className="relative w-12 h-12 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" stroke="white" strokeOpacity="0.05" strokeWidth="10" fill="none" />
                  <circle
                    cx="50" cy="50" r="38" stroke="#10b981" strokeWidth="10" fill="none"
                    strokeDasharray={238.8}
                    strokeDashoffset={238.8 - (238.8 * Math.min((isLoggedIn ? completedQuestions.length : 0) / Math.max(1, getStats.total), 1))}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] font-black text-white">
                    {getStats.total > 0 ? Math.round(((isLoggedIn ? completedQuestions.length : 0) / getStats.total) * 100) : 0}%
                  </span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black text-white leading-none">
                  {getStats.total > 0 ? Math.round(((isLoggedIn ? completedQuestions.length : 0) / getStats.total) * 100) : 0}%
                </span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-1.5">Completed</span>
              </div>
            </Card>

            <Card className="bg-white/[0.02] border-white/5 px-6 py-4 flex flex-col justify-center items-center gap-1 backdrop-blur-md min-w-[100px] h-[78px]">
              <span className="text-2xl font-black text-emerald-400 leading-none">
                {isLoggedIn ? completedQuestions.length : 0}
              </span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider leading-none">Solved</span>
            </Card>

            <Card className="bg-white/[0.02] border-white/5 px-6 py-4 flex flex-col justify-center items-center gap-1 backdrop-blur-md min-w-[100px] h-[78px]">
              <span className="text-2xl font-black text-white leading-none">{getStats.total}</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider leading-none">Total</span>
            </Card>
          </div>
        )}
      </div>

      {/* Main Content Layout */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-zinc-400 text-sm animate-pulse">Fetching curated DSA repository...</p>
        </div>
      ) : error ? (
        <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-12 text-center max-w-xl mx-auto backdrop-blur-md">
          <p className="text-red-400 mb-6 font-medium">{error}</p>
          <Button onClick={fetchQuestions} variant="outline" className="border-white/10 text-white hover:bg-white/5 px-6">
            Try Reconnecting
          </Button>
        </div>
      ) : (
        <div className="space-y-6 relative z-10">
          
          {/* Controls Box: Search & Filters */}
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 sm:p-6 backdrop-blur-xl space-y-4 shadow-xl shadow-black/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              
              {/* Search Bar */}
              <div className="relative lg:col-span-8">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-500" />
                <Input
                  placeholder="Search by question title, topic, or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  disabled={!isLoggedIn}
                  className="pl-11 bg-white/[0.01] border-white/10 text-white placeholder-zinc-500 focus:border-white/20 focus:ring-1 focus:ring-white/10 rounded-xl h-11 transition-all text-sm disabled:opacity-50"
                />
              </div>

              {/* Topic Selector Dropdown */}
              <div className="lg:col-span-4 flex items-center gap-2.5 bg-white/[0.01] border border-white/10 rounded-xl px-3.5 h-11">
                <ListFilter className="w-4 h-4 text-zinc-500 shrink-0" />
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  disabled={!isLoggedIn}
                  className="w-full bg-transparent text-white focus:outline-none cursor-pointer text-sm font-medium pr-4 disabled:opacity-50"
                >
                  {topics.map(topic => (
                    <option key={topic} value={topic} className="bg-zinc-950 text-zinc-300">
                      {topic === 'All' ? 'All Topics' : topic}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Quick Topic Tags row */}
            <div className="flex flex-wrap gap-2 pt-2 items-center">
              <span className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mr-1">Quick Topics:</span>
              {topics.slice(0, 8).map(topic => (
                <button
                  key={topic}
                  onClick={() => setSelectedTopic(topic)}
                  disabled={!isLoggedIn}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                    selectedTopic === topic
                      ? 'bg-white text-black border-white'
                      : 'bg-white/[0.01] border-white/5 text-zinc-400 hover:text-white hover:bg-white/5 hover:border-white/10'
                  }`}
                >
                  {topic}
                </button>
              ))}
              {topics.length > 8 && <span className="text-zinc-600 text-xs font-semibold">+{topics.length - 8} more</span>}
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white/[0.01] border border-white/5 rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl relative min-h-[300px]">
            
            {/* Lock Overlay */}
            {!isLoggedIn && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/70 backdrop-blur-[10px] rounded-2xl p-8 text-center animate-fade-in border border-white/5">
                <div className="p-4 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-4 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                  <Lock size={32} className="animate-pulse" />
                </div>
                <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Unlock DSA Practice Repository</h3>
                <p className="text-zinc-400 text-sm max-w-sm mb-6 leading-relaxed">
                  Please sign in to view the complete handpicked question bank and access optimal solution links.
                </p>
                <Button
                  onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
                  className="bg-white text-black hover:bg-zinc-200 font-bold px-7 h-11 rounded-xl active:scale-95 transition-all shadow-lg hover:shadow-white/10 cursor-pointer text-sm"
                >
                  Sign In to Unlock
                </Button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="py-4.5 px-6 text-xs font-bold text-zinc-400 uppercase tracking-wider w-16 text-center">Status</th>
                    <th className="py-4.5 px-6 text-xs font-bold text-zinc-400 uppercase tracking-wider w-24">ID</th>
                    <th className="py-4.5 px-6 text-xs font-bold text-zinc-400 uppercase tracking-wider">Problem Name</th>
                    <th className="py-4.5 px-6 text-xs font-bold text-zinc-400 uppercase tracking-wider">Topic</th>
                    <th className="py-4.5 px-6 text-xs font-bold text-zinc-400 uppercase tracking-wider text-right w-44">Solution Link</th>
                  </tr>
                </thead>
                <tbody className={`divide-y divide-white/5 ${!isLoggedIn ? 'blur-[3px] select-none pointer-events-none' : ''}`}>
                  {currentQuestions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-16 text-center text-zinc-500 font-medium">
                        No questions match your current search/filters.
                      </td>
                    </tr>
                  ) : (
                    currentQuestions.map((q) => {
                      const isCompleted = completedQuestions.includes(q.id);
                      return (
                        <tr 
                          key={q.id} 
                          className={`hover:bg-white/[0.02] transition-all duration-150 group ${isCompleted ? 'bg-emerald-500/[0.01]' : ''}`}
                        >
                          {/* Status Column */}
                          <td className="py-4 px-6 text-center">
                            <button
                              onClick={() => toggleQuestionCompletion(q.id)}
                              className="text-zinc-500 hover:text-emerald-400 transition-colors focus:outline-none cursor-pointer inline-flex items-center justify-center align-middle"
                              title={isCompleted ? "Mark as Incomplete" : "Mark as Done"}
                            >
                              {isCompleted ? (
                                <CheckCircle2 size={18} className="text-emerald-400 fill-emerald-400/10" />
                              ) : (
                                <Circle size={18} className="text-zinc-600 hover:text-zinc-400" />
                              )}
                            </button>
                          </td>

                          {/* ID Column */}
                          <td className={`py-4 px-6 text-sm font-mono transition-colors ${
                            isCompleted ? 'text-zinc-600' : 'text-zinc-500 group-hover:text-zinc-300'
                          }`}>
                            #{q.id.toString().padStart(3, '0')}
                          </td>
                          
                          {/* Name Column */}
                          <td className={`py-4 px-6 text-sm font-bold transition-colors ${
                            isCompleted 
                              ? 'text-zinc-400 line-through decoration-zinc-600/80 font-normal' 
                              : 'text-white group-hover:text-blue-400'
                          }`}>
                            <span className="flex items-center gap-2">
                              {q.question}
                            </span>
                          </td>

                          {/* Topic Column */}
                          <td className="py-4 px-6 text-sm">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-white/5 text-zinc-300 border border-white/5">
                              <BookOpen size={10} className="text-blue-400" />
                              {q.topic}
                            </span>
                          </td>

                          {/* Solution Action Column */}
                          <td className="py-4 px-6 text-right">
                            {q.solution ? (
                              <a
                                href={q.solution}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-black transition-all active:scale-95 text-xs font-bold shadow-sm"
                              >
                                View Solution
                                <ExternalLink size={12} className="ml-1" />
                              </a>
                            ) : (
                              <span className="text-zinc-500 text-xs font-semibold italic bg-zinc-900/40 px-2.5 py-1 rounded border border-white/5">
                                Coming Soon
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && isLoggedIn && (
              <div className="flex items-center justify-between px-6 py-4 bg-white/[0.01] border-t border-white/5">
                <span className="text-xs text-zinc-500">
                  Showing <strong className="text-zinc-400">{(currentPage - 1) * itemsPerPage + 1}</strong> to{' '}
                  <strong className="text-zinc-400">
                    {Math.min(currentPage * itemsPerPage, filteredQuestions.length)}
                  </strong>{' '}
                  of <strong className="text-zinc-400">{filteredQuestions.length}</strong> questions
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8.5 w-8.5 rounded-lg border-white/5 hover:border-white/10 bg-white/[0.01] hover:bg-white/5 text-zinc-400 hover:text-white"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8.5 w-8.5 rounded-lg border-white/5 hover:border-white/10 bg-white/[0.01] hover:bg-white/5 text-zinc-400 hover:text-white"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DsaPage;
