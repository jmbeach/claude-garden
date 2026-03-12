import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TokenInput } from '../TokenInput';

// --- localStorage mock ---

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get _store() {
      return store;
    },
  };
})();

beforeEach(() => {
  localStorageMock.clear();
  vi.stubGlobal('localStorage', localStorageMock);
});

afterEach(() => {
  vi.restoreAllMocks();
});

// =============================================================================
// cg-h7xt: Token input and localStorage persistence
// =============================================================================
describe('cg-h7xt: TokenInput component', () => {
  it('renders a token input form when no token is stored', () => {
    const onConnect = vi.fn();
    render(<TokenInput onConnect={onConnect} />);

    expect(screen.getByLabelText(/token/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /connect/i })).toBeInTheDocument();
  });

  it('stores the token in localStorage on submit', async () => {
    const user = userEvent.setup();
    const onConnect = vi.fn();
    render(<TokenInput onConnect={onConnect} />);

    const input = screen.getByLabelText(/token/i);
    await user.type(input, 'my-secret-token');
    await user.click(screen.getByRole('button', { name: /connect/i }));

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'claude-garden-token',
      'my-secret-token',
    );
    expect(onConnect).toHaveBeenCalledWith('my-secret-token');
  });

  it('auto-connects with a stored token on mount', () => {
    localStorageMock.getItem.mockReturnValueOnce('stored-token');
    const onConnect = vi.fn();

    render(<TokenInput onConnect={onConnect} />);

    expect(onConnect).toHaveBeenCalledWith('stored-token');
  });

  it('clears the token from localStorage when clear is triggered', async () => {
    const user = userEvent.setup();
    localStorageMock.getItem.mockReturnValueOnce('existing-token');
    const onConnect = vi.fn();

    render(<TokenInput onConnect={onConnect} />);

    // There should be a clear/disconnect button when a token is stored
    const clearButton = screen.getByRole('button', { name: /clear|disconnect/i });
    await user.click(clearButton);

    expect(localStorageMock.removeItem).toHaveBeenCalledWith('claude-garden-token');
  });
});
