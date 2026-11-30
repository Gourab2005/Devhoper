
const footerLinks = [
  {
    title: 'Product',
    links: ['Problems', 'Contests', 'Leaderboard', 'Pricing'],
  },
  {
    title: 'Company',
    links: ['About Us', 'Blog', 'Careers', 'Contact'],
  },
  {
    title: 'Resources',
    links: [ 'Community', 'FAQ'],
  },
  {
    title: 'Legal',
    links: ['Privacy'],
  },
];

const socialLinks = [
  {
    icon: 'fa-brands fa-linkedin-in',
    href: 'https://www.linkedin.com/company/devhoper-india/',
    label: 'LinkedIn',
  },
];

export default function Footer({ 
  onNavigate 
}: { 
  onNavigate: (view: 'home' | 'problems' | 'solve' | 'leaderboard' | 'faq' | 'privacy' | 'contests' | 'public-profile' | 'partnership') => void 
}) {
  return (
    <footer className="w-full bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <img src="https://res.cloudinary.com/dnivbb6tf/image/upload/f_auto,q_auto,w_1200,c_limit/D_brhpya.png" alt="Devhoper" className="h-8 w-8" />
                <span className="text-xl font-bold text-gradient">
                  Devhoper
                </span>
              </div>
              <p className="text-sm text-gray-400">
                Master development through real-world problems and competitive learning
              </p>
            </div>

            {/* Links Sections */}
            {footerLinks.map((section) => (
              <div key={section.title}>
                <h4 className="font-semibold text-white mb-4 text-sm">{section.title}</h4>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link}>
                      <a
                        href={link === 'Contact' ? 'mailto:gourab.sde@gmail.com' : '#'}
                        onClick={(e) => {
                          if (link === 'Contact') {
                            return;
                          }
                          e.preventDefault();
                          if (link === 'FAQ') onNavigate('faq');
                          if (link === 'Leaderboard') onNavigate('leaderboard');
                          if (link === 'Problems') onNavigate('problems');
                          if (link === 'Privacy') onNavigate('privacy');
                          if (link === 'Contests') onNavigate('contests');
                          if (link === 'Partnership') onNavigate('partnership');
                        }}
                        className="text-sm text-gray-400 hover:text-white transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              {/* Copyright */}
              <div className="text-sm text-gray-500">
                © 2026 Devhoper. All rights reserved.
              </div>

              {/* Social Links */}
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex items-center justify-center w-10 h-10 bg-zinc-900 hover:bg-blue-600 rounded-full text-gray-400 hover:text-white transition-all duration-300 border border-zinc-800 hover:border-blue-500 hover:-translate-y-1 shadow-lg"
                  >
                    <i className={social.icon}></i>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
