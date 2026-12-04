// DOM simulation only: not a browser, screenshot, or screen-reader certification.
import { beforeAll, afterAll, describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { Window } from "happy-dom";
import { captureFocus, restoreFocus, trapFocus, reducedMotion } from "../public/ui.js";

let win, doc, network = 0;
const $ = selector => doc.querySelector(selector);
const tick = () => new Promise(resolve => setTimeout(resolve, 10));
function click(selector) { const node = $(selector); expect(node).not.toBeNull(); node.click(); return node; }
async function route(name) { win.location.hash = "#/" + name; win.dispatchEvent(new win.HashChangeEvent("hashchange")); await tick(); }
function submit(selector) { $(selector).dispatchEvent(new win.Event("submit", { bubbles: true, cancelable: true })); }

beforeAll(async () => {
  win = new Window({ url: "https://careeros.test/?reset=1", settings: { disableJavaScriptFileLoading: true, disableJavaScriptEvaluation: true, disableCSSFileLoading: true } });
  doc = win.document;
  doc.write(await readFile(new URL("../public/index.html", import.meta.url), "utf8"));
  for (const key of ["window", "document", "location", "history", "localStorage", "sessionStorage", "navigator", "FormData"]) globalThis[key] = key === "window" ? win : win[key];
  globalThis.addEventListener = win.addEventListener.bind(win);
  globalThis.requestAnimationFrame = callback => { callback(performance.now()); return 0; };
  win.matchMedia = () => ({ matches: true });
  win.scrollTo = () => {};
  globalThis.fetch = async () => { network++; throw Error("No implicit network allowed"); };
  await import("../public/app.js?dom-regression");
});
afterAll(async () => { await win.happyDOM.abort(); win.close(); });

describe("protected original flow and connected modules", () => {
  test("starts at the original shloka splash then registration and black Ikigai intro", () => {
    expect($(".splash-brand").textContent).toBe("CareerOS");
    expect($(".sloka-dev").textContent).toContain("कर्मण्येवाधिकारस्ते");
    click("[data-act='skip-splash']");
    expect($("#enrollForm")).not.toBeNull();
    $("#eName").value = "Student <img src=x onerror=alert(1)>";
    $("#eBranch").value = "B.Com";
    submit("#enrollForm");
    expect($(".intro-map .imap")).not.toBeNull();
    expect($(".intro-copy h2").textContent).toContain("Four circles.");
    click("[data-act='enter-app']");
    expect($("#ikigai")).not.toBeNull();
    expect([...doc.querySelectorAll("#nav a")].map(a => a.dataset.view)).toEqual(["discover", "command", "roadmap", "verify", "showcase", "opportunities", "identity", "jobs"]);
  });
  test("records all four circles, chooses a path, builds and applies a plan", async () => {
    for (const circle of ["love", "good", "needs", "paid"]) {
      click(`[data-focus='${circle}']`);
      $("#noteInput").value = "I use spreadsheets and data to find patterns and help local businesses";
      submit("#noteForm");
    }
    click("[data-act='step'][data-step='read']");
    click("[data-act='step'][data-step='choose']");
    click("[data-act='register-path']");
    for (const id of ["stage", "proof", "blocker", "hours", "horizon"]) click(`[data-act='answer'][data-q='${id}'][data-i='1']`);
    click("[data-act='build-plan']");
    expect($(".plan")).not.toBeNull();
    click("[data-act='apply-plan']");
    await route("roadmap");
    const saved = JSON.parse(win.localStorage.getItem("careeros.v1"));
    expect(saved.goal).toBe(saved.path.roleId);
    expect(saved.path.plan.hours).toBeGreaterThan(0);
    expect($(".phase")).not.toBeNull();
  });
  test("all modules render from the same state with no automatic remote calls", async () => {
    for (const id of ["command", "roadmap", "verify", "showcase", "opportunities", "identity", "jobs", "discover"]) {
      await route(id);
      expect($("#view").textContent.length).toBeGreaterThan(50);
      expect($(`#nav a[data-view='${id}']`).getAttribute("aria-current")).toBe("page");
    }
    expect(network).toBe(0);
  });
  test("claim updates preserve draft evidence fields, selected skills and keyboard focus", async () => {
    await route("verify");
    $("#evTitle").value = "Sales dashboard with SQL and Excel";
    $("#evUrl").value = "https://example.com/project";
    $("#evDesc").value = "I analyzed 500 sales records using SQL queries and Excel pivot tables. I cleaned missing values, compared methods and measured 30% faster reporting. The code and dataset explain the process and results.";
    click("#evSkills .chip");
    const claim = $("[data-act='claim'][data-level='3']");
    const skill = claim.dataset.skill;
    claim.focus(); claim.click();
    expect(doc.activeElement.dataset.skill).toBe(skill);
    expect(doc.activeElement.dataset.level).toBe("3");
    expect($("#evTitle").value).toBe("Sales dashboard with SQL and Excel");
    expect($("#evSkills .chip.on")).not.toBeNull();
    submit("#evForm");
    const result = $("#gradeOut").textContent;
    expect(result).toContain("Rubric result");
    expect(doc.activeElement.dataset.act).toBe("commit");
    click("[data-act='commit']");
    const saved = JSON.parse(win.localStorage.getItem("careeros.v1"));
    expect(saved.ledger).toHaveLength(1);
    expect(saved.ledger[0].score).toBeGreaterThanOrEqual(60);
    expect(saved.claims[skill]).toBe(3);
    await route("identity");
    expect($("#resumePaper").textContent).toContain("Sales dashboard");
  });
  test("Command escapes student content and labels sample data honestly", async () => {
    await route("command");
    expect($("#view img")).toBeNull();
    expect($("#view").textContent).toContain("Sample matches");
    expect($("#brief").textContent).not.toContain("Generating");
    expect(network).toBe(0);
  });
});

describe("keyboard and accessibility behavior", () => {
  test("closed drawer is inert; open drawer has labels, live log and modal background isolation", async () => {
    const drawer = $("#agentDrawer");
    expect(drawer.hasAttribute("inert") || drawer.inert).toBe(true);
    click("#agentLaunch");
    expect(drawer.inert).toBe(false);
    expect(drawer.getAttribute("aria-modal")).toBe("true");
    expect($("#app").inert).toBe(true);
    expect($("#agentLaunch").getAttribute("aria-expanded")).toBe("true");
    expect($("#agentInput").getAttribute("aria-label")).toBeTruthy();
    expect($("#agentBody").getAttribute("role")).toBe("log");
    $("#agentInput").value = "What should I do this week?";
    submit("#agentForm"); await tick();
    expect($("#agentBody").lastElementChild.textContent).toContain("local deterministic");
    expect(network).toBe(0);
    doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(drawer.inert).toBe(true);
    expect($("#app").inert).toBe(false);
    expect(doc.activeElement.id).toBe("agentLaunch");
  });
  test("profile close is named and focus returns without unwanted Escape movement", () => {
    click("#studentChip");
    expect($("#modal").inert).toBe(false);
    expect($("#mClose").getAttribute("aria-label")).toBe("Close career profile");
    click("#mClose");
    expect($("#modal").inert).toBe(true);
    expect(doc.activeElement.id).toBe("studentChip");
    doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(doc.activeElement.id).toBe("studentChip");
  });
  test("focus utility restores equivalent controls and traps both tab directions", () => {
    const root = doc.createElement("div");
    root.innerHTML = '<button data-act="first">First</button><button data-act="last">Last</button>';
    doc.body.append(root); root.firstElementChild.focus();
    const mark = captureFocus(root, doc);
    root.innerHTML = '<button data-act="first">First changed</button><button data-act="last">Last</button>';
    expect(restoreFocus(root, mark, doc)).toBe(true);
    expect(doc.activeElement.textContent).toBe("First changed");
    const backwards = new win.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, cancelable: true });
    expect(trapFocus(backwards, root, doc)).toBe(true);
    expect(doc.activeElement.textContent).toBe("Last");
    expect(trapFocus(new win.KeyboardEvent("keydown", { key: "Tab", cancelable: true }), root, doc)).toBe(true);
    expect(doc.activeElement.textContent).toBe("First changed");
    root.remove();
    expect(reducedMotion(win)).toBe(true);
  });
});
