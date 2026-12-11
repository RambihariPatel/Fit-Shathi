import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Plus,
  Users,
  Calendar,
  ArrowRight,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/layout/AppShell';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { ACTIVITY_CATEGORIES, formatShortDate } from '../constants/fitnessData';

const todayStr = () => new Date().toISOString().split('T')[0];
const plusDaysStr = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const ChallengesPage = () => {
  const { addToast, notifyBadges } = useToast();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [joinedOnly, setJoinedOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    startDate: todayStr(),
    endDate: plusDaysStr(7),
    activityType: 'All Activities',
    targetMinutes: '140',
    targetSessions: '5',
    scope: 'Campus',
  });

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (joinedOnly) params.joinedOnly = 'true';
      const { data } = await api.get('/challenges', { params });
      setChallenges(data.challenges || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not load challenges', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, joinedOnly, addToast]);

  useEffect(() => {
    loadChallenges();
  }, [loadChallenges]);

  const handleJoinToggle = async (ch) => {
    try {
      if (ch.isJoined) {
        const { data } = await api.post(`/challenges/${ch._id}/leave`);
        addToast(data.message || 'Left challenge.', 'info');
      } else {
        const { data } = await api.post(`/challenges/${ch._id}/join`);
        addToast(data.message || 'Joined challenge!');
        if (data.newlyAwardedBadges?.length) notifyBadges(data.newlyAwardedBadges);
      }
      loadChallenges();
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/challenges', {
        ...form,
        targetMinutes: Number(form.targetMinutes),
        targetSessions: Number(form.targetSessions || 0),
      });
      addToast(data.message || 'Challenge created!');
      setModalOpen(false);
      setForm({
        title: '',
        description: '',
        startDate: todayStr(),
        endDate: plusDaysStr(7),
        activityType: 'All Activities',
        targetMinutes: '140',
        targetSessions: '5',
        scope: 'Campus',
      });
      loadChallenges();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create challenge', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Campus Challenges
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Join time-bound campus fitness challenges or create one for your friends and hostel.
            </p>
          </div>
          <button onClick={() => setModalOpen(true)} className="btn-primary self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            <span>Create Challenge</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Ended' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={joinedOnly}
              onChange={(e) => setJoinedOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Show my joined challenges only</span>
          </label>
        </div>

        {/* Grid */}
        {loading ? (
          <LoadingSpinner label="Loading campus challenges..." />
        ) : challenges.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No challenges match your filter"
            description="Try viewing all challenges or create a new custom challenge for your campus community."
            action={
              <button onClick={() => setModalOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> Create Challenge
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {challenges.map((ch) => (
              <div key={ch._id} className="saas-card-hover p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {ch.activityType}
                      </span>
                      {ch.isOfficial && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          <Sparkles className="h-2.5 w-2.5" /> Official
                        </span>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        ch.status === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ch.status === 'upcoming'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ch.status}
                    </span>
                  </div>

                  <Link
                    to={`/challenges/${ch._id}`}
                    className="block mt-3 text-lg font-bold text-slate-900 hover:text-emerald-600 transition-colors"
                  >
                    {ch.title}
                  </Link>
                  <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {ch.description}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {formatShortDate(ch.startDate)} – {formatShortDate(ch.endDate)}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {ch.participantsCount} participant{ch.participantsCount === 1 ? '' : 's'} •{' '}
                        Target: <strong className="text-slate-700">{ch.targetMinutes} min</strong>
                      </span>
                    </p>
                  </div>

                  {/* Individual progress if joined */}
                  {ch.isJoined && ch.myProgress && (
                    <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span className="text-slate-700 flex items-center gap-1">
                          {ch.myProgress.isCompleted && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                          Your Progress: {ch.myProgress.minutesCompleted} / {ch.targetMinutes} min
                        </span>
                        <span className="text-emerald-700">{ch.myProgress.progressPercent}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${ch.myProgress.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleJoinToggle(ch)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                      ch.isJoined
                        ? 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {ch.isJoined ? 'Leave' : 'Join Challenge'}
                  </button>

                  <Link
                    to={`/challenges/${ch._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-emerald-600"
                  >
                    <span>Details &amp; Leaderboard</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Challenge Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Create Campus Challenge</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="label-text">Challenge Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Hostel Morning Yoga Sprint"
                  required
                />
              </div>

              <div>
                <label className="label-text">Description *</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Describe the goal and encourage students of all levels to participate..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Start Date *</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">End Date *</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Activity Type</label>
                  <select
                    value={form.activityType}
                    onChange={(e) => setForm({ ...form, activityType: e.target.value })}
                    className="input-field"
                  >
                    <option value="All Activities">All Activities</option>
                    {ACTIVITY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Scope</label>
                  <select
                    value={form.scope}
                    onChange={(e) => setForm({ ...form, scope: e.target.value })}
                    className="input-field"
                  >
                    <option value="Campus">Campus</option>
                    <option value="Team">Team</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Target Minutes *</label>
                  <input
                    type="number"
                    min="10"
                    max="10000"
                    value={form.targetMinutes}
                    onChange={(e) => setForm({ ...form, targetMinutes: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Target Sessions (optional)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.targetSessions}
                    onChange={(e) => setForm({ ...form, targetSessions: e.target.value })}
                    className="input-field"
                  />
                </div>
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
                  {creating ? 'Creating...' : 'Create & Join'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default ChallengesPage;
