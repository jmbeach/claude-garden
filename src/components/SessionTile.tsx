import { useEffect, useState } from "react";
import type { Session, SessionState } from "../types";
import { getTranscriptPreview } from "../utils/getTranscriptPreview";
import { useCurrentTheme } from "../hooks/useTheme";
import { formatRelativeTime } from "../utils/formatRelativeTime";

const stateLook: Record<SessionState, { dot: string; label: string }> = {
  active: { dot: "blue bg-blue-500 dark:bg-blue-400", label: "Active" },
  idle: { dot: "green bg-green-500 dark:bg-green-400", label: "Idle" },
  waiting_for_user: {
    dot: "amber bg-amber-500 dark:bg-amber-400",
    label: "Waiting for user",
  },
  waiting_for_permission: {
    dot: "orange bg-orange-500 dark:bg-orange-400",
    label: "Waiting for permission",
  },
};

// @spec CARD-STATE-001, CARD-STATE-002, CARD-STATE-006, CARD-STATE-007
function getStateLook(state: string | null): { dot: string; label: string } {
  return (
    stateLook[state as SessionState] ?? {
      dot: "gray bg-stone-400 dark:bg-stone-500",
      label: state || "Unknown",
    }
  );
}

const permissionModeLabel: Record<string, string> = {
  acceptEdits: "Auto-edit",
  bypassPermissions: "Bypass",
  default: "Default",
  plan: "Plan",
  dontAsk: "Don't ask",
  auto: "Auto",
};

const permissionModeStyle: Record<string, string> = {
  acceptEdits:
    "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  bypassPermissions:
    "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  default:
    "bg-stone-100 text-stone-600 dark:bg-stone-700/40 dark:text-stone-300",
  plan: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  dontAsk:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  auto: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
};

// HSL color constants for card backgrounds/borders. Waiting is the most
// saturated in both themes, so that it stands out from every other state.
// Light theme
const LIGHT_ACTIVE = { h: 215, s: 70, l: 88 };
const LIGHT_ACTIVE_BORDER = { h: 215, s: 60, l: 72 };
const LIGHT_WAITING = { h: 30, s: 95, l: 80 };
const LIGHT_WAITING_BORDER = { h: 30, s: 90, l: 50 };
const LIGHT_IDLE_GREEN = { h: 130, s: 70, l: 88 };
const LIGHT_IDLE_GREEN_BORDER = { h: 130, s: 60, l: 72 };
const LIGHT_DEFAULT = { h: 30, s: 3, l: 97 };
const LIGHT_DEFAULT_BORDER = { h: 30, s: 3, l: 85 };

// Dark theme
const DARK_ACTIVE = { h: 215, s: 50, l: 18 };
const DARK_ACTIVE_BORDER = { h: 215, s: 45, l: 30 };
const DARK_WAITING = { h: 30, s: 75, l: 26 };
const DARK_WAITING_BORDER = { h: 30, s: 85, l: 42 };
const DARK_IDLE_GREEN = { h: 130, s: 40, l: 18 };
const DARK_IDLE_GREEN_BORDER = { h: 130, s: 35, l: 30 };
const DARK_DEFAULT = { h: 217, s: 29, l: 17 };
const DARK_DEFAULT_BORDER = { h: 218, s: 17, l: 25 };

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

// @spec CARD-STATE-003, CARD-STATE-004, CARD-STATE-005, CARD-STATE-008, CARD-STATE-006, CARD-STATE-007, CARD-FADE-001, CARD-FADE-002
function getCardColors(
  state: string | null,
  lastUpdated: number | undefined,
  isDark: boolean,
): { backgroundColor: string; borderColor: string } {
  const defaults = isDark ? DARK_DEFAULT : LIGHT_DEFAULT;
  const defaultBorder = isDark ? DARK_DEFAULT_BORDER : LIGHT_DEFAULT_BORDER;

  if (state === "active") {
    const bg = isDark ? DARK_ACTIVE : LIGHT_ACTIVE;
    const border = isDark ? DARK_ACTIVE_BORDER : LIGHT_ACTIVE_BORDER;
    return {
      backgroundColor: hsl(bg.h, bg.s, bg.l),
      borderColor: hsl(border.h, border.s, border.l),
    };
  }

  if (state === "waiting_for_user" || state === "waiting_for_permission") {
    const bg = isDark ? DARK_WAITING : LIGHT_WAITING;
    const border = isDark ? DARK_WAITING_BORDER : LIGHT_WAITING_BORDER;
    return {
      backgroundColor: hsl(bg.h, bg.s, bg.l),
      borderColor: hsl(border.h, border.s, border.l),
    };
  }

  if (state === "idle") {
    const greenBg = isDark ? DARK_IDLE_GREEN : LIGHT_IDLE_GREEN;
    const greenBorder = isDark
      ? DARK_IDLE_GREEN_BORDER
      : LIGHT_IDLE_GREEN_BORDER;

    const elapsed =
      lastUpdated !== undefined ? Date.now() - lastUpdated : Infinity;
    const t = clamp(elapsed / 1200000, 0, 1);
    const intensity = 1 - t * t;

    const bgH = lerp(defaults.h, greenBg.h, intensity);
    const bgS = lerp(defaults.s, greenBg.s, intensity);
    const bgL = lerp(defaults.l, greenBg.l, intensity);

    const borderH = lerp(defaultBorder.h, greenBorder.h, intensity);
    const borderS = lerp(defaultBorder.s, greenBorder.s, intensity);
    const borderL = lerp(defaultBorder.l, greenBorder.l, intensity);

    return {
      backgroundColor: hsl(bgH, bgS, bgL),
      borderColor: hsl(borderH, borderS, borderL),
    };
  }

  return {
    backgroundColor: hsl(defaults.h, defaults.s, defaults.l),
    borderColor: hsl(defaultBorder.h, defaultBorder.s, defaultBorder.l),
  };
}

