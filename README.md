# Aniket Anil Kumar

Senior Software Engineer at Okta. Secure systems, agentic AI and open-source tools.

**[heyaniket.com](https://heyaniket.com/)**

HTML, CSS and JavaScript. No runtime dependencies.

```sh
npm install
npm run dev
npm test
npm run build
```

Hosted on GitHub Pages. [Roadmap](https://github.com/aniket-r2Dev2/portfolio/issues/2).

The contribution-refresh workflow runs daily and on relevant main changes, verifies public upstream PRs and proposes a tested update when the latest three change. Review and merge its PR only after CI passes. No runtime API calls. The repository must permit Actions to create pull requests; if disabled, the refresh fails safely without changing main.

Project artwork is sourced from pinned original repositories; see [asset provenance](assets/projects/SOURCES.md). The showcase checks enforce local asset loading, dimensions, and source-size budgets.

Copy style: never use em dashes in authored text, metadata, documentation, generated content or commit messages. Prefer full stops, commas or colons. Use links to project websites and repositories instead of application screenshots; keep CI browser captures only for regression testing.

Cross-browser regression checks run on Chromium, Firefox and WebKit. Public deployment verification compares the deployed pages and local assets to main, checks a genuine missing-page response, and reports the separately hosted project domains. Verify public deployment runs after main pushes, daily and when the Pages completion event is available. It can also be run manually. Bounded retries accommodate deployment propagation; a persistent mismatch fails visibly. Lab performance and automated accessibility results do not replace manual assistive-technology or real-user testing.

Lighthouse runs on a separate CI runner from the functional browser and accessibility suites to reduce interference from prior test processes. The existing six audits and score gates remain mandatory: performance at least 90, other categories at least 95. All raw reports are retained, including failures. Lab results are not field measurements.
