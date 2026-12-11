import { useEffect, useState, useCallback } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  X,
  BookOpenCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/layout/AppShell';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { ACTIVITY_CATEGORIES, formatShortDate } from '../constants/fitnessData';

const GoalsPage = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState({ total: 0, completed: 0, pending: 0, completionRate: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({
    title: '',
    preferredActivity: 'All Activities',
    weeklyDurationTarget: '120',
    weeklySessionsTarget: '4',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  const loadGoals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/goals');
      setGoals(data.goals || []);
      setSummary(data.summary || { total: 0, completed: 0, pending: 0, completionRate: 0 });
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not load goals', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const openCreateModal = () => {
    setEditingGoal(null);
    setForm({
      title: '',
      preferredActivity: 'All Activities',
      weeklyDurationTarget: String(
        Math.max(60, (user?.dailyAvailableTime || 20) * (user?.activityFrequency || 4))
      ),
      weeklySessionsTarget: String(user?.activityFrequency || 4),
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      preferredActivity: goal.preferredActivity,
      weeklyDurationTarget: String(goal.weeklyDurationTarget),
      weeklySessionsTarget: String(goal.weeklySessionsTarget || 3),
      notes: goal.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        preferredActivity: form.preferredActivity,
        weeklyDurationTarget: Number(form.weeklyDurationTarget),
        weeklySessionsTarget: Number(form.weeklySessionsTarget),
        notes: form.notes,
      };
      if (editingGoal) {
        await api.put(`/goals/${editingGoal._id}`, payload);
        addToast('Goal updated successfully.');
      } else {
        await api.post('/goals', payload);
        addToast('New weekly goal created!');
      }
      setModalOpen(false);
      loadGoals();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save goal', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fitness goal?')) return;
    try {
      await api.delete(`/goals/${id}`);
      addToast('Goal deleted.');
      loadGoals();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete goal', 'error');
    }
  };

  const filteredGoals = goals.filter((g) => {
    if (filter === 'completed') return g.isCompleted;
    if (filter === 'pending') return !g.isCompleted;
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Fitness Goals
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Set weekly targets sized to your student schedule. Progress updates automatically
              from your logged activities.
            </p>
          </div>
          <button onClick={openCreateModal} className="btn-primary self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            <span>New Weekly Goal</span>
          </button>
        </div>

        {user?.examMode && (
          <div className="flex items-center gap-3 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3.5 text-sm text-amber-900">
            <BookOpenCheck className="h-5 w-5 text-amber-600 shrink-0" />
            <span>
              <strong>Exam Mode is active:</strong> Consider keeping your weekly targets light
              (e.g. 10–15 min walks or stretches) to reduce study stress while protecting your
              streak.
            </span>
          </div>
        )}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="saas-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active / Pending Goals
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-slate-900">{summary.pending}</p>
          </div>
          <div className="saas-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Goals
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-emerald-600">{summary.completed}</p>
          </div>
          <div className="saas-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Goal Completion Rate
            </p>
            <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
              {summary.completionRate}%
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: `All Goals (${summary.total})` },
            { id: 'pending', label: `In Progress (${summary.pending})` },
            { id: 'completed', label: `Completed (${summary.completed})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                filter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Goals Grid */}
        {loading ? (
          <LoadingSpinner label="Calculating goal progress from your activities..." />
        ) : filteredGoals.length === 0 ? (
          <EmptyState
            icon={Target}
            title={filter === 'completed' ? 'No completed goals yet' : 'No fitness goals yet'}
            description="Create a realistic weekly duration and activity goal — FitSaathi will calculate your progress automatically as you log workouts."
            action={
              <button onClick={openCreateModal} className="btn-primary">
                <Plus className="h-4 w-4" /> Create Your First Goal
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredGoals.map((goal) => (
              <div key={goal._id} className="saas-card-hover p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {goal.preferredActivity}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            goal.isCompleted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {goal.isCompleted ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Completed
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" /> Pending
                            </>
                          )}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 pt-1">{goal.title}</h3>
                      <p className="text-xs text-slate-500">
                        Week: {formatShortDate(goal.weekStart)} – {formatShortDate(goal.weekEnd)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditModal(goal)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="Edit goal"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(goal._id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete goal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Duration Progress Bar */}
                  <div className="mt-5 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span className="text-slate-600">
                          Duration: {goal.completedMinutes} / {goal.weeklyDurationTarget} mins
                        </span>
                        <span className="text-emerald-700">{goal.durationPercent}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            goal.isCompleted ? 'bg-emerald-600' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${goal.durationPercent}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span className="text-slate-600">
                          Sessions: {goal.completedSessions} / {goal.weeklySessionsTarget}
                        </span>
                        <span className="text-slate-700">{goal.sessionsPercent}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-slate-800 transition-all duration-500"
                          style={{ width: `${goal.sessionsPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {goal.notes && (
                  <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                    {goal.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingGoal ? 'Update Fitness Goal' : 'Create Weekly Goal'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="label-text">Goal Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Morning Campus Walks"
                />
              </div>

              <div>
                <label className="label-text">Preferred Activity</label>
                <select
                  value={form.preferredActivity}
                  onChange={(e) => setForm({ ...form, preferredActivity: e.target.value })}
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Weekly Minutes *</label>
                  <input
                    type="number"
                    min="10"
                    max="2000"
                    value={form.weeklyDurationTarget}
                    onChange={(e) =>
                      setForm({ ...form, weeklyDurationTarget: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="label-text">Sessions / Week *</label>
                  <input
                    type="number"
                    min="1"
                    max="21"
                    value={form.weeklySessionsTarget}
                    onChange={(e) =>
                      setForm({ ...form, weeklySessionsTarget: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Notes (optional)</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field resize-none"
                  placeholder="Optional reminder or motivation note"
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
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingGoal ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default GoalsPage;
