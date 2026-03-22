import type { Session, SessionState } from "../types";

const statePriority: Record<SessionState, number> = {
  waiting_for_user: 0,
  waiting_for_permission: 0,
  active: 1,
  idle: 2,
};

export function sortSessions<T extends Session>(sessions: T[]): T[] {
  return [...sessions].sort((a, b) => {
    const priorityDiff =
      statePriority[a.current_state] - statePriority[b.current_state];
    if (priorityDiff !== 0) return priorityDiff;
    return b.last_updated - a.last_updated;
  });
}
