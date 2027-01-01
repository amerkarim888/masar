'use strict';
/* رحلتي — الشاشات: الخطط، الكتالوج، المهام، المخطط، الأهداف */

/* ================= الخطط ================= */
function viewPlans() {
  let h = '<section class="section" style="margin-top:8px"><div class="section-head"><h2>خططي</h2>' +
    '<button class="link" data-act="new-plan">+ خطة</button></div>';

  if (!S.plans.length) {
    h += '<div class="card"><div class="empty"><div class="em" style="color:#B4B9CB">' + window.iconSVG('route', 34) + '</div><h3>ابدأ أول خطة</h3>' +
      '<p>الخطة هي الوعاء اللي بتحدد فيه مدة، وبتحط جواها كامبات وتحديات، والتطبيق يوزّع مهامهم على الأيام.</p></div>' +
      '<button class="btn btn-primary btn-block" data-act="starter-plan">خطة الثلاثين يوم جاهزة</button>' +
      '<div style="height:8px"></div><button class="btn btn-block" data-act="new-plan">أعمل خطة بنفسي</button></div>';
  } else {
    S.plans.forEach(p => {
      const its = S.items.filter(i => i.planId === p.id);
      const end = addDays(p.start, p.weeks * 7 - 1);
      const total = p.weeks * 7;
      const passed = Math.max(0, Math.min(total, diffDays(p.start, today()) + 1));
      const pct = Math.round((passed / total) * 100);
      h += '<button class="tile" data-act="open-plan" data-id="' + p.id + '">' +
        '<div class="tile-emoji" style="background:#EEF1FF;color:#3B5BDB">' + window.iconSVG('route', 24) + '</div>' +
        '<div class="tile-body"><div class="tile-title">' + esc(p.title) + '</div>' +
        '<div class="tile-sub">' + fmtShort(p.start) + ' → ' + fmtShort(end) + ' · ' + its.length + ' نشاط</div>' +
        '<div style="margin-top:7px">' + bar(pct) + '</div></div>' +
        '<span class="chev">‹</span></button>';
    });
  }
  h += '</section>';

  h += '<section class="section"><div class="section-head"><h2>الكامبات</h2>' +
    '<button class="link" data-act="open-catalog" data-kind="camp">الكل</button></div>';
  (window.CATALOG || []).filter(t => t.kind === 'camp').slice(0, 3).forEach(t => { h += tplTile(t); });
  h += '</section>';

  h += '<section class="section"><div class="section-head"><h2>التحديات المجانية</h2>' +
    '<button class="link" data-act="open-catalog" data-kind="challenge">الكل</button></div>';
  (window.CATALOG || []).filter(t => t.free).slice(0, 4).forEach(t => { h += tplTile(t); });
  h += '</section>';
  return h;
}

function tileIcon(t) {
  return '<div class="tile-emoji" style="background:' + t.color + '1a;color:' + t.color + '">' +
    (window.tplIcon ? window.tplIcon(t, 24) : '') + '</div>';
}

function tplTile(t) {
  const mine = S.items.filter(i => i.templateId === t.id);
  const sub = t.days + ' يوم' + (mine.length ? ' · عندك ' + mine.length + ' شغّال' : '');
  return '<button class="tile" data-act="start-template" data-id="' + t.id + '">' +
    tileIcon(t) +
    '<div class="tile-body"><div class="tile-title">' + esc(t.title) + '</div>' +
    '<div class="tile-sub">' + esc(t.tagline) + '</div>' +
    '<div class="tile-sub" style="margin-top:4px">' + sub + '</div></div>' +
    '<span class="chev">‹</span></button>';
}

