import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  Play, 
  Send, 
  Volume2, 
  VolumeX, 
  Clock, 
  CheckCircle2, 
  Download, 
  RefreshCw, 
  Lock,
  MessageSquare,
  HelpCircle,
  LogIn
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import CodeEditor from '@uiw/react-textarea-code-editor';
import '@uiw/react-textarea-code-editor/dist.css';

import { 
  getApiKey, 
  setApiKey, 
  chatInHrRound, 
  chatInDsaRound, 
  generateDsaQuestion, 
  evaluateDsaSolution, 
  generateFinalReport, 
  type Message, 
  type DsaQuestion, 
  type EvaluationResult 
} from '../../services/aiInterviewService';

import EngineerAvatar from '../ai-teacher/EngineerAvatar';
import { useAuth } from '../../context/AuthContext';

// Dynamic, lightweight markdown parser to render lists, headers, bold, inline code, and tables cleanly
const renderMarkdown = (markdown: string) => {
  if (!markdown) return null;
  
  const lines = markdown.split('\n');
  const elements: React.ReactNode[] = [];
  
  let inList = false;
  let listItems: React.ReactNode[] = [];
  let inTable = false;
  let tableRows: string[][] = [];
  
  const flushList = (key: string) => {
    if (inList) {
      elements.push(<ul key={key} className="list-disc pl-5 my-3 space-y-1">{...listItems}</ul>);
      listItems = [];
      inList = false;
    }
  };
  
  const flushTable = (key: string) => {
    if (inTable) {
      if (tableRows.length > 0) {
        const headers = tableRows[0];
        const rows = tableRows.slice(1).filter(r => !r.every(c => c.trim().startsWith('-')));
        elements.push(
          <div key={key} className="overflow-x-auto my-4 border border-zinc-800 rounded-xl bg-zinc-950/40">
            <table className="min-w-full border-collapse text-xs font-sans text-zinc-300">
              <thead>
                <tr className="bg-zinc-900 border-b border-zinc-800">
                  {headers.map((h, i) => <th key={i} className="px-4 py-2 text-left font-bold text-white border-r border-zinc-800 last:border-r-0">{h.trim()}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri} className="border-b border-zinc-800/60 hover:bg-zinc-900/20 last:border-b-0">
                    {row.map((col, ci) => <td key={ci} className="px-4 py-2 border-r border-zinc-800 last:border-r-0">{col.trim()}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      tableRows = [];
      inTable = false;
    }
  };

  const parseInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} className="bg-zinc-900 text-yellow-400 px-1.5 py-0.5 rounded font-mono text-[11px] border border-zinc-800">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  lines.forEach((line, index) => {
    const key = `md-${index}`;
    
    // 1. Table check
    if (line.trim().startsWith('|')) {
      flushList(key);
      inTable = true;
      const cols = line.split('|').slice(1, -1);
      tableRows.push(cols);
      return;
    } else {
      flushTable(key);
    }
    
    // 2. Unordered List check
    if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
      inList = true;
      const itemContent = line.trim().substring(2);
      listItems.push(<li key={`li-${index}`} className="text-zinc-300">{parseInline(itemContent)}</li>);
      return;
    } else {
      flushList(key);
    }
    
    // 3. Headers check
    if (line.trim().startsWith('#')) {
      const headingLevel = line.trim().match(/^#+/)?.[0].length || 1;
      const headingContent = line.replace(/^#+\s*/, '');
      if (headingLevel === 1) {
        elements.push(<h1 key={key} className="text-lg font-black text-white mt-5 mb-2 border-b border-zinc-800/60 pb-1.5">{parseInline(headingContent)}</h1>);
      } else if (headingLevel === 2) {
        elements.push(<h2 key={key} className="text-md font-bold text-white mt-4 mb-2">{parseInline(headingContent)}</h2>);
      } else {
        elements.push(<h3 key={key} className="text-xs font-bold text-zinc-400 mt-4 mb-1 uppercase tracking-wider">{parseInline(headingContent)}</h3>);
      }
      return;
    }
    
    // 4. Blank line
    if (!line.trim()) {
      return;
    }
    
    // 5. Paragraph
    elements.push(<p key={key} className="my-2 leading-relaxed text-zinc-300">{parseInline(line)}</p>);
  });
  
  flushList('last-list');
  flushTable('last-table');
  
  return <div className="space-y-1 font-sans">{elements}</div>;
};

type InterviewState = 'SETUP' | 'HR_ROUND' | 'DSA_ROUND' | 'WRAP_UP' | 'POST_INTERVIEW_WAIT' | 'REPORT';

const InterviewPage: React.FC = () => {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  // Key state
  const [apiKey, setApiKeyState] = useState<string>(getApiKey() || '');
  const [showKeySetup, setShowKeySetup] = useState<boolean>(!getApiKey());

  // Interview state
  const [state, setState] = useState<InterviewState>('SETUP');
  
  // Setup data
  const [resumeText, setResumeText] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState<boolean>(false);
  const [language, setLanguage] = useState<string>('javascript');
  const [showInterviewFlow, setShowInterviewFlow] = useState<boolean>(false);

  // Conversational state
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [aiIsTyping, setAiIsTyping] = useState<boolean>(false);
  const [interviewerMessage, setInterviewerMessage] = useState<string>('Welcome! Please configure your Access Pass Key and upload your resume to begin.');

  // HR Question Counter
  const [aiQuestionCount, setAiQuestionCount] = useState<number>(1); // The initial welcome is the first question

  // Timing
  const [dsaTimer, setDsaTimer] = useState<number>(0); // countdown in seconds
  const [postInterviewWaitTimer, setPostInterviewWaitTimer] = useState<number>(60); // 60 seconds simulated wait

  // Two-phase Coding Round data
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<1 | 2>(1); // 1 for Easy, 2 for Medium
  const [dsaQuestion1, setDsaQuestion1] = useState<DsaQuestion | null>(null);
  const [dsaQuestion2, setDsaQuestion2] = useState<DsaQuestion | null>(null);
  const [userCode1, setUserCode1] = useState<string>('');
  const [userCode2, setUserCode2] = useState<string>('');
  const [dsaSubmitting, setDsaSubmitting] = useState<boolean>(false);
  const [dsaEvaluation1, setDsaEvaluation1] = useState<EvaluationResult | null>(null);
  const [dsaEvaluation2, setDsaEvaluation2] = useState<EvaluationResult | null>(null);

  // Editor Read Only & Button Visibility Control
  const [editorReadOnly, setEditorReadOnly] = useState<boolean>(false);
  const [isSubmitButtonVisible, setIsSubmitButtonVisible] = useState<boolean>(true);
  const [readyForNextQuestion, setReadyForNextQuestion] = useState<boolean>(false);

  // Report details
  const [finalReport, setFinalReport] = useState<string>('');
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);

  // Avatar speech animation
  const [isTalking, setIsTalking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  
  const mouthIntervalRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const intervalTimerRef = useRef<any>(null);
  const speechTimeoutRef = useRef<any>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, aiIsTyping]);

  // Clean conversational text for speech to avoid spelling code/symbols/formatting
  const cleanTextForSpeech = (text: string) => {
    return text
      .replace(/```[\s\S]*?```/g, 'Code block omitted.') // Strip full code blocks
      .replace(/`[^`]+`/g, '') // Strip inline code fragments
      // Strip common programming keywords to avoid reading syntax
      .replace(/\b(const|let|var|function|return|def|class|import|from|public|static|void|int|float|double|char|sizeof|include|stdio|iostream|html|css|javascript|python|java|cpp|sql)\b/gi, '')
      // Remove coding brackets and mathematical operators, but keep natural sentence punctuation (.,?!;:)
      .replace(/[{}()\[\]=+\-*/<>%&|^\\@~#_`]/g, ' ')
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .trim();
  };

  // Handle Speech Synthesis with 250ms Delay to avoid voice breaking on initialization
  const speakText = (text: string) => {
    if (isMuted) return;
    if (!('speechSynthesis' in window)) return;

    // Reset current speaking state
    window.speechSynthesis.cancel();
    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    if (mouthIntervalRef.current) {
      clearInterval(mouthIntervalRef.current);
      mouthIntervalRef.current = null;
    }
    setIsTalking(false);

    // Filter code blocks and technical characters out
    const cleanedText = cleanTextForSpeech(text);
    if (!cleanedText) return;

    // Execute with a delay to let browser engine reset cleanly
    speechTimeoutRef.current = setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(cleanedText);
      
      // Select appropriate UK English/Male voice
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.name === 'Google UK English Male') ||
                    voices.find(v => v.lang === 'en-GB' && v.name.includes('Male')) ||
                    voices.find(v => v.lang === 'en-GB') ||
                    voices[0];
      if (voice) utterance.voice = voice;
      
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        mouthIntervalRef.current = setInterval(() => {
          setIsTalking(prev => !prev);
        }, 220);
      };

      const stopMouth = () => {
        if (mouthIntervalRef.current) {
          clearInterval(mouthIntervalRef.current);
          mouthIntervalRef.current = null;
        }
        setIsTalking(false);
      };

      utterance.onend = stopMouth;
      utterance.onerror = stopMouth;

      window.speechSynthesis.speak(utterance);
    }, 250);
  };

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (mouthIntervalRef.current) clearInterval(mouthIntervalRef.current);
      if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);
    };
  }, []);

  // Save API Key (styled as Pass Key)
  const handleSaveApiKey = () => {
    if (apiKey.trim()) {
      setApiKey(apiKey.trim());
      setShowKeySetup(false);
      setInterviewerMessage('Interviewer activated successfully. Please upload your resume or paste it below to start.');
    }
  };

  // PDF Text parser using client-side dynamic load of PDF.js
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setLoadingFile(true);

    const fileReader = new FileReader();

    if (file.type === 'text/plain') {
      fileReader.onload = (event) => {
        setResumeText(event.target?.result as string || '');
        setLoadingFile(false);
      };
      fileReader.readAsText(file);
    } else if (file.type === 'application/pdf') {
      fileReader.onload = async (event) => {
        const typedarray = new Uint8Array(event.target?.result as ArrayBuffer);
        try {
          if (!(window as any).pdfjsLib) {
            await new Promise((resolveScript, rejectScript) => {
              const script = document.createElement('script');
              script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
              script.onload = resolveScript;
              script.onerror = rejectScript;
              document.head.appendChild(script);
            });
          }
          const pdfjsLib = (window as any).pdfjsLib;
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
          
          const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
          let text = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            text += pageText + '\n';
          }
          setResumeText(text);
        } catch (err) {
          console.error('PDF JS parsing failed, falling back to text read.', err);
          alert('Could not auto-parse PDF text. Please copy-paste your resume details in the text box below.');
        } finally {
          setLoadingFile(false);
        }
      };
      fileReader.readAsArrayBuffer(file);
    } else {
      alert('Unsupported file type. Please upload a PDF or TXT file, or copy-paste the content.');
      setLoadingFile(false);
    }
  };

  // Start the interview
  const handleStartInterview = async () => {
    if (!resumeText.trim()) {
      alert('Please provide your resume content before starting.');
      return;
    }

    setState('HR_ROUND');
    setAiQuestionCount(1);
    
    const initialGreeting = "Hello and welcome to your technical interview. I'm Kelvin, your interviewer today. I've reviewed your resume. To start, could you please introduce yourself and tell me about your background and recent projects?";
    
    setInterviewerMessage(initialGreeting);
    setChatHistory([
      { role: 'assistant', content: initialGreeting }
    ]);
    speakText(initialGreeting);
  };

  // Send message handler (for conversational interview chat)
  const handleSendMessage = async () => {
    if (!currentInput.trim()) return;

    const userMsg = currentInput.trim();
    setCurrentInput('');

    // Append user message
    const updatedHistory = [...chatHistory, { role: 'user', content: userMsg } as Message];
    setChatHistory(updatedHistory);
    setAiIsTyping(true);

    try {
      // 1. HR Round conversation handling
      if (state === 'HR_ROUND') {
        const isUserAskingQuestion = userMsg.includes('?') || 
                                    /\b(who|what|why|how|where|when|can you|are you|explain|tell me who)\b/i.test(userMsg);
        
        // Enforce 4-5 AI questions limit and transition when the user answers
        if (aiQuestionCount >= 4 && !isUserAskingQuestion) {
          // Respond to user's last answer first, then ask if they are ready for the coding round
          const customPrompt = `
          The user answered your last question: "${userMsg}".
          Respond to their answer in a short, natural, conversational way (1-2 sentences). 
          Then, conclude the background discussion and ask: "Are you ready to jump into the coding round?"
          Ensure your output does not mention Groq or LLM or API details. Make it feel like a real interviewer.
          `;
          const finalMessages: Message[] = [
            { role: 'system', content: customPrompt },
            ...updatedHistory.slice(-4)
          ];
          const groqResponse = await chatInHrRound(finalMessages, resumeText, userMsg);
          setInterviewerMessage(groqResponse);
          setChatHistory([...updatedHistory, { role: 'assistant', content: groqResponse }]);
          speakText(groqResponse);
          
          // Move state to coding ready-check transition phase
          setState('DSA_ROUND');
          setCurrentQuestionIndex(1);
          setReadyForNextQuestion(true);
        } else {
          // Regular HR round conversation
          const aiReply = await chatInHrRound(updatedHistory, resumeText, userMsg);
          setInterviewerMessage(aiReply);
          setChatHistory([...updatedHistory, { role: 'assistant', content: aiReply }]);
          speakText(aiReply);
          
          // Only increment question count if candidate is answering Kelvin's question
          if (!isUserAskingQuestion) {
            setAiQuestionCount(prev => prev + 1);
          }
        }
      } 
      // 2. DSA Round conversation handling
      else if (state === 'DSA_ROUND') {
        const activeQuestion = currentQuestionIndex === 1 ? dsaQuestion1 : dsaQuestion2;
        const activeCode = currentQuestionIndex === 1 ? userCode1 : userCode2;

        if (!activeQuestion) {
          // Ready-check confirmation for question loading
          const lowerMsg = userMsg.toLowerCase();
          if (lowerMsg.includes('yes') || lowerMsg.includes('ready') || lowerMsg.includes('sure') || lowerMsg.includes('start')) {
            const diffLabel = currentQuestionIndex === 1 ? 'easy' : 'medium';
            setInterviewerMessage(`Excellent. Loading your ${diffLabel} challenge...`);
            speakText(`Excellent. Loading your ${diffLabel} challenge...`);
            
            // Generate the DSA question via AI
            try {
              const question = await generateDsaQuestion(resumeText, language, diffLabel);
              if (currentQuestionIndex === 1) {
                setDsaQuestion1(question);
                setUserCode1(question.starterCode);
              } else {
                setDsaQuestion2(question);
                setUserCode2(question.starterCode);
              }
              setDsaTimer(question.recommendedTime * 60);
              setEditorReadOnly(false);
              setIsSubmitButtonVisible(true);
              setReadyForNextQuestion(false);

              const aiIntroQuestion = `I have loaded your ${diffLabel} coding problem: "${question.title}" on the right side of the screen. You have ${question.recommendedTime} minutes. Please review the description, confirm if it makes sense, and begin coding. Let me know if you need any clarification.`;
              
              setInterviewerMessage(aiIntroQuestion);
              setChatHistory([...updatedHistory, { role: 'assistant', content: aiIntroQuestion }]);
              speakText(aiIntroQuestion);

              // Start the countdown timer
              startDsaTimer();
            } catch (err: any) {
              console.error('Failed to generate question:', err);
              setInterviewerMessage('Apologies, there was a small issue preparing the coding challenge. Please try saying ready again.');
            }
          } else {
            const aiReply = "No rush. Tell me when you are ready to start coding.";
            setInterviewerMessage(aiReply);
            setChatHistory([...updatedHistory, { role: 'assistant', content: aiReply }]);
            speakText(aiReply);
          }
        } else {
          // Candidate is actively coding, AI can reply to doubts with hints ONLY (no code)
          const aiReply = await chatInDsaRound(updatedHistory, activeQuestion, activeCode, userMsg);
          setInterviewerMessage(aiReply);
          setChatHistory([...updatedHistory, { role: 'assistant', content: aiReply }]);
          speakText(aiReply);
        }
      } 
      // 3. Wrap up conversation handling (Doubt clearing stage)
      else if (state === 'WRAP_UP') {
        const lowerMsg = userMsg.toLowerCase();
        
        // Detect if user has no more doubts / questions
        if (
          lowerMsg.includes('no') || 
          lowerMsg.includes('nothing') || 
          lowerMsg.includes('none') || 
          lowerMsg.includes('nope') || 
          lowerMsg.includes('bye') || 
          lowerMsg.includes('thank')
        ) {
          const aiReply = "Alright. Thank you for your time. I will now compile your overall performance review and interview report. Please wait a moment.";
          setInterviewerMessage(aiReply);
          setChatHistory([...updatedHistory, { role: 'assistant', content: aiReply }]);
          speakText(aiReply);
          
          // Lock screen and start simulated compiler wait
          startPostInterviewWait();
        } else {
          // Answer user's doubt and prompt again
          const customPrompt = `
          The candidate asked: "${userMsg}".
          Respond to their query naturally as a technical interviewer wrapping up a session.
          Answer their question politely without any code formatting. Keep it within 2-3 sentences.
          Then, ask: "Do you have any other questions for me, or are we good to proceed to the report?"
          `;
          const finalMessages: Message[] = [
            { role: 'system', content: customPrompt },
            ...updatedHistory.slice(-4)
          ];
          const aiReply = await chatInHrRound(finalMessages, resumeText, userMsg);
          setInterviewerMessage(aiReply);
          setChatHistory([...updatedHistory, { role: 'assistant', content: aiReply }]);
          speakText(aiReply);
        }
      }
    } catch (error: any) {
      console.error(error);
      const errorMsg = error.message || 'An error occurred during communication.';
      setInterviewerMessage(errorMsg);
      setChatHistory([...updatedHistory, { role: 'assistant', content: `Error: ${errorMsg}` }]);
    } finally {
      setAiIsTyping(false);
    }
  };

  // Start the countdown timer for the coding question
  const startDsaTimer = () => {
    if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);
    intervalTimerRef.current = setInterval(() => {
      setDsaTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalTimerRef.current);
          handleDsaTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Handle timeout of coding round
  const handleDsaTimeout = () => {
    setEditorReadOnly(true);
    setIsSubmitButtonVisible(false);

    if (currentQuestionIndex === 1) {
      const nextStepMsg = "Time is up for this first question. I have lock-reviewed your editor. Let's move on to the second question. It is a medium difficulty coding challenge. Let me know when you are ready to begin.";
      setInterviewerMessage(nextStepMsg);
      setChatHistory(prev => [...prev, { role: 'assistant', content: nextStepMsg }]);
      speakText(nextStepMsg);
      
      setDsaEvaluation1({ correct: false, score: 0, feedback: 'Time expired before submission.' });
      setCurrentQuestionIndex(2);
      setReadyForNextQuestion(true);
    } else {
      const timeoutMsg = "Time is up for the second question. I have lock-reviewed your code. We have now finished the coding assessment. Do you have any final questions or doubts for me before we wrap up?";
      setInterviewerMessage(timeoutMsg);
      setChatHistory(prev => [...prev, { role: 'assistant', content: timeoutMsg }]);
      speakText(timeoutMsg);
      
      setDsaEvaluation2({ correct: false, score: 0, feedback: 'Time expired before submission.' });
      setState('WRAP_UP');
    }
  };

  // Submit coding solution
  const handleSubmitCode = async () => {
    const activeQuestion = currentQuestionIndex === 1 ? dsaQuestion1 : dsaQuestion2;
    const activeCode = currentQuestionIndex === 1 ? userCode1 : userCode2;
    
    if (!activeQuestion) return;
    if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);

    // Disable code editing immediately and hide the submit button
    setEditorReadOnly(true);
    setIsSubmitButtonVisible(false);
    setDsaSubmitting(true);
    
    setInterviewerMessage("Reviewing your solution code... Just a moment.");
    speakText("Reviewing your solution code... Just a moment.");

    try {
      const evaluation = await evaluateDsaSolution(activeQuestion, activeCode, language);

      if (currentQuestionIndex === 1) {
        setDsaEvaluation1(evaluation);
        const aiReply = `I have finished reviewing your solution. Score: ${evaluation.score}/10.\n\nFeedback: ${evaluation.feedback}\n\nLet's move on to the next question. It will be a medium difficulty coding challenge. Are you ready to begin?`;
        setInterviewerMessage(aiReply);
        setChatHistory(prev => [...prev, { role: 'assistant', content: aiReply }]);
        speakText(aiReply);
        
        setCurrentQuestionIndex(2);
        setReadyForNextQuestion(true);
      } else {
        setDsaEvaluation2(evaluation);
        const aiReply = `I have completed the review of your solution. Score: ${evaluation.score}/10.\n\nFeedback: ${evaluation.feedback}\n\nWe have completed the coding round. Do you have any final questions or doubts for me before I compile your report?`;
        setInterviewerMessage(aiReply);
        setChatHistory(prev => [...prev, { role: 'assistant', content: aiReply }]);
        speakText(aiReply);
        
        setState('WRAP_UP');
      }
    } catch (err: any) {
      console.error(err);
      if (currentQuestionIndex === 1) {
        const fallbackReply = "Your first solution has been recorded. Let's start the second coding question. Are you ready?";
        setInterviewerMessage(fallbackReply);
        setChatHistory(prev => [...prev, { role: 'assistant', content: fallbackReply }]);
        speakText(fallbackReply);
        setCurrentQuestionIndex(2);
        setReadyForNextQuestion(true);
      } else {
        const fallbackReply = "Your second solution has been recorded. The technical evaluation round is now complete. Do you have any final questions or doubts for me?";
        setInterviewerMessage(fallbackReply);
        setChatHistory(prev => [...prev, { role: 'assistant', content: fallbackReply }]);
        speakText(fallbackReply);
        setState('WRAP_UP');
      }
    } finally {
      setDsaSubmitting(false);
    }
  };

  // Start the 60 seconds post interview lock-waiting period
  const startPostInterviewWait = () => {
    setState('POST_INTERVIEW_WAIT');
    setPostInterviewWaitTimer(60);

    if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);
    intervalTimerRef.current = setInterval(() => {
      setPostInterviewWaitTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalTimerRef.current);
          handleGenerateReport();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Compile final report
  const handleGenerateReport = async () => {
    setState('REPORT');
    setGeneratingReport(true);
    try {
      const report = await generateFinalReport(
        resumeText,
        chatHistory,
        dsaQuestion1,
        userCode1,
        dsaEvaluation1,
        dsaQuestion2,
        userCode2,
        dsaEvaluation2
      );
      setFinalReport(report);
    } catch (err) {
      console.error(err);
      setFinalReport("Failed to compile final report. Please check your activation key limits.");
    } finally {
      setGeneratingReport(false);
    }
  };

  // Generate Branded PDF Report via native browser printing in a styled iframe/window
  const handleDownloadPdfReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups to print the PDF report.');
      return;
    }

    const htmlContent = `
      <html>
        <head>
          <title>Devhoper Interview Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Space+Grotesk:wght@400;600&display=swap');
            body {
              font-family: 'Outfit', sans-serif;
              color: #18181b;
              background-color: #ffffff;
              padding: 40px;
              line-height: 1.6;
            }
            .header {
              display: flex;
              align-items: center;
              justify-content: space-between;
              border-b: 2px solid #e4e4e7;
              padding-bottom: 20px;
              margin-bottom: 30px;
              border-bottom: 2px solid #f4f4f5;
            }
            .logo-section {
              display: flex;
              align-items: center;
              gap: 12px;
            }
            .logo {
              height: 36px;
              width: 36px;
            }
            .brand-name {
              font-size: 24px;
              font-weight: 800;
              color: #000000;
              letter-spacing: -0.5px;
            }
            .report-title {
              font-size: 14px;
              font-weight: 600;
              color: #71717a;
              text-transform: uppercase;
              letter-spacing: 1.5px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 15px;
              margin-bottom: 35px;
              background-color: #fafafa;
              padding: 20px;
              border-radius: 12px;
              border: 1px solid #f4f4f5;
            }
            .meta-item {
              font-size: 13px;
            }
            .meta-label {
              font-weight: 600;
              color: #71717a;
              text-transform: uppercase;
              font-size: 10px;
              letter-spacing: 0.8px;
            }
            .meta-value {
              font-weight: 500;
              color: #18181b;
              margin-top: 2px;
            }
            h1, h2, h3, h4 {
              font-family: 'Space Grotesk', sans-serif;
              color: #000000;
              margin-top: 30px;
              margin-bottom: 15px;
            }
            h1 {
              font-size: 26px;
              border-bottom: 1px solid #e4e4e7;
              padding-bottom: 8px;
            }
            h2 {
              font-size: 20px;
              color: #09090b;
            }
            p, li {
              font-size: 14px;
              color: #3f3f46;
            }
            ul {
              padding-left: 20px;
            }
            li {
              margin-bottom: 6px;
            }
            .footer {
              margin-top: 60px;
              border-top: 1px solid #e4e4e7;
              padding-top: 20px;
              text-align: center;
              font-size: 11px;
              color: #a1a1aa;
            }
            @media print {
              body {
                padding: 20px;
              }
              button {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo-section">
              <img src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" class="logo" />
              <span class="brand-name">Devhoper</span>
            </div>
            <div class="report-title">Technical Interview Evaluation</div>
          </div>

          <div class="meta-grid">
            <div class="meta-item">
              <div class="meta-label">Evaluation Date</div>
              <div class="meta-value">${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Language Assessment</div>
              <div class="meta-value" style="text-transform: capitalize;">${language}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Question 1 (Easy)</div>
              <div class="meta-value">${dsaQuestion1?.title || 'Attempted'} - Score: ${dsaEvaluation1?.score || 0}/10</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Question 2 (Medium)</div>
              <div class="meta-value">${dsaQuestion2?.title || 'Attempted'} - Score: ${dsaEvaluation2?.score || 0}/10</div>
            </div>
          </div>

          <div class="report-markdown">
            <!-- Format the markdown elements to standard printable tags -->
            ${finalReport
              .replace(/^#\s+(.*)$/gm, '<h1>$1</h1>')
              .replace(/^##\s+(.*)$/gm, '<h2>$1</h2>')
              .replace(/^###\s+(.*)$/gm, '<h3>$1</h3>')
              .replace(/^\*\s+(.*)$/gm, '<li>$1</li>')
              .replace(/<\/li>\n<li>/g, '</li><li>') // Group lists
              .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
              .replace(/\n\n/g, '<p></p>')
            }
          </div>

          <div class="footer">
            © ${new Date().getFullYear()} Devhoper Technical Assessment Board. All rights reserved. Generated via Automated Recruiter.
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      window.speechSynthesis.cancel();
      if (mouthIntervalRef.current) {
        clearInterval(mouthIntervalRef.current);
        mouthIntervalRef.current = null;
      }
      setIsTalking(false);
    } else {
      speakText(interviewerMessage);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const activeQuestion = currentQuestionIndex === 1 ? dsaQuestion1 : dsaQuestion2;
  const activeCode = currentQuestionIndex === 1 ? userCode1 : userCode2;
  const handleCodeChange = (codeVal: string) => {
    if (currentQuestionIndex === 1) {
      setUserCode1(codeVal);
    } else {
      setUserCode2(codeVal);
    }
  };

  return (
    <div className="flex-grow flex flex-col h-full bg-black relative text-zinc-300">
      
      {/* 1. Setup Phase */}
      {state === 'SETUP' && (
        <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto w-full relative">
          
          {/* Auth Lock Overlay */}
          {!isLoggedIn && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[6px] p-6 text-center">
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-8 max-w-md w-full flex flex-col items-center space-y-6 shadow-2xl relative">
                <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/5">
                  <Lock size={28} className="animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white tracking-tight">Unlock Technical Interview Room</h3>
                  <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
                    Please sign in to upload your resume profile, configure your target coding stack, and enter the technical interview panel.
                  </p>
                </div>
                <Button
                  onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal', { detail: 'signin' }))}
                  className="w-full bg-white hover:bg-zinc-200 text-black font-bold h-11 rounded-xl transition-all shadow-md active:scale-98 flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <LogIn size={14} />
                  Sign In to Continue
                </Button>
              </div>
            </div>
          )}

          <div className={`grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 max-w-6xl w-full items-stretch transition-all duration-300 ${!isLoggedIn ? 'blur-[3px] select-none pointer-events-none' : ''}`}>
            
            {/* Left Column: Instructions, Credentials & Setup */}
            <div className="md:col-span-5 flex flex-col justify-between space-y-6">
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Candidate Boarding
                </div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-400 tracking-tight leading-none">
                  Devhoper Technical Interview
                </h1>
                
                {/* How does this interview work button */}
                <div className="pt-2">
                  <button
                    onClick={() => setShowInterviewFlow(!showInterviewFlow)}
                    className="w-full text-left bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800 rounded-2xl p-4 transition-all duration-300 flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                        <HelpCircle size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">How does this interview work?</div>
                        <div className="text-[10px] text-zinc-500 font-medium">Click to view the assessment process</div>
                      </div>
                    </div>
                    <span className={`text-[10px] text-zinc-500 group-hover:text-zinc-300 transition-transform ${showInterviewFlow ? 'rotate-180' : ''}`}>
                      ▼
                    </span>
                  </button>
                </div>

                {/* Explanation Card in Human Terms */}
                {showInterviewFlow && (
                  <div className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-2xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                      This process runs exactly like a real-world technical interview:
                    </p>
                    <div className="space-y-3.5">
                      <div className="flex gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</div>
                        <div className="text-xs">
                          <span className="font-bold text-white block">Getting to Know You</span>
                          <span className="text-zinc-400 leading-relaxed">Our AI interviewer will ask you basic questions to learn about your background, experience, and projects.</span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</div>
                        <div className="text-xs">
                          <span className="font-bold text-white block">Coding Assessment</span>
                          <span className="text-zinc-400 leading-relaxed">Next, you'll enter the technical round consisting of two algorithm questions to evaluate your problem-solving skills.</span>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">3</div>
                        <div className="text-xs">
                          <span className="font-bold text-white block">Evaluation Report</span>
                          <span className="text-zinc-400 leading-relaxed">Once finished, you will receive a comprehensive report summarizing your performance.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Activation Gate & Action Buttons */}
              <div className="space-y-5">
                {/* Activation Gate */}
                {showKeySetup ? (
                  <div className="space-y-3 bg-zinc-900/40 border border-zinc-800 p-5 rounded-2xl">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <Lock className="text-blue-500 w-4 h-4" />
                      Secure Key Credentials
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-normal">
                      Configure your Access Pass Token to connect securely with the interviewer node.
                    </p>
                    <div className="flex gap-2">
                      <Input
                        type="password"
                        placeholder="Enter credentials key..."
                        value={apiKey}
                        onChange={(e) => setApiKeyState(e.target.value)}
                        className="bg-black border-zinc-800 text-white rounded-xl h-10 text-xs flex-1"
                      />
                      <Button 
                        onClick={handleSaveApiKey} 
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-10 px-4 text-xs active:scale-95 transition-all cursor-pointer"
                      >
                        Verify
                      </Button>
                    </div>
                    <p className="text-[9px] text-zinc-500">
                      Your key is processed locally and never leaves your browser.
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                        <CheckCircle2 size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Credentials Verified</div>
                        <div className="text-[9px] text-zinc-400">Interviewer node online & authenticated.</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setShowKeySetup(true)}
                      className="text-xs font-semibold text-zinc-400 hover:text-white underline cursor-pointer"
                    >
                      Update
                    </button>
                  </div>
                )}

                {/* Language Select & Action Trigger */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 bg-zinc-900/20 border border-zinc-800/40 p-3 rounded-2xl">
                    <div className="text-xs">
                      <div className="font-semibold text-zinc-300">Language for DSA</div>
                    </div>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-black border border-zinc-800 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-zinc-700 cursor-pointer w-32 text-center"
                    >
                      <option value="javascript">JavaScript</option>
                      <option value="python">Python</option>
                      <option value="cpp">C++</option>
                      <option value="java">Java</option>
                      <option value="sql">SQL</option>
                    </select>
                  </div>

                  <Button
                    onClick={handleStartInterview}
                    disabled={showKeySetup || !resumeText.trim() || loadingFile}
                    className="w-full bg-white hover:bg-zinc-200 text-black font-bold h-12 rounded-xl transition-all shadow-md active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <Play size={14} fill="black" />
                    Enter Technical Interview Room
                  </Button>
                </div>

              </div>

            </div>

            {/* Right Column: Scrollable Candidate Form */}
            <div className="md:col-span-7 bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 md:p-8 flex flex-col space-y-6 shadow-2xl backdrop-blur-xl max-h-[600px] overflow-y-auto custom-scrollbar">
              <div className="space-y-1">
                <h3 className="text-md font-bold text-white">Candidate Profile & Resume</h3>
                <p className="text-xs text-zinc-400">
                  Provide your work history, skills, and background details to tailor the technical and behavioral assessment.
                </p>
              </div>

              {/* Resume Upload Box */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-300 flex items-center gap-2">
                  <FileText className="text-blue-500 w-3.5 h-3.5" />
                  Attach Resume (PDF / TXT)
                </label>

                <div className="border-2 border-dashed border-zinc-800 hover:border-zinc-700 rounded-2xl p-6 text-center cursor-pointer transition-all bg-black/20 relative group">
                  <input
                    type="file"
                    accept=".pdf,.txt"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors">
                      <Upload size={18} />
                    </div>
                    {fileName ? (
                      <div>
                        <div className="text-xs text-white font-bold">{fileName}</div>
                        <div className="text-[10px] text-emerald-400 mt-1">Upload Successful!</div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs text-zinc-300 font-semibold">
                          Drag & drop or browse local files
                        </p>
                        <p className="text-[10px] text-zinc-500 mt-1">Supports PDF, TXT up to 5MB</p>
                      </div>
                    )}
                  </div>
                </div>

                {loadingFile && (
                  <div className="flex items-center justify-center gap-2 text-[10px] text-zinc-500 animate-pulse">
                    <RefreshCw className="animate-spin w-4 h-4" />
                    Extracting credentials & profile details...
                  </div>
                )}
              </div>

              {/* Resume Text Area Form (Editable & fallback) */}
              <div className="space-y-2 flex-grow flex flex-col">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    Profile Summary & Raw Resume Details
                  </label>
                  {resumeText && (
                    <span className="text-[9px] text-zinc-500">
                      Total Characters: {resumeText.length}
                    </span>
                  )}
                </div>
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste details of your projects, experience, technical stack, or cover letter here..."
                  className="w-full flex-grow bg-black/40 border border-zinc-800 rounded-xl p-4 text-xs font-mono text-zinc-300 focus:outline-none focus:border-zinc-700 min-h-[180px] custom-scrollbar resize-none"
                />
              </div>

            </div>

          </div>
        </div>
      )}

      {/* 2. Active Interview Phase (Split screen) */}
      {(state === 'HR_ROUND' || state === 'DSA_ROUND' || state === 'WRAP_UP') && (
        <div className="flex-1 flex flex-col md:flex-row h-full min-h-0 bg-black overflow-hidden">
          
          {/* Left panel: Interviewer Face and Chat */}
          <div className="w-full md:w-1/2 flex flex-col h-full border-r border-zinc-800/80">
            
            {/* Live Video Avatar View */}
            <div className="p-4 flex flex-col items-center justify-center border-b border-zinc-800/50 bg-zinc-950/40 relative overflow-hidden h-[240px] md:h-[280px]">
              
              {/* Live Indicators */}
              <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                <div className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse" />
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-black/60 px-2.5 py-1 rounded-full border border-white/5">
                  LIVE INTERVIEW
                </span>
              </div>

              {state === 'HR_ROUND' && (
                <div className="absolute top-4 right-4 z-10 flex gap-2">
                  <span className="text-[10px] font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-lg">
                    Q: {aiQuestionCount}/5
                  </span>
                </div>
              )}

              {/* Avatar rendering */}
              <div className="scale-90 md:scale-100 z-10 transition-transform duration-500">
                <EngineerAvatar isTalking={isTalking} />
              </div>

              {/* Speech Controls */}
              <div className="absolute bottom-4 right-4 z-20 flex gap-2">
                <button
                  onClick={handleToggleMute}
                  className={`p-2.5 rounded-xl transition-all border flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider ${isMuted
                    ? 'bg-zinc-800 text-zinc-400 border-zinc-700'
                    : 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border-blue-500/20'
                    }`}
                >
                  {isMuted ? (
                    <><VolumeX size={12} /> Muted</>
                  ) : (
                    <><Volume2 size={12} /> Speaking</>
                  )}
                </button>
              </div>

              {/* Vignette styling overlay */}
              <div className="absolute inset-0 shadow-[inner_0_0_80px_rgba(0,0,0,0.6)] pointer-events-none" />
            </div>

            {/* Chat History Panel */}
            <div className="flex-1 flex flex-col min-h-0 bg-zinc-950/20">
              
              {/* Message scroll wrapper */}
              <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar">
                {chatHistory.map((msg, index) => (
                  <div 
                    key={index} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                  >
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs md:text-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none font-medium' 
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-bl-none'
                    }`}>
                      <div className="font-bold text-[9px] uppercase tracking-wider text-zinc-500 mb-1">
                        {msg.role === 'user' ? 'Candidate' : 'Interviewer'}
                      </div>
                      <div className="whitespace-pre-wrap font-sans">{msg.content}</div>
                    </div>
                  </div>
                ))}
                
                {aiIsTyping && (
                  <div className="flex justify-start">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-bl-none px-4 py-3 max-w-[85%]">
                      <div className="font-bold text-[9px] uppercase tracking-wider text-zinc-500 mb-1">Interviewer is replying</div>
                      <div className="flex items-center gap-1.5 py-1">
                        <span className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input form */}
              <div className="p-4 border-t border-zinc-800/60 bg-zinc-950/40 flex items-center gap-2">
                <input
                  type="text"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={
                    state === 'WRAP_UP'
                      ? "Ask any question, or say 'no' to finish..."
                      : "Type your response..."
                  }
                  disabled={aiIsTyping}
                  className="flex-1 bg-black border border-zinc-800/80 rounded-xl px-4 py-3 text-xs md:text-sm focus:outline-none focus:border-zinc-700 text-white"
                />
                
                <Button
                  onClick={handleSendMessage}
                  disabled={!currentInput.trim() || aiIsTyping}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 w-11 flex items-center justify-center p-0 cursor-pointer active:scale-95"
                >
                  <Send size={15} />
                </Button>
                
                {state === 'WRAP_UP' && (
                  <Button
                    onClick={startPostInterviewWait}
                    className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white rounded-xl h-11 px-4 text-xs font-bold uppercase tracking-wider active:scale-95 cursor-pointer"
                  >
                    Compile Report
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Right panel: Code Board */}
          <div className="w-full md:w-1/2 flex flex-col h-full bg-zinc-950 relative overflow-hidden">
            
            {/* Lock Overlay during HR round */}
            {state === 'HR_ROUND' && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center backdrop-blur-md bg-black/70 p-8 text-center space-y-6 animate-in fade-in duration-300">
                <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 shadow-2xl">
                  <Lock size={24} />
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-lg font-bold text-white">Coding Board Locked</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    The background discussion is active. Maintain the conversational screening on the left to unlock the coding board.
                  </p>
                </div>
              </div>
            )}

            {/* Coding Board Layout (DSA Round) */}
            <div className="flex-grow flex flex-col h-full min-h-0 overflow-y-auto custom-scrollbar">
              
              {/* Question Header & Description */}
              {activeQuestion ? (
                <div className="p-4 md:p-6 border-b border-zinc-800/60 bg-black space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        DSA Round {currentQuestionIndex} / 2
                      </span>
                      <h2 className="text-lg font-bold text-white">{activeQuestion.title}</h2>
                    </div>

                    {/* Timer */}
                    {!editorReadOnly && (
                      <div className="flex items-center gap-2 text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 font-mono text-xs font-bold">
                        <Clock size={14} className="animate-pulse" />
                        {formatTimer(dsaTimer)}
                      </div>
                    )}
                  </div>

                  <div className="text-xs bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl prose prose-invert max-w-none font-sans text-zinc-300 leading-relaxed max-h-48 overflow-y-auto custom-scrollbar">
                    {renderMarkdown(activeQuestion.description)}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 text-zinc-500">
                  {readyForNextQuestion ? (
                    <div className="space-y-4 animate-in zoom-in duration-300">
                      <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto animate-pulse">
                        <HelpCircle size={28} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                          Ready for Challenge {currentQuestionIndex}
                        </h4>
                        <p className="text-xs text-zinc-500 max-w-xs mt-1 leading-relaxed">
                          Kelvin is waiting for your confirmation. Please message the interviewer "ready" or "start" on the left panel to load the problem.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <MessageSquare size={32} />
                      <div>
                        <h4 className="text-sm font-bold text-zinc-400">Waiting for Question Activation</h4>
                        <p className="text-xs text-zinc-600 max-w-xs mt-1">
                          Conclude the discussion stages to unlock coding challenges.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Code Editor Container */}
              {activeQuestion && (
                <div className="flex-grow flex flex-col p-4 md:p-6 space-y-4 min-h-[400px]">
                  
                  {/* Language & Header controls */}
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-zinc-500 uppercase tracking-wider">Editor ({language})</span>
                    <div className="flex gap-1.5">
                      {editorReadOnly && (
                        <span className="text-[10px] text-zinc-500 bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded uppercase font-bold">
                          Read-Only Mode
                        </span>
                      )}
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/30"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/30"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/30"></span>
                    </div>
                  </div>

                  {/* Code Editor */}
                  <div className="flex-grow rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 font-mono text-sm min-h-0 relative max-h-[300px] md:max-h-[350px]">
                    <div className="absolute inset-0 overflow-y-auto custom-scrollbar">
                      <CodeEditor
                        value={activeCode}
                        language={language === 'cpp' ? 'cpp' : language === 'java' ? 'java' : language === 'python' ? 'python' : 'javascript'}
                        placeholder="// Write your code from scratch here..."
                        onChange={(evn) => handleCodeChange(evn.target.value)}
                        padding={15}
                        disabled={editorReadOnly}
                        style={{
                          fontSize: 13,
                          backgroundColor: "#09090b",
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                          minHeight: '100%',
                          width: '100%'
                        }}
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  {isSubmitButtonVisible && (
                    <div className="pt-2">
                      <Button
                        onClick={handleSubmitCode}
                        disabled={dsaSubmitting || !activeCode.trim() || editorReadOnly}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 rounded-xl flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {dsaSubmitting ? (
                          <>
                            <RefreshCw className="animate-spin w-4 h-4" />
                            Kelvin is reviewing your solution...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={16} />
                            Submit Solution Code
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  {/* Status Banner when read-only */}
                  {editorReadOnly && !dsaSubmitting && (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-3 animate-in fade-in duration-300">
                      <CheckCircle2 className="text-emerald-500 w-5 h-5 flex-shrink-0" />
                      <div className="text-xs">
                        <div className="font-bold text-white">Solution Locked & Submitted</div>
                        <div className="text-zinc-500 mt-0.5">Please review the interviewer's feedback on the left panel.</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Post-Interview Report Waiting Screen (Screen Lock) */}
      {state === 'POST_INTERVIEW_WAIT' && (
        <div className="flex-grow flex flex-col items-center justify-center p-8 bg-zinc-950 text-center animate-in fade-in duration-500">
          <div className="w-24 h-24 bg-blue-500/10 border border-blue-500/20 rounded-3xl flex items-center justify-center text-blue-400 mb-6 shadow-2xl relative">
            <RefreshCw size={36} className="animate-spin" />
            <span className="absolute text-[10px] font-black">{postInterviewWaitTimer}s</span>
          </div>

          <div className="space-y-3 max-w-md">
            <h2 className="text-2xl font-black text-white">Compiling Performance Report</h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Please wait while the board reviews your conversation transcripts, code quality, logical structure, and overall presentation.
            </p>
          </div>

          <div className="mt-8">
            <button 
              onClick={handleGenerateReport}
              className="text-xs font-bold text-zinc-500 hover:text-white underline cursor-pointer"
            >
              Skip Wait & Compile Immediately
            </button>
          </div>
        </div>
      )}

      {/* 4. Final Performance Report Phase */}
      {state === 'REPORT' && (
        <div className="flex-1 flex flex-col p-6 md:p-12 overflow-y-auto max-w-4xl mx-auto w-full space-y-8 custom-scrollbar">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20">
              Evaluation Completed
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              Interview Performance Report
            </h1>
            <p className="text-zinc-400 text-sm font-medium">
              Devhoper Technical Assessment Board Review
            </p>
          </div>

          {generatingReport ? (
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-12 flex flex-col items-center justify-center space-y-4 text-center shadow-2xl backdrop-blur-xl">
              <RefreshCw size={32} className="animate-spin text-blue-500" />
              <p className="text-sm font-semibold text-zinc-400">Structuring evaluation report data...</p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Actions */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-zinc-900/40 p-4 border border-zinc-800 rounded-2xl">
                <span className="text-xs text-zinc-400 font-medium">Export a branded PDF containing your evaluation.</span>
                
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button
                    onClick={handleDownloadPdfReport}
                    className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Download size={15} />
                    Download PDF Report
                  </Button>
                  <Button
                    onClick={() => {
                      setState('SETUP');
                      setChatHistory([]);
                      setDsaQuestion1(null);
                      setDsaQuestion2(null);
                      setDsaEvaluation1(null);
                      setDsaEvaluation2(null);
                      setUserCode1('');
                      setUserCode2('');
                      setFinalReport('');
                      setCurrentQuestionIndex(1);
                      setAiQuestionCount(1);
                    }}
                    variant="outline"
                    className="flex-1 sm:flex-none border-zinc-800 text-zinc-300 hover:text-white h-11 px-5 rounded-xl cursor-pointer active:scale-95"
                  >
                    Try Again
                  </Button>
                </div>
              </div>

              {/* Report display card */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden text-zinc-300 prose prose-invert max-w-none font-sans leading-relaxed">
                
                {/* Devhoper Logo details header */}
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-6 mb-6">
                  <div className="flex items-center gap-3">
                    <img 
                      src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" 
                      alt="Devhoper" 
                      className="h-9 w-9" 
                    />
                    <span className="text-xl font-black text-white tracking-tight">
                      Devhoper
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
                    AUTOMATED BOARD
                  </span>
                </div>

                {/* Decorative background grid */}
                <div className="absolute inset-0 pointer-events-none opacity-[0.01] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
                
                <div className="prose prose-invert max-w-none font-sans text-xs md:text-sm text-zinc-300 leading-relaxed">
                  {renderMarkdown(finalReport)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InterviewPage;
