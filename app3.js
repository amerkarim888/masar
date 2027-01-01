'use strict';
/* رحلتي — الأفعال، النماذج، الإعدادات، التشغيل */

/* ---------------- أدوات ---------------- */
function createItem(templateId, planId, start) {
  const tpl = window.templateById(templateId);
  if (!tpl) return null;
  const it = { id: uid('it'), templateId: templateId, planId: planId || null, start: start || today(), days: tpl.days, done: {}, createdAt: Date.now() };
  S.items.push(it);
  save();
  return it;
}
function itemById(id) { return S.items.find(i => i.id === id); }

function makeStarterPlan() {
  const p = { id: uid('plan'), title: window.STARTER_PLAN.title, start: today(), weeks: window.STARTER_PLAN.weeks, createdAt: Date.now() };
  S.plans.push(p);
  window.STARTER_PLAN.items.forEach(tid => createItem(tid, p.id, today()));
  save();
  return p;
}

/* ---------------- الشيتات ---------------- */
function sheetNewPlan() {
  openSheet('<h3>خطة جديدة</h3><p class="sheet-sub">حدد اسم ومدة، وبعدها ضيف كامبات وتحديات.</p>' +
    '<form data-form="plan">' +
    '<div class="field"><label>اسم الخطة</label><input class="input" name="title" placeholder="مثال: خطة رمضان" required></div>' +
    '<div class="row-2"><div class="field"><label>تبدأ يوم</label><input class="input" type="date" name="start" value="' + today() + '"></div>' +
    '<div class="field"><label>المدة (أسابيع)</label><input class="input" type="number" name="weeks" min="1" max="26" value="4"></div></div>' +
    '<button class="btn btn-primary btn-block" type="submit">اعمل الخطة</button></form>');
}

function sheetStartTemplate(tid, planId) {
  const tpl = window.templateById(tid);
  if (!tpl) return;
  const opts = S.plans.map(p => '<option value="' + p.id + '"' + (planId === p.id ? ' selected' : '') + '>' + esc(p.title) + '</option>').join('');
  openSheet('<h3>' + esc(tpl.title) + '</h3>' +
    '<p class="sheet-sub">' + esc(tpl.tagline) + ' · ' + tpl.days + ' يوم</p>' +
    '<form data-form="item" data-tpl="' + tid + '">' +
    '<div class="field"><label>تحطه في خطة</label><select class="select" name="planId">' +
    '<option value="">بدون خطة (لوحده)</option>' + opts + '</select></div>' +
    '<div class="field"><label>يبدأ يوم</label><input class="input" type="date" name="start" value="' + today() + '"></div>' +
    '<button class="btn btn-primary btn-block" type="submit">ابدأ</button></form>');
}

function sheetTask() {
  openSheet('<h3>مهمة جديدة</h3><form data-form="task">' +
    '<div class="field"><label>المهمة</label><input class="input" name="title" placeholder="مثال: مراجعة رياضة" required autofocus></div>' +
    '<div class="row-2"><div class="field"><label>اليوم</label><input class="input" type="date" name="due" value="' + today() + '"></div>' +
    '<div class="field"><label>أهمية</label><select class="select" name="priority"><option value="normal">عادية</option><option value="high">مهمة</option></select></div></div>' +
    '<button class="btn btn-primary btn-block" type="submit">ضيف المهمة</button></form>');
}

function sheetBlock() {
  openSheet('<h3>بلوك جديد</h3><form data-form="block">' +
    '<div class="field"><label>عنوان البلوك</label><input class="input" name="title" placeholder="مثال: مذاكرة رياضة" required autofocus></div>' +
    '<div class="row-2"><div class="field"><label>من</label><input class="input" type="time" name="from" value="09:00"></div>' +
    '<div class="field"><label>لحد</label><input class="input" type="time" name="to" value="10:00"></div></div>' +
    '<button class="btn btn-primary btn-block" type="submit">ضيف البلوك</button></form>');
}

