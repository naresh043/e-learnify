import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, AlertCircle, Inbox, Star, ChevronRight } from "lucide-react";
import styles from "./ui.module.css";

const cx = (...names) => names.filter(Boolean).join(" ");

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  const variantClass = {
    primary: styles.btnPrimary,
    secondary: styles.btnSecondary,
    ghost: styles.btnGhost,
    accent: styles.btnAccent,
    danger: styles.btnDanger,
  }[variant];

  const sizeClass = {
    sm: styles.btnSm,
    md: styles.btnMd,
    lg: styles.btnLg,
  }[size];

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        styles.btn,
        variantClass,
        sizeClass,
        fullWidth && styles.btnFull,
        className
      )}
      {...props}
    >
      {loading && <span className={styles.btnSpinner} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Badge({ variant = "neutral", className = "", children }) {
  const variantClass = {
    neutral: styles.badgeNeutral,
    primary: styles.badgePrimary,
    accent: styles.badgeAccent,
    success: styles.badgeSuccess,
    warning: styles.badgeWarning,
    danger: styles.badgeDanger,
    info: styles.badgeInfo,
  }[variant];

  return <span className={cx(styles.badge, variantClass, className)}>{children}</span>;
}

export function Card({
  padded = false,
  interactive = false,
  className = "",
  children,
  ...props
}) {
  return (
    <div
      className={cx(
        styles.card,
        padded && styles.cardPadded,
        interactive && styles.cardInteractive,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function ProgressBar({ value = 0, label = "Course progress", className = "" }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className={cx(styles.progressWrap, className)}
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={styles.progressFill} style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function Skeleton({ width = "100%", height = 16, radius, className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={cx(styles.skeleton, className)}
      style={{
        width,
        height,
        borderRadius: radius,
      }}
    />
  );
}

export function CourseCardSkeleton() {
  return (
    <div className={styles.courseSkeletonCard} aria-hidden="true">
      <Skeleton height={168} radius={0} />
      <div className={styles.courseSkeletonBody}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Skeleton width={82} height={22} radius={999} />
          <Skeleton width={64} height={22} radius={999} />
        </div>
        <Skeleton width="85%" height={20} />
        <Skeleton width="60%" height={14} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem" }}>
          <Skeleton width={70} height={20} />
          <Skeleton width={100} height={34} radius={8} />
        </div>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, maxWidth = 520, children }) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={typeof title === "string" ? title : "Dialog"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            className={styles.modalPanel}
            style={{ maxWidth }}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {(title || onClose) && (
              <div className={styles.modalHeader}>
                <h3 className={styles.modalTitle}>{title}</h3>
                {onClose && (
                  <button
                    type="button"
                    className={styles.modalClose}
                    onClick={onClose}
                    aria-label="Close dialog"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className={styles.stateCard}>
      <div className={styles.stateIcon}>
        <Icon size={24} />
      </div>
      <h3 className={styles.stateTitle}>{title}</h3>
      {description && <p className={styles.stateDesc}>{description}</p>}
      {action && <div className={styles.stateActions}>{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this data right now. Please try again.",
  onRetry,
  action,
}) {
  return (
    <div className={styles.stateCard} role="alert">
      <div className={cx(styles.stateIcon, styles.stateIconDanger)}>
        <AlertCircle size={24} />
      </div>
      <h3 className={styles.stateTitle}>{title}</h3>
      <p className={styles.stateDesc}>{description}</p>
      <div className={styles.stateActions}>
        {onRetry && (
          <Button variant="primary" onClick={onRetry}>
            Try Again
          </Button>
        )}
        {action}
      </div>
    </div>
  );
}

export function StarRating({ value = 0, size = 16, onChange, label = "Rating" }) {
  const numValue = Number(value) || 0;
  const interactive = typeof onChange === "function";

  return (
    <div
      className={styles.starsRow}
      role={interactive ? "radiogroup" : "img"}
      aria-label={`${label}: ${numValue} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(numValue);
        if (!interactive) {
          return (
            <Star
              key={star}
              size={size}
              fill={filled ? "#f59e0b" : "none"}
              color={filled ? "#f59e0b" : "var(--border-strong)"}
              aria-hidden="true"
            />
          );
        }
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={Math.round(numValue) === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            className={cx(
              styles.starBtn,
              styles.starBtnInteractive,
              filled && styles.starBtnActive
            )}
            onClick={() => onChange(star)}
          >
            <Star size={size} fill={filled ? "currentColor" : "none"} />
          </button>
        );
      })}
    </div>
  );
}

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
            {idx > 0 && <ChevronRight size={13} aria-hidden="true" />}
            {isLast || !item.to ? (
              <span className={isLast ? styles.breadcrumbCurrent : undefined}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className={styles.breadcrumbLink}>
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export { styles as uiStyles };
