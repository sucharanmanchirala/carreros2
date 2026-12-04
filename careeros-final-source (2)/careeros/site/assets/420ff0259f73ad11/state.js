import { PROGRESS_QUESTIONS, ROLES, SKILLS, TAGS, TYPES } from "./data.js";
import { emptyState, progressPlan } from "./kernel.js";

export const STATE_KEY = "careeros.v1";

const MAX_STATE_CHARS = 128 * 1024;
const MAX_STATE_BYTES = 256 * 1024;
const MAX_SHARE_TOKEN_CHARS = 16 * 1024;
const CIRCLES = ["love", "good", "needs", "paid"];
const CIRCLE_TAGS = Object.fromEntries(CIRCLES.map(circle => [
  circle,
  new Set(TAGS.filter(tag => tag.circle === circle).map(tag => tag.id))
]));
const ROLE_IDS = new Set(Object.keys(ROLES));
const SKILL_IDS = Object.keys(SKILLS);
const EVIDENCE_TYPES = new Set(Object.keys(TYPES));
const DISCOVER_STEPS = new Set(["map", "read", "choose", "register"]);
const FOCUS_VALUES = new Set(CIRCLES);
const OPPORTUNITY_FILTERS = new Set([
  "all", "hackathon", "internship", "competition", "certification", "program"
]);
const QUESTION_OPTIONS = new Map(PROGRESS_QUESTIONS.map(question => [question.id, question.options.length]));

function ownData(object, key) {
  if (object === null || (typeof object !== "object" && typeof object !== "function")) return undefined;
  try {
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    return descriptor && Object.prototype.hasOwnProperty.call(descriptor, "value")
      ? descriptor.value
      : undefined;
  } catch {
    return undefined;
  }
}

function isRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  try {
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  } catch {
    return false;
  }
}

function codePointSlice(value, limit) {
  return Array.from(value).slice(0, limit).join("");
}

function safeText(value, limit, { allowEmpty = true } = {}) {
  if (typeof value !== "string") return null;
  const text = codePointSlice(value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""), limit);
  if (!allowEmpty && !text.trim()) return null;
  return text;
}