function viewPlanDetail(pid) {
  const p = S.plans.find(x => x.id === pid);
  if (!p) { ui.planId = null; return viewPlans(); }
  const its = S.items.filter(i => i.planId === p.id);
  const end = addDays(p.start, p.weeks * 7 - 1);
  const total = p.weeks * 7;
  const passed = Math.max(0, Math.min(total, diffDays(p.start, today()) + 1));
  const pct = Math.round((passed / total) * 100);

  let h = '<div style="margin:6px 0 12px"><button class="btn btn-sm" data-act="back-plans">‹ كل الخطط</button></div>';
  h += '<div class="card"><div class="section-head" style="margin-bottom:6px">' +
    '<h2>' + esc(p.title) + '</h2>' +
    '<button class="btn btn-sm btn-danger" data-act="del-plan" data-id="' + p.id + '">حذف</button></div>' +
    '<div class="muted">' + fmtDate(p.start) + ' → ' + fmtDate(end) + ' · ' + p.weeks + ' أسابيع</div>' +
    '<div style="margin-top:12px">' + bar(pct) + '</div>' +
    '<div class="tiny" style="margin-top:6px">اليوم ' + passed + ' من ' + total + ' في الخطة</div></div>';

  h += '<section class="section"><div class="section-head"><h2>الأنشطة في الخطة</h2>' +
    '<button class="link" data-act="add-to-plan" data-id="' + p.id + '">+ إضافة</button></div>';
  if (!its.length) {
    h += '<div class="card"><div class="empty" style="padding:16px 0"><p>لسه مفيش نشاط. ضيف كامب أو تحدي والخطة هتوزّعه على الأيام.</p></div>' +
      '<button class="btn btn-primary btn-block" data-act="add-to-plan" data-id="' + p.id + '">اختار من الكامبات والتحديات</button></div>';
  } else {
    its.forEach(it => {
      const tpl = tplOf(it);
      const pr = itemPercent(it);
      const di = diffDays(it.start, today());
      const status = di < 0 ? 'يبدأ ' + fmtShort(it.start) : (di >= it.days ? 'خلص' : 'يوم ' + (di + 1) + ' من ' + it.days);
      h += '<div class="card"><div class="tile" style="box-shadow:none;padding:0">' +
        tileIcon(tpl) +
        '<div class="tile-body"><div class="tile-title">' + esc(tpl.title) + '</div>' +
        '<div class="tile-sub">' + status + ' · ' + pr + '%</div></div>' +
        '<button class="item-x" data-act="remove-item" data-id="' + it.id + '" aria-label="إزالة">✕</button></div>' +
        '<div style="margin-top:10px">' + bar(pr, pr >= 100) + '</div></div>';
    });
  }
  h += '</section>';

  /* جدول الأسبوع الحالي من الخطة */
  const weekStart = (() => {
    const t = today();
    const di = diffDays(p.start, t);
    if (di < 0) return p.start;
    const wk = Math.floor(di / 7);
    return addDays(p.start, wk * 7);
  })();
  h += '<section class="section"><div class="section-head"><h2>جدول الأسبوع</h2>' +
    '<span class="tiny">' + fmtShort(weekStart) + '</span></div><div class="day-strip">';
  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i);
    const acts = activeItems(d);
    h += '<div class="day-chip" data-today="' + (d === today() ? 1 : 0) + '">' +
      '<div class="dow">' + DOWS[parseD(d).getDay()] + '</div>' +
      '<div class="num">' + parseD(d).getDate() + '</div>' +
      '<div class="dots">' + acts.slice(0, 3).map(() => '<i class="on"></i>').join('') + '</div></div>';
  }
  h += '</div></section>';
  return h;
}

/* ================= الكتالوج ================= */
function viewCatalog(kind, planId) {
  let list = (window.CATALOG || []).slice();
  if (kind === 'challenge') list = list.filter(t => t.kind === 'challenge');
  if (kind === 'camp') list = list.filter(t => t.kind === 'camp');
  let h = '<div style="margin:6px 0 12px"><button class="btn btn-sm" data-act="close-catalog">‹ رجوع</button></div>';
  h += '<div class="section-head"><h2>' + (kind === 'camp' ? 'الكامبات' : kind === 'challenge' ? 'التحديات' : 'الكامبات والتحديات') + '</h2></div>';
  list.forEach(t => {
    h += '<button class="tile" data-act="start-template" data-id="' + t.id + '" data-plan="' + (planId || '') + '">' +
      tileIcon(t) +
      '<div class="tile-body"><div class="tile-title">' + esc(t.title) + '</div>' +
      '<div class="tile-sub">' + esc(t.tagline) + '</div>' +
      '<div class="tile-sub" style="margin-top:4px">' + t.days + ' يوم · ' + (t.kind === 'camp' ? 'كامب' : 'تحدي') +
      (t.free ? ' · مجاني' : '') + '</div></div><span class="chev">‹</span></button>';
  });
  return h;
}

