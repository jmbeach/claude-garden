import { useState } from "react";
import { TokenInput } from "./components/TokenInput";
import { useClaudeWatch } from "./hooks/useClaudeWatch";
import ConnectionStatus from "./components/ConnectionStatus";
import SessionGrid from "./components/SessionGrid";
import "./App.css";

function App() {
  const [token, setToken] = useState("");
  const { sessions, status } = useClaudeWatch({ token });

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md px-6">
          <div className="relative">
            {/* Blooming flowers around the card edges */}
            {/* Top-left: hot pink flower */}
            <svg
              className="absolute -top-14 -left-14 w-32 h-32 pointer-events-none z-10 drop-shadow-lg"
              viewBox="0 0 100 100"
              fill="none"
            >
              <ellipse
                cx="30"
                cy="60"
                rx="18"
                ry="8"
                fill="#2d8659"
                transform="rotate(-35 30 60)"
              />
              <ellipse
                cx="55"
                cy="70"
                rx="15"
                ry="6"
                fill="#3ba776"
                transform="rotate(25 55 70)"
              />
              <ellipse
                cx="45"
                cy="40"
                rx="10"
                ry="16"
                fill="#ec4899"
                stroke="#db2777"
                strokeWidth="0.8"
              />
              <ellipse
                cx="57"
                cy="44"
                rx="10"
                ry="16"
                fill="#ec4899"
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(72 57 44)"
              />
              <ellipse
                cx="55"
                cy="58"
                rx="10"
                ry="16"
                fill="#ec4899"
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(144 55 58)"
              />
              <ellipse
                cx="42"
                cy="58"
                rx="10"
                ry="16"
                fill="#ec4899"
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(216 42 58)"
              />
              <ellipse
                cx="38"
                cy="44"
                rx="10"
                ry="16"
                fill="#ec4899"
                stroke="#db2777"
                strokeWidth="0.8"
                transform="rotate(288 38 44)"
              />
              <ellipse cx="45" cy="44" rx="6" ry="10" fill="#f9a8d4" />
              <ellipse
                cx="53"
                cy="47"
                rx="6"
                ry="10"
                fill="#f9a8d4"
                transform="rotate(72 53 47)"
              />
              <ellipse
                cx="51"
                cy="55"
                rx="6"
                ry="10"
                fill="#f9a8d4"
                transform="rotate(144 51 55)"
              />
              <ellipse
                cx="44"
                cy="55"
                rx="6"
                ry="10"
                fill="#f9a8d4"
                transform="rotate(216 44 55)"
              />
              <ellipse
                cx="41"
                cy="47"
                rx="6"
                ry="10"
                fill="#f9a8d4"
                transform="rotate(288 41 47)"
              />
              <circle cx="48" cy="50" r="8" fill="#facc15" />
              <circle cx="48" cy="50" r="5" fill="#ca8a04" />
            </svg>

            {/* Top-right: bright yellow flower */}
            <svg
              className="absolute -top-12 -right-16 w-36 h-36 pointer-events-none z-10 drop-shadow-lg"
              viewBox="0 0 100 100"
              fill="none"
            >
              <ellipse
                cx="25"
                cy="55"
                rx="16"
                ry="7"
                fill="#2d8659"
                transform="rotate(-50 25 55)"
              />
              <ellipse
                cx="65"
                cy="65"
                rx="14"
                ry="6"
                fill="#3ba776"
                transform="rotate(40 65 65)"
              />
              <ellipse
                cx="70"
                cy="50"
                rx="14"
                ry="6"
                fill="#2d8659"
                transform="rotate(10 70 50)"
              />
              <ellipse
                cx="45"
                cy="38"
                rx="12"
                ry="18"
                fill="#facc15"
                stroke="#eab308"
                strokeWidth="0.8"
              />
              <ellipse
                cx="60"
                cy="43"
                rx="12"
                ry="18"
                fill="#facc15"
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(72 60 43)"
              />
              <ellipse
                cx="57"
                cy="58"
                rx="12"
                ry="18"
                fill="#facc15"
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(144 57 58)"
              />
              <ellipse
                cx="43"
                cy="58"
                rx="12"
                ry="18"
                fill="#facc15"
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(216 43 58)"
              />
              <ellipse
                cx="38"
                cy="43"
                rx="12"
                ry="18"
                fill="#facc15"
                stroke="#eab308"
                strokeWidth="0.8"
                transform="rotate(288 38 43)"
              />
              <ellipse cx="45" cy="42" rx="8" ry="12" fill="#fde68a" />
              <ellipse
                cx="55"
                cy="46"
                rx="8"
                ry="12"
                fill="#fde68a"
                transform="rotate(72 55 46)"
              />
              <ellipse
                cx="53"
                cy="55"
                rx="8"
                ry="12"
                fill="#fde68a"
                transform="rotate(144 53 55)"
              />
              <ellipse
                cx="45"
                cy="55"
                rx="8"
                ry="12"
                fill="#fde68a"
                transform="rotate(216 45 55)"
              />
              <ellipse
                cx="41"
                cy="46"
                rx="8"
                ry="12"
                fill="#fde68a"
                transform="rotate(288 41 46)"
              />
              <circle cx="49" cy="50" r="8" fill="#92400e" />
              <circle cx="49" cy="50" r="5" fill="#78350f" />
            </svg>

            {/* The card */}
            <div className="relative bg-white/85 backdrop-blur-md rounded-2xl p-10 shadow-lg border border-stone-200/60">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-emerald-900 mb-2">
                  Claude Garden
                </h1>
                <p className="text-stone-500 text-sm">
                  Monitor your Claude Code sessions in real time
                </p>
              </div>
              <TokenInput onConnect={setToken} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-stone-300/60 bg-white/70 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-emerald-900">
            Claude Garden
          </h1>
          <div className="flex items-center gap-4">
            <ConnectionStatus status={status} />
            <button
              onClick={() => {
                localStorage.removeItem("claude-garden-token");
                setToken("");
              }}
              className="text-xs text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
            >
              Disconnect
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-8">
        <SessionGrid sessions={sessions} />
      </main>
    </div>
  );
}

export default App;
