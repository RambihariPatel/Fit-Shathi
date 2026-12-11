import { Activity } from 'lucide-react';

const Logo = ({ dark = false, compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm shadow-emerald-600/25">
        <Activity className="h-5 w-5 stroke-[2.5]" />
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-white" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`block text-lg font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Fit<span className="text-emerald-500">Saathi</span>
          </span>
          <span
            className={`block text-[10px] font-semibold uppercase tracking-[0.14em] ${
              dark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Campus
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
