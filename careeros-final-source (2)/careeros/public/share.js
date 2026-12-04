// Portable v1 snapshots: no browser globals, storage writes, or network requests.
import * as K from "./kernel.js";
import { ROLES, SKILLS } from "./data.js";
import { decodeShareToken } from "./state.js";
import { esc } from "./html.js";

/** Build the existing compact snapshot from current evidence, without mutating state. */
export function sharePayload(state, date = new Date()) {
  const r = K.readiness(state);
  const items = state.ledger.filter(e => (e.score || 0) >= 60 && e.type !== "quiz");
  return {
    v: 1,
    n: state.student.name || "Candidate",
    b: state.student.branch || "",
    y: state.student.year || 0,
    c: state.student.college || "",
    ct: state.student.city || "",
    r: ROLES[r.roleId].name,
    s: r.score,
    p: r.parts,
    vs: r.verifiedSkills,
    ts: r.totalSkills,
    sk: Object.keys(ROLES[r.roleId].skills)
      .filter(id => K.verifiedLevel(state, id) > 0)
      .map(id => [SKILLS[id].name, K.verifiedLevel(state, id)]),
    it: items.slice(0, 4).map(e => ({
      t: e.title,
      s: e.score,
      u: e.url || "",
      k: (e.skills || []).map(s => (SKILLS[s] ? SKILLS[s].name : s)).slice(0, 4)
    })),
    d: date.toISOString().slice(0, 10)
  };
}

/** Encode UTF-8 text as the existing unpadded base64url transport. */
export function b64urlEncode(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** The date is injectable for deterministic tests; production uses the current day. */
export function shareToken(state, date = new Date()) {
  return b64urlEncode(JSON.stringify(sharePayload(state, date)));
}

/** Retain the current pathname, replacing the query and removing the hash. */
export function shareUrl(state, href, date = new Date()) {
  const base = href.split("#")[0].split("?")[0];
  return base + "?share=" + shareToken(state, date);
}

/** Display-only abbreviation; the complete token is never truncated for transport. */
export function shortShare(state, host, date = new Date()) {
  const token = shareToken(state, date);
  const kb = (token.length / 1024).toFixed(1);
  return `${host || "local"}/?share=${token.slice(0, 12)}… · ${kb} KB · self-contained`;
}

/** Absent tokens return null; malformed tokens retain the decoder's broken shape. */
export function readShareState(search) {
  let token;
  try { token = new URLSearchParams(search).get("share") || ""; } catch { return null; }
  if (!token) return null;
  return decodeShareToken(token);
}

/** Render only a validated snapshot from readShareState/decodeShareToken. */
export function shareMarkup(d, homePath) {
  const home = `<a class="btn primary" href="${esc(homePath)}" style="display:inline-flex;align-items:center;gap:7px">Open CareerOS<svg class="ic" aria-hidden="true" style="width:14px;height:14px"><use href="#i-arrow"/></svg></a>`;
  if (d.broken) {
    return `<div class="share"><main class="share-main"><div class="share-empty"><p>This link is not readable — it was probably cut in half when it was shared.</p><p style="margin-top:14px">${home}</p></div></main></div>`;
  }
  const initials = String(d.n || "You").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const parts = d.p || {};
  const yearLabel = d.y === 6 ? "Graduated" : d.y ? "Year " + d.y : "";
  const skills = Array.isArray(d.sk) ? d.sk : [];
  const items = Array.isArray(d.it) ? d.it : [];
  const meta = [d.r, d.b, yearLabel, d.c, d.ct].filter(Boolean).map(x => esc(x)).join(" · ");
  return `<div class="share">
    <header class="share-top">
      <span class="brand-static"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="brand-text"><strong>CareerOS</strong><em>public evidence page</em></span></span>
      <span class="tag mono">read-only · no account</span>
    </header>
    <main class="share-main">
      <section class="share-hero">
        <div class="share-id">
          <div class="pf-avatar">${esc(initials)}</div>
          <div>
            <p class="eyebrow">Candidate evidence snapshot${d.d ? " · " + esc(d.d) : ""}</p>
            <h1>${esc(d.n || "Candidate")}</h1>
            <p class="share-role">${meta || "Profile incomplete"}</p>
            <p class="tiny dim" style="margin-top:10px;max-width:54ch">Self-authored, rubric-scored snapshot — not a third-party certificate. The app does not inspect linked work or authenticate the candidate; check the sources independently.</p>
          </div>
        </div>
        <div class="share-score">
          <b>${Number(d.s) || 0}</b>
          <span>% ready · ${Number(d.vs) || 0}/${Number(d.ts) || 0} skills proven</span>
          <div class="share-parts">
            ${[["Skill", parts.skill], ["Evidence", parts.evidence], ["Identity", parts.identity], ["Momentum", parts.momentum]].map(([k, v]) => `<div><div class="metric-top"><span>${k}</span><b>${Number(v) || 0}</b></div><div class="meter" style="height:2px"><i style="width:${Number(v) || 0}%"></i></div></div>`).join("")}
          </div>
        </div>
      </section>
      <section>
        <div class="share-sec-head"><h2>Evidence-supported skills</h2><span class="mono tiny dim">a claimed level is capped by proof</span></div>
        <div class="chips">${skills.length ? skills.map(([name, lvl]) => `<span class="tag ok">${esc(name)} · L${Number(lvl) || 1}</span>`).join("") : "<span class=\"tag\">Nothing verified yet</span>"}</div>
      </section>
      <section>
        <div class="share-sec-head"><h2>Selected work</h2><span class="mono tiny dim">${items.length} project${items.length === 1 ? "" : "s"} · scored, not described</span></div>
        ${items.length ? `<div class="share-projects">${items.map(it => `<article class="share-proj">
          <div class="sp-meta"><span>scored ${Number(it.s) || 0}/100</span></div>
          <h3>${esc(it.t || "Untitled")}</h3>
          <div class="chips">${(it.k || []).map(k => `<span class="tag mono">${esc(k)}</span>`).join("")}</div>
          ${it.u && /^https?:\/\//.test(it.u) ? `<a href="${esc(it.u)}" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true" style="width:11px;height:11px"><use href="#i-link"/></svg>${esc(String(it.u).replace(/^https?:\/\//, "").slice(0, 46))}</a>` : "<span class=\"tiny dim\">No public link on this item</span>"}
        </article>`).join("")}</div>` : "<div class=\"share-empty\">No verified work is public yet. An empty page is the honest result.</div>"}
      </section>
      <footer class="share-foot">
        <p>Readiness is recomputed from the ledger: 55% verified skill, 20% evidence coverage, 15% identity, 10% momentum. The rubric is deterministic — the same submission always scores the same.<br><span style="color:var(--dim)">This page is a self-contained snapshot generated by the app from the candidate's ledger. It is not a third-party attestation.</span></p>
        ${home}
      </footer>
    </main>
  </div>`;
}
