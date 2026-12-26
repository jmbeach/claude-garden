import type { ConnectionStatus as ConnectionStatusType } from "../types";

const statusText: Record<ConnectionStatusType, string> = {
  connecting: "Connecting...",
  connected: "Connected",
  reconnecting: "Reconnecting...",
};

const statusStyles: Record<ConnectionStatusType, string> = {
  connecting:
    "bg-stone-50 text-stone-600 border-stone-200 dark:bg-gray-800 dark:text-stone-300 dark:border-gray-600",
  connected:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700",
  reconnecting:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/50 dark:text-amber-300 dark:border-amber-700",
};

const dotStyles: Record<ConnectionStatusType, string> = {
  connecting: "bg-stone-400 animate-pulse",
  connected: "bg-emerald-500",
  reconnecting: "bg-amber-500 animate-pulse",
};

// @spec CONN-STATUS-001, CONN-STATUS-002, CONN-STATUS-003
export default function ConnectionStatus({
  status,
}: {
  status: ConnectionStatusType;
}) {
  return (
    <div
      data-testid="connection-status"
      className={`${status} ${statusStyles[status]} inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border`}
    >
      <span className={`${dotStyles[status]} w-1.5 h-1.5 rounded-full`} />
      {statusText[status]}
    </div>
  );
}
