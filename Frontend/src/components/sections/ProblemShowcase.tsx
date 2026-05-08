import { Code2, Cpu, Database, Layers } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const categories = [
  {
    id: 1,
    name: 'Frontend',
    icon: Layers,
    color: 'from-blue-400 to-indigo-500',
    problems: 128,
    description: 'React, Vue, Angular, CSS, Performance',
  },
  {
    id: 2,
    name: 'Backend',
    icon: Cpu,
    color: 'from-purple-400 to-pink-500',
    problems: 156,
    description: 'Node.js, Python, Java, APIs',
  },
  {
    id: 3,
    name: 'DevOps & Deployment',
    icon: Code2,
    color: 'from-emerald-400 to-teal-500',
    problems: 92,
    description: 'Docker, Kubernetes, CI/CD, Cloud',
  },
  {
    id: 4,
    name: 'Databases',
    icon: Database,
    color: 'from-amber-400 to-orange-500',
    problems: 84,
    description: 'SQL, NoSQL, Optimization, Design',
  },
];

interface ProblemShowcaseProps {
  onNavigate: (view: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests') => void;
}

export default function ProblemShowcase({ onNavigate }: ProblemShowcaseProps) {
  return (
    <section id="problems" className="w-full section-padding bg-transparent relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-gray-600 rounded-full blur-3xl" />
      </div>

      <div className="container-center relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 w-full">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            500+ Development
            <span className="block text-gradient">
              Problems Across Categories
            </span>
          </h2>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Solve problems from frontend to DevOps, all curated by industry experts
          </p>
        </div>

        {/* Categories Grid */}
        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Card
                key={category.id}
                className="group relative bg-gradient-to-br from-gray-900 to-black border-gray-800 hover:border-gray-600 transition-all duration-300 overflow-hidden"
              >
                <CardHeader>
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${category.color} mb-4 w-fit`}>
                    <Icon size={20} className="text-black" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-white">{category.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-400 mb-4">{category.description}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-gray-200">{category.problems}</span>
                    <span className="text-xs text-gray-500">problems</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div> */}

        {/* CTA */}
        <div className="text-center">
          <Button
            size="lg"
            variant="outline"
            onClick={() => onNavigate('problems')}
            className="text-white border-gray-700 hover:border-gray-500 hover:bg-gray-900/50"
          >
            Browse All Problems
          </Button>
        </div>
      </div>
    </section>
  );
}
