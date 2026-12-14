# Math Miners

Static incremental math game. No backend needed.

## Run locally
Double-click `index.html`, or run `python -m http.server` in this folder and visit http://localhost:8000.

## Host on GitHub Pages
1. Push this folder to a GitHub repo.
2. Repo Settings > Pages > Deploy from branch > `main` / root.
3. Your game appears at `https://<username>.github.io/<repo>/`.

## Files
- `js/questions.js`: question generator (pure math)
- `js/storage.js`: localStorage save/load/export/import
- `js/game.js`: rules, upgrades, UI wiring
