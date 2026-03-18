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

  it("returns tool_result content when last entry is a tool result", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        message: {
          content: [
            {
              content: "error: could not compile",
              type: "tool_result",
            },
          ],
        },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({
      role: "assistant",
      text: "error: could not compile",
    });
  });

  it("returns tool_use command when last entry is a tool use with command", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "assistant",
        message: {
          content: [
            {
              type: "tool_use",
              input: { command: "cargo test" },
            },
          ],
        },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "assistant", text: "$ cargo test" });
  });

  it("skips progress entries and entries without message", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "assistant",
        message: { content: [{ text: "Earlier text", type: "text" }] },
      },
      {
        type: "progress",
      },
      {
        type: "assistant",
        message: {
          content: [
            {
              type: "tool_use",
              input: { command: "ls" },
            },
          ],
        },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "assistant", text: "$ ls" });
  });

  it("returns null for undefined or empty last_lines", () => {
    expect(getTranscriptPreview(undefined)).toBeNull();
    expect(getTranscriptPreview([])).toBeNull();
  });
});
