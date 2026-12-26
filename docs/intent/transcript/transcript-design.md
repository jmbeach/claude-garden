---
parent: high-level-design
prefix: TRANSCRIPT
---

# Transcript

## Context and Design Philosophy

`transcript` turns the recent part of a session's transcript into a short preview, so the user can recall what a session is about and decide whether to go to it. It chooses what to show and how that text looks. `card` gives it a place.

## Choosing the preview

botsignal sends the latest entries of each session's transcript. The preview is the first of these that the entries contain:

1. **The newest message in words**, from the user or the agent.
2. **The newest tool call**, shown as its command, or as the tool's name when it has no command.
3. **The last prompt the user gave**, when the transcript records it separately.

Words come first even when a tool call is newer, because a sentence says what a session is about and a tool call seldom does. Tool output is never shown: a line such as "Updated task #4 status" means little away from the call that produced it.

Some entries look like messages but are not something the user or the agent said: records of local commands, reminders, notifications, and other text added by the agent's software. The preview passes over them, along with any entry it cannot read.

When nothing remains, there is no preview.

## How the preview looks

The preview is set in monospace on a dark panel, like a terminal. It starts with who spoke, "You" or "Agent", in a color of its own. The words are neutral because the dashboard serves any coding agent.

Line breaks are kept. The panel shows a few lines and scrolls for the rest, so a long message can be read in place without stretching its card.

## Transcript format

`transcript` reads the entries that Claude Code writes, as botsignal passes them through. Once botsignal offers one format for every agent, this component reads only that format, and recognizing text added by an agent's software becomes botsignal's work.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| What to prefer | Words over newer tool activity | Always the newest entry | While an agent works, nearly every new entry is tool activity, so the newest entry seldom says what the session is about |
| Tool output | Never shown | Shown when it is newest | It is long or cryptic without its call |
| Speaker labels | "You" and "Agent" | `$` and `>`; the agent's product name | `$` also marks a command, so it is ambiguous, and botsignal does not say which agent a session belongs to |
| Long messages | A panel that scrolls | Cut off after two lines | The rest stays readable without leaving the dashboard |

## Open Questions & Future Decisions

### Deferred

1. Formatting markdown in the preview.
2. Showing the pending tool call first while a session waits for a permission, since that is what the user must decide on.

## Relies on

- Each session carries its latest transcript entries as botsignal last sent them (`connection` § Keeping the session list, CONN-LIST-001 to CONN-LIST-004). Pinned by "updates the preview when botsignal sends new transcript entries" in `src/__tests__/LiveSessions.test.tsx`.
- How far back those entries reach is botsignal's choice ([botsignal](https://github.com/jmbeach/botsignal) `transcripts` § The transcript readers, TRANS-001). Unpinned.

## References

- [High-level design](../../high-level-design.md): the thin client tenet, and agent-specific knowledge stays at the edges.