function sheetGoal() {
  openSheet('<h3>هدف جديد</h3><form data-form="goal">' +
    '<div class="field"><label>الهدف</label><input class="input" name="title" placeholder="مثال: أحفظ جزء من القرآن" required autofocus></div>' +
    '<div class="row-2"><div class="field"><label>العدد المطلوب (اختياري)</label><input class="input" type="number" name="target" min="1" placeholder="30"></div>' +
    '<div class="field"><label>الموعد (اختياري)</label><input class="input" type="date" name="due"></div></div>' +
    '<button class="btn btn-primary btn-block" type="submit">ضيف الهدف</button></form>');
}

function sheetStep(gid) {
  openSheet('<h3>خطوة جديدة</h3><form data-form="step" data-goal="' + gid + '">' +
    '<div class="field"><label>الخطوة</label><input class="input" name="title" placeholder="مثال: أحفظ صفحة كل يوم" required autofocus></div>' +
    '<button class="btn btn-primary btn-block" type="submit">ضيف الخطوة</button></form>');
}

function sheetSettings() {
  const rem = reminderCfg();
  const sync = syncCfg();
  const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
  openSheet('<h3>الإعدادات</h3>' +
    '<form data-form="settings"><div class="field"><label>اسمك</label>' +
    '<input class="input" name="name" value="' + esc(S.profile.name || '') + '" placeholder="اسمك"></div>' +
    '<button class="btn btn-primary btn-block" type="submit">حفظ الاسم</button></form>' +

    '<div class="divider"></div>' +
    '<h3 style="font-size:15px">التذكير اليومي</h3>' +
    '<p class="sheet-sub" style="margin-bottom:8px">إشعار واحد كل يوم بمهامك اللي لسه ما خلصتش.</p>' +
    '<div class="setting-row"><div><div class="s-label">تفعيل التذكير</div>' +
    '<div class="s-sub">' + (perm === 'granted' ? 'الإشعارات مسموحة' : perm === 'denied' ? 'الإشعارات مرفوضة من إعدادات المتصفح' : 'لسه ما طلبتش الإذن') + '</div></div>' +
    '<button class="switch" data-act="rem-toggle" aria-pressed="' + (rem.enabled ? 'true' : 'false') + '" aria-label="تفعيل التذكير"><i></i></button></div>' +
    '<div class="setting-row"><div><div class="s-label">ميعاد التذكير</div><div class="s-sub">بيوصل لما تفتح التطبيق أو وهو شغال في الخلفية</div></div>' +
    '<input class="input" style="width:120px;padding:8px 10px" type="time" value="' + esc(rem.time) + '" data-act-change="rem-time"></div>' +
    '<button class="btn btn-block btn-sm" style="margin-top:10px" data-act="rem-test">جرّب إشعار</button>' +

    '<div class="divider"></div>' +
    '<h3 style="font-size:15px">المزامنة</h3>' +
    '<p class="sheet-sub" style="margin-bottom:8px">' + (sync.code ? 'شغالة — بياناتك بتتشفر وبتترفع على حسابك في GitHub.' : 'مش متظبطة — ظبطها عشان بياناتك تفضل معاك على أي جهاز.') + '</p>' +
    '<button class="btn btn-block btn-sm" data-act="open-sync">' + (sync.code ? 'إعدادات المزامنة' : 'ظبط المزامنة') + '</button>' +

    '<div class="divider"></div>' +
    '<div class="tiny">البيانات محفوظة على جهازك (' + Math.round(JSON.stringify(S).length / 1024) + ' كيلوبايت).</div>' +
    '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
    '<button class="btn btn-sm" data-act="export-data">تنزيل نسخة</button>' +
    '<button class="btn btn-sm btn-danger" data-act="reset-data">مسح كل البيانات</button></div>' +
    '<div class="divider"></div>' +
    '<div class="about"><div class="about-name">رحلتي — مساحتك للإنجاز</div>' +
    '<div class="tiny">من صنع عامر كريم أحمد</div>' +
    '<div class="tiny" style="margin-top:6px">نسخة ١.١</div></div>');
}

