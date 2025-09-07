'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Youtube } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    politics: [
      { name: 'Politics', href: '/politics' },
      { name: 'Elections', href: '/politics/elections' },
      { name: 'Policy', href: '/politics/policy' },
      { name: 'Government', href: '/politics/government' }
    ],
    world: [
      { name: 'World', href: '/world' },
      { name: 'International', href: '/world/international' },
      { name: 'Conflicts', href: '/world/conflicts' },
      { name: 'Diplomacy', href: '/world/diplomacy' }
    ],
    economy: [
      { name: 'Economy', href: '/economy' },
      { name: 'Markets', href: '/economy/markets' },
      { name: 'Banking', href: '/economy/banking' },
      { name: 'Cryptocurrency', href: '/economy/crypto' }
    ],
    science: [
      { name: 'Science & Tech', href: '/science' },
      { name: 'AI & Machine Learning', href: '/science/ai' },
      { name: 'Space', href: '/science/space' },
      { name: 'Research', href: '/science/research' }
    ],
    business: [
      { name: 'Business', href: '/business' },
      { name: 'Startups', href: '/business/startups' },
      { name: 'Corporate', href: '/business/corporate' },
      { name: 'Finance', href: '/business/finance' }
    ],
    lifestyle: [
      { name: 'Lifestyle', href: '/lifestyle' },
      { name: 'Health', href: '/lifestyle/health' },
      { name: 'Culture', href: '/lifestyle/culture' },
      { name: 'Entertainment', href: '/lifestyle/entertainment' }
    ],
    travel: [
      { name: 'Travel', href: '/travel' },
      { name: 'Destinations', href: '/travel/destinations' },
      { name: 'Travel Tips', href: '/travel/tips' },
      { name: 'Adventure', href: '/travel/adventure' }
    ],
    climate: [
      { name: 'Climate', href: '/climate' },
      { name: 'Environment', href: '/climate/environment' },
      { name: 'Sustainability', href: '/climate/sustainability' },
      { name: 'Green Tech', href: '/climate/green-tech' }
    ],
    food: [
      { name: 'Food', href: '/food' },
      { name: 'Recipes', href: '/food/recipes' },
      { name: 'Nutrition', href: '/food/nutrition' },
      { name: 'Restaurants', href: '/food/restaurants' }
    ],
    sports: [
      { name: 'Sports', href: '/sports' },
      { name: 'Football', href: '/sports/football' },
      { name: 'Basketball', href: '/sports/basketball' },
      { name: 'Olympics', href: '/sports/olympics' }
    ]
  };

  const legalLinks = [
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'Copyright Policy', href: '/copyright' },
    { name: 'Site Index', href: '/sitemap' },
    { name: 'Accessibility', href: '/accessibility' },
    { name: 'Help', href: '/help' }
  ];

  const socialLinks = [
    { name: 'Facebook', href: 'https://facebook.com/newsletter', icon: Facebook },
    { name: 'Twitter', href: 'https://twitter.com/newsletter', icon: Twitter },
    { name: 'Instagram', href: 'https://instagram.com/newsletter', icon: Instagram },
    { name: 'LinkedIn', href: 'https://linkedin.com/company/newsletter', icon: Linkedin },
    { name: 'YouTube', href: 'https://youtube.com/newsletter', icon: Youtube }
  ];

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Newsletter Brand */}
        <div className="mb-12">
          <Link href="/" className="inline-block">
            <h2 className="text-2xl font-bold tracking-wider">NEWSLETTER</h2>
          </Link>
          <p className="mt-2 text-gray-400 max-w-md">
            Stay informed with the latest news from trusted sources worldwide. 
            Your reliable source for breaking news, politics, business, and more.
          </p>
        </div>

        {/* Links Grid - Matching Your Design */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-12">
          {/* Politics Column */}
          <div>
            <h3 className="text-white font-semibold mb-4">Politics</h3>
            <ul className="space-y-2">
              {footerLinks.politics.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* World Column */}
          <div>
            <h3 className="text-white font-semibold mb-4">World</h3>
            <ul className="space-y-2">
              {footerLinks.world.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Business & Economy */}
          <div>
            <h3 className="text-white font-semibold mb-4">Business</h3>
            <ul className="space-y-2">
              {footerLinks.business.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Science & Tech */}
          <div>
            <h3 className="text-white font-semibold mb-4">Science & Tech</h3>
            <ul className="space-y-2">
              {footerLinks.science.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Lifestyle & More */}
          <div>
            <h3 className="text-white font-semibold mb-4">Lifestyle</h3>
            <ul className="space-y-2">
              {footerLinks.lifestyle.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter Subscription */}
        <div className="border-t border-gray-800 pt-8 mb-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div>
              <h3 className="text-white font-semibold mb-4">Contact Us</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-gray-400 text-sm">news@newsletter.com</span>
                </div>
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-gray-400 text-sm">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="text-gray-400 text-sm">New York, NY 10001</span>
                </div>
              </div>
            </div>

            {/* Email Subscription */}
            <div>
              <h3 className="text-white font-semibold mb-4">Subscribe to Newsletter</h3>
              <p className="text-gray-400 text-sm mb-4">
                Get the latest news delivered to your inbox daily.
              </p>
              <form className="flex gap-2 flex-col sm:flex-row">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-md transition-colors"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="border-t border-gray-800 pt-8 mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex space-x-4">
              {socialLinks.map((social) => {
                const IconComponent = social.icon;
                return (
                  <Link
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-md"
                    aria-label={social.name}
                  >
                    <IconComponent className="w-5 h-5" />
                  </Link>
                );
              })}
            </div>
            <div className="text-gray-400 text-sm">
              Follow us for real-time updates
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar - Legal Links */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Legal Links */}
            <div className="flex flex-wrap justify-center md:justify-start gap-6">
              {legalLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-gray-400 hover:text-white transition-colors text-xs"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Copyright */}
            <div className="text-gray-400 text-xs">
              © {currentYear} Newsletter. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;