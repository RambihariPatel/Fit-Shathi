import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Activity,
  Flame,
  Target,
  Zap,
  Plus,
  ArrowRight,
  Trophy,
  Award,
  BookOpenCheck,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AppShell from '../components/layout/AppShell';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ActivityModal from '../components/common/ActivityModal';
import BadgeIcon from '../components/common/BadgeIcon';
import { CATEGORY_BADGE_STYLES, formatShortDate } from '../constants/fitnessData';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const DashboardPage = () => {
  const { updateUserLocal } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
      if (res.data?.user) {
        updateUserLocal(res.data.user);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [updateUserLocal]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <AppShell onQuickLog={() => setModalOpen(true)}>
      {loading ? (
        <LoadingSpinner label="Fetching your live campus fitness stats..." />
      ) : !data ? (
        <div className="saas-card p-8 text-center">
          <p className="text-slate-600">Unable to load dashboard right now. Please refresh.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="rounded-2xl bg-slate-950 p-6 sm:p-7 text-white relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                    Goal: {data.user.fitnessGoal}
                  </span>
                  <span className="rounded-full bg-slate-800 px-3 py-0.5 text-xs font-semibold text-slate-300">
                    {data.user.fitnessLevel}
                  </span>
                  {data.stats.examMode && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/30 px-3 py-0.5 text-xs font-semibold text-amber-300">
                      <BookOpenCheck className="h-3.5 w-3.5" />
                      Exam Mode On
                    </span>
                  )}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {getGreeting()}, {data.user.name.split(' ')[0]}!
                </h2>
                <p className="mt-1 text-sm text-slate-400 max-w-xl">
                  {data.stats.activitiesCompleted === 0
                    ? 'Ready to begin? Log your first campus walk, stretch, or workout to start your streak and unlock your First Workout badge.'
                    : `You have logged ${data.stats.weeklyWorkoutMinutes} minutes across ${data.stats.weeklyActivitiesCount} sessions this week. Keep showing up!`}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(true)}
                className="btn-primary bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shrink-0 self-start sm:self-center"
              >
                <Plus className="h-4 w-4" />
                <span>Log a Workout</span>
              </button>
            </div>
          </div>

          {/* 5 KPI Stat Cards — 100% from real DB */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <StatCard
              label="Total Workout Mins"
              value={`${data.stats.totalWorkoutMinutes}`}
              subtext={`${data.stats.weeklyWorkoutMinutes} min this week`}
              icon={Clock}
              accent="emerald"
              delay={0}
            />
            <StatCard
              label="Activities Logged"
              value={data.stats.activitiesCompleted}
              subtext={`${data.stats.weeklyActivitiesCount} this week`}
              icon={Activity}
              accent="sky"
              delay={0.04}
            />
            <StatCard
              label="Current Streak"
              value={`${data.stats.currentStreak}d`}
              subtext={`Best: ${data.stats.longestStreak} days`}
              icon={Flame}
              accent="amber"
              badge={data.stats.examMode ? 'Protected' : null}
              delay={0.08}
            />
            <StatCard
              label="Weekly Goal"
              value={`${data.weeklyGoalProgress.progressPercent}%`}
              subtext={`${data.weeklyGoalProgress.completedMinutes} / ${data.weeklyGoalProgress.targetMinutes} min`}
              icon={Target}
              accent="emerald"
              delay={0.12}
            />
            <StatCard
              label="Est. Calories Burned"
              value={`~${data.stats.estimatedCaloriesBurned}`}
              subtext="MET-based estimate"
              icon={Zap}
              accent="indigo"
              badge="Estimate"
              delay={0.16}
            />
          </div>

          {/* Middle Row: Weekly Activity Chart + Weekly Goal Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Weekly Activity Chart */}
            <div className="lg:col-span-8 saas-card p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Last 7 Days Activity</h3>
                  <p className="text-xs text-slate-500">
                    Daily movement minutes recorded in your activity log
                  </p>
                </div>
                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Full Analytics <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.weeklyChart}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                        fontSize: '12px',
                      }}
                      formatter={(val) => [`${val} min`, 'Duration']}
                    />
                    <Bar
                      dataKey="minutes"
                      fill="#10b981"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly Goal & Personal Achievements */}
            <div className="lg:col-span-4 space-y-6">
              <div className="saas-card p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-slate-900">Weekly Goal Progress</h3>
                  <Link
                    to="/goals"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Manage
                  </Link>
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  {data.weeklyGoalProgress.title}
                </p>
                {data.weeklyGoalProgress.examModeAdjusted && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 mt-2">
                    Exam Mode reduced this week&apos;s target by 40% to keep it stress-free.
                  </p>
                )}

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-600">
                      {data.weeklyGoalProgress.completedMinutes} /{' '}
                      {data.weeklyGoalProgress.targetMinutes} mins
                    </span>
                    <span className="text-emerald-700">
                      {data.weeklyGoalProgress.progressPercent}%
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-500"
                      style={{ width: `${data.weeklyGoalProgress.progressPercent}%` }}
                    />
                  </div>
                  <p className="mt-2.5 text-xs text-slate-500">
                    Sessions completed: {data.weeklyGoalProgress.completedSessions} /{' '}
                    {data.weeklyGoalProgress.targetSessions}
                  </p>
                </div>
              </div>

              {/* Personal Achievements */}
              <div className="saas-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-slate-900">Your Achievements</h3>
                  <Link
                    to="/achievements"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    View all
                  </Link>
                </div>

                {data.achievements.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-center">
                    <Award className="h-7 w-7 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-700">No badges earned yet</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Log your first activity to unlock &ldquo;First Workout&rdquo;!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {data.achievements.slice(0, 3).map((badge) => (
                      <div
                        key={badge.badgeKey}
                        className="flex items-center gap-3 rounded-xl bg-emerald-50/70 border border-emerald-100 p-3"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                          <BadgeIcon name={badge.icon} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-900 truncate">{badge.name}</p>
                          <p className="text-[11px] text-slate-500">
                            Earned {formatShortDate(badge.earnedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row: Recent Activities + Upcoming Campus Challenges */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Recent Activities */}
            <div className="lg:col-span-7 saas-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Recent Activities</h3>
                  <p className="text-xs text-slate-500">
                    Manually logged sessions are labelled self-reported
                  </p>
                </div>
                <Link
                  to="/activities"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  All Activities <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.recentActivities.length === 0 ? (
                <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-8 text-center">
                  <Activity className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800">No activities logged yet</p>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Start with a 15-minute campus walk, stretch, or gym session.
                  </p>
                  <button onClick={() => setModalOpen(true)} className="btn-primary text-xs py-2">
                    <Plus className="h-3.5 w-3.5" /> Log First Activity
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recentActivities.map((act) => (
                    <div
                      key={act._id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              CATEGORY_BADGE_STYLES[act.activityType] ||
                              'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {act.activityType}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            Self-reported
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 truncate">
                          {formatShortDate(act.date)}
                          {act.distance ? ` • ${act.distance} km` : ''}
                          {act.notes ? ` • ${act.notes}` : ''}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-slate-900">{act.duration} min</p>
                        <p className="text-[11px] text-slate-400">
                          ~{act.estimatedCalories} kcal est.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming & Active Challenges */}
            <div className="lg:col-span-5 saas-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Campus Challenges</h3>
                  <p className="text-xs text-slate-500">Join peers in time-bound goals</p>
                </div>
                <Link
                  to="/challenges"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.upcomingChallenges.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No active challenges right now. Create one for your campus!
                </p>
              ) : (
                <div className="space-y-3">
                  {data.upcomingChallenges.map((ch) => (
                    <Link
                      key={ch._id}
                      to={`/challenges/${ch._id}`}
                      className="block rounded-xl border border-slate-200/80 p-3.5 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{ch.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {ch.activityType} • Target {ch.targetMinutes} min •{' '}
                            {ch.participantsCount} joined
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            ch.isJoined
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ch.isJoined ? `${ch.progress.progressPercent}%` : 'Open'}
                        </span>
                      </div>
                      {ch.isJoined && (
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${ch.progress.progressPercent}%` }}
                          />
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                <Info className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{data.stats.caloriesDisclaimer}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <ActivityModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadDashboard}
      />
    </AppShell>
  );
};

export default DashboardPage;
