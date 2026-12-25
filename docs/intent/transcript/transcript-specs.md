# Transcript Specs

Design: [transcript-design.md](transcript-design.md)

## Choosing the preview

- [ ] **TRANSCRIPT-PICK-001**: Where a session's latest transcript entries include a message in words from the user or the agent, the preview shall be the newest such message, even if tool activity is newer.
- [x] **TRANSCRIPT-PICK-002**: Where the entries include no message in words but include a tool call with a command, and that call is the newest tool call, the preview shall be its command.
- [ ] **TRANSCRIPT-PICK-003**: Where the entries include no message in words and the newest tool call has no command, the preview shall be the tool's name.
- [x] **TRANSCRIPT-PICK-004**: Where the entries include no message in words and no tool call, but record the user's last prompt, the preview shall be that prompt.
- [ ] **TRANSCRIPT-PICK-005**: The preview shall never be the output of a tool.
- [ ] **TRANSCRIPT-PICK-006**: The preview shall pass over text that the agent's software added, including local command records, reminders, and notifications.
- [ ] **TRANSCRIPT-PICK-007**: If a transcript entry cannot be read, then the preview shall pass over it and use the other entries.
- [x] **TRANSCRIPT-PICK-008**: If the entries hold nothing to show, or there are no entries, then there shall be no preview.

## Display

- [ ] **TRANSCRIPT-SHOW-001**: The preview shall start with "You" for the user's words and "Agent" for the agent's words and tool calls.
- [ ] **TRANSCRIPT-SHOW-002**: The preview shall keep the line breaks of the text it shows.
- [ ] **TRANSCRIPT-SHOW-003**: If the text does not fit in the preview panel, then the panel shall scroll rather than cut the text off.
