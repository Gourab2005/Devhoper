import React from 'react';
import { Shield, Lock, EyeOff, Zap, Database, ServerOff, ShieldCheck } from 'lucide-react';

const PrivacyPage = () => {
  return (
    <div className="max-w-4xl mx-auto py-24 px-4">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-5xl font-black text-white tracking-tight">
          Privacy <span className="text-gradient">Policy</span>
        </h1>
        <p className="text-zinc-400 text-lg">
          We believe in absolute transparency. Your data, your keys, your control.
        </p>
      </div>

      <div className="space-y-16">
        {/* API Key Security Section */}
        <section className="space-y-8">
          <div className="flex items-center gap-3 px-4 py-2 border-b border-zinc-800">
            <Lock size={20} className="text-blue-500" />
            <h2 className="text-sm font-black text-zinc-300 uppercase tracking-[0.2em]">
              AI API Key Security
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Shield className="text-blue-400" size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">Client-Side Only</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                When you provide an API key for the AI Teacher, it is stored exclusively in your browser's local storage. We never transmit this key to our servers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <ServerOff className="text-purple-400" size={24} />
              </div>
              <h3 className="text-lg font-bold text-white">Zero Backend Involvement</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">
                The AI Teacher calls are made directly from your frontend to the AI provider (e.g., Google Gemini). Our backend is never involved in this communication loop.
              </p>
            </div>
          </div>

          {/* Architecture Diagram */}
          <div className="mt-8 p-8 rounded-3xl bg-zinc-900/30 border border-zinc-800 space-y-6">
            <h3 className="text-center text-sm font-bold text-zinc-500 uppercase tracking-widest">Data Flow Architecture</h3>
            <div className="flex flex-col items-center gap-4 py-4">
               <div className="flex flex-col md:flex-row items-center gap-8 w-full justify-center">
                 {/* User Frontend */}
                 <div className="flex flex-col items-center gap-3 w-40">
                   <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shadow-lg shadow-blue-500/5">
                      <Smartphone className="text-blue-400" />
                   </div>
                   <span className="text-xs font-bold text-zinc-300">User Frontend</span>
                   <div className="px-2 py-1 bg-zinc-800 rounded text-[10px] text-zinc-500">Local Storage (API Key)</div>
                 </div>

                 {/* Arrow */}
                 <div className="hidden md:flex flex-col items-center text-zinc-700">
                    <span className="text-[10px] font-bold mb-1">Direct API Call</span>
                    <i className="fa-solid fa-arrow-right-long text-xl animate-pulse"></i>
                 </div>

                 {/* AI Provider */}
                 <div className="flex flex-col items-center gap-3 w-40">
                   <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center shadow-lg shadow-purple-500/5">
                      <Zap className="text-purple-400" />
                   </div>
                   <span className="text-xs font-bold text-zinc-300">AI Provider</span>
                   <span className="text-[10px] text-zinc-600">(Gemini / OpenAI)</span>
                 </div>
               </div>

               {/* Backend Isolated */}
               <div className="mt-8 pt-8 border-t border-zinc-800 w-full flex flex-col items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase">
                     <EyeOff size={12} />
                     Devhoper Backend Isolated
                  </div>
                  <p className="text-[11px] text-zinc-500 max-w-md text-center">
                    Our backend only handles authentication and streak data. It has zero access to your AI Provider API keys or the content of your mentorship sessions.
                  </p>
               </div>
            </div>
          </div>
        </section>

        {/* Judging Section */}
        <section className="p-8 rounded-3xl bg-gradient-to-br from-emerald-600/10 to-blue-600/10 border border-white/5 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
              <ShieldCheck className="text-emerald-400" size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">How Code Judging Works</h3>
              <p className="text-zinc-400 text-sm">Automated evaluation system.</p>
            </div>
          </div>
          <p className="text-zinc-400 leading-relaxed">
            For code evaluation and judging, we use our own proprietary AI infrastructure. This system is entirely separate from the AI Teacher. We do not use your personal API keys for judging, and we do not store any code snippets unless you explicitly choose to save them to your profile.
          </p>
        </section>

        {/* General Privacy */}
        <section className="space-y-8">
          <div className="flex items-center gap-3 px-4 py-2 border-b border-zinc-800">
            <Database size={20} className="text-zinc-500" />
            <h2 className="text-sm font-black text-zinc-300 uppercase tracking-[0.2em]">
              General Data Collection
            </h2>
          </div>
          
          <div className="space-y-6 text-zinc-400 leading-relaxed">
            <p>
              <strong>Personal Information:</strong> We collect only necessary information for authentication (Email, Name) and to track your learning progress (Streaks, Badges, Solved Problems).
            </p>
            <p>
              <strong>Cookies:</strong> We use essential cookies to keep you logged in and to remember your preferences. We do not use tracking cookies for third-party advertising.
            </p>
            <p>
              <strong>Third-Party Services:</strong> We use Firebase for authentication and secure data storage. These services adhere to strict industry-standard privacy protocols.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-20 text-center text-zinc-600 text-xs">
        Last Updated: May 6, 2026 • © 2026 Devhoper Platform
      </div>
    </div>
  );
};

const Smartphone = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
    <path d="M12 18h.01" />
  </svg>
);

export default PrivacyPage;
