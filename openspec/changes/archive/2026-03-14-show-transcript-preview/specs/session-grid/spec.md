## MODIFIED Requirements

### Requirement: Session tile content

Each session tile SHALL display the following information:

- Session ID (truncated for readability)
- Working directory (`cwd`)
- Permission mode
- Current state with a color-coded indicator
- Transcript preview showing the most recent user or assistant message (when available)

#### Scenario: Tile displays session details

- **WHEN** a session tile is rendered
- **THEN** the tile SHALL show the session ID, working directory, permission mode, current state, and transcript preview (if available)
