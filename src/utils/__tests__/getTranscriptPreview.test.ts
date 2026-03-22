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

  // String content (raw daemon format)
  it("extracts text from string message content", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        message: { content: "Please update the config file" },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toEqual({
      role: "user",
      text: "Please update the config file",
    });
  });

  it("extracts assistant text from string content", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "assistant",
        message: { content: "Done, the config has been updated." },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toEqual({
      role: "assistant",
      text: "Done, the config has been updated.",
    });
  });

  // System content filtering
  it("skips local-command-caveat string content", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        message: {
          content:
            "<local-command-caveat>Caveat: these messages were generated...</local-command-caveat>",
        },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toBeNull();
  });

  it("skips local-command-stdout string content", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        message: {
          content: "<local-command-stdout>Goodbye!</local-command-stdout>",
        },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toBeNull();
  });

  it("skips command-name string content", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        message: {
          content:
            "<command-name>/exit</command-name>\n            <command-message>exit</command-message>",
        },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toBeNull();
  });

  // Meta line filtering
  it("skips lines with isMeta: true", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "user",
        isMeta: true,
        message: { content: "Some meta content" },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toBeNull();
  });

  // last-prompt type
  it("uses last-prompt as fallback", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "last-prompt",
        lastPrompt: "Please fix the broken test",
      },
    ];
    expect(getTranscriptPreview(lastLines)).toEqual({
      role: "user",
      text: "Please fix the broken test",
    });
  });

  it("prefers assistant/user lines over last-prompt", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "last-prompt",
        lastPrompt: "user prompt here",
      },
      {
        type: "assistant",
        message: { content: "I've done the thing." },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toEqual({
      role: "assistant",
      text: "I've done the thing.",
    });
  });

  // Real-world mixed data from daemon
  it("handles real daemon data with mixed line types", () => {
    const lastLines: TranscriptLine[] = [
      {
        type: "last-prompt",
        lastPrompt: "Add the new endpoint to the router",
      },
      {
        type: "file-history-snapshot",
      },
      {
        type: "user",
        isMeta: true,
        message: {
          content:
            "<local-command-caveat>Caveat: messages below were generated by local commands</local-command-caveat>",
        },
      },
      {
        type: "user",
        message: {
          content:
            "<command-name>/exit</command-name>\n            <command-message>exit</command-message>\n            <command-args></command-args>",
        },
      },
      {
        type: "user",
        message: {
          content: "<local-command-stdout>Goodbye!</local-command-stdout>",
        },
      },
    ];
    expect(getTranscriptPreview(lastLines)).toEqual({
      role: "user",
      text: "Add the new endpoint to the router",
    });
  });
});
