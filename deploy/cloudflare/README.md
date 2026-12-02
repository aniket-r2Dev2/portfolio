# Production hosting

The sole official site is https://heyaniket.com/, published by GitHub Pages from the `main` branch root with HTTPS. The repository `CNAME` identifies the custom domain.

Cloudflare manages DNS only for the portfolio. Keep the apex A records pointing to GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and the `www` CNAME pointing to `aniket-r2dev2.github.io`, DNS-only. Preserve mail records and other applications' subdomains. No alternate portfolio hosting is planned. Retire the separate Pages project `aniketk` only after confirming the primary site works; this requires Cloudflare dashboard access.
