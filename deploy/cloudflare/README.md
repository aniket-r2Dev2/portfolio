# Cloudflare Pages

Status: live at https://aniketk.pages.dev/. The preferred https://aniket.pages.dev/ hostname was unavailable; Cloudflare assigned the available https://aniketk.pages.dev/ hostname. Keep https://aniket-r2dev2.github.io/portfolio/ active as a fallback.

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
| PUBLIC_SITE_URL | https://aniketk.pages.dev/ |

No backend credentials or paid hosting are needed. The public site bundles React locally and copies the printable public résumé and assets.

## Verification

The production site responds over HTTPS. The homepage and résumé load, the bundled React module is referenced, the theme toggle and project filter respond, and Open Graph metadata points to the assigned Pages URL. The repository's Website link points to the verified Pages deployment. GitHub Pages remains published as a fallback.

## Optional custom domain later

The short aniket.is-a.dev name is already registered to someone else. The heyaniket.is-a.dev registration draft is retained only as an optional future alternative; do not submit it or create a DNS record for it without a new decision. If needed, first update its CNAME to the actual Pages hostname and follow https://docs.is-a.dev/guides/cloudflare-pages/.

References:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/platform/known-issues/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
