// A small command line for the page. Everything it prints is written with
// textContent and fixed links, so nothing a visitor types is ever inserted as HTML.

import { setTheme, isDark } from "./theme.js";

const EMAIL = "ahnafdhk22@gmail.com";
const GITHUB = "https://github.com/ahnaf-hossain2";
const LINKEDIN = "https://www.linkedin.com/in/md-ahnaf-hossain-405363339/";

// A line is a string, or a list of pieces: plain strings and { text, href } links.
const link = (text, href) => ({ text, href });

const PROJECTS = [
  ["TaskFlow Client-Server", "Python and PyQt6 task manager with an admin server and clients over TCP sockets.", "https://github.com/ahnaf-hossain2/TaskFlow-Client-Server"],
  ["Food Safety Application", "C# Windows Forms app on SQL Server for food items, additives, complaints and incidents.", "https://github.com/ahnaf-hossain2/Food-Safety-Application"],
  ["GYM Member Management", "Java Swing app to add, update, delete and search gym members, saved to a file.", "https://github.com/ahnaf-hossain2/GYM-Member-Management-Java"],
];

const COMMANDS = {
  help: () => [
    "Commands:",
    "  about      who I am",
    "  projects   featured projects",
    "  skills     languages and tools",
    "  contact    how to reach me",
    "  resume     education",
    "  github     my GitHub profile",
    "  linkedin   my LinkedIn profile",
    "  theme      dark or light",
    "  clear      empty the screen",
  ],
  about: () => [
    "Ahnaf Hossain, Software Developer and CSE student in Dhaka, Bangladesh.",
    "I build Python tools and desktop applications, and I'm open to freelance work.",
  ],
  whoami: () => ["ahnaf, a software developer who likes turning a problem into a working program."],
  projects: () => PROJECTS.flatMap(([name, text, href]) => [name, "  " + text, ["  ", link(href, href)], ""]).slice(0, -1),
  skills: () => [
    "Languages   Python, C++, Java, C#",
    "Web         HTML, CSS, JavaScript",
    "Libraries   PyQt6, Windows Forms, Java Swing, Tkinter, Pillow",
    "Databases   SQL Server, SQL",
    "Tools       Git and GitHub, Visual Studio, SQL Server Management Studio, VS Code",
  ],
  contact: () => [
    ["Email      ", link(EMAIL, "mailto:" + EMAIL)],
    ["GitHub     ", link(GITHUB, GITHUB)],
    ["LinkedIn   ", link(LINKEDIN, LINKEDIN)],
  ],
  hire: () => ["Email " + EMAIL + " with what you need built and when you need it."],
  resume: () => [
    "BSc in Computer Science and Engineering, American International University-Bangladesh (2024 to 2028, expected).",
    ["The resume PDF is coming soon. See ", link("the Resume section", "#resume"), " for now."],
  ],
  github: () => [["", link(GITHUB, GITHUB)]],
  linkedin: () => [["", link(LINKEDIN, LINKEDIN)]],
  hello: () => ["Hello, world."],
  ls: () => ["projects  skills  contact  resume"],
};

export function initTerminal() {
  const term = document.getElementById("term");
  const screen = document.getElementById("term-screen");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-input");
  const chips = document.getElementById("term-chips");
  if (!term || !screen || !form || !input) return;

  term.hidden = false;
  if (chips) chips.hidden = false;

  const history = [];
  let cursor = 0;

  const addLine = (content, cls) => {
    const p = document.createElement("p");
    p.className = "term__line" + (cls ? " " + cls : "");
    const pieces = Array.isArray(content) ? content : [content];
    pieces.forEach((piece) => {
      if (typeof piece === "string") p.append(document.createTextNode(piece));
      else {
        const a = document.createElement("a");
        a.textContent = piece.text;
        a.href = piece.href;
        if (/^https?:/.test(piece.href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
        p.append(a);
      }
    });
    if (!p.textContent) p.textContent = "\u00a0";
    screen.append(p);
  };

  const scrollDown = () => { screen.scrollTop = screen.scrollHeight; };

  const run = (raw) => {
    const text = raw.trim().replace(/\s+/g, " ");
    addLine("ahnaf@portfolio:~$ " + text, "term__line--cmd");
    if (!text) return;
    const [name, ...args] = text.toLowerCase().split(" ");

    if (name === "clear") { screen.textContent = ""; return; }
    if (name === "theme") {
      const want = args[0];
      if (want === "dark" || want === "light") {
        setTheme(want);
        addLine(`Switched to the ${want} theme.`);
      } else {
        addLine("Use: theme dark, or theme light. The current theme is " + (isDark() ? "dark." : "light."), "term__line--dim");
      }
      return;
    }
    const command = COMMANDS[name];
    if (command) command().forEach((line) => addLine(line));
    else addLine(`command not found: ${name.slice(0, 40)}. Type help to see what I know.`, "term__line--dim");
  };

  const submit = (value) => {
    run(value);
    if (value.trim()) { history.push(value); }
    cursor = history.length;
    scrollDown();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (cursor > 0) { cursor -= 1; input.value = history[cursor]; }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (cursor < history.length - 1) { cursor += 1; input.value = history[cursor]; }
      else { cursor = history.length; input.value = ""; }
    } else if (event.key === "Tab" && input.value && !input.value.includes(" ")) {
      const matches = [...Object.keys(COMMANDS), "clear", "theme"].filter((c) => c.startsWith(input.value.toLowerCase()));
      if (matches.length === 1) { event.preventDefault(); input.value = matches[0]; }
    } else if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      screen.textContent = "";
    }
  });

  screen.addEventListener("click", () => {
    if (!window.getSelection().toString()) input.focus({ preventScroll: true });
  });

  chips?.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-cmd]");
    if (!chip) return;
    submit(chip.dataset.cmd);
  });

  // Keep the theme chip honest.
  const themeChip = chips?.querySelector('[data-cmd^="theme"]');
  const syncChip = () => {
    if (!themeChip) return;
    const next = isDark() ? "theme light" : "theme dark";
    themeChip.dataset.cmd = next;
    themeChip.textContent = next;
  };
  syncChip();
  document.addEventListener("themechange", syncChip);

  addLine("Ahnaf Hossain's terminal. Type a command, or tap one below.", "term__line--dim");
  addLine("ahnaf@portfolio:~$ help", "term__line--cmd");
  COMMANDS.help().forEach((line) => addLine(line));
}
