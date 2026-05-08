import { Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardFooter } from '../ui/card';

const testimonials = [
  {
    id: 1,
    name: 'Alex Kumar',
    role: 'Full Stack Developer',
    content:
      'Devhoper transformed my development skills. The AI feedback is incredibly helpful and the problems are so relevant to real work.',
    rating: 5,
  },
  {
    id: 2,
    name: 'Sarah Chen',
    role: 'Frontend Engineer',
    content:
      'The problem of the day feature keeps me engaged daily. I\'ve learned more in 3 months here than in a year of random practice.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Raj Patel',
    role: 'Backend Developer',
    content:
      'Competing in weekly contests has made me faster and more confident. The leaderboard keeps me motivated to improve.',
    rating: 5,
  },
];

export default function Testimonials() {
  return (
    <section className="w-full section-padding bg-transparent relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gray-600 rounded-full blur-3xl" />
      </div>

      <div className="container-center relative z-10">
        {/* Header */}
        <div className="text-center mb-16 w-full">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Loved by Developers{' '}
            <span className="text-gradient">
              Worldwide
            </span>
          </h2>
          <p className="text-lg text-gray-400">Join thousands who are mastering development</p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
          {testimonials.map((testimonial) => (
            <Card
              key={testimonial.id}
              className="bg-gradient-to-br from-gray-900 to-black border-gray-800 hover:border-gray-600 transition-all duration-300"
            >
              <CardHeader>
                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} size={18} className="fill-gray-400 text-gray-400" />
                  ))}
                </div>
              </CardHeader>
              
              <CardContent>
                <p className="text-gray-300 text-sm leading-relaxed">"{testimonial.content}"</p>
              </CardContent>

              <CardFooter className="flex flex-col items-start gap-1">
                <div className="font-semibold text-white">{testimonial.name}</div>
                <div className="text-sm text-gray-500">{testimonial.role}</div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
