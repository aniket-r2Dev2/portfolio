# Cloudflare Pages and GitHub Pages

The primary portfolio is served by GitHub Pages at https://heyaniket.com/. The custom domain is saved in repository Pages settings, the site publishes from `main` at the repository root, and HTTPS enforcement is enabled.

## GitHub Pages DNS configuration

The Cloudflare DNS zone for `heyaniket.com` contains these DNS-only records:

| Type | Name | Content |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | aniket-r2dev2.github.io |

The apex `CNAME` to Cloudflare Pages was removed. Existing iCloud Mail records were preserved. GitHub Pages holds `heyaniket.com` as its custom domain and redirects the `www` variant to the apex.

## Cloudflare Pages backup

The `aniketk` Cloudflare Pages project remains connected to `aniket-r2Dev2/portfolio` on `main`, with `npm run build` and `dist` output. It is available at https://aniketk.pages.dev/ and does not own the custom domain.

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

No backend credentials or paid hosting are needed. The public site bundles React locally and copies the printable public résumé and assets.

## References

- [GitHub Pages custom-domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)
- [GitHub Pages DNS and apex records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)
- [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)
