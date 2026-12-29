const USER_RATE_LOGO = 'https://uploadkon.ir/uploads/1a7229_26IMG-20261229-204109.jpg';
const ratingsRow = (x) => `<div class="inline-flex items-center gap-2.5 text-[11px] font-extrabold"><span class="inline-flex items-center gap-1"><span class="bg-[#F5C518] text-black px-1 rounded-[3px] text-[9px] font-black">IMDb</span><span class="text-white drop-shadow">${toEn(x.imdb_rating || '8.0')}</span></span><span class="inline-flex items-center gap-1"><img src="${USER_RATE_LOGO}" class="h-4 w-7 rounded-[3px] object-contain" /><span class="text-amber-300 drop-shadow">${toEn(x.user_rating_avg || '0.0')}</span></span></div>`;

function applyTheme() {
  const th = S.prof?.theme_pref || 'dark', ac = S.prof?.accent_pref || S.set.primary_color || '#E50914';
  document.documentElement.style.setProperty('--p', ac);
  document.body.style.background = th === 'light' ? '#F3F4F6' : (S.set.background_color || '#07070B');
  document.body.style.color = th === 'light' ? '#111' : '#fff';
  document.body.style.fontSize = Math.round((S.prof?.font_scale || 1) * 14) + 'px';
  $('glassOrbs').classList.toggle('hidden', S.prof?.anim_enabled === false || th === 'light');
  $('brandName').innerText = S.set.app_name || 'BLOOD MOVIE'; $('brandTag').innerText = S.set.tagline_fa || '';
  if (S.set.logo_url) $('brandLogo').src = S.set.logo_url;
  const latestId = S.notifs[0]?.id ? String(S.notifs[0].id) : '';
  $('hdrBellDot').classList.toggle('hidden', !latestId || localStorage.getItem('blad_seen_notif') === latestId);
}

function populateFilters() {
  $('fCountry').innerHTML = '<option value="">همه کشورها</option>' + S.countries.map(c => `<option value="${c.id}">${c.name_fa}</option>`).join('');
  $('rateSheetList').innerHTML = ['<button onclick="pickRateFilter(0)" class="col-span-3 py-2.5 rounded-xl bg-red-600 text-xs font-bold">همه امتیازها</button>']
    .concat(Array.from({ length: 10 }, (_, i) => `<button onclick="pickRateFilter(${i + 1})" class="py-2.5 rounded-xl bg-white/10 text-xs font-bold">+${toEn(i + 1)}</button>`)).join('');
}
function pickRateFilter(n) { S.sMinRate = n; $('fMinRateBtn').innerHTML = `<span>${n ? 'امتیاز +' + toEn(n) : 'همه امتیازها'}</span><span>▼</span>`; $('rateSheet').classList.add('hidden'); renderSearch(true); }

function switchTab(t) { haptic(10); S.tab = t; document.querySelectorAll('.p-pane').forEach(x => x.classList.add('hidden')); $('pane-' + t).classList.remove('hidden'); document.querySelectorAll('.nav-btn').forEach(b => { const act = b.dataset.tab === t; b.style.color = act ? 'var(--p)' : '#71718A'; b.classList.toggle('bg-white/12', act); }); if (t === 'list') renderListTab(); if (t === 'profile') renderProfile(); if (t === 'search') { $('ad-search-top').innerHTML = renderAdsAt('search', 'top'); renderSearch(true); } }

const tName = (x) => S.lang === 'fa' ? x.title_fa : (x.title_en || x.title_fa);
const cardHtml = (x) => `
  <div onclick="openTitle('${x.id}')" class="shrink-0 w-32 cursor-pointer active:scale-95 transition-transform">
    <div class="relative w-32 h-48 rounded-2xl overflow-hidden bg-[#14141C] ring-1 ring-white/15 shadow-lg">
      <img loading="lazy" decoding="async" src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-transparent"></div>
      ${x.has_dubbed ? '<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-emerald-600 text-[9px] font-extrabold">دوبله</span>' : ''}
      <div class="absolute bottom-2 inset-x-2">${ratingsRow(x)}</div>
    </div>
    <div class="mt-1.5 text-xs font-bold truncate">${tName(x)}</div>
    <div class="text-[10px] text-gray-400">${toEn(x.release_year || '')} • ${x.type === 'movie' ? 'سینمایی' : 'سریال'}</div>
  </div>`;

