// Small DOM utilities shared by the shell; no rendering or career decisions here.
export function reducedMotion(win = globalThis) {
  return Boolean(win.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export function captureFocus(root, doc = document) {
  const el = doc.activeElement;
  if (!el || !root.contains(el)) return null;
  const attrs = ["id", "data-act", "data-skill", "data-level", "data-step", "data-q", "data-i", "data-f", "data-focus", "data-circle", "data-role", "data-tag"];
  return { tag: el.tagName, attrs: attrs.filter(a => el.hasAttribute(a)).map(a => [a, el.getAttribute(a)]) };
}

export function restoreFocus(root, mark, doc = document) {
  if (!mark) return false;
  const el = [...root.querySelectorAll("button,input,select,textarea,a,[tabindex]")].find(candidate =>
    candidate.tagName === mark.tag && mark.attrs.length && mark.attrs.every(([a, v]) => candidate.getAttribute(a) === v));
  // A mount may deliberately focus the note input; do not steal that focus.
  if (root.contains(doc.activeElement) && doc.activeElement !== root) return true;
  (el || root).focus({ preventScroll: true });
  return Boolean(el);
}

export function setOverlay(layer, open, background) {
  layer.inert = !open;
  layer.classList.toggle("open", open);
  layer.setAttribute("aria-hidden", String(!open));
  if (open) {
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
  } else {
    layer.removeAttribute("role");
    layer.removeAttribute("aria-modal");
  }
  for (const node of background) if (node) node.inert = open;
}

export function trapFocus(event, layer, doc = document) {
  if (event.key !== "Tab" || !layer) return false;
  const focusable = [...layer.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
    .filter(el => !el.hidden && !el.closest("[hidden],[inert]"));
  if (!focusable.length) return false;
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && (doc.activeElement === first || !layer.contains(doc.activeElement))) {
    event.preventDefault(); last.focus(); return true;
  }
  if (!event.shiftKey && (doc.activeElement === last || !layer.contains(doc.activeElement))) {
    event.preventDefault(); first.focus(); return true;
  }
  return false;
}
