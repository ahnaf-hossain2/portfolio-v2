// Entry point. Each feature is its own module and starts on its own, so one
// failing feature never stops the others. The page works without any of them.

import { initTheme } from "./theme.js";
import { initPage } from "./page.js";
import { initMarquee } from "./marquee.js";
import { initPortrait } from "./portrait.js";
import { initTerminal } from "./terminal.js";
import { initContact } from "./contact.js";
import { initTaskflowDemo } from "./taskflow-demo.js";

const start = (name, fn) => {
  try { fn(); } catch (error) { console.error(`Could not start ${name}`, error); }
};

start("theme", initTheme);
start("page", initPage);
start("marquee", initMarquee);
start("portrait", initPortrait);
start("terminal", initTerminal);
start("contact", initContact);
start("TaskFlow demo", initTaskflowDemo);
