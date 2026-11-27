# Calendar Widget — Spec

## Overview

A calendar component for displaying and managing events across day, week, and month views. Ships as separate packages alongside the existing scheduler, with optional resources-mode for multi-resource scheduling within day and week views.

---

## Packages

| Package | Description |
|---|---|
| `@widgetkit/calendar` | Core types and event detail types |
| `@widgetkit/calendar-react` | React component |
| `@widgetkit/calendar-js` | Vanilla JS component |
| `@widgetkit/calendar-vue` | Vue 3 component |

Shared utilities (`timeToPercent`, `percentToTime`, `snapToInterval`, `clamp`, `assignSubRows`, `Resource`) continue to live in `@widgetkit/core`.

---

## Data model

### CalendarEvent

```ts
interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  allDay?: boolean
  color?: string
  description?: string
  resourceId?: string          // only relevant in resources mode
  data?: Record<string, unknown>
}
```

`allDay: true` places the event in the all-day strip (day/week) or as a full-day block (month). Timed events (`allDay: false` or omitted) with `start` and `end` spanning multiple days are treated as all-day blocks in week and month views.

### Resource

Reuses `Resource` from `@widgetkit/core`:

```ts
interface Resource {
  id: string
  name: string
  avatar?: string
}
```

---

## Views

### Day view

- Vertical time grid from `startHour` to `endHour`
- All-day strip at the top for all-day and multi-day events
- **Without resources:** single column of timed events
- **With resources:** one column per resource, horizontal scroll if needed

### Week view

- 7 day columns, vertical time grid
- All-day strip at the top (spans all 7 columns), multi-day events shown as continuous blocks across days
- **Without resources:** one column per day
- **With resources:** N columns per day (7 × N total), horizontal scroll

### Month view

- 5–6 week rows, each row has 7 day cells
- Timed events shown as compact blocks inside day cells (with start time)
- All-day and multi-day events shown as continuous blocks spanning day cells
- Resources mode not supported in month view

---

## Component API

```ts
interface CalendarProps {
  // Data
  events: CalendarEvent[]
  date: Date
  view: 'day' | 'week' | 'month'
  resources?: Resource[]

  // Time range (day/week views)
  startHour?: number           // default: 0
  endHour?: number             // default: 24
  snapMinutes?: number         // default: 15

  // Interaction
  draggable?: boolean          // default: true
  resizable?: boolean          // default: false
  creatable?: boolean          // default: false
  readonly?: boolean           // default: false

  // Display
  showNav?: boolean            // show built-in nav bar, default: true
  showTime?: boolean           // show time on events, default: true
  showAvatar?: boolean         // show resource avatars, default: true
  showEventCount?: boolean     // show event count per resource, default: true
  showTooltip?: boolean        // hover tooltip, default: true
  showNowLine?: boolean        // current time indicator, default: true

  // Custom renderer
  renderEvent?: (event: CalendarEvent) => React.ReactNode

  // Callbacks
  onEventsChange?: (events: CalendarEvent[]) => void
  onDateChange?: (date: Date) => void
  onViewChange?: (view: 'day' | 'week' | 'month') => void
  onEventCreate?: (detail: EventCreateDetail) => void
  onEventClick?: (detail: EventClickDetail) => void
  onEventDblClick?: (detail: EventDblClickDetail) => void
  onEventDragEnd?: (detail: EventDragEndDetail) => void
  onEventResizeEnd?: (detail: EventResizeEndDetail) => void
  onEventDragStart?: (detail: EventDragStartDetail) => void
  onEventResizeStart?: (detail: EventResizeStartDetail) => void
  onEventHover?: (detail: EventHoverDetail) => void
  onEventContextMenu?: (detail: EventContextMenuDetail) => void
}
```

`view` and `date` are fully controlled — the parent owns the state. The built-in nav bar fires `onViewChange` and `onDateChange` when the user interacts with it.

---

## Event detail types

```ts
interface EventCreateDetail      { resourceId?: string; start: Date; end: Date; allDay: boolean }
interface EventClickDetail       { event: CalendarEvent }
interface EventDblClickDetail    { event: CalendarEvent }
interface EventHoverDetail       { event: CalendarEvent; type: 'enter' | 'leave' }
interface EventContextMenuDetail { event: CalendarEvent; x: number; y: number }
interface EventDragStartDetail   { event: CalendarEvent }
interface EventDragEndDetail     { event: CalendarEvent; resourceId?: string; start: Date; end: Date }
interface EventResizeStartDetail { event: CalendarEvent }
interface EventResizeEndDetail   { event: CalendarEvent; start: Date; end: Date }
```

---

## Interaction

### Creating events

Click-and-drag on empty space to create a new event. In day/week views this defines start and end time. In month view this defines start and end day. Fires `onEventCreate` on pointer up — the parent is responsible for adding the event to the list.

### Dragging events

Drag an existing event to move it. In day/week views this changes time and optionally resource (by dragging vertically to another resource row). In month view this changes the day. Fires `onEventsChange` with the updated list and `onEventDragEnd` with the final position.

### Resizing events

Resize handles on left/right edges (day/week) or right edge (month). Changes start or end time/date. Fires `onEventsChange` and `onEventResizeEnd`.

### Built-in context menu and edit modal

Same pattern as scheduler: right-click opens a context menu with Edit and Delete. Double-click opens an edit modal. Both can be suppressed by using `readonly` or intercepting `onEventContextMenu` / `onEventDblClick`.

---

## Multi-day event rendering

In week and month views, multi-day events (including `allDay: true`) are laid out using a greedy interval-scheduling algorithm (same as `assignSubRows` in `@widgetkit/core`) so overlapping multi-day events don't collide visually.

---

## Out of scope (v1)

- Recurring events (RRULE)
- Resources mode in month view
- Drag between views
- Time zones
