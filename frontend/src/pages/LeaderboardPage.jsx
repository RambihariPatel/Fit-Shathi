import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Medal,
  Users,
  Trophy,
  Flame,
  Info,
  Award,
  Clock,
  Activity,
} from 'lucide-react';
import api from '../api/axios';
import AppShell from '../components/layout/AppShell';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getInitials } from '../constants/fitnessData';

const SORT_OPTIONS = [
  { id: 'points', label: 'Fair Consistency Points' },
  { id: 'weeklyMinutes', label: 'Weekly Activity Minutes' },
  { id: 'activities', label: 'Completed Activities' },
  { id: 'challengePoints', label: 'Challenge Points' },
];

const LeaderboardPage = () => {
  const [tab, setTab] = useState('students');
  const [sortBy, setSortBy] = useState('points');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showScoring, setShowScoring] = useState(false);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/leaderboard', { params: { sortBy } });
      setData(res.data);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLoading(false);
    }
  }, [sortBy]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Campus Leaderboard
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Fair rankings designed to celebrate consistency and regular participation across
              all fitness levels.
            </p>
          </div>
          <button
            onClick={() => setShowScoring((s) => !s)}
            className="btn-secondary self-start sm:self-auto text-xs"
          >
            <Info className="h-4 w-4 text-emerald-600" />
            <span>{showScoring ? 'Hide Scoring Rules' : 'How Fair Points Work'}</span>
          </button>
        </div>

        {/* Fair Points Explanation */}
        {showScoring && data?.pointsExplanation && (
          <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-5">
            <h3 className="text-sm font-bold text-emerald-950 mb-3">
              Fair Consistency Scoring Formula
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs text-emerald-900">
              {Object.values(data.pointsExplanation).map((rule) => (
                <div
                  key={rule}
                  className="rounded-xl bg-white/80 border border-emerald-100 px-3.5 py-2.5 font-medium"
                >
                  {rule}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Current User Ranking Highlight */}
        {data?.currentUserRanking && (
          <div className="rounded-2xl bg-slate-950 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xl font-extrabold">
                #{data.currentUserRanking.rank}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Your Current Campus Standing
                </p>
                <p className="text-lg font-bold text-white mt-0.5">
                  {data.currentUserRanking.user.name}
                </p>
                <p className="text-xs text-slate-400">
                  {data.currentUserRanking.activeDaysCount} active days •{' '}
                  {data.currentUserRanking.completedActivities} activities •{' '}
                  {data.currentUserRanking.user.currentStreak}d streak
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:text-right border-t sm:border-t-0 border-slate-800 pt-3 sm:pt-0">
              <div>
                <p className="text-[11px] uppercase text-slate-400 font-semibold">Total Pts</p>
                <p className="text-xl font-extrabold text-emerald-400">
                  {data.currentUserRanking.totalPoints}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-slate-400 font-semibold">Weekly Min</p>
                <p className="text-xl font-extrabold text-white">
                  {data.currentUserRanking.weeklyMinutes}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-slate-400 font-semibold">
                  Challenge Pts
                </p>
                <p className="text-xl font-extrabold text-white">
                  {data.currentUserRanking.challengePoints}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Controls: Student vs Team tab + Sort Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 self-start">
            <button
              onClick={() => setTab('students')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                tab === 'students'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Medal className="h-4 w-4" /> Student Rankings
            </button>
            <button
              onClick={() => setTab('teams')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                tab === 'teams'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-4 w-4" /> Team Rankings
            </button>
          </div>

          {tab === 'students' && (
            <div className="flex flex-wrap items-center gap-2">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setSortBy(opt.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                    sortBy === opt.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Computing live campus rankings..." />
        ) : tab === 'students' ? (
          <div className="space-y-6">
            {/* Top 3 Podium Cards */}
            {data?.students?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.students.slice(0, 3).map((row, idx) => {
                  const medalColors = [
                    'bg-amber-50 border-amber-200 text-amber-700',
                    'bg-slate-100 border-slate-300 text-slate-700',
                    'bg-orange-50 border-orange-200 text-orange-700',
                  ];
                  return (
                    <div
                      key={row.user._id}
                      className={`saas-card p-5 relative ${
                        row.isCurrentUser ? 'ring-2 ring-emerald-500/40 border-emerald-300' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${medalColors[idx]}`}
                        >
                          <Trophy className="h-3.5 w-3.5" /> Rank #{row.rank}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {row.user.fitnessLevel}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white text-sm font-extrabold">
                          {getInitials(row.user.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">
                            {row.user.name} {row.isCurrentUser && '(You)'}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {row.user.branch || 'Campus Student'}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="font-extrabold text-emerald-700 text-sm">
                          {row.totalPoints} pts
                        </span>
                        <span className="text-slate-500">
                          {row.weeklyMinutes} min/wk • {row.user.currentStreak}d streak
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Full Students Table */}
            <div className="saas-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Student</th>
                      <th className="px-5 py-3.5">Fair Points</th>
                      <th className="px-5 py-3.5">Weekly Mins</th>
                      <th className="px-5 py-3.5">Activities</th>
                      <th className="px-5 py-3.5">Challenge Pts</th>
                      <th className="px-5 py-3.5">Streak / Badges</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {(data?.students || []).map((row) => (
                      <tr
                        key={row.user._id}
                        className={
                          row.isCurrentUser
                            ? 'bg-emerald-50/60 font-medium'
                            : 'hover:bg-slate-50/60'
                        }
                      >
                        <td className="px-5 py-3.5 font-extrabold text-slate-900">
                          #{row.rank}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 text-xs font-bold">
                              {getInitials(row.user.name)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">
                                {row.user.name}{' '}
                                {row.isCurrentUser && (
                                  <span className="ml-1 rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-bold">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-slate-500">
                                {row.user.fitnessLevel}
                                {row.user.branch ? ` • ${row.user.branch}` : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-extrabold text-emerald-700">
                          {row.totalPoints}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700 font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" /> {row.weeklyMinutes}m
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          <span className="inline-flex items-center gap-1">
                            <Activity className="h-3.5 w-3.5 text-slate-400" />{' '}
                            {row.completedActivities}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-700 font-semibold">
                          {row.challengePoints}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3 text-xs font-semibold">
                            <span className="inline-flex items-center gap-1 text-amber-600">
                              <Flame className="h-3.5 w-3.5" /> {row.user.currentStreak}d
                            </span>
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <Award className="h-3.5 w-3.5" /> {row.user.badgesCount}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* Team Rankings Table */
          <div className="saas-card overflow-hidden">
            {!data?.teams?.length ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No campus teams created yet.{' '}
                <Link to="/teams" className="font-semibold text-emerald-600 hover:underline">
                  Create the first team
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Team</th>
                      <th className="px-5 py-3.5">Total Points</th>
                      <th className="px-5 py-3.5">Avg / Member</th>
                      <th className="px-5 py-3.5">Weekly Mins</th>
                      <th className="px-5 py-3.5">Weekly Participation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.teams.map((team) => (
                      <tr
                        key={team._id}
                        className={team.isMyTeam ? 'bg-emerald-50/50' : 'hover:bg-slate-50/60'}
                      >
                        <td className="px-5 py-4 font-extrabold text-slate-900">#{team.rank}</td>
                        <td className="px-5 py-4">
                          <Link
                            to={`/teams/${team._id}`}
                            className="font-bold text-slate-900 hover:text-emerald-600"
                          >
                            {team.name}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {team.category} • {team.membersCount} member
                            {team.membersCount === 1 ? '' : 's'}
                          </p>
                        </td>
                        <td className="px-5 py-4 font-extrabold text-emerald-700">
                          {team.totalPoints}
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-700">
                          {team.avgPointsPerMember} pts
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-700">
                          {team.weeklyMinutes} min
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 max-w-[160px]">
                            <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${team.participationRate}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-700">
                              {team.participationRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default LeaderboardPage;
