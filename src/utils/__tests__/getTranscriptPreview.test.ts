import { describe, it, expect } from "vitest";
import { getTranscriptPreview } from "../../utils/getTranscriptPreview";
import type { TranscriptLine } from "../../types";

describe("getTranscriptPreview", () => {
  it('returns { role: "assistant", text } when last entry is assistant type with text content', () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "assistant",
        message: { content: [{ text: "Hello from Claude", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "assistant", text: "Hello from Claude" });
  });

  it('returns { role: "user", text } when last entry is user type with text content', () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        message: { content: [{ text: "Hi there", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "user", text: "Hi there" });
  });

  it('returns null when no entries have type "user" or "assistant"', () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "system",
        message: { content: [{ text: "System message", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toBeNull();
  });

  it("skips entries without text blocks and returns next valid entry", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "assistant",
        message: { content: [{ type: "tool_use", text: undefined }] },
      },
      {
        type: "user",
        message: { content: [{ text: "A user message", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "user", text: "A user message" });
  });

  it("returns null for undefined or empty last_lines", () => {
    expect(getTranscriptPreview(undefined)).toBeNull();
    expect(getTranscriptPreview([])).toBeNull();
  });
});
