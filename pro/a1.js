let sb = null, hls = null, gateCb = null, searchLogTimer = null, searchDebTimer = null;
const S = { set: {}, titles: [], tg: [], genres: [], cats: [], countries: [], secs: [], ads: [], notifs: [], poll: null, popup: null, sponsors: [], favs: [], hist: [], msgs: [], leaders: [], user: null, prof: null, lang: 'fa', tab: 'home', sType: 'all', sGenre: null, sExcl: [], sYear: 0, curTitle: null, curEp: null, curEps: [], curEpIdx: -1, cues: [], lastSave: 0, activeSrcs: [], activeSubs: [], curAudio: 'dubbed', subSize: 16, subColor: '#ffffff', replyTo: null, locked: false, bright: 1, hudTimer: null, aspect: 0, rate: 1, isLand: false };
const $ = (id) => document.getElementById(id);
const toEn = (s) => String(s ?? '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const norm = (s) => toEn(s || '').toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[\u200c]/g, ' ');
const withTimeout = (p, ms = 9000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const haptic = (ms = 16) => { try { window.BloodNative?.vibrate ? window.BloodNative.vibrate(ms) : navigator.vibrate?.(ms); } catch (e) {} };
const voterKey = () => { if (S.user) return S.user.id; let k = localStorage.getItem('blad_voter'); if (!k) { k = 'g_' + Math.random().toString(36).slice(2); localStorage.setItem('blad_voter', k); } return k; };

function getClient() {
  if (!window.supabase) return null;
  const baseUrl = (S.set?.api_proxy_url || '').trim() || 'https://kspqjyhvammehxvuyova.supabase.co';
  if (!sb) sb = window.supabase.createClient(baseUrl, 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x', { auth: { persistSession: true, autoRefreshToken: true } });
  return sb;
}

function applySafeTop() { const nt = window.BloodNative?.getSafeTop ? window.BloodNative.getSafeTop() : 0; document.documentElement.style.setProperty('--safe-top', nt ? (nt + 6) + 'px' : 'max(14px, env(safe-area-inset-top))'); }
function updateNetUI() { const on = navigator.onLine; if ($('netBanner')) $('netBanner').classList.toggle('hidden', on); if ($('netDot')) $('netDot').style.background = on ? '#22c55e' : '#ef4444'; }
window.addEventListener('online', () => { updateNetUI(); boot(); });
window.addEventListener('offline', updateNetUI);
function hideSplash() { const sp = $('appSplash'); if (sp && !sp.classList.contains('hidden')) { sp.style.opacity = '0'; setTimeout(() => sp.classList.add('hidden'), 300); } }

function checkVpnBlock() {
  if (window.BloodNative?.isVpnOn && window.BloodNative.isVpnOn()) {
    hideSplash();
    $('pane-home').innerHTML = '<div class="rounded-3xl bg-rose-950/60 border border-rose-500/40 p-6 text-center space-y-3 my-8"><div class="text-base font-black text-rose-300">فیلترشکن (VPN) شما روشن است!</div><p class="text-xs text-gray-300 leading-5">برای اتصال سریع به سرورها و تماشای بدون لگ، لطفاً VPN خود را خاموش کنید و دکمه زیر را بزنید.</p><button onclick="boot()" style="background:var(--p)" class="px-5 py-2.5 rounded-xl text-xs font-bold">بررسی مجدد و ورود</button></div>';
    return true;
  }
  return false;
}

function hydrateCache() { try { const raw = localStorage.getItem('blad_cache_v4'); if (!raw) return false; Object.assign(S, JSON.parse(raw)); applyTheme(); populateFilters(); renderAll(); hideSplash(); return true; } catch (e) { return false; } }

async function boot() {
  applySafeTop(); updateNetUI();
  if (checkVpnBlock()) return;
  const hadCache = hydrateCache();
  try {
    let wait = 0; while (!window.supabase && wait < 14) { await new Promise(r => setTimeout(r, 250)); wait++; }
    const c = getClient(); if (!c) { if (!hadCache) $('pane-home').innerHTML = '<div class="text-center py-16 text-xs text-rose-400">خطا در اتصال.</div>'; hideSplash(); return; }
    if (!navigator.onLine) { hideSplash(); return; }
    await fetchAllData(c);
    try { const { data: auth } = await withTimeout(c.auth.getUser(), 5000); S.user = auth?.user || null; if (S.user) await loadUserData(); } catch (e) {}
    c.rpc('ping_presence', { p_session: voterKey(), p_hour: -1 }).then(() => {}, () => {});
    const ref = new URLSearchParams(location.search).get('ref');
    if (ref && !localStorage.getItem('blad_ref_' + ref)) { localStorage.setItem('blad_ref_' + ref, '1'); c.rpc('track_campaign', { p_code: ref, p_is_signup: false }).then(() => {}, () => {}); }
    applyTheme(); populateFilters(); renderAll(); hideSplash(); showPopupIfAny(); setupRealtime(c);
    if (S.titles[0]) try { window.BloodNative?.setWidget(tName(S.titles[0]), 'IMDb ' + toEn(S.titles[0].imdb_rating || 8)); } catch (e) {}
    const deepId = new URLSearchParams(location.search).get('title'); if (deepId && S.titles.some(x => x.id === deepId)) openTitle(deepId);
  } catch (err) {
    hideSplash(); if (!hadCache) $('pane-home').innerHTML = '<div class="text-center py-16 space-y-3"><div class="text-xs text-rose-400">اتصال برقرار نشد.</div><button onclick="boot()" class="px-4 py-2 rounded-xl bg-red-600 text-xs font-bold">تلاش مجدد</button></div>';
  }
}

async function fetchAllData(c) {
  const res = await withTimeout(Promise.all([
    c.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    c.from('titles').select('*').eq('is_published', true).eq('is_archived', false).order('last_content_update', { ascending: false }),
    c.from('title_genres').select('*'), c.from('genres').select('*'), c.from('categories').select('*').order('sort_order'), c.from('countries').select('*').order('name_fa'),
    c.from('home_sections').select('*').eq('is_active', true).order('sort_order'), c.from('ads').select('*').eq('is_active', true),
    c.from('notifications').select('*').order('created_at', { ascending: false }).limit(10), c.from('polls').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(1),
    c.from('popups').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(1), c.from('sponsors').select('*').order('sort_order'),
    c.from('banned_devices').select('device_id').eq('device_id', voterKey()).maybeSingle(),
    c.from('profiles').select('full_name,avatar_url,badge_label,likes_received').order('likes_received', { ascending: false }).limit(5)
  ]));
  if (res[12]?.data) { document.body.innerHTML = '<div style="padding:40px;text-align:center;color:#ef4444">دسترسی این دستگاه مسدود شده است.</div>'; return; }
  S.set = res[0].data || { app_name: 'BLOODMOVIE', primary_color: '#E50914', background_color: '#07070B', glass_mode: true };
  S.lang = localStorage.getItem('blad_lang') || S.set.default_language || 'fa';
  S.titles = res[1].data || []; S.tg = res[2].data || []; S.genres = res[3].data || []; S.cats = res[4].data || [];
  S.countries = res[5].data || []; S.secs = res[6].data || []; S.ads = res[7].data || []; S.notifs = res[8].data || [];
  S.poll = res[9].data?.[0] || null; S.popup = res[10].data?.[0] || null; S.sponsors = res[11].data || []; S.leaders = res[13].data || [];
  localStorage.setItem('blad_cache_v4', JSON.stringify({ set: S.set, titles: S.titles, tg: S.tg, genres: S.genres, cats: S.cats, countries: S.countries, secs: S.secs, ads: S.ads, notifs: S.notifs, poll: S.poll, sponsors: S.sponsors, leaders: S.leaders }));
}

function setupRealtime(c) { try { c.channel('blad-live').on('postgres_changes', { event: '*', schema: 'public', table: 'titles' }, async () => { await fetchAllData(c); renderAll(); }).on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, async () => { await fetchAllData(c); applyTheme(); renderAll(); }).subscribe(); } catch (e) {} }
async function loadUserData() {
  const [f, h, p, m] = await Promise.all([sb.from('favorites').select('*, titles(*)').eq('user_id', S.user.id), sb.from('watch_history').select('*, titles(*), episodes(episode_number,title_fa)').eq('user_id', S.user.id).order('updated_at', { ascending: false }), sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle(), sb.from('user_messages').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }).limit(10)]);
  S.favs = f.data || []; S.hist = h.data || []; S.prof = p.data || null; S.msgs = m.data || [];
}
function checkGate(fn) {
  if (checkVpnBlock()) return;
  const reqAuth = S.set.require_auth !== false, tgUrl = (S.set.telegram_url || '').trim(), tgSeen = localStorage.getItem('blad_tg_seen') === '1';
  if (reqAuth && !S.user) { gateCb = fn; openAuthModal('login'); return; }
  if (S.set.require_telegram !== false && tgUrl && !tgSeen) { gateCb = fn; openAuthModal('tg'); return; }
  fn();
}
function openAuthModal(step = 'login') { $('authStepLogin').classList.toggle('hidden', step !== 'login'); $('authStepTg').classList.toggle('hidden', step !== 'tg'); $('tgStatus').innerText = ''; $('aMsg').innerText = ''; $('authModal').classList.remove('hidden'); }
async function doAuth(isUp, emailEl = 'aEmail', passEl = 'aPass', msgEl = 'aMsg') {
  const e = $(emailEl).value.trim(), p = $(passEl).value; if (!e || p.length < 6) { $(msgEl).innerText = 'ایمیل معتبر و رمز حداقل 6 حرف بنویسید.'; return; }
  $(msgEl).innerText = 'در حال بررسی...';
  try {
    const c = getClient(); if (!c) return $(msgEl).innerText = 'خطای اتصال.';
    const res = isUp ? await c.auth.signUp({ email: e, password: p }) : await c.auth.signInWithPassword({ email: e, password: p });
    if (res.error) { $(msgEl).innerText = res.error.message.includes('Invalid') ? 'ایمیل یا رمز اشتباه است.' : res.error.message; return; }
    S.user = res.data.user;
    if (S.user) {
      await c.from('profiles').upsert({ id: S.user.id, device_id: voterKey() }, { onConflict: 'id' });
      if (isUp && S.set.welcome_msg_fa) c.from('user_messages').insert({ user_id: S.user.id, title_fa: 'خوش آمدید', body_fa: S.set.welcome_msg_fa }).then(() => {}, () => {});
      await loadUserData();
    }
    renderAll(); $('authModal').classList.add('hidden');
    if (gateCb) { const fn = gateCb; gateCb = null; checkGate(fn); }
  } catch (err) { $(msgEl).innerText = 'خطای ارتباط با سرور.'; }
}
function startTgJoin() {
  const url = (S.set.telegram_url || '').trim(); if (!url) return;
  localStorage.setItem('blad_tg_seen', '1');
  if (window.BloodNative?.openUrl) window.BloodNative.openUrl(url); else window.open(url, '_blank');
  $('tgStatus').innerText = 'در حال باز کردن کانال...';
  setTimeout(() => { $('authModal').classList.add('hidden'); if (gateCb) { const fn = gateCb; gateCb = null; fn(); } }, 1200);
}
