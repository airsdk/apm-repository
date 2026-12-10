import styles from "./Spinner.module.css";

export default function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className={styles.wrap} role="status" aria-label={label}>
      <span className={styles.ring} aria-hidden="true" />
      <span className={styles.label}>{label}…</span>
    </div>
  );
}
