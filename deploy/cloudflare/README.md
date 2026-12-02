# Cloudflare Pages

Status: live at https://heyaniket.com/ through the `aniketk` Pages project. The project is connected to `main`, with `npm run build` and `dist` output. Keep https://aniketk.pages.dev/ and https://aniket-r2dev2.github.io/portfolio/ available as fallbacks.

## Project configuration

| Setting | Value |
| --- | --- |
| Repository | aniket-r2Dev2/portfolio |
| Project name | aniketk |
| Production branch | main |
| Framework preset | None |
| Root directory | repository root (blank) |
| Build command | npm run build |
| Build output directory | dist |
| NODE_VERSION | 22 |
| PUBLIC_SITE_URL | https://heyaniket.com/ |

No backend credentials or paid hosting are needed. The public site bundles React locally and copies the printable public résumé and assets. Cloudflare Pages manages DNS routing and HTTPS for the custom domain.

## Verification

The production site responds over HTTPS. The homepage and résumé load, the bundled React module is referenced, the theme toggle and project filter respond, and Open Graph metadata points to the production hostname. The GitHub Pages fallback remains published.

References:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/platform/known-issues/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
