const USER_RATE_LOGO = 'https://uploadkon.ir/uploads/1a7229_26IMG-20261229-204109.jpg';
const ratingsRow = (x) => `<div class="inline-flex items-center gap-2 text-[10px] font-extrabold leading-none"><span class="inline-flex items-center gap-1"><span class="bg-[#F5C518] text-black px-1 py-0.5 rounded-[3px] text-[9px] font-black tracking-tight leading-none">IMDb</span><span class="text-white leading-none">${toEn(x.imdb_rating || '8.0')}</span></span><span class="inline-flex items-center gap-1"><img src="${USER_RATE_LOGO}" class="h-3.5 w-6 rounded-[2px] object-contain" /><span class="text-amber-300 leading-none">${toEn(x.user_rating_avg || '0.0')}</span></span></div>`;

function applyTheme() {
  const ac = S.set.primary_color || '#E50914';
  document.documentElement.style.setProperty('--p', ac);
  document.body.style.background = S.set.background_color || '#07070B';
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
      <div class="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent"></div>
      ${x.has_dubbed ? '<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-emerald-600 text-[9px] font-extrabold">دوبله</span>' : ''}
      <div class="absolute bottom-2 inset-x-2 overflow-hidden">${ratingsRow(x)}</div>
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
  const va = S.poll.votes_a || 0, vb = S.poll.votes_b || 0, tot = Math.max(1, va + vb), pA = Math.round((va / tot) * 100), pB = 100 - pA;
  const win = va >= vb ? 'a' : 'b', ended = S.poll.ends_at && new Date(S.poll.ends_at).getTime() <= Date.now();
  const winBadge = '<div class="absolute top-1.5 right-1.5 z-10 px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-black shadow-[0_0_12px_#facc15] animate-pulse">★ برنده دوئل</div>';
  return `
  <div class="rounded-3xl p-4 bg-gradient-to-b from-[#210910] via-[#120912] to-[#09090D] ring-1 ring-red-500/40 shadow-[0_0_35px_rgba(229,9,20,0.25)] space-y-3">
    <div class="flex justify-between items-center"><span class="text-xs font-black text-red-500">WEEKLY MOVIE DUEL</span><span id="duelTimer" class="text-[10px] font-mono bg-black/60 px-2 py-0.5 rounded text-amber-300"></span></div>
    <div class="text-xs font-bold text-center">${ended ? 'برنده نهایی این هفته مشخص شد!' : S.poll.question_fa}</div>
    <div class="relative grid grid-cols-2 gap-3 items-stretch">
      ${[['a', a, pA], ['b', b, pB]].map(([ch, it, pct]) => `
        <div class="relative rounded-2xl bg-black/55 p-2 flex flex-col justify-between space-y-2 overflow-hidden ${win === ch ? 'ring-2 ring-amber-400 shadow-[0_0_22px_rgba(250,204,21,0.35)]' : 'ring-1 ring-white/15'}">
          ${win === ch ? winBadge : ''}
          <img src="${it.poster_url || ''}" class="w-full h-36 object-cover rounded-xl" />
          <div class="text-xs font-black truncate text-center">${tName(it)}</div>
          <div class="flex justify-center">${ratingsRow(it)}</div>
          <div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-[#E50914]" style="width:${pct}%"></div></div>
          <button onclick="voteDuel('${ch}')" class="w-full py-1.5 rounded-xl bg-[#E50914] text-[11px] font-bold">رأی (${toEn(pct)}%)</button>
        </div>`).join('')}
      <div class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-red-600 ring-4 ring-black flex items-center justify-center font-black text-xs shadow-[0_0_22px_#E50914] animate-pulse">⚡VS</div>
    </div>
  </div>`;
}

async function voteDuel(ch) { haptic(22); const { data } = await sb.rpc('vote_poll', { p_poll_id: S.poll.id, p_voter_key: voterKey(), p_choice: ch }); if (data?.[0]) { S.poll.votes_a = data[0].votes_a; S.poll.votes_b = data[0].votes_b; renderHome(); } }
function startDuelTimer() { clearInterval(duelIv); if (!S.poll?.ends_at) return; duelIv = setInterval(() => { const el = $('duelTimer'); if (!el) return; const diff = Math.max(0, new Date(S.poll.ends_at).getTime() - Date.now()); if (!diff) { el.innerText = 'پایان دوئل'; return; } const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000); el.innerText = `${toEn(d)}d:${toEn(h)}h:${toEn(m)}m:${toEn(s)}s`; }, 1000); }

function startTimers(heroCount) {
  clearInterval(slideIv); clearInterval(adIv);
  if (heroCount > 1) slideIv = setInterval(() => { const w = $('heroWrap'); if (!w || S.tab !== 'home') return; S.slideIdx = (S.slideIdx + 1) % heroCount; const c = w.children[S.slideIdx]; if (c) w.scrollTo({ left: c.offsetLeft - 16, behavior: 'smooth' }); }, 5000);
  adIv = setInterval(() => { document.querySelectorAll('.ad-slider').forEach(w => { if (w.children.length < 2) return; S.adIdx = (S.adIdx + 1) % w.children.length; const c = w.children[S.adIdx]; if (c) w.scrollTo({ left: c.offsetLeft, behavior: 'smooth' }); }); }, 6000);
}

