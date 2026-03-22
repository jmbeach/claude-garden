import type { TranscriptLine } from "../types";

interface TranscriptPreview {
  role: "user" | "assistant";
  text: string;
}

const SYSTEM_XML_TAGS = [
  "local-command-caveat",
  "local-command-stdout",
  "command-name",
  "command-message",
  "command-args",
];

function isSystemContent(content: string): boolean {
  return SYSTEM_XML_TAGS.some((tag) =>
    content.trimStart().startsWith(`<${tag}>`),
  );
}

function extractTextFromBlocks(line: TranscriptLine): string | null {
  const content = line.message?.content;
  if (!content) return null;

  // Handle string content (raw transcript format from daemon)
  if (typeof content === "string") {
    if (isSystemContent(content)) return null;
    return content;
  }

  // Handle array of content blocks (structured format)
  for (const block of content) {
    if (block.type === "text" && typeof block.text === "string") {
      return block.text;
    }
    if (block.type === "tool_result" && typeof block.content === "string") {
      return block.content;
    }
    if (
      block.type === "tool_use" &&
      block.input?.command &&
      typeof block.input.command === "string"
    ) {
      return `$ ${block.input.command}`;
    }
  }

  return null;
}

export function getTranscriptPreview(
  lastLines: TranscriptLine[] | undefined,
): TranscriptPreview | null {
  if (!lastLines || lastLines.length === 0) return null;

  let lastPromptFallback: TranscriptPreview | null = null;

  for (let i = lastLines.length - 1; i >= 0; i--) {
    const line = lastLines[i];

    // Capture last-prompt as fallback
    if (
      line.type === "last-prompt" &&
      typeof line.lastPrompt === "string" &&
      !lastPromptFallback
    ) {
      lastPromptFallback = { role: "user", text: line.lastPrompt };
      continue;
    }

    if (line.type !== "user" && line.type !== "assistant") continue;

    // Skip meta/system lines
    if (line.isMeta) continue;

    const text = extractTextFromBlocks(line);
    if (text) {
      return { role: line.type as "user" | "assistant", text };
    }
  }

  return lastPromptFallback;
}
