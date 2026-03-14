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

    const textBlock = line.message.content.find(
      (c) => typeof c.text === "string",
    );
    if (textBlock && typeof textBlock.text === "string") {
      return { role: line.type as "user" | "assistant", text: textBlock.text };
    }
  }

  return null;
}
