import type { TranscriptLine } from "../types";

interface TranscriptPreview {
  role: "user" | "assistant";
  text: string;
}

export function getTranscriptPreview(
  lastLines: TranscriptLine[] | undefined,
): TranscriptPreview | null {
  if (!lastLines || lastLines.length === 0) return null;

  for (let i = lastLines.length - 1; i >= 0; i--) {
    const line = lastLines[i];
    if (line.type !== "user" && line.type !== "assistant") continue;
    if (!line.message) continue;

    for (const block of line.message.content) {
      // Standard text block
      if (block.type === "text" && typeof block.text === "string") {
        return { role: line.type as "user" | "assistant", text: block.text };
      }
      // Tool result block (terminal output)
      if (block.type === "tool_result" && typeof block.content === "string") {
        return { role: "assistant", text: block.content };
      }
      // Tool use block (show the command)
      if (
        block.type === "tool_use" &&
        block.input?.command &&
        typeof block.input.command === "string"
      ) {
        return { role: "assistant", text: `$ ${block.input.command}` };
      }
    }
  }

  return null;
}
