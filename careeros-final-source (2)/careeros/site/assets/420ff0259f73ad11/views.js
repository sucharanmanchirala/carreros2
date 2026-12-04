// Non-Discover view templates. Read state, return markup; the app owns events and mutations.
import * as K from "./kernel.js";
import { ROLES, SKILLS, TYPES, OPPORTUNITIES } from "./data.js";
import { esc } from "./html.js";
import { localBrief } from "./career-agent.js";
import { shareUrl, shortShare } from "./share.js";

function levelDots(state, skill, max = 3) {
  const claimed = state.claims[skill] || 0, ver = K.verifiedLevel(state, skill);
  return `<div class="levels" title="claimed ${claimed}, verified ${ver}">${Array.from({ length: max }, (_, i) => {
    const n = i + 1;
    if (n <= ver) return "<i class=\"on\"></i>";
    if (n <= claimed) return "<i class=\"claim\"></i>";
    return "<i></i>";
  }).join("")}</div>`;
}

function ring(pct) {
  const r = 46, c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<div class="ring-wrap">
    <svg width="118" height="118" viewBox="0 0 118 118">
      <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2ba98c"/><stop offset="55%" stop-color="#5ee7c4"/><stop offset="100%" stop-color="#e9c46a"/>
      </linearGradient></defs>
      <circle class="ring-bg" cx="59" cy="59" r="${r}"/>
      <circle class="ring-fg" cx="59" cy="59" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" data-off="${off.toFixed(1)}"/>
    </svg>
    <div class="ring-center"><b data-count="${pct}">0</b><span>readiness</span></div>
  </div>`;
}

function ledgerRow(e) {
  const pass = (e.score || 0) >= 60;
  return `<div class="ledger-item">
    <div class="ledger-ico ${pass ? "pass" : "fail"}"><svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-${pass ? "check" : "bolt"}"/></svg></div>
    <div><div class="ledger-title">${esc(e.title)}</div><div class="ledger-meta"><span class="tag mono">${esc((TYPES[e.type] || TYPES.project).label)}</span><span>${esc((e.skills || []).map(s => SKILLS[s] ? SKILLS[s].name : s).join(" · "))}</span><span>${K.fmtDate(e.at)}</span></div></div>
    <span class="score-badge" style="color:${pass ? "var(--accent)" : "var(--bad)"}">${e.score}</span>
  </div>`;
}

export function viewCommand(state) {
  const r = K.readiness(state);
  const role = ROLES[r.roleId];
  const first = (state.student.name || "there").split(" ")[0];
  const diag = K.ikigaiDiagnosis(state);
  const ledger = [...state.ledger].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 3);
  const opps = OPPORTUNITIES.map(o => K.matchOpportunity(state, o)).filter(o => o.status === "eligible" || o.status === "close").slice(0, 2);
  const claimsOpen = r.gaps.filter(g => g.claimed && g.verified === 0).length;
  return `<div class="stack">
    <div class="hero">
      <div class="hero-main">
        <p class="card-kicker">${esc(diag.label)} · ${esc(role.name)}</p>
        <h2>${esc(first)}, you are <em>${r.score}%</em> ready${claimsOpen ? ` — and ${claimsOpen} of your claims cannot be proven` : state.ledger.length ? " — keep the proof current" : " — and nothing is on file yet"}.</h2>
        <p class="lede">${esc(role.blurb)} CareerOS reads ${state.ledger.length} evidence ${state.ledger.length === 1 ? "item" : "items"}, ${r.totalSkills} role skills and your four circles. Scores are explainable estimates, not hiring guarantees.</p>
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
          <button class="btn primary" data-act="go" data-go="verify">Close the top gap<svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-arrow"/></svg></button>
          <button class="btn" data-act="agent" data-q="Why is my readiness ${r.score}%?">Ask why<svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-spark"/></svg></button>
        </div>
      </div>
      <div class="hero-side">
        <div style="display:flex;gap:16px;align-items:center">
          ${ring(r.score)}
          <div style="display:flex;flex-direction:column;gap:11px;flex:1">
            ${Object.entries({ "Skill": r.parts.skill, "Evidence": r.parts.evidence, "Identity": r.parts.identity, "Momentum": r.parts.momentum }).map(([k, v]) => `<div class="metric"><div class="metric-top"><span>${k}</span><b>${v}</b></div><div class="meter" style="height:3px"><i style="width:${v}%"></i></div></div>`).join("")}
          </div>
        </div>
        <div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">
          <div><div class="stat"><b>${r.verifiedSkills}/${r.totalSkills}</b><span>skills proven</span></div></div>
          <div><div class="stat"><b>${state.ledger.length}</b><span>evidence items</span></div></div>
          <div><div class="stat"><b>${opps.length ? opps.length : 0}</b><span>sample matches</span></div></div>
        </div>
      </div>
    </div>

    <div class="split">
      <div class="card">
        <div class="card-head"><div><p class="card-kicker">Gap analysis</p><div class="card-title" style="margin-top:4px">What still stands between you and a ${esc(role.name)} offer</div></div><span class="tag mono">${r.gaps.length} open</span></div>
        ${r.gaps.slice(0, 5).map(g => `<div class="gap-row">
          <span class="gap-dot ${g.verified === 0 ? "" : g.deficit > 8 ? "mid" : "low"}"></span>
          <div><div class="gap-name">${esc(g.name)} <span class="tiny dim">· weight ${g.weight}</span></div><div class="gap-why">${esc(g.reason)}</div></div>
          ${levelDots(state, g.skill)}
        </div>`).join("") || "<p class=\"empty-note\">Every role skill is proven. Time to apply.</p>"}
        <div class="banner" style="margin-top:14px"><svg class="ic" aria-hidden="true" style="color:var(--warn)"><use href="#i-alert"/></svg><div class="grow"><b>Verified beats claimed</b><p>Amber bars are claims with no evidence behind them. Recruiters check.</p></div></div>
      </div>
      <div class="stack">
        <div class="card">
          <div class="card-head"><div><p class="card-kicker">Next best action</p><div class="card-title" style="margin-top:4px">Computed, not suggested</div></div></div>
          <div class="stack" style="gap:8px">
            ${r.next.slice(0, 3).map(a => `<button class="action" data-act="go" data-go="${a.to}">
              <div><b>${esc(a.title)}</b><span>${esc(a.detail)}</span></div>
              <div style="text-align:right"><div class="impact">${a.impact ? "+" + a.impact + "%" : a.eta}</div><div class="tiny dim">${a.impact ? a.eta : "start"}</div></div>
            </button>`).join("")}
          </div>
        </div>
        <div class="card">
          <div class="card-head"><div><p class="card-kicker">Agent brief</p><div class="card-title" style="margin-top:4px">This week</div></div><span class="tag ok mono">local</span></div>
          <p class="small muted" id="brief">${esc(localBrief(r))}</p>
          <button class="btn ghost sm" style="margin-top:8px;padding-left:0" data-act="agent" data-q="What should I do this week?">Open full brief<svg class="ic" aria-hidden="true" style="width:13px;height:13px"><use href="#i-arrow"/></svg></button>
        </div>
      </div>
    </div>

    <div class="grid g3">
      <div class="card">
        <div class="card-head"><div class="card-kicker">Evidence ledger</div><button class="btn ghost sm" data-act="go" data-go="verify">Add</button></div>
        ${ledger.map(e => ledgerRow(e)).join("") || "<p class=\"empty-note\">No evidence yet. A score with no proof is a wish.</p>"}
      </div>
      <div class="card">
        <div class="card-head"><div class="card-kicker">Career state</div></div>
        <div class="stack" style="gap:11px">
          ${[["Goal", state.goal ? ROLES[state.goal].name : "unset"], ["Ikigai", K.ikigaiDiagnosis(state).label], ["Evidence quality", r.parts.evidence + "%"], ["Claims withheld", String(Object.keys(state.claims).filter(k => (state.claims[k] || 0) > K.verifiedLevel(state, k)).length)]].map(([k, v]) => `<div style="display:flex;justify-content:space-between;font-size:12px"><span class="muted">${k}</span><span class="mono" style="font-size:11px">${esc(v)}</span></div>`).join("")}
        </div>
        <div class="divider"></div>
        <p class="tiny dim">Readiness = 55% verified skill + 20% evidence coverage + 15% identity + 10% momentum.</p>
      </div>
      <div class="card">
        <div class="card-head"><div class="card-kicker">Sample matches</div><button class="btn ghost sm" data-act="go" data-go="opportunities">All</button></div>
        ${opps.map(o => `<div style="padding:8px 0;border-bottom:1px dashed rgba(255,255,255,.06)">
          <div style="display:flex;justify-content:space-between;gap:8px"><span style="font-size:12px">${esc(o.title)}</span><span class="mono tiny ok">${o.match}%</span></div>
          <div class="tiny dim">${esc(o.org)} · sample deadline ${esc(o.deadline)}</div>
        </div>`).join("") || "<p class=\"empty-note\">Nothing matched yet.</p>"}
        <p class="tiny dim" style="margin-top:10px">Static sample records. Check official dates and eligibility before applying.</p>
      </div>
    </div>
  </div>`;
}

export function viewRoadmap(state) {
  const phases = K.roadmap(state);
  const r = K.readiness(state);
  const totalH = phases.flatMap(p => p.tasks).reduce((a, t) => a + (SKILLS[t.skill]?.hrs || 0), 0);
  return `<div class="split">
    <div class="card">
      <div class="card-head"><div><p class="card-kicker">Generated from ${r.gaps.length} gaps</p><div class="card-title" style="margin-top:4px">8 weeks to verifiable readiness</div></div><span class="tag ok mono">re-plans on new evidence</span></div>
      ${phases.map((p, i) => `<div class="phase ${i > 0 ? "pending" : ""}">
        <div class="phase-rail"><span class="phase-node"></span><span class="phase-line"></span><span class="phase-weeks">${p.weeks.replace("Weeks ", "W").replace("–", "–")}</span></div>
        <div class="phase-body">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><h3>${esc(p.title)}</h3><span class="mono tiny dim">${p.progress}%</span></div>
          <p class="phase-intent">${esc(p.intent)}</p>
          <div class="meter" style="margin-top:10px;height:3px"><i style="width:${p.progress}%"></i></div>
          ${p.tasks.map(t => `<div class="task ${t.done ? "done" : ""}">
            <span class="tick"><svg class="ic" aria-hidden="true" style="width:9px;height:9px;stroke-width:3"><use href="#i-check"/></svg></span>
            <span><span class="tname">${esc(t.name)}</span><span class="treason">${esc(t.reason)}</span></span>
          </div>`).join("")}
        </div>
      </div>`).join("")}
    </div>
    <div class="stack">
      <div class="card">
        <p class="card-kicker">Load estimate</p>
        <div style="display:flex;align-items:baseline;gap:6px;margin-top:8px"><span class="num-xl">${totalH}</span><span class="small muted">hours</span></div>
        <p class="tiny dim" style="margin-top:4px">${Math.round(totalH / 8)}h per week for 8 weeks. Under 10h/week is sustainable alongside classes.</p>
        <div class="divider"></div>
        <div class="stack" style="gap:9px">
          ${[["Cheapest wins first", "Gaps are ordered by weight ÷ effort, so early weeks move the score most."], ["One artefact, many skills", "Phase 2 closes 3 gaps with a single project — that is deliberate."], ["Re-plan trigger", "Every verified item reorders this roadmap automatically."]].map(([a, b]) => `<div><div style="font-size:12px;font-weight:550">${a}</div><div class="tiny dim">${b}</div></div>`).join("")}
        </div>
      </div>
      <div class="card">
        <p class="card-kicker">Do not do this</p>
        <div class="stack" style="gap:8px;margin-top:8px">
          ${["Six certificates, zero projects", "Tutorials you cannot explain in an interview", "Claims your GitHub contradicts"].map(t => `<div style="display:flex;gap:8px;font-size:11.5px;color:var(--muted)"><svg class="ic" aria-hidden="true" style="width:13px;height:13px;color:var(--bad);flex:none;margin-top:2px"><use href="#i-close"/></svg><span>${t}</span></div>`).join("")}
        </div>
      </div>
      <button class="btn primary" data-act="go" data-go="verify">Start week 1<svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-arrow"/></svg></button>
    </div>
  </div>`;
}

export function viewVerify(state) {
  const r = K.readiness(state);
  const role = ROLES[r.roleId];
  const last = state.ledger[state.ledger.length - 1];
  const nextGap = r.gaps[0];
  return `<div class="split">
    <div class="stack">
      ${nextGap ? `<div class="card"><div class="card-head"><div><p class="card-kicker">Next learning step</p><div class="card-title" style="margin-top:4px">${esc(nextGap.name)}</div></div><span class="tag warn">CURRENT GAP</span></div><p class="small muted">Start with <b>${esc(SKILLS[nextGap.skill].res)}</b> (~${SKILLS[nextGap.skill].hrs} practice hours). <b>Practice task:</b> use ${esc(SKILLS[nextGap.skill].name)} to solve one small real or mock problem; make one inspectable output and add 2–3 lines on the question, your method and result. Submit it below and select this skill. Learning activity alone does not verify a skill.</p><button class="btn sm" style="margin-top:10px" data-act="go" data-go="roadmap">See this gap in the roadmap</button></div>` : "<div class=\"card\"><p class=\"card-kicker\">Next learning step</p><p class=\"small muted\" style=\"margin-top:8px\">No open skill gaps remain for this target at the current evidence threshold. Strengthen an artefact or choose another direction in Discover.</p></div>"}
      <div class="card">
        <div class="card-head"><div><p class="card-kicker">Claim matrix</p><div class="card-title" style="margin-top:4px">Declare a level, then earn it</div></div><span class="tag mono">${r.verifiedSkills}/${r.totalSkills} proven</span></div>
        ${Object.entries(role.skills).map(([id]) => {
          const claimed = state.claims[id] || 0, ver = K.verifiedLevel(state, id);
          return `<div class="claim-row">
            <div><div class="claim-name">${esc(SKILLS[id].name)} <span class="ver">${ver ? `verified ${ver}` : claimed ? "unproven" : "—"}</span></div>
            <div class="tiny dim" style="margin-top:2px">${esc(SKILLS[id].res)}</div></div>
            <div class="dots">${[1, 2, 3].map(n => `<button data-act="claim" data-skill="${id}" data-level="${n}" class="${n <= claimed ? "on" : ""}" title="claim level ${n}" aria-label="${SKILLS[id].name} level ${n}" aria-pressed="${n <= claimed}"></button>`).join("")}</div>
          </div>`;
        }).join("")}
      </div>
      <div class="card">
        <div class="card-head"><div><p class="card-kicker">Submit evidence</p><div class="card-title" style="margin-top:4px">One link is worth more than three claims</div></div></div>
        <form id="evForm" class="verify-form">
          <div class="field wide"><label for="evTitle">What did you build or complete?</label><input class="input" id="evTitle" name="title" maxlength="120" required placeholder="e.g. Kirana sales dashboard with Plotly" /></div>
          <div class="field"><label for="evType">Type</label><select class="input" id="evType" name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select></div>
          <div class="field"><label for="evUrl">Public link</label><input class="input" id="evUrl" name="url" type="url" maxlength="300" placeholder="https://github.com/…" /></div>
          <div class="field wide" role="group" aria-labelledby="evSkillsLabel"><label id="evSkillsLabel">Skills used</label><div class="chips" id="evSkills">${Object.entries(role.skills).map(([id]) => `<button type="button" class="chip" data-skill="${id}" aria-pressed="false">${esc(SKILLS[id].name)}</button>`).join("")}</div></div>
          <div class="field wide"><label for="evDesc">What is inside it? (the rubric grades this honestly)</label><textarea class="input" id="evDesc" name="desc" maxlength="2000" rows="3" placeholder="What question it answers, what you did yourself, what the output proves."></textarea></div>
          <div class="wide" style="display:flex;gap:8px;align-items:center">
            <button class="btn primary" type="submit">Grade against the rubric<svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-spark"/></svg></button>
            <span class="tiny dim">Below 60 can only be saved as flagged; it does not improve readiness.</span>
          </div>
        </form>
        <div id="gradeOut" role="status" aria-live="polite"></div>
      </div>
    </div>
    <div class="stack">
      <div class="card">
        <div class="card-head"><div class="card-kicker">Ledger</div><span class="tag mono">${state.ledger.length} items</span></div>
        ${[...state.ledger].reverse().map(e => ledgerRow(e)).join("") || "<p class=\"empty-note\">Empty. Start with the top gap.</p>"}
      </div>
      ${last ? `<div class="card"><p class="card-kicker">Last rubric</p><div class="grading" style="margin-top:10px">${(last.rubric || []).map(([k, v]) => `<div class="rubric"><span>${esc(k)}</span><div class="meter" style="height:3px"><i style="width:${v}%"></i></div><b>${v}</b></div>`).join("")}</div><p class="tiny dim" style="margin-top:10px">Deterministic: the same submission always scores the same. No model decides your score.</p></div>` : ""}
    </div>
  </div>`;
}

export function rubricBlock(result) {
  return `<div class="grading" style="margin-top:12px">${result.rubric.map(x => `<div class="rubric-row">
      <div class="rubric"><span>${esc(x.label)}</span><div class="meter" style="height:3px"><i style="width:${x.score}%"></i></div><b>${x.score}</b></div>
      <p class="rubric-why">${esc(x.why || "")}</p>
    </div>`).join("")}</div>
    <p class="small muted" style="margin-top:12px">${esc(result.feedback)}</p>
    <div class="rubric-fixes">
      <p class="card-kicker">What would raise this score</p>
      ${(result.fixes || []).map(f => `<div class="fix"><span class="mono">+${f.gain}</span><div><b>${esc(f.label)}</b><p>${esc(f.fix)}</p></div></div>`).join("") || "<p class=\"small muted\" style=\"margin-top:8px\">Nothing obvious left to fix. This is a strong submission.</p>"}
    </div>`;
}

export function viewShowcase(state, { href, host }) {
  const r = K.readiness(state);
  const items = state.ledger.filter(e => e.score >= 60 && e.type !== "quiz");
  return `<div class="split">
    <div class="stack">
      <div class="card">
        <div class="card-head"><div><p class="card-kicker">Public portfolio</p><div class="card-title" style="margin-top:4px">${state.seen.published ? "Shareable rubric-scored snapshot" : "Draft — not marked shareable"}</div></div>
          <div style="display:flex;gap:6px"><button class="btn sm" data-act="open-share">Preview</button><button class="btn sm" data-act="copy">Copy link</button><button class="btn sm ${state.seen.published ? "" : "primary"}" data-act="publish">${state.seen.published ? "Unpublish" : "Publish"}</button></div></div>
        <p class="small muted">Every block below is generated from an evidence item that scored 60+. No self-written skill bars, no “passionate about technology”.</p>
        <div class="grid g2" style="margin-top:14px">
          ${[["No invented claims", "If it is not in the ledger, it does not render. A recruiter can click through to the source."], ["Readiness instead of adjectives", `Your page states ${r.score}% readiness for ${esc(ROLES[r.roleId].name)} and lists exactly what is missing.`], ["One portable link", "The URL carries profile and evidence details. Anyone with it can read them; existing links cannot be revoked. Share deliberately."]].map(([a, b]) => `<div style="border:1px solid var(--line);border-radius:11px;padding:11px;background:rgba(255,255,255,.016)"><div style="font-size:12px;font-weight:600">${a}</div><div class="tiny dim" style="margin-top:3px">${b}</div></div>`).join("")}
        </div>
      </div>
      <div class="card">
        <div class="card-head"><div class="card-kicker">Projects on the page</div><span class="tag mono">${items.length}</span></div>
        ${items.map(e => `<div class="ledger-item"><div class="ledger-ico pass"><svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-layers"/></svg></div>
          <div><div class="ledger-title">${esc(e.title)}</div><div class="ledger-meta">${(e.skills || []).map(s => `<span class="tag">${esc(SKILLS[s] ? SKILLS[s].name : s)}</span>`).join("")}</div></div>
          <span class="score-badge" style="color:var(--accent)">${e.score}</span></div>`).join("") || "<p class=\"empty-note\">Nothing verified yet — the public page would be empty, which is the honest result.</p>"}
      </div>
    </div>
    <div class="portfolio">
      <div class="pf-cover"></div>
      <div class="pf-body">
        <div class="pf-avatar">${esc((state.student.name || "YO").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase())}</div>
        <div class="pf-name">${esc(state.student.name || "Your name")}</div>
        <div class="pf-role">${esc(ROLES[r.roleId].name)} · ${esc(state.student.branch)} ${state.student.year} · ${esc(state.student.college)}</div>
        <div class="pf-url" title="${esc(shareUrl(state, href))}"><svg class="ic" aria-hidden="true" style="width:11px;height:11px"><use href="#i-link"/></svg>${esc(shortShare(state, host))}</div>
        <div class="pf-stats">
          <div><b>${r.score}%</b><span>ready</span></div>
          <div><b>${items.length}</b><span>projects</span></div>
          <div><b>${r.verifiedSkills}</b><span>skills proven</span></div>
        </div>
        <p class="card-kicker" style="margin-top:14px">Verified skills</p>
        <div class="chips" style="margin-top:6px">${Object.keys(ROLES[r.roleId].skills).filter(s => K.verifiedLevel(state, s) > 0).map(s => `<span class="tag ok">${esc(SKILLS[s].name)}</span>`).join("") || "<span class=\"tiny dim\">none yet</span>"}</div>
        <p class="card-kicker" style="margin-top:14px">Selected work</p>
        ${items.slice(0, 3).map(e => `<div class="pf-proj"><b>${esc(e.title)}</b><p>${esc((e.skills || []).map(s => SKILLS[s]?.name).filter(Boolean).join(" · "))} · scored ${e.score}</p></div>`).join("") || "<p class=\"tiny dim\" style=\"margin-top:6px\">No verified work yet.</p>"}
        <div class="banner" style="margin-top:14px;padding:9px 11px"><svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-check"/></svg><div><b style="font-size:11px">Career direction: ${esc(ROLES[r.roleId].name)}</b><p style="font-size:10px">${esc(state.student.city)} · self-authored profile</p></div></div>
      </div>
    </div>
  </div>`;
}

export function viewOpportunities(state) {
  const filter = state.seen.oppFilter || "all";
  const matched = OPPORTUNITIES.map(o => K.matchOpportunity(state, o));
  const target = K.readiness(state);
  const targetGap = target.gaps[0];
  const list = matched.filter(o => filter === "all" || o.type.toLowerCase() === filter);
  const counts = { eligible: 0, close: 0, "not-yet": 0, year: 0 };
  matched.forEach(o => counts[o.status]++);
  return `<div class="stack">
    <div class="grid g4">
      ${[["CareerOS threshold met", counts.eligible, "var(--accent)"], ["Partial proof", counts.close, "var(--warn)"], ["More evidence needed", counts["not-yet"], "var(--muted)"], ["Outside sample year range", counts.year, "var(--dim)"]].map(([l, v, c]) => `<div class="card"><div class="card-kicker">${l}</div><div class="num-xl" style="margin-top:8px;color:${c};font-size:30px">${v}</div></div>`).join("")}
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      ${[["all", "Everything"], ["hackathon", "Hackathons"], ["internship", "Internships"], ["competition", "Competitions"], ["certification", "Certifications"], ["program", "Programs"]].map(([k, l]) => `<button class="chip ${filter === k ? "on" : ""}" data-act="filter" data-f="${k}">${l}</button>`).join("")}
    </div>
    <div class="grid g3">
      ${list.map(o => `<div class="opp">
        <div class="opp-top"><div><h4>${esc(o.title)}</h4><div class="org">${esc(o.org)}</div></div>
          <div class="match"><span class="match-track"><i style="width:${Math.min(100, o.match)}%"></i></span>${Math.min(100, o.match)}%</div></div>
        <div class="meta"><span>${esc(o.type)}</span><span>·</span><span>${esc(o.mode)}</span><span>·</span><span>${esc(o.reward)}</span></div>
        <div class="chips">${o.skills.map(s => `<span class="tag ${o.met.includes(s) ? "ok" : ""}">${esc(SKILLS[s] ? SKILLS[s].name : s)}</span>`).join("")}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:8px;border-top:1px dashed rgba(255,255,255,.06)">
          <span class="tag mono ${o.status === "eligible" ? "ok" : o.status === "close" ? "warn" : o.status === "year" ? "bad" : ""}">${o.status === "eligible" ? "CareerOS threshold met" : o.status === "close" ? "partial proof" : o.status === "year" ? "outside sample year range" : "more proof needed"}</span>
          <span class="tiny dim">sample deadline · ${esc(o.deadline || "not supplied")}</span>
        </div>
        <div class="tiny dim" style="margin-top:5px">Sample record · official source URL not attached</div>
      </div>`).join("")}
    </div>
    <div class="banner warn" style="align-items:flex-start"><svg class="ic" aria-hidden="true" style="color:var(--warn)"><use href="#i-alert"/></svg><div class="grow"><b>Static sample opportunities — verify current details</b><p>Your target is ${esc(target.roleName)}${targetGap ? `; its largest current proof gap is ${esc(targetGap.name)}` : " with no open skill gap at this evidence threshold"}. Use the skill chips to spot overlap. The match percentage compares your skill levels with each sample's listed skills, not fit to your target role; the status also applies the sample year range and is not an organizer decision. A level-2 verified skill counts fully, while a level-1 or self-claimed skill counts at 40%. “CareerOS threshold met” requires your year to fall within the sample range and at least 66% of listed skills to be verified at level 2. This page uses ${OPPORTUNITIES.length} static seed records with no official source URLs attached; dates, rewards and year ranges are sample fields, not confirmed live details. Verify the official organizer listing before applying.</p></div></div>
  </div>`;
}

function bulletFor(e) {
  const sk = (e.skills || []).map(s => SKILLS[s]?.name).filter(Boolean);
  return `Built ${e.title.toLowerCase()} using ${sk.join(", ")}; reviewed at ${e.score}/100 against a technical rubric.`;
}

export function viewIdentity(state) {
  const m = K.resumeModel(state);
  const withheld = Object.entries(state.claims).filter(([k, v]) => v > K.verifiedLevel(state, k));
  const projects = m.verified.filter(e => e.type !== "quiz").slice(0, 3);
  const certs = m.verified.filter(e => e.type !== "project");
  return `<div class="split">
    <div class="stack">
      <div class="banner ${withheld.length ? "warn" : ""}">
        <svg class="ic" aria-hidden="true" style="color:${withheld.length ? "var(--warn)" : "var(--accent)"}"><use href="#i-${withheld.length ? "alert" : "check"}"/></svg>
        <div class="grow"><b>${withheld.length} claim${withheld.length === 1 ? "" : "s"} withheld from your resume</b><p>${withheld.length ? `${withheld.map(([k]) => SKILLS[k].name).join(", ")} — claimed but unproven. Add evidence or lower the claim.` : "Everything printed on the resume is backed by an evidence item."}</p></div>
      </div>
      <div class="card">
        <div class="card-head"><div><p class="card-kicker">Generated resume</p><div class="card-title" style="margin-top:4px">Bullet points written from evidence, not ambition</div></div>
          <div style="display:flex;gap:6px"><button class="btn sm" data-act="print"><svg class="ic" aria-hidden="true" style="width:13px;height:13px"><use href="#i-print"/></svg>PDF</button><button class="btn sm" data-act="copyres">Copy text</button></div></div>
        <div class="resume" id="resumePaper">
          <h2>${esc(state.student.name || "Your name")}</h2>
          <div class="r-sub">${esc(state.student.branch)}${state.student.branch ? " · " : ""}${state.student.year === 6 ? "Graduated" : "Year " + state.student.year}${state.student.college ? " · " + esc(state.student.college) : ""}${state.student.city ? " · " + esc(state.student.city) : ""}</div>
          <div class="r-sec">Target</div>
          <div class="r-item"><b>${esc(m.role.name)} internship</b><p>${esc(m.role.blurb)} Readiness ${m.score}% — gaps listed privately, not on the page.</p></div>
          <div class="r-sec">Verified skills</div>
          <div class="r-skills">${m.skills.map(s => `<span>${esc(s.name)} <span class="verified-mark">L${s.level}</span></span>`).join("") || "<span>None yet</span>"}</div>
          <div class="r-sec">Projects</div>
          ${projects.map(e => `<div class="r-item"><b>${esc(e.title)}</b> <span class="verified-mark">RUBRIC ${e.score}/100</span>
            <p>${esc((e.skills || []).map(s => SKILLS[s]?.name).filter(Boolean).join(" · "))}</p>
            <ul><li>${esc(bulletFor(e))}</li></ul></div>`).join("") || "<div class=\"r-item\"><p>No verified projects yet.</p></div>"}
          <div class="r-sec">Certifications &amp; assessments</div>
          ${certs.map(e => `<div class="r-item"><b>${esc(e.title)}</b> <span class="verified-mark">${e.score}/100</span></div>`).join("") || "<div class=\"r-item\"><p>None verified.</p></div>"}
        </div>
      </div>
    </div>
    <div class="stack">
      <div class="card">
        <p class="card-kicker">Resume integrity</p>
        <div style="display:flex;align-items:baseline;gap:8px;margin-top:8px"><span class="num-xl" style="font-size:32px">${m.verified.length}</span><span class="small muted">verified lines</span></div>
        <div class="divider"></div>
        <div class="stack" style="gap:9px">
          ${[["Every bullet traces to the ledger", "Review source links in the Showcase snapshot where provided. A rubric score does not authenticate linked work."], ["Claims are capped by proof", "A level 3 claim with level 1 evidence prints as level 1."], ["Gaps stay private", "Missing skills shape your plan, they do not appear as weaknesses."]].map(([a, b]) => `<div><div style="font-size:12px;font-weight:550">${a}</div><div class="tiny dim">${b}</div></div>`).join("")}
        </div>
      </div>
      <div class="card">
        <p class="card-kicker">Withheld</p>
        ${withheld.map(([k, v]) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px dashed rgba(255,255,255,.06);font-size:12px"><span>${esc(SKILLS[k].name)}</span><span class="tag warn mono">L${v} claimed</span></div>`).join("") || "<p class=\"small muted\" style=\"margin-top:8px\">Nothing withheld. That is rare and worth saying out loud.</p>"}
        <button class="btn sm" style="margin-top:12px" data-act="go" data-go="verify">Add evidence</button>
      </div>
    </div>
  </div>`;
}

export function viewJobs(state) {
  const rows = Object.entries(ROLES).map(([id, role]) => {
    const r = K.readiness({ ...state, goal: id }, { light: true });
    return { id, role, score: r.score, gaps: r.gaps.slice(0, 2) };
  }).sort((a, b) => b.score - a.score);
  const openings = OPPORTUNITIES.filter(o => o.type === "Internship").map(o => K.matchOpportunity(state, o)).sort((a, b) => b.match - a.match);
  const target = K.readiness(state);
  const nextGap = target.gaps[0];
  const fitNote = `<div class="banner warn" style="align-items:flex-start"><svg class="ic" aria-hidden="true" style="color:var(--warn)"><use href="#i-alert"/></svg><div class="grow"><b>CareerOS estimates, not hiring decisions</b><p>Role scores compare this evidence ledger with each role profile. Internship dates and employer hiring counts below are snapshots, not confirmed current openings or employer criteria. Verify listings, deadlines and eligibility with official sources. ${nextGap ? `Next proof step for ${esc(target.roleName)}: ${esc(nextGap.name)} — ${esc(SKILLS[nextGap.skill].res)}.` : `No open skill gap remains for ${esc(target.roleName)} at this evidence threshold; confirm actual role requirements with the employer.`}</p></div>${nextGap ? "<button class=\"btn sm\" data-act=\"go\" data-go=\"verify\">Build next proof</button>" : ""}</div>`;
  return `<div class="split">
    <div class="stack">
      ${fitNote}
      <div class="card">
                  <div class="card-head"><div><p class="card-kicker">Cross-role readout</p><div class="card-title" style="margin-top:4px">Same evidence, ${Object.keys(ROLES).length} readiness estimates</div></div></div>
        ${rows.map(r => `<div style="padding:11px 0;border-bottom:1px dashed rgba(255,255,255,.06)">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px">
            <div style="display:flex;align-items:center;gap:8px"><span style="font-size:12.5px;font-weight:${r.id === state.goal ? 600 : 500}">${esc(r.role.name)}</span>${r.id === state.goal ? "<span class=\"tag ok mono\" style=\"font-size:8.5px\">goal</span>" : ""}</div>
            <span class="mono" style="font-size:12px;color:${r.score >= 70 ? "var(--accent)" : r.score >= 40 ? "var(--warn)" : "var(--dim)"}">${r.score}%</span>
          </div>
          <div class="meter" style="height:3px;margin-top:7px"><i style="width:${r.score}%"></i></div>
          <div class="tiny dim" style="margin-top:5px">Missing: ${r.gaps.map(g => g.name).join(", ") || "nothing"}</div>
        </div>`).join("")}
        <p class="tiny dim" style="margin-top:12px">Switch goal on the Discover page and every module recomputes from the same evidence.</p>
      </div>
    </div>
    <div class="stack">
      <div class="card">
        <div class="card-head"><div><p class="card-kicker">Matched sample internships</p><div class="card-title" style="margin-top:4px">Ranked by proof, not by wish</div></div></div>
        ${openings.slice(0, 6).map(o => `<div style="padding:9px 0;border-bottom:1px dashed rgba(255,255,255,.06)">
          <div style="display:flex;justify-content:space-between;gap:8px"><span style="font-size:12px">${esc(o.title)}</span><span class="mono tiny" style="color:${o.status === "eligible" ? "var(--accent)" : "var(--warn)"}">${Math.min(100, o.match)}%</span></div>
          <div class="tiny dim">${esc(o.org)} · ${esc(o.reward)} · ${esc(o.mode)} · sample deadline ${esc(o.deadline || "not supplied")}</div>
          <div class="tiny dim">CareerOS status: ${o.status === "eligible" ? "year and skill threshold met" : o.status === "close" ? "partial proof; verification still needed" : o.status === "year" ? "outside sample year range" : "more proof needed"} · sample, not live-verified</div>
          <div class="chips" style="margin-top:5px">${o.missing.slice(0, 3).map(s => `<span class="tag" style="font-size:9.5px">${esc(SKILLS[s].name)}</span>`).join("")}</div>
        </div>`).join("")}
        <button class="btn sm" style="margin-top:12px" data-act="go" data-go="opportunities">All opportunities</button>
      </div>
      ${hyderabadCard(state)}
    </div>
  </div>`;
}

function hyderabadCard(state) {
  const board = K.employerBoard(state);
  const hiring = board.filter(e => (e.openings || 0) > 0).length;
  return `<div class="card">
    <div class="card-head"><div><p class="card-kicker">Hyderabad employer map</p><div class="card-title" style="margin-top:4px">Ranked by what you can prove</div></div><span class="tag mono">${board.length} firms</span></div>
    <p class="small muted">${hiring ? `${hiring} of these were advertising openings when the map was read.` : ""} Each row is scored against the four heaviest skills its teams hire for — not by keyword.</p>
    <div class="hyb-list">${board.slice(0, 8).map(e => `<div class="hyb">
      <div class="hyb-top"><b>${esc(e.name)}</b><span class="mono tiny" style="color:${e.fit.match >= 60 ? "var(--accent)" : e.fit.match >= 30 ? "var(--warn)" : "var(--dim)"}">${e.fit.match}%</span></div>
      <div class="tiny dim">${esc(e.sector)} · ${esc(e.fit.roleName)}${e.openings ? ` · ${e.openings} openings` : ""}</div>
      <div class="tiny dim" style="margin-top:3px">${e.fit.missing.length ? `Missing: ${esc(e.fit.missing.map(s => SKILLS[s] ? SKILLS[s].name : s).join(", "))}` : "Nothing missing — this is an application, not a study plan."}</div>
      ${e.domain ? `<a class="hyb-link" href="https://${esc(e.domain)}" target="_blank" rel="noopener">${esc(e.domain)}<svg class="ic" aria-hidden="true" style="width:10px;height:10px"><use href="#i-link"/></svg></a>` : ""}
    </div>`).join("")}</div>
    <p class="tiny dim" style="margin-top:10px">Directory from <a href="${esc(K.HYDERABAD_SOURCE.url)}" target="_blank" rel="noopener">hyderabadstartupsmap.lol</a> — company names and hiring counts are theirs. The fit score is computed here from your verified evidence.</p>
  </div>`;
}
