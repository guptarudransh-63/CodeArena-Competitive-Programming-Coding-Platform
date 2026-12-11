import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Code2, Filter, ChevronLeft, ChevronRight, Clock, Cpu, User } from 'lucide-react';
import api from '../services/api';
import { VerdictBadge } from '../components/VerdictBadge';
import { useAuth } from '../context/AuthContext';

export const SubmissionsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [submissions, setSubmissions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const verdict = searchParams.get('verdict') || 'All';
  const language = searchParams.get('language') || 'All';
  const onlyMe = searchParams.get('onlyMe') === 'true';

  useEffect(() => {
    fetchSubmissions();
  }, [searchParams, page]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (verdict !== 'All') params.append('verdict', verdict);
      if (language !== 'All') params.append('language', language);
      if (onlyMe && user) params.append('userId', user.id || user._id);
      params.append('page', page);
      params.append('limit', 15);

      const res = await api.get(`/submissions?${params.toString()}`);
      setSubmissions(res.data.submissions || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to load submissions:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'All' || !value || value === false) {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setPage(1);
    setSearchParams(newParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <Code2 className="w-7 h-7 text-indigo-400" />
            <span>Submission Feed</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time feed of code evaluated across the CodeArena sandbox judge engine.
          </p>
        </div>

        {user && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => updateFilter('onlyMe', !onlyMe)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                onlyMe
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              {onlyMe ? 'Showing My Submissions' : 'Show Only My Submissions'}
            </button>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6 flex flex-wrap items-center gap-3">
        
        {/* Verdict Filter */}
        <select
          value={verdict}
          onChange={(e) => updateFilter('verdict', e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
        >
          <option value="All">All Verdicts</option>
          <option value="Accepted">Accepted (AC)</option>
          <option value="Wrong Answer">Wrong Answer (WA)</option>
          <option value="Time Limit Exceeded">Time Limit Exceeded (TLE)</option>
          <option value="Memory Limit Exceeded">Memory Limit Exceeded (MLE)</option>
          <option value="Runtime Error">Runtime Error (RE)</option>
          <option value="Compilation Error">Compilation Error (CE)</option>
        </select>

        {/* Language Filter */}
        <select
          value={language}
          onChange={(e) => updateFilter('language', e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
        >
          <option value="All">All Languages</option>
          <option value="python">Python 3</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
          <option value="javascript">JavaScript</option>
        </select>

      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Problem</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Verdict</th>
                <th className="py-3.5 px-4">Language</th>
                <th className="py-3.5 px-4">Runtime</th>
                <th className="py-3.5 px-4">Memory</th>
                <th className="py-3.5 px-4">Submitted At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    Loading submissions...
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    No submissions found.
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-800/40 transition-colors">
                    
                    {/* Problem */}
                    <td className="py-3.5 px-4 font-semibold text-slate-200">
                      <Link
                        to={`/problems/${sub.problem?.slug}`}
                        className="hover:text-indigo-400 transition-colors"
                      >
                        {sub.problem?.problemNumber}. {sub.problem?.title}
                      </Link>
                    </td>

                    {/* User */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <img
                          src={sub.user?.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=CodeArena'}
                          alt={sub.user?.username}
                          className="w-5 h-5 rounded-full bg-slate-800"
                        />
                        <Link
                          to={`/profile/${sub.user?.username}`}
                          className="text-slate-300 hover:text-white font-medium"
                        >
                          {sub.user?.username}
                        </Link>
                      </div>
                    </td>

                    {/* Verdict */}
                    <td className="py-3.5 px-4">
                      <Link to={`/submissions/${sub._id}`}>
                        <VerdictBadge verdict={sub.verdict} size="sm" />
                      </Link>
                    </td>

                    {/* Language */}
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                      {sub.language.toUpperCase()}
                    </td>

                    {/* Runtime */}
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                      {sub.executionTime} ms
                    </td>

                    {/* Memory */}
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                      {Math.round(sub.memory || 0)} KB
                    </td>

                    {/* Time */}
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {new Date(sub.createdAt).toLocaleDateString()} {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400">
            <div>
              Showing {submissions.length} of {total} submissions
            </div>
            <div className="flex items-center space-x-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 text-slate-300 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 font-mono text-xs text-slate-200">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="p-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 text-slate-300 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
