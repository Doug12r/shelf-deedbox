import type { Toast as ToastType } from "../hooks/useToast";

export default function ToastContainer({ toasts }: { toasts: ToastType[] }) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex flex-col items-center gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast-animate px-6 py-3 rounded-full shadow-lg pointer-events-auto flex items-center gap-2 text-sm font-medium ${
            t.type === "success"
              ? "bg-emerald-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          <span>{t.type === "success" ? "✓" : "!"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
