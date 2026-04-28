import './App.css'
import Navbar from './components/layout/Navbar';
import Hero from './components/layout/Hero';
import Features from './components/sections/Features';
import ProblemShowcase from './components/sections/ProblemShowcase';
import Statistics from './components/sections/Statistics';
import Features2 from './components/sections/Features2';
import Testimonials from './components/sections/Testimonials';
import CTA from './components/sections/CTA';
import Footer from './components/layout/Footer';

function App() {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      <Navbar />
      <Hero />
      <Features />
      <ProblemShowcase />
      <Statistics />
      <Features2 />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  )
}

export default App
