let sb = null, hls = null, gateCb = null, searchDeb = null, duelIv = null, slideIv = null, adIv = null;
const S = { set: {}, titles: [], tg: [], genres: [], cats: [], countries: [], secs: [], ads: [], notifs: [], msgs: [], sponsors: [], leaders: [], poll: null, popups: [], favs: [], hist: [], user: null, prof: null, lang: 'fa', tab: 'home', sType: 'all', sGenre: null, sMinRate: 0, sPage: 1, curTitle: null, curEp: null, curEps: [], curEpIdx: -1, serAudio: 'dubbed', cues: [], lastSave: 0, activeSrcs: [], activeSubs: [], curAudio: 'dubbed', subSize: 18, subColor: '#ffffff', replyTo: null, locked: false, bright: 1, rate: 1, isLand: false, slideIdx: 0, adIdx: 0 };
const $ = (id) => document.getElementById(id);
const toEn = (s) => String(s ?? '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const norm = (s) => toEn(s || '').toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[\u200c]/g, ' ');
const haptic = (ms = 16) => { try { window.BloodNative?.vibrate ? window.BloodNative.vibrate(ms) : navigator.vibrate?.(ms); } catch (e) {} };
const voterKey = () => { if (S.user) return S.user.id; let k = localStorage.getItem('blad_voter'); if (!k) { k = 'g_' + Math.random().toString(36).slice(2); localStorage.setItem('blad_voter', k); } return k; };

function getClient() { if (!window.supabase) return null; const u = (S.set?.api_proxy_url || '').trim() || 'https://kspqjyhvammehxvuyova.supabase.co'; if (!sb) sb = window.supabase.createClient(u, 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x', { auth: { persistSession: true, autoRefreshToken: true } }); return sb; }
function applySafeTop() { const nt = window.BloodNative?.getSafeTop ? window.BloodNative.getSafeTop() : 0; document.documentElement.style.setProperty('--safe-top', nt ? (nt + 6) + 'px' : 'max(14px, env(safe-area-inset-top))'); }
function updateNetUI() { const on = navigator.onLine; if ($('netBanner')) $('netBanner').classList.toggle('hidden', on); if ($('netDot')) $('netDot').style.background = on ? '#22c55e' : '#ef4444'; }
window.addEventListener('online', () => { updateNetUI(); boot(); }); window.addEventListener('offline', updateNetUI);

async function boot() {
  applySafeTop(); updateNetUI();
  try { const raw = localStorage.getItem('blad_cache_v5'); if (raw) { Object.assign(S, JSON.parse(raw)); applyTheme(); populateFilters(); renderAll(); } } catch (e) {}
  try {
    let w = 0; while (!window.supabase && w < 14) { await new Promise(r => setTimeout(r, 250)); w++; }
    const c = getClient(); if (!c || !navigator.onLine) return;
    const res = await Promise.all([
      c.from('app_settings').select('*').eq('id', 1).maybeSingle(),
      c.from('titles').select('*').eq('is_published', true).eq('is_archived', false).order('last_content_update', { ascending: false }).limit(250),
      c.from('title_genres').select('*'), c.from('genres').select('*'), c.from('categories').select('*').order('sort_order'),
      c.from('countries').select('*').order('name_fa'), c.from('home_sections').select('*').eq('is_active', true).order('sort_order'),
      c.from('ads').select('*').eq('is_active', true).order('priority', { ascending: false }),
      c.from('notifications').select('*').order('created_at', { ascending: false }).limit(15),
      c.from('polls').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(1),
      c.from('popups').select('*').eq('is_active', true).order('created_at', { ascending: false }),
      c.from('sponsors').select('*').order('sort_order'),
      c.from('profiles').select('full_name,badge_label,likes_received').order('likes_received', { ascending: false }).limit(10)
    ]);
    S.set = res[0].data || { app_name: 'BLOOD MOVIE', primary_color: '#E50914', background_color: '#07070B' };
    S.titles = res[1].data || []; S.tg = res[2].data || []; S.genres = res[3].data || []; S.cats = res[4].data || [];
    S.countries = res[5].data || []; S.secs = res[6].data || []; S.ads = res[7].data || []; S.notifs = res[8].data || [];
    S.poll = res[9].data?.[0] || null; S.popups = res[10].data || []; S.sponsors = res[11].data || []; S.leaders = res[12].data || [];
    localStorage.setItem('blad_cache_v5', JSON.stringify({ set: S.set, titles: S.titles, tg: S.tg, genres: S.genres, cats: S.cats, countries: S.countries, secs: S.secs, ads: S.ads, notifs: S.notifs, poll: S.poll, sponsors: S.sponsors, leaders: S.leaders }));
    try { const { data: auth } = await c.auth.getUser(); S.user = auth?.user || null; if (S.user) await loadUserData(); } catch (e) {}
    applyTheme(); populateFilters(); renderAll(); showActivePopup();
    const deepId = new URLSearchParams(location.search).get('title'); if (deepId && S.titles.some(x => x.id === deepId)) openTitle(deepId);
  } catch (e) {}
}

async function loadUserData() {
  const [f, h, p, m] = await Promise.all([sb.from('favorites').select('*, titles(*)').eq('user_id', S.user.id), sb.from('watch_history').select('*, titles(*), episodes(episode_number,title_fa)').eq('user_id', S.user.id).order('updated_at', { ascending: false }), sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle(), sb.from('user_messages').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }).limit(10)]);
  S.favs = f.data || []; S.hist = h.data || []; S.prof = p.data || null; S.msgs = m.data || [];
  if (S.prof?.avatar_url) $('hdrAvatar').src = S.prof.avatar_url;
}

function openQuickSearch() { $('qsInput').value = ''; $('qsResults').innerHTML = ''; $('quickSearchModal').classList.remove('hidden'); setTimeout(() => $('qsInput').focus(), 100); }
function runQuickSearch() {
  const q = norm($('qsInput').value).trim();
  if (!q) { $('qsResults').innerHTML = ''; return; }
  const res = S.titles.filter(x => norm(`${x.title_fa} ${x.title_en} ${x.alt_keywords}`).includes(q)).slice(0, 10);
  $('qsResults').innerHTML = res.map(x => `<div onclick="$('quickSearchModal').classList.add('hidden');openTitle('${x.id}')" class="flex gap-2.5 items-center p-2 rounded-xl bg-black/40 hover:bg-white/10 cursor-pointer"><img src="${x.poster_url || ''}" class="w-10 h-14 rounded-lg object-cover" /><div class="flex-1 min-w-0"><div class="text-xs font-bold truncate">${tName(x)}</div><div class="mt-0.5">${ratingsRow(x)}</div></div></div>`).join('') || '<div class="text-xs text-gray-400 text-center py-4">نتیجه‌ای یافت نشد</div>';
}

function openNotifsModal() {
  haptic(); const latestId = S.notifs[0]?.id ? String(S.notifs[0].id) : '';
  if (latestId) localStorage.setItem('blad_seen_notif', latestId);
  $('hdrBellDot').classList.add('hidden');
  const all = [...S.msgs.map(m => ({ title_fa: 'پیام ویژه: ' + m.title_fa, body_fa: m.body_fa })), ...S.notifs];
  $('notifsModalList').innerHTML = all.map(n => `<div class="p-3.5 rounded-2xl bg-black/50 ring-1 ring-white/10 space-y-1"><div class="text-xs font-black text-amber-400">${n.title_fa}</div><div class="text-xs text-gray-300 leading-5">${n.body_fa}</div></div>`).join('') || '<div class="text-xs text-gray-400 text-center py-6">اعلان جدیدی نیست.</div>';
  $('notifsModal').classList.remove('hidden');
}

function showActivePopup() {
  const now = Date.now(), p = S.popups.find(x => (!x.start_at || new Date(x.start_at).getTime() <= now) && (!x.end_at || new Date(x.end_at).getTime() >= now));
  if (!p) return;
  const med = p.media_url ? (p.media_type === 'video' ? `<video src="${p.media_url}" autoplay muted loop playsinline class="w-full h-44 object-cover"></video>` : `<img src="${p.media_url}" class="w-full h-44 object-cover" />`) : '';
  $('popupBox').innerHTML = `<div style="background:linear-gradient(145deg,${p.grad_from || '#240a12'},${p.grad_via || '#4c0918'},${p.grad_to || '#0b0b10'});text-align:${p.body_align || 'center'}">${med}<div class="p-5 space-y-3"><div class="text-xs font-black" style="color:${p.icon_color || '#F59E0B'}">★ ${(p.icon_name || 'VIP').toUpperCase()}</div><div style="font-size:${p.title_size || 20}px;color:${p.title_color || '#fff'};font-weight:${p.title_weight || '900'}">${p.title_fa}</div><p style="font-size:${p.body_size || 13}px;color:${p.body_color || '#D1D5DB'}">${p.body_fa || ''}</p><div class="flex gap-2 pt-1">${p.link_url ? `<a href="${p.link_url}" target="_blank" class="flex-1 py-2.5 rounded-xl text-xs font-bold text-white" style="background:${p.btn_color || '#E50914'}">${p.btn_text || 'مشاهده'}</a>` : ''}<button onclick="$('popupModal').classList.add('hidden')" class="flex-1 py-2.5 rounded-xl bg-white/15 text-xs font-bold">بستن</button></div></div></div>`;
  $('popupModal').classList.remove('hidden');
}

function renderAdsAt(page, pos) {
  if (S.set.ads_enabled === false) return '';
  const now = Date.now();
  const list = S.ads.filter(a => (a.placement_page === page || a.placement_page === 'all') && a.placement_pos === pos && (!a.start_at || new Date(a.start_at).getTime() <= now) && (!a.end_at || new Date(a.end_at).getTime() >= now));
  if (!list.length) return '';
  list.forEach(a => sb?.rpc('track_ad_event', { p_ad_id: a.id, p_click: false }).then(() => {}, () => {}));
  return `<div id="adWrap-${page}-${pos}" class="ad-slider flex gap-3 overflow-x-auto snap-x no-scrollbar">${list.map(a => `<a onclick="sb?.rpc('track_ad_event',{p_ad_id:${a.id},p_click:true}).then(()=>{},()=>{})" href="${a.target_url || '#'}" target="_blank" class="shrink-0 relative overflow-hidden ring-1 ring-white/15 shadow-lg block snap-center" style="width:${a.width_val || '100%'};height:${a.height_val || '140px'};background:${a.bg_style};border-radius:${a.border_radius || 16}px;color:${a.text_color || '#fff'};font-size:${a.font_size || 13}px">${a.media_url ? `<img loading="lazy" src="${a.media_url}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" />` : ''}<div style="position:absolute;inset-x:0;bottom:0;z-index:2;padding:${a.padding_val || 10}px;background:linear-gradient(to top,rgba(0,0,0,0.92),rgba(0,0,0,0.5),transparent);display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="flex-1 min-w-0"><div class="font-black truncate">${a.title}</div><div class="text-[10px] opacity-85 truncate">${a.description || ''}</div></div><span class="px-3 py-1 rounded-lg text-[10px] font-bold shrink-0" style="background:${a.btn_color || '#E50914'};color:#fff">${a.btn_text || 'مشاهده'}</span></div></a>`).join('')}</div>`;
}

function checkGate(fn) { const reqAuth = S.set.require_auth !== false, tgUrl = (S.set.telegram_url || '').trim(), tgSeen = localStorage.getItem('blad_tg_seen') === '1'; if (reqAuth && !S.user) { gateCb = fn; openAuthModal('login'); return; } if (S.set.require_telegram !== false && tgUrl && !tgSeen) { gateCb = fn; openAuthModal('tg'); return; } fn(); }
function openAuthModal(step = 'login') { $('authStepLogin').classList.toggle('hidden', step !== 'login'); $('authStepTg').classList.toggle('hidden', step !== 'tg'); $('authModal').classList.remove('hidden'); }
async function doAuth(isUp, eId = 'aEmail', pId = 'aPass', mId = 'aMsg') {
  const e = $(eId).value.trim(), p = $(pId).value; if (!e || p.length < 6) { $(mId).innerText = 'ایمیل معتبر و رمز حداقل 6 حرف'; return; }
  const res = isUp ? await sb.auth.signUp({ email: e, password: p }) : await sb.auth.signInWithPassword({ email: e, password: p });
  if (res.error) { $(mId).innerText = res.error.message; return; }
  S.user = res.data.user; if (S.user) await loadUserData(); renderAll(); $('authModal').classList.add('hidden');
  if (gateCb) { const fn = gateCb; gateCb = null; checkGate(fn); }
}
function startTgJoin() { const u = (S.set.telegram_url || '').trim(); localStorage.setItem('blad_tg_seen', '1'); window.BloodNative?.openUrl ? window.BloodNative.openUrl(u) : window.open(u, '_blank'); setTimeout(() => { $('authModal').classList.add('hidden'); if (gateCb) { const fn = gateCb; gateCb = null; fn(); } }, 1200); }
