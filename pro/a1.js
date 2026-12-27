let sb = null, hls = null;
const S = { set: {}, titles: [], tg: [], genres: [], cats: [], countries: [], secs: [], ads: [], notifs: [], favs: [], hist: [], user: null, lang: 'fa', tab: 'home', sType: 'all', sGenre: null, curTitle: null, curEp: null, curEps: [], curEpIdx: -1, cues: [], lastSave: 0, activeSrcs: [], activeSubs: [], curUrl: '' };
const $ = (id) => document.getElementById(id);
const norm = (s) => (s || '').toLowerCase().replace(/[ي]/g, 'ی').replace(/[ك]/g, 'ک').replace(/[\u200c]/g, ' ').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const voterKey = () => { if (S.user) return S.user.id; let k = localStorage.getItem('blad_voter'); if (!k) { k = 'g_' + Math.random().toString(36).slice(2); localStorage.setItem('blad_voter', k); } return k; };

function getClient() {
  if (!window.supabase) return null;
  if (!sb) sb = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x');
  return sb;
}

async function boot() {
  try {
    $('pane-home').innerHTML = '<div class="text-center py-16 text-xs text-gray-400">در حال آماده‌سازی هوشمند...</div>';
    const c = getClient();
    if (!c) { $('pane-home').innerHTML = '<div class="text-center py-16 text-xs text-red-400">اتصال برقرار نشد.</div>'; return; }
    const [sR, tR, tgR, gR, caR, coR, secR, adR, nfR] = await Promise.all([
      c.from('app_settings').select('*').eq('id', 1).maybeSingle(),
      c.from('titles').select('*').eq('is_published', true).order('created_at', { ascending: false }),
      c.from('title_genres').select('*'), c.from('genres').select('*'),
      c.from('categories').select('*').order('sort_order'), c.from('countries').select('*').order('name_fa'),
      c.from('home_sections').select('*').eq('is_active', true).order('sort_order'),
      c.from('ads').select('*').eq('is_active', true),
      c.from('notifications').select('*').order('created_at', { ascending: false }).limit(10)
    ]);
    if (tR.error) { $('pane-home').innerHTML = `<div class="text-center py-16 text-xs text-red-400">خطا: ${tR.error.message}</div>`; return; }
    S.set = sR.data || { app_name: 'BLOODMOVIE', primary_color: '#E50914', background_color: '#07070B', default_language: 'fa', glass_mode: true };
    S.lang = localStorage.getItem('blad_lang') || S.set.default_language || 'fa';
    S.titles = tR.data || []; S.tg = tgR.data || []; S.genres = gR.data || [];
    S.cats = caR.data || []; S.countries = coR.data || [];
    S.secs = secR.data || []; S.ads = adR.data || []; S.notifs = nfR.data || [];
    try { const { data: auth } = await c.auth.getUser(); S.user = auth?.user || null; if (S.user) await loadUserData(); } catch (e) {}
    applyTheme(); populateFilters(); renderAll();
  } catch (err) { $('pane-home').innerHTML = `<div class="text-center py-16 text-xs text-red-400">خطا: ${err.message}</div>`; }
}

async function loadUserData() {
  const [f, h] = await Promise.all([
    sb.from('favorites').select('*, titles(*)').eq('user_id', S.user.id),
    sb.from('watch_history').select('*, titles(*)').eq('user_id', S.user.id).order('updated_at', { ascending: false })
  ]);
  S.favs = f.data || []; S.hist = h.data || [];
}

function applyTheme() {
  const p = S.set.primary_color || '#E50914', bg = S.set.background_color || '#07070B';
  document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--p', p);
  document.body.style.background = bg;
  $('glassOrbs').classList.toggle('hidden', S.set.glass_mode === false);
  if (S.set.maintenance_mode) { $('maintBox').classList.remove('hidden'); $('maintMsg').innerText = S.set.maintenance_message || 'در حال به‌روزرسانی...'; $('mainApp').classList.add('hidden'); return; }
  $('maintBox').classList.add('hidden'); $('mainApp').classList.remove('hidden');
  $('brandName').innerText = S.set.app_name || 'BLOODMOVIE';
  $('brandTag').innerText = S.lang === 'fa' ? (S.set.tagline_fa || '') : (S.set.tagline_en || '');
  if (S.set.logo_url) { $('brandLogo').src = S.set.logo_url; $('brandLogo').classList.remove('hidden'); }
}

function populateFilters() {
  $('fCountry').innerHTML = `<option value="">${S.lang === 'fa' ? 'همه کشورها' : 'All Countries'}</option>` + S.countries.map(c => `<option value="${c.id}">${S.lang === 'fa' ? c.name_fa : c.name_en}</option>`).join('');
  $('fCat').innerHTML = `<option value="">${S.lang === 'fa' ? 'همه دسته‌ها' : 'All Categories'}</option>` + S.cats.map(c => `<option value="${c.id}">${S.lang === 'fa' ? c.name_fa : c.name_en}</option>`).join('');
}

function switchTab(t) {
  S.tab = t;
  document.querySelectorAll('.p-pane').forEach(x => x.classList.add('hidden'));
  $('pane-' + t).classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(b => {
    const active = b.dataset.tab === t; b.style.color = active ? 'var(--p)' : '#8E8EA4';
    b.classList.toggle('bg-white/15', active);
  });
  if (t === 'list') renderListTab(); if (t === 'profile') renderProfile();
}

const glassCls = () => S.set.glass_mode !== false ? 'bg-white/[0.06] backdrop-blur-xl ring-1 ring-white/15 shadow-xl' : 'bg-[#14141C] ring-1 ring-white/10';
const tName = (x) => S.lang === 'fa' ? x.title_fa : (x.title_en || x.title_fa);
const cardHtml = (x, rank = null) => `<div onclick="openTitle('${x.id}')" class="shrink-0 w-32 cursor-pointer active:scale-95 transition"><div class="relative w-32 h-48 rounded-2xl overflow-hidden ${glassCls()}"><img src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent"></div><span class="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-bold text-amber-400">★ ${x.imdb_rating || '8.0'}</span>${rank ? `<span class="absolute -bottom-2 right-1 text-5xl font-black text-white/95 drop-shadow">${rank}</span>` : ''}</div><div class="mt-2 text-xs font-bold truncate">${tName(x)}</div><div class="text-[10px] text-gray-400">${x.release_year || ''} • ${x.type === 'movie' ? (S.lang === 'fa' ? 'فیلم' : 'Movie') : (S.lang === 'fa' ? 'سریال' : 'Series')}</div></div>`;

function donateCardHtml() {
  if (S.set.donate_enabled === false) return '';
  const url = (S.set.donate_url || '').trim();
  const action = url ? `window.open('${url}','_blank')` : `alert('لینک دونیت هنوز در پنل مدیریت ثبت نشده است.')`;
  return `<div class="rounded-3xl p-5 ${glassCls()} bg-gradient-to-br from-rose-600/20 via-white/[0.04] to-amber-500/10 space-y-2.5"><div class="flex items-center justify-between"><h3 class="font-black text-sm text-rose-300">❤️ ${S.set.donate_title_fa || 'حمایت از مدیران'}</h3><span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">حمایت مالی</span></div><p class="text-xs text-gray-300 leading-5">${S.set.donate_text_fa || 'با حمایت خود به نگهداری سرورها کمک کنید.'}</p><button onclick="${action}" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-extrabold shadow-lg active:scale-95 transition">${S.set.donate_button_fa || 'حمایت و دونیت ❤️'}</button></div>`;
}
