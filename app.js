'use strict';
/* رحلتي — النواة: الحالة، التنقل، شاشة اليوم */

const KEY = 'masar.v1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => (p || 'id') + '-' + Math.random().toString(36).slice(2, 9);
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseD = s => { const a = String(s).split('-').map(Number); return new Date(a[0], (a[1] || 1) - 1, a[2] || 1); };
const today = () => dstr(new Date());
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const DOW = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const DOWS = ['أحد', 'اثنين', 'ثلاث', 'أربع', 'خميس', 'جمعة', 'سبت'];
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const fmtDate = s => { const d = parseD(s); return DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; };
const fmtShort = s => { const d = parseD(s); return d.getDate() + ' ' + MON[d.getMonth()]; };

/* ---------------- الحالة ---------------- */
function blank() {
  return { version: 1, onboarded: false, profile: { name: '' }, plans: [], items: [], tasks: [], goals: [], planner: {}, activity: {}, settings: { reminder: { enabled: false, time: '08:00', lastFired: '' }, sync: { code: '', token: '', keyPhrase: '', lastPush: 0, lastPull: 0, auto: true } } };
}
let S = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const o = JSON.parse(raw);
    return Object.assign(blank(), o);
  } catch (e) { return blank(); }
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    if (window.onStateSaved) window.onStateSaved();
  } catch (e) { toast('مش قادر أحفظ البيانات'); }
}

/* ---------------- مساعدات الكامبات ---------------- */
const tplOf = it => (window.templateById ? window.templateById(it.templateId) : null);
function tasksForDay(tpl, dayIndex) {
  if (!tpl || !tpl.weeks || !tpl.weeks.length) return [];
  const w = tpl.weeks[Math.min(Math.floor(dayIndex / 7), tpl.weeks.length - 1)];
  return (w && w.tasks) || [];
}
function weekTitle(tpl, dayIndex) {
  if (!tpl || !tpl.weeks || !tpl.weeks.length) return '';
  const w = tpl.weeks[Math.min(Math.floor(dayIndex / 7), tpl.weeks.length - 1)];
  return (w && w.title) || '';
}
function activeOn(it, date) {
  const tpl = tplOf(it);
  if (!tpl) return false;
  const i = diffDays(it.start, date);
  if (i < 0 || i >= it.days) return false;
  if (tpl.onlyWeekday != null && parseD(date).getDay() !== tpl.onlyWeekday) return false;
  return true;
}
function itemDone(it, dayIndex, taskId) { return !!(it.done && it.done[dayIndex + ':' + taskId]); }
function itemDayStats(it, date) {
  const tpl = tplOf(it);
  const total = Math.max(0, Math.min(diffDays(it.start, date), it.days - 1));
  let checks = 0, done = 0;
  for (let d = 0; d <= total; d++) {
    const tasks = tasksForDay(tpl, d);
    if (tpl.onlyWeekday != null && parseD(addDays(it.start, d)).getDay() !== tpl.onlyWeekday) continue;
    tasks.forEach(t => { checks++; if (itemDone(it, d, t.id)) done++; });
  }
  return { done, checks, pct: checks ? Math.round((done / checks) * 100) : 0 };
}
function itemPercent(it) { return itemDayStats(it, today()).pct; }
function activeItems(date) {
  return S.items.filter(it => activeOn(it, date));
}
function dayTasks(date) {
  const out = [];
  activeItems(date).forEach(it => {
    const tpl = tplOf(it);
    const di = diffDays(it.start, date);
    tasksForDay(tpl, di).forEach(t => {
      out.push({ it, tpl, dayIndex: di, task: t, done: itemDone(it, di, t.id) });
    });
  });
  return out;
}
function markActivity(date) {
  S.activity[date] = (S.activity[date] || 0) + 1;
}
function streak() {
  let n = 0, d = today();
  if (!S.activity[d]) d = addDays(d, -1);
  while (S.activity[d]) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------------- تنبيه وشيت ---------------- */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}
function openSheet(html) {
  $('#sheetBody').innerHTML = '<div class="sheet-grip"></div>' + html;
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  $('#sheet').hidden = true;
  $('#sheetBody').innerHTML = '';
  document.body.style.overflow = '';
}

