import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Activity,
  Flame,
  CheckCircle2,
  Calendar,
  Layers,
  Code2,
  ChevronLeft,
  ArrowRight,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { DifficultyBadge } from '../components/VerdictBadge';

const DIFFICULTY_COLORS = {
  Easy: '#10b981',
  Medium: '#f59e0b',
  Hard: '#f43f5e'
};

const LANGUAGE_COLORS = ['#6366f1', '#06b6d4', '#ec4899', '#8b5cf6'];

export const Analytics = () => {
  const { username } = useParams();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/${username}/stats`);
        setStats(res.data.stats);
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [username]);

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Loading analytics dashboard...</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-[#0b0f19] text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">Analytics Not Found</h2>
        <Link to="/leaderboard" className="text-indigo-400 hover:underline">
          Back to Leaderboard
        </Link>
      </div>
    );
  }

  // Transform difficulty data for pie chart
  const difficultyData = [
    { name: 'Easy', value: stats.solved.easy || 0, color: DIFFICULTY_COLORS.Easy },
    { name: 'Medium', value: stats.solved.medium || 0, color: DIFFICULTY_COLORS.Medium },
    { name: 'Hard', value: stats.solved.hard || 0, color: DIFFICULTY_COLORS.Hard }
  ];

  // Transform language data
  const languageData = Object.entries(stats.languageStats || {})
    .filter(([_, count]) => count > 0)
    .map(([lang, count]) => ({
      name: lang === 'cpp' ? 'C++' : lang === 'python' ? 'Python' : lang === 'javascript' ? 'JavaScript' : 'Java',
      submissions: count
    }));

  // Transform topic data
  const topicData = Object.entries(stats.topicStats || {}).map(([topic, count]) => ({
    topic,
    solved: count
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link
            to={`/profile/${username}`}
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 mb-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to @{username}'s Profile</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <TrendingUp className="w-7 h-7 text-indigo-400" />
            <span>Coding Analytics & Progress</span>
          </h1>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2">
          <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold">Coding Streak</span>
            <span className="text-sm font-bold text-white font-mono">{stats.streak?.current || 0} Days</span>
          </div>
        </div>
      </div>

      {/* Row 1: Activity Heatmap / Timeline */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
        <h3 className="text-base font-bold text-white mb-1 flex items-center space-x-2">
          <Activity className="w-5 h-5 text-indigo-400" />
          <span>Submission Activity History</span>
        </h3>
        <p className="text-xs text-slate-400 mb-6">Submissions recorded over the past months</p>

        <div className="h-64 w-full">
          {stats.activityHeatmap?.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              No activity recorded in this period.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.activityHeatmap}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAccepted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    fontSize: '12px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Total Submissions"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorCount)"
                />
                <Area
                  type="monotone"
                  dataKey="acceptedCount"
                  name="Accepted"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAccepted)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Row 2: Difficulty Donut & Language Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        
        {/* Difficulty Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-1">Solved by Difficulty</h3>
          <p className="text-xs text-slate-400 mb-6">Distribution of solved algorithmic challenges</p>

          <div className="h-60 w-full flex items-center justify-center">
            {stats.solved.total === 0 ? (
              <span className="text-xs text-slate-500">No solved problems yet</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {difficultyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      fontSize: '12px'
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Language Usage */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-1">Programming Language Usage</h3>
          <p className="text-xs text-slate-400 mb-6">Submissions executed per language</p>

          <div className="h-60 w-full">
            {languageData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No submissions executed yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={languageData} layout="vertical">
                  <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="submissions" fill="#6366f1" radius={[0, 6, 6, 0]}>
                    {languageData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={LANGUAGE_COLORS[index % LANGUAGE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* Row 3: Recommended Practice Problems based on gaps */}
      {stats.recommendedProblems?.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white">Recommended Practice Next</h3>
              <p className="text-xs text-slate-400 mt-0.5">Unsolved problems tailored to expand your algorithmic breadth</p>
            </div>
            <Link to="/problems" className="text-xs text-indigo-400 hover:underline flex items-center space-x-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.recommendedProblems.map((prob) => (
              <Link
                key={prob._id}
                to={`/problems/${prob.slug}`}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-slate-500">#{prob.problemNumber}</span>
                    <DifficultyBadge difficulty={prob.difficulty} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">
                    {prob.title}
                  </h4>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{prob.acceptanceRate}% Acceptance</span>
                  <span className="text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform">Solve →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
