import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Activity, Flame, ChevronLeft, ChevronRight, Award, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [page]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/leaderboard?page=${page}&limit=25`);
      setLeaderboard(res.data.leaderboard || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRankBadge = (rank) => {
    if (rank === 1) return <span className="text-xl">🥇</span>;
    if (rank === 2) return <span className="text-xl">🥈</span>;
    if (rank === 3) return <span className="text-xl">🥉</span>;
    return <span className="font-mono font-bold text-slate-400">#{rank}</span>;
  };

  const getRatingColor = (rating) => {
    if (rating >= 2100) return 'text-rose-400 font-extrabold'; // Grandmaster
    if (rating >= 1900) return 'text-amber-400 font-bold'; // Master
    if (rating >= 1600) return 'text-purple-400 font-semibold'; // Candidate Master
    if (rating >= 1400) return 'text-blue-400 font-medium'; // Specialist
    return 'text-emerald-400'; // Pupil
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
          <Activity className="w-7 h-7 text-indigo-400" />
          <span>Global Leaderboard</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Worldwide competitive programmer rankings based on contest performance, solved problems, and algorithm mastery.
        </p>
      </div>

      {/* Table Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 w-16 text-center">Rank</th>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4 text-center">Rating</th>
                <th className="py-3.5 px-4 text-center">Problems Solved</th>
                <th className="py-3.5 px-4 text-center">Acceptance Rate</th>
                <th className="py-3.5 px-4 text-center">Streak</th>
                <th className="py-3.5 pr-4 pl-2 text-right">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400 mx-auto mb-2" />
                    <span>Loading global rankings...</span>
                  </td>
                </tr>
              ) : leaderboard.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    No ranked users found.
                  </td>
                </tr>
              ) : (
                leaderboard.map((item) => {
                  const isCurrent = user && (user.id || user._id) === item._id;
                  return (
                    <tr
                      key={item._id}
                      className={`transition-colors ${
                        isCurrent ? 'bg-indigo-950/30 font-semibold' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      {/* Rank */}
                      <td className="py-3.5 px-4 text-center">
                        {getRankBadge(item.rank)}
                      </td>

                      {/* User */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={item.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=CodeArena'}
                            alt={item.username}
                            className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700"
                          />
                          <div>
                            <Link
                              to={`/profile/${item.username}`}
                              className="font-bold text-slate-200 hover:text-indigo-400 flex items-center space-x-1"
                            >
                              <span>{item.username}</span>
                              {isCurrent && (
                                <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 ml-1">
                                  You
                                </span>
                              )}
                            </Link>
                          </div>
                        </div>
                      </td>

                      {/* Rating */}
                      <td className={`py-3.5 px-4 text-center font-mono text-sm ${getRatingColor(item.rating)}`}>
                        {item.rating}
                      </td>

                      {/* Solved Count */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-200">
                        {item.solvedCount}
                      </td>

                      {/* Acceptance Rate */}
                      <td className="py-3.5 px-4 text-center font-mono text-xs text-slate-300">
                        {item.acceptanceRate}%
                      </td>

                      {/* Streak */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono font-bold">
                          <Flame className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{item.streak?.current || 0}d</span>
                        </div>
                      </td>

                      {/* Badges */}
                      <td className="py-3.5 pr-4 pl-2 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          {item.badges?.slice(0, 2).map((b, bIdx) => (
                            <span
                              key={bIdx}
                              title={`${b.name}: ${b.description}`}
                              className="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700 text-slate-300"
                            >
                              {b.name}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-400">
            <div>
              Showing {leaderboard.length} of {total} competitors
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
