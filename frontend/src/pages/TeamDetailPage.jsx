import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Clock,
  Activity,
  Crown,
  Copy,
  Trash2,
  UserMinus,
  Trophy,
  Edit3,
  X,
  Flame,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/layout/AppShell';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getInitials, TEAM_CATEGORIES } from '../constants/fitnessData';

const TeamDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast, notifyBadges } = useToast();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '', category: 'Branch' });

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/teams/${id}`);
      setTeam(data.team);
      setEditForm({
        name: data.team.name,
        description: data.team.description || '',
        category: data.team.category || 'General',
      });
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not load team details', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const copyCode = () => {
    if (!team?.inviteCode) return;
    navigator.clipboard?.writeText(team.inviteCode);
    addToast(`Invite code ${team.inviteCode} copied!`);
  };

  const handleJoin = async () => {
    try {
      const { data } = await api.post(`/teams/${team._id}/join`);
      addToast(data.message || 'Joined team!');
      if (data.newlyAwardedBadges?.length) notifyBadges(data.newlyAwardedBadges);
      loadTeam();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to join team', 'error');
    }
  };

  const handleLeave = async () => {
    if (!window.confirm(`Leave team "${team.name}"?`)) return;
    try {
      const { data } = await api.post(`/teams/${team._id}/leave`);
      addToast(data.message || 'Left team.', 'info');
      loadTeam();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not leave team', 'error');
    }
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/teams/${team._id}`, editForm);
      addToast('Team details updated.');
      setEditOpen(false);
      loadTeam();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update team', 'error');
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    if (!window.confirm(`Remove ${memberName} from ${team.name}?`)) return;
    try {
      await api.delete(`/teams/${team._id}/members/${memberId}`);
      addToast(`${memberName} removed from team.`, 'info');
      loadTeam();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not remove member', 'error');
    }
  };

  const handleDeleteTeam = async () => {
    if (!window.confirm(`Permanently delete team "${team.name}"?`)) return;
    try {
      await api.delete(`/teams/${team._id}`);
      addToast('Team deleted.', 'info');
      navigate('/teams');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not delete team', 'error');
    }
  };

  return (
    <AppShell>
      {loading ? (
        <LoadingSpinner label="Loading team statistics and roster..." />
      ) : !team ? (
        <div className="saas-card p-8 text-center">
          <p className="text-slate-600 mb-4">Team not found.</p>
          <Link to="/teams" className="btn-secondary">
            Back to Teams
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <Link
            to="/teams"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-600"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Campus Teams
          </Link>

          {/* Team Header */}
          <div className="saas-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                  {team.category}
                </span>
                {team.isCaptain && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                    <Crown className="h-3.5 w-3.5" /> Team Captain
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{team.name}</h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                {team.description || 'Moving together and supporting each other across campus.'}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={copyCode}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-mono font-bold text-slate-700 transition-colors"
                >
                  <span>Invite Code: {team.inviteCode}</span>
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <span className="text-xs text-slate-500">
                  Captain: <strong className="text-slate-700">{team.creator.name}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {!team.isMember && (
                <button onClick={handleJoin} className="btn-primary">
                  Join Team
                </button>
              )}
              {team.isMember && !team.isCaptain && (
                <button onClick={handleLeave} className="btn-secondary text-rose-600">
                  Leave Team
                </button>
              )}
              {team.isCaptain && (
                <>
                  <button onClick={() => setEditOpen(true)} className="btn-secondary">
                    <Edit3 className="h-4 w-4" /> Edit Team
                  </button>
                  <button
                    onClick={handleDeleteTeam}
                    className="btn-secondary text-rose-600 hover:bg-rose-50 hover:border-rose-200"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Team Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Team Members"
              value={team.stats.membersCount}
              subtext={`${team.stats.activeMembersThisWeek} active this week`}
              icon={Users}
              accent="emerald"
            />
            <StatCard
              label="Weekly Team Minutes"
              value={`${team.stats.weeklyMinutes} min`}
              subtext={`Avg ${team.stats.avgWeeklyMinutesPerMember} min / member`}
              icon={Clock}
              accent="sky"
            />
            <StatCard
              label="All-Time Team Minutes"
              value={`${team.stats.totalMinutes} min`}
              subtext="Combined logged movement"
              icon={Activity}
              accent="indigo"
            />
            <StatCard
              label="Total Team Activities"
              value={team.stats.totalActivities}
              subtext="Self-reported sessions"
              icon={Trophy}
              accent="amber"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Members Roster */}
            <div className="lg:col-span-7 saas-card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Team Members</h3>
                <span className="text-xs font-semibold text-slate-500">
                  Ranked by weekly minutes
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {team.members.map((m) => (
                  <div
                    key={m.user._id}
                    className="px-6 py-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                        {getInitials(m.user.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {m.user.name}
                          </p>
                          {m.role === 'captain' && (
                            <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                              Captain
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-2">
                          <span>{m.user.fitnessLevel}</span>
                          {m.user.branch && <span>• {m.user.branch}</span>}
                          <span className="inline-flex items-center gap-0.5 text-amber-600">
                            <Flame className="h-3 w-3" /> {m.user.currentStreak}d
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-slate-900">
                          {m.weeklyMinutes} min
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {m.totalActivities} sessions
                        </p>
                      </div>

                      {team.isCaptain && m.role !== 'captain' && (
                        <button
                          onClick={() => handleRemoveMember(m.user._id, m.user.name)}
                          title="Remove member"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <UserMinus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Challenges */}
            <div className="lg:col-span-5 saas-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900">Team Challenges &amp; Progress</h3>
                <Link
                  to="/challenges"
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Browse All
                </Link>
              </div>

              {team.challenges.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No team challenges enrolled yet. Captains can enroll this team from any
                  challenge page.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {team.challenges.map((ch) => (
                    <Link
                      key={ch._id}
                      to={`/challenges/${ch._id}`}
                      className="block rounded-xl border border-slate-200 p-4 hover:border-emerald-300 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">{ch.title}</p>
                        <span className="text-xs font-extrabold text-emerald-700">
                          {ch.progressPercent}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Team total: {ch.teamMinutesCompleted} / {ch.teamTargetMinutes} min
                      </p>
                      <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{ width: `${ch.progressPercent}%` }}
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Team Modal (Captain only) */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Edit Team Details</h3>
              <button
                onClick={() => setEditOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateTeam} className="p-6 space-y-4">
              <div>
                <label className="label-text">Team Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label-text">Category</label>
                <select
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  className="input-field"
                >
                  {TEAM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Description</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="input-field resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default TeamDetailPage;
