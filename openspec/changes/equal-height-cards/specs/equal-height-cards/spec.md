## ADDED Requirements

### Requirement: Cards in a row SHALL have equal height
All session cards within the same grid row SHALL expand to match the height of the tallest card in that row.

#### Scenario: Row with mixed content cards
- **WHEN** a grid row contains cards with different amounts of content (e.g., one with a transcript preview and one without)
- **THEN** all cards in that row SHALL render at the same height, matching the tallest card

#### Scenario: Single card in a row
- **WHEN** a grid row contains only one card (e.g., on the last row)
- **THEN** the card SHALL size to its natural content height
