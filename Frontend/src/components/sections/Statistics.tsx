import { Users, TrendingUp, Award, Clock } from 'lucide-react';

const stats = [
  {
    id: 1,
    icon: Users,
    value: '10,000+',
    label: 'Active Learners',
    description: 'Growing community of developers',
  },
  {
    id: 2,
    icon: TrendingUp,
    value: '500+',
    label: 'Curated Problems',
    description: 'Industry-vetted challenges',
  },
  {
    id: 3,
    icon: Award,
    value: '99%',
    label: 'Success Rate',
    description: 'Students achieve their goals',
  },
  {
    id: 4,
    icon: Clock,
    value: '24/7',
    label: 'AI Support',
    description: 'Always available assistance',
  },
];

export default function Statistics() {
  return (
    <section className="w-full section-padding bg-black relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-gray-600 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-gray-700 rounded-full blur-3xl" />
      </div>

      <div className="container-center relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 w-full">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.id} className="text-center">
                <div className="inline-flex p-4 bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-full mb-4">
                  <Icon size={24} className="text-gray-400" />
                </div>
                <div className="text-4xl font-bold bg-gradient-to-r from-gray-200 to-gray-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-lg font-semibold text-white mb-2">{stat.label}</div>
                <div className="text-sm text-gray-400">{stat.description}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
