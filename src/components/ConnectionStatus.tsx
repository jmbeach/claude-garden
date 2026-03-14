import type { ConnectionStatus as ConnectionStatusType } from "../types";

const statusText: Record<ConnectionStatusType, string> = {
  connected: "Connected",
  disconnected: "Disconnected — will reconnect",
  reconnecting: "Reconnecting...",
};

const statusStyles: Record<ConnectionStatusType, string> = {
  connected:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700",
  disconnected:
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700",
  reconnecting:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/50 dark:text-amber-300 dark:border-amber-700",
};

const dotStyles: Record<ConnectionStatusType, string> = {
  connected: "bg-emerald-500",
  disconnected: "bg-red-500",
  reconnecting: "bg-amber-500 animate-pulse",
};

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