/* ---------------- عناصر واجهة مشتركة ---------------- */
function ringSVG(pct, size, stroke) {
  const s = size || 76, r = (s - 8) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '">' +
    '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" stroke="rgba(255,255,255,.28)" stroke-width="' + (stroke || 7) + '" fill="none"/>' +
    '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" stroke="#fff" stroke-width="' + (stroke || 7) + '" fill="none" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/></svg>';
}
function bar(pct, ok) {
  return '<div class="bar' + (ok ? ' ok' : '') + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>';
}
function checkBtn(act, id, done, extra) {
  return '<button class="check" data-act="' + act + '" data-id="' + esc(id) + '"' + (extra || '') +
    ' aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + (done ? 'اتعمل' : 'لسه') + '">' +
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg></button>';
}

/* ---------------- التنقل ---------------- */
const ui = { view: 'today', planId: null, plannerDate: today(), taskFilter: 'today', catalogKind: 'all', goalId: null };

function go(view, opts) {
  ui.view = view;
  if (opts) Object.assign(ui, opts);
  render();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
function render() {
  const v = $('#view');
  if (ui.catalog) v.innerHTML = viewCatalog(ui.catalog.kind, ui.catalog.planId);
  else if (ui.view === 'today') v.innerHTML = viewToday();
  else if (ui.view === 'plans') v.innerHTML = ui.planId ? viewPlanDetail(ui.planId) : viewPlans();
  else if (ui.view === 'tasks') v.innerHTML = viewTasks();
  else if (ui.view === 'planner') v.innerHTML = viewPlanner();
  else if (ui.view === 'goals') v.innerHTML = viewGoals();
  $$('.tab').forEach(t => {
    if (t.dataset.view === ui.view) t.setAttribute('aria-current', 'page');
    else t.removeAttribute('aria-current');
  });
  const d = new Date();
  $('#todayLabel').textContent = DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
}

/* ---------------- شاشة اليوم ---------------- */
function viewToday() {
  const date = today();
  const rows = dayTasks(date);
  const doneCount = rows.filter(r => r.done).length;
  const pct = rows.length ? Math.round((doneCount / rows.length) * 100) : 0;
  const myTasks = S.tasks.filter(t => !t.done && (!t.due || t.due <= date));
  const blocks = ((S.planner[date] || {}).blocks) || [];
  const name = (S.profile.name || '').trim();
  const st = streak();

  let h = '';
  h += '<section class="hero"><div class="ring">' + ringSVG(pct) +
    '<div class="ring-label">' + pct + '%</div></div><div style="flex:1;min-width:0">' +
    '<h2>' + (name ? 'أهلاً ' + esc(name) : 'أهلاً بيك') + '</h2>' +
    '<p>' + (rows.length ? (doneCount + ' من ' + rows.length + ' مهمة خلصت النهاردة') : 'مفيش مهام مجدولة النهاردة — ابدأ بخطة') + '</p>' +
    '<div class="hero-meta"><span class="ghost-chip">' + window.iconSVG('flame', 13) + ' ' + st + ' يوم متتابع</span>' +
    '<span class="ghost-chip">' + (activeItems(date).length) + ' نشاط شغّال</span></div></div></section>';

  if (!S.plans.length && !S.items.length) {
    h += '<div class="section"><div class="card"><div class="empty"><div class="em" style="color:#B4B9CB">' + window.iconSVG('compass', 34) + '</div>' +
      '<h3>لسه مفيش خطة</h3><p>اعمل خطة، وحط فيها كامب أو تحدي، ورحلتي هيجيبلك مهام كل يوم لوحده.</p></div>' +
      '<button class="btn btn-primary btn-block" data-act="starter-plan">ابدأ بخطة الثلاثين يوم</button>' +
      '<div style="height:8px"></div>' +
      '<button class="btn btn-block" data-act="open-catalog">شوف الكامبات والتحديات</button></div></div>';
  }

  /* مهام الكامبات والتحديات */
  if (rows.length) {
    const groups = {};
    rows.forEach(r => { (groups[r.it.id] = groups[r.it.id] || []).push(r); });
    h += '<section class="section"><div class="section-head"><h2>مهام النهاردة</h2>' +
      '<span class="tiny">' + doneCount + '/' + rows.length + '</span></div><div class="card">';
    Object.keys(groups).forEach(k => {
      const g = groups[k];
      const tpl = g[0].tpl, it = g[0].it;
      h += '<div class="tiny" style="font-weight:800;color:var(--ink-2);margin-bottom:6px;display:flex;align-items:center;gap:6px">' +
        '<span style="color:' + tpl.color + '">' + window.iconSVG(window.TPL_ICON[tpl.id] || 'target', 16) + '</span>' + esc(tpl.title) +
        ' · يوم ' + (g[0].dayIndex + 1) + ' من ' + it.days + '</div>';
      g.forEach(r => {
        h += '<div class="item" data-done="' + (r.done ? 1 : 0) + '">' +
          checkBtn('toggle-day-task', it.id, r.done, ' data-day="' + r.dayIndex + '" data-task="' + esc(r.task.id) + '"') +
          '<div class="item-body"><div class="item-title">' + esc(r.task.title) + '</div></div></div>';
      });
      h += '<div class="divider"></div>';
    });
    h = h.replace(/<div class="divider"><\/div>$/, '');
    h += '</div></section>';
  }

  /* مهامي */
  h += '<section class="section"><div class="section-head"><h2>مهامي</h2>' +
    '<button class="link" data-act="new-task">+ مهمة</button></div><div class="card">';
  if (!myTasks.length) {
    h += '<div class="empty" style="padding:14px 0"><p>مفيش مهام مفتوحة. ضيف مهمة وابدأ.</p></div>';
  } else {
    myTasks.slice(0, 6).forEach(t => {
      h += '<div class="item" data-done="0">' + checkBtn('toggle-task', t.id, false) +
        '<div class="item-body"><div class="item-title">' + esc(t.title) + '</div>' +
        (t.due ? '<div class="item-sub">' + (t.due < date ? 'متأخرة · ' : '') + fmtShort(t.due) + '</div>' : '') +
        '</div><button class="item-x" data-act="del-task" data-id="' + t.id + '" aria-label="حذف">✕</button></div>';
    });
  }
  h += '</div></section>';

  /* المخطط */
  h += '<section class="section"><div class="section-head"><h2>مخطط النهاردة</h2>' +
    '<button class="link" data-act="go-planner">افتح المخطط</button></div><div class="card">';
  if (!blocks.length) h += '<div class="empty" style="padding:14px 0"><p>لسه مفيش بلوكات. رتّب ساعات يومك من المخطط.</p></div>';
  else blocks.slice(0, 5).forEach(b => {
    h += '<div class="block" data-done="' + (b.done ? 1 : 0) + '">' +
      '<div class="time">' + esc(b.from || '—') + (b.to ? ' - ' + esc(b.to) : '') + '</div>' +
      '<div class="item-body"><div class="b-title">' + esc(b.title) + '</div></div></div>';
  });
  h += '</div></section>';

  /* النشاطات الشغالة */
  const act = activeItems(date);
  if (act.length) {
    h += '<section class="section"><div class="section-head"><h2>شغّال دلوقتي</h2></div>';
    act.forEach(it => {
      const tpl = tplOf(it);
      const p = itemPercent(it);
      h += '<button class="tile" data-act="open-plan" data-id="' + (it.planId || '') + '">' +
        tileIcon(tpl) +
        '<div class="tile-body"><div class="tile-title">' + esc(tpl.title) + '</div>' +
        '<div class="tile-sub">يوم ' + (diffDays(it.start, date) + 1) + ' من ' + it.days + ' · ' + p + '%</div>' +
        '<div style="margin-top:7px">' + bar(p) + '</div></div></button>';
    });
    h += '</section>';
  }

  h += '<div class="about"><div class="about-name">رحلتي — من صنع عامر كريم أحمد</div>' +
    '<div class="tiny">بياناتك محفوظة على جهازك بس</div></div>';
  return h;
}

/* ---------------- ربط الأحداث ---------------- */
document.addEventListener('click', e => {
  const tabBtn = e.target.closest('.tab');
  if (tabBtn) { go(tabBtn.dataset.view, { planId: null }); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;
  const fn = ACTIONS[act];
  if (fn) { e.preventDefault(); fn(el, id); }
});
