import { useState } from 'react';
import { 
  Plus, 
  Minus, 
  HelpCircle, 
  MessageCircle, 
  Zap, 
  Code2 
} from 'lucide-react';

const faqs = [
  {
    category: 'General',
    icon: <HelpCircle size={20} className="text-blue-500" />,
    questions: [
      {
        q: "What is Devhoper?",
        a: "Devhoper is a premium gamified learning platform designed to help developers master their craft through real-world problems, competitive learning, and AI-driven mentorship."
      },
      {
        q: "Is Devhoper free to use?",
        a: "Yes, we offer a generous free tier that includes access to daily problems and our core community features. We also have premium plans for advanced AI tools and professional certifications."
      }
    ]
  },
  {
    category: 'Learning',
    icon: <Code2 size={20} className="text-emerald-500" />,
    questions: [
      {
        q: "How does the AI Teacher work?",
        a: "Our AI Teacher uses advanced language models tailored for pedagogy. It provides word-by-word feedback, hints, and explanations in a natural-sounding Indian-English accent to guide you through complex problems."
      },
      {
        q: "What programming languages are supported?",
        a: "Currently, we focus heavily on the JavaScript ecosystem, including React, Node.js, and TypeScript. We are rapidly expanding to include Python, Go, and Java."
      }
    ]
  },
  {
    category: 'Gamification',
    icon: <Zap size={20} className="text-purple-500" />,
    questions: [
      {
        q: "How do I earn badges?",
        a: "Badges are earned by reaching milestones in two main areas: total problems solved and daily streak consistency. You can view your current progress in the Rewards section of your dashboard."
      },
      {
        q: "What happens if I miss a day in my streak?",
        a: "Consistency is key! If you miss a day, your active streak will reset, but you'll keep all the badges you've already unlocked. We offer 'Streak Freezes' for our premium members."
      }
    ]
  }
];

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  return (
    <div className="max-w-4xl mx-auto py-24 px-4">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-5xl font-black text-white tracking-tight">
          Frequently Asked <span className="text-gradient">Questions</span>
        </h1>
        <p className="text-zinc-400 text-lg">
          Everything you need to know about Devhoper and how to maximize your learning.
        </p>
      </div>

      <div className="space-y-12">
        {faqs.map((category, catIdx) => (
          <div key={catIdx} className="space-y-6">
            <div className="flex items-center gap-3 px-4 py-2 border-b border-zinc-800">
              {category.icon}
              <h2 className="text-sm font-black text-zinc-300 uppercase tracking-[0.2em]">
                {category.category}
              </h2>
            </div>

            <div className="space-y-3">
              {category.questions.map((item, qIdx) => {
                const id = `${catIdx}-${qIdx}`;
                const isOpen = openIndex === id;

                return (
                  <div 
                    key={qIdx}
                    className={`rounded-2xl border transition-all duration-300 ${
                      isOpen 
                        ? 'bg-zinc-900/50 border-zinc-700 shadow-xl' 
                        : 'bg-zinc-900/20 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : id)}
                      className="w-full flex items-center justify-between p-6 text-left"
                    >
                      <span className={`text-lg font-bold transition-colors ${isOpen ? 'text-white' : 'text-zinc-300'}`}>
                        {item.q}
                      </span>
                      <div className={`p-1 rounded-lg bg-zinc-800/50 border border-zinc-700 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                        {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                      </div>
                    </button>
                    
                    {isOpen && (
                      <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-1 duration-300">
                        <p className="text-zinc-400 leading-relaxed">
                          {item.a}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-20 p-8 rounded-3xl bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-white/5 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center mx-auto shadow-2xl">
           <MessageCircle className="text-blue-400" size={32} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Still have questions?</h3>
          <p className="text-zinc-400">Our support team is here to help you 24/7.</p>
        </div>
        <a
          href="mailto:gourab.sde@gmail.com"
          className="inline-block px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors shadow-lg"
        >
          Contact Support
        </a>
      </div>
    </div>
  );
};

export default FAQPage;
