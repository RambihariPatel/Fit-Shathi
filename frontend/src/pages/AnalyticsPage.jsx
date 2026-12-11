import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Clock, Activity, Flame, Target, Calendar } from 'lucide-react';
import api from '../api/axios';
import AppShell from '../components/layout/AppShell';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  CATEGORY_COLORS,
  CATEGORY_BADGE_STYLES,
  formatShortDate,
} from '../constants/fitnessData';

const AnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics')
      .then((res) => setData(res.data))
      .catch((err) => console.error('Failed to load analytics:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Progress Analytics
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Visual trends computed directly from your MongoDB activity logs, goals, and streaks.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Aggregating your daily, weekly, and monthly analytics..." />
        ) : !data ? (
          <div className="saas-card p-8 text-center text-slate-500">
            Unable to load analytics data.
          </div>
        ) : (
          <>
            {/* Overview KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Total Active Minutes"
                value={`${data.overview.totalMinutes} min`}
                subtext={`Avg ${data.overview.avgDuration} min / session`}
                icon={Clock}
                accent="emerald"
              />
              <StatCard
                label="Total Sessions"
                value={data.overview.totalSessions}
                subtext={`Across ${data.overview.distinctActiveDays} active days`}
                icon={Activity}
                accent="sky"
              />
              <StatCard
                label="Goal Completion"
                value={`${data.goalCompletion.completionPercentage}%`}
                subtext={`${data.goalCompletion.completedGoals} of ${data.goalCompletion.totalGoals} goals met`}
                icon={Target}
                accent="indigo"
              />
              <StatCard
                label="Streak Record"
                value={`${data.overview.currentStreak}d`}
                subtext={`Longest: ${data.overview.longestStreak} days`}
                icon={Flame}
                accent="amber"
              />
            </div>

            {/* Daily Activity Chart (14 Days) */}
            <div className="saas-card p-6">
              <div className="mb-5">
                <h3 className="text-base font-bold text-slate-900">
                  Daily Activity (Last 14 Days)
                </h3>
                <p className="text-xs text-slate-500">
                  Minutes of physical activity logged each day
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.dailyChart}
                    margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                      formatter={(val) => [`${val} min`, 'Active Duration']}
                    />
                    <Area
                      type="monotone"
                      dataKey="minutes"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#emeraldFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly & Monthly Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="saas-card p-6">
                <div className="mb-5">
                  <h3 className="text-base font-bold text-slate-900">
                    Weekly Activity Trend (Last 8 Weeks)
                  </h3>
                  <p className="text-xs text-slate-500">Rolling 7-day duration totals</p>
                </div>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.weeklyChart}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis
                        dataKey="week"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                        formatter={(val) => [`${val} min`, 'Weekly Total']}
                      />
                      <Bar dataKey="minutes" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="saas-card p-6">
                <div className="mb-5">
                  <h3 className="text-base font-bold text-slate-900">
                    Monthly Activity Trend (Last 6 Months)
                  </h3>
                  <p className="text-xs text-slate-500">Semester-wide activity progression</p>
                </div>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={data.monthlyChart}
                      margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                        formatter={(val) => [`${val} min`, 'Monthly Total']}
                      />
                      <Line
                        type="monotone"
                        dataKey="minutes"
                        stroke="#0f172a"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Activity Distribution + Goal Completion & 30-Day Streak History */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Activity Distribution Donut */}
              <div className="lg:col-span-5 saas-card p-6">
                <h3 className="text-base font-bold text-slate-900">Activity Distribution</h3>
                <p className="text-xs text-slate-500 mb-4">Share of minutes by category</p>

                {data.activityDistribution.length === 0 ? (
                  <p className="text-sm text-slate-500 py-14 text-center">
                    Log activities to see your category breakdown.
                  </p>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.activityDistribution}
                            dataKey="minutes"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={52}
                            outerRadius={82}
                            paddingAngle={3}
                          >
                            {data.activityDistribution.map((entry) => (
                              <Cell
                                key={entry.name}
                                fill={CATEGORY_COLORS[entry.name] || '#10b981'}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #e2e8f0',
                              fontSize: '12px',
                            }}
                            formatter={(val) => [`${val} min`, 'Duration']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="w-full space-y-2 mt-2">
                      {data.activityDistribution.map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="flex items-center gap-2 font-semibold text-slate-700">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                backgroundColor: CATEGORY_COLORS[item.name] || '#10b981',
                              }}
                            />
                            {item.name}
                          </span>
                          <span className="text-slate-500 font-semibold">
                            {item.minutes}m ({item.percentage}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Streak History + Goal Completion */}
              <div className="lg:col-span-7 space-y-6">
                {/* 30-day Streak Calendar */}
                <div className="saas-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        30-Day Streak &amp; Consistency History
                      </h3>
                      <p className="text-xs text-slate-500">
                        {data.streakHistory.activeDaysLast30} active days in the last 30 days
                      </p>
                    </div>
                    <Calendar className="h-5 w-5 text-emerald-600" />
                  </div>

                  <div className="grid grid-cols-10 gap-2">
                    {data.streakHistory.last30Days.map((day) => {
                      const intensity =
                        day.minutes === 0
                          ? 'bg-slate-100 text-slate-400 border-slate-200/60'
                          : day.minutes < 20
                          ? 'bg-emerald-200 text-emerald-900 border-emerald-300'
                          : day.minutes < 45
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-emerald-700 text-white border-emerald-800';
                      return (
                        <div
                          key={day.date}
                          title={`${day.date}: ${day.minutes} min (${day.sessions} sessions)`}
                          className={`aspect-square rounded-lg border flex flex-col items-center justify-center text-[11px] font-bold transition-transform hover:scale-105 ${intensity}`}
                        >
                          {day.dayNum}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-2 text-[11px] text-slate-500">
                    <span>Less</span>
                    <span className="h-3 w-3 rounded bg-slate-100 border border-slate-200" />
                    <span className="h-3 w-3 rounded bg-emerald-200" />
                    <span className="h-3 w-3 rounded bg-emerald-500" />
                    <span className="h-3 w-3 rounded bg-emerald-700" />
                    <span>More</span>
                  </div>
                </div>

                {/* Goal Completion Breakdown */}
                <div className="saas-card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Goal Completion Overview
                    </h3>
                    <span className="text-sm font-extrabold text-emerald-700">
                      Avg {data.goalCompletion.averageProgressPercentage}%
                    </span>
                  </div>
                  {data.goalCompletion.goals.length === 0 ? (
                    <p className="text-xs text-slate-500">No fitness goals created yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {data.goalCompletion.goals.slice(0, 4).map((g) => (
                        <div key={g._id}>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-slate-700 truncate">{g.title}</span>
                            <span className="text-emerald-700">{g.progressPercent}%</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-500"
                              style={{ width: `${g.progressPercent}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Workout History Table */}
            <div className="saas-card overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Recent Workout History</h3>
                <span className="text-xs text-slate-500">
                  Showing up to 25 most recent logs
                </span>
              </div>
              {data.workoutHistory.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  No workout history recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Category</th>
                        <th className="px-6 py-3">Duration</th>
                        <th className="px-6 py-3">Est. Calories</th>
                        <th className="px-6 py-3">Reporting</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.workoutHistory.map((w) => (
                        <tr key={w._id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-3 text-slate-600">{formatShortDate(w.date)}</td>
                          <td className="px-6 py-3">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                CATEGORY_BADGE_STYLES[w.activityType] ||
                                'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {w.activityType}
                            </span>
                          </td>
                          <td className="px-6 py-3 font-bold text-slate-900">{w.duration} min</td>
                          <td className="px-6 py-3 text-slate-600">
                            ~{w.estimatedCalories} kcal est.
                          </td>
                          <td className="px-6 py-3">
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              Self-reported
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default AnalyticsPage;
