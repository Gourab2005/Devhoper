import { useState } from 'react';
import './App.css'
import Navbar from './components/layout/Navbar';
import Hero from './components/layout/Hero';
import ProblemShowcase from './components/sections/ProblemShowcase';
import Statistics from './components/sections/Statistics';
import Features2 from './components/sections/Features2';
import Testimonials from './components/sections/Testimonials';
// import CTA from './components/sections/CTA';
import BadgeShowcase from './components/sections/BadgeShowcase';
import AiTeacherFeature from './components/sections/AiTeacherFeature';
import Footer from './components/layout/Footer';
import { useAuth } from './context/AuthContext';
import FullPageLoader from './components/common/FullPageLoader';
import ProblemsPage from './components/sections/ProblemsPage';
import SolvePage from './components/sections/SolvePage';
import { TooltipProvider } from './components/ui/tooltip';
import Background from './components/layout/Background';

import LeaderboardPage from './components/sections/LeaderboardPage';
import FAQPage from './components/sections/FAQPage';

import PrivacyPage from './components/sections/PrivacyPage';

import ContestsPage from './components/sections/ContestsPage';
import PublicProfilePage from './components/sections/PublicProfilePage';
import PartnershipPage from './components/sections/PartnershipPage';
import { useEffect } from 'react';
import { getDailyQuestion } from './services/questionService';
import type { Question } from './types/question';
import DailyChallengeModal from './components/common/DailyChallengeModal';
import DsaPage from './components/sections/DsaPage';
import InterviewPage from './components/sections/InterviewPage';

