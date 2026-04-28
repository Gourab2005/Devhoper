import { BookOpen, Zap, Trophy, Brain, Target, Flame } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const features = [
  {
    id: 1,
    icon: BookOpen,
    title: 'Curated Problems',
    description: 'Hundreds of real-world development problems covering frontend, backend, DevOps, databases, and more.',
    color: 'from-blue-400 to-indigo-500',
  },
  {
    id: 2,
    icon: Brain,
    title: 'AI Teacher',
    description: 'Get instant feedback on your solutions with AI-powered analysis, tips, and best practices.',
    color: 'from-purple-400 to-pink-500',
  },
  {
    id: 3,
    icon: Trophy,
    title: 'Competitions',
    description: 'Participate in POTD challenges and weekly contests to compete with developers worldwide.',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 4,
    icon: Target,
    title: 'Smart Tracking',
    description: 'Maintain your learning streak and track progress across different topics and difficulty levels.',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    id: 5,
    icon: Flame,
    title: 'Streak System',
    description: 'Build consistent learning habits with our streak maintenance system and daily challenges.',
    color: 'from-rose-400 to-red-500',
  },
  {
    id: 6,
    icon: Zap,
    title: 'Achievement Badges',
    description: 'Earn special badges and achievements as you master different development topics.',
    color: 'from-cyan-400 to-sky-500',
  },
];

export default function Features() {
  return (
    <section id="features" className="w-full section-padding bg-black relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gray-600 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gray-700 rounded-full blur-3xl" />
      </div>

      <div className="container-center relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 w-full">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 w-full">
            Powerful Features for{' '}
            <span className="text-gradient">
              Your Growth
            </span>
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Everything you need to master development and become a better developer
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.id}
                className="group relative bg-gradient-to-br from-gray-900 to-black border-gray-800 hover:border-gray-600 transition-all duration-300 hover:shadow-xl hover:shadow-gray-900/50 overflow-hidden"
              >
                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-gray-700/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <CardHeader className="relative z-10">
                  {/* Icon */}
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${feature.color} mb-4 w-fit`}>
                    <Icon size={24} className="text-black" />
                  </div>
                  <CardTitle className="text-xl font-semibold text-white">{feature.title}</CardTitle>
                </CardHeader>
                
                <CardContent className="relative z-10">
                  <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                </CardContent>

                {/* Corner Accent */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-gray-600/10 to-transparent rounded-bl-full" />
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
