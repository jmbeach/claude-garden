import { render, screen } from '@testing-library/react';
import ConnectionStatus from '../ConnectionStatus';

describe('ConnectionStatus', () => {
  it('shows a connected indicator when status is connected', () => {
    render(<ConnectionStatus status="connected" />);
    expect(screen.getByText(/connected/i)).toBeInTheDocument();
  });

  it('applies a connected style when connected', () => {
    render(<ConnectionStatus status="connected" />);
    const banner = screen.getByTestId('connection-status');
    expect(banner).toHaveClass('connected');
  });

  // @spec CONN-STATUS-001
  it('shows a connecting indicator when connecting', () => {
    render(<ConnectionStatus status="connecting" />);
    expect(screen.getByText(/^connecting/i)).toBeInTheDocument();
  });

  it('applies a connecting style when connecting', () => {
    render(<ConnectionStatus status="connecting" />);
    expect(screen.getByTestId('connection-status')).toHaveClass('connecting');
  });

  it('shows a reconnecting indicator when reconnecting', () => {
    render(<ConnectionStatus status="reconnecting" />);
    expect(screen.getByText(/reconnecting/i)).toBeInTheDocument();
  });
});
