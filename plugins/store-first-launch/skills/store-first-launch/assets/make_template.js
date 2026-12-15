// Run after changing questions or translations:  node make_template.js
// 1. Copies i18n/*.json into questionnaire.html (between /*I18N*/ and /*END*/) and lists untranslated texts.
// 2. Builds template.json, the blank questionnaire Claude fills in, so the two never drift apart.
const fs = require("fs");
const path = require("path");

const qPath = path.join(__dirname, "questionnaire.html");
let html = fs.readFileSync(qPath, "utf8");
const src = html.slice(html.indexOf("<script>") + 8, html.indexOf("// ---- Languages ----"));
const { SECTIONS, TYPE_TABLES } = new Function(src + "; return { SECTIONS, TYPE_TABLES };")();

// ---- Translations ----
const texts = new Set();
const addT = s => s && texts.add(s);
for (const s of SECTIONS) { addT(s.title); for (const i of s.items) {
  addT(i.q); addT(i.note); (i.options || []).forEach(addT);
  if (i.groups) for (const [g, o] of Object.entries(i.groups)) { addT(g); o.forEach(addT); } } }
for (const t of Object.values(TYPE_TABLES)) {
  for (const [g, names] of Object.entries(t.types)) { addT(g); names.forEach(addT); }
  for (const c of t.cols) { addT(c[1]); c[3].forEach(addT); } }
for (const m of html.matchAll(/data-t>([\s\S]*?)<\/(?:p|h1|button)>/g)) addT(m[1]);
for (const m of html.matchAll(/\bT\("((?:[^"\\]|\\.)*)"/g)) addT(JSON.parse('"' + m[1] + '"'));
const I18N = {};
const dir = path.join(__dirname, "i18n");
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json")) : []) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const code = f.replace(/\.json$/, "");
  I18N[code] = { name: d.name, ui: d.ui };
  const missing = [...texts].filter(t => !(t in d.ui));
  console.log(`i18n/${f}: ${texts.size - missing.length}/${texts.size} translated` + (missing.length ? "\n  missing: " + missing.join("\n  missing: ") : ""));
}
html = html.replace(/\/\*I18N\*\/[\s\S]*?\/\*END\*\//, () => "/*I18N*/" + JSON.stringify(I18N) + "/*END*/");
fs.writeFileSync(qPath, html);

const ALL = SECTIONS.flatMap(s => s.items);

const KIND = { radio: "single choice", select: "single choice", check: "multiple choice", text: "text", textarea: "text", url: "url", email: "email", tel: "phone" };

function onlyIf(item) {
  if (!item.when) return undefined;
  const [dep, want] = item.when;
  const q = ALL.find(i => i.id === dep).q;
  return want.startsWith("*") ? `when "${q}" includes any account creation method` : `when "${q}" is "${want}"`;
}

const questions = [];
for (const s of SECTIONS) for (const item of s.items) {
  const q = { id: item.id, section: s.title, question: item.q };
  if (TYPE_TABLES[item.type]) {
    const t = TYPE_TABLES[item.type];
    q.kind = "data type table";
    q.data_types = Object.values(t.types).flat();
    q.columns = Object.fromEntries(t.cols.map(([key, , kind, opts]) => [key, { kind: kind === "radio" ? "single choice" : "multiple choice", options: opts }]));
    q.answer_format = "{ \"<data type>\": { \"<column>\": value, ... } }, listing only the data types collected";
  } else {
    q.kind = KIND[item.type];
    const opts = item.options || (item.groups && Object.values(item.groups).flat());
    if (opts) q.options = opts;
    if (item.exclusive) q.exclusive_option = item.exclusive;
  }
  if (item.max) q.max_chars = item.max;
  if (item.note) q.note = item.note;
  q.required = !item.optional;
  const cond = onlyIf(item);
  if (cond) q.only_if = cond;
  q.answer = null;
  questions.push(q);
}

const out = {
  format: "store-first-launch-questionnaire/1",
  about: [
    "Blank first-launch questionnaire. Fill only answer; leave the other fields as they are.",
    "Single choice: answer is one string from options, copied exactly. Multiple choice: an array of strings. Text, url, email, phone: a string.",
    "Questions with only_if are answered only when the condition holds; otherwise keep null. Questions with required false may stay null.",
    "If you do not know an answer, keep null. Do not guess.",
    "Check a filled file by loading it with Open JSON in questionnaire.html; red boxes are missing answers.",
  ],
  app: "",
  answers: questions,
};
fs.writeFileSync(path.join(__dirname, "template.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`template.json: ${questions.length} questions`);
