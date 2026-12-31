// The hero portrait, drawn from code characters on a canvas.
// The grid of brightness levels comes from portrait-data.js. The photo stays in
// the page underneath: it shows without JavaScript and through the toggle.
//
// Motion is limited to one thing: on load the characters decode into the face,
// and on a mouse the characters near the pointer light up. Both are skipped when
// the visitor prefers reduced motion.

import { PORTRAIT } from "./portrait-data.js";

// Glyphs for each brightness level, from empty to dense.
const GLYPHS = ["", ".,`", ":;'", "-~=", "/\\|", "()[]", "<>*+", "{}&%", "#$@", "01#@"];
const SCRAMBLE = "01{}<>/;#=+*&";
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

export function initPortrait() {
  const figure = document.getElementById("portrait");
  const canvas = document.getElementById("portrait-canvas");
  const toggle = document.getElementById("portrait-switch");
  if (!figure || !canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { cols, rows, cells } = PORTRAIT;
  const count = cols * rows;
  const level = new Uint8Array(count);
  const glyph = new Array(count);
  const byLevel = Array.from({ length: 10 }, () => []);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const l = cells[r].charCodeAt(c) - 48;
      level[i] = l;
      const set = GLYPHS[l];
      glyph[i] = set ? set[(i * 2654435761 >>> 0) % set.length] : "";
      if (l > 0) byLevel[l].push(i);
    }
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");

  let w = 0, h = 0, cellW = 0, cellH = 0, dpr = 1;
  let colors = [];
  let introDone = false;
  let introStart = 0;
  let revealAt = null;
  let introLast = 0;

  const readColors = () => {
    // The figure inherits var(--ink), so its computed colour is the current ink.
    const m = getComputedStyle(figure).color.match(/[\d.]+/g) || [242, 242, 239];
    const [r, g, b] = m.map(Number);
    colors = Array.from({ length: 10 }, (_, l) => `rgba(${r}, ${g}, ${b}, ${l === 0 ? 0 : (0.26 + 0.74 * Math.pow(l / 9, 0.9)).toFixed(3)})`);
  };

  const measure = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return false;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellW = w / cols;
    cellH = h / rows;
    ctx.font = `${(cellH * 0.95).toFixed(2)}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    return true;
  };

  const put = (i, l, ch) => {
    const c = i % cols;
    const r = (i / cols) | 0;
    ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
  };

  const drawAll = (now) => {
    ctx.clearRect(0, 0, w, h);
    for (let l = 1; l < 10; l++) {
      ctx.fillStyle = colors[l];
      const list = byLevel[l];
      for (let k = 0; k < list.length; k++) {
        const i = list[k];
        const decoding = revealAt && now < revealAt[i];
        put(i, l, decoding ? SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0] : glyph[i]);
      }
    }
  };

  // Redraw one rectangle of cells, lighting the ones near the pointer.
  const RADIUS = 9;
  let last = null;
  const drawRegion = (c0, r0, c1, r1, pc, pr) => {
    c0 = Math.max(0, c0 - 1); r0 = Math.max(0, r0 - 1);
    c1 = Math.min(cols - 1, c1 + 1); r1 = Math.min(rows - 1, r1 + 1);
    ctx.clearRect(c0 * cellW, r0 * cellH, (c1 - c0 + 1) * cellW, (r1 - r0 + 1) * cellH);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const i = r * cols + c;
        let l = level[i];
        let ch = glyph[i];
        if (pc !== null) {
          const d = Math.hypot((c - pc) * 0.6, r - pr);
          const f = Math.max(0, 1 - d / RADIUS);
          if (f > 0) {
            l = Math.min(9, l + Math.round(f * 5));
            if (f > 0.3 && l > 0) {
              const set = GLYPHS[l];
              ch = set[(Math.random() * set.length) | 0];
            }
          }
        }
        if (l > 0 && ch) {
          ctx.fillStyle = colors[l];
          ctx.fillText(ch, (c + 0.5) * cellW, (r + 0.5) * cellH);
        }
      }
    }
  };

  const onMove = (() => {
    let pending = null;
    let raf = 0;
    const flush = () => {
      raf = 0;
      if (!pending || !introDone) return;
      const rect = canvas.getBoundingClientRect();
      const pc = ((pending.x - rect.left) / rect.width) * cols;
      const pr = ((pending.y - rect.top) / rect.height) * rows;
      const box = [Math.floor(pc - RADIUS), Math.floor(pr - RADIUS), Math.ceil(pc + RADIUS), Math.ceil(pr + RADIUS)];
      const [a, b, c, d] = last ? [Math.min(box[0], last[0]), Math.min(box[1], last[1]), Math.max(box[2], last[2]), Math.max(box[3], last[3])] : box;
      drawRegion(a, b, c, d, pc, pr);
      last = box;
    };
    return (event) => {
      pending = { x: event.clientX, y: event.clientY };
      if (!raf) raf = requestAnimationFrame(flush);
    };
  })();

  const onLeave = () => {
    if (!last || !introDone) return;
    drawRegion(last[0], last[1], last[2], last[3], null, null);
    last = null;
  };

  const runIntro = () => {
    // Cells nearest the face settle first; the edges follow.
    revealAt = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const c = (i % cols) / cols;
      const r = ((i / cols) | 0) / rows;
      const d = Math.hypot((c - 0.5) / 0.5, (r - 0.42) / 0.6);
      revealAt[i] = 250 + d * 1100 + Math.random() * 450;
    }
    introStart = performance.now();
    const frame = (t) => {
      const elapsed = t - introStart;
      if (t - introLast > 55) {
        introLast = t;
        drawAll(elapsed);
      }
      if (elapsed < 1900) requestAnimationFrame(frame);
      else { revealAt = null; introDone = true; drawAll(0); }
    };
    requestAnimationFrame(frame);
  };

  const redrawStatic = () => { if (introDone || reduced.matches) drawAll(0); };

  // Start
  readColors();
  canvas.hidden = false;
  if (!measure()) { canvas.hidden = true; return; }
  figure.classList.add("is-ascii");
  if (reduced.matches) { introDone = true; drawAll(0); }
  else runIntro();

  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      const showingAscii = figure.classList.toggle("is-ascii");
      toggle.setAttribute("aria-pressed", String(!showingAscii));
      toggle.textContent = showingAscii ? "Show photo" : "Show code portrait";
    });
  }

  if (!reduced.matches && finePointer.matches) {
    figure.addEventListener("pointermove", onMove);
    figure.addEventListener("pointerleave", onLeave);
  }

  if ("ResizeObserver" in window) {
    let timer;
    new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { if (measure()) redrawStatic(); }, 120);
    }).observe(canvas);
  }
  document.addEventListener("themechange", () => {
    // Wait for the theme transition to settle, then read the new ink colour.
    window.setTimeout(() => { readColors(); redrawStatic(); }, 520);
  });
}
