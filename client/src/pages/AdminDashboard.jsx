import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Cpu,
  Database,
  Users,
  Trophy,
  Code2,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Send,
  Loader2
} from 'lucide-react';
import api from '../services/api';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'createProblem', 'createContest'

  // Problem creation form state
  const [probTitle, setProbTitle] = useState('');
  const [probDifficulty, setProbDifficulty] = useState('Easy');
  const [probTags, setProbTags] = useState('Arrays, Hashing');
  const [probDesc, setProbDesc] = useState('');
  const [probInputFormat, setProbInputFormat] = useState('');
  const [probOutputFormat, setProbOutputFormat] = useState('');
  const [probConstraints, setProbConstraints] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [sampleOutput, setSampleOutput] = useState('');
  const [hiddenInput, setHiddenInput] = useState('');
  const [hiddenOutput, setHiddenOutput] = useState('');
  const [submittingProb, setSubmittingProb] = useState(false);
  const [probSuccess, setProbSuccess] = useState('');

  // Contest creation form state
  const [contestTitle, setContestTitle] = useState('');
  const [contestDesc, setContestDesc] = useState('');
  const [contestStart, setContestStart] = useState('');
  const [contestEnd, setContestEnd] = useState('');
  const [submittingContest, setSubmittingContest] = useState(false);
  const [contestSuccess, setContestSuccess] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [sRes, hRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/health')
      ]);
      setStats(sRes.data.stats);
      setHealth(hRes.data.health);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    setSubmittingProb(true);
    setProbSuccess('');

    try {
      const tagsArray = probTags.split(',').map(t => t.trim()).filter(Boolean);
      const payload = {
        title: probTitle,
        difficulty: probDifficulty,
        tags: tagsArray,
        description: probDesc,
        inputFormat: probInputFormat,
        outputFormat: probOutputFormat,
        constraints: probConstraints,
        sampleTestCases: [
          { input: sampleInput, output: sampleOutput, explanation: 'Sample test case 1' }
        ],
        hiddenTestCases: hiddenInput ? [
          { input: hiddenInput, output: hiddenOutput }
        ] : []
      };

      await api.post('/problems', payload);
      setProbSuccess('Problem created successfully in CodeArena database!');
      setProbTitle('');
      setProbDesc('');
      setProbInputFormat('');
      setProbOutputFormat('');
      setProbConstraints('');
      setSampleInput('');
      setSampleOutput('');
      setHiddenInput('');
      setHiddenOutput('');
      fetchAdminData();
    } catch (err) {
      alert('Problem creation failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingProb(false);
    }
  };

  const handleCreateContest = async (e) => {
    e.preventDefault();
    setSubmittingContest(true);
    setContestSuccess('');

    try {
      await api.post('/contests', {
        title: contestTitle,
        description: contestDesc,
        startTime: contestStart,
        endTime: contestEnd,
        problems: []
      });
      setContestSuccess('Contest scheduled and announced!');
      setContestTitle('');
      setContestDesc('');
      setContestStart('');
      setContestEnd('');
      fetchAdminData();
    } catch (err) {
      alert('Contest creation failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingContest(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Loading admin console...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <ShieldAlert className="w-7 h-7 text-indigo-400" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Platform governance, automated sandbox monitor, problems authoring, and contest coordination.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs text-slate-300 font-semibold flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 mb-8">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          System Overview & Sandbox
        </button>
        <button
          onClick={() => setActiveTab('createProblem')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'createProblem'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Add New Problem
        </button>
        <button
          onClick={() => setActiveTab('createContest')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'createContest'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Create Contest
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          
          {/* Sandbox Health Banner */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-bold text-white">Sandbox Execution Service</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {health?.status || 'Online'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Engine: <strong className="text-slate-200 uppercase">{health?.engine}</strong> • Latency: <strong className="text-emerald-400">{health?.latencyMs} ms</strong>
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-400 bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-xl">
              <div>Judge0 Configured: <strong className={health?.judge0Configured ? 'text-emerald-400' : 'text-slate-400'}>{health?.judge0Configured ? 'Yes' : 'No (Using Local Runner)'}</strong></div>
              <div className="text-slate-500 text-[11px] mt-0.5">{health?.message}</div>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Registered Users</span>
                <Users className="w-4 h-4 text-indigo-400" />
              </div>
              <span className="text-2xl font-extrabold text-white font-mono">{stats?.totalUsers || 0}</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Problems in Library</span>
                <Database className="w-4 h-4 text-cyan-400" />
              </div>
              <span className="text-2xl font-extrabold text-white font-mono">{stats?.totalProblems || 0}</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Total Submissions</span>
                <Code2 className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-2xl font-extrabold text-white font-mono">{stats?.totalSubmissions || 0}</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Contests Hosted</span>
                <Trophy className="w-4 h-4 text-amber-400" />
              </div>
              <span className="text-2xl font-extrabold text-white font-mono">{stats?.totalContests || 0}</span>
            </div>
          </div>

          {/* Verdict Distribution Breakdown */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4">Verdict Distribution</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { label: 'Accepted (AC)', count: stats?.verdictStats?.['Accepted'] || 0, color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
                { label: 'Wrong Answer (WA)', count: stats?.verdictStats?.['Wrong Answer'] || 0, color: 'text-rose-400 border-rose-500/30 bg-rose-500/10' },
                { label: 'Time Limit (TLE)', count: stats?.verdictStats?.['Time Limit Exceeded'] || 0, color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
                { label: 'Runtime Error (RE)', count: stats?.verdictStats?.['Runtime Error'] || 0, color: 'text-pink-400 border-pink-500/30 bg-pink-500/10' },
                { label: 'Compile Error (CE)', count: stats?.verdictStats?.['Compilation Error'] || 0, color: 'text-purple-400 border-purple-500/30 bg-purple-500/10' },
                { label: 'Internal Error (IE)', count: stats?.verdictStats?.['Internal Error'] || 0, color: 'text-slate-400 border-slate-700 bg-slate-800/40' }
              ].map((v) => (
                <div key={v.label} className={`p-4 rounded-xl border ${v.color}`}>
                  <span className="text-[11px] block text-slate-400">{v.label}</span>
                  <span className="text-xl font-bold font-mono mt-1 block">{v.count}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: Create Problem */}
      {activeTab === 'createProblem' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl max-w-3xl mx-auto">
          <h2 className="text-lg font-bold text-white mb-4">Author New Problem</h2>

          {probSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{probSuccess}</span>
            </div>
          )}

          <form onSubmit={handleCreateProblem} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Problem Title</label>
                <input
                  type="text"
                  value={probTitle}
                  onChange={(e) => setProbTitle(e.target.value)}
                  placeholder="e.g. Invert Binary Tree"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Difficulty</label>
                <select
                  value={probDifficulty}
                  onChange={(e) => setProbDifficulty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Tags (Comma-separated)</label>
              <input
                type="text"
                value={probTags}
                onChange={(e) => setProbTags(e.target.value)}
                placeholder="e.g. Arrays, Two Pointers, Dynamic Programming"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Description (Markdown)</label>
              <textarea
                value={probDesc}
                onChange={(e) => setProbDesc(e.target.value)}
                rows={4}
                placeholder="Problem statement and task description..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Input Format</label>
                <textarea
                  value={probInputFormat}
                  onChange={(e) => setProbInputFormat(e.target.value)}
                  rows={2}
                  placeholder="The first line contains..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Output Format</label>
                <textarea
                  value={probOutputFormat}
                  onChange={(e) => setProbOutputFormat(e.target.value)}
                  rows={2}
                  placeholder="Print the result..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Constraints</label>
              <input
                type="text"
                value={probConstraints}
                onChange={(e) => setProbConstraints(e.target.value)}
                placeholder="1 <= N <= 10^5"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            {/* Sample Test Case */}
            <div className="pt-2 border-t border-slate-800">
              <h4 className="font-bold text-white mb-2">Sample Test Case</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Sample Input</label>
                  <textarea
                    value={sampleInput}
                    onChange={(e) => setSampleInput(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 font-mono border border-slate-800 rounded-xl p-2 text-slate-200 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Sample Expected Output</label>
                  <textarea
                    value={sampleOutput}
                    onChange={(e) => setSampleOutput(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 font-mono border border-slate-800 rounded-xl p-2 text-emerald-400 focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Hidden Test Case */}
            <div className="pt-2 border-t border-slate-800">
              <h4 className="font-bold text-white mb-2">Hidden Evaluation Test Case (Edge Case)</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Hidden Input</label>
                  <textarea
                    value={hiddenInput}
                    onChange={(e) => setHiddenInput(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 font-mono border border-slate-800 rounded-xl p-2 text-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Hidden Expected Output</label>
                  <textarea
                    value={hiddenOutput}
                    onChange={(e) => setHiddenOutput(e.target.value)}
                    rows={2}
                    className="w-full bg-slate-950 font-mono border border-slate-800 rounded-xl p-2 text-emerald-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingProb}
              className="w-full py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50 mt-4 flex items-center justify-center space-x-2"
            >
              <span>{submittingProb ? 'Authoring Problem...' : 'Publish Problem'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Create Contest */}
      {activeTab === 'createContest' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl max-w-2xl mx-auto">
          <h2 className="text-lg font-bold text-white mb-4">Create New Contest</h2>

          {contestSuccess && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{contestSuccess}</span>
            </div>
          )}

          <form onSubmit={handleCreateContest} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Contest Title</label>
              <input
                type="text"
                value={contestTitle}
                onChange={(e) => setContestTitle(e.target.value)}
                placeholder="e.g. CodeArena Sprint #43"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Description</label>
              <textarea
                value={contestDesc}
                onChange={(e) => setContestDesc(e.target.value)}
                rows={3}
                placeholder="Describe the contest round rules, target audience, and prizes..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Start Time (ISO or Date)</label>
                <input
                  type="datetime-local"
                  value={contestStart}
                  onChange={(e) => setContestStart(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">End Time (ISO or Date)</label>
                <input
                  type="datetime-local"
                  value={contestEnd}
                  onChange={(e) => setContestEnd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submittingContest}
              className="w-full py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50 mt-4 flex items-center justify-center space-x-2"
            >
              <span>{submittingContest ? 'Scheduling Contest...' : 'Schedule Contest'}</span>
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
