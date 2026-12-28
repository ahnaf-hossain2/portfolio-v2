// The hero's one scroll moment: a single app window pulls apart into its
// screen, logic and data layers. Everything is arithmetic on scroll progress,
// so scrolling back up plays it in reverse. Without this file (or with reduced
// motion) the hero stays a normal static section; see hero.css.

const clamp = (v) => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

// Windows of progress, 0 = top of the hero, 1 = about to unpin.
const BEATS = {
  intro: [0.04, 0.24],   // name and intro lift away
  gather: [0.06, 0.34],  // the window moves to the centre
  split: [0.22, 0.66],   // the three layers separate
  verdict: [0.4, 0.58],  // "Screen, logic, data."
  wire: [0.62, 0.78],    // the connection draws
  packet: [0.72, 0.94],  // one record travels screen → logic → data
};

export function initHero() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wide = window.matchMedia("(min-width: 56rem)");

  const stage = hero.querySelector(".hero__stage");
  const name = hero.querySelector(".hero__name");
  const intro = hero.querySelector(".hero__intro");
  const verdict = hero.querySelector(".hero__verdict");
  const rig = hero.querySelector(".rig");
  const layers = [...hero.querySelectorAll(".layer")];
  const wire = hero.querySelector(".rig__wire");
  const packet = hero.querySelector(".rig__packet");
  const header = document.querySelector(".site-header");

  let geo = null;   // start and end position of each layer
  let pinTop = 0;
  let frame = 0;

  function clear() {
    [name, intro, verdict, ...layers].forEach((node) => node.removeAttribute("style"));
    geo = null;
  }

  function measure() {
    // Keep .hero--live on while re-measuring, so the page height (and the
    // reader's place further down) doesn't jump.
    clear();
    pinTop = header ? header.offsetHeight + 12 : 0;
    const height = window.innerHeight - pinTop;
    // Too short to hold the three layers legibly: keep the static layout.
    if (reduce.matches || height < (wide.matches ? 520 : 600)) {
      hero.classList.remove("hero--live");
      return;
    }

    document.documentElement.style.setProperty("--header-h", `${pinTop}px`);
    hero.classList.add("hero--live");

    const width = stage.clientWidth;
    const desktop = wide.matches;

    if (desktop) {
      // Size the name so it runs exactly edge to edge.
      name.style.fontSize = "100px";
      const span = [...name.children].reduce((r, word) => {
        const box = word.getBoundingClientRect();
        return [Math.min(r[0], box.left), Math.max(r[1], box.right)];
      }, [Infinity, -Infinity]);
      const size = Math.min(100 * width / (span[1] - span[0]), height * 0.22);
      name.style.fontSize = `${size}px`;
    }

    const bodyTop = name.offsetTop + name.offsetHeight + (desktop ? 40 : 16);
    hero.style.setProperty("--body-top", `${bodyTop}px`);

    let start, end, size;
    if (desktop) {
      const gap = Math.min(48, width * 0.035);
      const w = Math.min(368, (width - 2 * gap) / 3);
      const h = Math.min(440, height - 184);
      size = { w, h };
      hero.style.setProperty("--intro-w", `${width - w - 64}px`);
      // Closed: stacked on the right, the two back layers peeking out.
      const scale = Math.min(1, (height - bodyTop - 44) / h);
      const x = width - w * scale - 28;
      start = [0, 1, 2].map((i) => ({ x: x + i * 14, y: bodyTop + i * 14, s: scale }));
      // Open: three columns under the verdict.
      const left = (width - (3 * w + 2 * gap)) / 2;
      const top = Math.max(height * 0.2, (height - h) / 2 + 24);
      end = [0, 1, 2].map((i) => ({ x: left + i * (w + gap), y: Math.min(top, height - h - 16), s: 1 }));
    } else {
      const top = 64;
      const gap = 14;
      const h = Math.min(210, (height - top - 2 * gap - 12) / 3);
      size = { w: width, h };
      hero.style.setProperty("--layer-w", `${width}px`);
      hero.style.setProperty("--layer-h", `${h}px`);
      // Closed: one window below the intro.
      const y = bodyTop + intro.offsetHeight + 18;
      const s = Math.min(1, (height - y - 36) / h);
      start = [0, 1, 2].map((i) => ({ x: (width - width * s) / 2, y: y + i * 16, s: s * (1 - i * 0.04) }));
      start.forEach((p) => { p.x = (width - width * p.s) / 2; });
      end = [0, 1, 2].map((i) => ({ x: 0, y: top + i * (h + gap), s: 1 }));
    }
    hero.style.setProperty("--layer-w", `${size.w}px`);
    hero.style.setProperty("--layer-h", `${size.h}px`);

    // The connection runs through the gaps between the open layers.
    const d = [0, 1].map((i) => {
      const a = end[i], b = end[i + 1];
      if (desktop) {
        const y = a.y + size.h / 2;
        return `M${a.x + size.w} ${y}L${b.x} ${y}`;
      }
      return `M${width / 2} ${a.y + size.h}L${width / 2} ${b.y}`;
    }).join("");
    wire.setAttribute("d", d);
    geo = { start, end, desktop };
    render();
  }

  function render() {
    frame = 0;
    if (!geo) return;
    const rect = hero.getBoundingClientRect();
    const run = rect.height - (window.innerHeight - pinTop);
    const p = clamp((pinTop - rect.top) / Math.max(1, run));
    const beat = (key) => smooth(range(p, ...BEATS[key]));

    const out = beat("intro");
    for (const node of [name, intro]) {
      node.style.opacity = String(1 - out);
      node.style.transform = `translate3d(0, ${-out * (node === name ? 48 : 80)}px, 0)`;
      node.style.visibility = out > 0.99 ? "hidden" : "";
    }

    const gather = beat("gather");
    const split = beat("split");
    // The layers turn away while they separate, then settle flat to be read.
    const tilt = Math.sin(Math.PI * split) * (geo.desktop ? -22 : 16);
    layers.forEach((layer, i) => {
      const a = geo.start[i], b = geo.end[i];
      // Gather first, then separate: outwards from the middle on wide screens,
      // downwards from the top on phones.
      const mid = geo.end[geo.desktop ? 1 : 0];
      const hx = mix(a.x, geo.desktop ? mid.x + i * 14 : a.x, gather);
      const hy = mix(a.y, mid.y + i * 12, gather);
      const s = mix(a.s, b.s, gather);
      const x = mix(hx, b.x, split);
      const y = mix(hy, b.y, split);
      const turn = geo.desktop ? `rotateY(${tilt}deg)` : `rotateX(${tilt}deg)`;
      layer.style.transform = `translate3d(${x}px, ${y}px, 0) perspective(1400px) ${turn} scale(${s})`;
    });

    const say = beat("verdict");
    verdict.style.opacity = String(say);
    verdict.style.transform = `translate3d(0, ${(1 - say) * 24}px, 0)`;

    const drawn = beat("wire");
    wire.style.strokeDashoffset = String(1 - drawn);
    wire.style.opacity = drawn > 0 ? "1" : "0";
    const t = range(p, ...BEATS.packet);
    if (t > 0 && t < 1) {
      const point = wire.getPointAtLength(t * wire.getTotalLength());
      packet.setAttribute("cx", point.x);
      packet.setAttribute("cy", point.y);
      packet.style.opacity = "1";
    } else {
      packet.style.opacity = "0";
    }
  }

  const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
  window.addEventListener("scroll", schedule, { passive: true });

  // Tabbing back to a link that has scrolled away brings the intro back.
  intro.addEventListener("focusin", () => {
    if (geo && Number(intro.style.opacity) < 0.6) window.scrollTo({ top: 0 });
  });

  // Re-measure when the width changes; ignore phone toolbars resizing the height.
  let lastWidth = window.innerWidth;
  let lastHeight = window.innerHeight;
  window.addEventListener("resize", () => {
    const toolbar = window.innerWidth === lastWidth && Math.abs(window.innerHeight - lastHeight) < 120;
    if (toolbar) return schedule();
    lastWidth = window.innerWidth;
    lastHeight = window.innerHeight;
    measure();
  });
  reduce.addEventListener("change", measure);

  measure();
  document.fonts?.ready.then(measure);
}
