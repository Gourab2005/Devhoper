import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Loader2, X } from 'lucide-react';
import { Button } from '../ui/button';
import { chatWithTeacher, type Message } from '../../services/aiTeacherService';

interface ChatWindowProps {
  questionContext: any;
  userAnswer?: string;
  onClose: () => void;
  onAiMessage: (text: string) => void;
  isSidebarMode?: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ questionContext, userAnswer, onClose, onAiMessage, isSidebarMode }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const aiResponse = await chatWithTeacher(newMessages, questionContext, userAnswer);
      const assistantMessage: Message = { role: 'assistant', content: aiResponse };
      setMessages(prev => [...prev, assistantMessage]);
      onAiMessage(aiResponse);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('speechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).speechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };

    recognition.start();
  };

  const renderFormattedContent = (content: string) => {
    // 1. Handle Code Blocks
    const sections = content.split(/(```[\s\S]*?```)/g);
    
    return sections.map((section, idx) => {
      if (section.startsWith('```')) {
        const code = section.replace(/```(\w+)?\n?|```$/g, '');
        return (
          <pre key={idx} className="my-2 p-3 bg-black/50 rounded-lg overflow-x-auto font-mono text-[11px] border border-white/5">
            <code>{code}</code>
          </pre>
        );
      }

      // 2. Handle Inline Formatting (Bold, Links, Inline Code)
      let text = section;
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      
      const lines = text.split('\n').map((line, lIdx) => {
        // Simple Bold
        let processedLine: any = line.split(/(\*\*.*?\*\*)/g).map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pIdx} className="text-blue-400 font-bold">{part.slice(2, -2)}</strong>;
          }
          
          // Handle URLs in plain text parts
          return part.split(urlRegex).map((subPart, sIdx) => {
            if (subPart.match(urlRegex)) {
              return (
                <a key={sIdx} href={subPart} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300 break-all">
                  {subPart}
                </a>
              );
            }
            return subPart;
          });
        });

        return <div key={lIdx} className="min-h-[1.2em]">{processedLine}</div>;
      });

      return <div key={idx}>{lines}</div>;
    });
  };

  return (
    <div className={`flex flex-col h-full w-full bg-zinc-900 border-zinc-800 overflow-hidden ${!isSidebarMode ? 'h-[500px] w-80 rounded-3xl shadow-2xl border animate-in slide-in-from-bottom-4' : ''}`}>
      {/* Header */}
      {!isSidebarMode && (
        <div className="p-4 bg-zinc-800/50 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-sm font-bold text-white uppercase tracking-wider">GD - AI Teacher</span>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-white">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/20">
        {messages.length === 0 && (
          <div className="text-center py-8 space-y-2">
            <p className="text-zinc-500 text-sm italic">"GD here. How can I assist with this problem?"</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-zinc-800 text-zinc-200 rounded-bl-none'
            }`}>
              {renderFormattedContent(m.content)}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 p-3 rounded-2xl rounded-bl-none">
              <Loader2 size={16} className="text-zinc-500 animate-spin" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-zinc-800/30 border-t border-zinc-800">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-zinc-950 border border-zinc-800 text-white text-sm p-3 rounded-xl focus:outline-none focus:border-blue-500 transition-colors pr-10"
          />
          <button 
            onClick={toggleListening}
            className={`absolute right-12 p-2 rounded-lg transition-colors ${isListening ? 'text-red-500 bg-red-500/10' : 'text-zinc-500 hover:text-white'}`}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:opacity-50 disabled:bg-zinc-800 transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #3f3f46;
          border-radius: 10px;
        }
      `}} />
    </div>
  );
};

export default ChatWindow;
