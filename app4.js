'use strict';
/* رحلتي — التذكيرات، المزامنة، والإضافة السريعة */

/* ================= الإضافة السريعة ================= */
ACTIONS['quick-add'] = function () {
  openSheet('<h3>إضافة سريعة</h3><p class="sheet-sub">اختار اللي عايز تضيفه دلوقتي.</p>' +
    '<div style="display:grid;gap:10px">' +
    '<button class="btn btn-block" data-act="new-task">مهمة</button>' +
    '<button class="btn btn-block" data-act="add-block">بلوك في المخطط</button>' +
    '<button class="btn btn-block" data-act="new-goal">هدف</button>' +
    '<button class="btn btn-block" data-act="new-plan">خطة</button>' +
    '</div>');
};

/* ================= التذكيرات ================= */
function reminderCfg() {
  S.settings = S.settings || {};
  if (!S.settings.reminder) S.settings.reminder = {};
  const r = S.settings.reminder;
  if (r.enabled === undefined) r.enabled = false;
  if (!r.time) r.time = '08:00';
  if (r.lastFired === undefined) r.lastFired = '';
  return r;
}

function pendingToday() {
  const rows = dayTasks(today());
  const fromItems = rows.filter(r => !r.done).length;
  const fromTasks = S.tasks.filter(t => !t.done && (!t.due || t.due <= today())).length;
  return fromItems + fromTasks;
}

function canNotify() { return typeof Notification !== 'undefined'; }

async function askPermission() {
  if (!canNotify()) { toast('المتصفح ده مش بيدعم الإشعارات'); return false; }
  if (Notification.permission === 'granted') return true;
  const p = await Notification.requestPermission();
  return p === 'granted';
}

async function showReminder(title, body) {
  const opts = {
    body: body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png',
    tag: 'rehlti-daily', dir: 'rtl', lang: 'ar', data: { url: './' }
  };
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
    }
    if (canNotify() && Notification.permission === 'granted') { new Notification(title, opts); return true; }
  } catch (e) { /* تجاهل */ }
  return false;
}

function mirrorReminderState() {
  const cfg = reminderCfg();
  const data = JSON.stringify({ enabled: cfg.enabled, time: cfg.time, lastFired: cfg.lastFired, pending: pendingToday(), date: today() });
  if (!('caches' in window)) return;
  caches.open('rehlti-meta').then(c => c.put('./__reminder', new Response(data, { headers: { 'Content-Type': 'application/json' } }))).catch(() => {});
}

function checkReminder(force) {
  const cfg = reminderCfg();
  if (!cfg.enabled) return;
  if (!force && (!canNotify() || Notification.permission !== 'granted')) return;
  if (cfg.lastFired === today() && !force) return;
  const now = new Date();
  const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  if (!force && hhmm < cfg.time) return;
  const n = pendingToday();
  if (n <= 0) return;
  showReminder('رحلتي — فاضل ' + n + ' مهمة النهاردة', 'افتح رحلتي وشوف اللي عليك، خطوة واحدة تكفي.').then(ok => {
    if (ok) { cfg.lastFired = today(); save(); mirrorReminderState(); }
  });
}

function startReminderTicker() {
  checkReminder(false);
  setInterval(() => checkReminder(false), 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkReminder(false); });
  if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
    navigator.serviceWorker.ready.then(reg => {
      if (reg.periodicSync && reg.periodicSync.register) {
        reg.periodicSync.register('rehlti-reminders', { minInterval: 12 * 60 * 60 * 1000 }).catch(() => {});
      }
    }).catch(() => {});
  }
  mirrorReminderState();
}

ACTIONS['rem-toggle'] = async function (el) {
  const cfg = reminderCfg();
  if (!cfg.enabled) {
    const ok = await askPermission();
    if (!ok) { toast('لازم توافق على الإشعارات الأول'); render(); return; }
    cfg.enabled = true;
    toast('التذكير اليومي اتفعّل');
  } else {
    cfg.enabled = false;
    toast('التذكير اتوقف');
  }
  save(); mirrorReminderState(); render();
  if (typeof sheetSettings === 'function' && !document.getElementById('sheet').hidden) sheetSettings();
};

/* تغيير وقت التذكير */
document.addEventListener('change', function (e) {
  const el = e.target.closest('[data-act-change]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.actChange];
  if (fn) fn(el);
});

ACTIONS['rem-time'] = function (el) {
  const cfg = reminderCfg();
  const v = el.value || '08:00';
  cfg.time = v; save(); mirrorReminderState(); toast('ميعاد التذكير: ' + v);
};

ACTIONS['rem-test'] = async function () {
  const ok = await askPermission();
  if (!ok) { toast('الإشعارات مش مسموحة'); return; }
  const sent = await showReminder('رحلتي — تجربة إشعار', 'كده الإشعارات شغالة، وهتوصلك كل يوم في الميعاد اللي تختاره.');
  toast(sent ? 'اتبعت إشعار تجريبي' : 'مش قادر أبعت إشعار هنا');
};

/* ================= المزامنة (مشفّرة عبر GitHub) ================= */
function syncCfg() {
  S.settings = S.settings || {};
  if (!S.settings.sync) S.settings.sync = {};
  const c = S.settings.sync;
  if (c.code === undefined) c.code = '';
  if (c.token === undefined) c.token = '';
  if (c.keyPhrase === undefined) c.keyPhrase = '';
  if (c.lastPush === undefined) c.lastPush = 0;
  if (c.lastPull === undefined) c.lastPull = 0;
  if (c.auto === undefined) c.auto = true;
  return c;
}
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));

