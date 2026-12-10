// src/components/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Heart, MapPin, ExternalLink, HelpCircle } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                FB
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                FINDBACK
              </span>
            </div>
            <p className="text-sm text-slate-400 font-medium italic">
              "Find it. Return it. Reunite."
            </p>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              A dedicated campus Lost & Found platform designed to help college students and campus communities report, track, claim, and safely reunite with their lost belongings.
            </p>
            <div className="flex items-center space-x-2 text-xs text-slate-400 pt-1">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              <span>Campus Network &bull; C. B. Patel Computer College</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  Browse All Items
                </Link>
              </li>
              <li>
                <Link to="/lost" className="text-slate-400 hover:text-white transition-colors">
                  Lost Items Directory
                </Link>
              </li>
              <li>
                <Link to="/found" className="text-slate-400 hover:text-white transition-colors">
                  Found Items Directory
                </Link>
              </li>
              <li>
                <Link to="/report/lost" className="text-slate-400 hover:text-white transition-colors">
                  Report a Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report/found" className="text-slate-400 hover:text-white transition-colors">
                  Report a Found Item
                </Link>
              </li>
            </ul>
          </div>

          {/* Project & Team */}
          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
              About Project
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/about" className="text-slate-400 hover:text-white transition-colors">
                  About FindBack
                </Link>
              </li>
              <li>
                <Link to="/about#team" className="text-slate-400 hover:text-white transition-colors">
                  Our Team (C. B. Patel Computer College)
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
                  Login to Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} FindBack. Campus Lost &amp; Found &bull; C. B. Patel Computer College.
          </p>
          <div className="flex items-center space-x-4 mt-3 sm:mt-0">
            <span>Built by Zeyad Shaikh, Himanshu &amp; Shivam</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
