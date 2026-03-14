## Context

Claude Garden is a React + Tailwind CSS 4 single-page dashboard. It uses a botanical/earthy light theme with cream backgrounds (#fdf6e3), emerald greens, stone grays, glassmorphism (bg-white/85), and decorative inline SVG flowers. All styling is Tailwind utility classes. The project uses Tailwind CSS 4.2.1 with the Vite plugin — there is no `tailwind.config.ts` file.

## Goals / Non-Goals

**Goals:**

- Let users switch between light and dark themes via a header toggle
- Persist theme choice in localStorage; default to system preference on first visit
- Maintain the botanical/garden aesthetic in dark mode (not just "invert everything")
- Ensure all status indicators (active, idle, waiting_for_user, waiting_for_permission) remain distinguishable in dark mode

**Non-Goals:**

- Custom theme builder or arbitrary color picking
- Per-component theme overrides
- High-contrast / reduced-motion accessibility modes (future work)
- Server-side theme persistence

## Decisions

### Dark mode strategy: Tailwind CSS 4 class-based dark variant

Use Tailwind CSS 4's `@custom-variant dark (&.dark)` directive in `index.css` to enable class-based dark mode. Toggle the `.dark` class on the `<html>` element. This allows explicit user control while coexisting with system preference detection.

**Alternatives considered:** `media` strategy (no manual toggle possible), CSS custom properties only (loses Tailwind's `dark:` utility integration).

### Theme management: `useTheme` custom hook

Create a `useTheme` hook that:

1. Reads stored preference from `localStorage` key `claude-garden-theme`
2. Falls back to `window.matchMedia('(prefers-color-scheme: dark)')` on first visit
3. Toggles the `.dark` class on `document.documentElement`
4. Listens for system preference changes when no explicit user choice is stored
5. Returns `{ theme, toggleTheme }` for use in the App component

**Alternatives considered:** React context provider (unnecessary overhead for a single consumer in the header), third-party library (overkill for this scope).

### Dark color palette mapping

| Element          | Light                  | Dark                                     |
| ---------------- | ---------------------- | ---------------------------------------- |
| Body background  | #fdf6e3 (cream)        | #1a1a2e (deep navy)                      |
| Card backgrounds | bg-white/85            | bg-gray-800/85                           |
| Primary text     | stone-900              | stone-100                                |
| Secondary text   | stone-600              | stone-400                                |
| Borders          | stone-200              | gray-700                                 |
| Header bg        | white/80 backdrop-blur | gray-900/80 backdrop-blur                |
| Emerald accents  | emerald-700            | emerald-400                              |
| Status colors    | unchanged hues         | same hues, slightly lighter for contrast |

### SVG flower adaptation

Adjust inline SVG fill colors for dark backgrounds:

- Hot pink petals: #ec4899 → #f472b6 (lighter pink, better contrast on dark)
- Yellow petals: #facc15 → #fde047 (brighter yellow)
- Green stems/leaves: #2d8659 → #4ade80 (lighter green)
- Reduce opacity slightly so flowers feel integrated rather than floating

### Toggle button placement

Place the theme toggle button in the header bar, next to the existing ConnectionStatus component. Use a sun/moon icon pair to indicate current mode.

## Risks / Trade-offs

- **[Floral pattern SVG background]** → The body `background-image: url('/floral-pattern.svg')` may not look good on dark backgrounds. Will need a dark variant of the SVG or conditional loading. If the SVG can't be easily adapted, hide it in dark mode and rely on the inline decorative flowers only.
- **[Glassmorphism contrast]** → White glass on cream works well; dark glass on dark needs careful opacity tuning to maintain depth without losing readability.
- **[Flash of wrong theme]** → Adding a small inline script in `index.html` to apply the `.dark` class before React hydrates prevents FOUC (flash of unstyled content).
