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

The contribution-refresh workflow runs daily and on relevant main changes, verifies public upstream PRs and proposes a tested update when the latest three change. Validation uses a read-only job; a separate write-scoped job applies only the tested patch to the exact validated base and opens a review PR. Review and merge its PR only after CI passes. The proposal job dispatches both CI and read-only upstream verification on the proposed branch; bot-created pull_request runs may still require owner action. A non-main manual contribution verification is read-only and cannot produce another PR. No runtime API calls. The repository must permit Actions to create pull requests. If proposal creation fails, the revision-bound `contribution-proposal` artifact remains available for manual review. Never approve or merge automatically. Download the artifact, verify `base-sha.txt` matches the checked-out main revision, create a new branch and run `git apply --check changes.patch` before applying it and opening a normal PR.

Project artwork is sourced from pinned original repositories; see [asset provenance](assets/projects/SOURCES.md). The showcase checks enforce local asset loading, dimensions, and source-size budgets.

Copy style: never use em dashes in authored text, metadata, documentation, generated content or commit messages. Prefer full stops, commas or colons. Use links to project websites and repositories instead of application screenshots; keep CI browser captures only for regression testing.

Cross-browser regression checks run on Chromium, Firefox and WebKit. Public deployment verification compares the deployed pages and local assets to main, checks a genuine missing-page response, and reports the separately hosted project domains. Verify public deployment runs after main pushes, daily and when the Pages completion event is available. It can also be run manually. Bounded retries accommodate deployment propagation; a persistent mismatch fails visibly. Lab performance and automated accessibility results do not replace manual assistive-technology or real-user testing.

Lighthouse runs on a separate CI runner from the functional browser and accessibility suites to reduce interference from prior test processes. The existing six audits and score gates remain mandatory: performance at least 90, other categories at least 95. All raw reports are retained, including failures. Lab results are not field measurements.

Social previews use a local 1200 × 630 PNG exported from the original [SVG](assets/og.svg) with Inkscape. Refresh the PNG when the artwork changes; metadata, size, crawler directives, MIME type and published image bytes are regression-tested. Actual third-party cached previews are not covered by those checks.
