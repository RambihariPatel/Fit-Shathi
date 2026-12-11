import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  Target,
  Trophy,
  Users,
  Medal,
  Award,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Flame,
  BookOpenCheck,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../constants/fitnessData';
import Logo from './Logo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/activities', label: 'Activities', icon: Activity },
  { to: '/goals', label: 'Fitness Goals', icon: Target },
  { to: '/challenges', label: 'Challenges', icon: Trophy },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/leaderboard', label: 'Leaderboard', icon: Medal },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile & Settings', icon: Settings },
];

const AppShell = ({ children, onQuickLog }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentNav = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to));

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200 border-r border-slate-800/80">
      {/* Brand header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/80">
        <NavLink to="/dashboard" onClick={() => setSidebarOpen(false)}>
          <Logo dark />
        </NavLink>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Campus Companion
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-950/50'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Exam mode badge if active */}
      {user?.examMode && (
        <div className="mx-3.5 mb-3 rounded-xl bg-emerald-950/80 border border-emerald-500/30 p-3">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
            <BookOpenCheck className="h-4 w-4 shrink-0" />
            <span>Exam Mode Active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            Lighter goals & streak protection enabled.
          </p>
        </div>
      )}

      {/* User Mini Profile + Logout */}
      <div className="border-t border-slate-800/80 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/90 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600/20 text-emerald-400 font-bold text-xs border border-emerald-500/30">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">
              {user?.fitnessLevel || 'Student'} • {user?.currentStreak || 0}d streak
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-colors"
            aria-label="Log out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen bg-slate-50 flex ${
        user?.accessibilityOptions?.highContrastUI ? 'contrast-125' : ''
      }`}
    >
      {/* Desktop fixed dark sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {currentNav?.label || 'FitSaathi Campus'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Live streak chip */}
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              <Flame className="h-3.5 w-3.5 text-emerald-600 fill-emerald-500/20" />
              <span>{user?.currentStreak || 0} day streak</span>
            </div>

            {onQuickLog ? (
              <button onClick={onQuickLog} className="btn-primary py-2 px-3.5 text-xs sm:text-sm">
                <Plus className="h-4 w-4" />
                <span>Log Workout</span>
              </button>
            ) : (
              <NavLink to="/activities?log=true" className="btn-primary py-2 px-3.5 text-xs sm:text-sm">
                <Plus className="h-4 w-4" />
                <span>Log Workout</span>
              </NavLink>
            )}
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppShell;
