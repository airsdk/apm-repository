import { useId, FormEvent, useState, useEffect } from "react";
import { useRouter } from "next/router";
import styles from "./SearchBar.module.css";

interface SearchBarProps {
  variant?: "hero" | "header" | "page";
  text?: string;
  typeFilter?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export default function SearchBar({
  variant = "page",
  text = "",
  typeFilter,
  placeholder = "Search ANEs, SWCs, templates… (e.g. starling, adverts, firebase)",
  autoFocus = false,
}: SearchBarProps) {
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState(text);

  useEffect(() => {
    setValue(text);
  }, [text]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const trimmed = value.trim();
    if (trimmed) params.set("q", trimmed);
    if (typeFilter && typeFilter !== "all") params.set("type", typeFilter);
    const qs = params.toString();
    void router.push(qs ? `/packages?${qs}` : "/packages");
  };

  return (
    <form
      action="/packages"
      method="get"
      role="search"
      className={`${styles.form} ${styles[variant]}`}
      onSubmit={handleSubmit}
    >
      <label htmlFor={id} className="visually-hidden">
        Search AIR packages
      </label>
      <span className={styles.icon} aria-hidden="true">
        <svg
          width={variant === "hero" ? 20 : 16}
          height={variant === "hero" ? 20 : 16}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </span>
      <input
        id={id}
        name="q"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          variant === "header" ? "Search packages…" : placeholder
        }
        autoFocus={autoFocus}
        className={styles.input}
      />
      {typeFilter && typeFilter !== "all" && (
        <input type="hidden" name="type" value={typeFilter} />
      )}
      {variant !== "header" && (
        <button type="submit" className={styles.submitBtn}>
          Search
        </button>
      )}
    </form>
  );
}