/* ---------------- الأفعال ---------------- */
const ACTIONS = {
  'close-sheet': closeSheet,
  'open-settings': sheetSettings,
  'new-task': sheetTask,
  'new-plan': sheetNewPlan,
  'new-goal': sheetGoal,
  'add-step': el => sheetStep(el.dataset.id),
  'add-block': sheetBlock,
  'starter-plan': () => { const p = makeStarterPlan(); ui.planId = p.id; go('plans'); toast('خطة الثلاثين يوم جاهزة'); },

  'open-plan': (el, id) => { if (!id) { go('plans', { planId: null }); return; } go('plans', { planId: id }); },
  'back-plans': () => go('plans', { planId: null }),
  'del-plan': (el, id) => {
    if (!confirm('تحذف الخطة وكل الأنشطة اللي جواها؟')) return;
    S.plans = S.plans.filter(p => p.id !== id);
    S.items = S.items.filter(i => i.planId !== id);
    save(); ui.planId = null; render(); toast('اتحذفت الخطة');
  },
  'remove-item': (el, id) => {
    S.items = S.items.filter(i => i.id !== id);
    save(); render(); toast('اتشال من الخطة');
  },
  'open-catalog': el => { ui.catalog = { kind: el.dataset.kind || 'all', planId: '' }; render(); },
  'add-to-plan': (el, id) => { ui.catalog = { kind: 'all', planId: id }; render(); },
  'close-catalog': () => { ui.catalog = null; render(); },
  'start-template': el => sheetStartTemplate(el.dataset.id, el.dataset.plan || ''),

  'toggle-day-task': el => {
    const it = itemById(el.dataset.id);
    if (!it) return;
    const key = el.dataset.day + ':' + el.dataset.task;
    if (it.done[key]) delete it.done[key]; else { it.done[key] = 1; markActivity(today()); }
    save(); render();
  },
  'toggle-task': (el, id) => {
    const t = S.tasks.find(x => x.id === id);
    if (!t) return;
    t.done = !t.done;
    if (t.done) markActivity(today());
    save(); render();
  },
  'del-task': (el, id) => { S.tasks = S.tasks.filter(t => t.id !== id); save(); render(); },
  'task-filter': (el, id) => { ui.taskFilter = id; render(); },

  'go-planner': () => go('planner', { plannerDate: today() }),
  'planner-prev': () => { ui.plannerDate = addDays(ui.plannerDate, -1); render(); },
  'planner-next': () => { ui.plannerDate = addDays(ui.plannerDate, 1); render(); },
  'planner-today': () => { ui.plannerDate = today(); render(); },
  'planner-day': (el, id) => { ui.plannerDate = id; render(); },
  'toggle-block': (el, id) => {
    const day = S.planner[ui.plannerDate] || (S.planner[ui.plannerDate] = { blocks: [], note: '' });
    const b = (day.blocks || []).find(x => x.id === id);
    if (b) { b.done = !b.done; if (b.done) markActivity(ui.plannerDate); }
    save(); render();
  },
  'del-block': (el, id) => {
    const day = S.planner[ui.plannerDate];
    if (day) day.blocks = (day.blocks || []).filter(b => b.id !== id);
    save(); render();
  },
  'save-note': () => {
    const ta = $('#dayNote');
    const day = S.planner[ui.plannerDate] || (S.planner[ui.plannerDate] = { blocks: [], note: '' });
    day.note = ta ? ta.value : '';
    save(); toast('الملاحظات اتحفظت');
  },

  'goal-plus': (el, id) => { const g = S.goals.find(x => x.id === id); if (g) { g.current = (g.current || 0) + 1; save(); render(); } },
  'goal-minus': (el, id) => { const g = S.goals.find(x => x.id === id); if (g) { g.current = Math.max(0, (g.current || 0) - 1); save(); render(); } },
  'toggle-step': (el, id) => {
    const g = S.goals.find(x => x.id === el.dataset.goal);
    if (!g) return;
    const s = (g.steps || []).find(x => x.id === id);
    if (s) { s.done = !s.done; if (s.done) markActivity(today()); }
    save(); render();
  },
  'del-goal': (el, id) => { if (!confirm('تحذف الهدف؟')) return; S.goals = S.goals.filter(g => g.id !== id); save(); render(); },

  'export-data': () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'masar-backup-' + today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    toast('اتنزلت نسخة من بياناتك');
  },
  'reset-data': () => {
    if (!confirm('هتمسح كل الخطط والمهام والأهداف. متأكد؟')) return;
    S = blank(); S.onboarded = true; save(); closeSheet(); go('today'); toast('اتمسحت البيانات');
  }
};

