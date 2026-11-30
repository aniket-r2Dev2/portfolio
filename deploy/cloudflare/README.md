# Cloudflare Pages migration

Status: prepared, not yet activated. Keep the existing GitHub Pages site live: https://aniket-r2dev2.github.io/portfolio/.

## 1. Create a Git-integrated Pages project
Open https://dash.cloudflare.com/ and navigate to Workers & Pages > Create application > Pages > Connect to Git.
Authorize only `aniket-r2Dev2/portfolio` where possible.

| Setting | Value |
| --- | --- |
| Project name | heyaniket (confirm availability) |
| Production branch | main |
| Framework preset | None |
| Root directory | repository root (blank) |
| Build command | npm run build |
| Build output directory | dist |
| NODE_VERSION | 22 |

The build bundles React locally, copies the printable public resume and assets, and adds Pages response headers and a custom 404. No MongoDB URI, backend, or API token is needed for the public site. Do not add secrets to the repository.

Verify the assigned *.pages.dev URL, the home page, resume, assets, navigation, theme, filters and mobile layout before domain registration. If Cloudflare assigns a different hostname, update the CNAME draft to the actual hostname first.

## 2. Register heyaniket.is-a.dev
Follow https://docs.is-a.dev/guides/cloudflare-pages/ and https://docs.is-a.dev/quickstart/.
Fork https://github.com/is-a-dev/register, then copy `heyaniket.registration.json` to `domains/heyaniket.json` in the fork and submit a PR with the upstream template intact. Include the working Pages preview URL and a real website screenshot. Confirm availability again immediately before submission.

The checked-in JSON is only a draft, not a registration. Do not submit until the Pages target works. The registrar must approve the request.

## 3. Activate and verify the custom hostname
Follow the registrar's Cloudflare Pages guide: due to Public Suffix List handling, use the Cloudflare Pages Add Domain API or the registrar's setup utility at https://cf-pages.is-a.dev/ if the dashboard cannot add the domain. Prefer the official Cloudflare API with a narrowly scoped token and never paste the token into chat or commit it. Revoke temporary credentials when finished.

After approval, verify DNS, HTTPS, HTTP status, and all assets on https://heyaniket.is-a.dev/. Only then set `PUBLIC_SITE_URL=https://heyaniket.is-a.dev/` in the Cloudflare production build environment to update Open Graph metadata. Redeploy and verify. Do not redirect or disable GitHub Pages until the new host is confirmed healthy.

References:
- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/configuration/custom-domains/
- https://docs.is-a.dev/guides/cloudflare-pages/
