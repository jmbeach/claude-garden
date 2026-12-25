import { describe, it, expect } from "vitest";
import { getTranscriptPreview } from "../../utils/getTranscriptPreview";

describe("getTranscriptPreview", () => {
  it('returns { role: "assistant", text } when last entry is assistant type with text content', () => {
    const lastLines: unknown[] = [
      {
        type: "assistant",
        message: { content: [{ text: "Hello from Claude", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "assistant", text: "Hello from Claude" });
  });

  it('returns { role: "user", text } when last entry is user type with text content', () => {
    const lastLines: unknown[] = [
      {
        type: "user",
        message: { content: [{ text: "Hi there", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toEqual({ role: "user", text: "Hi there" });
  });

  it('returns null when no entries have type "user" or "assistant"', () => {
    const lastLines: unknown[] = [
      {
        type: "system",
        message: { content: [{ text: "System message", type: "text" }] },
      },
    ];

    const result = getTranscriptPreview(lastLines);

    expect(result).toBeNull();
  });

  it("returns tool_use command when last entry is a tool use with command", () => {
    const lastLines: unknown[] = [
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

  it("returns null for undefined or empty last_lines", () => {
    expect(getTranscriptPreview(undefined)).toBeNull();
    expect(getTranscriptPreview([])).toBeNull();
  });

  // String content (raw daemon format)
  it("extracts text from string message content", () => {
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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
    const lastLines: unknown[] = [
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

  const says = (type: "user" | "assistant", content: string) => ({
    type,
    message: { content },
  });
  const calls = (name: string, input: Record<string, unknown> = {}) => ({
    type: "assistant",
    message: { content: [{ type: "tool_use", name, input }] },
  });
  const output = (content: string) => ({
    type: "user",
    message: { content: [{ type: "tool_result", content }] },
  });

  // @spec TRANSCRIPT-PICK-001
  it("prefers words over newer tool activity", () => {
    expect(
      getTranscriptPreview([
        says("user", "Fix the login bug"),
        says("assistant", "Looking at the login form"),
        calls("Bash", { command: "npm test" }),
        output("129 passed"),
        { type: "progress" },
      ]),
    ).toEqual({ role: "assistant", text: "Looking at the login form" });
  });

  // @spec TRANSCRIPT-PICK-002, TRANSCRIPT-PICK-005
  it("shows the newest command, not its output, when there are no words", () => {
    expect(
      getTranscriptPreview([
        calls("Bash", { command: "ls" }),
        output("README.md"),
        calls("Bash", { command: "npm test" }),
        output("129 passed"),
      ]),
    ).toEqual({ role: "assistant", text: "$ npm test" });
  });

  // @spec TRANSCRIPT-PICK-003
  it("shows the tool's name when the newest call has no command", () => {
    expect(
      getTranscriptPreview([
        calls("Bash", { command: "ls" }),
        calls("TaskUpdate", { taskId: "4" }),
        output("Updated task #4 status"),
      ]),
    ).toEqual({ role: "assistant", text: "TaskUpdate" });
  });

  // @spec TRANSCRIPT-PICK-005, TRANSCRIPT-PICK-008
  it("shows nothing when there is only tool output", () => {
    expect(getTranscriptPreview([output("Updated task #4 status")])).toBeNull();
  });

  // @spec TRANSCRIPT-PICK-004
  it("prefers a tool call over the recorded last prompt", () => {
    expect(
      getTranscriptPreview([
        calls("Read"),
        { type: "last-prompt", lastPrompt: "Fix it" },
      ]),
    ).toEqual({ role: "assistant", text: "Read" });
  });

  // @spec TRANSCRIPT-PICK-006
  it.each([
    "<task-notification>\n<task-id>b1</task-id>",
    "<system-reminder>Be brief</system-reminder>",
    "<bash-input>npm test</bash-input>",
    "<bash-stdout>ok</bash-stdout>",
    "<command-message>compact</command-message>",
    "[Request interrupted by user for tool use]",
  ])("passes over text added by the agent's software: %s", (added) => {
    const words = says("assistant", "Real words");
    const block = {
      type: "user",
      message: { content: [{ type: "text", text: added }] },
    };
    expect(getTranscriptPreview([words, says("user", added), block])).toEqual({
      role: "assistant",
      text: "Real words",
    });
  });

  // @spec TRANSCRIPT-PICK-006
  it("passes over the summary written when a conversation is compacted", () => {
    expect(
      getTranscriptPreview([
        says("assistant", "Real words"),
        { ...says("user", "This session is being"), isCompactSummary: true },
      ]),
    ).toEqual({ role: "assistant", text: "Real words" });
  });

  // @spec TRANSCRIPT-PICK-007
  it.each([
    null,
    "text",
    7,
    { type: "user" },
    { type: "user", message: null },
    { type: "assistant", message: { content: null } },
    { type: "assistant", message: { content: [null, "x", { type: "text" }] } },
    { type: "assistant", message: { content: [{ type: "tool_use" }] } },
  ])("passes over an entry it cannot read: %j", (bad) => {
    expect(getTranscriptPreview([says("user", "Real words"), bad])).toEqual({
      role: "user",
      text: "Real words",
    });
  });
});
