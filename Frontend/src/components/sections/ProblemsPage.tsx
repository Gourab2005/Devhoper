import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getQuestionsByTopic, isTopicCached, getDailyQuestion } from '../../services/questionService';
import type { Question } from '../../types/question';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Loader2, Search, ChevronLeft, ChevronRight, ChevronDown, CheckCircle2, Brain } from 'lucide-react';
import { isQuestionAttempted } from '../../services/submissionService';
import StreakStats from './StreakStats';

const TOPICS = [
  { name: 'javascript', icon: 'fa-brands fa-js text-yellow-400' },
  // { name: 'basics', icon: 'fa-solid fa-cube text-blue-400' },
  // { name: 'react', icon: 'fa-brands fa-react text-sky-400' },
  // { name: 'node', icon: 'fa-brands fa-node-js text-lime-500' },
  { name: 'sql', icon: 'fa-solid fa-database text-cyan-400' },
];

interface ProblemsPageProps {
  onSolve: (questionNo: number) => void;
  initialTopic?: string;
  onTopicChange?: (topic: string) => void;
}

const ProblemsPage: React.FC<ProblemsPageProps> = ({ onSolve, initialTopic, onTopicChange }) => {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  const [selectedTopic, setSelectedTopic] = useState<string>(
    initialTopic && TOPICS.some(t => t.name === initialTopic.toLowerCase())
      ? initialTopic.toLowerCase()
      : 'sql'
  );
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;
  const [dailyQuestion, setDailyQuestion] = useState<Question | null>(null);

  useEffect(() => {
    if (initialTopic && TOPICS.some(t => t.name === initialTopic.toLowerCase())) {
      setSelectedTopic(initialTopic.toLowerCase());
    }
  }, [initialTopic]);

  useEffect(() => {
    fetchQuestions();
  }, [selectedTopic]);

  useEffect(() => {
    const fetchDaily = async () => {
      try {
        const dq = await getDailyQuestion();
        setDailyQuestion(dq);
      } catch (err) {
        console.error('Failed to fetch daily question:', err);
      }
    };
    fetchDaily();
  }, []);

  const fetchQuestions = async () => {
    const cached = isTopicCached(selectedTopic);
    if (!cached) setLoading(true);
    setError(null);
    try {
      const data = await getQuestionsByTopic(selectedTopic);
      setQuestions(data);
      setCurrentPage(1);
    } catch (err: any) {
      setError('Failed to fetch questions. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = useMemo(() => {
    return questions
      .filter(q => 
        q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.question_no.toString().includes(searchTerm)
      )
      .sort((a, b) => a.question_no - b.question_no);
  }, [questions, searchTerm]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'medium':
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'tough':
        return 'text-red-500 bg-red-500/10 border-red-500/20';
      default:
        return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentQuestions = filteredQuestions.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage);

  const currentTopicData = TOPICS.find(t => t.name === selectedTopic);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Problems</h1>
        <p className="text-gray-400">Challenge yourself and level up your skills.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <Input
            placeholder="Search questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-zinc-900/50 border-zinc-800 text-white focus:ring-1 focus:ring-zinc-700"
          />
        </div>

        <div className="flex items-center gap-3 bg-zinc-900/50 border border-zinc-800 rounded-md px-3 py-1 min-w-[240px]">
          <i className={`${currentTopicData?.icon} text-xl w-6 flex justify-center`}></i>
          <div className="relative flex-1">
            <select
              value={selectedTopic}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedTopic(val);
                if (onTopicChange) {
                  onTopicChange(val);
                }
              }}
              className="w-full appearance-none bg-transparent text-white py-1 pr-8 focus:outline-none cursor-pointer capitalize text-sm font-medium"
            >
              {TOPICS.map((topic) => (
                <option key={topic.name} value={topic.name} className="bg-zinc-900">
                  {topic.name}
                </option>
              ))}
            </select>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {dailyQuestion && (
        <div className="relative mb-8 rounded-xl overflow-hidden p-[1.5px] bg-gradient-to-r from-amber-500/80 via-yellow-500/80 to-amber-500/80 shadow-[0_0_25px_rgba(245,158,11,0.18)] hover:shadow-[0_0_35px_rgba(245,158,11,0.28)] transition-all duration-500 group/daily">
          {/* Glowing background animation */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/10 opacity-50 blur-xl group-hover/daily:opacity-80 transition-opacity" />
          
          <div className="relative bg-zinc-950 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-zinc-900/50">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.1)] group-hover/daily:scale-105 transition-transform duration-300 w-10 h-10 flex items-center justify-center">
                <Brain className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                    Daily Challenge
                  </span>
                  <span className="text-zinc-500 text-xs font-mono">
                    #{dailyQuestion.question_no.toString().padStart(2, '0')}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white tracking-tight capitalize flex items-center gap-2 group-hover/daily:text-amber-400 transition-colors">
                  {dailyQuestion.title}
                  {isQuestionAttempted(dailyQuestion.question_no) && (
                    <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" />
                  )}
                </h3>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="outline" className={`text-[10px] h-4.5 px-2 capitalize font-semibold border-amber-500/20 bg-amber-500/5 text-amber-400`}>
                    {dailyQuestion.difficulty}
                  </Badge>
                  {dailyQuestion.topics.map((t) => (
                    <span key={t} className="text-[9px] text-zinc-400 bg-zinc-900/60 px-2 py-0.5 rounded border border-zinc-800/80 capitalize font-medium">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="shrink-0 flex items-center justify-end">
              <Button
                onClick={() => onSolve(dailyQuestion.question_no)}
                className="w-full sm:w-auto h-9.5 px-6 rounded-lg text-xs font-bold transition-all duration-300 bg-amber-500 text-zinc-950 hover:bg-amber-600 shadow-md shadow-amber-500/10 hover:shadow-lg hover:shadow-amber-500/25 active:scale-95"
              >
                Solve Challenge
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
            {selectedTopic} Questions
          </span>
          <Badge variant="outline" className="bg-zinc-800/50 border-zinc-700 text-zinc-300">
            {filteredQuestions.length}
          </Badge>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-zinc-700 animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-8 text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={fetchQuestions} variant="outline" className="border-zinc-800 text-zinc-300">
            Retry
          </Button>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/20 rounded-xl border border-dashed border-zinc-800">
          <p className="text-zinc-500">No problems found.</p>
        </div>
      ) : (
        <div className="bg-zinc-900/30 rounded-lg border border-zinc-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/50">
                  <th className="py-3 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-16">#</th>
                  <th className="py-3 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Title</th>
                  <th className="py-3 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider hidden md:table-cell">Topics</th>
                  <th className="py-3 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Difficulty</th>
                  <th className="py-3 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {currentQuestions.map((q) => (
                  <tr key={q.id} className="hover:bg-zinc-800/30 transition-colors group">
                    <td className="py-3 px-4 text-sm font-mono text-zinc-600">
                      {q.question_no.toString().padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4 text-sm font-medium text-white group-hover:text-blue-400 transition-colors capitalize">
                      <div className="flex items-center gap-2">
                        {q.title}
                        {isQuestionAttempted(q.question_no) && (
                          <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0" />
                        )}
                        {q.DCP && (
                          <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-1.5 py-0.5 rounded-full border border-amber-500/20 inline-flex items-center gap-1 font-sans">
                            <Brain size={10} className="animate-pulse" />
                            Daily
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1.5">
                        {q.topics.map((t) => (
                          <span key={t} className="text-[10px] text-zinc-500 bg-zinc-800/30 px-1.5 py-0.5 rounded border border-zinc-800 capitalize">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className={`text-[11px] h-5 px-2 capitalize ${getDifficultyColor(q.difficulty)}`}>
                        {q.difficulty}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        disabled={!isLoggedIn}
                        onClick={() => onSolve(q.question_no)}
                        className={`h-8 rounded-md px-4 text-xs transition-all ${
                          !isLoggedIn 
                            ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed blur-[0.5px]' 
                            : 'bg-white text-black hover:bg-zinc-200 shadow-sm'
                        }`}
                      >
                        Solve
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/50 border-t border-zinc-800">
              <span className="text-xs text-zinc-500">
                Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredQuestions.length)} of {filteredQuestions.length}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-zinc-900 border-zinc-800"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-zinc-900 border-zinc-800"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
      </div>
    )}
  </div>

        <div className="lg:col-span-4 sticky top-24">
          <StreakStats onSolve={onSolve} />
        </div>
      </div>
    </div>
  );
};

export default ProblemsPage;
