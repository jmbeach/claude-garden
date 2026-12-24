# Claude Garden

A local web dashboard for watching all of your running Claude Code sessions at once.

Claude Garden connects to the [botsignal](https://github.com/jmbeach/botsignal) daemon (formerly `claudewatch`) and shows each session as a card that updates in real time, so you can see which ones need you.

## Features

- **State at a glance:** cards are colored by state (active, idle, or waiting for you), and idle cards fade over 20 minutes.
- **Sorted by urgency:** waiting sessions come first, then active, then idle, with the most recently updated first in each group.
- **Transcript preview:** each card shows the latest message or tool output, along with its directory and permission mode.
- **Jump to the terminal:** sessions running in tmux have a Navigate button that focuses their pane.
- **Automatic reconnect:** the dashboard reconnects if the daemon goes away.
- **Light and dark themes:** it follows your system setting until you choose one.

## Getting started

You need Node.js 20.19+, 22.12+, or 24+, and [botsignal](https://github.com/jmbeach/botsignal#readme) installed with its Claude Code hooks set up.

1. Generate an API key, then start the daemon:

   ```sh
   botsignal keygen
   botsignal start
   ```

   `keygen` replaces any existing key. If you already have one, use the `api_key` value in `~/.config/botsignal/settings.toml` instead.

2. In another terminal, start the dashboard:

   ```sh
   git clone https://github.com/jmbeach/claude-garden.git
   cd claude-garden
   npm install
   npm run dev
   ```

3. Open the URL that Vite prints and paste in your API key.

The dashboard expects the daemon at `127.0.0.1:3456`, which is currently hardcoded. Your key is saved in the browser's local storage until you click **Disconnect**.

## Development

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the tests once |
| `npm run test:watch` | Rerun tests on changes, logging to `watch-tests.log` (requires `nodemon`) |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |

Built with React, TypeScript, Vite, and Tailwind CSS. Feature specs live in [`openspec/specs`](openspec/specs).

## License

[MIT](LICENSE)
