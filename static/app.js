const editors = {};
let activeLang = "html";
let currentTheme = "vs-light";

/* ================= MONACO LOAD ================= */
require.config({
  paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs" }
});

require(["vs/editor/editor.main"], () => init());

function init() {
  createEditors();

  document.querySelectorAll(".tab").forEach(tab => {
    tab.onclick = () => {
      document.querySelector(".tab.active").classList.remove("active");
      tab.classList.add("active");
      switchTab(tab.dataset.lang);
    };
  });

  document.getElementById("run-btn").onclick = runCode;
  document.getElementById("theme-toggle").onclick = toggleTheme;
}

/* ================= DEFAULT CODE ================= */
function getDefaultCode(lang) {
  return {
    html: "<h1>Hello World</h1>",
    css: "body { font-family: sans-serif; }",
    js: "console.log('Hello JS')",
    python: "print('Hello Python')"
  }[lang];
}

/* ================= CREATE EDITORS ================= */
function createEditors() {
  const container = document.getElementById("editor-container");
  container.innerHTML = "";

  ["html", "css", "js", "python"].forEach(lang => {
    const div = document.createElement("div");
    div.id = `editor-${lang}`;
    div.style.height = "100%";
    div.style.display = lang === activeLang ? "block" : "none";
    container.appendChild(div);

    editors[lang] = monaco.editor.create(div, {
      value: getDefaultCode(lang),
      language: lang === "js" ? "javascript" : lang,
      theme: currentTheme,
      automaticLayout: true
    });
  });
}

/* ================= TAB SWITCH ================= */
function switchTab(lang) {
  document.getElementById(`editor-${activeLang}`).style.display = "none";
  document.getElementById(`editor-${lang}`).style.display = "block";
  activeLang = lang;
  editors[lang].layout();
}

/* ================= THEME ================= */
function toggleTheme() {
  currentTheme = currentTheme === "vs-dark" ? "vs-light" : "vs-dark";
  monaco.editor.setTheme(currentTheme);
  document.body.classList.toggle("dark");
}

/* ================= RUN CODE ================= */
function runCode() {
  if (activeLang === "python") {
    runPython(editors.python.getValue());
  } else {
    const w = window.open();
    w.document.write(
      editors.html.getValue() +
      `<style>${editors.css.getValue()}</style>` +
      `<script>${editors.js.getValue()}<\/script>`
    );
    w.document.close();
  }
}

/* ================= PYTHON RUN ================= */
function runPython(code) {
  let output = "";

  Sk.configure({
    output: t => output += t,
    read: x => Sk.builtinFiles["files"][x]
  });

  Sk.misceval.asyncToPromise(() =>
    Sk.importMainWithBody("<stdin>", false, code, true)
  ).then(() => {
    const w = window.open();
    w.document.write(`<pre>${output}</pre>`);
  });
}
