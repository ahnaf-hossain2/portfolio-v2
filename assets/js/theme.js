// Dark by default. The toggle switches to light and remembers the choice.

const root = document.documentElement;

export const isDark = () => root.getAttribute("data-theme") !== "light";

export function setTheme(next) {
  root.classList.add("theme-fade");
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) { /* storage can be blocked */ }
  document.dispatchEvent(new CustomEvent("themechange", { detail: next }));
  window.setTimeout(() => root.classList.remove("theme-fade"), 450);
}

export function initTheme() {
  const button = document.getElementById("theme-toggle");
  if (!button) return;

  const sync = () => {
    button.setAttribute("aria-pressed", String(isDark()));
    button.setAttribute("aria-label", isDark() ? "Dark theme. Switch to light." : "Light theme. Switch to dark.");
  };
  sync();
  button.addEventListener("click", () => setTheme(isDark() ? "light" : "dark"));
  document.addEventListener("themechange", sync);
}
