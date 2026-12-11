import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Activity,
  Target,
  Trophy,
  Users,
  Award,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  BookOpenCheck,
  Sparkles,
  HeartHandshake,
  Clock,
  Flame,
  Calendar,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/layout/Logo';

const FALLBACK_CHALLENGES = [
  {
    _id: 'preview-1',
    title: '7-Day Walking Challenge',
    activityType: 'Walking',
    targetMinutes: 140,
    scope: 'Campus',
    description:
      'Walk between lectures, hostels, or around the campus ground to reach 140 active minutes in 7 days.',
  },
  {
    _id: 'preview-2',
    title: '30-Day Fitness Challenge',
    activityType: 'All Activities',
    targetMinutes: 600,
    scope: 'Campus',
    description:
      'Mix walking, yoga, cycling, gym workouts, or team sports to stay active throughout the month.',
  },
  {
    _id: 'preview-3',
    title: 'Daily 20-Minute Workout',
    activityType: 'All Activities',
    targetMinutes: 200,
    scope: 'Individual',
    description:
      'Built for busy college timetables — commit to 20 minutes of movement with zero special equipment.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Personalize Your Routine',
    desc: 'Set your fitness level, daily available time (10–60 mins), preferred activities, and accessibility needs during a 2-minute onboarding.',
  },
  {
    step: '02',
    title: 'Log Everyday Movement',
    desc: 'Record walks, runs, yoga, cycling, gym workouts, or campus sports in seconds — transparently marked as self-reported.',
  },
  {
    step: '03',
    title: 'Join Challenges & Teams',
    desc: 'Team up with your branch, hostel, or friends for time-bound campus challenges that reward showing up consistently.',
  },
  {
    step: '04',
    title: 'Track Streaks & Analytics',
    desc: 'Watch weekly progress charts, earn consistency badges automatically, and protect your streak with Exam Mode.',
  },
];

const KEY_FEATURES = [
  {
    icon: Activity,
    title: 'Inclusive Activity Tracking',
    desc: '9 everyday activity categories from Walking and Stretching to Yoga, Running, Gym, and Team Sports.',
  },
  {
    icon: Target,
    title: 'Adaptive Weekly Goals',
    desc: 'Set personal weekly duration and session targets sized to your schedule, with automatic progress calculation.',
  },
  {
    icon: Trophy,
    title: 'Campus Challenges',
    desc: 'Join 7-day walking sprints, 30-day consistency journeys, or launch custom student-led challenges.',
  },
  {
    icon: Users,
    title: 'Teams & Community',
    desc: 'Create branch, hostel, or club teams with shareable invite codes, collective stats, and team leaderboards.',
  },
  {
    icon: Award,
    title: 'Consistency-First Rewards',
    desc: 'Earn automatic badges and fair points that celebrate regular effort across all fitness levels — not only elite athletes.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Progress Analytics',
    desc: 'Interactive daily, weekly, and monthly Recharts dashboards, activity mix donuts, and 30-day streak calendars.',
  },
];

const STUDENT_BENEFITS = [
  {
    icon: Clock,
    title: 'Fits Busy Academic Timetables',
    desc: 'Start with just 10 or 20 minutes between lectures — small, regular sessions add up across the semester.',
  },
  {
    icon: BookOpenCheck,
    title: 'Exam Mode Streak Protection',
    desc: 'Toggle Exam Mode during mid-sems or finals for lighter weekly targets and forgiving streak protection.',
  },
  {
    icon: HeartHandshake,
    title: 'Welcoming for Every Fitness Level',
    desc: 'Beginners and experienced athletes compete fairly on consistency points, with optional accessibility preferences.',
  },
  {
    icon: ShieldCheck,
    title: 'No Expensive Wearables Needed',
    desc: '100% web-based with honest self-reported activity tracking and privacy-first public profiles.',
  },
];

