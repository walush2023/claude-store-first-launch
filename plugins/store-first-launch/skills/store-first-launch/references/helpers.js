// Page helpers for javascript_tool. They define window.H.
// First page of a site (play.google.com, appstoreconnect.apple.com): paste this whole file once. It also keeps a
// copy in that site's localStorage, so on every later page the first line of the call is enough:
//   if (!window.H) eval(localStorage.getItem('sfl-helpers') || 'throw "paste helpers.js"');
// If that line throws (no copy yet, or the site's CSP blocks eval), paste the whole file again.
// Every `names` argument takes a string or an array of alternatives, so one call works for every console
// language: ["Save", "儲存"]. Labels for zh-TW consoles are in assets/i18n/zh-Hant.json (ui and console).
const sflInit = () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const vis = e => !!(e && (e.offsetParent !== null || e.getClientRects().length));
  const txt = e => (e.innerText || e.textContent || '').replace(/\b[a-z]+(?:_[a-z]+)+\b/g, '').replace(/[ \t]+/g, ' ').trim();
  const first = e => txt(e).split('\n')[0].trim();
  const arr = n => (Array.isArray(n) ? n : [n]).map(s => String(s).trim());
  const page = () => document.body.innerText;
  const isOn = e => e.getAttribute('aria-checked') === 'true' || e.getAttribute('aria-selected') === 'true' || e.classList.contains('checked') || !!(e.querySelector && e.querySelector('input:checked')) || (e.tagName === 'INPUT' && e.checked);
  const enabled = b => !!b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && !b.classList.contains('is-disabled');
  // The topmost open dialog, else the document. Scope searches to it so hidden page controls are not hit.
  const dlg = () => [...document.querySelectorAll('[role=dialog], [role=alertdialog], material-dialog, .modal')].filter(vis).pop() || document;
  // Material and React controls sometimes ignore el.click(): send the full pointer sequence.
  const realClick = e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, view: window, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) e.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, o)); };
  const match = (e, names) => { const f = first(e), a = txt(e), l = e.getAttribute('aria-label') || ''; return arr(names).some(n => f === n || l === n || a === n) || arr(names).some(n => n.length > 3 && (f.startsWith(n) || (f.length > 3 && n.startsWith(f)))); };
  const RADIO = 'material-radio, [role=radio], mat-radio-button, input[type=radio]';
  const CHECK = 'material-checkbox, [role=checkbox], mat-checkbox, input[type=checkbox]';
  const labelOf = e => { if (e.tagName === 'INPUT' && e.closest('label')) return e.closest('label'); if (e.id) { const l = document.querySelector(`label[for="${CSS.escape(e.id)}"]`); if (l) return l; } return e; };
  const findOpt = (sel, names, root = dlg()) => { const els = [...root.querySelectorAll(sel)].filter(e => vis(e) || vis(labelOf(e)));
    return els.find(e => match(labelOf(e), names) && arr(names).some(n => first(labelOf(e)) === n || (labelOf(e).getAttribute('aria-label') || '') === n)) || els.find(e => match(labelOf(e), names)); };
  // Set a radio / checkbox by its text; clicks only when the state differs, retries with realClick.
  const pick = async (names, { sel = RADIO, want = true, root } = {}) => {
    const e = findOpt(sel, names, root); if (!e) throw 'option not found: ' + arr(names).join(' / ');
    if (isOn(e) === want) return 'unchanged';
    labelOf(e).click(); await sleep(300); if (isOn(e) !== want) { realClick(labelOf(e)); await sleep(400); }
    if (isOn(e) !== want) throw 'option did not change: ' + arr(names)[0]; return 'set';
  };
  const check = (names, want = true, root) => pick(names, { sel: CHECK, want, root });
  // Text field by its label, aria-label, placeholder, debug-id or id.
  const field = (names, root = dlg()) => { const els = [...root.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea, select')].filter(vis);
    const ns = arr(names); return els.find(e => { const ids = [e.id, e.name, e.getAttribute('debug-id'), e.closest('[debug-id]')?.getAttribute('debug-id'), e.getAttribute('aria-label'), e.placeholder,
      e.labels && e.labels[0] && txt(e.labels[0]), e.getAttribute('aria-labelledby') && txt(document.getElementById(e.getAttribute('aria-labelledby').split(' ')[0]) || document.body).slice(0, 200)];
      return ids.some(v => v && ns.some(n => v === n || (n.length > 3 && v.startsWith(n)))); })
      || (() => { const lab = [...root.querySelectorAll('label, .label, [class*=label]')].filter(vis).find(l => match(l, ns)); return lab && (lab.querySelector('input, textarea, select') || lab.parentElement.querySelector('input, textarea, select')); })(); };
  // Plain `.value =` does not stick in Angular/React forms: use the native setter plus input/change events.
  const setv = (el, v) => { const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    el.focus(); Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.blur(); };
  const fill = (names, v, root) => { const e = field(names, root); if (!e) throw 'field not found: ' + arr(names)[0];
    if (e.tagName === 'SELECT') { const o = [...e.options].find(o => arr(v).includes(o.text.trim()) || arr(v).includes(o.value)); if (!o) throw 'select option not found: ' + v; if (e.value === o.value) return 'unchanged'; setv(e, o.value); return 'set'; }
    if (e.value === v) return 'unchanged'; setv(e, v); return 'set'; };
  // Material / ARIA dropdown: open the one whose label or current text matches, then click the option.
  const choose = async (dropNames, optNames, root = dlg()) => {
    const drops = [...root.querySelectorAll('material-dropdown-select, material-select, [role=combobox], [aria-haspopup=listbox], [aria-haspopup=true], mat-select, select')].filter(vis);
    const d = drops.find(d => match(d, dropNames) || arr(dropNames).some(n => (d.getAttribute('aria-label') || '').startsWith(n) || txt(d.closest('div')?.parentElement || d).startsWith(n)));
    if (!d) throw 'dropdown not found: ' + arr(dropNames)[0];
    if (d.tagName === 'SELECT') return fill(d.id || d.name, optNames);
    if (arr(optNames).includes(first(d))) return 'unchanged';
    realClick(d.querySelector('[role=button], button, .button') || d); await sleep(600);
    const opts = [...document.querySelectorAll('[role=option], [role=menuitem], [role=menuitemradio], material-select-dropdown-item, material-select-item, mat-option')].filter(vis);
    const o = opts.find(o => arr(optNames).includes(first(o))) || opts.find(o => match(o, optNames));
    if (!o) { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); throw 'dropdown option not found: ' + arr(optNames)[0] + ' (seen: ' + opts.slice(0, 15).map(first).join(' | ') + ')'; }
    realClick(o); await sleep(500); return 'set';
  };
  const btns = (names, root = document) => [...root.querySelectorAll('button, [role=button], a[role=link], material-button')].filter(b => vis(b) && match(b, names));
  const press = async (names, root = dlg()) => { const b = btns(names, root).filter(enabled).pop(); if (!b) return false; b.click(); await sleep(900); return true; };
  const waitFor = async (re, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (re.test(page())) return true; await sleep(400); } return false; };
  const waitGone = async (re, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (!re.test(page())) return true; await sleep(400); } return false; };
  const unanswered = (root = dlg()) => [...root.querySelectorAll('material-radio-group, [role=radiogroup]')].filter(g => vis(g) && ![...g.querySelectorAll(RADIO)].some(isOn)).map(g => txt(g).slice(0, 100));
  const alerts = () => [...document.querySelectorAll('[role=alert], .error, .error-text, [class*=error]')].filter(vis).map(txt).filter(Boolean).slice(0, 5);
  // A compact view of the page (or open dialog): headings, alerts, fields with values, choices with state,
  // enabled buttons. Use it instead of get_page_text; it is usually 10-20x smaller.
  const snap = (root = dlg(), max = 3500) => { const out = [], seen = new Set(), put = s => { s = s.replace(/\s+/g, ' ').trim(); if (s && !seen.has(s)) { seen.add(s); out.push(s); } };
    put('URL ' + location.pathname + (root !== document ? '  [dialog]' : ''));
    alerts().forEach(a => put('! ' + a.slice(0, 160)));
    for (const e of root.querySelectorAll('h1, h2, h3, [role=heading], ' + RADIO + ', ' + CHECK + ', input, textarea, select, material-dropdown-select, [role=combobox], button, [role=button]')) {
      if (!vis(e) && !(e.tagName === 'INPUT' && vis(labelOf(e)))) continue;
      const t = e.tagName, role = e.getAttribute('role') || '';
      if (/^H\d$/.test(t) || role === 'heading') put('# ' + first(e).slice(0, 100));
      else if (e.matches(RADIO)) put((isOn(e) ? '(o) ' : '( ) ') + first(labelOf(e)).slice(0, 90));
      else if (e.matches(CHECK)) put((isOn(e) ? '[x] ' : '[ ] ') + first(labelOf(e)).slice(0, 90));
      else if (t === 'SELECT') put('select ' + (e.id || e.name) + ' = ' + (e.selectedOptions[0]?.text || ''));
      else if (t === 'INPUT' || t === 'TEXTAREA') { const n = (e.labels && e.labels[0] && first(e.labels[0])) || e.getAttribute('aria-label') || e.getAttribute('debug-id') || e.closest('[debug-id]')?.getAttribute('debug-id') || e.placeholder || e.id || e.name; put('field ' + String(n).slice(0, 60) + ' = "' + e.value.slice(0, 80) + '"'); }
      else if (t === 'MATERIAL-DROPDOWN-SELECT' || role === 'combobox') put('dropdown ' + (e.getAttribute('aria-label') || '') + ' = ' + first(e).slice(0, 60));
      else if (!e.closest('material-radio, material-checkbox, material-dropdown-select, [role=combobox]')) { const n = first(e) || e.getAttribute('aria-label') || ''; if (n && n.length < 50) put((enabled(e) ? 'btn ' : 'btn(off) ') + n); }
      if (out.join('\n').length > max) { out.push('… (cut; pass a root or larger max)'); break; } }
    return out.join('\n'); };
  // Long country/region lists: tick all (or only `only`), untick `exclude`. Names may be in any language.
  const regions = async ({ exclude = [], only = null, root = dlg() } = {}) => {
    const items = [...root.querySelectorAll(CHECK)].filter(e => (vis(e) || vis(labelOf(e))) && first(labelOf(e)));
    const all = items.find(e => /^(select all|all countries|全選|所有國家)/i.test(first(labelOf(e))));
    let changed = 0;
    for (const e of items) { if (e === all) continue; const n = first(labelOf(e)); const want = only ? arr(only).some(x => n.startsWith(x)) : !arr(exclude).some(x => n.startsWith(x));
      if (isOn(e) !== want) { labelOf(e).click(); changed++; if (changed % 25 === 0) await sleep(50); } }
    await sleep(300); const on = items.filter(e => e !== all && isOn(e)).length;
    return `ticked ${on} of ${items.length - (all ? 1 : 0)}, changed ${changed}`; };
  // Wrap work that may hang (ASC): returns 'timeout' instead of blocking the tool for 45 s.
  const run = (fn, ms = 20000) => Promise.race([Promise.resolve().then(fn), sleep(ms).then(() => 'timeout after ' + ms + ' ms')]);
  return { sleep, vis, txt, first, page, isOn, enabled, dlg, realClick, findOpt, pick, check, field, setv, fill, choose, btns, press, waitFor, waitGone, unanswered, alerts, snap, regions, run };
};
window.H = window.H || sflInit();
try { localStorage.setItem('sfl-helpers', 'window.H = window.H || (' + sflInit + ')();'); } catch (e) {}
'helpers ready';