async function syncKey(code) {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('rehlti-sync-v1'), iterations: 120000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptState(code) {
  const key = await syncKey(code);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const payload = { updatedAt: Date.now(), app: 'rehlti', data: S };
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(payload)));
  return b64(iv.buffer) + '.' + b64(ct);
}
async function decryptState(code, blob) {
  const parts = String(blob).split('.');
  if (parts.length !== 2) throw new Error('bad-blob');
  const key = await syncKey(code);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(parts[0]) }, key, unb64(parts[1]));
  return JSON.parse(dec.decode(pt));
}
async function gh(path, opts) {
  const cfg = syncCfg();
  const res = await fetch('https://api.github.com' + path, Object.assign({
    headers: {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    }
  }, opts || {}));
  if (!res.ok) {
    const t = await res.text();
    throw new Error('github ' + res.status + ': ' + t.slice(0, 140));
  }
  return res.json();
}
function newSyncCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const rnd = crypto.getRandomValues(new Uint8Array(12));
  for (let i = 0; i < 12; i++) out += chars[rnd[i] % chars.length];
  return out.slice(0, 4) + '-' + out.slice(4, 8) + '-' + out.slice(8, 12);
}

async function syncCreate() {
  const cfg = syncCfg();
  if (!cfg.token) { toast('محتاج توكن GitHub الأول'); return; }
  const phrase = (cfg.keyPhrase || '').trim() || newSyncCode();
  const blob = await encryptState(phrase);
  const gist = await gh('/gists', { method: 'POST', body: JSON.stringify({
    description: 'رحلتي — نسخة مزامنة مشفّرة (متلمسهاش بإيدك)',
    public: false,
    files: { 'rehlti-sync.json': { content: JSON.stringify({ v: 1, blob: blob }) } }
  }) });
  cfg.code = gist.id; cfg.keyPhrase = phrase; cfg.lastPush = Date.now();
  save(); toast('المزامنة اتعملت');
  return { gistId: gist.id, phrase: phrase };
}

async function syncPush() {
  const cfg = syncCfg();
  if (!cfg.code) { toast('مفيش مزامنة متظبطة'); return; }
  if (!cfg.token) { toast('محتاج توكن GitHub عشان أرفع'); return; }
  const phrase = cfg.keyPhrase;
  if (!phrase) { toast('اكتب كلمة السر بتاعة المزامنة'); return; }
  const blob = await encryptState(phrase);
  await gh('/gists/' + cfg.code, { method: 'PATCH', body: JSON.stringify({
    files: { 'rehlti-sync.json': { content: JSON.stringify({ v: 1, blob: blob }) } }
  }) });
  cfg.lastPush = Date.now(); save(); toast('اترفعت نسخة');
}

async function syncPull() {
  const cfg = syncCfg();
  if (!cfg.code) { toast('مفيش مزامنة متظبطة'); return; }
  if (!cfg.token) { toast('محتاج توكن GitHub عشان أسحب'); return; }
  const phrase = cfg.keyPhrase;
  if (!phrase) { toast('اكتب كلمة السر بتاعة المزامنة'); return; }
  const gist = await gh('/gists/' + cfg.code);
  const file = gist.files && gist.files['rehlti-sync.json'];
  if (!file) { toast('الملف مش موجود في المزامنة'); return; }
  let content = file.content;
  if (file.truncated && file.raw_url) { content = await (await fetch(file.raw_url)).text(); }
  const payload = await decryptState(phrase, JSON.parse(content).blob);
  const keepProfile = S.profile && S.profile.name;
  S = Object.assign(blank(), payload.data);
  if (keepProfile && !(S.profile && S.profile.name)) S.profile.name = keepProfile;
  S.onboarded = true;
  save(); cfg.lastPull = Date.now(); save();
  render(); toast('اتسحبت آخر نسخة');
}

let syncTimer = null;
function scheduleAutoPush() {
  const cfg = syncCfg();
  if (!cfg.auto || !cfg.code || !cfg.token || !cfg.keyPhrase) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { syncPush().catch(() => {}); }, 5000);
}

