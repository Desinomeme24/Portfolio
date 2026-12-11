# DesiBuilds Portfolio

A responsive static portfolio built with HTML, CSS, and JavaScript. It has no
build step. The page includes an animated intro, a mouse-following glow trail,
a live Philippines timezone clock, IBM Plex typography, and an interactive
full-screen photo background that forms a particle globe when held. The hero
and projects sections have typewriter sequences that replay when scrolled into
view. The profile photo also has a double-tap and button-based like interaction.
Like state is saved in each visitor's browser; shared like totals would require
a backend.

## Preview

Serve the project over HTTP (for example, `python -m http.server`) and open it
in a browser. The particle effect uses Motion and Three.js from jsDelivr, while
Google Fonts and Devicon tech-stack logos also load from CDNs. The effect needs
an internet connection and a browser with WebGPU/WebGL support; the bundled
background image remains visible if the effect cannot initialize. The NexGen
project preview and portraits are bundled in `assets/`.

## Publish with GitHub Pages

This repository is the portfolio project. Push its `main` branch, then open
**Settings → Pages** on GitHub. Under **Build and deployment**, choose **Deploy
from a branch**, select `main` and `/(root)`, and save. GitHub Pages will show
the published URL in the Pages settings.

Review the email address and profile details in `index.html` before publishing,
since anything in this static site is public.
