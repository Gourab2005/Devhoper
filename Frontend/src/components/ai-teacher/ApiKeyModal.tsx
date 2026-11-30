import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { setApiKey } from '../../services/aiTeacherService';
import { Key, X, ExternalLink } from 'lucide-react';

interface ApiKeyModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onClose, onSuccess }) => {
  const [key, setKey] = useState('');

  const handleSave = () => {
    if (key.trim()) {
      setApiKey(key.trim());
      onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl shadow-2xl max-w-md w-full relative animate-in fade-in zoom-in duration-300">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-2">
            <Key size={32} />
          </div>
          
          <h2 className="text-2xl font-bold text-white">Setup Groq API Key</h2>
          <p className="text-zinc-400 text-sm">
            To use the AI Teacher, please provide your Groq API Key.
          </p>
          <a
            href="https://console.groq.com/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-blue-400 hover:text-blue-300 text-xs font-semibold transition-colors border border-zinc-700"
          >
            Visit Groq Console to generate free key <ExternalLink size={12} />
          </a>

          <div className="w-full space-y-4 pt-4">
            <Input
              type="password"
              placeholder="gsk_..."
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="bg-zinc-950 border-zinc-800 text-white h-12 rounded-xl"
            />
            <Button 
              onClick={handleSave} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 rounded-xl font-bold"
              disabled={!key.trim()}
            >
              Start Learning
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
