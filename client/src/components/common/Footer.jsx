import React from 'react';
import { Link } from 'react-router-dom';
import { GitFork, Shield, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-forest-950 text-cream-200 pt-16 pb-12 border-t border-forest-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-forest-800">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-forest-800 text-gold-400 flex items-center justify-center">
                <GitFork className="w-5 h-5 rotate-180" />
              </div>
              <span className="font-serif font-bold text-2xl text-white">Digital Family</span>
            </div>
            <p className="text-sm text-cream-300/80 leading-relaxed">
              "Your family is more than names. It's a story that connects generations."
            </p>
            <div className="flex items-center gap-2 text-xs text-gold-400 font-medium">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Private & Secure by Design</span>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="font-serif font-semibold text-white text-base mb-4 tracking-wide">Platform</h4>
            <ul className="space-y-2.5 text-sm text-cream-300/70">
              <li>
                <Link to="/tree" className="hover:text-gold-300 transition-colors">
                  Interactive Family Tree
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-gold-300 transition-colors">
                  Find Registered Relatives
                </Link>
              </li>
              <li>
                <Link to="/requests" className="hover:text-gold-300 transition-colors">
                  Relationship Verification
                </Link>
              </li>
              <li>
                <a href="#roadmap" className="hover:text-gold-300 transition-colors">
                  Product Roadmap (V1 - V3)
                </a>
              </li>
            </ul>
          </div>

          {/* Product & Trust */}
          <div>
            <h4 className="font-serif font-semibold text-white text-base mb-4 tracking-wide">Privacy & Trust</h4>
            <ul className="space-y-2.5 text-sm text-cream-300/70">
              <li>
                <a href="#about" className="hover:text-gold-300 transition-colors">
                  About the Vision
                </a>
              </li>
              <li>
                <span className="hover:text-gold-300 cursor-pointer">
                  Data Confidentiality
                </span>
              </li>
              <li>
                <span className="hover:text-gold-300 cursor-pointer">
                  Protected Phone & Email Policy
                </span>
              </li>
              <li>
                <span className="hover:text-gold-300 cursor-pointer">
                  Terms of Service
                </span>
              </li>
            </ul>
          </div>

          {/* Quick Access */}
          <div>
            <h4 className="font-serif font-semibold text-white text-base mb-4 tracking-wide">Get Started</h4>
            <ul className="space-y-2.5 text-sm text-cream-300/70">
              <li>
                <Link to="/login" className="hover:text-gold-300 transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-gold-300 transition-colors">
                  Create Your Free Account
                </Link>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-gold-300 transition-colors">
                  How Mutual Verification Works
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-cream-400/60 gap-4">
          <p>© {new Date().getFullYear()} Digital Family Inc. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Designed with <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" /> for families across the globe.
          </p>
        </div>
      </div>
    </footer>
  );
};
