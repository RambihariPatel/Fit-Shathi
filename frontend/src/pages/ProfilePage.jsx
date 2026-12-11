import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Sliders,
  Bell,
  HeartHandshake,
  Lock,
  LogOut,
  Save,
  BookOpenCheck,
  ShieldCheck,
  Check,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AppShell from '../components/layout/AppShell';
import {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIME_OPTIONS,
  PREFERRED_ACTIVITIES,
  WORKOUT_TIMES,
  AVAILABLE_FACILITIES,
  CHALLENGE_TYPES,
  GENDER_OPTIONS,
  getInitials,
} from '../constants/fitnessData';

const TABS = [
  { id: 'personal', label: 'Personal Profile', icon: User },
  { id: 'fitness', label: 'Fitness Preferences', icon: Sliders },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'accessibility', label: 'Exam Mode & Accessibility', icon: HeartHandshake },
  { id: 'security', label: 'Security', icon: Lock },
];

const ProfilePage = () => {
  const { user, updateUserLocal, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('personal');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    branch: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    fitnessLevel: 'Beginner',
    fitnessGoal: 'Stay Active',
    dailyAvailableTime: 20,
    preferredActivities: ['Walking'],
    activityFrequency: 4,
    preferredWorkoutTime: 'Morning',
    availableFacilities: ['No Equipment'],
    preferredChallengeType: 'Solo',
    examMode: false,
    notificationPreferences: {
      dailyReminders: true,
      challengeUpdates: true,
      teamActivity: true,
      weeklySummary: true,
    },
    accessibilityNeeds: '',
    accessibilityOptions: {
      lowImpactOnly: false,
      seatedFriendly: false,
      highContrastUI: false,
      reducedMotion: false,
    },
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        branch: user.branch || '',
        age: user.age ? String(user.age) : '',
        gender: user.gender || '',
        height: user.height ? String(user.height) : '',
        weight: user.weight ? String(user.weight) : '',
        fitnessLevel: user.fitnessLevel || 'Beginner',
        fitnessGoal: user.fitnessGoal || 'Stay Active',
        dailyAvailableTime: user.dailyAvailableTime || 20,
        preferredActivities: user.preferredActivities?.length
          ? user.preferredActivities
          : ['Walking'],
        activityFrequency: user.activityFrequency || 4,
        preferredWorkoutTime: user.preferredWorkoutTime || 'Morning',
        availableFacilities: user.availableFacilities?.length
          ? user.availableFacilities
          : ['No Equipment'],
        preferredChallengeType: user.preferredChallengeType || 'Solo',
        examMode: Boolean(user.examMode),
        notificationPreferences: {
          dailyReminders: user.notificationPreferences?.dailyReminders ?? true,
          challengeUpdates: user.notificationPreferences?.challengeUpdates ?? true,
          teamActivity: user.notificationPreferences?.teamActivity ?? true,
          weeklySummary: user.notificationPreferences?.weeklySummary ?? true,
        },
        accessibilityNeeds: user.accessibilityNeeds || '',
        accessibilityOptions: {
          lowImpactOnly: user.accessibilityOptions?.lowImpactOnly ?? false,
          seatedFriendly: user.accessibilityOptions?.seatedFriendly ?? false,
          highContrastUI: user.accessibilityOptions?.highContrastUI ?? false,
          reducedMotion: user.accessibilityOptions?.reducedMotion ?? false,
        },
      });
    }
  }, [user]);

  const toggleArrayItem = (field, val) => {
    setForm((prev) => {
      const list = prev[field];
      const next = list.includes(val)
        ? list.length > 1
          ? list.filter((i) => i !== val)
          : list
        : [...list, val];
      return { ...prev, [field]: next };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: form.age === '' ? null : Number(form.age),
        height: form.height === '' ? null : Number(form.height),
        weight: form.weight === '' ? null : Number(form.weight),
      };
      const { data } = await api.put('/users/profile', payload);
      updateUserLocal(data.user);
      addToast(data.message || 'Settings saved!');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      addToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmNewPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    setPwSaving(true);
    try {
      const { data } = await api.put('/users/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      addToast(data.message || 'Password updated securely.');
      setPwForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to change password.', 'error');
    } finally {
      setPwSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Profile &amp; Settings
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Update your onboarding preferences, privacy-protected personal info, Exam Mode, and
              account security.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-secondary text-rose-600 hover:bg-rose-50 hover:border-rose-200 self-start sm:self-auto"
          >
            <LogOut className="h-4 w-4" />
            <span>Log Out</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Settings Nav + Identity Card */}
          <div className="lg:col-span-4 space-y-4">
            <div className="saas-card p-5 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-emerald-400 text-lg font-extrabold">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                  {user?.fitnessLevel} • {user?.fitnessGoal}
                </p>
              </div>
            </div>

            <div className="saas-card p-2 space-y-1">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-900 text-slate-300 p-4 text-xs leading-relaxed">
              <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
                <ShieldCheck className="h-4 w-4" /> Privacy Protection
              </div>
              Your email, height, weight, gender, and accessibility notes are strictly private
              and never displayed on campus leaderboards or team rosters.
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-8">
            {activeTab !== 'security' ? (
              <form onSubmit={handleSaveProfile} className="saas-card p-6 sm:p-8 space-y-6">
                {activeTab === 'personal' && (
                  <>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Personal Details</h3>
                      <p className="text-xs text-slate-500">
                        Optional physical metrics remain private and are only used to refine
                        estimated calories.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text">Full Name *</label>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="input-field"
                          required
                        />
                      </div>
                      <div>
                        <label className="label-text">Email (Private)</label>
                        <input
                          type="email"
                          value={user?.email || ''}
                          disabled
                          className="input-field bg-slate-50 text-slate-500 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text">Branch / Department</label>
                        <input
                          type="text"
                          value={form.branch}
                          onChange={(e) => setForm({ ...form, branch: e.target.value })}
                          className="input-field"
                          placeholder="e.g. CSE, ECE, Hostel A"
                        />
                      </div>
                      <div>
                        <label className="label-text">Age</label>
                        <input
                          type="number"
                          min="14"
                          max="99"
                          value={form.age}
                          onChange={(e) => setForm({ ...form, age: e.target.value })}
                          className="input-field"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                        <label className="label-text">Height cm (optional)</label>
                        <input
                          type="number"
                          min="80"
                          max="250"
                          value={form.height}
                          onChange={(e) => setForm({ ...form, height: e.target.value })}
                          className="input-field"
                          placeholder="Optional"
                        />
                      </div>
                      <div>
                        <label className="label-text">Weight kg (optional)</label>
                        <input
                          type="number"
                          min="25"
                          max="250"
                          value={form.weight}
                          onChange={(e) => setForm({ ...form, weight: e.target.value })}
                          className="input-field"
                          placeholder="Optional"
                        />
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'fitness' && (
                  <>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Fitness Preferences</h3>
                      <p className="text-xs text-slate-500">
                        Adjust your onboarding preferences anytime as your semester schedule
                        changes.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-text">Fitness Level</label>
                        <select
                          value={form.fitnessLevel}
                          onChange={(e) => setForm({ ...form, fitnessLevel: e.target.value })}
                          className="input-field"
                        >
                          {FITNESS_LEVELS.map((l) => (
                            <option key={l.value} value={l.value}>
                              {l.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label-text">Fitness Goal</label>
                        <select
                          value={form.fitnessGoal}
                          onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
                          className="input-field"
                        >
                          {FITNESS_GOALS.map((g) => (
                            <option key={g.value} value={g.value}>
                              {g.value}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="label-text">Daily Available Time</label>
                        <select
                          value={form.dailyAvailableTime}
                          onChange={(e) =>
                            setForm({ ...form, dailyAvailableTime: Number(e.target.value) })
                          }
                          className="input-field"
                        >
                          {DAILY_TIME_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {m} minutes
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label-text">Days / Week</label>
                        <input
                          type="number"
                          min="1"
                          max="7"
                          value={form.activityFrequency}
                          onChange={(e) =>
                            setForm({ ...form, activityFrequency: Number(e.target.value) })
                          }
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="label-text">Preferred Workout Time</label>
                        <select
                          value={form.preferredWorkoutTime}
                          onChange={(e) =>
                            setForm({ ...form, preferredWorkoutTime: e.target.value })
                          }
                          className="input-field"
                        >
                          {WORKOUT_TIMES.map((wt) => (
                            <option key={wt} value={wt}>
                              {wt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Preferred Activities</label>
                      <div className="flex flex-wrap gap-2">
                        {PREFERRED_ACTIVITIES.map((act) => {
                          const selected = form.preferredActivities.includes(act);
                          return (
                            <button
                              key={act}
                              type="button"
                              onClick={() => toggleArrayItem('preferredActivities', act)}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                                selected
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-slate-200 bg-white text-slate-700'
                              }`}
                            >
                              {selected && <Check className="h-3.5 w-3.5" />} {act}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Available Facilities</label>
                      <div className="flex flex-wrap gap-2">
                        {AVAILABLE_FACILITIES.map((fac) => {
                          const selected = form.availableFacilities.includes(fac);
                          return (
                            <button
                              key={fac}
                              type="button"
                              onClick={() => toggleArrayItem('availableFacilities', fac)}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                                selected
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-slate-200 bg-white text-slate-700'
                              }`}
                            >
                              {selected && <Check className="h-3.5 w-3.5" />} {fac}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Preferred Challenge Type</label>
                      <div className="grid grid-cols-3 gap-3">
                        {CHALLENGE_TYPES.map((ct) => (
                          <button
                            key={ct.value}
                            type="button"
                            onClick={() =>
                              setForm({ ...form, preferredChallengeType: ct.value })
                            }
                            className={`rounded-xl border py-2.5 text-xs font-bold ${
                              form.preferredChallengeType === ct.value
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            {ct.value}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'notifications' && (
                  <>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Notification Preferences
                      </h3>
                      <p className="text-xs text-slate-500">
                        Choose which campus fitness reminders and summaries you want to receive.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {[
                        {
                          key: 'dailyReminders',
                          label: 'Daily movement reminders',
                          desc: 'Friendly reminder aligned with your preferred workout time.',
                        },
                        {
                          key: 'challengeUpdates',
                          label: 'Campus challenge alerts',
                          desc: 'Updates when challenges start or you near your target.',
                        },
                        {
                          key: 'teamActivity',
                          label: 'Team progress updates',
                          desc: 'Highlights from your branch or hostel team.',
                        },
                        {
                          key: 'weeklySummary',
                          label: 'Weekly summary report',
                          desc: 'Your weekly workout duration, streak, and goal summary.',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4 cursor-pointer hover:bg-slate-50"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900">{item.label}</p>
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
                            className="mt-1 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                          />
                        </label>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === 'accessibility' && (
                  <>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Exam Mode &amp; Accessibility Preferences
                      </h3>
                      <p className="text-xs text-slate-500">
                        Make FitSaathi Campus comfortable during exam weeks and tailored to your
                        accessibility needs.
                      </p>
                    </div>

                    {/* Exam Mode Toggle Card */}
                    <label className="flex items-start justify-between gap-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-5 cursor-pointer">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                          <BookOpenCheck className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            Exam Mode (Lighter Goals &amp; Streak Protection)
                          </p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Lowers your weekly dashboard target by 40% and grants a 1-day rest
                            grace so busy exam days never break your streak.
                          </p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={form.examMode}
                        onChange={(e) => setForm({ ...form, examMode: e.target.checked })}
                        className="mt-1 h-5 w-5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { key: 'lowImpactOnly', label: 'Prefer low-impact workouts' },
                        { key: 'seatedFriendly', label: 'Seated / mobility-friendly options' },
                        { key: 'highContrastUI', label: 'High-contrast dashboard mode' },
                        { key: 'reducedMotion', label: 'Reduce UI motion & animations' },
                      ].map((opt) => (
                        <label
                          key={opt.key}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3.5 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50"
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
                            className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>

                    <div>
                      <label className="label-text">Accessibility Notes (private &amp; optional)</label>
                      <textarea
                        rows={3}
                        value={form.accessibilityNeeds}
                        onChange={(e) =>
                          setForm({ ...form, accessibilityNeeds: e.target.value })
                        }
                        className="input-field resize-none"
                        placeholder="Any personal accessibility needs or physical accommodations you want saved privately."
                      />
                    </div>
                  </>
                )}

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button type="submit" disabled={saving} className="btn-primary">
                    <Save className="h-4 w-4" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            ) : (
              /* Security / Change Password Form */
              <form onSubmit={handlePasswordChange} className="saas-card p-6 sm:p-8 space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Change Password</h3>
                  <p className="text-xs text-slate-500">
                    Your password is securely hashed using bcrypt before saving to MongoDB.
                  </p>
                </div>

                <div>
                  <label className="label-text">Current Password *</label>
                  <input
                    type="password"
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, currentPassword: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-text">New Password *</label>
                    <input
                      type="password"
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                      className="input-field"
                      placeholder="Minimum 6 characters"
                      required
                    />
                  </div>
                  <div>
                    <label className="label-text">Confirm New Password *</label>
                    <input
                      type="password"
                      value={pwForm.confirmNewPassword}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, confirmNewPassword: e.target.value })
                      }
                      className="input-field"
                      placeholder="Re-enter new password"
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button type="submit" disabled={pwSaving} className="btn-primary">
                    <Lock className="h-4 w-4" />
                    <span>{pwSaving ? 'Updating...' : 'Update Password'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default ProfilePage;
