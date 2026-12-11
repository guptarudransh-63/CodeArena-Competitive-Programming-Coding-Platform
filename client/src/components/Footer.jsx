import React from 'react';
import { Terminal, Shield, Zap, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-800 bg-[#070a12] text-slate-400 text-xs py-8 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="font-bold text-slate-200">CodeArena</span>
          <span className="text-slate-600">|</span>
          <span>Competitive Programming Platform</span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-300">Sandbox Judge: Online</span>
          </div>
          <span className="text-slate-600">•</span>
          <div className="flex items-center space-x-1">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>Isolated Runner</span>
          </div>
        </div>

        <div className="text-slate-500">
          Crafted for high-performance algorithm mastery.
        </div>
      </div>
    </footer>
  );
};
