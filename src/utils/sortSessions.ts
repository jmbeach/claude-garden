import type { Session, SessionState } from "../types";

const statePriority: Record<SessionState, number> = {
  waiting_for_user: 0,
  waiting_for_permission: 0,
  active: 1,
  idle: 2,
};
const UNRECOGNIZED = 3;

function priority(session: Session): number {
  return statePriority[session.current_state as SessionState] ?? UNRECOGNIZED;
}

// @spec GRID-ORDER-001, GRID-ORDER-002, GRID-ORDER-003, GRID-ORDER-004, GRID-ORDER-005
export function sortSessions<T extends Session>(sessions: T[]): T[] {
  return [...sessions].sort(
    (a, b) =>
      priority(a) - priority(b) ||
      (b.last_updated ?? 0) - (a.last_updated ?? 0),
  );
}
