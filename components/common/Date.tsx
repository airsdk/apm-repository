import { parseISO, isValid } from "date-fns";

const utcDateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatUtcDate(dateString?: string | null): string {
  if (!dateString) return "Unknown";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ? `${dateString}T00:00:00Z`
    : dateString;
  const date = parseISO(normalized);
  if (!isValid(date)) return dateString;

  const parts = utcDateFormatter.formatToParts(date);
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `${day} ${month} ${year}`;
}

export default function DateDisplay({
  dateString,
}: {
  dateString?: string | null;
}) {
  if (!dateString) return <span>Unknown</span>;
  const formatted = formatUtcDate(dateString);
  if (formatted === dateString) return <span>{dateString}</span>;
  return <time dateTime={dateString}>{formatted}</time>;
}
