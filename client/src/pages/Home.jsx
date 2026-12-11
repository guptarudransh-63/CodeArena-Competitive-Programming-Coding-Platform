import React from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  Trophy,
  Zap,
  Code2,
  Cpu,
  Flame,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Layers,
  ShieldCheck
} from 'lucide-react';

export const Home = () => {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.25),rgba(255,255,255,0))] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto">
            
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
              <Zap className="w-3.5 h-3.5" />
              <span>Next-Gen Competitive Programming & Automated Judge</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
              Master Algorithms with{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-indigo-300 bg-clip-text text-transparent">
                Real Sandbox Execution
              </span>
            </h1>

            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              CodeArena is an elite competitive programming platform. Write code in Monaco Editor, execute in secure sandboxed environments, compete in live contests, and accelerate your engineering skills.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/problems"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all transform hover:-translate-y-0.5"
              >
                <span>Explore Problem Library</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contests"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center space-x-2 transition-all"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Join Live Contests</span>
              </Link>
            </div>

            {/* Quick Demo Credentials Banner */}
            <div className="mt-8 p-3 rounded-lg bg-slate-900/60 border border-slate-800 max-w-xl mx-auto text-xs text-slate-400 flex flex-wrap items-center justify-center gap-3">
              <span className="font-semibold text-slate-300">Quick Demo:</span>
              <span>Admin: <strong className="text-indigo-400">admin</strong> / <strong className="text-slate-300">Admin@CodeArena2025!</strong></span>
              <span>•</span>
              <span>User: <strong className="text-indigo-400">tourist_alex</strong> / <strong className="text-slate-300">Password123!</strong></span>
            </div>

          </div>

          {/* Interactive Code Preview Card */}
          <div className="mt-16 max-w-4xl mx-auto rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                <span className="ml-2 text-xs font-mono text-slate-400">solution.cpp — C++17</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded">
                  Verdict: Accepted (AC)
                </span>
                <span className="text-xs font-mono text-slate-400">18 ms • 3.2 MB</span>
              </div>
            </div>
            <div className="p-4 sm:p-6 font-mono text-xs sm:text-sm text-slate-300 bg-[#090d16] overflow-x-auto leading-relaxed">
              <p className="text-purple-400">#include &lt;iostream&gt;</p>
              <p className="text-purple-400">#include &lt;vector&gt;</p>
              <p className="text-purple-400">#include &lt;unordered_map&gt;</p>
              <p className="text-blue-400">using namespace <span className="text-slate-100">std;</span></p>
              <br />
              <p><span className="text-blue-400">int</span> <span className="text-amber-300">main</span>() &#123;</p>
              <p className="pl-4 text-slate-400">// Two Sum — O(N) Hash Map Solution</p>
              <p className="pl-4">unordered_map&lt;<span className="text-blue-400">int</span>, <span className="text-blue-400">int</span>&gt; seen;</p>
              <p className="pl-4"><span className="text-purple-400">for</span> (<span className="text-blue-400">int</span> i = <span className="text-orange-400">0</span>; i &lt; n; i++) &#123;</p>
              <p className="pl-8"><span className="text-blue-400">int</span> complement = target - nums[i];</p>
              <p className="pl-8"><span className="text-purple-400">if</span> (seen.count(complement)) &#123;</p>
              <p className="pl-12">cout &lt;&lt; seen[complement] &lt;&lt; <span className="text-emerald-300">" "</span> &lt;&lt; i &lt;&lt; endl;</p>
              <p className="pl-12"><span className="text-purple-400">return</span> <span className="text-orange-400">0</span>;</p>
              <p className="pl-8">&#125;</p>
              <p className="pl-8">seen[nums[i]] = i;</p>
              <p className="pl-4">&#125;</p>
              <p className="pl-4"><span className="text-purple-400">return</span> <span className="text-orange-400">0</span>;</p>
              <p>&#125;</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-16 bg-[#080c14] border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Engineered for Competitive Programmers
            </h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">
              Every detail built to LeetCode and Codeforces standards with zero simulations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-indigo-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Real Sandbox Judge</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Submissions execute in genuine isolated sandbox containers with CPU timeouts, memory caps, and multi-language compilation (C++, Python 3, Java, JS).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-indigo-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Timed Live Contests</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Register for scheduled algorithmic contests. Real-time ICPC penalty calculations, live countdowns, and instant scoreboard updates via WebSockets.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-indigo-500/40 transition-all">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Coding Analytics & Heatmaps</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Track personal streaks, topic proficiency, submission heatmaps, language distribution, and unlock achievement badges as you progress.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Topics Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Popular Topic Tracks</h2>
              <p className="text-slate-400 text-sm mt-1">Target your interview preparation and competitive algorithm gaps.</p>
            </div>
            <Link to="/problems" className="mt-4 md:mt-0 text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1">
              <span>View All 16 Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { name: 'Arrays', count: '10+ problems', icon: Layers },
              { name: 'Dynamic Programming', count: '8+ problems', icon: Flame },
              { name: 'Strings', count: '9+ problems', icon: Code2 },
              { name: 'Stacks & Queues', count: '6+ problems', icon: Terminal },
              { name: 'Two Pointers', count: '5+ problems', icon: Cpu },
              { name: 'Binary Search', count: '7+ problems', icon: ShieldCheck }
            ].map((topic) => {
              const Icon = topic.icon;
              return (
                <Link
                  key={topic.name}
                  to={`/problems?tag=${encodeURIComponent(topic.name)}`}
                  className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 transition-all group"
                >
                  <Icon className="w-5 h-5 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
                  <h4 className="font-semibold text-sm text-slate-200">{topic.name}</h4>
                  <p className="text-[11px] text-slate-500 mt-1">{topic.count}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
};
