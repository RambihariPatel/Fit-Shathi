import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Trophy,
  Users,
  CheckCircle2,
  Target,
  Flame,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/layout/AppShell';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatShortDate, getInitials } from '../constants/fitnessData';

const ChallengeDetailPage = () => {
  const { id } = useParams();
  const { addToast, notifyBadges } = useToast();

  const [challenge, setChallenge] = useState(null);
  const [myCaptainTeams, setMyCaptainTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [loading, setLoading] = useState(true);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const [chRes, teamsRes] = await Promise.all([
        api.get(`/challenges/${id}`),
        api.get('/teams', { params: { mine: 'true' } }),
      ]);
      setChallenge(chRes.data.challenge);
      const captainTeams = (teamsRes.data.teams || []).filter((t) => t.isCaptain);
      setMyCaptainTeams(captainTeams);
      if (captainTeams.length > 0) setSelectedTeamId(captainTeams[0]._id);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not load challenge details', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleJoinLeave = async () => {
    if (!challenge) return;
    try {
      if (challenge.isJoined) {
        const { data } = await api.post(`/challenges/${challenge._id}/leave`);
        addToast(data.message || 'Left challenge.', 'info');
      } else {
        const { data } = await api.post(`/challenges/${challenge._id}/join`);
        addToast(data.message || 'Joined challenge!');
        if (data.newlyAwardedBadges?.length) notifyBadges(data.newlyAwardedBadges);
      }
      loadDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const handleEnrollTeam = async () => {
    if (!selectedTeamId) return;
    try {
      const { data } = await api.post(`/challenges/${challenge._id}/enroll-team`, {
        teamId: selectedTeamId,
      });
      addToast(data.message || 'Team enrolled!');
      loadDetail();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to enroll team', 'error');
    }
  };

  return (
    <AppShell>
      {loading ? (
        <LoadingSpinner label="Loading challenge leaderboard..." />
      ) : !challenge ? (
        <div className="saas-card p-8 text-center">
          <p className="text-slate-600 mb-4">Challenge not found.</p>
          <Link to="/challenges" className="btn-secondary">
            Back to Challenges
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <Link
            to="/challenges"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Campus Challenges
          </Link>

          {/* Hero Card */}
          <div className="saas-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                    {challenge.activityType}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700 capitalize">
                    {challenge.status}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-600">
                    {challenge.scope}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {challenge.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {challenge.description}
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-emerald-600" />
                    {formatShortDate(challenge.startDate)} – {formatShortDate(challenge.endDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-emerald-600" />
                    Target: {challenge.targetMinutes} min
                    {challenge.targetSessions > 0 ? ` (${challenge.targetSessions} sessions)` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-emerald-600" />
                    {challenge.participantsCount} Participants
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 shrink-0 min-w-[210px]">
                <button
                  onClick={handleJoinLeave}
                  className={challenge.isJoined ? 'btn-secondary' : 'btn-primary'}
                >
                  {challenge.isJoined ? 'Leave Challenge' : 'Join This Challenge'}
                </button>

                {myCaptainTeams.length > 0 && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Enroll Your Team
                    </p>
                    <select
                      value={selectedTeamId}
                      onChange={(e) => setSelectedTeamId(e.target.value)}
                      className="input-field py-1.5 text-xs"
                    >
                      {myCaptainTeams.map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleEnrollTeam}
                      className="w-full rounded-lg bg-slate-900 text-white py-1.5 text-xs font-semibold hover:bg-slate-800"
                    >
                      Enroll Team
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Individual Progress */}
            {challenge.isJoined && challenge.myProgress && (
              <div className="mt-6 pt-6 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">Your Individual Progress</span>
                    {challenge.myProgress.isCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-xs font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Challenge Completed!
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-50 border border-amber-200 text-amber-700 px-2.5 py-0.5 text-xs font-semibold">
                        In Progress • Rank #{challenge.myProgress.rank}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700">
                    {challenge.myProgress.minutesCompleted} / {challenge.targetMinutes} min (
                    {challenge.myProgress.progressPercent}%)
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all"
                    style={{ width: `${challenge.myProgress.progressPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Challenge Leaderboard & Participants */}
          <div className="saas-card overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Challenge Participants &amp; Leaderboard
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                {challenge.leaderboard.length} joined
              </span>
            </div>

            {challenge.leaderboard.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Be the first student to join this challenge and lead the board!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3">Rank</th>
                      <th className="px-6 py-3">Student</th>
                      <th className="px-6 py-3">Progress</th>
                      <th className="px-6 py-3">Minutes</th>
                      <th className="px-6 py-3">Sessions</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {challenge.leaderboard.map((row) => (
                      <tr key={row.user._id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5 font-extrabold text-slate-900">#{row.rank}</td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                              {getInitials(row.user.name)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{row.user.name}</p>
                              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                                <span>{row.user.fitnessLevel}</span>
                                {row.user.branch && <span>• {row.user.branch}</span>}
                                <span className="inline-flex items-center gap-0.5 text-amber-600">
                                  <Flame className="h-3 w-3" /> {row.user.currentStreak}d
                                </span>
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 min-w-[160px]">
                          <div className="flex items-center gap-2">
                            <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${row.progressPercent}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-slate-700 w-9 text-right">
                              {row.progressPercent}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 font-bold text-slate-900">
                          {row.minutesCompleted} min
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">{row.sessionsCompleted}</td>
                        <td className="px-6 py-3.5">
                          {row.isCompleted ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Completed
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                              Active
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default ChallengeDetailPage;
