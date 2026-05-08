import React, { useEffect, useState } from 'react';
import EngineerAvatar from './EngineerAvatar';
import ChatBubble from './ChatBubble';
import ChatWindow from './ChatWindow';
import ApiKeyModal from './ApiKeyModal';
import { getApiKey } from '../../services/aiTeacherService';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';

interface AiTeacherSideProps {
  questionContext: any;
  userAnswer: string;
}

const AiTeacherSide: React.FC<AiTeacherSideProps> = ({ questionContext, userAnswer }) => {
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(!!getApiKey());
  const mouthIntervalRef = React.useRef<any>(null);

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (mouthIntervalRef.current) {
        clearInterval(mouthIntervalRef.current);
        mouthIntervalRef.current = null;
      }
      setIsTalking(false);
    }
  };

  const cleanTextForSpeech = (text: string) => {
    return text
      .replace(/[*_#`~>]/g, '') // Remove markdown symbols
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Remove links but keep text
      .replace(/!\[[^\]]*\]\([^\)]+\)/g, '') // Remove images
      .replace(/```[\s\S]*?```/g, 'Code block omitted.') // Don't read raw code blocks
      .trim();
  };

  // Immediate mute effect
  useEffect(() => {
    if (isMuted) {
      stopSpeaking();
    }
  }, [isMuted]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const handleAiMessage = (text: string) => {
    // Voice Synthesis and Mouth Animation
    if ('speechSynthesis' in window) {
      const cleanedText = cleanTextForSpeech(text);
      const utterance = new SpeechSynthesisUtterance(cleanedText);

      // Select Specific Voice: Google UK English Male
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => v.name === 'Google UK English Male') ||
        voices.find(v => v.lang === 'en-GB' && v.name.includes('Male')) ||
        voices.find(v => v.lang === 'en-GB');

      if (targetVoice) {
        utterance.voice = targetVoice;
      }

      // Increase speed as requested
      utterance.rate = 1.1;
      utterance.pitch = 1.0;

      // Strict volume control
      utterance.volume = isMuted ? 0 : 1;

      // Stop previous speech and interval
      stopSpeaking();

      utterance.onstart = () => {
        // Start mouth flapping interval for better reliability
        mouthIntervalRef.current = setInterval(() => {
          setIsTalking(prev => !prev);
        }, 250);
      };

      utterance.onend = () => {
        if (mouthIntervalRef.current) {
          clearInterval(mouthIntervalRef.current);
          mouthIntervalRef.current = null;
        }
        setIsTalking(false);
      };

      utterance.onerror = () => {
        if (mouthIntervalRef.current) {
          clearInterval(mouthIntervalRef.current);
          mouthIntervalRef.current = null;
        }
        setIsTalking(false);
      };

      // Also support onboundary if the browser fires it for extra sync
      utterance.onboundary = (event) => {
        if (event.name === 'word' && !mouthIntervalRef.current) {
          setIsTalking(true);
          setTimeout(() => setIsTalking(false), 80);
        }
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Pre-load voices for some browsers
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  if (!hasApiKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6">
        <div className="w-20 h-20 bg-blue-500/10 rounded-3xl flex items-center justify-center text-blue-500 animate-pulse">
          <Sparkles size={40} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Unlock AI Teacher</h3>
          <p className="text-zinc-500 text-sm">Set your Groq API key to start learning with your personal AI engineer.</p>
        </div>
        <button
          onClick={() => setShowApiKeyModal(true)}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all"
        >
          Setup API Key
        </button>

        {showApiKeyModal && (
          <ApiKeyModal
            onClose={() => setShowApiKeyModal(false)}
            onSuccess={() => {
              setShowApiKeyModal(false);
              setHasApiKey(true);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-zinc-950/50">
      {/* Top Part: Teacher Avatar (Video Call View) */}
      <div className="p-6 flex flex-col items-center justify-center border-b border-zinc-800/50 bg-black relative group overflow-hidden">
        {/* Video Call Indicators */}
        <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
          <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">LIVE • GD</span>
        </div>

        {/* Subtle Scanlines/Grain Overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

        <div className="scale-125 z-10 transition-transform duration-500 group-hover:scale-[1.3]">
          <EngineerAvatar isTalking={isTalking} />
        </div>

        {/* Mute/Unmute Toggle (Always Visible) */}
        <div className="absolute bottom-4 right-4 flex gap-2 z-20">
          {/* {isTalking && (
            <button 
              onClick={stopSpeaking}
              className="p-3 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest animate-in fade-in zoom-in"
            >
              Stop
            </button>
          )} */}

          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3 rounded-2xl transition-all border flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${isMuted
              ? 'bg-zinc-800 text-zinc-400 border-zinc-700'
              : 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border-blue-500/20'
              }`}
          >
            {isMuted ? (
              <><VolumeX size={14} /> Unmute GD</>
            ) : (
              <><Volume2 size={14} /> Mute GD</>
            )}
          </button>
        </div>

        {/* Camera Vignette */}
        <div className="absolute inset-0 shadow-[inner_0_0_100px_rgba(0,0,0,0.5)] pointer-events-none" />
      </div>

      {/* Bottom Part: Chat Interface */}
      <div className="flex-1 min-h-0">
        <ChatWindow
          questionContext={questionContext}
          userAnswer={userAnswer}
          onClose={() => { }} // No close button in sidebar mode
          onAiMessage={handleAiMessage}
          isSidebarMode={true}
        />
      </div>
    </div>
  );
};

export default AiTeacherSide;
