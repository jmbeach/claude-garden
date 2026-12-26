import { useState, useCallback } from "react";
import { TokenInput } from "./components/TokenInput";
import { useBotsignal } from "./hooks/useBotsignal";
import { ThemeProvider, useTheme } from "./hooks/useTheme";
import ConnectionStatus from "./components/ConnectionStatus";
import SessionGrid from "./components/SessionGrid";
import { navigateToSession } from "./api/navigate";
import "./App.css";

function App() {
  const [token, setToken] = useState("");
  const [keyRejected, setKeyRejected] = useState(false);
  // @spec CONN-KEY-004, CONN-KEY-005
  const forgetKey = (rejected: boolean) => {
    localStorage.removeItem("claude-garden-token");
    setToken("");
    setKeyRejected(rejected);
  };
  const { sessions, status } = useBotsignal({
    token,
    onKeyRejected: () => forgetKey(true),
  });
  const { theme, toggleTheme } = useTheme();

  const host = "127.0.0.1";
  const port = 3456;
  const baseUrl = `http://${host}:${port}`;
  const handleNavigate = useCallback(
    (sessionId: string) => navigateToSession(baseUrl, token, sessionId),
    [token],
  );

  const pink = theme === "dark" ? "#f472b6" : "#ec4899";
  const yellow = theme === "dark" ? "#fde047" : "#facc15";
  const greenLeaf = theme === "dark" ? "#4ade80" : "#2d8659";
  const greenLeaf2 = theme === "dark" ? "#6ee7a0" : "#3ba776";
  const pinkInner = theme === "dark" ? "#fbcfe8" : "#f9a8d4";
  const yellowInner = theme === "dark" ? "#fef08a" : "#fde68a";
  const yellowCenter = theme === "dark" ? "#d97706" : "#ca8a04";
  const brownCenter1 = theme === "dark" ? "#b45309" : "#92400e";
  const brownCenter2 = theme === "dark" ? "#92400e" : "#78350f";

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md px-6">
          <div className="relative">
            {/* Blooming flowers around the card edges, drawn behind it so that they
                never cover its text. @spec THEME-BACKDROP-003 */}
            {/* Top-left: hot pink flower */}
            <svg
              className="absolute -top-14 -left-14 w-32 h-32 pointer-events-none drop-shadow-lg"
              viewBox="0 0 100 100"
              fill="none"
            >
              <ellipse
                cx="30"
                cy="60"
                rx="18"
                ry="8"
                fill={greenLeaf}
                transform="rotate(-35 30 60)"
              />
              <ellipse
                cx="55"
                cy="70"
                rx="15"
                ry="6"
                fill={greenLeaf2}
                transform="rotate(25 55 70)"
              />
              <ellipse
                cx="45"
                cy="40"
                rx="10"
                ry="16"
                fill={pink}
                stroke="#db2777"
                strokeWidth="0.8"
              />
              <ellipse
                cx="57"
                cy="44"
                rx="10"
                ry="16"
                fill={pink}
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(72 57 44)"
              />
              <ellipse
                cx="55"
                cy="58"
                rx="10"
                ry="16"
                fill={pink}
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(144 55 58)"
              />
              <ellipse
                cx="42"
                cy="58"
                rx="10"
                ry="16"
                fill={pink}
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(216 42 58)"
              />
              <ellipse
                cx="38"
                cy="44"
                rx="10"
                ry="16"
                fill={pink}
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(288 38 44)"
              />
              <ellipse cx="45" cy="44" rx="6" ry="10" fill={pinkInner} />
              <ellipse
                cx="53"
                cy="47"
                rx="6"
                ry="10"
                fill={pinkInner}
                transform="rotate(72 53 47)"
              />
              <ellipse
                cx="51"
                cy="55"
                rx="6"
                ry="10"
                fill={pinkInner}
                transform="rotate(144 51 55)"
              />
              <ellipse
                cx="44"
                cy="55"
                rx="6"
                ry="10"
                fill={pinkInner}
                transform="rotate(216 44 55)"
              />
              <ellipse
                cx="41"
                cy="47"
                rx="6"
                ry="10"
                fill={pinkInner}
                transform="rotate(288 41 47)"
              />
              <circle cx="48" cy="50" r="8" fill={yellow} />
              <circle cx="48" cy="50" r="5" fill={yellowCenter} />
            </svg>

            {/* Top-right: bright yellow flower */}
            <svg
              className="absolute -top-12 -right-16 w-36 h-36 pointer-events-none drop-shadow-lg"
              viewBox="0 0 100 100"
              fill="none"
            >
              <ellipse
                cx="25"
                cy="55"
                rx="16"
                ry="7"
                fill={greenLeaf}
                transform="rotate(-50 25 55)"
              />
              <ellipse
                cx="65"
                cy="65"
                rx="14"
                ry="6"
                fill={greenLeaf2}
                transform="rotate(40 65 65)"
              />
              <ellipse
                cx="70"
                cy="50"
                rx="14"
                ry="6"
                fill={greenLeaf}
                transform="rotate(10 70 50)"
              />
              <ellipse
                cx="45"
                cy="38"
                rx="12"
                ry="18"
                fill={yellow}
                stroke="#eab308"
                strokeWidth="0.8"
              />
              <ellipse
                cx="60"
                cy="43"
                rx="12"
                ry="18"
                fill={yellow}
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(72 60 43)"
              />
              <ellipse
                cx="57"
                cy="58"
                rx="12"
                ry="18"
                fill={yellow}
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(144 57 58)"
              />
              <ellipse
                cx="43"
                cy="58"
                rx="12"
                ry="18"
                fill={yellow}
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(216 43 58)"
              />
              <ellipse
                cx="38"
                cy="43"
                rx="12"
                ry="18"
                fill={yellow}
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(288 38 43)"
              />
              <ellipse cx="45" cy="42" rx="8" ry="12" fill={yellowInner} />
              <ellipse
                cx="55"
                cy="46"
                rx="8"
                ry="12"
                fill={yellowInner}
                transform="rotate(72 55 46)"
              />
              <ellipse
                cx="53"
                cy="55"
                rx="8"
                ry="12"
                fill={yellowInner}
                transform="rotate(144 53 55)"
              />
              <ellipse
                cx="45"
                cy="55"
                rx="8"
                ry="12"
                fill={yellowInner}
                transform="rotate(216 45 55)"
              />
              <ellipse
                cx="41"
                cy="46"
                rx="8"
                ry="12"
                fill={yellowInner}
                transform="rotate(288 41 46)"
              />
              <circle cx="49" cy="50" r="8" fill={brownCenter1} />
              <circle cx="49" cy="50" r="5" fill={brownCenter2} />
            </svg>

            {/* The card */}
            <div className="relative bg-white/85 backdrop-blur-md rounded-2xl p-10 shadow-lg border border-stone-200/60 dark:bg-gray-800/85 dark:border-gray-700">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-emerald-900 mb-2 dark:text-emerald-300">
                  Claude Garden
                </h1>
                <p className="text-stone-500 text-sm dark:text-stone-400">
                  Monitor your Claude Code sessions in real time
                </p>
              </div>
              <TokenInput onConnect={setToken} rejected={keyRejected} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider value={theme}>
      <div className="min-h-screen">
        <header className="border-b border-stone-300/60 bg-white/70 backdrop-blur-md sticky top-0 z-10 dark:bg-gray-900/70 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-emerald-900 dark:text-emerald-300">
              Claude Garden
            </h1>
            <div className="flex items-center gap-4">
              <ConnectionStatus status={status} />
              <button
                data-testid="theme-toggle"
                onClick={toggleTheme}
                className="p-2 rounded-lg text-stone-500 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-gray-700"
              >
                {theme === "light" ? (
                  <svg
                    data-testid="moon-icon"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 006.002-2.082 9.718 9.718 0 003-3.916z"
                    />
                  </svg>
                ) : (
                  <svg
                    data-testid="sun-icon"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                    />
                  </svg>
                )}
              </button>
              <button
                onClick={() => forgetKey(false)}
                className="text-xs text-stone-400 hover:text-stone-700 transition-colors cursor-pointer dark:hover:text-stone-200"
              >
                Disconnect
              </button>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-6 py-8">
          <SessionGrid
            sessions={sessions}
            connected={status === "connected"}
            onNavigate={handleNavigate}
            baseUrl={baseUrl}
            token={token}
          />
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
