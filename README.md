# Aniket Anil Kumar — Portfolio

Live: https://heyaniket.com/
Cloudflare Pages project: https://aniketk.pages.dev/
GitHub Pages fallback: https://aniket-r2dev2.github.io/portfolio/

## Architecture

React owns theme, mobile navigation, project filtering, active navigation and accessible scroll motion. The original static HTML remains a complete, readable fallback. GitHub Pages serves the root index and pinned React ESM modules; a blocked CDN does not break the static site. No profile data or contact messages are collected by the frontend.

```sh
npm install
npm run dev
npm test
npm run build
```

The build produces `dist/` with bundled React and copied assets, without CDN dependencies. GitHub Actions validates the source and uploads this build artifact. To publish the bundled artifact instead of the current root branch deployment, switch the repository Pages source to GitHub Actions and configure an artifact deployment workflow; the live URL is unchanged.

## Cloudflare Pages

The portfolio is hosted on Cloudflare Pages at [heyaniket.com](https://heyaniket.com/) through the `aniketk` project, connected to `main` and built with `npm run build` into `dist`. The Pages project hostname remains [aniketk.pages.dev](https://aniketk.pages.dev/) as a fallback. See the [deployment guide](deploy/cloudflare/README.md) for the project settings. GitHub Pages remains active at https://aniket-r2dev2.github.io/portfolio/ as another fallback.

## Optional MERN backend

An Express/MongoDB read-only API exposes the public portfolio profile. It is independent of GitHub Pages and is not hosted by GitHub Pages. The static React frontend does not require the API; it currently uses its local HTML source. No credentials should be committed.

```sh
export MONGODB_URI='mongodb://127.0.0.1:27017'
npm run api:seed
npm run api
curl http://localhost:3001/api/profile
```

Optional settings: MONGODB_DATABASE (default portfolio), PORT (3001), ALLOWED_ORIGINS (comma-separated origins). Host this separately only if you need a dynamic profile API.

## Roadmap

Track future improvements in [issue #2](https://github.com/aniket-r2Dev2/portfolio/issues/2). The printable public résumé summary is based on verified LinkedIn details and deliberately omits private contact information.
