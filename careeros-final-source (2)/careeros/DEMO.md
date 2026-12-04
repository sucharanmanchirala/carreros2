# CareerOS — final hackathon judge pack

CareerOS connects career discovery, planning, learning, evidence, showcase, professional identity, opportunities and applications through one student state. Claims are capped by rubric-supported evidence. It is more than a job portal or a chatbot; the career kernel connects each module.

## What is preserved

The original shloka splash, registration, black four-circle Ikigai introduction, Discover steps and navigation order are retained. The pure-black instrument-panel design and `--accent:#d8ff3e` remain. Improvements are inside the existing experience, not a redesign.

## Run locally

Use **Bun 1.4.5** (the pinned package manager). No private key is needed.

```bash
bun install --frozen-lockfile
bun run quality
bun dev-server.js
# Open http://127.0.0.1:8788/
```

`?reset=1` clears this browser's saved profile and replays the original first-run experience. The demo-student button is on registration. `CAREEROS_HOST` and `PORT` can override the local listener; defaults remain `127.0.0.1:8788`.

To regenerate the static deployment after changing `public/`:

```bash
node scripts/build-static.js
```

The committed `site/` directory is the deployment output. Its asset directory is content-addressed so a new release does not reuse stale cached JavaScript. It needs no dependency installation on the static host. `worker.js` remains the optional Cloudflare Worker entry for API plus assets; `dev-server.js` exercises the same API dispatcher locally.

## The eight connected building blocks

| Building block | What judges can verify |
|---|---|
| Discover | Original four Ikigai circles, typed answers and inferred signals; career options ranked from the answers. |
| Roadmap | Five progress questions produce an hours/week and timeline estimate. The Roadmap module is an eight-week gap scaffold; its displayed tasks and load estimate update from current evidence. The estimate does not guarantee completing every gap in eight weeks. |
| Learn & Upskill | A named resource and practice deliverable for the current gap; deterministic rubric with explanations and improvement suggestions. Below 60 is flagged, not proof. |
| Build & Showcase | Accepted evidence produces selected work and a portable snapshot link. |
| Opportunities | Static sample records matched against year and evidence, with explicit source/date limitations. |
| Professional Identity | Resume generated from accepted evidence; claims above supported levels are withheld. |
| Internships & Jobs | Cross-role estimates, sample internships and attributed Hyderabad employer directory; not employer selection decisions. |
| Career Agent | Local, context-aware guidance connects the next roadmap task, evidence, gaps, readiness and sample opportunities. Remote LLM prose is optional and disabled in the static release. |

## A short demo

Start with the original splash and registration. Use the demo student or enroll a new student; finish the four-circle Discover flow and register a path. Compare a low-hours and higher-hours plan estimate.

Open Learn. Submit a weak title without a link or explanation: it receives a low rubric score. If saved anyway it remains flagged and cannot increase any readiness component. Add an inspectable link and an explanation of the problem, method, result and measured outcome, select the used skills, grade it and commit it. Exact scores depend on the input; they are deterministic, not a model's opinion. The skill claim still caps the earned level.

Visit Command, Roadmap, Showcase, Identity and Jobs. They read the same ledger. Open the Agent and ask what to do this week: it names the existing roadmap step rather than inventing a disconnected plan. Showcase Preview opens a self-authored, read-only evidence snapshot; point out the prominent non-attestation notice.

## Six-factor release improvements

| Factor | Implemented improvement |
|---|---|
| Code quality | Explicit state schema, bounded legacy migration, isolated state/focus/network helpers, shared API dispatcher and repeatable check scripts. |
| Security/privacy | Actual 64 KiB streaming body limit, object-root validation, strict same-origin checks, deliberate status codes, safe text rendering, bounded snapshot parsing and disabled-by-default external AI. |
| Efficiency | Immediate local Command brief, no hidden network calls, bounded/deduplicated opt-in remote requests, disposable evidence indexes and cache-safe release assets. |
| Testing | Original tests retained and extended with boundary, Worker, hydration, connected DOM-flow, overlay/focus, reduced-motion and contrast-token assertions. |
| Accessibility | Inert closed overlays, isolated modal backgrounds, focus restoration, labels, `aria-current`/`aria-pressed`, live Agent log, JavaScript reduced-motion support and readable navigation/status colors. |
| Alignment/trust | Sample/live distinction, rubric-scored snapshot distinction, multi-discipline Agent scope and no double-counted opportunity match. |

## Honest boundaries

A deterministic text rubric is a heuristic, not a certificate. It does not fetch or authenticate linked projects. The public snapshot can be edited by its author; it is unsigned, and anyone with a copied link can read its embedded profile/evidence details. Marking a snapshot private in one browser cannot revoke an already copied link. Never put secrets or sensitive personal data into it.

The static website stores the profile in the visitor's browser only. There is no account, database sync, application submission or live opportunity feed. A new hosted origin has separate browser storage from localhost. Directory/company counts and sample deadlines must be verified against official listings. Small instrument-panel typography remains a readability trade-off; the tests are not a full WCAG or assistive-technology certification.

The default hosted Agent uses local rules, not an LLM. No owner key is embedded, and no question/profile is sent to an external model. To enable optional OpenAI prose on a separately deployed backend, the owner must explicitly enable the client meta flag and server `CAREEROS_REMOTE_AGENT=true`, supply a server-held key, implement the shared atomic `AGENT_BUDGET` binding documented in `.env.example`, and get the visitor's per-session checkbox consent. A key alone is insufficient. The plain local server has no budget binding and stays local-only. Isolate-local API throttles are only best-effort abuse controls, not distributed metering.

A successful test suite establishes the tested behavior, not guaranteed hackathon marks, zero vulnerabilities, uptime, or complete production readiness.
