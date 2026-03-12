import type { Session, SessionState } from '../types';

const stateColorMap: Record<SessionState, string> = {
  active: 'green',
  idle: 'gray',
  waiting_for_user: 'amber',
  waiting_for_permission: 'orange',
};

const stateBgMap: Record<SessionState, string> = {
  active: 'bg-emerald-500',
  idle: 'bg-stone-400',
  waiting_for_user: 'bg-amber-500',
  waiting_for_permission: 'bg-orange-500',
};

const stateLabel: Record<SessionState, string> = {
  active: 'Active',
  idle: 'Idle',
  waiting_for_user: 'Waiting for user',
  waiting_for_permission: 'Waiting for permission',
};

export default function SessionTile({ session }: { session: Session }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm border border-stone-200/60 rounded-xl p-5 hover:shadow-md hover:border-stone-300 transition-all">
      <div className="flex items-center gap-3 mb-3">
        <span
          data-testid="state-indicator"
          className={`${stateColorMap[session.current_state]} ${stateBgMap[session.current_state]} w-2.5 h-2.5 rounded-full shrink-0`}
        />
        <span data-testid="session-id" className="font-mono text-sm text-stone-600 truncate">
          {session.session_id.slice(0, 7)}
        </span>
        <span className="ml-auto text-xs text-stone-400">{stateLabel[session.current_state]}</span>
      </div>
      <div className="font-mono text-sm text-stone-800 truncate mb-2" title={session.cwd}>
        {session.cwd}
      </div>
      <div className="text-xs text-stone-400">
        {session.permission_mode}
      </div>
    </div>
  );
}
