- [red] Add support for pinning via the '/pin' and '/unpin' endpoints
- [orange] Even though I got all of this data, I only see "Updated task #4 status" in the actual card
  (`session_updated` event whose `last_lines` held a file-history-snapshot, tool_use, and tool_result entries; the preview showed only the last tool_result)
- [yellow] fix acceptEdits tag. Ugly, turn it into a more attractive indicator
- [green] Show a watering can animation when claudes are active
- [blue] Drill in to the sessions. Clicking the claude card should expand it to be the full view of the UI. Have to "back" to go to the regular view. Shows more of the conversation at the least
- [indigo] Format claude markdown responses appropriately.
  Ex: backticks should be formatted with a monospace font and a distinguishing background
- [violet] Make cards grow to be the size of the largest card in the row
- Bug: session cards remain in dark mode after switching to light mode sometimes
- Make scrollbar inside session cards more attractive
- Background is a little too busy in light mode
- Rebrand to something not claude-specific
