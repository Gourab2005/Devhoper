import React from 'react';

interface ChatBubbleProps {
  text: string;
  visible: boolean;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ text, visible }) => {
  if (!visible) return null;

  return (
    <div className={`mb-4 transition-all duration-500 transform ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
      <div className="bg-white text-gray-800 py-3 px-6 rounded-2xl relative shadow-2xl border border-gray-200 max-w-xs animate-in fade-in zoom-in duration-300">
        <p className="text-sm font-medium italic text-blue-600 leading-relaxed">
          {text}
        </p>
        {/* Bubble Tail */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b border-r border-gray-200 rotate-45"></div>
      </div>
    </div>
  );
};

export default ChatBubble;
