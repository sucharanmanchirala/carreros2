# CareerOS

An evidence-first career operating system built with plain HTML, CSS and ES-module JavaScript. The original onboarding and Discover experience is retained; all modules derive career guidance from the same student state and deterministic kernel.

## Development

Use **Bun 1.4.5** and **Node.js 22.13+** (the pinned ESLint also supports Node 20.19+ and 24+). Runtime dependencies remain empty; installed packages are development-only.

```bash
bun install --frozen-lockfile
bun run quality
bun run dev
```

The local app is served at `http://127.0.0.1:8788`. No private key is required. `worker.js` is the optional Cloudflare Worker entry; it is not the backend of the static website.

## Quality and static output

```bash
bun run lint          # ESLint correctness and consistency checks
bun run check         # syntax, entry assets, routes and credential-pattern checks
bun test              # pure-function, API, Worker and DOM-simulation regressions
bun run build         # regenerate committed site/ from public/
bun run check:release # read-only verification of the generated output
bun run quality       # all checks, tests and release verification
```

After changing `public/`, run the build before the final quality command. A stale `site/` directory is an error, not an acceptable release. Generated files are excluded from lint; their consistency with maintained source is checked separately. The complete source ZIP includes valid generated output and runs without Git history.

## Reading the project

[ARCHITECTURE.md](ARCHITECTURE.md) explains module ownership, explicit state boundaries and rendering/event contracts. [DEMO.md](DEMO.md) explains the student journey, local demo and honest product limitations. [CODE_QUALITY_REPORT.md](CODE_QUALITY_REPORT.md) records the code-quality-only follow-up; [CAREEROS_FINAL_REVIEW_2026-12-04.md](CAREEROS_FINAL_REVIEW_2026-12-04.md) records the final six-factor source review. [CAREEROS_REAUDIT_2026-12-03.md](CAREEROS_REAUDIT_2026-12-03.md) is the preceding historical review.

The static app stores data in the visitor's browser. The hosted Agent is local deterministic guidance by default. Opportunities are sample records, and evidence scores are heuristic rubric results, not third-party attestations. See the judge pack for details.

The quality checks do not constitute full browser, screen-reader or WCAG certification, nor do they guarantee a hackathon score.
