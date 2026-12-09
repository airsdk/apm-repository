import styles from "./PackageIcon.module.css";

interface PackageIconProps {
  type: string;
  size?: "sm" | "md" | "lg";
}

export default function PackageIcon({ type, size = "md" }: PackageIconProps) {
  const normalized = (type || "swc").toLowerCase();

  return (
    <span
      className={`${styles.frame} ${styles[size]}`}
      data-type={normalized}
      aria-hidden="true"
    >
      {normalized === "ane" ? (
        <img className={styles.img} src="/images/icon-ane.png" alt="" />
      ) : normalized === "template" ? (
        <img className={styles.img} src="/images/icon-template.svg" alt="" />
      ) : normalized === "src" ? (
        <svg
          className={styles.svg}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      ) : (
        <img className={styles.img} src="/images/icon-swc.png" alt="" />
      )}
    </span>
  );
}
