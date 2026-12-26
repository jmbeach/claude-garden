import '@testing-library/jest-dom/vitest';

// Tests must not reach a botsignal running on this machine. This socket never
// opens or closes; tests of the connection replace it with one they control.
globalThis.WebSocket = class {
  close() {}
} as unknown as typeof WebSocket;