/* ================= المهام ================= */
function viewTasks() {
  const f = ui.taskFilter;
  let list = S.tasks.slice();
  if (f === 'today') list = list.filter(t => !t.done && (!t.due || t.due <= today()));
  if (f === 'late') list = list.filter(t => !t.done && t.due && t.due < today());
  if (f === 'done') list = list.filter(t => t.done);
  if (f === 'open') list = list.filter(t => !t.done);
  list.sort((a, b) => (a.done - b.done) || String(a.due || '9999').localeCompare(String(b.due || '9999')));

  const chips = [['today', 'النهاردة'], ['open', 'المفتوحة'], ['late', 'متأخرة'], ['done', 'خلصت']];
  let h = '<div class="section" style="margin-top:8px"><div class="section-head"><h2>المهام</h2>' +
    '<button class="link" data-act="new-task">+ مهمة</button></div>' +
    '<div class="chips" style="margin-bottom:12px">' +
    chips.map(c => '<button class="chip" data-act="task-filter" data-id="' + c[0] + '" aria-pressed="' + (f === c[0]) + '">' + c[1] + '</button>').join('') +
    '</div><div class="card">';

  if (!list.length) {
    h += '<div class="empty"><div class="em" style="color:#B4B9CB">' + window.iconSVG('target', 34) + '</div><h3>مفيش مهام هنا</h3><p>ضيف مهمة، وحدد لها يوم، وخليها في خطتك.</p></div>';
  } else {
    list.forEach(t => {
      h += '<div class="item" data-done="' + (t.done ? 1 : 0) + '">' + checkBtn('toggle-task', t.id, t.done) +
        '<div class="item-body"><div class="item-title">' + esc(t.title) + '</div>' +
        '<div class="item-sub">' + (t.due ? (t.due < today() && !t.done ? 'متأخرة · ' : '') + fmtDate(t.due) : 'بدون تاريخ') +
        (t.priority === 'high' ? ' · <span class="pill warn">مهمة</span>' : '') + '</div></div>' +
        '<button class="item-x" data-act="del-task" data-id="' + t.id + '" aria-label="حذف">✕</button></div>';
    });
  }
  h += '</div></div>';
  const open = S.tasks.filter(t => !t.done).length;
  h += '<div class="tiny" style="text-align:center;margin-top:14px">' + open + ' مهمة مفتوحة · ' +
    S.tasks.filter(t => t.done).length + ' خلصت</div>';
  return h;
}

/* ================= المخطط ================= */
function viewPlanner() {
  const date = ui.plannerDate;
  const day = S.planner[date] || { blocks: [], note: '' };
  const blocks = (day.blocks || []).slice().sort((a, b) => String(a.from || '').localeCompare(String(b.from || '')));

  let h = '<div class="section" style="margin-top:8px"><div class="section-head"><h2>المخطط</h2>' +
    '<button class="link" data-act="planner-today">النهاردة</button></div>';
  h += '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
    '<button class="btn btn-sm" data-act="planner-prev">›</button>' +
    '<div style="text-align:center"><div style="font-weight:800">' + fmtDate(date) + '</div>' +
    '<div class="tiny">' + (date === today() ? 'النهاردة' : '') + '</div></div>' +
    '<button class="btn btn-sm" data-act="planner-next">‹</button></div>';

  h += '<div class="card" style="margin-top:12px"><div class="section-head" style="margin-bottom:8px">' +
    '<h3 style="font-size:14.5px;font-weight:800">بلوكات اليوم</h3>' +
    '<button class="link" data-act="add-block">+ بلوك</button></div>';
  if (!blocks.length) {
    h += '<div class="empty" style="padding:12px 0"><p>قسّم يومك لبلوكات: مذاكرة، صلاة، رياضة، راحة.</p></div>';
  } else {
    blocks.forEach(b => {
      h += '<div class="block" data-done="' + (b.done ? 1 : 0) + '">' +
        '<button class="time" data-act="toggle-block" data-id="' + b.id + '">' + esc(b.from || '—') + (b.to ? '<br>' + esc(b.to) : '') + '</button>' +
        '<div class="item-body"><div class="b-title">' + esc(b.title) + '</div></div>' +
        '<button class="item-x" data-act="del-block" data-id="' + b.id + '" aria-label="حذف">✕</button></div>';
    });
  }
  h += '</div>';

  h += '<div class="card" style="margin-top:12px"><h3 style="font-size:14.5px;font-weight:800;margin-bottom:8px">ملاحظات اليوم</h3>' +
    '<textarea class="textarea" id="dayNote" placeholder="اكتب أي حاجة عايز تفتكرها عن اليوم...">' + esc(day.note || '') + '</textarea>' +
    '<button class="btn btn-primary btn-block btn-sm" style="margin-top:10px" data-act="save-note">حفظ الملاحظات</button></div>';

  /* أسبوع سريع */
  h += '<div class="section"><div class="section-head"><h2>الأسبوع</h2></div><div class="day-strip">';
  const startOfWeek = addDays(date, -parseD(date).getDay());
  for (let i = 0; i < 7; i++) {
    const d = addDays(startOfWeek, i);
    const cnt = (((S.planner[d] || {}).blocks) || []).length;
    h += '<button class="day-chip" data-act="planner-day" data-id="' + d + '" data-today="' + (d === today() ? 1 : 0) + '">' +
      '<div class="dow">' + DOWS[parseD(d).getDay()] + '</div>' +
      '<div class="num">' + parseD(d).getDate() + '</div>' +
      '<div class="dots">' + Array.from({ length: Math.min(cnt, 3) }).map(() => '<i class="on"></i>').join('') + '</div></button>';
  }
  h += '</div></div>';
  return h;
}

