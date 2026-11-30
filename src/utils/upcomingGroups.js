// Date helpers for the Upcoming timeline. Dates are "YYYY-MM-DD" strings, handled by hand
// (never new Date("2026-12-05")) so time zones can't move a release to another day.

const DAY = 86400000;

export function parseDay(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; // local midnight
}

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const daysBetween = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const mondayOf = (d) => addDays(startOfDay(d), -((d.getDay() + 6) % 7));

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "Today" | "Tomorrow" | "This week" | "Next week" | "December" | "January 2027"
export function groupLabel(date, now = new Date()) {
  const diff = daysBetween(now, date);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Tomorrow";
  const thisWeekEnd = addDays(mondayOf(now), 6);
  const nextWeekEnd = addDays(mondayOf(now), 13);
  if (date <= thisWeekEnd) return "This week";
  if (date <= nextWeekEnd) return "Next week";
  const name = MONTHS[date.getMonth()];
  return date.getFullYear() === now.getFullYear() ? name : `${name} ${date.getFullYear()}`;
}

// items are sorted by releaseDate already; consecutive items with the same label form a section
export function groupItems(items, now = new Date()) {
  const sections = [];
  for (const item of items) {
    const date = parseDay(item.releaseDate);
    if (!date) continue;
    const title = groupLabel(date, now);
    const last = sections[sections.length - 1];
    if (last && last.title === title) last.data.push(item);
    else sections.push({ title, data: [item] });
  }
  return sections;
}

export function countdown(date, now = new Date()) {
  const n = daysBetween(now, date);
  if (n <= 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n < 14) return `in ${n} days`;
  if (n < 60) return `in ${Math.round(n / 7)} weeks`;
  return `in ${Math.round(n / 30)} months`;
}

export function dateText(date) {
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
