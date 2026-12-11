import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Plus,
  Search,
  KeyRound,
  ArrowRight,
  Clock,
  Crown,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/layout/AppShell';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { TEAM_CATEGORIES } from '../constants/fitnessData';

const TeamsPage = () => {
  const { addToast, notifyBadges } = useToast();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [mineOnly, setMineOnly] = useState(false);

  const [inviteCode, setInviteCode] = useState('');
  const [joiningCode, setJoiningCode] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', category: 'Branch' });

  const loadTeams = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();
      if (mineOnly) params.mine = 'true';
      const { data } = await api.get('/teams', { params });
      setTeams(data.teams || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load teams', 'error');
    } finally {
      setLoading(false);
    }
  }, [category, search, mineOnly, addToast]);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/teams', form);
      addToast(data.message || 'Team created!');
      if (data.newlyAwardedBadges?.length) notifyBadges(data.newlyAwardedBadges);
      setModalOpen(false);
      setForm({ name: '', description: '', category: 'Branch' });
      loadTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create team', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setJoiningCode(true);
    try {
      const { data } = await api.post('/teams/join-by-code', { inviteCode: inviteCode.trim() });
      addToast(data.message || 'Joined team!');
      if (data.newlyAwardedBadges?.length) notifyBadges(data.newlyAwardedBadges);
      setInviteCode('');
      loadTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid invite code', 'error');
    } finally {
      setJoiningCode(false);
    }
  };

  const handleJoinTeam = async (teamId) => {
    try {
      const { data } = await api.post(`/teams/${teamId}/join`);
      addToast(data.message || 'Joined team!');
      if (data.newlyAwardedBadges?.length) notifyBadges(data.newlyAwardedBadges);
      loadTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not join team', 'error');
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Teams &amp; Community
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Move together with your branch, hostel, club, or friends group.
            </p>
          </div>
          <button onClick={() => setModalOpen(true)} className="btn-primary self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            <span>Create Team</span>
          </button>
        </div>

        {/* Join by Invite Code + Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleJoinByCode}
            className="lg:col-span-5 saas-card p-4 flex items-center gap-2.5"
          >
            <div className="relative flex-1">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Have an invite code? (e.g. FS-A1B2C3)"
                className="input-field pl-9 py-2 text-xs uppercase"
              />
            </div>
            <button
              type="submit"
              disabled={joiningCode || !inviteCode.trim()}
              className="btn-primary py-2 px-4 text-xs shrink-0"
            >
              {joiningCode ? 'Joining...' : 'Join'}
            </button>
          </form>

          <div className="lg:col-span-7 saas-card p-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="All">All Categories</option>
                {TEAM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mineOnly}
                  onChange={(e) => setMineOnly(e.target.checked)}
                  className="h-3.5 w-3.5 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>My Teams</span>
              </label>
            </div>

            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams..."
                className="input-field pl-9 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Team Cards */}
        {loading ? (
          <LoadingSpinner label="Loading campus teams..." />
        ) : teams.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No campus teams found"
            description="Start a fitness team for your CSE batch, hostel wing, or friends circle and unlock the Team Player badge!"
            action={
              <button onClick={() => setModalOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> Create First Team
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team) => (
              <div key={team._id} className="saas-card-hover p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {team.category}
                    </span>
                    {team.isCaptain ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                        <Crown className="h-3 w-3" /> Captain
                      </span>
                    ) : team.isMember ? (
                      <span className="rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-[11px] font-semibold">
                        Joined
                      </span>
                    ) : null}
                  </div>

                  <Link
                    to={`/teams/${team._id}`}
                    className="block mt-3 text-lg font-bold text-slate-900 hover:text-emerald-600 transition-colors"
                  >
                    {team.name}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                    {team.description || 'Campus fitness squad staying active together.'}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400 uppercase">Members</p>
                      <p className="text-base font-extrabold text-slate-900 flex items-center gap-1 mt-0.5">
                        <Users className="h-4 w-4 text-emerald-600" /> {team.membersCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-slate-400 uppercase">
                        Weekly Mins
                      </p>
                      <p className="text-base font-extrabold text-slate-900 flex items-center gap-1 mt-0.5">
                        <Clock className="h-4 w-4 text-emerald-600" /> {team.weeklyMinutes}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  {team.isMember ? (
                    <span className="text-xs font-mono font-semibold text-slate-500">
                      Code: {team.inviteCode}
                    </span>
                  ) : (
                    <button
                      onClick={() => handleJoinTeam(team._id)}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-semibold transition-all"
                    >
                      Join Team
                    </button>
                  )}

                  <Link
                    to={`/teams/${team._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-emerald-600"
                  >
                    <span>Open Team</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Team Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Create a Campus Team</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="label-text">Team Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g. CSE Striders, Hostel B Runners"
                  required
                />
              </div>

              <div>
                <label className="label-text">Team Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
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
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none"
                  placeholder="What brings your team together? Morning walks, cricket, gym sessions..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={creating} className="btn-primary">
                  {creating ? 'Creating...' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default TeamsPage;
