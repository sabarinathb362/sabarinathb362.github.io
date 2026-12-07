# Sabarinath B — portfolio

Live at [sabarinathb362.github.io](https://sabarinathb362.github.io).

The hero is a small floating piece of Kuttanad built in three.js: a laterite base, a backwater, a bund of coconut palms, a kettuvallam and a cheena vala. Drag it and throw it; it keeps spinning on its own momentum, the palm crowns lag behind their trunks on springs, the houseboat rolls with the turn and the water gets choppier the faster it goes. Scrolling also nudges the spin.

## Stack

- **Next.js** (static export) for the page
- **three.js** for the island
- **Lenis** for smooth scrolling, driven from GSAP's ticker
- **GSAP + ScrollTrigger** for the hero camera pull-back and section entrances
- **anime.js** for the counting figures
- **Motion** for the hide-on-scroll navigation

## Run locally

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `out/`. Pushing to `main` deploys it through GitHub Actions (`.github/workflows/deploy.yml`); in the repo's Settings → Pages, set Source to **GitHub Actions**.