function donateCardHtml() {
  if (S.set.donate_enabled === false) return '';
  const url = (S.set.donate_url || '').trim(), action = url ? `window.open('${url}','_blank')` : `alert('لینک دونیت در پنل ثبت نشده است.')`;
  return `<div class="rounded-3xl p-5 bg-gradient-to-br from-rose-600/25 via-[#14141C] to-amber-500/10 ring-1 ring-rose-500/30 space-y-2.5"><div class="flex justify-between items-center"><h3 class="font-black text-sm text-rose-300">${S.set.donate_title_fa || 'حمایت از BLOOD MOVIE'}</h3><span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">دونیت</span></div><p class="text-xs text-gray-300 leading-5">${S.set.donate_text_fa || 'با حمایت خود به نگهداری سرورها کمک کنید.'}</p><button onclick="${action}" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-extrabold shadow-lg">${S.set.donate_button_fa || 'حمایت و دونیت'}</button></div>`;
}

function duelCardHtml() {
  if (!S.poll) return '';
  const a = S.titles.find(x => x.id === S.poll.title_a_id), b = S.titles.find(x => x.id === S.poll.title_b_id); if (!a || !b) return '';
  const tot = Math.max(1, (S.poll.votes_a || 0) + (S.poll.votes_b || 0)), pA = Math.round(((S.poll.votes_a || 0) / tot) * 100), pB = 100 - pA;
  return `
  <div class="rounded-3xl p-4 bg-gradient-to-b from-[#1A0A0E] to-[#0B0B10] ring-1 ring-red-500/35 shadow-[0_0_35px_rgba(229,9,20,0.2)] space-y-3">
    <div class="flex justify-between items-center"><span class="text-xs font-black text-red-500">WEEKLY MOVIE DUEL</span><span id="duelTimer" class="text-[10px] font-mono bg-black/60 px-2 py-0.5 rounded text-amber-300"></span></div>
    <div class="text-xs font-bold text-center">${S.poll.question_fa}</div>
    <div class="relative grid grid-cols-2 gap-3 items-stretch">
      ${[ ['a', a, pA], ['b', b, pB] ].map(([ch, it, pct]) => `
        <div class="rounded-2xl bg-black/50 ring-1 ring-white/15 p-2 flex flex-col justify-between space-y-2 overflow-hidden">
          <img src="${it.poster_url || ''}" class="w-full h-36 object-cover rounded-xl" />
          <div class="text-xs font-black truncate text-center">${tName(it)}</div>
          <div class="flex justify-center">${ratingsRow(it)}</div>
          <div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-[#E50914]" style="width:${pct}%"></div></div>
          <button onclick="voteDuel('${ch}')" class="w-full py-1.5 rounded-xl bg-[#E50914] text-[11px] font-bold">رأی (${toEn(pct)}%)</button>
        </div>`).join('')}
      <div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-red-600 ring-4 ring-black flex items-center justify-center font-black text-xs shadow-[0_0_20px_#E50914] animate-pulse">VS</div>
    </div>
  </div>`;
}

async function voteDuel(ch) { haptic(22); const { data } = await sb.rpc('vote_poll', { p_poll_id: S.poll.id, p_voter_key: voterKey(), p_choice: ch }); if (data?.[0]) { S.poll.votes_a = data[0].votes_a; S.poll.votes_b = data[0].votes_b; renderHome(); } }
function startDuelTimer() { clearInterval(duelIv); if (!S.poll?.ends_at) return; duelIv = setInterval(() => { const el = $('duelTimer'); if (!el) return; const diff = Math.max(0, new Date(S.poll.ends_at).getTime() - Date.now()); if (!diff) { el.innerText = 'پایان'; return; } const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000); el.innerText = `${toEn(d)}d:${toEn(h)}h:${toEn(m)}m:${toEn(s)}s`; }, 1000); }

