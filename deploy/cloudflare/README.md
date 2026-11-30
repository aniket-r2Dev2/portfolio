# Cloudflare Pages migration

Status: prepared; project name must be confirmed in the authenticated dashboard. Preferred URL: https://aniket.pages.dev/. Keep https://aniket-r2dev2.github.io/portfolio/ active.

## Create the Git-integrated Pages project
Open https://dash.cloudflare.com/ → Workers & Pages → Create application → Pages → Connect to Git. Authorize GitHub for `aniket-r2Dev2/portfolio` only where possible.

| Setting | Value |
| --- | --- |
| Project name | aniket (preferred); verify exact assigned hostname before proceeding |
| Alternatives | aniketk, heyaniket, aniketak |
| Production branch | main |
| Framework preset | None |
| Root directory | repository root (blank) |
| Build command | npm run build |
| Build output directory | dist |
| NODE_VERSION | 22 |

Cloudflare may assign a suffixed hostname if the desired name is taken; checking public DNS or HTTP does not reserve a name. Pages project subdomains cannot be renamed, so confirm the exact hostname before relying on it.

No backend credentials or paid hosting are needed. The public site bundles React locally and copies the printable public résumé and assets.

## Verify and cut over
Verify the assigned Pages URL, homepage, resume, assets, navigation, theme, filters, mobile layout, and HTTPS. Then set PUBLIC_SITE_URL to the actual verified production URL (for example https://aniket.pages.dev/) in the Cloudflare production build environment and redeploy. Verify social metadata and update the repository website link. Keep GitHub Pages as a fallback.

## Optional custom domain later
The short aniket.is-a.dev name is already registered to someone else. The heyaniket.is-a.dev registration draft is retained only as an optional future alternative; do not submit it or create a DNS record for it without a new decision. If needed, first update its CNAME to the actual Pages hostname and follow https://docs.is-a.dev/guides/cloudflare-pages/.

References:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/platform/known-issues/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
