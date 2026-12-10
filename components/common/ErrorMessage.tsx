import Link from "next/link";
import styles from "./ErrorMessage.module.css";

export default function ErrorMessage({
  title = "Something went wrong",
  message = "We couldn't load the requested resource. Please try again or browse available packages.",
  actionHref = "/packages",
  actionLabel = "Browse packages",
}: {
  title?: string;
  message?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className={styles.card} role="alert">
      <div className={styles.iconWrap} aria-hidden="true">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.message}>{message}</p>
      <Link href={actionHref} className={styles.action}>
        {actionLabel}
      </Link>
    </div>
  );
}
