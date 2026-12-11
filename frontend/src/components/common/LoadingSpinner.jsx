const LoadingSpinner = ({ label = 'Loading...', compact = false }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center ${
        compact ? 'py-8' : 'py-20'
      }`}
    >
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-emerald-200 border-t-emerald-600" />
      {label && <p className="mt-3 text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
};

export default LoadingSpinner;
