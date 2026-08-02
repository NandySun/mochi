import { motion, AnimatePresence } from "framer-motion";
import { spring } from "../animations/tokens";
import { useToast, ToastType } from "../hooks/useToast";

const TYPE_COLOR: Record<ToastType, string> = {
  success: "#5aaa96",
  error: "#c97a6e",
  info: "#aea59c",
  warning: "#c47e3a",
};

const IconSuccess = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const IconError = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const IconInfo = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);
const IconWarning = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.29 3.86 L1.82 18 a2 2 0 0 0 1.71 3 h16.94 a2 2 0 0 0 1.71 -3 L13.71 3.86 a2 2 0 0 0 -3.42 0 z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const ICONS = {
  success: IconSuccess,
  error: IconError,
  info: IconInfo,
  warning: IconWarning,
} as const;

interface ToastItemProps {
  id: number;
  type: ToastType;
  message: string;
  action?: { label: string; onClick: () => void };
}

function ToastItem({ id, type, message, action }: ToastItemProps) {
  const { dismiss } = useToast();
  const Icon = ICONS[type];
  const color = TYPE_COLOR[type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.95, transition: { duration: 0.18 } }}
      transition={spring.gentle}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 14px",
        borderRadius: 8,
        background: "var(--color-overlay)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: `1px solid ${color}33`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        minWidth: 280,
        maxWidth: 400,
        pointerEvents: "auto",
      }}
    >
      <div style={{ color, flexShrink: 0, paddingTop: 1, display: "flex" }}>
        <Icon />
      </div>
      <div
        style={{
          flex: 1,
          fontSize: 12,
          color: "var(--color-text)",
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {message}
      </div>
      {action && (
        <button
          onClick={() => {
            action.onClick();
            dismiss(id);
          }}
          style={{
            background: "transparent",
            border: `1px solid ${color}66`,
            borderRadius: 4,
            color,
            fontSize: 11,
            padding: "2px 8px",
            cursor: "pointer",
            flexShrink: 0,
            fontFamily: "inherit",
          }}
        >
          {action.label}
        </button>
      )}
      <button
        onClick={() => dismiss(id)}
        aria-label="关闭"
        style={{
          background: "transparent",
          border: "none",
          color: "var(--color-text-muted)",
          cursor: "pointer",
          padding: 0,
          marginLeft: 2,
          flexShrink: 0,
          display: "flex",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const { toasts } = useToast();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        pointerEvents: "none",
        maxWidth: 400,
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            id={t.id}
            type={t.type}
            message={t.message}
            action={t.action}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
