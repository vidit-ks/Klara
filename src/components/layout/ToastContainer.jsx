import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ToastContainer() {
  const { toasts } = useStore();

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="bg-[#171717] text-[#F5F1E9] px-4 py-3 border border-[#B69A72]/40 shadow-xl flex items-center gap-3 min-w-[240px]"
          >
            <span className="w-5 h-5 rounded-full bg-[#B69A72] text-[#171717] flex items-center justify-center shrink-0">
              <Check className="w-3 h-3" strokeWidth={2.4} />
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.14em] font-medium truncate">
                {toast.message}
              </p>
              {toast.detail && (
                <p className="text-[11px] text-[#D9D3C8] truncate">{toast.detail}</p>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
