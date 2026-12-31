// Page chrome: scroll progress line, current-section highlight in the nav,
// the Dhaka clock and the footer year.

export function initPage() {
  const header = document.querySelector(".site-header");
  const links = [...document.querySelectorAll(".nav__link")];

  // Scroll progress
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    header?.style.setProperty("--progress", progress.toFixed(4));
  };
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  update();

  // Current section
  if ("IntersectionObserver" in window && links.length) {
    const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const visible = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
      let best = null;
      let bestRatio = 0;
      visible.forEach((ratio, id) => { if (ratio > bestRatio) { best = id; bestRatio = ratio; } });
      links.forEach((a) => {
        if (best && a === byId.get(best)) {
          a.setAttribute("aria-current", "location");
          // Keep the active link in view on the phone's scrolling nav strip.
          const strip = a.closest(".nav");
          if (strip && strip.scrollWidth > strip.clientWidth) {
            strip.scrollTo({ left: a.offsetLeft - strip.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
          }
        } else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.01, 0.25, 0.5, 1] });
    sections.forEach((s) => io.observe(s));
  }

  // Clock for Dhaka
  const clock = document.getElementById("dhaka-time");
  if (clock) {
    const format = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });
    const tick = () => { clock.textContent = format.format(new Date()); };
    tick();
    window.setInterval(tick, 30000);
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
}
