## Why

Session cards in the grid have varying heights depending on their content (transcript preview length, presence of timestamps, navigate buttons, etc.). This creates a visually uneven grid layout where cards in the same row appear misaligned. Making all cards in a row equal height creates a cleaner, more polished UI.

## What Changes

- Cards in each grid row will stretch to match the height of the tallest card in that row
- The card content layout will be adjusted so spacing remains visually balanced when cards are taller than their natural content height

## Capabilities

### New Capabilities

- `equal-height-cards`: Ensure all session cards in a grid row expand to match the tallest card's height

### Modified Capabilities

- `session-grid`: The grid layout needs to ensure child cards stretch to fill row height

## Impact

- `src/components/SessionGrid.tsx` — grid container may need CSS adjustments
- `src/components/SessionTile.tsx` — card container needs to fill available height
- No API or dependency changes
