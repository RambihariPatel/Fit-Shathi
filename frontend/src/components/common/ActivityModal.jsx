import { useState, useEffect } from 'react';
import { X, Info, Activity } from 'lucide-react';
import api from '../../api/axios';
import { ACTIVITY_CATEGORIES } from '../../constants/fitnessData';
import { useToast } from '../../context/ToastContext';

const todayInputValue = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const ActivityModal = ({ isOpen, onClose, onSaved, editingActivity = null }) => {
  const { addToast, notifyBadges } = useToast();
  const [form, setForm] = useState({
    activityType: 'Walking',
    duration: '20',
    date: todayInputValue(),
    distance: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingActivity) {
      const d = new Date(editingActivity.date);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      setForm({
        activityType: editingActivity.activityType || 'Walking',
        duration: String(editingActivity.duration || 20),
        date: dateStr,
        distance:
          editingActivity.distance !== null && editingActivity.distance !== undefined
            ? String(editingActivity.distance)
            : '',
        notes: editingActivity.notes || '',
      });
    } else {
      setForm({
        activityType: 'Walking',
        duration: '20',
        date: todayInputValue(),
        distance: '',
        notes: '',
      });
    }
    setError('');
  }, [editingActivity, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const dur = Number(form.duration);
    if (!Number.isFinite(dur) || dur < 1 || dur > 600) {
      setError('Duration must be between 1 and 600 minutes.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        activityType: form.activityType,
        duration: dur,
        date: form.date,
        distance: form.distance === '' ? null : Number(form.distance),
        notes: form.notes,
      };

      let res;
      if (editingActivity) {
        res = await api.put(`/activities/${editingActivity._id}`, payload);
        addToast('Activity updated successfully.');
      } else {
        res = await api.post('/activities', payload);
        addToast('Activity logged! Marked as self-reported.');
      }

      if (res.data?.newlyAwardedBadges?.length) {
        notifyBadges(res.data.newlyAwardedBadges);
      }

      onSaved?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save activity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {editingActivity ? 'Edit Activity' : 'Log New Activity'}
              </h2>
              <p className="text-xs text-slate-500">
                Every minute of campus movement counts toward your consistency.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="label-text">Activity Category *</label>
            <select
              value={form.activityType}
              onChange={(e) => setForm({ ...form, activityType: e.target.value })}
              className="input-field"
              required
            >
              {ACTIVITY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text">Duration (minutes) *</label>
              <input
                type="number"
                min="1"
                max="600"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="input-field"
                placeholder="e.g. 30"
                required
              />
            </div>

            <div>
              <label className="label-text">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="label-text">Distance in km (optional)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={form.distance}
              onChange={(e) => setForm({ ...form, distance: e.target.value })}
              className="input-field"
              placeholder="e.g. 2.5 (leave blank if not applicable)"
            />
          </div>

          <div>
            <label className="label-text">Notes (optional)</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field resize-none"
              placeholder="Morning walk around campus ground, post-lecture yoga, etc."
              maxLength={500}
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-600">
            <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Manually entered logs are transparently labelled as{' '}
              <strong className="text-slate-800">Self-reported</strong>. Calorie values are
              shown as MET-based estimates.
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting
                ? 'Saving...'
                : editingActivity
                ? 'Update Activity'
                : 'Save Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActivityModal;
