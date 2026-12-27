const imdbBadge = (val) => `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-extrabold ring-1 ring-amber-400/40"><span class="bg-[#F5C518] text-black px-1 rounded-[3px] text-[9px] font-black leading-tight">IMDb</span><span class="text-white">${val || '8.0'}</span></span>`;

function applyTheme() {
  const p = S.set.primary_color || '#E50914', bg = S.set.background_color || '#07070B';
  document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--p', p); document.body.style.background = bg;
  $('glassOrbs').classList.toggle('hidden', S.set.glass_mode === false || localStorage.getItem('blad_anim') === '0');
  if (S.set.maintenance_mode) { $('maintBox').classList.remove('hidden'); $('maintMsg').innerText = S.set.maintenance_message || 'در حال به‌روزرسانی...'; $('mainApp').classList.add('hidden'); return; }
  $('maintBox').classList.add('hidden'); $('mainApp').classList.remove('hidden');
  $('brandName').innerText = S.set.app_name || 'BLOODMOVIE';
  $('spTitle').innerText = S.set.app_name || 'BLOODMOVIE'; $('spSub').innerText = S.set.splash_subtitle_fa || 'سینمای اختصاصی شما';
  $('brandTag').innerText = S.lang === 'fa' ? (S.set.tagline_fa || '') : (S.set.tagline_en || '');
  if (S.set.logo_url) { $('brandLogo').src = S.set.logo_url; $('brandLogo').classList.remove('hidden'); }
}

function populateFilters() {
  $('fCountry').innerHTML = '<option value="">همه کشورها</option>' + S.countries.map(c => `<option value="${c.id}">${S.lang === 'fa' ? c.name_fa : c.name_en}</option>`).join('');
  $('fCat').innerHTML = '<option value="">همه دسته‌ها</option>' + S.cats.map(c => `<option value="${c.id}">${S.lang === 'fa' ? c.name_fa : c.name_en}</option>`).join('');
}

function switchTab(t) {
  S.tab = t; document.querySelectorAll('.p-pane').forEach(x => x.classList.add('hidden')); $('pane-' + t).classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(b => { const active = b.dataset.tab === t; b.style.color = active ? 'var(--p)' : '#8E8EA4'; b.classList.toggle('bg-white/15', active); b.classList.toggle('scale-105', active); });
  if (t === 'list') renderListTab(); if (t === 'profile') renderProfile(); if (t === 'req') loadMyReqs();
}

const glassCls = () => S.set.glass_mode !== false ? 'bg-white/[0.07] backdrop-blur-2xl ring-1 ring-white/15 shadow-2xl' : 'bg-[#14141C] ring-1 ring-white/10';
const tName = (x) => S.lang === 'fa' ? x.title_fa : (x.title_en || x.title_fa);
const cardHtml = (x, rank = null, note = false) => `
  <div onclick="openTitle('${x.id}')" class="shrink-0 w-32 cursor-pointer active:scale-95 transition">
    <div class="relative w-32 h-48 rounded-2xl overflow-hidden ${glassCls()}">
      <img loading="lazy" src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent"></div>
      <div class="absolute top-2 left-2">${imdbBadge(x.imdb_rating)}</div>
      ${x.has_dubbed ? '<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-emerald-600/95 text-[9px] font-extrabold shadow">دوبله</span>' : ''}
      ${note && x.update_note_fa ? `<span class="absolute bottom-2 inset-x-1.5 truncate px-1.5 py-0.5 rounded bg-red-600/90 text-[9px] text-center font-bold">${x.update_note_fa}</span>` : ''}
      ${rank ? `<span class="absolute -bottom-2 right-1 text-5xl font-black text-white/95 drop-shadow">${rank}</span>` : ''}
    </div>
    <div class="mt-2 text-xs font-bold truncate">${tName(x)}</div>
    <div class="text-[10px] text-gray-400">${x.release_year || ''} • ${x.type === 'movie' ? 'سینمایی' : 'سریال'}</div>
  </div>`;

function donateCardHtml() {
  if (S.set.donate_enabled === false) return '';
  const url = (S.set.donate_url || '').trim(), action = url ? `window.open('${url}','_blank')` : `alert('لینک دونیت در پنل ثبت نشده است.')`;
  return `<div class="rounded-3xl p-5 ${glassCls()} bg-gradient-to-br from-rose-600/20 via-white/[0.04] to-amber-500/10 space-y-2.5"><div class="flex items-center justify-between"><h3 class="font-black text-sm text-rose-300">${S.set.donate_title_fa || 'حمایت از BLOODMOVIE'}</h3><span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">دونیت</span></div><p class="text-xs text-gray-300 leading-5">${S.set.donate_text_fa || ''}</p><button onclick="${action}" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-extrabold shadow-lg">${S.set.donate_button_fa || 'حمایت مالی'}</button></div>`;
}

