import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  User,
  Target,
  Clock,
  HeartHandshake,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/layout/Logo';
import {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIME_OPTIONS,
  PREFERRED_ACTIVITIES,
  WORKOUT_TIMES,
  AVAILABLE_FACILITIES,
  CHALLENGE_TYPES,
  GENDER_OPTIONS,
} from '../constants/fitnessData';

const STEPS = [
  { id: 1, title: 'About You', subtitle: 'Basic profile (optional metrics stay private)', icon: User },
  { id: 2, title: 'Fitness Goals', subtitle: 'Level, main objective & preferred activities', icon: Target },
  { id: 3, title: 'Your Schedule', subtitle: 'Time, frequency, facilities & challenges', icon: Clock },
  { id: 4, title: 'Care & Alerts', subtitle: 'Notifications & inclusive accessibility options', icon: HeartHandshake },
];

const OnboardingPage = () => {
  const { user, updateUserLocal } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    // 1. Name
    name: user?.name || '',
    // 2. Age
    age: user?.age ? String(user.age) : '20',
    // 3. Gender (optional)
    gender: user?.gender || '',
    // 4. Height cm (optional)
    height: user?.height ? String(user.height) : '',
    // 5. Weight kg (optional)
    weight: user?.weight ? String(user.weight) : '',
    // Branch (optional extra context)
    branch: user?.branch || '',
    // 6. Fitness level
    fitnessLevel: user?.fitnessLevel || 'Beginner',
    // 7. Fitness goal
    fitnessGoal: user?.fitnessGoal || 'Stay Active',
    // 8. Daily available time
    dailyAvailableTime: user?.dailyAvailableTime || 20,
    // 9. Preferred activities
    preferredActivities: user?.preferredActivities?.length
      ? user.preferredActivities
      : ['Walking'],
    // 10. Activity frequency per week
    activityFrequency: user?.activityFrequency || 4,
    // 11. Preferred workout time
    preferredWorkoutTime: user?.preferredWorkoutTime || 'Morning',
    // 12. Available facilities
    availableFacilities: user?.availableFacilities?.length
      ? user.availableFacilities
      : ['No Equipment'],
    // 13. Preferred challenge type
    preferredChallengeType: user?.preferredChallengeType || 'Friends',
    // 14. Notification preferences
    notificationPreferences: {
      dailyReminders: user?.notificationPreferences?.dailyReminders ?? true,
      challengeUpdates: user?.notificationPreferences?.challengeUpdates ?? true,
      teamActivity: user?.notificationPreferences?.teamActivity ?? true,
      weeklySummary: user?.notificationPreferences?.weeklySummary ?? true,
    },
    // 15. Accessibility needs (optional)
    accessibilityNeeds: user?.accessibilityNeeds || '',
    accessibilityOptions: {
      lowImpactOnly: user?.accessibilityOptions?.lowImpactOnly ?? false,
      seatedFriendly: user?.accessibilityOptions?.seatedFriendly ?? false,
      highContrastUI: user?.accessibilityOptions?.highContrastUI ?? false,
      reducedMotion: user?.accessibilityOptions?.reducedMotion ?? false,
    },
  });

  const toggleMulti = (field, value) => {
    setForm((prev) => {
      const current = prev[field];
      const exists = current.includes(value);
      const next = exists
        ? current.length > 1
          ? current.filter((v) => v !== value)
          : current
        : [...current, value];
      return { ...prev, [field]: next };
    });
  };

  const validateStep = () => {
    setError('');
    if (step === 1) {
      if (!form.name.trim() || form.name.trim().length < 2) {
        setError('Please enter your name (at least 2 characters).');
        return false;
      }
      const ageNum = Number(form.age);
      if (!Number.isFinite(ageNum) || ageNum < 14 || ageNum > 99) {
        setError('Please enter a valid age between 14 and 99.');
        return false;
      }
      if (form.height !== '' && (Number(form.height) < 80 || Number(form.height) > 250)) {
        setError('Height should be between 80 cm and 250 cm (or leave it blank).');
        return false;
      }
      if (form.weight !== '' && (Number(form.weight) < 25 || Number(form.weight) > 250)) {
        setError('Weight should be between 25 kg and 250 kg (or leave it blank).');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const handleComplete = async () => {
    if (!validateStep()) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        height: form.height === '' ? null : Number(form.height),
        weight: form.weight === '' ? null : Number(form.weight),
      };
      const { data } = await api.put('/users/onboarding', payload);
      updateUserLocal(data.user);
      addToast(data.message || 'Personalization complete!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save onboarding details.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Logo />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Step {step} of 4</span>
          </div>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-8">
          {STEPS.map((s) => {
            const completed = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="space-y-2">
                <div
                  className={`h-1.5 rounded-full transition-all ${
                    completed || active ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                />
                <p
                  className={`text-xs font-semibold truncate ${
                    active ? 'text-emerald-700' : completed ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {s.id}. {s.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* Main Card */}
        <div className="saas-card p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {STEPS[step - 1].title}
            </h1>
            <p className="text-sm text-slate-500 mt-1">{STEPS[step - 1].subtitle}</p>
          </div>

          {error && (
            <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Full Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-field"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="label-text">Age *</label>
                    <input
                      type="number"
                      min="14"
                      max="99"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      className="input-field"
                      placeholder="e.g. 20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Gender (optional)</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="input-field"
                    >
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g.label} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Branch / Hostel (optional)</label>
                    <input
                      type="text"
                      value={form.branch}
                      onChange={(e) => setForm({ ...form, branch: e.target.value })}
                      className="input-field"
                      placeholder="e.g. CSE 3rd Year"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">Height in cm (optional)</label>
                    <input
                      type="number"
                      min="80"
                      max="250"
                      value={form.height}
                      onChange={(e) => setForm({ ...form, height: e.target.value })}
                      className="input-field"
                      placeholder="Leave blank to skip"
                    />
                  </div>
                  <div>
                    <label className="label-text">Weight in kg (optional)</label>
                    <input
                      type="number"
                      min="25"
                      max="250"
                      value={form.weight}
                      onChange={(e) => setForm({ ...form, weight: e.target.value })}
                      className="input-field"
                      placeholder="Leave blank to skip"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Only used privately to refine estimated calories. Never shown publicly.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div>
                  <label className="label-text">Current Fitness Level *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {FITNESS_LEVELS.map((lvl) => {
                      const selected = form.fitnessLevel === lvl.value;
                      return (
                        <button
                          key={lvl.value}
                          type="button"
                          onClick={() => setForm({ ...form, fitnessLevel: lvl.value })}
                          className={`text-left rounded-xl border p-4 transition-all ${
                            selected
                              ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <p className="text-sm font-bold text-slate-900">{lvl.label}</p>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{lvl.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="label-text">Primary Fitness Goal *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FITNESS_GOALS.map((g) => {
                      const selected = form.fitnessGoal === g.value;
                      return (
                        <button
                          key={g.value}
                          type="button"
                          onClick={() => setForm({ ...form, fitnessGoal: g.value })}
                          className={`text-left rounded-xl border p-3.5 transition-all ${
                            selected
                              ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <p className="text-sm font-bold text-slate-900">{g.value}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{g.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="label-text">Preferred Activities (select one or more) *</label>
                  <div className="flex flex-wrap gap-2.5">
                    {PREFERRED_ACTIVITIES.map((act) => {
                      const selected = form.preferredActivities.includes(act);
                      return (
                        <button
                          key={act}
                          type="button"
                          onClick={() => toggleMulti('preferredActivities', act)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
                            selected
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                          {act}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="label-text">Daily Available Time *</label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {DAILY_TIME_OPTIONS.map((mins) => {
                        const selected = form.dailyAvailableTime === mins;
                        return (
                          <button
                            key={mins}
                            type="button"
                            onClick={() => setForm({ ...form, dailyAvailableTime: mins })}
                            className={`rounded-xl border py-3 text-sm font-bold transition-all ${
                              selected
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                            }`}
                          >
                            {mins} mins
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="label-text">
                      Activity Frequency: {form.activityFrequency} days/week
                    </label>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <input
                        type="range"
                        min="1"
                        max="7"
                        value={form.activityFrequency}
                        onChange={(e) =>
                          setForm({ ...form, activityFrequency: Number(e.target.value) })
                        }
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                      <div className="flex justify-between text-xs font-semibold text-slate-500 mt-2">
                        <span>1 day</span>
                        <span className="text-emerald-700">
                          ~{form.dailyAvailableTime * form.activityFrequency} mins/wk
                        </span>
                        <span>7 days</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label-text">Preferred Workout Time *</label>
                  <div className="grid grid-cols-3 gap-3">
                    {WORKOUT_TIMES.map((wt) => {
                      const selected = form.preferredWorkoutTime === wt;
                      return (
                        <button
                          key={wt}
                          type="button"
                          onClick={() => setForm({ ...form, preferredWorkoutTime: wt })}
                          className={`rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                            selected
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {wt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="label-text">Available Facilities (select all that apply)</label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVAILABLE_FACILITIES.map((fac) => {
                      const selected = form.availableFacilities.includes(fac);
                      return (
                        <button
                          key={fac}
                          type="button"
                          onClick={() => toggleMulti('availableFacilities', fac)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
                            selected
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" />}
                          {fac}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="label-text">Preferred Challenge Type *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {CHALLENGE_TYPES.map((ct) => {
                      const selected = form.preferredChallengeType === ct.value;
                      return (
                        <button
                          key={ct.value}
                          type="button"
                          onClick={() => setForm({ ...form, preferredChallengeType: ct.value })}
                          className={`text-left rounded-xl border p-3.5 transition-all ${
                            selected
                              ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          }`}
                        >
                          <p className="text-sm font-bold text-slate-900">{ct.value}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{ct.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="space-y-6"
              >
                <div>
                  <label className="label-text">Notification Preferences</label>
                  <div className="space-y-2.5">
                    {[
                      {
                        key: 'dailyReminders',
                        label: 'Daily movement reminders',
                        desc: `Gentle nudge around your preferred ${form.preferredWorkoutTime.toLowerCase()} slot`,
                      },
                      {
                        key: 'challengeUpdates',
                        label: 'Campus challenge updates',
                        desc: 'Milestones and active campus challenge alerts',
                      },
                      {
                        key: 'teamActivity',
                        label: 'Team updates',
                        desc: 'When your team joins a challenge or reaches a milestone',
                      },
                      {
                        key: 'weeklySummary',
                        label: 'Weekly progress recap',
                        desc: 'Summary of your weekly minutes, streak, and badges',
                      },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={form.notificationPreferences[item.key]}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              notificationPreferences: {
                                ...form.notificationPreferences,
                                [item.key]: e.target.checked,
                              },
                            })
                          }
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-text">Accessibility Needs (optional)</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                    {[
                      { key: 'lowImpactOnly', label: 'Prefer low-impact activities' },
                      { key: 'seatedFriendly', label: 'Seated / mobility-friendly routines' },
                      { key: 'highContrastUI', label: 'High-contrast dashboard UI' },
                      { key: 'reducedMotion', label: 'Reduced interface animations' },
                    ].map((opt) => (
                      <label
                        key={opt.key}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={form.accessibilityOptions[opt.key]}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              accessibilityOptions: {
                                ...form.accessibilityOptions,
                                [opt.key]: e.target.checked,
                              },
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={form.accessibilityNeeds}
                    onChange={(e) => setForm({ ...form, accessibilityNeeds: e.target.value })}
                    className="input-field resize-none"
                    placeholder="Optional notes (e.g. knee injury recovery, prefer walking/stretching). Always kept private."
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="btn-secondary"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            {step < 4 ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                disabled={saving}
                className="btn-primary"
              >
                <span>{saving ? 'Saving Plan...' : 'Finish & Open Dashboard'}</span>
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
