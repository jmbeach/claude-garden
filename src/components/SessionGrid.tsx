import { useMemo, useState, useEffect } from "react";
import type { Session } from "../types";
import { sortSessions } from "../utils/sortSessions";
import SessionTile from "./SessionTile";

interface SessionGridProps {
  sessions: Session[];
  onNavigate?: (sessionId: string) => void;
  baseUrl?: string;
  token?: string;
}

export default function SessionGrid({
  sessions,
  onNavigate,
  baseUrl,
  token,
}: SessionGridProps) {
  const sortedSessions = useMemo(() => sortSessions(sessions), [sessions]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1);
    }, 30000);
    return () => clearInterval(id);
  }, []);

  if (sessions.length === 0) {
    return (
      <div
        data-testid="session-grid"
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <div className="w-16 h-16 rounded-full bg-white/60 border border-stone-200 flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-stone-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-stone-600 text-lg font-medium dark:text-stone-300">
          No active sessions
        </p>
        <p className="text-stone-400 text-sm mt-1 dark:text-stone-500">
          Sessions will appear here when Claude Code instances connect
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="session-grid"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {sortedSessions.map((session) => (
        <div
          key={session.session_id}
          data-testid="session-tile"
          className="h-full"
        >
          <SessionTile
            session={session}
            onNavigate={onNavigate}
            baseUrl={baseUrl}
            token={token}
            tick={tick}
          />
        </div>
      ))}
    </div>
  );
}
