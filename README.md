# CORTEX-RAN

Project overview of **CORTEX-RAN** (Cognitive Orchestration, Reasoning & Telemetry-driven
EXecution for AI-native RAN), ICS Lab, Yonsei University.

A static page: `index.html` renders the platform description, team and papers from
`platform.json` and the project cards from `projects.json`. It has a light theme (default) and a
dark theme, switched at the top right; `?theme=dark` in the URL previews the dark theme.

Published with GitHub Pages (Settings → Pages → Deploy from a branch → `main` / `/ (root)`).
To preview locally: `python3 -m http.server 8000` in this folder, then open port 8000 in a browser.

This site is generated from the lab copy of CORTEX-RAN (`showcase/build.py`); edit the content
there and rebuild rather than editing these files by hand.

Fonts: Inter and Space Grotesk, under the SIL Open Font License 1.1 (`assets/fonts/OFL-*.txt`).
