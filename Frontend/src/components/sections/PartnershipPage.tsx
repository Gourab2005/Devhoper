import { useState } from 'react';
import { 
  Heart, 
  Handshake, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  ExternalLink,
  MessageSquare,
  Users
} from 'lucide-react';

// const LinkedInIcon = ({ size = 18, className = "" }: { size?: number; className?: string }) => (
//   <svg
//     xmlns="http://www.w3.org/2000/svg"
//     width={size}
//     height={size}
//     viewBox="0 0 24 24"
//     fill="none"
//     stroke="currentColor"
//     strokeWidth="2"
//     strokeLinecap="round"
//     strokeLinejoin="round"
//     className={className}
//   >
//     <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
//     <rect width="4" height="12" x="2" y="9" />
//     <circle cx="4" cy="4" r="2" />
//   </svg>
// );

const PartnershipPage = () => {
  const [, setHoveredLogo] = useState<number | null>(null);

  // Mock partners/placeholders
  const partnerPlaceholders = [
    { id: 1, name: 'Your Organization' },
    { id: 2, name: 'Your Logo Here' },
    { id: 3, name: 'Partner With Us' },
    { id: 4, name: 'Your Club' },
    { id: 5, name: 'Your Tech Community' },
    { id: 6, name: 'Support Devhoper' }
  ];

  return (
    <div className="max-w-6xl mx-auto py-24 px-4 sm:px-6 lg:px-8 space-y-20">
      
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider animate-pulse">
          <Heart size={14} className="fill-current" />
          We Need Your Support
        </div>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
          Help Us Reach <span className="text-gradient">Students</span>
        </h1>
        <p className="text-zinc-400 text-lg sm:text-xl leading-relaxed">
          Devhoper is a newly started developer platform run entirely by a single student developer. We are building the future of interactive learning, but we cannot do it alone.
        </p>
        
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="https://chat.whatsapp.com/CnRhtu40Q9WLnoCPyWrOKd"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-black font-bold rounded-full hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-white/5 text-base cursor-pointer"
          >
            <FileText size={18} />
            Fill Up the Form
          </a>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8">
        
        {/* Why We Need You Card */}
        <div className="p-8 sm:p-10 rounded-3xl bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-md flex flex-col justify-between space-y-8 hover:border-zinc-700/50 transition-all duration-300">
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Users className="text-blue-400" size={24} />
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">Why We Need Community Partners</h2>
              <p className="text-zinc-400 leading-relaxed text-base">
                Devhoper runs completely community-based and open for students. We have zero financial backing or institutional support to promote it. 
              </p>
              <p className="text-zinc-400 leading-relaxed text-base">
                Because of this, we rely heavily on community leaders, college clubs, and student organizations like yours to help us bridge the gap and introduce Devhoper to students who want to build real-world developer skills.
              </p>
            </div>
          </div>
          <div className="pt-4 border-t border-zinc-800/60 flex items-center gap-3 text-sm text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            100% Student-made, for students.
          </div>
        </div>

        {/* What We Offer In Return Card */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 border border-zinc-800/80 backdrop-blur-md flex flex-col justify-between space-y-8 hover:border-zinc-700/50 transition-all duration-300">
          <div className="space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Sparkles className="text-purple-400" size={24} />
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-white tracking-tight">What You Get in Return</h2>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-1" />
                  <span className="text-zinc-300 text-sm sm:text-base">
                    <strong>Featured Recognition:</strong> We will proudly list your organization and display your logo on our official platform webpage.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-1" />
                  <span className="text-zinc-300 text-sm sm:text-base">
                    <strong>Free Event Automation:</strong> Get complimentary access to our upcoming advanced event hosting and social media automation tools.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-1" />
                  <span className="text-zinc-300 text-sm sm:text-base">
                    <strong>Premium Features:</strong> Any future paid tiers or advanced analytics tools will be gifted to your community organizers completely free of cost.
                  </span>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-4 border-t border-zinc-800/60 flex items-center gap-3 text-sm text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
            Exciting partner perks coming soon!
          </div>
        </div>
      </div>

      {/* Partner Logo Showcase Placeholder */}
      <div className="space-y-6 text-center">
        <h3 className="text-lg font-bold text-zinc-400 tracking-wider uppercase">Our Future Community Partners</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {partnerPlaceholders.map((placeholder, idx) => (
            <div
              key={placeholder.id}
              onMouseEnter={() => setHoveredLogo(idx)}
              onMouseLeave={() => setHoveredLogo(null)}
              className="h-24 flex items-center justify-center rounded-2xl bg-zinc-950/60 border border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/30 transition-all duration-300 p-4 relative group"
            >
              <div className="text-xs font-bold text-zinc-600 group-hover:text-zinc-400 text-center transition-colors">
                {placeholder.name}
              </div>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/0 via-white/5 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </div>
          ))}
        </div>
      </div>

      {/* How to Partner - The LinkedIn Post Section */}
      <div className="p-8 sm:p-12 rounded-3xl bg-zinc-950/80 border border-zinc-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-zinc-400 text-xs font-medium">
              <Handshake size={14} className="text-emerald-400" />
              Easy Collaboration Steps
            </div>
            
            <h2 className="text-3xl font-bold text-white tracking-tight">How we make it happen</h2>
            
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-bold text-blue-400 shrink-0">1</div>
                <div>
                  <h4 className="font-bold text-white text-base">Make a Post on LinkedIn</h4>
                  <p className="text-zinc-400 text-sm mt-1 leading-relaxed">
                    Make a post on your LinkedIn page mentioning our official LinkedIn page:
                    <a 
                      href="https://www.linkedin.com/company/devhoper-india" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-semibold ml-1.5 hover:underline"
                    >
                      Devhoper India
                      <ExternalLink size={12} />
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-bold text-blue-400 shrink-0">2</div>
                <div>
                  <h4 className="font-bold text-white text-base">We Provide the Content</h4>
                  <p className="text-zinc-400 text-sm mt-1 leading-relaxed">
                    You don't need to draft anything yourself! Once you submit the form, we will contact you via email or WhatsApp to provide the post template and media content. You just need to share it on LinkedIn.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 space-y-6 text-center lg:text-left">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 justify-center lg:justify-start">
              <MessageSquare size={18} className="text-blue-400" />
              Ready to Join?
            </h3>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Just fill this form up and we will be reaching out to you soon.
            </p>
            <a
              href="https://chat.whatsapp.com/CnRhtu40Q9WLnoCPyWrOKd"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all hover:scale-[1.02] active:scale-98 shadow-lg shadow-blue-600/15 cursor-pointer text-sm"
            >
              Fill up the Form
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>

    </div>
  );
};

export default PartnershipPage;
