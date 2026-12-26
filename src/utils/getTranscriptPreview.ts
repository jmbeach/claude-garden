interface TranscriptPreview {
  role: "user" | "assistant";
  text: string;
}

type Fields = Record<string, unknown>;

// Text that Claude Code adds to a transcript as if it were a message.
const ADDED_TEXT =
  /^\s*(?:<(?:local-command-[a-z]+|command-(?:name|message|args)|bash-(?:input|stdout|stderr)|system-reminder|task-notification)[\s>]|\[Request interrupted by user)/;

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null;
}

function isWords(text: unknown): text is string {
  return (
    typeof text === "string" && text.trim() !== "" && !ADDED_TEXT.test(text)
  );
}

function messageBlocks(entry: Fields): Fields[] {
  const content = isFields(entry.message) ? entry.message.content : undefined;
  if (typeof content === "string") return [{ type: "text", text: content }];
  return Array.isArray(content) ? content.filter(isFields) : [];
}

function findWords(blocks: Fields[]): string | undefined {
  return blocks
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .find(isWords);
}

function describeToolCall(block: Fields): string | undefined {
  if (block.type !== "tool_use") return undefined;
  const command = isFields(block.input) ? block.input.command : undefined;
  if (typeof command === "string" && command) return `$ ${command}`;
  return typeof block.name === "string" && block.name ? block.name : undefined;
}

/** Chooses the preview from a session's latest transcript entries, oldest first. */
// @spec TRANSCRIPT-PICK-001, TRANSCRIPT-PICK-002, TRANSCRIPT-PICK-003, TRANSCRIPT-PICK-004, TRANSCRIPT-PICK-005, TRANSCRIPT-PICK-006, TRANSCRIPT-PICK-007, TRANSCRIPT-PICK-008
export function getTranscriptPreview(
  entries: unknown[] | null | undefined,
): TranscriptPreview | null {
  let toolCall: string | undefined;
  let lastPrompt: string | undefined;

  for (const entry of [...(entries ?? [])].reverse()) {
    if (!isFields(entry)) continue;

    if (entry.type === "last-prompt" && isWords(entry.lastPrompt)) {
      lastPrompt ??= entry.lastPrompt;
      continue;
    }
    if (entry.type !== "user" && entry.type !== "assistant") continue;
    if (entry.isMeta || entry.isCompactSummary) continue;

    const blocks = messageBlocks(entry);
    const words = findWords(blocks);
    if (words) return { role: entry.type, text: words };

    toolCall ??= blocks.map(describeToolCall).filter(Boolean).at(-1);
  }

  if (toolCall) return { role: "assistant", text: toolCall };
  if (lastPrompt) return { role: "user", text: lastPrompt };
  return null;
}
