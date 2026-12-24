## Context

The session grid uses a CSS Grid layout (`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4`) in `SessionGrid.tsx`. Each `SessionTile` is wrapped in a plain `<div>` inside the grid. Cards currently size to their content, so cards with transcript previews or navigate buttons are taller than simpler ones, creating uneven rows.

## Goals / Non-Goals

**Goals:**
- All cards in a grid row match the height of the tallest card in that row
- Content within taller-than-natural cards is spaced sensibly (not stretched awkwardly)

**Non-Goals:**
- Making all cards across the entire grid the same height (only per-row)
- Adding min-height or max-height constraints
- Changing card content or information density

## Decisions

**Use CSS Grid's implicit `align-items: stretch` behavior**

CSS Grid children stretch to fill their row height by default. The current layout already uses CSS Grid, but the wrapper `<div>` around each `SessionTile` doesn't propagate height to the tile. The fix is straightforward:

1. Add `h-full` to the wrapper `<div>` in `SessionGrid.tsx` so it fills the grid cell
2. Add `h-full` to the root `<div>` of `SessionTile` so the card fills the wrapper

This is the simplest approach — no JavaScript measurement, no ResizeObserver, no state management. Pure CSS.

**Alternative considered: JavaScript-based height measurement**
Using `ResizeObserver` to measure all cards and set a uniform height. Rejected because CSS Grid handles this natively with zero runtime cost.

## Risks / Trade-offs

- [Cards with little content may look sparse] → Acceptable trade-off for visual consistency. The height difference is typically modest (transcript preview presence is the main variable).
