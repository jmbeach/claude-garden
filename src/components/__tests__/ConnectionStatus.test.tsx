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

  it('shows a disconnected indicator when status is disconnected', () => {
    render(<ConnectionStatus status="disconnected" />);
    expect(screen.getByText(/disconnected/i)).toBeInTheDocument();
  });

  it('applies a disconnected style when disconnected', () => {
    render(<ConnectionStatus status="disconnected" />);
    const banner = screen.getByTestId('connection-status');
    expect(banner).toHaveClass('disconnected');
  });

  it('shows reconnection info when disconnected', () => {
    render(<ConnectionStatus status="disconnected" />);
    expect(screen.getByText(/reconnect/i)).toBeInTheDocument();
  });

  it('shows a reconnecting indicator when reconnecting', () => {
    render(<ConnectionStatus status="reconnecting" />);
    expect(screen.getByText(/reconnecting/i)).toBeInTheDocument();
  });
});
