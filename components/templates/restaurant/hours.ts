import type { HoursPeriod } from "@/lib/types";

/** Day (0=Sun) and minutes since midnight in the restaurant's time zone. */
export function nowIn(timeZone: string, d = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function fmtTime(h: number, m: number): string {
  const hh = ((h + 11) % 12) + 1;
  return `${hh}:${String(m).padStart(2, "0")} ${h < 12 || h === 24 ? "AM" : "PM"}`;
}

/**
 * Open/closed from Google's opening-hours periods (handles past-midnight and
 * 24-hour places). -> { open, label } e.g. { true, "Open now · closes 11:00 PM" }.
 */
export function openStatus(periods: HoursPeriod[], timeZone: string, d = new Date()): { open: boolean; label: string } | null {
  if (!periods?.length) return null;
  if (periods.length === 1 && !periods[0].close) return { open: true, label: "Open 24 hours" };
  const { day, minutes } = nowIn(timeZone, d);
  const week = 7 * 1440;
  const now = day * 1440 + minutes;
  let soonestOpen: { at: number; h: number; m: number; day: number } | null = null;
  for (const p of periods) {
    const start = p.open.day * 1440 + p.open.hour * 60 + p.open.minute;
    let end = p.close ? p.close.day * 1440 + p.close.hour * 60 + p.close.minute : start + 1440;
    if (end <= start) end += week;
    for (const shift of [0, -week]) {
      if (now >= start + shift && now < end + shift) {
        const c = p.close || { hour: p.open.hour, minute: p.open.minute };
        return { open: true, label: `Open now · closes ${fmtTime(c.hour, c.minute)}` };
      }
    }
    let wait = start - now;
    if (wait < 0) wait += week;
    if (!soonestOpen || wait < soonestOpen.at) soonestOpen = { at: wait, h: p.open.hour, m: p.open.minute, day: p.open.day };
  }
  if (!soonestOpen) return { open: false, label: "Closed" };
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const when = soonestOpen.at < 1440 && soonestOpen.day === day ? "today" : soonestOpen.at < 2880 ? "tomorrow" : days[soonestOpen.day];
  return { open: false, label: `Closed · opens ${when === "today" ? "" : when + " "}${fmtTime(soonestOpen.h, soonestOpen.m)}`.replace("  ", " ") };
}
