# Arise

Landing page for **Arise v1.4.0** — a fast, open-source Windows Desktop AI assistant.

## Highlights
- Scroll-pinned starfield hero with interactive **Arise** orb (`assets/page/orb.js` + `assets/page/gl2d.js`)
- Live 3D Reticle lasso engine (`assets/page/companion/knot-engine.js`)
- Playable 3-step fading lesson (`assets/page/lesson.js`)
- Interactive feature ledger, pricing/deployment cards, step-by-step setup guide, searchable FAQ, and embedded AI setup prompts
- Privacy-clean: zero third-party analytics beacons, no external feedback database (feedback routes directly to GitHub Issues)

## Local preview
Open `index.html` directly or serve locally:

```bash
python -m http.server 8080
```

## License
Code licensed under the [Apache License 2.0](LICENSE). Visual layout and interactive orb/lesson architecture adapted from Apache-2.0 open-source work (`potlakai/nus-companion`), cleanly rebranded for **Arise** with no third-party trademarks ("Nūs" / "Knot"), analytics, or backend endpoints retained.
