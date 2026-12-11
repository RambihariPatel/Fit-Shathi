import { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Award, X, Info } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', title = null) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
      setTimeout(() => {
        removeToast(id);
      }, 4500);
    },
    [removeToast]
  );

  const notifyBadges = useCallback(
    (badges = []) => {
      if (!Array.isArray(badges) || badges.length === 0) return;
      badges.forEach((b) => {
        addToast(`You unlocked the "${b.name}" badge!`, 'badge', 'Achievement Unlocked');
      });
    },
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ addToast, notifyBadges }}>
      {children}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const styles = {
              success: 'bg-white border-emerald-200 text-slate-900',
              error: 'bg-white border-rose-200 text-slate-900',
              info: 'bg-white border-slate-200 text-slate-900',
              badge: 'bg-slate-900 border-emerald-500/40 text-white',
            }[toast.type] || 'bg-white border-slate-200 text-slate-900';

            const icon = {
              success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
              error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
              info: <Info className="w-5 h-5 text-sky-500 shrink-0" />,
              badge: <Award className="w-5 h-5 text-emerald-400 shrink-0" />,
            }[toast.type];

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg ${styles}`}
              >
                {icon}
                <div className="flex-1 min-w-0">
                  {toast.title && (
                    <p
                      className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${
                        toast.type === 'badge' ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {toast.title}
                    </p>
                  )}
                  <p className="text-sm font-medium leading-snug">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg"
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};
