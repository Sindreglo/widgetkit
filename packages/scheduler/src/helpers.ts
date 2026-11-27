import type { TimelineItem } from '@widgetkit/core';

export const ROW_HEIGHT = 56;
export const CREATE_HOLD_MS = 400;
export const AVATAR_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#f97316'];

export interface DragState {
  item: TimelineItem;
  pointerId: number;
  offsetPercent: number;
  targetResourceId: string;
  targetStart: Date;
  targetEnd: Date;
  mode: 'move' | 'resize-left' | 'resize-right';
}

export interface CreateState {
  pointerId: number;
  resourceId: string;
  anchorTime: Date;
  previewStart: Date;
  previewEnd: Date;
}

export interface EditDraft {
  id: string;
  name: string;
  resourceId: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

export function resourceColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function initials(name: string): string {
  return name.split(/\s+/).map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase();
}

export function formatDuration(item: TimelineItem): string {
  const ms = item.end.getTime() - item.start.getTime();
  const totalMinutes = Math.round(ms / 60_000);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
