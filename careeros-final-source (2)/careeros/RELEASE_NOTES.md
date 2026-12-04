# CareerOS 1.1 — hackathon hardening

**Date:** 3 December 2026. Final implementation based on the user's validated original and previously approved module changes, local baseline `98b1ec0`.

## Verified before publication

`bun run quality` passed **102 tests, 0 failures, 2,091 assertions across 11 files**, together with JavaScript syntax, HTML entry assets, route-manifest and public credential-pattern checks. `bun audit` reported no known vulnerabilities among the nine installed packages at check time; this is a dependency advisory check, not a guarantee of security.

The original splash, registration and black Ikigai introduction, Discover view/steps, and event flow were compared directly against the untouched baseline and are unchanged. The eight navigation links remain in their original order and the black/lime design remains. DOM simulation exercised enrollment, four-circle answers, path registration, progress-plan building, goal application, all eight module renders, evidence submission, persistence, resume updates, Agent replies and keyboard focus behavior. No real browser, screen reader, mobile-device or visual-layout certification is claimed.

## Changes

State storage is schema-versioned and allowlisted, migrates valid legacy data, bounds input sizes and safely recovers from malformed nested values. Shared portfolio tokens are validated and sanitized before rendering. Storage failures produce a notice instead of silently implying persistence.

The optional Worker/local-server API uses one dispatcher with actual streamed 64 KiB enforcement, object JSON roots, same-origin scheme/host checks and deliberate method/content-type/error responses. Known security headers are applied to API and Worker/local-server static responses. The hosted static release instead uses the platform's response headers and an HTML CSP/referrer policy; backend middleware is not active on a static host. CSP permits platform-injected HTTPS/inline scripts, so it is a compatibility policy rather than a strict nonce-based policy.

Command renders its local brief immediately without making a remote call. Evidence is indexed within calculations, without a persistent cache that could become stale. Matches no longer count a fully met skill twice. Flagged evidence below 60 is retained only as a flagged item; it cannot increase skill, evidence, identity or momentum readiness. Accepted thresholds 60/65/82 have inclusive boundary tests.

Closed Agent/profile overlays are inert. Open overlays isolate the background, trap Tab navigation, support Escape and restore focus. In-view updates retain the active control; changing claims no longer erases a draft evidence form. Agent controls have names, its log announces replies, and JavaScript number/scroll animation honors reduced-motion. Navigation/status low-contrast grays were replaced with the existing readable dim token; palette text tokens meet the tested 4.5:1 ratio on app panel backgrounds. Small text remains an intentional design trade-off.

Sample opportunities are called samples, not live matches. Public pages prominently disclose self-authored rubric-scored snapshots, not independent certification. Existing snapshot links cannot be revoked; this is explained in the UI. The optional model prompt covers all career streams. `DEMO.md` describes what judges can verify and the remaining MVP boundaries.

## Hosted architecture and remaining boundaries

The permanent release serves committed `site/` static files, built from `public/` by a dependency-free Node script. All release assets use a content-addressed directory. The profile stays in the visitor's browser; hosting does not create account sync or migrate localhost storage.

**Agent mode: local deterministic.** No server, database, shared paid-model budget or API key is enabled in the managed project. Optional external prose requires an explicit owner/server configuration, shared atomic budget reservation and visitor consent; a key alone cannot enable it. The local fallback connects current readiness, gaps, roadmap and sample opportunities but is not an LLM.

Rubric results are heuristic self-reported evidence scores, not authentication of linked work. Opportunities and company hiring counts are static snapshots. The Roadmap view remains an eight-week scaffold; Discover's separate hours-based progress estimate can run longer. No production-grade authentication, verified issuer signatures, cloud profile persistence, live jobs feed, WCAG conformance or guaranteed hackathon marks is claimed.

The user's GitHub repository was not pushed to or modified. The final site is saved in a separate Manus-managed repository. Publication access/visibility is controlled by the owner in the publication card.
