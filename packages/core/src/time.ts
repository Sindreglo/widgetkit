export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function timeToPercent(date: Date, startHour: number, endHour: number): number {
  const totalMinutes = (endHour - startHour) * 60;
  const elapsed = (date.getHours() - startHour) * 60 + date.getMinutes();
  return clamp((elapsed / totalMinutes) * 100, 0, 100);
}

export function percentToTime(
  percent: number,
  startHour: number,
  endHour: number,
  baseDate: Date,
): Date {
  const totalMinutes = (endHour - startHour) * 60;
  const elapsed = (clamp(percent, 0, 100) / 100) * totalMinutes;
  const result = new Date(baseDate);
  result.setHours(startHour, 0, 0, 0);
  result.setMinutes(result.getMinutes() + Math.round(elapsed));
  return result;
}

export function snapToInterval(date: Date, minutes: number): Date {
  if (minutes <= 0) return new Date(date);
  const result = new Date(date);
  const totalMinutes = result.getHours() * 60 + result.getMinutes();
  const snapped = Math.min(Math.round(totalMinutes / minutes) * minutes, 1439);
  result.setHours(Math.floor(snapped / 60), snapped % 60, 0, 0);
  return result;
}

export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toInputTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return date.getFullYear() === today.getFullYear()
    && date.getMonth() === today.getMonth()
    && date.getDate() === today.getDate();
}
