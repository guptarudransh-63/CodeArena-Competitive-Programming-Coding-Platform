import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  User as UserIcon,
  Award,
  Flame,
  CheckCircle2,
  Calendar,
  Bookmark,
  Edit3,
  TrendingUp,
  Activity,
  ArrowRight,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DifficultyBadge } from '../components/VerdictBadge';

export const Profile = () => {
  const { username } = useParams();
  const { user: currentUser, updateUserProfile } = useAuth();

  const [profileUser, setProfileUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [rank, setRank] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit Bio modal
  const [isEditing, setIsEditing] = useState(false);
  const [bioInput, setBioInput] = useState('');
  const [avatarInput, setAvatarInput] = useState('');
  const [updating, setUpdating] = useState(false);

  const isOwner = currentUser && currentUser.username === username;

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const [uRes, sRes] = await Promise.all([
        api.get(`/users/${username}`),
        api.get(`/users/${username}/stats`)
      ]);
      setProfileUser(uRes.data.user);
      setRank(uRes.data.rank);
      setStats(sRes.data.stats);
      setBioInput(uRes.data.user.bio || '');
      setAvatarInput(uRes.data.user.avatar || '');
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await api.put('/auth/profile', { bio: bioInput, avatar: avatarInput });
      updateUserProfile(res.data.user);
      setProfileUser(res.data.user);
      setIsEditing(false);
    } catch (err) {
      alert('Failed to update profile: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Loading developer profile...</span>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-[#0b0f19] text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">User Not Found</h2>
        <Link to="/leaderboard" className="text-indigo-400 hover:underline">
          Browse global leaderboard
        </Link>
      </div>
    );
  }

  const solvedEasy = stats?.solved?.easy || 0;
  const solvedMed = stats?.solved?.medium || 0;
  const solvedHard = stats?.solved?.hard || 0;
  const totalSolved = stats?.solved?.total || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Top Profile Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 mb-8 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex items-center space-x-4">
            <img
              src={profileUser.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=CodeArena'}
              alt={profileUser.username}
              className="w-20 h-20 rounded-2xl bg-slate-950 border-2 border-indigo-500/40 p-1 shadow-lg"
            />
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-white">{profileUser.username}</h1>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 font-mono">
                  Rating: {profileUser.rating || 1200}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                {profileUser.bio || 'Coding enthusiast solving algorithmic challenges on CodeArena.'}
              </p>
              <div className="flex items-center space-x-4 mt-2 text-xs text-slate-500">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Joined {new Date(profileUser.createdAt).toLocaleDateString()}</span>
                </span>
                <span>•</span>
                <span className="text-indigo-400 font-semibold">Global Rank: #{rank || 1}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to={`/analytics/${profileUser.username}`}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
            >
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Full Analytics</span>
            </Link>

            {isOwner && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 transition-all"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Total Solved</span>
            <span className="text-xl font-extrabold text-white font-mono">{totalSolved}</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Current Streak</span>
            <div className="flex items-center space-x-1 text-xl font-extrabold text-amber-400 font-mono">
              <Flame className="w-5 h-5 fill-amber-400" />
              <span>{profileUser.streak?.current || 0} Days</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Acceptance Rate</span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">
              {stats?.submissions?.acceptanceRate || 0}%
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Max Rating</span>
            <span className="text-xl font-extrabold text-indigo-400 font-mono">
              {profileUser.maxRating || profileUser.rating || 1200}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Difficulty Solved + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Difficulty Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-4">Solved by Difficulty</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-emerald-400">Easy</span>
                <span className="font-mono text-slate-300">{solvedEasy} / {stats?.solved?.totalEasy || 0}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((solvedEasy / (stats?.solved?.totalEasy || 1)) * 100))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-amber-400">Medium</span>
                <span className="font-mono text-slate-300">{solvedMed} / {stats?.solved?.totalMedium || 0}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((solvedMed / (stats?.solved?.totalMedium || 1)) * 100))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-rose-400">Hard</span>
                <span className="font-mono text-slate-300">{solvedHard} / {stats?.solved?.totalHard || 0}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-rose-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, ((solvedHard / (stats?.solved?.totalHard || 1)) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Badges & Achievements */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span>Badges & Achievements</span>
          </h3>

          {profileUser.badges?.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              Solve problems and maintain active coding streaks to unlock achievement badges.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profileUser.badges?.map((badge, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center space-x-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{badge.name}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Bookmarks Section (Only owner) */}
      {isOwner && profileUser.bookmarks?.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
          <h3 className="text-base font-bold text-white mb-4 flex items-center space-x-2">
            <Bookmark className="w-5 h-5 text-amber-400 fill-amber-400" />
            <span>Bookmarked Practice Problems</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {profileUser.bookmarks?.map((prob) => (
              <Link
                key={prob._id || prob}
                to={`/problems/${prob.slug}`}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">{prob.title}</h4>
                  <div className="mt-1">
                    <DifficultyBadge difficulty={prob.difficulty} />
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">Edit Profile</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Avatar Image URL
                </label>
                <input
                  type="text"
                  value={avatarInput}
                  onChange={(e) => setAvatarInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Bio
                </label>
                <textarea
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  rows={4}
                  placeholder="Tell other competitors about your algorithms journey..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
