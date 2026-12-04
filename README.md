# Keel

Stack the cargo. Keep her upright. A boat-loading game of 99 ports across seven boats.

## How it's put together

- `public/` — the game itself (one page), its icons, and offline support so it plays without signal.
- `netlify/functions/board.mjs` — the crew leaderboard: a small function that keeps one record per player in Netlify Blobs.
- `netlify.toml` — tells Netlify where everything is. No build settings to fill in.

## Updating

Every push to `main` redeploys the site on Netlify automatically.

## Notes

- Progress is saved on each player's device. The crew board shows everyone's caps, total score and best score per port.
- Players pick a captain's name; there are no accounts or passwords.
- The board trusts what the game sends, which is fine for family and friends.