/* ---------------- النماذج ---------------- */
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const fd = new FormData(f);
  const kind = f.dataset.form;

  if (kind === 'plan') {
    const p = { id: uid('plan'), title: (fd.get('title') || '').trim() || 'خطة جديدة', start: fd.get('start') || today(), weeks: Math.max(1, Math.min(26, parseInt(fd.get('weeks'), 10) || 4)), createdAt: Date.now() };
    S.plans.push(p); save(); closeSheet(); ui.planId = p.id; go('plans'); toast('اتعملت الخطة');
    return;
  }
  if (kind === 'item') {
    const tplId = f.dataset.tpl;
    const it = createItem(tplId, fd.get('planId') || null, fd.get('start') || today());
    closeSheet();
    if (it && it.planId) { ui.planId = it.planId; go('plans'); } else { ui.catalog = null; go('today'); }
    toast('ابدأنا التحدي');
    return;
  }
  if (kind === 'task') {
    S.tasks.push({ id: uid('t'), title: (fd.get('title') || '').trim(), done: false, due: fd.get('due') || '', priority: fd.get('priority') || 'normal', createdAt: Date.now() });
    save(); closeSheet(); render(); toast('اتضافت المهمة');
    return;
  }
  if (kind === 'block') {
    const day = S.planner[ui.plannerDate] || (S.planner[ui.plannerDate] = { blocks: [], note: '' });
    day.blocks = day.blocks || [];
    day.blocks.push({ id: uid('b'), title: (fd.get('title') || '').trim(), from: fd.get('from') || '', to: fd.get('to') || '', done: false });
    save(); closeSheet(); render(); toast('اتضاف البلوك');
    return;
  }
  if (kind === 'goal') {
    S.goals.push({ id: uid('g'), title: (fd.get('title') || '').trim(), target: parseInt(fd.get('target'), 10) || 0, current: 0, due: fd.get('due') || '', steps: [], createdAt: Date.now() });
    save(); closeSheet(); render(); toast('اتضاف الهدف');
    return;
  }
  if (kind === 'step') {
    const g = S.goals.find(x => x.id === f.dataset.goal);
    if (g) { g.steps = g.steps || []; g.steps.push({ id: uid('s'), title: (fd.get('title') || '').trim(), done: false }); save(); }
    closeSheet(); render(); toast('اتضافت الخطوة');
    return;
  }
  if (kind === 'settings') {
    S.profile.name = (fd.get('name') || '').trim();
    save(); closeSheet(); render(); toast('اتحفظ');
    return;
  }
  if (kind === 'welcome') {
    S.profile.name = (fd.get('name') || '').trim();
    S.onboarded = true;
    save(); closeSheet();
    const p = makeStarterPlan();
    ui.planId = p.id; go('plans');
    toast('يلا نبدأ');
    return;
  }
});

/* ---------------- الترحيب ---------------- */
function welcome() {
  openSheet('<h3>أهلاً بيك في رحلتي</h3>' +
    '<p class="sheet-sub">رحلتي بيحوّل أهدافك لخطوات يومية: خطة، كامبات وتحديات، مهام، ومخطط.</p>' +
    '<form data-form="welcome">' +
    '<div class="field"><label>اسمك إيه؟</label><input class="input" name="name" placeholder="اكتب اسمك" value="' + esc(S.profile.name || '') + '"></div>' +
    '<button class="btn btn-primary btn-block" type="submit">ابدأ بخطة جاهزة</button></form>' +
    '<p class="tiny" style="margin-top:12px">كل حاجة بتتحفظ على جهازك، وتقدر تفتح رحلتي من الشاشة الرئيسية زي أي تطبيق.</p>');
}

/* ---------------- التشغيل ---------------- */
function init() {
  render();
  if (!S.onboarded) welcome();
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
