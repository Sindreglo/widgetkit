import { describe, it, expect, vi, afterEach } from 'vitest';
import { clamp, timeToPercent, percentToTime, snapToInterval, formatDate, parseDate, toInputTime, isToday } from './time';

const base = new Date(2024, 3, 13); // April 13

describe('clamp', () => {
  it('clamps below min', () => expect(clamp(-5, 0, 100)).toBe(0));
  it('clamps above max', () => expect(clamp(150, 0, 100)).toBe(100));
  it('passes through in-range value', () => expect(clamp(50, 0, 100)).toBe(50));
});

describe('timeToPercent', () => {
  it('returns 0 at startHour', () => {
    const d = new Date(base); d.setHours(8, 0, 0, 0);
    expect(timeToPercent(d, 8, 18)).toBe(0);
  });
  it('returns 100 at endHour', () => {
    const d = new Date(base); d.setHours(18, 0, 0, 0);
    expect(timeToPercent(d, 8, 18)).toBe(100);
  });
  it('returns 50 at midpoint', () => {
    const d = new Date(base); d.setHours(13, 0, 0, 0);
    expect(timeToPercent(d, 8, 18)).toBe(50);
  });
  it('clamps below 0', () => {
    const d = new Date(base); d.setHours(6, 0, 0, 0);
    expect(timeToPercent(d, 8, 18)).toBe(0);
  });
  it('clamps above 100', () => {
    const d = new Date(base); d.setHours(20, 0, 0, 0);
    expect(timeToPercent(d, 8, 18)).toBe(100);
  });
});

describe('percentToTime', () => {
  it('returns startHour at 0%', () => {
    const result = percentToTime(0, 8, 18, base);
    expect(result.getHours()).toBe(8);
    expect(result.getMinutes()).toBe(0);
  });
  it('returns endHour at 100%', () => {
    const result = percentToTime(100, 8, 18, base);
    expect(result.getHours()).toBe(18);
    expect(result.getMinutes()).toBe(0);
  });
  it('round-trips with timeToPercent', () => {
    const d = new Date(base); d.setHours(10, 30, 0, 0);
    const pct = timeToPercent(d, 8, 18);
    const back = percentToTime(pct, 8, 18, base);
    expect(back.getHours()).toBe(10);
    expect(back.getMinutes()).toBe(30);
  });
});

describe('snapToInterval', () => {
  it('snaps to nearest 15 min', () => {
    const d = new Date(base); d.setHours(9, 7, 0, 0);
    const snapped = snapToInterval(d, 15);
    expect(snapped.getMinutes()).toBe(0);
  });
  it('snaps up when past midpoint', () => {
    const d = new Date(base); d.setHours(9, 8, 0, 0);
    const snapped = snapToInterval(d, 15);
    expect(snapped.getMinutes()).toBe(15);
  });
  it('returns unchanged if interval <= 0', () => {
    const d = new Date(base); d.setHours(9, 7, 0, 0);
    const snapped = snapToInterval(d, 0);
    expect(snapped.getMinutes()).toBe(7);
  });
  it('returns unchanged at exact interval boundary', () => {
    const d = new Date(base); d.setHours(9, 15, 0, 0);
    const snapped = snapToInterval(d, 15);
    expect(snapped.getHours()).toBe(9);
    expect(snapped.getMinutes()).toBe(15);
  });
  it('crosses hour boundary correctly', () => {
    const d = new Date(base); d.setHours(9, 53, 0, 0); // rounds up to 10:00
    const snapped = snapToInterval(d, 15);
    expect(snapped.getHours()).toBe(10);
    expect(snapped.getMinutes()).toBe(0);
  });
});

describe('formatDate', () => {
  it('formats single-digit month and day with padding', () => {
    expect(formatDate(new Date(2024, 0, 5))).toBe('2024-01-05');
  });
  it('formats double-digit month and day', () => {
    expect(formatDate(new Date(2024, 11, 31))).toBe('2024-12-31');
  });
  it('round-trips with parseDate', () => {
    const d = new Date(2025, 5, 15);
    expect(formatDate(parseDate(formatDate(d)))).toBe(formatDate(d));
  });
});

describe('parseDate', () => {
  it('parses YYYY-MM-DD without timezone shift', () => {
    const d = parseDate('2024-03-20');
    expect(d.getFullYear()).toBe(2024);
    expect(d.getMonth()).toBe(2);
    expect(d.getDate()).toBe(20);
  });
  it('parses single-digit month and day', () => {
    const d = parseDate('2024-01-05');
    expect(d.getMonth()).toBe(0);
    expect(d.getDate()).toBe(5);
  });
});

describe('toInputTime', () => {
  it('formats hours and minutes with padding', () => {
    const d = new Date(2024, 0, 1); d.setHours(9, 5, 0, 0);
    expect(toInputTime(d)).toBe('09:05');
  });
  it('formats double-digit hours and minutes', () => {
    const d = new Date(2024, 0, 1); d.setHours(14, 30, 0, 0);
    expect(toInputTime(d)).toBe('14:30');
  });
  it('formats midnight', () => {
    const d = new Date(2024, 0, 1); d.setHours(0, 0, 0, 0);
    expect(toInputTime(d)).toBe('00:00');
  });
});

describe('isToday', () => {
  afterEach(() => vi.useRealTimers());

  it('returns true for today', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2024, 3, 13, 12, 0, 0));
    expect(isToday(new Date(2024, 3, 13))).toBe(true);
  });
  it('returns false for yesterday', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2024, 3, 13, 12, 0, 0));
    expect(isToday(new Date(2024, 3, 12))).toBe(false);
  });
  it('returns false for tomorrow', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2024, 3, 13, 12, 0, 0));
    expect(isToday(new Date(2024, 3, 14))).toBe(false);
  });
});