function pollCardHtml() {
  if (!S.poll) return '';
  const a = S.titles.find(x => x.id === S.poll.title_a_id), b = S.titles.find(x => x.id === S.poll.title_b_id);
  if (!a || !b) return '';
  const tot = Math.max(1, (S.poll.votes_a || 0) + (S.poll.votes_b || 0));
  const pA = Math.round(((S.poll.votes_a || 0) / tot) * 100), pB = 100 - pA;
  return `<div class="rounded-3xl p-4 ${glassCls()} space-y-3"><div class="text-xs font-black text-amber-300 text-center">${S.poll.question_fa}</div><div class="grid grid-cols-2 gap-3">
    <div onclick="votePoll('a')" class="cursor-pointer rounded-2xl bg-black/40 p-2 text-center space-y-1.5 ring-1 ring-white/10 active:scale-95 transition"><img src="${a.poster_url || ''}" class="w-full h-32 object-cover rounded-xl" /><div class="text-[11px] font-bold truncate">${tName(a)}</div><div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-red-600" style="width:${pA}%"></div></div><div class="text-[10px] text-amber-300">${pA}% (${S.poll.votes_a || 0})</div></div>
    <div onclick="votePoll('b')" class="cursor-pointer rounded-2xl bg-black/40 p-2 text-center space-y-1.5 ring-1 ring-white/10 active:scale-95 transition"><img src="${b.poster_url || ''}" class="w-full h-32 object-cover rounded-xl" /><div class="text-[11px] font-bold truncate">${tName(b)}</div><div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-indigo-500" style="width:${pB}%"></div></div><div class="text-[10px] text-amber-300">${pB}% (${S.poll.votes_b || 0})</div></div>
  </div></div>`;
}

async function votePoll(ch) {
  const { data } = await sb.rpc('vote_poll', { p_poll_id: S.poll.id, p_voter_key: voterKey(), p_choice: ch });
  if (data?.[0]) { S.poll.votes_a = data[0].votes_a; S.poll.votes_b = data[0].votes_b; renderHome(); }
}

function getSmartPicks() {
  const gScore = {}, localH = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]');
  const seedIds = [...S.favs.map(f => f.title_id), ...S.hist.map(h => h.title_id), ...localH.map(h => h.id)];
  seedIds.forEach(tid => S.tg.filter(g => g.title_id === tid).forEach(g => { gScore[g.genre_id] = (gScore[g.genre_id] || 0) + 1; }));
  if (!Object.keys(gScore).length) return S.titles.slice(0, 8);
  return S.titles.filter(t => !seedIds.includes(t.id)).map(t => ({ t, sc: S.tg.filter(g => g.title_id === t.id).reduce((a, g) => a + (gScore[g.genre_id] || 0), 0) })).sort((a, b) => b.sc - a.sc).slice(0, 10).map(x => x.t);
}

function renderAll() { renderHome(); renderSearch(); renderListTab(); renderProfile(); switchTab(S.tab); }

