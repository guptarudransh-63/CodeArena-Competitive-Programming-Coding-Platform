import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Clock, Calendar, Users, ArrowRight, ShieldCheck, Flame, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const ContestsList = () => {
  const { user, isAuthenticated } = useAuth();
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState(null);

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/contests');
      setContests(res.data.contests || []);
    } catch (err) {
      console.error('Failed to load contests:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (contestId) => {
    if (!isAuthenticated) {
      alert('Please log in to register for contests');
      return;
    }
    setRegisteringId(contestId);
    try {
      await api.post(`/contests/${contestId}/register`);
      fetchContests();
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegisteringId(null);
    }
  };

  const runningContests = contests.filter(c => c.status === 'running');
  const upcomingContests = contests.filter(c => c.status === 'upcoming');
  const endedContests = contests.filter(c => c.status === 'ended');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
          <Trophy className="w-7 h-7 text-amber-400" />
          <span>Competitive Contests</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Compete in scheduled rounds, climb the global ranking, and test your problem solving speed under time pressure.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-500 flex items-center justify-center space-x-2">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
          <span>Loading contests...</span>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Running Contests */}
          {runningContests.length > 0 && (
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <h2 className="text-lg font-bold text-white flex items-center space-x-1.5">
                  <Flame className="w-5 h-5 text-emerald-400" />
                  <span>Live Now — Active Contests</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {runningContests.map((c) => (
                  <div
                    key={c._id}
                    className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/40 border border-emerald-500/40 shadow-xl relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-extrabold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Live Contest
                      </span>
                      <span className="text-xs text-slate-400 flex items-center space-x-1">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span>{c.registeredCount} Participants</span>
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-white mb-2">{c.title}</h3>
                    <p className="text-xs text-slate-300 mb-6 line-clamp-2 leading-relaxed">
                      {c.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                      <div className="text-xs text-slate-400 flex items-center space-x-1.5">
                        <Clock className="w-4 h-4 text-emerald-400" />
                        <span>Ends at: {new Date(c.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      <Link
                        to={`/contests/${c.slug}`}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-white text-xs flex items-center space-x-1.5 shadow-lg shadow-emerald-600/30 transition-all"
                      >
                        <span>Enter Arena</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Contests */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              <span>Upcoming Scheduled Rounds</span>
            </h2>

            {upcomingContests.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-500">
                No upcoming contests scheduled at the moment.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingContests.map((c) => (
                  <div
                    key={c._id}
                    className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-xl"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                        {c.durationMinutes} Minutes
                      </span>
                      <span className="text-xs text-slate-400 flex items-center space-x-1">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <span>{c.registeredCount} Registered</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">{c.title}</h3>
                    <p className="text-xs text-slate-400 mb-6 line-clamp-2 leading-relaxed">
                      {c.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
                      <div className="text-slate-400 flex items-center space-x-1.5">
                        <Calendar className="w-4 h-4 text-indigo-400" />
                        <span>{new Date(c.startTime).toLocaleDateString()} at {new Date(c.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      {c.isRegistered ? (
                        <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold flex items-center space-x-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Registered</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleRegister(c._id)}
                          disabled={registeringId === c._id}
                          className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all disabled:opacity-50"
                        >
                          {registeringId === c._id ? 'Registering...' : 'Register'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past / Ended Contests */}
          <div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <Clock className="w-5 h-5 text-slate-500" />
              <span>Past Contests & Virtual Practice</span>
            </h2>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-950/80 text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4">Contest</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Duration</th>
                      <th className="py-3.5 px-4">Participants</th>
                      <th className="py-3.5 pr-4 pl-2 text-right">Scoreboard</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans">
                    {endedContests.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-slate-200">
                          <Link to={`/contests/${c.slug}`} className="hover:text-indigo-400">
                            {c.title}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-400">
                          {new Date(c.startTime).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-400">
                          {c.durationMinutes} mins
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-400">
                          {c.registeredCount}
                        </td>
                        <td className="py-3.5 pr-4 pl-2 text-right">
                          <Link
                            to={`/contests/${c.slug}`}
                            className="text-xs font-semibold text-indigo-400 hover:underline"
                          >
                            View Results →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
