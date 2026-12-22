import { BookOpen } from "lucide-react";
import styles from "./loadingSpinner.module.css";

export default function LoadingSpinner({ fullScreen = false, label = "Loading..." }) {
  return (
    <div
      className={`${styles.wrap} ${fullScreen ? styles.fullScreen : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className={styles.brand}>
        <div className={styles.ring} aria-hidden="true" />
        <BookOpen size={22} />
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
