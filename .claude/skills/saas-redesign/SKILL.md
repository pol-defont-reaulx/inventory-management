---
name: saas-redesign
description: Redesign a Vue 3 app's UI into a modern SaaS layout with a left vertical sidebar instead of a top nav, design tokens, consistent spacing and a polished look. Use when asked to modernize, restyle or redesign the UI, move navigation to a sidebar, or give the app a SaaS look. Visual changes only.
---

# SaaS Redesign

Turn a Vue 3 + vue-router app into a SaaS-style interface: left sidebar, design tokens, consistent spacing. Visual-only: never change behaviour, props, API calls, routes or i18n keys.

## Rules

- Follow project design rules first (see CLAUDE.md). In this repo: slate palette, green/blue/yellow/red status colours, no emojis in the UI, custom SVG charts.
- Delegate every create or significant edit of a `.vue` file to the `vue-expert` agent when the project requires it.
- Match the existing component style (Options API with `setup()` vs `<script setup>`). Do not convert.
- No new dependencies. Icons are inline SVG.
- Keep all existing components, routes, modals and filters working.

## Step 0: Discover

1. Find the root layout (`App.vue`), router config (`main.js` or `router/`), global CSS, and per-view `<style>` blocks.
2. Find the current nav markup and what else sits in it (language switcher, profile menu, filters).
3. Grep hardcoded colours: `grep -rhoE '#[0-9a-fA-F]{3,6}' client/src | sort | uniq -c | sort -rn | head -30`. These become the token palette. Do not invent a new one.
4. Check for existing `:root` variables. Extend them rather than duplicating.
5. List routes and nav labels (check for hardcoded labels that bypass i18n; leave them as they are unless asked).

## Step 1: Tokens

Add a `:root` block to the global style (non-scoped) with:

- Colours: map each frequent hex to a name (`--color-text`, `--color-muted`, `--color-border`, `--color-bg`, `--color-surface`, `--color-primary`, status colours).
- Spacing scale: `--space-1: 4px`, `2: 8px`, `3: 12px`, `4: 16px`, `6: 24px`, `8: 32px`.
- `--radius`, `--shadow-sm`, `--shadow-md`, `--sidebar-width` (about 240px), `--font`.

Rule: use only these spacing values for padding, margin and gap from now on.

## Step 2: Shell layout

- `.app`: horizontal flex, full viewport height.
- Sidebar (`<aside class="sidebar">`): fixed width, surface background, right border. Contains the logo and subtitle at the top, a vertical `<nav>` of `router-link`s (icon plus label, 8px/12px padding, radius, hover and active states using `router-link-active` or the existing active logic), and a footer with the language switcher and profile menu.
- Content column: `flex: 1; min-width: 0; overflow-y: auto`. Page-level filter bars become a sticky strip at the top of this column, above `<router-view/>`.
- Remove the old top nav markup and its CSS. Leave no dead selectors.
- Keep modals mounted at the root where they are.

## Step 3: Consistency sweep

Order: global utilities first (`.card`, `.stat-card`, `.stats-grid`, `.page-header`, `.table-container`, `.badge`, `.loading`, `.error`), then per-view and per-component styles, smallest file first.

- Replace hardcoded colours with `var(--...)`.
- Snap padding, margin and gap to the spacing scale.
- Unify card radius and shadow, heading sizes and table row heights.
- Do not touch chart SVG colours that encode data. Only change them if the palette map covers them.

## Step 4: Responsive

Under about 900px, collapse the sidebar into an off-canvas drawer opened by a menu button, or an icon-only rail. Content column goes full width. No horizontal page scroll.

## Step 5: Verify

1. Start the servers (`/start` in this repo) and check every route in the browser (Playwright MCP where required, frontend on `http://localhost:3000`).
2. Check at 1440px and 800px: sidebar present, active item correct, no horizontal overflow, filters work, charts and modals render, no console errors.
3. Run the client build (`cd client && npm run build`) and any frontend tests.
4. Grep for leftover `.top-nav` and `.nav-tabs` and for hardcoded hex colours in the swept files.

## Finish

Commit only the files you changed, with a `feat: ` prefixed message. Report what was swept and what was left (for example, view files not yet moved to tokens).
