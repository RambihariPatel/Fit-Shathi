import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Clock,
  Calendar,
  Activity,
  Flame,
  X,
  Info,
  MapPin,
} from 'lucide-react';
import api from '../api/axios';
import AppShell from '../components/layout/AppShell';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ActivityModal from '../components/common/ActivityModal';
import { useToast } from '../context/ToastContext';
import {
  ACTIVITY_CATEGORIES,
  CATEGORY_BADGE_STYLES,
  formatShortDate,
} from '../constants/fitnessData';

const ActivitiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToast();

  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('All');
  const [range, setRange] = useState('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [detailActivity, setDetailActivity] = useState(null);

  useEffect(() => {
    if (searchParams.get('log') === 'true') {
      setEditingActivity(null);
      setModalOpen(true);
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (range !== 'all') params.range = range;
      if (search.trim()) params.search = search.trim();

      const { data } = await api.get('/activities', { params });
      setActivities(data.activities || []);
      setSummary(data.summary || null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load activities', 'error');
    } finally {
      setLoading(false);
    }
  }, [category, range, search, addToast]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this activity log? Your stats and streaks will be recalculated.')) {
      return;
    }
    try {
      await api.delete(`/activities/${id}`);
      addToast('Activity deleted.');
      if (detailActivity?._id === id) setDetailActivity(null);
      fetchActivities();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not delete activity.', 'error');
    }
  };

  return (
    <AppShell
      onQuickLog={() => {
        setEditingActivity(null);
        setModalOpen(true);
      }}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Activity Tracking
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Log, filter, and review all your campus workouts. Manually entered entries are
              clearly marked self-reported.
            </p>
          </div>
          <button
            onClick={() => {
              setEditingActivity(null);
              setModalOpen(true);
            }}
            className="btn-primary self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Log Activity</span>
          </button>
        </div>

        {/* Weekly & Monthly Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Weekly Summary"
              value={`${summary.weeklyDuration} min`}
              subtext={`${summary.weeklyCount} activities this week`}
              icon={Calendar}
              accent="emerald"
            />
            <StatCard
              label="Monthly Summary"
              value={`${summary.monthlyDuration} min`}
              subtext={`${summary.monthlyCount} activities this month`}
              icon={Clock}
              accent="sky"
            />
            <StatCard
              label="All-Time Total"
              value={`${summary.totalDuration} min`}
              subtext={`${summary.totalActivities} logged sessions`}
              icon={Activity}
              accent="slate"
            />
            <StatCard
              label="Est. Calories"
              value={`~${summary.totalEstimatedCalories}`}
              subtext="MET estimate across all logs"
              icon={Flame}
              accent="amber"
              badge="Estimate"
            />
          </div>
        )}

        {/* Filters */}
        <div className="saas-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Time' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRange(tab.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                  range === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="All">All 9 Categories</option>
              {ACTIVITY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes or type..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>
        </div>

        {/* Activity History List */}
        {loading ? (
          <LoadingSpinner label="Loading activity history..." />
        ) : activities.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No matching activities found"
            description="Log a walk, yoga session, run, cycling trip, or campus sport to build your activity history."
            action={
              <button
                onClick={() => {
                  setEditingActivity(null);
                  setModalOpen(true);
                }}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                <span>Log Your Activity</span>
              </button>
            }
          />
        ) : (
          <div className="saas-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3.5">Activity</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Duration</th>
                    <th className="px-4 py-3.5">Distance</th>
                    <th className="px-4 py-3.5">Est. Calories</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {activities.map((act) => (
                    <tr
                      key={act._id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            CATEGORY_BADGE_STYLES[act.activityType] ||
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {act.activityType}
                        </span>
                        {act.notes && (
                          <p className="text-xs text-slate-500 mt-1 max-w-[200px] truncate">
                            {act.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {formatShortDate(act.date)}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                        {act.duration} min
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {act.distance !== null && act.distance !== undefined
                          ? `${act.distance} km`
                          : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        ~{act.estimatedCalories} kcal{' '}
                        <span className="text-[10px] text-slate-400">(est.)</span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          Self-reported
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setDetailActivity(act)}
                            title="View details"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingActivity(act);
                              setModalOpen(true);
                            }}
                            title="Edit activity"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(act._id)}
                            title="Delete activity"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Activity Modal */}
      <ActivityModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingActivity(null);
        }}
        editingActivity={editingActivity}
        onSaved={fetchActivities}
      />

      {/* Activity Details Modal */}
      {detailActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Activity Details</h3>
              <button
                onClick={() => setDetailActivity(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    CATEGORY_BADGE_STYLES[detailActivity.activityType] ||
                    'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {detailActivity.activityType}
                </span>
                <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Self-reported
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <p className="text-[11px] uppercase font-semibold text-slate-400">Duration</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {detailActivity.duration} min
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <p className="text-[11px] uppercase font-semibold text-slate-400">
                    Est. Calories
                  </p>
                  <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                    ~{detailActivity.estimatedCalories} kcal
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-slate-700">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>Date: {formatShortDate(detailActivity.date)}</span>
                </p>
                {detailActivity.distance !== null && detailActivity.distance !== undefined && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span>Distance: {detailActivity.distance} km</span>
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Notes
                </p>
                <p className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-sm text-slate-700">
                  {detailActivity.notes || 'No notes added for this session.'}
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 border border-emerald-100 p-3 text-xs text-emerald-900">
                <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  This entry was manually entered by you and is recorded as{' '}
                  <strong>self-reported</strong> (not sensor-verified). Calorie burn is a
                  MET-based estimate.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default ActivitiesPage;
