// Builds template.json, the blank questionnaire Claude fills in, from the questions in questionnaire.html
// so the two never drift apart.  Run: node make_template.js
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "questionnaire.html"), "utf8");
const src = html.slice(html.indexOf("<script>") + 8, html.indexOf("// ---- State ----"));
const { SECTIONS, TYPE_TABLES } = new Function(src + "; return { SECTIONS, TYPE_TABLES };")();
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