/* ================= الأهداف ================= */
function viewGoals() {
  let h = '<div class="section" style="margin-top:8px"><div class="section-head"><h2>أهدافي</h2>' +
    '<button class="link" data-act="new-goal">+ هدف</button></div>';
  if (!S.goals.length) {
    h += '<div class="card"><div class="empty"><div class="em" style="color:#B4B9CB">' + window.iconSVG('target', 34) + '</div><h3>مفيش أهداف بعد</h3>' +
      '<p>اكتب هدف كبير، وقسّمه خطوات صغيرة، ورحلتي هتحسبلك نسبة الإنجاز.</p></div>' +
      '<button class="btn btn-primary btn-block" data-act="new-goal">أضف أول هدف</button></div>';
  }
  S.goals.forEach(g => {
    const steps = g.steps || [];
    const doneSteps = steps.filter(s => s.done).length;
    const pct = steps.length ? Math.round((doneSteps / steps.length) * 100) : Math.round(Math.min(100, ((g.current || 0) / Math.max(1, g.target || 1)) * 100));
    h += '<div class="card"><div class="goal-head"><div>' +
      '<div class="goal-title">' + esc(g.title) + '</div>' +
      '<div class="tiny">' + (g.due ? 'الموعد ' + fmtShort(g.due) + ' · ' : '') +
      (steps.length ? 'خلصت ' + doneSteps + ' من ' + steps.length + ' خطوة' : 'وصلت ' + (g.current || 0) + ' من ' + (g.target || 1)) + '</div></div>' +
      '<button class="item-x" data-act="del-goal" data-id="' + g.id + '" aria-label="حذف">✕</button></div>' +
      '<div style="margin-top:10px">' + bar(pct, pct >= 100) + '</div>' +
      '<div class="tiny" style="margin-top:6px">' + pct + '%</div>';

    if (!steps.length) {
      h += '<div style="display:flex;gap:8px;margin-top:10px;align-items:center">' +
        '<button class="btn btn-sm" data-act="goal-minus" data-id="' + g.id + '">−</button>' +
        '<div style="flex:1;text-align:center;font-weight:800">' + (g.current || 0) + '</div>' +
        '<button class="btn btn-sm" data-act="goal-plus" data-id="' + g.id + '">+</button></div>';
    } else {
      steps.forEach(s => {
        h += '<div class="step" data-done="' + (s.done ? 1 : 0) + '">' + checkBtn('toggle-step', s.id, s.done, ' data-goal="' + g.id + '"') +
          '<div class="step-title">' + esc(s.title) + '</div></div>';
      });
    }
    h += '<div style="margin-top:10px"><button class="btn btn-sm" data-act="add-step" data-id="' + g.id + '">+ خطوة</button></div></div>';
  });
  return h;
}
