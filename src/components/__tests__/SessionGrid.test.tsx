import { render, screen } from '@testing-library/react';
import SessionGrid from '../SessionGrid';
import type { Session } from '../../types';

const makeSession = (id: string, state: Session['current_state'] = 'active'): Session => ({
  session_id: id,
  transcript_path: `/tmp/${id}.json`,
  cwd: `/home/user/${id}`,
  permission_mode: 'default',
  tmux_pane: null,
  terminal_app: null,
  current_state: state,
});

describe('SessionGrid', () => {
  it('renders a tile for each session', () => {
    const sessions = [makeSession('s1'), makeSession('s2'), makeSession('s3')];
    render(<SessionGrid sessions={sessions} />);
    expect(screen.getAllByTestId('session-tile')).toHaveLength(3);
  });

  it('displays an empty state message when there are no sessions', () => {
    render(<SessionGrid sessions={[]} />);
    expect(screen.getByText(/no active sessions/i)).toBeInTheDocument();
  });

  it('renders session details within each tile', () => {
    const sessions = [makeSession('sess-abc')];
    render(<SessionGrid sessions={sessions} />);
    expect(screen.getByText(/sess-abc/)).toBeInTheDocument();
  });

  it('updates when a session is added', () => {
    const { rerender } = render(<SessionGrid sessions={[makeSession('s1')]} />);
    expect(screen.getAllByTestId('session-tile')).toHaveLength(1);

    rerender(<SessionGrid sessions={[makeSession('s1'), makeSession('s2')]} />);
    expect(screen.getAllByTestId('session-tile')).toHaveLength(2);
  });

  it('updates when a session is removed', () => {
    const { rerender } = render(<SessionGrid sessions={[makeSession('s1'), makeSession('s2')]} />);
    expect(screen.getAllByTestId('session-tile')).toHaveLength(2);

    rerender(<SessionGrid sessions={[makeSession('s1')]} />);
    expect(screen.getAllByTestId('session-tile')).toHaveLength(1);
  });

  it('renders in a grid layout', () => {
    const sessions = [makeSession('s1'), makeSession('s2')];
    render(<SessionGrid sessions={sessions} />);
    const grid = screen.getByTestId('session-grid');
    expect(grid).toBeInTheDocument();
  });
});
