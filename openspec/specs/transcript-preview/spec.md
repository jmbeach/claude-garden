# transcript-preview Specification

## Purpose
TBD - created by archiving change show-transcript-preview. Update Purpose after archive.
## Requirements
### Requirement: Transcript preview data model

The `Session` type SHALL include an optional `last_lines` property containing an array of transcript line objects. Each object MAY have a `type` field (`"user"` or `"assistant"`) and a `message.content` array with text blocks.

#### Scenario: Session with last_lines present

- **WHEN** the API returns a session with a `last_lines` array
- **THEN** the session object SHALL store the parsed `last_lines` data

#### Scenario: Session without last_lines

- **WHEN** the API returns a session without a `last_lines` property
- **THEN** the session object SHALL have `last_lines` as `undefined`

### Requirement: Preview extraction from last_lines

The system SHALL extract a preview from `last_lines` by finding the most recent entry with `type` equal to `"user"` or `"assistant"` and extracting the first text block from its `message.content` array.

#### Scenario: Last line is an assistant message

- **WHEN** `last_lines` contains entries and the most recent `user` or `assistant` entry has `type: "assistant"`
- **THEN** the preview SHALL show the text prefixed with a "Claude:" label

#### Scenario: Last line is a user message

- **WHEN** `last_lines` contains entries and the most recent `user` or `assistant` entry has `type: "user"`
- **THEN** the preview SHALL show the text prefixed with a "User:" label

#### Scenario: No user or assistant entries in last_lines

- **WHEN** `last_lines` contains entries but none have `type` of `"user"` or `"assistant"`
- **THEN** no preview SHALL be displayed

#### Scenario: Content has no text blocks

- **WHEN** the most recent `user`/`assistant` entry has `message.content` with no `text`-type blocks
- **THEN** the system SHALL skip that entry and check the next most recent entry

### Requirement: Preview display on session tile

Each session tile SHALL display the transcript preview below the existing metadata (cwd, permission mode). The preview text SHALL be truncated to a maximum of 2 lines.

#### Scenario: Preview rendered on tile

- **WHEN** a session has a valid transcript preview
- **THEN** the tile SHALL display the role label and truncated message text in a muted style

#### Scenario: No preview available

- **WHEN** a session has no `last_lines` or no extractable preview
- **THEN** the tile SHALL render without a preview section (no empty space)

### Requirement: Real-time preview updates

The transcript preview SHALL update in real time when the API sends updated `last_lines` data via WebSocket events.

#### Scenario: State changed with new last_lines

- **WHEN** a `state_changed` event includes updated `last_lines`
- **THEN** the session tile's preview SHALL update to reflect the new content

