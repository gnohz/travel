import type { Act, Day } from '../data/types';
export type Option = 'A' | 'B';
const ZONE = 'Europe/Madrid';
/** Calendar date in Spain, YYYY-MM-DD. */
export function spainDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
export function daysUntil(date: string, now = new Date()) {
  return Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${spainDate(now)}T00:00:00Z`)) / 86400000);
}
export function dayFor(days: Day[], id: string | undefined, now = new Date()) {
  return days.find(d => d.date === id) ?? days.find(d => d.date === spainDate(now)) ?? days[0];
}
export function visibleActs(day: Day, option: Option): Act[] {
  return day.acts.filter(a => !a.option || a.option === option);
}
/** Activities that show a photo: a place is pictured only the first time it comes up in the trip. */
export function pictured(days: Day[], day: Day, option: Option): Set<string> {
  const seen = new Set(days.slice(0, days.findIndex(d => d.date === day.date)).flatMap(d => d.acts.flatMap(a => a.place ? [a.place] : [])));
  return new Set(visibleActs(day, option).filter(a => a.place && !seen.has(a.place) && seen.add(a.place)).map(a => a.id));
}
export function hasOptions(day: Day) { return day.acts.some(a => a.option); }
export function shortDate(date: string) { return `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`; }
export function mapLinks(query: string) {
  const q = encodeURIComponent(query);
  return { apple: `https://maps.apple.com/?q=${q}`, google: `https://www.google.com/maps/search/?api=1&query=${q}` };
}