function getCoreList(tp) {
  if (tp === 'latest_movies') return [...S.titles.filter(x => x.type === 'movie')].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (tp === 'latest_series') return [...S.titles.filter(x => x.type === 'series')].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (tp === 'top_movies') return [...S.titles.filter(x => x.type === 'movie')].sort((a, b) => Number(b.imdb_rating || 0) - Number(a.imdb_rating || 0));
  if (tp === 'top_series') return [...S.titles.filter(x => x.type === 'series')].sort((a, b) => Number(b.imdb_rating || 0) - Number(a.imdb_rating || 0));
  return S.titles.filter(x => (x.home_tags || []).includes(tp));
}

function openCategoryFull(tp, title) {
  haptic(); $('genreModalTitle').innerText = title;
  const list = getCoreList(tp);
  $('genreModalList').innerHTML = list.map(x => `<div onclick="$('genreModal').classList.add('hidden');openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#14141C]"><img loading="lazy" src="${x.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div><div class="absolute bottom-1.5 inset-x-1.5">${ratingsRow(x)}</div></div><div class="mt-1 text-xs font-bold truncate">${tName(x)}</div></div>`).join('');
  $('genreModal').classList.remove('hidden');
}

function renderAll() { renderHome(); renderListTab(); renderProfile(); switchTab(S.tab); }

function renderHome() {
  const hero = [...S.titles.filter(x => x.is_featured || (x.home_tags || []).includes('slider'))].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 7);
  const slider = hero.length ? hero : S.titles.slice(0, 7);
  let html = renderAdsAt('home', 'top');
  html += `<div id="heroWrap" class="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-4 px-4 py-1">${slider.map(x => `
    <div onclick="openTitle('${x.id}')" class="shrink-0 w-[86vw] max-w-md h-80 rounded-3xl overflow-hidden relative snap-center cursor-pointer bg-[#14141C] ring-1 ring-white/25 shadow-2xl">
      <img src="${x.banner_url || x.poster_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/45 to-transparent"></div>
      <div class="absolute inset-x-0 bottom-0 p-5 space-y-2"><div class="flex items-center gap-2">${ratingsRow(x)}<span class="text-[11px] text-gray-300">${toEn(x.release_year || '')}</span></div><h2 class="text-xl font-black">${tName(x)}</h2>${x.title_en ? `<span class="inline-block px-2.5 py-0.5 rounded-lg bg-white/10 backdrop-blur-md ring-1 ring-white/20 text-[10px] text-gray-200" dir="ltr">${x.title_en}</span>` : ''}<div class="flex gap-2 pt-1"><span style="background:var(--p)" class="px-5 py-2 rounded-xl text-xs font-extrabold">تماشا</span><span class="px-4 py-2 rounded-xl bg-white/15 text-xs font-bold">جزئیات</span></div></div>
    </div>`).join('')}</div>`;
  html += `<button onclick="openWhatToWatch()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600/35 via-[#14141C] to-amber-500/20 ring-1 ring-red-500/50 font-black text-xs text-white shadow-[0_0_25px_rgba(229,9,20,0.3)]">امشب چی ببینم؟ (انتخاب هوشمند 3 مرحله‌ای)</button>`;
  html += duelCardHtml() + renderAdsAt('home', 'middle');

  const coreRows = [['latest_movies', 'تازه‌ترین فیلم‌ها'], ['latest_series', 'جدیدترین سریال‌ها'], ['top_movies', 'برترین فیلم‌ها'], ['top_series', 'برترین سریال‌ها']];
  coreRows.forEach(([tp, lbl]) => {
    const items = getCoreList(tp).slice(0, 12);
    if (items.length) html += `<div><div class="flex justify-between items-center mb-3"><h3 class="font-extrabold text-sm">${lbl}</h3><button onclick="openCategoryFull('${tp}','${lbl}')" class="text-xs text-red-400 font-bold">بیشتر ←</button></div><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.map(cardHtml).join('')}</div></div>`;
  });

  S.secs.filter(s => !['hero_slider','latest_movies','latest_series','top_movies','top_series'].includes(s.section_type)).forEach(sec => {
    const items = getCoreList(sec.section_type).slice(0, sec.card_limit || 12);
    if (items.length) html += `<div><div class="flex justify-between items-center mb-3"><h3 class="font-extrabold text-sm">${sec.title_fa}</h3><button onclick="openCategoryFull('${sec.section_type}','${sec.title_fa}')" class="text-xs text-red-400 font-bold">بیشتر ←</button></div><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.map(cardHtml).join('')}</div></div>`;
  });

  html += donateCardHtml() + renderAdsAt('home', 'bottom');
  $('pane-home').innerHTML = html; startDuelTimer(); startTimers(slider.length);
}