function renderHome() {
  if (!S.titles.length) { $('pane-home').innerHTML = '<div class="text-center py-20 text-gray-400 text-sm">هنوز فیلمی اضافه نشده است.</div>' + donateCardHtml(); return; }
  const hero = S.titles.filter(x => x.is_featured), slider = hero.length ? hero : S.titles.slice(0, 5);
  const banner = S.set.ads_enabled ? S.ads.find(a => a.placement === 'home_banner') : null;
  let html = `<div class="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-4 px-4">${slider.map(x => `
    <div onclick="openTitle('${x.id}')" class="shrink-0 w-[90vw] max-w-md h-[360px] rounded-3xl overflow-hidden relative snap-center cursor-pointer ${glassCls()}">
      <img src="${x.banner_url || x.poster_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/40 to-transparent"></div>
      ${x.has_dubbed ? '<span class="absolute top-4 right-4 px-3 py-1 rounded-full bg-emerald-600/95 backdrop-blur text-[11px] font-extrabold shadow-lg">دوبله فارسی</span>' : ''}
      <div class="absolute inset-x-0 bottom-0 p-5 space-y-2.5">
        <div class="flex items-center gap-2 text-[11px] font-bold">${imdbBadge(x.imdb_rating)}<span class="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md">${x.release_year || ''}</span></div>
        <h2 class="text-2xl font-black">${tName(x)}</h2>
        <div class="flex gap-2"><span style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-center text-xs font-extrabold shadow-lg">تماشای آنلاین</span><span class="px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-md text-xs font-bold">جزئیات</span></div>
      </div>
    </div>`).join('')}</div>`;

  html += `<button onclick="openLucky()" class="w-full py-3 rounded-2xl ${glassCls()} flex items-center justify-center gap-2 text-xs font-extrabold text-amber-300 active:scale-95 transition">شانس امشب من چیه؟ (پیشنهاد تصادفی هوشمند)</button>`;
  html += pollCardHtml();
  if (banner) html += `<a href="${banner.target_url || '#'}" target="_blank" class="block rounded-2xl overflow-hidden h-24 ${glassCls()}"><img src="${banner.media_url}" class="w-full h-full object-cover" /></a>`;

  S.secs.filter(s => s.section_type !== 'hero_slider').forEach(sec => {
    const isTrend = sec.section_type === 'trending', isUpd = sec.section_type === 'updated';
    const items = isTrend ? [...S.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
      : isUpd ? [...S.titles].sort((a, b) => new Date(b.last_content_update || b.created_at) - new Date(a.last_content_update || a.created_at))
      : [...S.titles].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    html += `<div><h3 class="font-extrabold text-sm mb-3">${S.lang === 'fa' ? sec.title_fa : sec.title_en}</h3><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.slice(0, 10).map((x, i) => cardHtml(x, isTrend ? i + 1 : null, isUpd)).join('')}</div></div>`;
  });
  html += donateCardHtml(); $('pane-home').innerHTML = html;
}

function openLucky() {
  if (!S.titles.length) return;
  $('luckyModal').classList.remove('hidden');
  const pool = getSmartPicks().length ? getSmartPicks() : S.titles;
  let step = 0;
  const iv = setInterval(() => {
    const r = S.titles[Math.floor(Math.random() * S.titles.length)];
    $('luckyBox').innerHTML = `<div class="text-xs text-amber-300 font-bold">در حال انتخاب هوشمند...</div><img src="${r.poster_url || ''}" class="w-32 h-48 mx-auto rounded-2xl object-cover animate-pulse" /><div class="font-bold text-sm">${tName(r)}</div>`;
    if (++step >= 7) {
      clearInterval(iv);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      $('luckyBox').innerHTML = `<div class="text-xs text-emerald-400 font-bold">پیشنهاد امشب شما آماده است!</div><img src="${pick.poster_url || ''}" class="w-36 h-52 mx-auto rounded-2xl object-cover ring-2 ring-red-500" /><div class="font-black text-base">${tName(pick)}</div><div>${imdbBadge(pick.imdb_rating)}</div><button onclick="$('luckyModal').classList.add('hidden');openTitle('${pick.id}')" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-bold">مشاهده و پخش</button>`;
    }
  }, 110);
}

function debSearch() { clearTimeout(searchDebTimer); searchDebTimer = setTimeout(renderSearch, 160); }
function resetFilters() { $('searchInput').value = ''; $('fCountry').value = ''; $('fCat').value = ''; $('fYear').value = ''; $('fMinImdb').value = ''; $('fSort').value = 'new'; S.sType = 'all'; S.sGenre = null; renderSearch(); }

function renderSearch() {
  const q = norm($('searchInput')?.value || '').trim(), fCo = Number($('fCountry')?.value || 0), fCa = Number($('fCat')?.value || 0);
  const fYr = Number($('fYear')?.value || 0), fImdb = Number($('fMinImdb')?.value || 0), fSort = $('fSort')?.value || 'new';
  let list = S.titles.filter(x => {
    if (S.sType !== 'all' && x.type !== S.sType) return false;
    if (S.sGenre && !S.tg.some(g => g.title_id === x.id && g.genre_id === S.sGenre)) return false;
    if (fCo && x.country_id !== fCo) return false; if (fCa && x.category_id !== fCa) return false;
    if (fYr && Number(x.release_year) !== fYr) return false; if (fImdb && Number(x.imdb_rating || 0) < fImdb) return false;
    if (q && !norm(x.title_fa).includes(q) && !norm(x.title_en).includes(q) && !norm(x.director_fa).includes(q) && !norm(x.cast_list).includes(q)) return false;
    return true;
  });
  if (q.length >= 3 && !list.length && sb) { clearTimeout(searchLogTimer); searchLogTimer = setTimeout(() => sb.from('search_logs').insert({ query: q, results_count: 0 }), 900); }
  if (fSort === 'imdb') list.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
  else if (fSort === 'views') list.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
  else if (fSort === 'year') list.sort((a, b) => (b.release_year || 0) - (a.release_year || 0));
  $('genreChips').innerHTML = S.genres.map(g => `<button onclick="S.sGenre=S.sGenre===${g.id}?null:${g.id};renderSearch()" class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold ${S.sGenre === g.id ? 'text-white' : 'bg-white/5 text-gray-300 ring-1 ring-white/10'}" style="${S.sGenre === g.id ? 'background:var(--p)' : ''}">${S.lang === 'fa' ? g.name_fa : g.name_en}</button>`).join('');
  $('searchResults').innerHTML = list.length ? list.map(x => `<div onclick="openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden ${glassCls()}"><img loading="lazy" src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" /><div class="absolute top-1.5 left-1.5">${imdbBadge(x.imdb_rating)}</div>${x.has_dubbed ? '<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-600/95 text-[9px] font-bold">دوبله</span>' : ''}</div><div class="mt-1.5 text-xs font-bold truncate">${tName(x)}</div></div>`).join('') : '<div class="col-span-3 text-center py-10 text-xs text-gray-400">نتیجه‌ای پیدا نشد.</div>';
}