// @spec CARD-ID-002
function shortenCwd(cwd: string): string {
  const parts = cwd.split("/").filter(Boolean);
  if (parts.length <= 3) return cwd;
  return parts.slice(-3).join("/");
}

const NAVIGATE_FAILURE_MS = 4000;

// @spec CARD-NAV-004
function NavigateButton({
  onNavigate,
}: {
  onNavigate: () => Promise<{ ok: boolean }>;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!failed) return;
    const id = setTimeout(() => setFailed(false), NAVIGATE_FAILURE_MS);
    return () => clearTimeout(id);
  }, [failed]);

  // Success is not reported: botsignal's answer does not prove that the
  // terminal came forward.
  const handleClick = async () => {
    const { ok } = await onNavigate();
    if (!ok) setFailed(true);
  };

  return (
    <button
      data-testid="navigate-button"
      onClick={handleClick}
      disabled={failed}
      className="mt-2 px-3 py-1 text-xs bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors disabled:bg-red-700"
    >
      {failed ? "Couldn't navigate" : "Navigate"}
    </button>
  );
}

interface SessionTileProps {
  session: Session;
  onNavigate?: (sessionId: string) => Promise<{ ok: boolean }>;
  baseUrl?: string;
  token?: string;
  tick?: number;
}

// @spec CARD-ID-003, CARD-MODE-003, CARD-AGE-004, TRANSCRIPT-SHOW-001, TRANSCRIPT-SHOW-002, TRANSCRIPT-SHOW-003
export default function SessionTile({ session, onNavigate }: SessionTileProps) {
  const preview = getTranscriptPreview(session.last_lines);
  const isDark = useCurrentTheme() === "dark";
  const state = getStateLook(session.current_state);
  const cardColors = getCardColors(
    session.current_state,
    session.last_updated,
    isDark,
  );

  return (
    <div
      className="h-full backdrop-blur-sm rounded-xl p-5 hover:shadow-md transition-all border"
      style={{
        backgroundColor: cardColors.backgroundColor,
        borderColor: cardColors.borderColor,
      }}
    >
      <div className="flex items-center gap-3 mb-3">
        <span
          data-testid="state-indicator"
          className={`${state.dot} w-2.5 h-2.5 rounded-full shrink-0`}
        />
        <span
          data-testid="session-id"
          className="font-mono text-sm text-stone-600 truncate dark:text-stone-300"
        >
          {session.session_id.slice(0, 7)}
        </span>
        <span className="ml-auto text-xs text-stone-600 dark:text-stone-300">
          {state.label}
        </span>
      </div>
      <div
        className="font-mono text-sm text-stone-800 truncate mb-2 dark:text-stone-200"
        title={session.cwd ?? undefined}
      >
        {session.cwd ? shortenCwd(session.cwd) : "Unknown folder"}
      </div>
      {session.permission_mode && (
        <div>
          <span
            data-testid="permission-mode"
            className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${permissionModeStyle[session.permission_mode] ?? permissionModeStyle.default}`}
          >
            {permissionModeLabel[session.permission_mode] ??
              session.permission_mode}
          </span>
        </div>
      )}
      {session.tmux_pane && onNavigate && (
        <NavigateButton onNavigate={() => onNavigate(session.session_id)} />
      )}
      {preview && (
        <div
          data-testid="transcript-preview"
          className="mt-3 bg-gray-900 dark:bg-black rounded-lg p-3 max-h-24 overflow-y-auto font-mono text-xs text-green-400 dark:text-green-300 border border-gray-700 dark:border-gray-600 whitespace-pre-wrap"
        >
          <span className="text-gray-500">
            {preview.role === "user" ? "You: " : "Agent: "}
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
      {session.last_updated !== undefined && (
        <div
          data-testid="session-timestamp"
          className="mt-2 text-xs text-stone-600 dark:text-stone-300"
        >
          {formatRelativeTime(session.last_updated)}
        </div>
      )}
    </div>
  );
}