/* ================= واجهة المزامنة ================= */
function syncSheet() {
  const cfg = syncCfg();
  const on = !!cfg.code;
  openSheet('<h3>المزامنة بين الأجهزة</h3>' +
    '<p class="sheet-sub">بياناتك بتتشفر على جهازك قبل ما تترفع، والسيرفر بيشوف تشفير بس. بتخليك تفتح نفس الخطط والمهام من الموبايل واللابتوب.</p>' +
    (on
      ? '<div class="card" style="box-shadow:none;background:#F3EAFE;margin-bottom:12px"><div class="tiny">المزامنة شغالة · كود: <b>' + esc(cfg.code.slice(0, 10)) + '…</b></div>' +
        '<div class="tiny" style="margin-top:4px">كلمة السر: <b style="direction:ltr;display:inline-block">' + esc(cfg.keyPhrase || '—') + '</b></div>' +
        '<div class="tiny" style="margin-top:4px">آخر رفع: ' + (cfg.lastPush ? new Date(cfg.lastPush).toLocaleString('ar-EG') : 'لسه') + '</div></div>'
      : '') +
    '<div class="field"><label>توكن GitHub (صلاحية gist بس)</label>' +
    '<input class="input" id="syncToken" value="' + esc(cfg.token) + '" placeholder="ghp_...">' +
    '<div class="tiny" style="margin-top:6px">اعمله من <a href="https://github.com/settings/tokens/new?scopes=gist&description=rehlti-sync" target="_blank" rel="noopener" style="color:var(--brand)">github.com/settings/tokens</a> واختار gist بس.</div></div>' +
    '<div class="field"><label>كلمة سر المزامنة</label>' +
    '<input class="input" id="syncPhrase" value="' + esc(cfg.keyPhrase || '') + '" placeholder="اكتب كلمة طويلة تفتكرها">' +
    '<div class="tiny" style="margin-top:6px">نفس الكلمة على الجهاز التاني. من غيرها البيانات متفتحش.</div></div>' +
    '<div style="display:grid;gap:10px;margin-top:14px">' +
    '<button class="btn btn-primary btn-block" data-act="sync-save">حفظ الإعدادات</button>' +
    (on
      ? '<button class="btn btn-block" data-act="sync-push">ارفع نسخة دلوقتي</button>' +
        '<button class="btn btn-block" data-act="sync-pull">اسحب آخر نسخة</button>'
      : '<button class="btn btn-block" data-act="sync-new">أنشئ مزامنة جديدة</button>') +
    '</div>' +
    (on ? '' : '<div class="field" style="margin-top:14px"><label>أو اربط جهاز بكود موجود</label>' +
      '<input class="input" id="syncJoin" placeholder="كود المزامنة أو رقم الـgist"></div>' +
      '<button class="btn btn-block" data-act="sync-join">اربط الجهاز</button>') +
    '<p class="tiny" style="margin-top:14px">ملاحظة: المزامنة بتحصل وقت ما تفتح التطبيق أو بعد أي تعديل (بنتأكد إن فيه نت). لو النت قطع، بياناتك بتفضل على الجهاز.</p>');
}

ACTIONS['open-sync'] = syncSheet;
ACTIONS['sync-save'] = function () {
  const cfg = syncCfg();
  const t = $('#syncToken'), p = $('#syncPhrase');
  if (t) cfg.token = t.value.trim();
  if (p) cfg.keyPhrase = p.value.trim();
  save(); toast('اتحفظ'); syncSheet();
};
ACTIONS['sync-new'] = async function () {
  try {
    const cfg = syncCfg();
    const t = $('#syncToken'), p = $('#syncPhrase');
    if (t) cfg.token = t.value.trim();
    if (p && p.value.trim()) cfg.keyPhrase = p.value.trim(); else cfg.keyPhrase = newSyncCode();
    save();
    await syncCreate();
    syncSheet();
  } catch (e) { toast('فشلت: ' + String(e.message || e).slice(0, 60)); }
};
ACTIONS['sync-push'] = async function () { try { await syncPush(); syncSheet(); } catch (e) { toast('فشل الرفع: ' + String(e.message || e).slice(0, 60)); } };
ACTIONS['sync-pull'] = async function () { try { await syncPull(); closeSheet(); } catch (e) { toast('فشل السحب: ' + String(e.message || e).slice(0, 60)); } };
ACTIONS['sync-join'] = function () {
  const cfg = syncCfg();
  const j = $('#syncJoin');
  if (j && j.value.trim()) cfg.code = j.value.trim();
  save(); toast('اتربط، اضغط اسحب آخر نسخة'); syncSheet();
};

/* ================= التشغيل ================= */
(function boot4() {
  const start = () => {
    try { startReminderTicker(); } catch (e) {}
    try { mirrorReminderState(); } catch (e) {}
    if (syncCfg().code && syncCfg().token && syncCfg().keyPhrase) {
      setTimeout(() => { syncPull().catch(() => {}); }, 1500);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 0);
})();
