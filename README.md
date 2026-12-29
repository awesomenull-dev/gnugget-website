# GoldenNugget Website

Landing site for [GoldenNugget](https://github.com/GoldensHQ/GoldenNugget) — a jailbreak-free iOS 26.2–27.0+ customization tool. Built with **React + Vite**.

The site uses the GoldenNugget desktop app's fixed dark palette, Inter font, glass cards, buttons and accent blue from its QML widgets. The app artwork, screenshots and font are copied from the desktop repo (`src/assets/`).

## Pages

- **/** — centred hero with download buttons and an app screenshot, feature cards, facts and CTA
- **/features** — screenshots, tweak categories, Status Bar options, daemon groups and extra tools
- **/transparency** — principles, safety, workflow and accountability
- **/docs** — full documentation with diagrams: overview, install, features, mobile app, how it works, file formats, recovery, CLI and development (`src/docs/`)

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```

## Deploy

The included GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and deploys `dist/` to GitHub Pages on every push to `main`.
