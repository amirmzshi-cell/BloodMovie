let sb = null, hls = null, gateCb = null;
const S = { set: {}, titles: [], tg: [], genres: [], cats: [], countries: [], secs: [], ads: [], notifs: [], favs: [], hist: [], user: null, prof: null, lang: 'fa', tab: 'home', sType: 'all', sGenre: null, curTitle: null, curEp: null, curEps: [], curEpIdx: -1, cues: [], lastSave: 0, activeSrcs: [], activeSubs: [], curUrl: '', curAudio: 'all', subSize: 15, subColor: '#ffffff' };
const $ = (id) => document.getElementById(id);
const norm = (s) => (s || '').toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[\u200c]/g, ' ').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const withTimeout = (p, ms = 10000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const voterKey = () => { if (S.user) return S.user.id; let k = localStorage.getItem('blad_voter'); if (!k) { k = 'g_' + Math.random().toString(36).slice(2); localStorage.setItem('blad_voter', k); } return k; };

function getClient() {
  if (!window.supabase) return null;
  if (!sb) sb = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x');
  return sb;
}

function updateNetUI() {
  const on = navigator.onLine;
  if ($('netBanner')) $('netBanner').classList.toggle('hidden', on);
  if ($('netDot')) $('netDot').style.background = on ? '#22c55e' : '#ef4444';
}
window.addEventListener('online', () => { updateNetUI(); boot(); });
window.addEventListener('offline', updateNetUI);

function hideSplash() {
  const sp = $('appSplash');
  if (sp && !sp.classList.contains('hidden')) {
    sp.style.opacity = '0';
    setTimeout(() => sp.classList.add('hidden'), 350);
  }
}

function hydrateCache() {
  try {
    const raw = localStorage.getItem('blad_cache_v2');
    if (!raw) return false;
    const d = JSON.parse(raw);
    Object.assign(S, d);
    applyTheme(); populateFilters(); renderAll(); hideSplash();
    return true;
  } catch (e) { return false; }
}

async function boot() {
  updateNetUI();
  const hadCache = hydrateCache();
  try {
    const c = getClient();
    if (!c) { if (!hadCache && $('pane-home')) $('pane-home').innerHTML = '<div class="text-center py-16 text-xs text-rose-400">خطا در بارگذاری اتصال؛ اینترنت یا فیلترشکن را چک کنید.</div>'; hideSplash(); return; }
    if (!navigator.onLine) { hideSplash(); return; }
    const res = await withTimeout(Promise.all([
      c.from('app_settings').select('*').eq('id', 1).maybeSingle(),
      c.from('titles').select('*').eq('is_published', true).order('last_content_update', { ascending: false }),
      c.from('title_genres').select('*'), c.from('genres').select('*'),
      c.from('categories').select('*').order('sort_order'), c.from('countries').select('*').order('name_fa'),
      c.from('home_sections').select('*').eq('is_active', true).order('sort_order'),
      c.from('ads').select('*').eq('is_active', true),
      c.from('notifications').select('*').order('created_at', { ascending: false }).limit(10)
    ]));
    if (res[1].error) throw res[1].error;
    S.set = res[0].data || { app_name: 'BLOODMOVIE', primary_color: '#E50914', background_color: '#07070B', glass_mode: true };
    S.lang = localStorage.getItem('blad_lang') || S.set.default_language || 'fa';
    S.titles = res[1].data || []; S.tg = res[2].data || []; S.genres = res[3].data || [];
    S.cats = res[4].data || []; S.countries = res[5].data || [];
    S.secs = res[6].data || []; S.ads = res[7].data || []; S.notifs = res[8].data || [];
    localStorage.setItem('blad_cache_v2', JSON.stringify({ set: S.set, titles: S.titles, tg: S.tg, genres: S.genres, cats: S.cats, countries: S.countries, secs: S.secs, ads: S.ads, notifs: S.notifs }));
    try { const { data: auth } = await withTimeout(c.auth.getUser(), 5000); S.user = auth?.user || null; if (S.user) await loadUserData(); } catch (e) {}
    applyTheme(); populateFilters(); renderAll(); hideSplash();
  } catch (err) {
    hideSplash();
    if (!hadCache && $('pane-home')) $('pane-home').innerHTML = `<div class="text-center py-16 space-y-3"><div class="text-xs text-rose-400">ارتباط با سرور روی این اینترنت برقرار نشد.</div><button onclick="boot()" class="px-4 py-2 rounded-xl bg-red-600 text-xs font-bold">تلاش مجدد</button></div>`;
  }
}

async function loadUserData() {
  const [f, h, p] = await Promise.all([
    sb.from('favorites').select('*, titles(*)').eq('user_id', S.user.id),
    sb.from('watch_history').select('*, titles(*), episodes(episode_number,title_fa)').eq('user_id', S.user.id).order('updated_at', { ascending: false }),
    sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle()
  ]);
  S.favs = f.data || []; S.hist = h.data || []; S.prof = p.data || null;
}

function checkGate(fn) {
  const reqAuth = S.set.require_auth !== false, reqTg = S.set.require_telegram !== false && !!(S.set.telegram_url || '').trim();
  const tgDone = S.prof?.telegram_joined || localStorage.getItem('blad_tg_ok') === '1';
  if (reqAuth && !S.user) { gateCb = fn; openGateModal('auth'); return; }
  if (reqTg && !tgDone) { gateCb = fn; openGateModal('tg'); return; }
  fn();
}

function openGateModal(step) {
  $('gateStepAuth').classList.toggle('hidden', step !== 'auth');
  $('gateStepTg').classList.toggle('hidden', step !== 'tg');
  $('tgTitle').innerText = S.set.telegram_title_fa || 'عضویت در کانال تلگرام';
  $('tgStatus').innerText = ''; $('gMsg').innerText = '';
  $('gateModal').classList.remove('hidden');
}

async function gateAuth(isUp) {
  const e = $('gEmail').value.trim(), p = $('gPass').value;
  if (!e || !p) { $('gMsg').innerText = 'ایمیل و رمز را وارد کنید.'; return; }
  $('gMsg').innerText = 'در حال بررسی...';
  const res = isUp ? await sb.auth.signUp({ email: e, password: p }) : await sb.auth.signInWithPassword({ email: e, password: p });
  if (res.error) { $('gMsg').innerText = res.error.message; return; }
  S.user = res.data.user; if (S.user) await loadUserData(); renderProfile();
  $('gateModal').classList.add('hidden');
  if (gateCb) { const fn = gateCb; gateCb = null; checkGate(fn); }
}

function startTgJoin() {
  const url = (S.set.telegram_url || '').trim(); if (!url) return;
  window.open(url, '_blank');
  $('tgStatus').innerText = 'پس از عضویت در تلگرام، ۴ ثانیه صبر کنید و به برنامه برگردید...';
  setTimeout(async () => {
    localStorage.setItem('blad_tg_ok', '1');
    if (S.user) await sb.from('profiles').update({ telegram_joined: true }).eq('id', S.user.id);
    if (S.prof) S.prof.telegram_joined = true;
    $('gateModal').classList.add('hidden');
    if (gateCb) { const fn = gateCb; gateCb = null; fn(); }
  }, 3800);
}
