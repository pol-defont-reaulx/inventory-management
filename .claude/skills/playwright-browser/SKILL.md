---
name: playwright-browser
description: Choose and configure the browser used by the Playwright MCP (Chrome, bundled Chromium, Arc, Dia, or an already running browser via CDP). Use when Playwright MCP fails with "Chromium distribution 'chrome' is not found", when the user asks to test in Arc or Dia, or when browser tools hang or cannot launch.
---

# Playwright MCP: which browser

The MCP server is declared in `.mcp.json` (`@playwright/mcp@0.0.37`). By default it looks for Google Chrome in `/Applications`. If Chrome is missing, every `mcp__playwright__*` call fails or hangs.

## Pick one

| Need | Args to add to the MCP server |
|------|-------------------------------|
| Bundled Chromium (no Chrome installed) | `--browser chromium`, after `npx playwright install chromium` |
| Arc | `--browser chromium --executable-path /Applications/Arc.app/Contents/MacOS/Arc` |
| Dia | `--browser chromium --executable-path /Applications/Dia.app/Contents/MacOS/Dia` |
| Browser already running | `--cdp-endpoint http://localhost:9222` |

Arc and Dia are Chromium forks, so they work through `--executable-path`. Playwright only guarantees its own builds, so odd behaviour is possible.

Example in `.mcp.json`:

```json
"args": ["-y", "@playwright/mcp@0.0.37", "--browser", "chromium",
         "--executable-path", "/Applications/Arc.app/Contents/MacOS/Arc"]
```

Restart Claude Code after editing the config, the server only reads args at startup.

## If Arc/Dia will not launch (CDP fallback)

Playwright launches over a pipe by default, which forks sometimes refuse. Start the browser yourself, then attach:

```bash
/Applications/Arc.app/Contents/MacOS/Arc \
  --remote-debugging-port=9222 --user-data-dir=/tmp/arc-debug &
```

Then use `--cdp-endpoint http://localhost:9222`.

- Use a dedicated `--user-data-dir`. Recent Chromium ignores the debug port on the default profile.
- That profile is empty: no logins, no extensions, not the user's own Arc/Dia session.
- Stop only the browser you started (by its PID).

## Tested result (Arc, macOS)

Neither route worked with Arc already open: the pipe launch (`playwright-core` + `executablePath`) closed immediately, and `--remote-debugging-port` opened no port (Arc is single-instance and ignores the flag). Do not kill the user's own Arc to retry. Use bundled Chromium instead.

Dia works with the pipe launch (`headless: false`, not already running): Chrome/158 UA, app loaded, sidebar toggle 240px to 64px. Prefer Dia over Arc as the non-Chrome option.

## Rules

- Do not change `.mcp.json` args without asking: it is checked into a public repo, keep the executable path generic and free of personal data. Prefer a local override (`~/.claude.json` or `claude mcp add`) for a machine-specific path.
- Test targets stay `http://localhost:3000` (frontend) and `http://localhost:8001` (API).
- Fallback when no MCP browser works: a node script with `playwright-core` and an explicit `executablePath` (cached headless shell under `~/Library/Caches/ms-playwright/`).
