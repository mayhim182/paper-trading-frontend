export function parseDatetimeLocal(local: string): Date | null {
  const trimmed = local.trim();
  if (!trimmed) {
    return null;
  }
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Today at 00:00 in the user's local timezone (`datetime-local` value). */
export function startOfTodayDatetimeLocal(): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return toDatetimeLocalValue(date);
}

export function nowDatetimeLocal(): string {
  return toDatetimeLocalValue(new Date());
}

export function formatDatetimeLocalDisplay(local: string, emptyLabel = 'Select date & time'): string {
  const date = parseDatetimeLocal(local);
  if (!date) {
    return emptyLabel;
  }
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** `datetime-local` value for binding (`YYYY-MM-DDTHH:mm`). */
export function isoInstantToDatetimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return toDatetimeLocalValue(date);
}

/** API `Instant` string (UTC ISO) from a `datetime-local` value in the user's local timezone. */
export function datetimeLocalToIsoInstant(local: string): string | null {
  const trimmed = local.trim();
  if (!trimmed) {
    return null;
  }
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString();
}
