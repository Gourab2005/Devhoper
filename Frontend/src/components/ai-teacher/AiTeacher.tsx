import React, { useState, useEffect } from 'react';
import EngineerAvatar from './EngineerAvatar';
import ChatBubble from './ChatBubble';
import ChatWindow from './ChatWindow';
import ApiKeyModal from './ApiKeyModal';
import { getApiKey } from '../../services/aiTeacherService';

interface AiTeacherProps {
  questionContext: any;
}

const AiTeacher: React.FC<AiTeacherProps> = ({ questionContext }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [currentAiText, setCurrentAiText] = useState('');
  const [isBubbleVisible, setIsBubbleVisible] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const mouthIntervalRef = React.useRef<any>(null);

  const handleToggleChat = () => {
    if (!getApiKey()) {
      setShowApiKeyModal(true);
      return;
    }
    setIsChatOpen(!isChatOpen);
  };

  const handleAiMessage = (text: string) => {
    setCurrentAiText(text);
    setIsBubbleVisible(true);

    // Voice Synthesis and Mouth Animation
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      // Increase speed as requested
      utterance.rate = 1.2;
      utterance.pitch = 1.0;

      // Stop previous speech and interval
      window.speechSynthesis.cancel();
      if (mouthIntervalRef.current) {
        clearInterval(mouthIntervalRef.current);
        mouthIntervalRef.current = null;
      }

      utterance.onstart = () => {
        // Start mouth flapping interval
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
        setTimeout(() => setIsBubbleVisible(false), 2000);
      };

      utterance.onerror = () => {
        if (mouthIntervalRef.current) {
          clearInterval(mouthIntervalRef.current);
          mouthIntervalRef.current = null;
        }
        setIsTalking(false);
      };

      // Subtle mouth movement sync fallback
      utterance.onboundary = (event) => {
        if (event.name === 'word' && !mouthIntervalRef.current) {
          setIsTalking(true);
          setTimeout(() => setIsTalking(false), 80);
        }
      };

      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback if no speech synthesis
      setTimeout(() => setIsBubbleVisible(false), 5000);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (mouthIntervalRef.current) clearInterval(mouthIntervalRef.current);
    };
  }, []);

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-4">
      {/* Chat Window */}
      {isChatOpen && (
        <div className="mb-4">
          <ChatWindow
            questionContext={questionContext}
            onClose={() => setIsChatOpen(false)}
            onAiMessage={handleAiMessage}
          />
        </div>
      )}

      {/* Avatar and Bubble */}
      <div className="flex flex-col items-center">
        <ChatBubble text={currentAiText} visible={isBubbleVisible} />

        <button
          onClick={handleToggleChat}
          className="relative group focus:outline-none transition-transform active:scale-95"
        >
          {/* Tooltip hint */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-zinc-900 text-white text-[10px] px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity border border-zinc-800 whitespace-nowrap pointer-events-none uppercase tracking-widest font-bold">
            {isChatOpen ? 'Close Teacher' : 'Ask AI Teacher'}
          </div>

          <EngineerAvatar isTalking={isTalking} />

          {/* Notification Badge */}
          {!isChatOpen && !isBubbleVisible && (
            <div className="absolute top-8 right-8 w-4 h-4 bg-blue-500 rounded-full border-2 border-black animate-bounce" />
          )}
        </button>
      </div>

      {/* API Key Setup */}
      {showApiKeyModal && (
        <ApiKeyModal
          onClose={() => setShowApiKeyModal(false)}
          onSuccess={() => {
            setShowApiKeyModal(false);
            setIsChatOpen(true);
          }}
        />
      )}
    </div>
  );
};

export default AiTeacher;
