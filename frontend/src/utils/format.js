const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatSalary(min, max) {
  if (min == null && max == null) return "Salary not disclosed";
  if (min != null && max != null) return `${money.format(min)} - ${money.format(max)} / year`;
  return min != null ? `From ${money.format(min)} / year` : `Up to ${money.format(max)} / year`;
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" });

/** Empty input -> null, otherwise a number (used for optional numeric form fields). */
export const toNumberOrNull = (value) => (value === "" || value == null ? null : Number(value));

/** Stable pastel colours for avatar circles, derived from the name. */
export function avatarStyle(name = "") {
  let hue = 0;
  for (const char of name) hue = (hue * 31 + char.charCodeAt(0)) % 360;
  return { backgroundColor: `hsl(${hue} 75% 93%)`, color: `hsl(${hue} 55% 32%)` };
}

export const initialOf = (name) => (name?.trim()?.[0] ?? "?").toUpperCase();

/** "3 days ago" style label for recent dates, falling back to a normal date. */
export function timeAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return formatDate(iso);
}
