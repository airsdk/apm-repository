import styles from "./PackageIcon.module.css";

interface PackageIconProps {
  type: string;
  size?: "sm" | "md" | "lg";
}

const ICON_MAP: Record<string, string> = {
  ane: "/images/icon-ane.svg",
  swc: "/images/icon-swc.svg",
  src: "/images/icon-src.svg",
  template: "/images/icon-template.svg",
};

export default function PackageIcon({ type, size = "md" }: PackageIconProps) {
  const normalized = (type || "swc").toLowerCase();
  const src = ICON_MAP[normalized] ?? ICON_MAP.swc;

  return (
    <span
      className={`${styles.frame} ${styles[size]}`}
      data-type={normalized}
      aria-hidden="true"
    >
      <img className={styles.img} src={src} alt="" />
    </span>
  );
}
