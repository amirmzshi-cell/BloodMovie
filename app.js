const sb = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x');
const app = { cfg: {}, titles: [], genres: [], sections: [], ads: [], poll: null, user: null, genreFilter: null };
const $ = (id) => document.getElementById(id);
const toEn = (s) => String(s ?? '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

function mediaUrl(u) {
  if (!u) return '';
  const cdn = (app.cfg.media_cdn_url || '').replace(/\/+$/, '');
  if (!cdn || !/^https?:\/\//i.test(u)) return u;
  try {
    const p = new URL(u);
    if (p.hostname.includes('supabase.co') || p.hostname.includes('tmdb.org') || p.hostname.includes('imdb')) {
      return cdn + p.pathname + p.search;
    }
  } catch {}
  return u;
}

function imdbBadge(r) {
  return `<span class="bm-imdb"><svg width="34" height="16" viewBox="0 0 64 30" class="shrink-0 rounded-[4px]"><rect width="64" height="30" rx="5" fill="#F5C518"/><text x="32" y="21" text-anchor="middle" fill="#000" font-size="16" font-weight="900" font-family="Arial,sans-serif">IMDb</text></svg><span class="text-xs font-black text-amber-400">${toEn(Number(r || 0).toFixed(1))}</span></span>`;
}

function toggleTopMenu(id) {
  const el = $(id); if (!el) return;
  el.classList.toggle('hidden');
}

function adBannerHtml(ad) {
  if (!ad || !ad.media_url) return '';
  const url = mediaUrl(ad.media_url);
  return `<a href="${ad.target_url || '#'}" target="_blank" rel="noopener" onclick="sb.from('ads').update({clicks_count:${(ad.clicks_count||0)+1}}).eq('id',${ad.id})" style="display:block;width:${ad.width_val||'100%'};height:${ad.height_val||'135px'};border-radius:${ad.border_radius||16}px;overflow:hidden"><img src="${url}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block" alt="" /></a>`;
}

async function castDuelVote(pollId, choice) {
  const vk = app.user?.id || (localStorage.bm_vk = localStorage.bm_vk || ('g_' + Math.random().toString(36).slice(2)));
  const { data, error } = await sb.rpc('cast_duel_vote', { p_poll_id: pollId, p_voter: vk, p_choice: choice });
  if (error) return alert(error.message);
  if (app.poll) { app.poll.votes_a = data.votes_a; app.poll.votes_b = data.votes_b; }
  renderHome();
}

function renderDuelHtml() {
  const p = app.poll; if (!p) return '';
  const a = app.titles.find(t => t.id === p.title_a_id), b = app.titles.find(t => t.id === p.title_b_id);
  if (!a || !b) return '';
  const ended = p.ends_at && new Date(p.ends_at) <= new Date();
  const va = p.votes_a || 0, vb = p.votes_b || 0, tot = Math.max(1, va + vb);
  let win = null;
  if (ended) win = p.winner_mode === 'manual_a' ? 'a' : p.winner_mode === 'manual_b' ? 'b' : (va >= vb ? 'a' : 'b');
  const card = (item, side) => {
    const isWin = ended && win === side, pct = Math.round(((side === 'a' ? va : vb) / tot) * 100);
    return `<div onclick="${ended ? `openTitleDetail('${item.id}')` : `castDuelVote(${p.id},'${side}')`}" class="cursor-pointer rounded-2xl bg-black/60 p-2.5 space-y-2 border border-white/10 ${isWin ? 'bm-winner' : ''}">
      ${isWin ? `<span class="bm-star" style="top:6px;right:8px">✦</span><span class="bm-star" style="top:12px;left:10px;animation-delay:.5s">★</span><span class="bm-star" style="bottom:36px;right:14px;animation-delay:1s">✦</span>` : ''}
      <img src="${mediaUrl(item.poster_url)}" loading="lazy" class="w-full h-44 object-cover rounded-xl" />
      <div class="text-xs font-bold truncate">${item.title_fa}</div>
      <div class="flex justify-between items-center text-[11px]">${imdbBadge(item.imdb_rating)}<span class="text-red-400 font-bold">${toEn(pct)}%</span></div>
      ${isWin ? '<div class="text-center text-[11px] font-black text-amber-300 bg-red-600/30 rounded-lg py-1">برنده واقعی دوئل هفته</div>' : `<div class="text-center text-[11px] bg-white/10 rounded-lg py-1">${ended ? toEn(side === 'a' ? va : vb) + ' رأی' : 'ثبت رأی'}</div>`}
    </div>`;
  };
  return `<section class="rounded-3xl bg-[#12121A] border border-white/10 p-4 space-y-3"><div class="flex justify-between items-center"><h3 class="text-sm font-black text-amber-300">${p.question_fa}</h3><span class="text-[10px] text-gray-400">${ended ? 'پایان یافته' : 'رأی‌گیری زنده'}</span></div><div class="grid grid-cols-2 gap-3">${card(a, 'a')}${card(b, 'b')}</div></section>`;
}function cardHtml(t, rank = null) {
  return `<div onclick="openTitleDetail('${t.id}')" class="w-32 sm:w-36 shrink-0 cursor-pointer space-y-1.5 relative">
    <div class="relative rounded-2xl overflow-hidden bg-white/5 aspect-[2/3]">
      <img src="${mediaUrl(t.poster_url)}" loading="lazy" decoding="async" class="w-full h-full object-cover" />
      ${rank ? `<span class="absolute top-1.5 right-1.5 bg-amber-500 text-black text-[10px] font-black px-1.5 py-0.5 rounded-md">#${toEn(rank)}</span>` : ''}
      ${t.has_dubbed ? '<span class="absolute bottom-1.5 left-1.5 bg-emerald-600/90 text-[9px] font-bold px-1.5 py-0.5 rounded">دوبله</span>' : ''}
    </div>
    <div class="text-xs font-bold truncate">${t.title_fa}</div>
    <div class="flex justify-between items-center">${imdbBadge(t.imdb_rating)}<span class="text-[10px] text-gray-400">${toEn(t.release_year||'')}</span></div>
  </div>`;
}

function getSectionItems(sec) {
  const pub = app.titles.filter(t => t.is_published !== false && !t.is_archived);
  const lim = sec.card_limit || 12;
  if (sec.section_type === 'top_250_movies') return pub.filter(t => t.type === 'movie' && t.is_top250).sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)).slice(0, 250);
  if (sec.section_type === 'top_250_series') return pub.filter(t => t.type === 'series' && t.is_top250).sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)).slice(0, 250);
  if (sec.section_type === 'latest_movies') return pub.filter(t => t.type === 'movie').slice(0, lim);
  if (sec.section_type === 'latest_series') return pub.filter(t => t.type === 'series').slice(0, lim);
  if (sec.section_type === 'top_movies') return [...pub.filter(t => t.type === 'movie')].sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)).slice(0, lim);
  if (sec.section_type === 'top_series') return [...pub.filter(t => t.type === 'series')].sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)).slice(0, lim);
  if (sec.section_type === 'hero_slider') return pub.filter(t => t.is_featured || (t.home_tags || []).includes('slider')).slice(0, 8);
  return pub.filter(t => (t.home_tags || []).includes(sec.section_type)).slice(0, lim);
}

function renderHome() {
  const homeAds = app.ads.filter(a => a.is_active && (a.placement_page === 'home' || a.placement_page === 'all'));
  const topAd = homeAds.find(a => a.placement_pos === 'top'), midAd = homeAds.find(a => a.placement_pos === 'middle');
  let html = topAd ? adBannerHtml(topAd) : '';
  if (app.genreFilter) {
    const gList = app.titles.filter(t => (t.title_genres || []).some(g => g.genre_id === app.genreFilter));
    html += `<div class="space-y-3"><div class="flex justify-between items-center"><h2 class="font-bold text-sm">نتایج ژانر</h2><button onclick="app.genreFilter=null;renderHome()" class="text-xs text-red-400">نمایش همه</button></div><div class="flex flex-wrap gap-3">${gList.map(x => cardHtml(x)).join('')}</div></div>`;
    $('appMain').innerHTML = html; return;
  }
  const secs = app.sections.length ? app.sections : [{ title_fa: '۲۵۰ فیلم برتر', section_type: 'top_250_movies' }, { title_fa: '۲۵۰ سریال برتر', section_type: 'top_250_series' }];
  secs.forEach((s, idx) => {
    const items = getSectionItems(s); if (!items.length) return;
    const isTop250 = s.section_type === 'top_250_movies' || s.section_type === 'top_250_series';
    const pad = s.section_style?.pad ? `padding:${s.section_style.pad}px 8px` : '';
    const bg = s.bg_color ? `background:${s.bg_color}` : '';
    html += `<section style="${bg};${pad}" class="rounded-2xl space-y-2.5"><h2 class="text-sm font-black flex items-center gap-2">${s.title_fa}</h2><div class="flex gap-3 overflow-x-auto pb-2">${items.map((t, i) => cardHtml(t, isTop250 ? i + 1 : null)).join('')}</div></section>`;
    if (idx === 1 && midAd) html += adBannerHtml(midAd);
    if (idx === 2) html += renderDuelHtml();
  });
  $('appMain').innerHTML = html;
}async function openTitleDetail(tid) {
  const t = app.titles.find(x => x.id === tid); if (!t) return;
  sb.from('titles').update({ views_count: (t.views_count || 0) + 1 }).eq('id', tid);
  if (app.user) {
    sb.from('watch_history').upsert({ user_id: app.user.id, title_id: tid, progress_seconds: 120 }, { onConflict: 'user_id,title_id' });
    sb.from('watch_logs').insert({ watch_hour: new Date().getHours() });
  }
  let extra = '';
  if (t.type === 'movie') {
    const { data: vs } = await sb.from('video_sources').select('*').eq('title_id', tid);
    extra = `<div class="space-y-2"><h4 class="text-xs font-bold text-red-400">لینک‌های پخش و دانلود</h4>${(vs||[]).map(v => `<a href="${v.video_url}" target="_blank" class="flex justify-between bg-white/10 p-2.5 rounded-xl text-xs"><span>${v.quality} • ${v.release_type||''}</span><span class="text-emerald-400">${v.audio_type==='dubbed'?'دوبله':'زیرنویس'}</span></a>`).join('') || '<p class="text-xs text-gray-400">لینکی ثبت نشده</p>'}</div>`;
  } else {
    const { data: sns } = await sb.from('seasons').select('*').eq('title_id', tid).order('season_number');
    extra = `<div class="space-y-3"><div class="relative inline-block"><button onclick="toggleTopMenu('seasonDrop')" class="bg-red-600 px-3 py-1.5 rounded-xl text-xs font-bold">انتخاب فصل ▾</button><div id="seasonDrop" class="hidden bm-drop absolute right-0 top-full mt-1.5 w-44 rounded-xl bg-[#1A1A24] border border-white/15 p-1.5 z-20 space-y-1">${(sns||[]).map(s => `<button onclick="loadSeasonClient('${s.id}');toggleTopMenu('seasonDrop')" class="w-full text-right px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-xs">${s.name_fa || 'فصل '+s.season_number}</button>`).join('')}</div></div><div id="seasonRecapBox"></div><div id="clientEpsBox" class="space-y-2"></div></div>`;
  }
  const { data: cmts } = await sb.from('comments').select('*').eq('title_id', tid).order('created_at', { ascending: false }).limit(20);
  $('detailModal').innerHTML = `<div class="mx-auto max-w-2xl space-y-4 pb-10">
    <button onclick="$('detailModal').classList.add('hidden')" class="bg-white/10 px-3 py-1.5 rounded-xl text-xs font-bold">✕ بستن</button>
    <img src="${mediaUrl(t.banner_url || t.poster_url)}" class="w-full h-52 object-cover rounded-2xl" />
    <div class="flex justify-between items-center gap-2"><h2 class="text-lg font-black">${t.title_fa}</h2>${imdbBadge(t.imdb_rating)}</div>
    <p class="text-xs text-gray-300 leading-6">${t.description_fa || ''}</p>
    ${extra}
    <div class="rounded-2xl bg-[#14141C] border border-white/10 p-3 space-y-2"><h4 class="text-xs font-bold">نظرات کاربران</h4><div class="flex gap-2"><input id="cmtInput" placeholder="نظر شما..." class="flex-1 bg-black/60 p-2 rounded-xl text-xs" /><button onclick="submitComment('${tid}')" class="bg-red-600 px-3 rounded-xl text-xs font-bold">ارسال</button></div><div class="space-y-1.5">${(cmts||[]).map(c => `<div class="bg-black/40 p-2 rounded-xl text-xs"><b>${c.author_name||'کاربر'}:</b> ${c.body}</div>`).join('')}</div></div>
  </div>`;
  $('detailModal').classList.remove('hidden');
  if (t.type === 'series') { const { data: firstS } = await sb.from('seasons').select('*').eq('title_id', tid).order('season_number').limit(1); if (firstS?.[0]) loadSeasonClient(firstS[0].id); }
}

async function loadSeasonClient(sid) {
  const [{ data: s }, { data: eps }] = await Promise.all([sb.from('seasons').select('*').eq('id', sid).single(), sb.from('episodes').select('*, video_sources(*)').eq('season_id', sid).order('episode_number')]);
  $('seasonRecapBox').innerHTML = (s?.recap_enabled && s?.recap_fa) ? `<div class="rounded-2xl bg-amber-950/35 border border-amber-500/40 p-3 space-y-1.5"><div class="flex items-center gap-1.5 text-xs font-black text-amber-400">⚠ هشدار اسپویل • در فصل قبل چه گذشت؟</div><p class="text-xs text-gray-200 leading-5 line-clamp-5 whitespace-pre-line">${s.recap_fa}</p></div>` : '';
  $('clientEpsBox').innerHTML = (eps || []).map(ep => `<div class="rounded-xl bg-[#14141C] border border-white/10 p-2.5 space-y-1.5 text-xs"><div class="font-bold">قسمت ${toEn(ep.episode_number)}: ${ep.title_fa}</div><div class="flex flex-wrap gap-1.5">${(ep.video_sources||[]).map(v => `<a href="${v.video_url}" target="_blank" class="bg-red-600/20 border border-red-500/40 px-2.5 py-1 rounded-lg text-[11px]">${v.quality} (${v.audio_type==='dubbed'?'دوبله':'زیرنویس'})</a>`).join('')}</div></div>`).join('');
}

async function submitComment(tid) {
  const body = $('cmtInput').value.trim(); if (!body) return;
  const { error } = await sb.from('comments').insert({ title_id: tid, user_id: app.user?.id || null, author_name: app.user?.email?.split('@')[0] || 'مهمان', body });
  if (error) return alert(error.message);
  alert('نظر ثبت شد!'); openTitleDetail(tid);
}

async function openProfilePage() {
  if (!app.user) {
    const email = prompt('ایمیل خود را برای ورود یا ثبت‌نام وارد کنید:'); if (!email) return;
    const pass = prompt('رمز عبور (حداقل ۶ کاراکتر):'); if (!pass) return;
    let { error } = await sb.auth.signInWithPassword({ email, password: pass });
    if (error) ({ error } = await sb.auth.signUp({ email, password: pass }));
    if (error) return alert(error.message);
    const { data: { user } } = await sb.auth.getUser(); app.user = user;
  }
  const { data: bgs } = await sb.rpc('sync_user_badges', { p_uid: app.user.id });
  $('detailModal').innerHTML = `<div class="mx-auto max-w-xl space-y-4"><button onclick="$('detailModal').classList.add('hidden')" class="bg-white/10 px-3 py-1.5 rounded-xl text-xs">✕ بستن</button><div class="rounded-2xl bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-sm">پروفایل: ${app.user.email}</h3><h4 class="text-xs text-amber-300 font-bold pt-2">نشان‌ها و افتخارات شما</h4><div class="grid gap-2">${(bgs||[]).map(b => `<div class="flex justify-between items-center p-2.5 rounded-xl border ${b.earned?'border-amber-400/50 bg-amber-500/10':'border-white/10 bg-black/40 opacity-60'} text-xs"><div><b style="color:${b.color_hex}">${b.name_fa}</b><p class="text-[10px] text-gray-400">${b.description_fa}</p></div><span>${b.earned?'✓ دریافت شد':`${toEn(b.current_val)}/${toEn(b.threshold_val)}`}</span></div>`).join('')}</div></div></div>`;
  $('detailModal').classList.remove('hidden');
}

function goHome() { app.genreFilter = null; renderHome(); }
function openSearchPage() { const q = prompt('نام فیلم یا سریال را جست‌وجو کنید:'); if (!q) return; const res = app.titles.filter(t => (t.title_fa+t.title_en+(t.alt_keywords||'')).toLowerCase().includes(q.toLowerCase())); sb.from('search_logs').insert({ query: q, results_count: res.length }); $('appMain').innerHTML = `<div class="space-y-3"><div class="flex justify-between"><h2 class="text-sm font-bold">نتایج: ${q}</h2><button onclick="goHome()" class="text-xs text-red-400">بازگشت</button></div><div class="flex flex-wrap gap-3">${res.map(x => cardHtml(x)).join('') || '<p class="text-xs text-gray-400">یافت نشد</p>'}</div></div>`; }

(async function boot() {
  const [{ data: cfg }, { data: sec }, { data: t }, { data: g }, { data: ads }, { data: poll }, { data: u }] = await Promise.all([
    sb.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('home_sections').select('*').eq('is_active', true).eq('is_draft', false).order('sort_order'),
    sb.from('titles').select('*, title_genres(genre_id)').eq('is_published', true).order('last_content_update', { ascending: false }).limit(500),
    sb.from('genres').select('*'), sb.from('ads').select('*').eq('is_active', true),
    sb.from('polls').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    sb.auth.getUser()
  ]);
  app.cfg = cfg || {}; app.sections = sec || []; app.titles = t || []; app.genres = g || []; app.ads = ads || []; app.poll = poll || null; app.user = u?.user || null;
  if (app.cfg.logo_url) { const lu = mediaUrl(app.cfg.logo_url); $('splashLogo').src = lu; $('splashLogo').classList.remove('hidden'); $('hdrLogo').src = lu; $('hdrLogo').classList.remove('hidden'); }
  if (app.cfg.app_name) $('hdrName').innerText = app.cfg.app_name;
  $('genreMenu').innerHTML = app.genres.map(x => `<button onclick="app.genreFilter=${x.id};toggleTopMenu('genreMenu');renderHome()" class="w-full text-right px-2.5 py-1.5 rounded-xl hover:bg-white/10 text-xs">${x.name_fa}</button>`).join('');
  renderHome();
  setTimeout(() => { $('splashScreen').style.opacity = '0'; setTimeout(() => $('splashScreen').classList.add('hidden'), 300); }, 350);
})();
