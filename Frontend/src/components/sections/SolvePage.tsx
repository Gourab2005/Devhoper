import React, { useState, useEffect } from 'react';
import { getQuestionByNo, isQuestionCached } from '../../services/questionService';
import type { Question } from '../../types/question';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Loader2, ArrowLeft, CheckCircle2, Sparkles, Trophy, Lightbulb, RotateCcw, Lock, LogIn } from 'lucide-react';
import { judgeSolution, type JudgeResponse } from '../../services/aiService';
import { getSubmission, saveSubmission, type StoredSubmission } from '../../services/submissionService';
import AiTeacherSide from '../ai-teacher/AiTeacherSide';
import { Brain } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import CodeEditor from '@uiw/react-textarea-code-editor';
import '@uiw/react-textarea-code-editor/dist.css';

interface SolvePageProps {
  questionNo: number;
  onBack: () => void;
}

const parseContent = (rawString: string) => {
  if (!rawString) return [];
  const regex = /\[\[(TEXT|IMG|CODE)(?:\|(.*?))?\]\]([\s\S]*?)::ENDBLOCK::/g;
  const blocks = [];
  let match;

  while ((match = regex.exec(rawString)) !== null) {
    const type = match[1].toLowerCase();
    const metaStr = match[2] || "";
    const content = match[3];

    const meta: any = {};
    if (metaStr) {
      metaStr.split('|').forEach(part => {
        const [key, value] = part.split(':');
        if (key) meta[key] = value;
      });
    }

    blocks.push({ type, content, ...meta });
  }

  // Fallback if no tags are found (simple string)
  if (blocks.length === 0 && rawString.trim()) {
    blocks.push({ type: 'text', content: rawString });
  }

  return blocks;
};

