import React from 'react';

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
    links: ['Docs', 'Guides', 'Community', 'FAQ'],
  },
  {
    title: 'Legal',
    links: ['Privacy', 'Terms', 'Security', 'Cookies'],
  },
];

const socialLinks = [
  { name: 'GitHub', href: '#', label: 'GitHub' },
  { name: 'Twitter', href: '#', label: 'Twitter' },
  { name: 'LinkedIn', href: '#', label: 'LinkedIn' },
  { name: 'Email', href: '#', label: 'Email' },
];

export default function Footer() {
  return (
    <footer className="w-full bg-black border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
            {/* Brand Section */}
            <div className="lg:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <img src="/D.png" alt="Devhoper" className="h-8 w-8" />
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
                        href="#"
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
                © 2024 Devhoper. All rights reserved.
              </div>

              {/* Social Links */}
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="inline-flex p-2 bg-gray-900 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-all duration-300 text-sm font-medium"
                  >
                    {social.name}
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
