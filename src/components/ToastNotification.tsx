import { motion, AnimatePresence } from "motion/react";
import { useEffect } from "react";
import { X, Sparkles, Bell } from "lucide-react";

export interface ToastItem {
  id: string;
  topic: string;
  text: string;
  durationMs: number;
}

interface ToastNotificationProps {
  toasts: ToastItem[];
  removeToast: (id: string) => void;
}

export default function ToastNotification({ toasts, removeToast }: ToastNotificationProps) {
  return (
    <div
      id="custom-toast-container"
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm sm:max-w-md"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          // Dynamic left border colors exactly matching the design token logic
          let borderClass = "border-l-[5px] border-amber-500"; // Default orange
          let textTopicColor = "text-amber-600";

          const topicLower = toast.topic.toLowerCase();
          if (
            topicLower.includes("gita") ||
            topicLower.includes("ramayan") ||
            topicLower.includes("mahabharat") ||
            topicLower.includes("sanatan")
          ) {
            borderClass = "border-l-[5px] border-[#ff9933]";
            textTopicColor = "text-[#ff9933]";
          } else if (
            topicLower.includes("motivation") ||
            topicLower.includes("study")
          ) {
            borderClass = "border-l-[5px] border-[#138808]";
            textTopicColor = "text-[#138808]";
          } else {
            borderClass = "border-l-[5px] border-[#0078d4]";
            textTopicColor = "text-[#0078d4]";
          }

          return (
            <ToastCard
              key={toast.id}
              toast={toast}
              borderClass={borderClass}
              textTopicColor={textTopicColor}
              removeToast={removeToast}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

interface ToastCardProps {
  key?: string;
  toast: ToastItem;
  borderClass: string;
  textTopicColor: string;
  removeToast: (id: string) => void;
}

function ToastCard({ toast, borderClass, textTopicColor, removeToast }: ToastCardProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(toast.id);
    }, toast.durationMs);
    return () => clearTimeout(timer);
  }, [toast, removeToast]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 120, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 120, scale: 0.95, transition: { duration: 0.25 } }}
      layout
      className={`premium-toast pointer-events-auto w-[350px] bg-white dark:bg-zinc-900 rounded-lg p-4 flex flex-col gap-1.5 shadow-[0_15px_35px_rgba(0,0,0,0.2),_0_1px_5px_rgba(0,0,0,0.1)] border-2 border-gray-100 dark:border-zinc-800 ${borderClass} relative overflow-hidden`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className={`toast-topic text-[11px] uppercase tracking-[1.5px] font-bold ${textTopicColor} flex items-center gap-1`}>
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          {toast.topic}
        </span>
        <button
          onClick={() => removeToast(toast.id)}
          className="text-gray-400 hover:text-gray-700 dark:hover:text-zinc-200 transition-colors p-0.5 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="toast-text text-[14px] leading-relaxed text-zinc-950 dark:text-white font-semibold">
        “{toast.text}”
      </div>

      {/* Dynamic decaying green/saffron progress countdown bar */}
      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-[3px] rounded-full mt-1 overflow-hidden">
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: toast.durationMs / 1000, ease: "linear" }}
          className="h-full bg-gradient-to-r from-[#ff9933] to-[#138808]"
        />
      </div>
    </motion.div>
  );
}