const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const [challenges, setChallenges] = useState(FALLBACK_CHALLENGES);

  useEffect(() => {
    let active = true;
    api
      .get('/challenges')
      .then((res) => {
        if (active && Array.isArray(res.data?.challenges) && res.data.challenges.length > 0) {
          setChallenges(res.data.challenges.slice(0, 3));
        }
      })
      .catch(() => {
        // Keep clean fallback preview cards if backend is not yet connected
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-emerald-600 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-emerald-600 transition-colors">
              Features
            </a>
            <a href="#benefits" className="hover:text-emerald-600 transition-colors">
              For Students
            </a>
            <a href="#challenges" className="hover:text-emerald-600 transition-colors">
              Challenges
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary py-2 px-4">
                <span>Go to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-emerald-600 px-3 py-2 transition-colors"
                >
                  Log in
                </Link>
                <Link to="/register" className="btn-primary py-2 px-4">
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-white pt-14 pb-20 lg:pt-20 lg:pb-28">
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-teal-100/40 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                <span>Smart India Hackathon • SIH26196 (AICTE)</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Move More.{' '}
                <span className="text-emerald-600">Stay Consistent.</span>{' '}
                Grow Together.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                FitSaathi Campus is your inclusive college fitness companion. Turn everyday
                walks, workouts, yoga, and campus sports into weekly habits, team spirit,
                and clear personal progress — built for real student schedules.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="btn-primary px-6 py-3 text-sm sm:text-base shadow-md shadow-emerald-600/20"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#challenges"
                  className="btn-secondary px-6 py-3 text-sm sm:text-base"
                >
                  <Trophy className="h-4 w-4 text-emerald-600" />
                  <span>Explore Challenges</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Free for students
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Beginner to Advanced friendly
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Exam Mode streak protection
                </span>
              </div>
            </motion.div>

            {/* Hero Illustration Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl border border-slate-200/80 bg-white p-3 shadow-2xl shadow-slate-900/5">
                <img
                  src="/hero-illustration.jpg"
                  alt="College students jogging, practicing yoga, and cycling together on campus"
                  className="w-full rounded-2xl object-cover aspect-[4/3]"
                />

                {/* Subtle floating preview pill - clearly design preview */}
                <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 left-6 rounded-2xl bg-slate-950 text-white px-4 py-3 shadow-xl border border-slate-800">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Consistency-First Scoring</p>
                    <p className="text-[11px] text-slate-400">
                      Rewards regular days, not just top speed
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-2.5 absolute -top-4 right-6 rounded-2xl bg-white px-4 py-2.5 shadow-lg border border-emerald-100">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-800">
                    9 Campus Activity Categories
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              From your first 10-minute walk to a semester-long habit
            </h2>
            <p className="mt-3 text-slate-600">
              Designed so any college student can get started in minutes without friction or
              intimidating fitness jargon.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="saas-card p-6 relative"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white text-sm font-extrabold">
                  {item.step}
                </span>
                <h3 className="mt-5 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Everything a campus fitness community needs
            </h2>
            <p className="mt-3 text-slate-600">
              Personal goal tracking meets social accountability — all in one clean, fast dashboard.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {KEY_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="saas-card-hover p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits for Students */}
      <section id="benefits" className="py-20 bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Built Around College Life
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Why students stick with FitSaathi Campus
              </h2>
              <p className="text-slate-400 leading-relaxed">
                Most fitness apps target competitive athletes or require paid subscriptions and
                wearables. FitSaathi focuses on keeping an entire campus active through realistic
                daily steps, branch/hostel camaraderie, and forgiveness during exam weeks.
              </p>
              <div className="pt-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="btn-primary bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                >
                  <span>Create Your Student Profile</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {STUDENT_BENEFITS.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-white">{b.title}</h3>
                    <p className="mt-2 text-sm text-slate-400 leading-relaxed">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Community & Challenge Preview */}
      <section id="challenges" className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Community & Challenges
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                Active campus challenges waiting for you
              </h2>
            </div>
            <Link
              to={isAuthenticated ? '/challenges' : '/register'}
              className="btn-secondary self-start sm:self-auto"
            >
              <span>View All Challenges</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {challenges.map((ch) => (
              <div
                key={ch._id}
                className="saas-card-hover p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {ch.activityType}
                    </span>
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {ch.scope || 'Campus'}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{ch.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {ch.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                      Target
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      {ch.targetMinutes} mins
                    </p>
                  </div>
                  <Link
                    to={isAuthenticated ? `/challenges/${ch._id}` : '/register'}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    <span>Join Challenge</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-100">
            <div className="md:col-span-5 space-y-3">
              <Logo />
              <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
                A campus fitness companion encouraging college students to maintain regular,
                inclusive, and community-driven physical activity.
              </p>
              <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                <span>SIH26196</span>
                <span className="text-slate-400">•</span>
                <span>AICTE</span>
                <span className="text-slate-400">•</span>
                <span>Fitness & Sports</span>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Project Information
              </p>
              <p className="text-sm text-slate-600">
                Department of Computer Science & Engineering
              </p>
              <p className="text-sm text-slate-600">
                Sagar Institute of Research & Technology-Excellence (SIRTE), Bhopal
              </p>
              <p className="text-xs text-slate-500 pt-1">
                Team: Rambihari Patel, Pradeep Lodhi, Pratik Deshmukh, Nitin Keer
              </p>
            </div>

            <div className="md:col-span-3 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Quick Links
              </p>
              <ul className="space-y-1.5 text-sm text-slate-600">
                <li>
                  <Link to="/register" className="hover:text-emerald-600">
                    Student Registration
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-emerald-600">
                    Student Login
                  </Link>
                </li>
                <li>
                  <a href="#features" className="hover:text-emerald-600">
                    Platform Features
                  </a>
                </li>
                <li>
                  <a href="#challenges" className="hover:text-emerald-600">
                    Campus Challenges
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} FitSaathi Campus. Built for Smart India Hackathon (SIH26196).</p>
            <p>Move More. Stay Consistent. Grow Together.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
