## Why

Users often run Claude Code in low-light environments where the current light cream/beige theme (#fdf6e3) causes eye strain. Dark mode is a standard accessibility and comfort feature expected in developer tooling. It also reduces power consumption on OLED displays.

## What Changes

- Add a theme toggle button in the dashboard header to switch between light and dark modes
- Introduce a dark color palette that maps the current botanical/earthy light theme to dark equivalents (dark backgrounds, lighter text, adjusted emerald/stone shades)
- Apply Tailwind `dark:` variant classes across all components (App, TokenInput, SessionTile, SessionGrid, ConnectionStatus)
- Adapt decorative SVG flowers and the body background for dark mode
- Persist the user's theme preference in localStorage and respect the system `prefers-color-scheme` as default

## Capabilities

### New Capabilities

- `dark-mode-theme`: Theme toggle with light/dark mode switching, dark color palette, localStorage persistence, and system preference detection

### Modified Capabilities

<!-- No existing capability specs need requirement changes — dark mode is purely additive styling -->

## Impact

- All 5 components updated with `dark:` Tailwind variants: App, TokenInput, SessionTile, SessionGrid, ConnectionStatus
- `index.css` updated with dark mode body styles and Tailwind dark variant configuration
- New `useTheme` hook created for theme state management and persistence
- Decorative SVG flower colors adjusted for visibility on dark backgrounds
- No changes to WebSocket logic, data types, or session management
