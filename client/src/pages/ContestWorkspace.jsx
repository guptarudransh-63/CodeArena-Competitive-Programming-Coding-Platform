import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Trophy,
  Clock,
  Users,
  Award,
  AlertCircle,
  Bell,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { DifficultyBadge } from '../components/VerdictBadge';

export const ContestWorkspace = () => {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const socket = useSocket();

  const [contest, setContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activeTab, setActiveTab] = useState('problems'); // 'problems', 'leaderboard', 'announcements'
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchContest();
  }, [slug]);

  const fetchContest = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/contests/${slug}`);
      setContest(res.data.contest);
      if (res.data.contest._id) {
        fetchLeaderboard(res.data.contest._id);
      }
    } catch (err) {
      console.error('Failed to load contest:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async (contestId) => {
    try {
      const res = await api.get(`/contests/${contestId}/leaderboard`);
      setLeaderboard(res.data.leaderboard || []);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    }
  };

  // Join Contest socket room
  useEffect(() => {
    if (!socket || !contest?._id) return;

    socket.emit('join:contest', contest._id);

    socket.on('contest:submission', () => {
      fetchLeaderboard(contest._id);
    });

    socket.on('contest:announcement', (ann) => {
      setContest(prev => ({
        ...prev,
        announcements: [ann, ...(prev?.announcements || [])]
      }));
    });

    return () => {
      socket.emit('leave:contest', contest._id);
      socket.off('contest:submission');
      socket.off('contest:announcement');
    };
  }, [socket, contest?._id]);

  // Countdown timer calculation
  useEffect(() => {
    if (!contest) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const start = new Date(contest.startTime).getTime();
      const end = new Date(contest.endTime).getTime();

      let target = end;
      let label = 'Ends in: ';

      if (now < start) {
        target = start;
        label = 'Starts in: ';
      } else if (now > end) {
        setTimeLeft('Contest Ended');
        return clearInterval(interval);
      }

      const diff = Math.max(0, target - now);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(
        `${label} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [contest]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      alert('Please log in to register');
      return;
    }
    setRegistering(true);
    try {
      await api.post(`/contests/${contest._id}/register`);
      fetchContest();
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Loading contest workspace...</span>
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-[#0b0f19] text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">Contest Not Found</h2>
        <Link to="/contests" className="text-indigo-400 hover:underline">
          Back to contests list
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                  contest.status === 'running'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 animate-pulse'
                    : contest.status === 'upcoming'
                    ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {contest.status.toUpperCase()}
              </span>
              <span className="text-xs text-slate-400 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5" />
                <span>{contest.registeredCount} Participants</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {contest.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              {contest.description}
            </p>
          </div>

          {/* Countdown Clock Card */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center min-w-[220px]">
            <Clock className="w-5 h-5 text-indigo-400 mb-1" />
            <span className="text-xs text-slate-400 font-medium">Contest Timer</span>
            <span className="text-lg font-mono font-bold text-white mt-1">
              {timeLeft || 'Calculating...'}
            </span>
          </div>
        </div>

        {/* Status / Registration Row */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-6 text-slate-400">
            <div>
              <span className="text-slate-500">Duration: </span>
              <strong className="text-slate-200">{contest.durationMinutes} minutes</strong>
            </div>
            <div>
              <span className="text-slate-500">Rules: </span>
              <strong className="text-slate-200">ICPC Penalty (20m / WA)</strong>
            </div>
          </div>

          {contest.status === 'upcoming' && (
            <div>
              {contest.isRegistered ? (
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold flex items-center space-x-1">
                  <ShieldCheck className="w-4 h-4" />
                  <span>You are Registered</span>
                </span>
              ) : (
                <button
                  onClick={handleRegister}
                  disabled={registering}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all disabled:opacity-50"
                >
                  {registering ? 'Registering...' : 'Register for Contest'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 mb-6">
        <button
          onClick={() => setActiveTab('problems')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'problems'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Problems ({contest.problems?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'leaderboard'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Scoreboard / Standings ({leaderboard.length})
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-4 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'announcements'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Announcements ({contest.announcements?.length || 0})
        </button>
      </div>

      {/* Tab 1: Problems */}
      {activeTab === 'problems' && (
        <div className="space-y-4">
          {contest.status === 'upcoming' && !user?.role === 'admin' ? (
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-400">
              Problem statements are sealed and will be unlocked automatically when the contest begins.
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-950/80 text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center">#</th>
                    <th className="py-3.5 px-4">Problem Name</th>
                    <th className="py-3.5 px-4 w-32">Difficulty</th>
                    <th className="py-3.5 px-4 w-28 text-right">Points</th>
                    <th className="py-3.5 pr-4 pl-2 text-right">Solve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {contest.problems?.map((p, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const prob = p.problem;
                    return (
                      <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-indigo-400 text-center font-mono">
                          {letter}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-200">
                          {prob?.title || `Problem ${letter}`}
                        </td>
                        <td className="py-3.5 px-4">
                          {prob?.difficulty && <DifficultyBadge difficulty={prob.difficulty} />}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-400 text-right">
                          {p.points} pts
                        </td>
                        <td className="py-3.5 pr-4 pl-2 text-right">
                          {prob?.slug ? (
                            <Link
                              to={`/problems/${prob.slug}`}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-xs inline-flex items-center space-x-1"
                            >
                              <span>Open</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          ) : (
                            <span className="text-slate-500 text-xs">Locked</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Scoreboard */}
      {activeTab === 'leaderboard' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[11px] font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 w-16 text-center">Rank</th>
                  <th className="py-3.5 px-4">Competitor</th>
                  <th className="py-3.5 px-4 text-center">Score</th>
                  <th className="py-3.5 px-4 text-center">Penalty</th>
                  {contest.problems?.map((_, idx) => (
                    <th key={idx} className="py-3.5 px-2 text-center w-16">
                      {String.fromCharCode(65 + idx)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={5 + (contest.problems?.length || 0)} className="py-12 text-center text-slate-500">
                      No submissions scored yet. The scoreboard will update in real time when participants submit.
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((entry) => {
                    const isCurrentUser = user && (user.id || user._id) === entry.userId;
                    return (
                      <tr
                        key={entry.userId}
                        className={`transition-colors ${
                          isCurrentUser ? 'bg-indigo-950/30 font-semibold' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center font-bold text-slate-300 font-mono">
                          {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : entry.rank}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-2">
                            <img
                              src={entry.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=CodeArena'}
                              alt={entry.username}
                              className="w-5 h-5 rounded-full bg-slate-800"
                            />
                            <Link
                              to={`/profile/${entry.username}`}
                              className="text-slate-200 hover:text-indigo-400 font-medium"
                            >
                              {entry.username}
                            </Link>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold font-mono text-emerald-400">
                          {entry.score}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono text-xs text-slate-400">
                          {entry.penalty}m
                        </td>

                        {/* Problems Solved Columns */}
                        {contest.problems?.map((p, idx) => {
                          const probId = p.problem?._id || p.problem;
                          const probStat = entry.problems?.[probId];
                          return (
                            <td key={idx} className="py-3.5 px-2 text-center text-xs font-mono">
                              {probStat?.solved ? (
                                <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                                  +{probStat.attempts > 1 ? probStat.attempts - 1 : ''}
                                </span>
                              ) : probStat?.attempts > 0 ? (
                                <span className="inline-block px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[11px]">
                                  -{probStat.attempts}
                                </span>
                              ) : (
                                <span className="text-slate-700">·</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Announcements */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          {contest.announcements?.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-500">
              No contest announcements broadcast yet.
            </div>
          ) : (
            contest.announcements.map((ann, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-sm font-bold text-white flex items-center space-x-1.5">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>{ann.title}</span>
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    {new Date(ann.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{ann.message}</p>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};