function finiteNumber(value, min, max) {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function validTimestamp(value) {
  if (typeof value !== "string" || value.length > 32) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$/.exec(value);
  if (!match) return false;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return false;
  const fraction = (match[7] || "").padEnd(3, "0");
  return date.toISOString() === `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}.${fraction || "000"}Z`;
}

function validDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function safeHttpUrl(value, allowEmpty = true) {
  if (value === "" && allowEmpty) return "";
  if (typeof value !== "string" || value.length > 2048 || value.trim() !== value || /[\u0000-\u0020\u007F]/.test(value)) return null;
  try {
    const url = new URL(value);
    if ((url.protocol !== "http:" && url.protocol !== "https:") || !url.hostname || url.username || url.password) return null;
    return value;
  } catch {
    return null;
  }
}

function safeArrayItem(array, index) {
  return ownData(array, String(index));
}

function boundedStringArray(value, { maxItems, maxLength, nonEmpty = false } = {}) {
  if (!Array.isArray(value)) return [];
  const count = Math.min(value.length, maxItems);
  const output = [];
  for (let index = 0; index < count; index++) {
    const item = safeText(safeArrayItem(value, index), maxLength, { allowEmpty: !nonEmpty });
    if (item === null || (nonEmpty && !item.trim())) continue;
    output.push(item);
  }
  return output;
}

function cleanLedgerEntry(value, seenIds) {
  if (!isRecord(value)) return null;
  const id = safeText(ownData(value, "id"), 100, { allowEmpty: false });
  const title = safeText(ownData(value, "title"), 180, { allowEmpty: false });
  const type = ownData(value, "type");
  const score = ownData(value, "score");
  const at = ownData(value, "at");
  const rawUrl = ownData(value, "url");
  const url = rawUrl === undefined ? "" : safeHttpUrl(rawUrl);
  if (id === null || title === null || seenIds.has(id) || !EVIDENCE_TYPES.has(type) ||
      !finiteNumber(score, 0, 100) || !validTimestamp(at) || url === null) return null;

  const skillsSeen = new Set();
  const skills = [];
  const rawSkills = ownData(value, "skills");
  if (Array.isArray(rawSkills)) {
    const count = Math.min(rawSkills.length, 40);
    for (let index = 0; index < count; index++) {
      const skill = safeArrayItem(rawSkills, index);
      if (typeof skill === "string" && Object.prototype.hasOwnProperty.call(SKILLS, skill) && !skillsSeen.has(skill)) {
        skillsSeen.add(skill);
        skills.push(skill);
      }
    }
  }

  const entry = { id, title, type, url, skills, score, at };
  const verdict = safeText(ownData(value, "verdict"), 100);
  if (verdict !== null) entry.verdict = verdict;

  const rawRubric = ownData(value, "rubric");
  if (rawRubric !== undefined) {
    const rubric = [];
    if (Array.isArray(rawRubric)) {
      const count = Math.min(rawRubric.length, 8);
      for (let index = 0; index < count; index++) {
        const tuple = safeArrayItem(rawRubric, index);
        if (!Array.isArray(tuple) || tuple.length !== 2) continue;
        const label = safeText(safeArrayItem(tuple, 0), 100, { allowEmpty: false });
        const valueScore = safeArrayItem(tuple, 1);
        if (label !== null && finiteNumber(valueScore, 0, 100)) rubric.push([label, valueScore]);
      }
    }
    entry.rubric = rubric;
  }
  seenIds.add(id);
  return entry;
}

function cleanPath(rawPath, state) {
  if (rawPath === null || rawPath === undefined) return null;
  if (!isRecord(rawPath)) return null;
  const roleId = ownData(rawPath, "roleId");
  if (typeof roleId !== "string" || !ROLE_IDS.has(roleId)) return null;

  const rawAnswers = ownData(rawPath, "answers");
  const answers = Object.create(null);
  if (isRecord(rawAnswers)) {
    for (const [questionId, optionCount] of QUESTION_OPTIONS) {
      const index = ownData(rawAnswers, questionId);
      if (Number.isInteger(index) && index >= 0 && index < optionCount) answers[questionId] = index;
    }
  }

  const rawPlan = ownData(rawPath, "plan");
  const hasLegacyPlan = isRecord(rawPlan);
  const path = { roleId, answers, plan: null };
  state.path = path;
  if (hasLegacyPlan) {
    try {
      path.plan = progressPlan(state);
    } catch {
      path.plan = null;
    }
  }
  return path;
}

function normalizeCandidate(source) {
  const defaults = emptyState();
  const record = isRecord(source) ? source : Object.create(null);
  const rawStudent = ownData(record, "student");
  const student = isRecord(rawStudent) ? rawStudent : Object.create(null);
  const readStudentText = (key, limit) => {
    const raw = ownData(student, key);
    if (raw === undefined) return defaults.student[key];
    return safeText(raw, limit) ?? defaults.student[key];
  };

  const rawYear = ownData(student, "year");
  const state = {
    schemaVersion: 2,
    student: {
      name: readStudentText("name", 40),
      branch: readStudentText("branch", 40),
      year: Number.isInteger(rawYear) && rawYear >= 1 && rawYear <= 6 ? rawYear : defaults.student.year,
      college: readStudentText("college", 60),
      city: readStudentText("city", 40)
    },
    goal: "",
    ikigai: { love: [], good: [], needs: [], paid: [] },
    notes: { love: [], good: [], needs: [], paid: [] },
    claims: Object.create(null),
    ledger: [],
    seen: {},
    path: null,
    createdAt: ""
  };

  const goal = ownData(record, "goal");
  if (typeof goal === "string" && ROLE_IDS.has(goal)) state.goal = goal;

  const rawIkigai = ownData(record, "ikigai");
  const rawNotes = ownData(record, "notes");
  for (const circle of CIRCLES) {
    const selected = isRecord(rawIkigai) ? ownData(rawIkigai, circle) : undefined;
    if (Array.isArray(selected)) {
      const found = new Set();
      for (let index = 0, count = Math.min(selected.length, 100); index < count; index++) {
        const tagId = safeArrayItem(selected, index);
        if (typeof tagId === "string" && CIRCLE_TAGS[circle].has(tagId) && !found.has(tagId)) {
          found.add(tagId);
          state.ikigai[circle].push(tagId);
        }
      }
    }
    const notes = isRecord(rawNotes) ? ownData(rawNotes, circle) : undefined;
    state.notes[circle] = boundedStringArray(notes, { maxItems: 6, maxLength: 140, nonEmpty: true });
  }

  const rawClaims = ownData(record, "claims");
  if (isRecord(rawClaims)) {
    for (const skillId of SKILL_IDS) {
      const level = ownData(rawClaims, skillId);
      if (Number.isInteger(level) && level >= 0 && level <= 3) state.claims[skillId] = level;
    }
  }

  const rawLedger = ownData(record, "ledger");
  if (Array.isArray(rawLedger)) {
    const seenIds = new Set();
    for (let index = 0, count = Math.min(rawLedger.length, 100); index < count; index++) {
      const entry = cleanLedgerEntry(safeArrayItem(rawLedger, index), seenIds);
      if (entry) state.ledger.push(entry);
    }
  }

  const rawSeen = ownData(record, "seen");
  if (isRecord(rawSeen)) {
    for (const flag of ["onboarded", "intro", "published", "focusInput"]) {
      const value = ownData(rawSeen, flag);
      if (typeof value === "boolean") state.seen[flag] = value;
    }
    const discoverStep = ownData(rawSeen, "discoverStep");
    if (typeof discoverStep === "string" && DISCOVER_STEPS.has(discoverStep)) state.seen.discoverStep = discoverStep;
    const focus = ownData(rawSeen, "focus");
    if (typeof focus === "string" && FOCUS_VALUES.has(focus)) state.seen.focus = focus;
    const oppFilter = ownData(rawSeen, "oppFilter");
    if (typeof oppFilter === "string" && OPPORTUNITY_FILTERS.has(oppFilter)) state.seen.oppFilter = oppFilter;
  }

  const createdAt = ownData(record, "createdAt");
  state.createdAt = validTimestamp(createdAt) ? createdAt : defaults.createdAt;

  const rawPath = ownData(record, "path");
  cleanPath(rawPath, state);
  return state;
}

function safelyNormalize(source) {
  try {
    return normalizeCandidate(source);
  } catch {
    return normalizeCandidate(null);
  }
}

function sanitizedFallback(fallback) {
  return safelyNormalize(fallback);
}

/** Convert current or unversioned legacy state data to the explicit v2 state shape. */
export function hydrateState(parsed, fallback) {
  const safeFallback = sanitizedFallback(fallback);
  if (!isRecord(parsed)) return safeFallback;

  const version = ownData(parsed, "schemaVersion");
  if (version !== undefined && version !== 1 && version !== 2) return safeFallback;
  return safelyNormalize(parsed);
}

/** Read and migrate state without allowing storage, parsing, or size errors to escape. */
export function loadState(storage, fallback) {
  try {
    if (!storage || typeof storage.getItem !== "function") return sanitizedFallback(fallback);
    const raw = storage.getItem(STATE_KEY);
    if (raw === null || raw === undefined || raw === "") return sanitizedFallback(fallback);
    if (typeof raw !== "string" || raw.length > MAX_STATE_CHARS || new TextEncoder().encode(raw).byteLength > MAX_STATE_BYTES) {
      return sanitizedFallback(fallback);
    }
    return hydrateState(JSON.parse(raw), fallback);
  } catch {
    return sanitizedFallback(fallback);
  }
}

/** Persist a sanitized v2 state JSON document; failures and quota errors are non-fatal. */
export function saveState(storage, state) {
  try {
    if (!storage || typeof storage.setItem !== "function" || !isRecord(state)) return false;
    const version = ownData(state, "schemaVersion");
    if (version !== undefined && version !== 1 && version !== 2) return false;
    const clean = safelyNormalize(state);
    const serialized = JSON.stringify(clean);
    if (serialized.length > MAX_STATE_CHARS || new TextEncoder().encode(serialized).byteLength > MAX_STATE_BYTES) return false;
    storage.setItem(STATE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

function cleanShareSkillTuple(value) {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const name = safeText(safeArrayItem(value, 0), 100, { allowEmpty: false });
  const level = safeArrayItem(value, 1);
  if (name === null || !Number.isInteger(level) || level < 1 || level > 3) return null;
  return [name, level];
}

function cleanShareProject(value) {
  if (!isRecord(value)) return null;
  const title = safeText(ownData(value, "t"), 180, { allowEmpty: false });
  const score = ownData(value, "s");
  const rawUrl = ownData(value, "u");
  const url = rawUrl === undefined ? "" : safeHttpUrl(rawUrl);
  if (title === null || !finiteNumber(score, 0, 100) || url === null) return null;
  return {
    t: title,
    s: score,
    u: url,
    k: boundedStringArray(ownData(value, "k"), { maxItems: 4, maxLength: 100, nonEmpty: true })
  };
}

/** Validate the compact v1 public portfolio snapshot used by the existing renderer. */
export function hydrateShare(data) {
  try {
    if (!isRecord(data) || ownData(data, "v") !== 1) return { broken: true };
    const rawParts = ownData(data, "p");
    const parts = isRecord(rawParts) ? rawParts : Object.create(null);
    const part = key => {
      const value = ownData(parts, key);
      return finiteNumber(value, 0, 100) ? value : 0;
    };

    const name = safeText(ownData(data, "n"), 100, { allowEmpty: false });
    const branch = safeText(ownData(data, "b"), 100);
    const college = safeText(ownData(data, "c"), 160);
    const city = safeText(ownData(data, "ct"), 100);
    const role = safeText(ownData(data, "r"), 120);
    const rawYear = ownData(data, "y");
    const rawScore = ownData(data, "s");
    const rawVerified = ownData(data, "vs");
    const rawTotal = ownData(data, "ts");
    const date = ownData(data, "d");

    const skills = [];
    const skillNames = new Set();
    const rawSkills = ownData(data, "sk");
    if (Array.isArray(rawSkills)) {
      for (let index = 0, count = Math.min(rawSkills.length, 100); index < count; index++) {
        const item = cleanShareSkillTuple(safeArrayItem(rawSkills, index));
        if (item && !skillNames.has(item[0])) {
          skillNames.add(item[0]);
          skills.push(item);
        }
      }
    }

    const items = [];
    const projectIds = new Set();
    const rawItems = ownData(data, "it");
    if (Array.isArray(rawItems)) {
      for (let index = 0, count = Math.min(rawItems.length, 4); index < count; index++) {
        const item = cleanShareProject(safeArrayItem(rawItems, index));
        if (item && !projectIds.has(item.t)) {
          projectIds.add(item.t);
          items.push(item);
        }
      }
    }

    return {
      v: 1,
      n: name || "Candidate",
      b: branch ?? "",
      y: Number.isInteger(rawYear) && rawYear >= 0 && rawYear <= 6 ? rawYear : 0,
      c: college ?? "",
      ct: city ?? "",
      r: role ?? "",
      s: finiteNumber(rawScore, 0, 100) ? rawScore : 0,
      p: { skill: part("skill"), evidence: part("evidence"), identity: part("identity"), momentum: part("momentum") },
      vs: Number.isInteger(rawVerified) && rawVerified >= 0 && rawVerified <= 500 ? rawVerified : 0,
      ts: Number.isInteger(rawTotal) && rawTotal >= 0 && rawTotal <= 500 ? rawTotal : 0,
      sk: skills,
      it: items,
      d: validDay(date) ? date : ""
    };
  } catch {
    return { broken: true };
  }
}

/** Decode the existing app's unpadded base64url JSON token into a safe v1 snapshot. */
export function decodeShareToken(token) {
  try {
    if (typeof token !== "string" || token.length === 0 || token.length > MAX_SHARE_TOKEN_CHARS ||
        !/^[A-Za-z0-9_-]+={0,2}$/.test(token)) return { broken: true };
    const unpadded = token.replace(/=+$/, "");
    if (unpadded.length % 4 === 1) return { broken: true };
    const base64 = unpadded.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (unpadded.length % 4)) % 4);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return hydrateShare(JSON.parse(text));
  } catch {
    return { broken: true };
  }
}
