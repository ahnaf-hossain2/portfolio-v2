// Pause and play for the moving strip of languages (WCAG 2.2.2).

export function initMarquee() {
  const section = document.getElementById("marquee");
  const button = document.getElementById("marquee-toggle");
  if (!section || !button) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const label = button.querySelector(".marquee__toggle-text");
  button.hidden = false;
  button.addEventListener("click", () => {
    const paused = section.classList.toggle("is-paused");
    if (label) label.textContent = paused ? "Play animation" : "Pause animation";
  });
}
