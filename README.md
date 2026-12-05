# Human vs Stockfish 19 chess analyser

Red arrow: Maia-3 human move (600-900). Blue arrow: Stockfish 19.

## Publish
1. Create a public repository with a `main` branch.
2. Add `index.html`, `pieces.css`, `labels.js`, `maia.js`, `maia-moves.json`, `LICENSE`, `README.md` and `.github/workflows/deploy.yml`.
3. Settings > Pages > Source: GitHub Actions.
4. Actions tab > Deploy chess analyser > Run workflow.

## Licences and credits
This site is AGPL-3.0 (see LICENSE).
- Maia-3, CSSLab (AGPL-3.0): https://github.com/CSSLab/maia3
- Encoding ported from https://github.com/CSSLab/maia-platform-frontend (GPL-3.0) via https://github.com/jlcuadros/maia-stockfish-analysis (AGPL-3.0)
- Stockfish.js 19.0.1 (GPL-3.0): https://github.com/nmrugg/stockfish.js
- Pieces: cburnett set (Colin M.L. Burnett, GPLv2+) from https://github.com/lichess-org/chessground
- chess.js (BSD-2) and onnxruntime-web (MIT)