const SolvePage: React.FC<SolvePageProps> = ({ questionNo, onBack }) => {
  const { user } = useAuth();
  const isLoggedIn = !!user;
  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<JudgeResponse | null>(null);
  const [storedSubmission, setStoredSubmission] = useState<StoredSubmission | null>(null);
  const [isAiActive, setIsAiActive] = useState(false);
  const [language, setLanguage] = useState('javascript');

  useEffect(() => {
    const submission = getSubmission(questionNo);
    if (submission) {
      setStoredSubmission(submission);
    }
  }, [questionNo]);

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    setSubmitting(true);
    try {
      const res = await judgeSolution(questionNo, answer);
      setResult(res);
      saveSubmission(questionNo, res);
      setStoredSubmission({ questionNo, feedback: res, timestamp: Date.now() });
      if (res.score > 5) {
        localStorage.setItem('streak_dirty', 'true');
        window.dispatchEvent(new CustomEvent('streakUpdated'));
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error judging solution');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchQuestion = async () => {
      const cached = isQuestionCached(questionNo);
      if (!cached) setLoading(true);
      try {
        const data = await getQuestionByNo(questionNo);
        setQuestion(data);
      } catch (err) {
        setError('Failed to load question details.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestion();
  }, [questionNo]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-zinc-700 animate-spin" />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <p className="text-red-400 mb-4">{error || 'Question not found'}</p>
        <Button onClick={onBack} variant="outline" className="border-zinc-800">
          Go Back
        </Button>
      </div>
    );
  }

  const contentBlocks = parseContent(question.question);

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full min-h-0 bg-black overflow-hidden relative">
      {/* Left Side: Question Details */}
      <div className={`flex flex-col h-full min-h-0 border-r border-zinc-800 overflow-y-auto custom-scrollbar transition-all duration-500 ease-in-out ${
        isAiActive ? 'w-full md:w-[30%]' : 'w-full md:w-1/2'
      }`}>
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-sm group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Problems
            </button>

            {isLoggedIn ? (
              <button
                onClick={() => setIsAiActive(!isAiActive)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-lg ${
                  isAiActive 
                    ? 'bg-blue-600 text-white shadow-blue-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                }`}
              >
                <Brain size={14} className={isAiActive ? 'animate-pulse' : ''} />
                {isAiActive ? 'Close Teacher' : 'Ask AI Teacher'}
              </button>
            ) : (
              <div
                title="Login to access AI Teacher"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-zinc-800/50 text-zinc-600 cursor-not-allowed select-none border border-dashed border-zinc-700"
              >
                <Lock size={12} />
                AI Teacher
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-zinc-600 font-mono text-lg">#{question.question_no.toString().padStart(2, '0')}</span>
              <h1 className="text-2xl font-bold text-white capitalize">{question.title}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {question.DCP && (
                <Badge variant="outline" className="border-amber-500/20 bg-amber-500/5 text-amber-400 flex items-center gap-1.5 font-bold capitalize">
                  <Brain size={10} className="animate-pulse" />
                  Daily Challenge
                </Badge>
              )}
              <Badge variant="outline" className={`capitalize ${
                question.difficulty === 'easy' ? 'text-green-500 border-green-500/20 bg-green-500/5' :
                question.difficulty === 'medium' ? 'text-yellow-500 border-yellow-500/20 bg-yellow-500/5' :
                'text-red-500 border-red-500/20 bg-red-500/5'
              }`}>
                {question.difficulty}
              </Badge>
              {question.topics.map(topic => (
                <Badge key={topic} variant="outline" className="border-zinc-800 text-zinc-400 capitalize bg-zinc-900/50">
                  {topic}
                </Badge>
              ))}
              {storedSubmission && (
                <Badge variant="outline" className="border-emerald-500/30 text-emerald-500 bg-emerald-500/5 flex items-center gap-1">
                  <CheckCircle2 size={10} /> Attempted
                </Badge>
              )}
            </div>
            
            {storedSubmission && !result && (
              <div className="pt-2">
                <Button 
                  onClick={() => {
                    setResult(storedSubmission.feedback);
                  }}
                  variant="outline" 
                  size="sm" 
                  className="border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-400 text-xs h-8"
                >
                  <RotateCcw size={12} className="mr-1.5" />
                  View Solution
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-6 pt-6 border-t border-zinc-800/50">
            {contentBlocks.map((block, i) => {
              if (block.type === 'text') {
                return <p key={i} className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{block.content}</p>;
              }
              if (block.type === 'img') {
                return <img key={i} src={block.content} className="rounded-lg border border-zinc-800 max-w-full h-auto my-4" alt="" />;
              }
              if (block.type === 'code') {
                return (
                  <div key={i} className="my-6 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950/50">
                    {block.file && (
                      <div className="bg-zinc-900/80 px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                        {block.file}
                      </div>
                    )}
                    <pre className="p-5 overflow-x-auto">
                      <code className="text-[13px] font-mono leading-relaxed text-zinc-300">
                        {block.content}
                      </code>
                    </pre>
                  </div>
                );
              }
              return null;
            })}
          </div>

          {question.tags && question.tags.length > 0 && (
            <div className="pt-8 flex flex-wrap gap-2 opacity-60">
              {question.tags.map(tag => (
                <span key={tag} className="text-[10px] text-zinc-500 bg-zinc-800/20 px-2 py-1 rounded-full border border-zinc-800/50">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Side: Input Box / Feedback */}
      <div className={`relative flex flex-col h-full min-h-0 bg-zinc-950/30 overflow-y-auto custom-scrollbar transition-all duration-500 ease-in-out ${
        isAiActive ? 'w-full md:w-[40%]' : 'w-full md:w-1/2'
      }`}>

        {/* Auth Gate Overlay */}
        {!isLoggedIn && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center backdrop-blur-md bg-black/60">
            <div className="flex flex-col items-center text-center p-8 max-w-xs">
              <div className="w-16 h-16 mb-6 rounded-full bg-zinc-800/80 border border-zinc-700 flex items-center justify-center">
                <Lock className="w-7 h-7 text-zinc-400" />
              </div>
              <h3 className="text-white text-xl font-bold mb-2">Login Required</h3>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Sign in to submit your solution, get AI feedback, and track your progress.
              </p>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-all active:scale-95"
              >
                <LogIn size={16} />
                Sign In to Continue
              </button>
            </div>
          </div>
        )}
        {!result ? (
          <div className="flex-1 flex flex-col p-6 md:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Your Solution</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-zinc-900/80 border border-zinc-800 rounded px-2 py-0.5 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700 cursor-pointer capitalize font-semibold"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                  <option value="sql">SQL</option>
                </select>
              </div>
              <div className="flex gap-2">
                 <span className="w-2 h-2 rounded-full bg-red-500/50"></span>
                 <span className="w-2 h-2 rounded-full bg-yellow-500/50"></span>
                 <span className="w-2 h-2 rounded-full bg-green-500/50"></span>
              </div>
            </div>
            
            {(() => {
              const lineCount = Math.max(answer.split('\n').length, 1);
              return (
                <div className="flex-1 relative group min-h-[300px] h-[400px] bg-zinc-900/40 border border-zinc-800 rounded-xl overflow-auto shadow-2xl focus-within:border-zinc-600 transition-all flex">
                  {/* Line numbers gutter */}
                  <div className="sticky left-0 top-0 w-12 bg-zinc-950 border-r border-zinc-800/80 text-zinc-600 select-none font-mono text-xs py-6 text-right pr-3 flex flex-col z-10 shrink-0 self-stretch">
                    {Array.from({ length: lineCount }).map((_, i) => (
                      <div key={i} style={{ height: '24px', lineHeight: '24px' }}>
                        {i + 1}
                      </div>
                    ))}
                  </div>

                  {/* Code Editor */}
                  <div className="flex-1 min-w-0">
                    <CodeEditor
                      value={answer}
                      language={language}
                      placeholder="Write your answer or code here..."
                      onChange={(e) => setAnswer(e.target.value)}
                      padding={24}
                      data-color-mode="dark"
                      style={{
                        fontSize: 14,
                        lineHeight: '24px',
                        fontFamily: 'ui-monospace, SFMono-Regular, SF Mono, Consolas, Liberation Mono, Menlo, monospace',
                        backgroundColor: 'transparent',
                        whiteSpace: 'pre',
                        minHeight: '100%',
                      }}
                      className="w-full text-zinc-200 focus:outline-none"
                    />
                  </div>
                </div>
              );
            })()}

            <div className="pt-4 flex justify-end">
              <Button 
                onClick={handleSubmit}
                disabled={submitting || !answer.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 text-white border-none px-10 h-12 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Judging Solution...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Submit Solution
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col p-6 md:p-8 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                <CheckCircle2 size={14} />
                Evaluation Results
              </label>
              <Button 
                onClick={() => setResult(null)} 
                variant="ghost" 
                size="sm"
                className="text-zinc-500 hover:text-white h-8 text-[10px] font-bold uppercase tracking-widest"
              >
                <RotateCcw size={12} className="mr-1.5" />
                Retry
              </Button>
            </div>

            {/* Score Display */}
            <div className={`p-6 rounded-2xl border text-center space-y-3 relative overflow-hidden ${
              result.score >= 8 ? 'bg-emerald-500/5 border-emerald-500/20' :
              result.score >= 5 ? 'bg-yellow-500/5 border-yellow-500/20' :
              'bg-red-500/5 border-red-500/20'
            }`}>
              <div className="relative z-10">
                <div className="text-4xl font-black text-white flex items-baseline justify-center gap-1">
                  <span className={
                    result.score >= 8 ? 'text-emerald-500' :
                    result.score >= 5 ? 'text-yellow-500' :
                    'text-red-500'
                  }>{result.score}</span>
                  <span className="text-xs text-zinc-600">/ 10</span>
                </div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mt-1">Overall Quality Score</p>
              </div>
              {/* Background Glow */}
              <div className={`absolute inset-0 opacity-10 blur-2xl ${
                result.score >= 8 ? 'bg-emerald-500' :
                result.score >= 5 ? 'bg-yellow-500' :
                'bg-red-500'
              }`} />
            </div>

            {/* Betterments */}
            {result.betterments.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                  <Lightbulb size={14} className="text-yellow-500" />
                  Key Feedback
                </h3>
                <div className="space-y-3">
                  {result.betterments.map((tip, i) => (
                    <div key={i} className="flex gap-3 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/50 group hover:border-zinc-700 transition-colors">
                      <div className="mt-0.5 text-emerald-500 shrink-0">
                        <CheckCircle2 size={14} />
                      </div>
                      <p className="text-zinc-400 text-[13px] leading-relaxed">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gold Standard Solution */}
            <div className="space-y-4 pb-8">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Trophy size={14} className="text-yellow-500" />
                Stored Solution
              </h3>
              <div className="space-y-4">
                {parseContent(result.solution).map((block, i) => {
                  if (block.type === 'text') {
                    return <p key={i} className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{block.content}</p>;
                  }
                  if (block.type === 'img') {
                    return <img key={i} src={block.content} className="rounded-lg border border-zinc-800 max-w-full h-auto my-2" alt="Solution reference" />;
                  }
                  if (block.type === 'code') {
                    return (
                      <div key={i} className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl">
                        <div className="bg-zinc-900/80 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
                          <span className="text-[9px] font-mono text-zinc-500">{block.file || "Optimal Reference"}</span>
                          <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
                          </div>
                        </div>
                        <pre className="p-5 overflow-x-auto custom-scrollbar">
                          <code className="text-[12px] font-mono leading-relaxed text-emerald-400/80">
                            {block.content}
                          </code>
                        </pre>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            <div className="mt-auto pt-6 flex gap-3">
              <Button 
                onClick={() => setResult(null)}
                variant="outline"
                className="flex-1 border-zinc-800 text-zinc-400 hover:text-white h-12 rounded-xl font-bold transition-all"
              >
                Refine Solution
              </Button>
              <Button 
                onClick={onBack}
                className="flex-1 bg-white text-black hover:bg-zinc-200 h-12 rounded-xl font-bold transition-all"
              >
                Back to List
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Teacher Sidebar */}
      {isAiActive && (
        <div className="w-full md:w-[30%] h-full border-l border-zinc-800 flex flex-col min-w-0 bg-zinc-900 animate-in slide-in-from-right duration-500 ease-in-out">
          <AiTeacherSide questionContext={question} userAnswer={answer} />
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}} />
    </div>
  );
};

export default SolvePage;