function App() {
  const { loading } = useAuth();
  const [view, setView] = useState<'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile' | 'partnership' | 'dsa' | 'practice-interview'>('home');
  const [selectedQuestionNo, setSelectedQuestionNo] = useState<number | null>(null);
  const [publicUsername, setPublicUsername] = useState<string>('');
  const [dailyQuestion, setDailyQuestion] = useState<Question | null>(null);
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [problemsCategory, setProblemsCategory] = useState<string>('sql');
  const [isInterviewActive, setIsInterviewActive] = useState<boolean>(false);

  useEffect(() => {
    const hasShown = sessionStorage.getItem('hasShownDailyPopup');
    if (!hasShown) {
      const fetchDaily = async () => {
        try {
          const dq = await getDailyQuestion();
          setDailyQuestion(dq);
          setShowDailyModal(true);
          sessionStorage.setItem('hasShownDailyPopup', 'true');
        } catch (err) {
          console.error('Failed to fetch daily question for popup:', err);
        }
      };
      fetchDaily();
    }
  }, []);

  // Handle URL-based routing
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;

      if (path.startsWith('/u/')) {
        // Public profile: /u/:username
        const username = path.split('/')[2];
        if (username) {
          setPublicUsername(username);
          setView('public-profile');
        }
      } else if (path.startsWith('/problems/')) {
        // Direct problem link: /problems/:questionNo or category: /problems/:category
        const param = path.split('/')[2];
        const no = parseInt(param, 10);
        if (!isNaN(no)) {
          setSelectedQuestionNo(no);
          setView('solve');
        } else if (param) {
          setProblemsCategory(param.toLowerCase());
          setView('problems');
        }
      } else if (path === '/problems') {
        setProblemsCategory('sql');
        setView('problems');
        window.history.replaceState({}, '', '/problems/sql');
      } else if (path === '/dsa') {
        setView('dsa');
      } else if (path === '/contests' || path.startsWith('/contests/')) {
        setView('contests');
      } else if (path === '/practice-interview') {
        setView('practice-interview');
      } else if (path === '/partnership') {
        setView('partnership');
      } else if (path === '/') {
        setView('home');
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const handleSolve = (questionNo: number) => {
    if (isInterviewActive) {
      const confirmLeave = window.confirm("WARNING: You are in an active practice interview session. Moving away now will permanently discard your progress and terminate the session. Do you want to proceed?");
      if (!confirmLeave) return;
      setIsInterviewActive(false);
    }
    setSelectedQuestionNo(questionNo);
    setView('solve');
    window.history.pushState({}, '', `/problems/${questionNo}`);
  };

  if (loading) {
    return <FullPageLoader />;
  }

  const handleNavigate = (target: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile' | 'partnership' | 'dsa' | 'practice-interview') => {
    if (isInterviewActive) {
      const confirmLeave = window.confirm("WARNING: You are in an active practice interview session. Moving away now will permanently discard your progress and terminate the session. Do you want to proceed?");
      if (!confirmLeave) return;
      setIsInterviewActive(false);
    }
    setView(target);
    if (target !== 'public-profile') {
      setPublicUsername('');
    }
    if (target !== 'solve') {
      setSelectedQuestionNo(null);
      // Update URL to match the target view
      if (target === 'problems') {
        window.history.pushState({}, '', `/problems/${problemsCategory}`);
      } else if (target === 'dsa') {
        window.history.pushState({}, '', '/dsa');
      } else if (target === 'contests') {
        window.history.pushState({}, '', '/contests');
      } else if (target === 'practice-interview') {
        window.history.pushState({}, '', '/practice-interview');
      } else if (target === 'partnership') {
        window.history.pushState({}, '', '/partnership');
      } else if (target === 'home') {
        window.history.pushState({}, '', '/');
      } else {
        window.history.pushState({}, '', '/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <TooltipProvider>
      <Background />
      <div className={`${view === 'solve' || view === 'practice-interview' ? 'h-screen overflow-hidden' : 'min-h-screen'} bg-transparent flex flex-col relative z-10`}>
        <Navbar onNavigate={handleNavigate} currentView={view} />

        <main className="flex-1 flex flex-col min-h-0">
          {view === 'home' && (
            <>
              <Hero onNavigate={handleNavigate} />
              <AiTeacherFeature />
              <BadgeShowcase />
              <ProblemShowcase onNavigate={handleNavigate} />
              <Statistics />
              <Features2 onNavigate={handleNavigate} />
              <Testimonials />
              {/* <CTA onNavigate={handleNavigate} /> */}
            </>
          )}

          {view === 'problems' && (
            <ProblemsPage 
              onSolve={handleSolve} 
              initialTopic={problemsCategory} 
              onTopicChange={(topic) => {
                setProblemsCategory(topic);
                window.history.pushState({}, '', `/problems/${topic}`);
              }}
            />
          )}

          {view === 'solve' && selectedQuestionNo !== null && (
            <SolvePage
              questionNo={selectedQuestionNo}
              onBack={() => {
                setView('problems');
                setSelectedQuestionNo(null);
                window.history.pushState({}, '', `/problems/${problemsCategory}`);
              }}
            />
          )}

          {view === 'leaderboard' && (
            <LeaderboardPage />
          )}

          {view === 'faq' && (
            <FAQPage />
          )}

          {view === 'privacy' && (
            <PrivacyPage />
          )}

          {view === 'contests' && (
            <ContestsPage />
          )}

          {view === 'public-profile' && (
            <PublicProfilePage 
              username={publicUsername} 
              onSolve={handleSolve}
            />
          )}

          {view === 'partnership' && (
            <PartnershipPage />
          )}

          {view === 'dsa' && (
            <DsaPage />
          )}

          {view === 'practice-interview' && (
            <InterviewPage onActiveStateChange={setIsInterviewActive} />
          )}
        </main>

        {view !== 'solve' && view !== 'practice-interview' && <Footer onNavigate={handleNavigate} />}
        
        {dailyQuestion && (
          <DailyChallengeModal
            isOpen={showDailyModal}
            onClose={() => setShowDailyModal(false)}
            onSolve={(qNo) => {
              setShowDailyModal(false);
              handleSolve(qNo);
            }}
            question={dailyQuestion}
          />
        )}
      </div>
    </TooltipProvider>
  )
}

export default App;
