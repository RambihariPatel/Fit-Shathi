import { useEffect, useState } from 'react';
import { Award, Flame, Trophy, Lock, CheckCircle2, BookOpenCheck } from 'lucide-react';
import api from '../api/axios';
import AppShell from '../components/layout/AppShell';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import BadgeIcon from '../components/common/BadgeIcon';
import { formatShortDate } from '../constants/fitnessData';

const AchievementsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/badges')
      .then((res) => setData(res.data))
      .catch((err) => console.error('Failed to load badges:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Rewards &amp; Achievements
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Badges are awarded automatically when your logged activities, streaks, challenges,
            or team participation meet real milestones.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Evaluating your milestones and streaks..." />
        ) : !data ? (
          <div className="saas-card p-8 text-center text-slate-500">
            Could not load achievements right now.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Badges Unlocked"
                value={`${data.earnedCount} / ${data.totalCount}`}
                subtext={`${Math.round((data.earnedCount / Math.max(1, data.totalCount)) * 100)}% collection complete`}
                icon={Award}
                accent="emerald"
              />
              <StatCard
                label="Current Streak"
                value={`${data.currentStreak} days`}
                subtext={
                  data.examMode
                    ? 'Exam Mode active (1-day rest grace)'
                    : 'Log movement daily to grow streak'
                }
                icon={Flame}
                accent="amber"
                badge={data.examMode ? 'Protected' : null}
              />
              <StatCard
                label="Best Streak"
                value={`${data.longestStreak} days`}
                subtext="Your personal campus record"
                icon={Trophy}
                accent="indigo"
              />
            </div>

            {data.examMode && (
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-3.5 text-sm text-emerald-900">
                <BookOpenCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>
                  <strong>Exam Mode Streak Protection is ON:</strong> Skipping a single study day
                  will not reset your active streak.
                </span>
              </div>
            )}

            {/* Badges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.badges.map((badge) => (
                <div
                  key={badge.key}
                  className={`rounded-2xl border p-6 transition-all flex flex-col justify-between ${
                    badge.earned
                      ? 'bg-white border-emerald-200 shadow-card ring-1 ring-emerald-500/15'
                      : 'bg-slate-50/80 border-slate-200/80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                          badge.earned
                            ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm shadow-emerald-600/30'
                            : 'bg-slate-200/80 text-slate-500'
                        }`}
                      >
                        <BadgeIcon name={badge.icon} className="h-6 w-6" />
                      </div>

                      {badge.earned ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          <Lock className="h-3 w-3" /> Locked
                        </span>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {badge.category}
                      </p>
                      <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                        {badge.name}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                        {badge.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200/70">
                    {badge.earned ? (
                      <p className="text-xs font-semibold text-emerald-700">
                        Earned on {formatShortDate(badge.earnedAt)}
                      </p>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                          <span>Target: {badge.targetLabel}</span>
                          <span>
                            {Math.min(badge.currentValue, badge.targetValue)} / {badge.targetValue}{' '}
                            ({badge.progressPercent}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${badge.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default AchievementsPage;
