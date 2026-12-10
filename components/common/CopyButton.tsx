import type { ButtonHTMLAttributes } from "react";

interface CopyButtonProps {
  targetId: string;
  label: string;
  variant?: "dark" | "light";
  className?: string;
}

export default function CopyButton({
  targetId,
  label,
  variant = "dark",
  className = "",
}: CopyButtonProps) {
  const commandProps = {
    command: "--copy",
    commandfor: targetId,
  } as ButtonHTMLAttributes<HTMLButtonElement>;

  return (
    <span className={`copyWrapper ${className}`}>
      <button
        type="button"
        className={`copyBtn ${variant === "light" ? "copyBtnLight" : ""}`}
        aria-label={label}
        {...commandProps}
      >
        <svg
          className="iconCopy"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </svg>
        <svg
          className="iconCheck"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </button>
      <span className="copyTip" role="status" />
    </span>
  );
}
