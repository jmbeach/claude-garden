import type { Session, SessionState } from "../types";
import { getTranscriptPreview } from "../utils/getTranscriptPreview";

const stateColorMap: Record<SessionState, string> = {
  active: "green",
  idle: "gray",
  waiting_for_user: "amber",
  waiting_for_permission: "orange",
};

const stateBgMap: Record<SessionState, string> = {
  active: "bg-emerald-500 dark:bg-emerald-400",
  idle: "bg-stone-400 dark:bg-gray-400",
  waiting_for_user: "bg-amber-500 dark:bg-amber-400",
  waiting_for_permission: "bg-orange-500 dark:bg-orange-400",
};

const stateLabel: Record<SessionState, string> = {
  active: "Active",
  idle: "Idle",
  waiting_for_user: "Waiting for user",
  waiting_for_permission: "Waiting for permission",
};

function shortenCwd(cwd: string): string {
  const parts = cwd.split("/").filter(Boolean);
  if (parts.length <= 3) return cwd;
  return parts.slice(-3).join("/");
}

interface SessionTileProps {
  session: Session;
  onNavigate?: (sessionId: string) => void;
  baseUrl?: string;
  token?: string;
}

export default function SessionTile({ session, onNavigate }: SessionTileProps) {
  const preview = getTranscriptPreview(session.last_lines);

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-stone-200/60 rounded-xl p-5 hover:shadow-md hover:border-stone-300 transition-all dark:bg-gray-800/85 dark:border-gray-700">
      <div className="flex items-center gap-3 mb-3">
        <span
          data-testid="state-indicator"
          className={`${stateColorMap[session.current_state]} ${stateBgMap[session.current_state]} w-2.5 h-2.5 rounded-full shrink-0`}
        />
        <span
          data-testid="session-id"
          className="font-mono text-sm text-stone-600 truncate dark:text-stone-300"
        >
          {session.session_id.slice(0, 7)}
        </span>
        <span className="ml-auto text-xs text-stone-400">
          {stateLabel[session.current_state]}
        </span>
      </div>
      <div
        className="font-mono text-sm text-stone-800 truncate mb-2 dark:text-stone-200"
        title={session.cwd}
      >
        {shortenCwd(session.cwd)}
      </div>
      <div className="text-xs text-stone-400 dark:text-stone-500">
        {session.permission_mode}
      </div>
      {session.tmux_pane && onNavigate && (
        <button
          data-testid="navigate-button"
          onClick={() => onNavigate(session.session_id)}
          className="mt-2 px-3 py-1 text-xs bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"
        >
          Navigate
        </button>
      )}
      {preview && (
        <div
          data-testid="transcript-preview"
          className="mt-3 bg-gray-900 dark:bg-black rounded-lg p-3 max-h-24 overflow-y-auto font-mono text-xs text-green-400 dark:text-green-300 border border-gray-700 dark:border-gray-600 whitespace-pre-wrap"
        >
          <span className="text-gray-500">
            {preview.role === "user" ? "$ " : "> "}
          </span>
          <span
            className={
              preview.role === "user"
                ? "text-cyan-400"
                : "text-green-400 dark:text-green-300"
            }
          >
            {preview.text}
          </span>
        </div>
      )}
    </div>
  );
}
