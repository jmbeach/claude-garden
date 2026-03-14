## 1. Tailwind Dark Mode Setup

- [ ] 1.1 Add `@custom-variant dark (&.dark)` directive to `index.css`
- [ ] 1.2 Add dark mode body styles (background color, text color) in `index.css` using `.dark` selector
- [ ] 1.3 Add inline script to `index.html` to apply `.dark` class before React hydrates (prevent FOUC)

## 2. Theme Hook

- [ ] 2.1 Create `src/hooks/useTheme.ts` hook with localStorage read/write for `claude-garden-theme` key
- [ ] 2.2 Implement system preference detection via `matchMedia('(prefers-color-scheme: dark)')` fallback
- [ ] 2.3 Implement `.dark` class toggle on `document.documentElement`
- [ ] 2.4 Add listener for system preference changes when no explicit user choice is stored

## 3. Theme Toggle UI

- [ ] 3.1 Add theme toggle button with sun/moon icons to the App header bar
- [ ] 3.2 Wire toggle button to `useTheme` hook's `toggleTheme` function

## 4. Component Dark Variants

- [ ] 4.1 Update App.tsx: dark variants for background, header, layout containers
- [ ] 4.2 Update TokenInput.tsx: dark variants for form inputs, labels, buttons, card background
- [ ] 4.3 Update SessionTile.tsx: dark variants for tile background, borders, text colors
- [ ] 4.4 Update SessionGrid.tsx: dark variants for empty state text and icon
- [ ] 4.5 Update ConnectionStatus.tsx: dark variants for status badge backgrounds, text, borders

## 5. SVG & Asset Adaptation

- [ ] 5.1 Adjust inline SVG flower fill colors to use lighter variants in dark mode (conditional or CSS-based)
- [ ] 5.2 Handle body `background-image` (floral-pattern.svg) for dark mode — either dark variant or hide

## 6. Testing & Verification

- [ ] 6.1 Verify theme toggle switches between light and dark modes correctly
- [ ] 6.2 Verify localStorage persistence across page reloads
- [ ] 6.3 Verify system preference detection on first visit
- [ ] 6.4 Verify all status indicator colors remain distinguishable in dark mode
- [ ] 6.5 Verify no flash of wrong theme on page load
