import { useState, useEffect } from "react";

const STORAGE_KEY = "claude-garden-token";

interface TokenInputProps {
  onConnect: (token: string) => void;
  /** Whether botsignal rejected the last token. */
  rejected?: boolean;
}

// @spec CONN-KEY-001, CONN-KEY-002, CONN-KEY-003, CONN-KEY-005
export function TokenInput({ onConnect, rejected }: TokenInputProps) {
  const [token, setToken] = useState("");
  const [storedToken, setStoredToken] = useState(() =>
    localStorage.getItem(STORAGE_KEY),
  );

  useEffect(() => {
    if (storedToken) onConnect(storedToken);
  }, [storedToken, onConnect]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, token);
    setStoredToken(token);
  };

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStoredToken(null);
    setToken("");
  };

  if (storedToken) {
    return (
      <div className="text-center">
        <button
          onClick={handleClear}
          className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-lg transition-colors cursor-pointer dark:bg-gray-700 dark:text-stone-300 dark:hover:bg-gray-600"
        >
          Clear / Disconnect
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {rejected && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          Your API key was rejected. Enter the key botsignal is using.
        </p>
      )}
      <div>
        <label
          htmlFor="token-input"
          className="block text-sm font-medium text-stone-600 mb-2 dark:text-stone-300"
        >
          Token
        </label>
        <input
          id="token-input"
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Enter your botsignal API key"
          className="w-full px-4 py-3 bg-white border border-stone-300 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all dark:bg-gray-800 dark:border-gray-600 dark:text-stone-200"
        />
      </div>
      <button
        type="submit"
        className="w-full px-4 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-medium rounded-lg transition-colors cursor-pointer dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        Connect
      </button>
    </form>
  );
}
