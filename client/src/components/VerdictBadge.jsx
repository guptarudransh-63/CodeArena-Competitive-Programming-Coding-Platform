import React from 'react';
import { CheckCircle2, XCircle, Clock, AlertTriangle, AlertOctagon, Loader2 } from 'lucide-react';

export const VerdictBadge = ({ verdict, showIcon = true, size = 'md' }) => {
  const getStyles = () => {
    switch (verdict) {
      case 'Accepted':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
        };
      case 'Wrong Answer':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          icon: <XCircle className="w-3.5 h-3.5 mr-1" />
        };
      case 'Time Limit Exceeded':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          icon: <Clock className="w-3.5 h-3.5 mr-1" />
        };
      case 'Memory Limit Exceeded':
        return {
          bg: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
          icon: <AlertTriangle className="w-3.5 h-3.5 mr-1" />
        };
      case 'Runtime Error':
        return {
          bg: 'bg-pink-500/10 border-pink-500/30 text-pink-400',
          icon: <AlertOctagon className="w-3.5 h-3.5 mr-1" />
        };
      case 'Compilation Error':
        return {
          bg: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
          icon: <AlertTriangle className="w-3.5 h-3.5 mr-1" />
        };
      case 'Judging':
        return {
          bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400 animate-pulse',
          icon: <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
        };
      case 'Pending':
      default:
        return {
          bg: 'bg-slate-500/10 border-slate-500/30 text-slate-400',
          icon: <Clock className="w-3.5 h-3.5 mr-1" />
        };
    }
  };

  const style = getStyles();
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  return (
    <span className={`inline-flex items-center rounded-md border font-mono ${style.bg} ${sizeClasses}`}>
      {showIcon && style.icon}
      {verdict}
    </span>
  );
};

export const DifficultyBadge = ({ difficulty }) => {
  const getStyles = () => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
      case 'Medium':
        return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
      case 'Hard':
        return 'bg-rose-500/10 border-rose-500/30 text-rose-400';
      default:
        return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${getStyles()}`}>
      {difficulty}
    </span>
  );
};
