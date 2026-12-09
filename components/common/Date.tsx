import { parseISO, format, isValid } from "date-fns";

export default function DateDisplay({
  dateString,
  formatPattern = "d MMM yyyy",
}: {
  dateString?: string | null;
  formatPattern?: string;
}) {
  if (!dateString) return <span>Unknown</span>;
  const date = parseISO(dateString);
  if (!isValid(date)) return <span>{dateString}</span>;
  return <time dateTime={dateString}>{format(date, formatPattern)}</time>;
}
