import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  CheckCircle2,
  Circle,
  Bookmark,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Terminal,
  Zap,
  Tag
} from 'lucide-react';
import api from '../services/api';
import { DifficultyBadge } from '../components/VerdictBadge';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'All',
  'Arrays',
  'Strings',
  'Hashing',
  'Dynamic Programming',
  'Stacks and Queues',
  'Binary Search',
  'Two Pointers',
  'Greedy Algorithms',
  'Trees',
  'Graphs'
];

export const ProblemsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, toggleBookmark } = useAuth();

  const [problems, setProblems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters state
  const searchQuery = searchParams.get('q') || '';
  const difficulty = searchParams.get('difficulty') || 'All';
  const tag = searchParams.get('tag') || 'All';
  const status = searchParams.get('status') || 'All';
  const sortBy = searchParams.get('sortBy') || 'problemNumber';
  const order = searchParams.get('order') || 'asc';

  useEffect(() => {
    fetchProblems();
  }, [searchParams, page]);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (difficulty !== 'All') params.append('difficulty', difficulty);
      if (tag !== 'All') params.append('tag', tag);
      if (status !== 'All') params.append('status', status.toLowerCase());
      params.append('sortBy', sortBy);
      params.append('order', order);
      params.append('page', page);
      params.append('limit', 15);

      const res = await api.get(`/problems?${params.toString()}`);
      setProblems(res.data.problems || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to fetch problems:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === 'All' || !value) {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setPage(1);
    setSearchParams(newParams);
  };

  const handleBookmarkClick = async (e, problemId) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleBookmark(problemId);
  };

  const isBookmarked = (problemId) => {
    if (!user || !user.bookmarks) return false;
    return user.bookmarks.some(b => (b._id || b) === problemId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <Terminal className="w-7 h-7 text-indigo-400" />
            <span>Problem Library</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse and practice algorithmic challenges curated for technical interviews and competitive rounds.
          </p>
        </div>

        {user && (
          <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 self-start md:self-auto">
            <span className="text-xs text-slate-400">Your Progress:</span>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
              {user.solvedCount || 0} Solved
            </span>
          </div>
        )}
      </div>

      {/* Categories Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => updateFilter('tag', cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              (cat === 'All' && tag === 'All') || tag === cat
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 font-semibold'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filters & Search Row */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="w-full md:w-72 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => updateFilter('q', e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          
          {/* Difficulty */}
          <select
            value={difficulty}
            onChange={(e) => updateFilter('difficulty', e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          {/* Status (if logged in) */}
          {user && (
            <select
              value={status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Statuses</option>
              <option value="solved">Solved</option>
              <option value="unsolved">Unsolved</option>
            </select>
          )}

          {/* Sort By */}
          <select
            value={`${sortBy}-${order}`}
            onChange={(e) => {
              const [s, o] = e.target.value.split('-');
              const newParams = new URLSearchParams(searchParams);
              newParams.set('sortBy', s);
              newParams.set('order', o);
              setSearchParams(newParams);
            }}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="problemNumber-asc">Number (Asc)</option>
            <option value="problemNumber-desc">Number (Desc)</option>
            <option value="acceptanceRate-desc">Acceptance Rate (High-Low)</option>
            <option value="acceptanceRate-asc">Acceptance Rate (Low-High)</option>
            <option value="title-asc">Title (A-Z)</option>
          </select>

        </div>

      </div>

      {/* Problems Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 pl-4 pr-2 w-12 text-center">Status</th>
                <th className="py-3.5 px-4 w-16">#</th>
                <th className="py-3.5 px-4">Title</th>
                <th className="py-3.5 px-4 w-28">Difficulty</th>
                <th className="py-3.5 px-4 w-36">Acceptance</th>
                <th className="py-3.5 px-4 hidden lg:table-cell">Tags</th>
                <th className="py-3.5 pr-4 pl-2 w-12 text-center">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    Loading problems from CodeArena database...
                  </td>
                </tr>
              ) : problems.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    No problems match the current filter criteria.
                  </td>
                </tr>
              ) : (
                problems.map((prob) => (
                  <tr
                    key={prob._id}
                    className="hover:bg-slate-800/40 transition-colors group"
                  >
                    {/* Solved Status */}
                    <td className="py-3.5 pl-4 pr-2 text-center">
                      {prob.isSolved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-600 mx-auto" />
                      )}
                    </td>

                    {/* Problem Number */}
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-xs">
                      {prob.problemNumber}
                    </td>

                    {/* Title */}
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/problems/${prob.slug}`}
                        className="font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors flex items-center space-x-1.5"
                      >
                        <span>{prob.title}</span>
                      </Link>
                    </td>

                    {/* Difficulty */}
                    <td className="py-3.5 px-4">
                      <DifficultyBadge difficulty={prob.difficulty} />
                    </td>

                    {/* Acceptance */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-500 h-full rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, prob.acceptanceRate || 0))}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-slate-400">
                          {prob.acceptanceRate ? `${prob.acceptanceRate}%` : '—'}
                        </span>
                      </div>
                    </td>

                    {/* Tags */}
                    <td className="py-3.5 px-4 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {prob.tags?.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700/60"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Bookmark */}
                    <td className="py-3.5 pr-4 pl-2 text-center">
                      <button
                        onClick={(e) => handleBookmarkClick(e, prob._id)}
                        className="text-slate-500 hover:text-amber-400 p-1 transition-colors"
                        title="Bookmark Problem"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${
                            isBookmarked(prob._id) ? 'fill-amber-400 text-amber-400' : ''
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400">
            <div>
              Showing {problems.length} of {total} problems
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
