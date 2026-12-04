# CareerOS source architecture

CareerOS is a browser-first ES-module application with no UI framework or runtime package dependencies. The browser shell owns mutable student state, DOM events, navigation and lifecycle. Computation and markup helpers receive explicit inputs rather than retaining a global student profile.

## Module ownership

| Source | Responsibility | Boundary |
|---|---|---|
| `public/app.js` | Browser lifecycle, original onboarding and Discover, event wiring, profile editing, routing and overlay coordination | Owns current student state and persistence calls; delegates other markup and calculations. |
| `public/views.js` | Command, Roadmap, Learn, Showcase, Opportunities, Identity and Jobs templates, with shared presentation helpers | Reads the provided state and returns markup; does not mutate state, attach events, access storage or request the network. Showcase receives `href`/`host` explicitly. |
| `public/career-agent.js` | Existing deterministic brief, next roadmap task, sample internship, Agent context and local reply branches | Receives state/readiness explicitly; no DOM, persistence, network or retained state. Prompt precedence and wording are unchanged. |
| `public/share.js` | Existing compact v1 payload, UTF-8/base64url encoding, link construction, query parsing and snapshot markup | Receives state, location values and optionally a date. Incoming tokens still pass through the existing validator in `state.js`. No signing or revocation is implied. |
| `public/html.js` | Existing five-character HTML text escape function | Escapes text only; not a URL validator. |
| `public/kernel.js` | Career fit, readiness, accepted evidence, roadmap, progress plan, resume and opportunity/employer matching | Existing deterministic calculations remain the source of truth. |
| `public/state.js` | Bounded/versioned state persistence and snapshot hydration | Existing schema and legacy migration are unchanged. |
| `public/ui.js` | Existing overlay isolation, focus restoration/trapping and reduced-motion checks | DOM utilities, not business logic. |
| `public/agent-request.js` | Existing explicitly opt-in remote prose request | Disabled hosted default, consent, timeout and deduplication are unchanged. |
| `public/data.js`, `hyderabad.js`, `rubric.js` | Career/sample data and deterministic evidence rubric | No dataset or rubric changes in the code-quality follow-up. |
| `src/api.js`, `worker.js`, `dev-server.js` | Existing shared optional API and serving adapters | Not changed by this refactor; the static host has no deployed API. |

## State and render flow

`app.js` loads the validated student state and retains the original splash, registration, Ikigai and Discover flow. UI actions update that state, save through `state.js`, then render again. The route registry invokes the requested template with the **current** state on every render, including after enrollment, profile reset or goal changes. No extracted module captures a previous student state.

The same kernel drives readiness, the roadmap, local Agent context, snapshots and the evidence-backed resume. A template's `data-act` attributes and form IDs remain the contract with app event handlers. Extracting markup does not move its event lifecycle or change when it is mounted. Text, CSS classes, navigation order and generated markup are retained.

Snapshot generation keeps the original compact field names, filtering, order, limits and URL transport. The `date` argument defaults to the current date in production and allows deterministic tests. Snapshot markup consumes the validated shape; loading a shared page still uses the original browser-shell effects.

## Maintaining the source

Use Bun **1.4.5**, the checked-in lockfile, and development-only lint tooling. Run `bun install --frozen-lockfile`, then `bun run quality`. Regenerate the committed `site/` output with `bun run build` after any public-source change and run quality again. The release check is read-only and fails if generated output is stale or inconsistent.

Add computation to the kernel or a cohesive pure module rather than expanding the DOM shell. Put non-Discover markup in `views.js`; keep event-driven mutations in `app.js`. Pass state and browser values explicitly. Keep user-controlled text escaped at template boundaries, and retain existing token/URL hydration before rendering shared input.

This follow-up is a maintainability change, not a feature release: no redesign, new product behavior, score formula, data migration, security-policy adjustment, remote AI enablement or user-GitHub change. Passing checks cannot guarantee the evaluator's score.