function startHeroAutoSlide(count) {
  clearInterval(slideIv); if (count < 2) return;
  slideIv = setInterval(() => {
    const wrap = $('heroWrap'); if (!wrap || S.tab !== 'home') return;
    S.slideIdx = (S.slideIdx + 1) % count;
    const card = wrap.children[S.slideIdx];
    if (card) wrap.scrollTo({ left: card.offsetLeft - 16, behavior: 'smooth' });
  }, 1000);
}

function getSectionItems(tp) {
  const byG = (slug) => { const gid = S.genres.find(g => g.slug === slug || g.name_en.toLowerCase().includes(slug))?.id; return gid ? S.titles.filter(t => S.tg.some(x => x.title_id === t.id && x.genre_id === gid)) : []; };
  if (tp === 'popular' || tp === 'top_rated') return [...S.titles].sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
  if (tp === 'trending') return [...S.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
  if (tp === 'latest_movies') return S.titles.filter(x => x.type === 'movie');
  if (tp === 'latest_series') return S.titles.filter(x => x.type === 'series');
  if (tp === 'ongoing_series') return S.titles.filter(x => x.type === 'series' && x.is_completed === false);
  if (tp === 'continue') return S.hist.map(h => h.titles).filter(Boolean);
  if (tp.startsWith('genre_')) return byG(tp.replace('genre_', ''));
  return S.titles;
}

function renderAll() { renderHome(); renderListTab(); renderProfile(); switchTab(S.tab); }

function renderHome() {
  const hero = S.titles.filter(x => x.is_featured || (x.home_tags || []).includes('slider')), slider = hero.length ? hero : S.titles.slice(0, 5);
  let html = renderAdsAt('home', 'top');
  html += `<div id="heroWrap" class="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-4 px-4 py-1">${slider.map(x => `
    <div onclick="openTitle('${x.id}')" class="shrink-0 w-[86vw] max-w-md h-80 rounded-3xl overflow-hidden relative snap-center cursor-pointer bg-[#14141C] ring-1 ring-white/25 shadow-2xl">
      <img src="${x.banner_url || x.poster_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/45 to-transparent"></div>
      <div class="absolute inset-x-0 bottom-0 p-5 space-y-2"><div class="flex items-center gap-2">${ratingsRow(x)}<span class="text-[11px] text-gray-300">${toEn(x.release_year || '')}</span></div><h2 class="text-xl font-black">${tName(x)}</h2><p class="text-[11px] text-gray-300 line-clamp-2">${x.description_fa || ''}</p><div class="flex gap-2 pt-1"><span style="background:var(--p)" class="px-5 py-2 rounded-xl text-xs font-extrabold">تماشا</span><span class="px-4 py-2 rounded-xl bg-white/15 text-xs font-bold">جزئیات</span></div></div>
    </div>`).join('')}</div>`;
  html += `<button onclick="openWhatToWatch()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600/30 via-[#14141C] to-red-600/20 ring-1 ring-red-500/40 font-black text-xs text-white shadow-[0_0_25px_rgba(229,9,20,0.25)]">امشب چی ببینم؟ (انتخاب هوشمند 3 مرحله‌ای)</button>`;
  html += duelCardHtml() + renderAdsAt('home', 'middle');
  S.secs.filter(s => s.section_type !== 'hero_slider').forEach(sec => {
    const items = getSectionItems(sec.section_type).slice(0, sec.card_limit || 12);
    if (items.length) html += `<div><h3 class="font-extrabold text-sm mb-3">${sec.title_fa}</h3><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.map(cardHtml).join('')}</div></div>`;
  });
  html += donateCardHtml() + renderAdsAt('home', 'bottom');
  $('pane-home').innerHTML = html; startDuelTimer(); startHeroAutoSlide(slider.length);
}
