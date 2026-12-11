// Paste at the top of a javascript_tool call, inside: await (async () => { <helpers> <your code> })();
// Then write a few lines for the page in front of you and `return` a short string.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const vis = e => !!(e && (e.offsetParent !== null || e.getClientRects().length));
const txt = e => (e.innerText || '').trim();
const first = e => txt(e).split('\n')[0].trim();
const page = () => document.body.innerText;
const isOn = e => e.getAttribute('aria-checked') === 'true' || !!(e.querySelector && e.querySelector('input:checked')) || (e.tagName === 'INPUT' && e.checked);
// Plain `.value =` does not stick in Angular/React forms: use the native setter plus input/change events.
const setv = (el, v) => {
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  el.focus(); Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
  el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); el.blur();
};
// Play Material radios/checkboxes: find by the first line of their text, click only if the state differs.
const findOpt = (sel, t, root = document) => { const els = [...root.querySelectorAll(sel)].filter(vis);
  return els.find(e => first(e) === t) || els.find(e => { const f = first(e); return f && (f.startsWith(t) || t.startsWith(f)); }); };
const pick = async (t, sel = 'material-radio', want = true) => { const e = findOpt(sel, t);
  if (!e) throw 'option not found: ' + t; if (isOn(e) !== want) { e.click(); await sleep(400); } };
const btns = names => [...document.querySelectorAll('button, [role=button]')].filter(b => vis(b) && names.includes(txt(b)));
const enabled = b => !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true';
const press = async (...names) => { const b = btns(names).filter(enabled).pop(); if (!b) return false; b.click(); await sleep(900); return true; };
const waitFor = async (re, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (re.test(page())) return true; await sleep(500); } return false; };
const unanswered = () => [...document.querySelectorAll('material-radio-group')].filter(g => vis(g) && ![...g.querySelectorAll('material-radio')].some(isOn)).map(g => txt(g).slice(0, 100));
