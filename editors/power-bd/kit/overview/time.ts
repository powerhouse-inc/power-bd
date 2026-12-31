/** Calendar day and clock time of an instant in a time zone. Pure: no clock is read. */
export type LocalTime = { day: string; time: string };

/** One for each time zone: making one takes a hundred times as long as using it. */
const formats = new Map<string, Intl.DateTimeFormat>();
function formatIn(timeZone: string): Intl.DateTimeFormat {
  let format = formats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    formats.set(timeZone, format);
  }
  return format;
}

export function localTime(instant: string, timeZone: string): LocalTime {
  const parts = formatIn(timeZone).formatToParts(new Date(instant));
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return {
    day: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

/** The calendar day `days` after a `YYYY-MM-DD` day. */
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The calendar day (`YYYY-MM-DD`) of an instant in a time zone. */
export function today(now: string, timeZone: string): string {
  return localTime(now, timeZone).day;
}

/**
 * The instant of a calendar day and clock time in a time zone: the reverse of
 * `localTime`. Across a daylight-saving change a clock time can occur twice or
 * not at all; the first offset that reproduces the time wins, else the one
 * after the change.
 */
export function zonedInstant(day: string, time: string, timeZone: string): string {
  const wanted = Date.parse(`${day}T${time}:00Z`);
  const offset = (at: number) => {
    const l = localTime(new Date(at).toISOString(), timeZone);
    return Date.parse(`${l.day}T${l.time}:00Z`) - at;
  };
  let at = wanted - offset(wanted);
  // A second pass settles the offset when the first guess crossed a change.
  at = wanted - offset(at);
  return new Date(at).toISOString();
}
