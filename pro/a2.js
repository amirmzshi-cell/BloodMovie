const imdbBadge = (val) => `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/80 text-[10px] font-extrabold ring-1 ring-amber-400/40"><span class="bg-[#F5C518] text-black px-1 rounded-[3px] text-[9px] font-black">IMDb</span><span class="text-white">${toEn(val || '8.0')}</span></span>`;
const ribbonHtml = (tag) => tag === 'new' ? '<div class="absolute top-2 -left-6 -rotate-45 bg-red-600 text-white text-[9px] font-black px-6 py-0.5 shadow">جدید</div>' : tag === 'special' ? '<div class="absolute top-2 -left-6 -rotate-45 bg-amber-400 text-black text-[9px] font-black px-6 py-0.5 shadow">ویژه</div>' : tag === 'editor' ? '<div class="absolute top-2 -left-6 -rotate-45 bg-indigo-600 text-white text-[9px] font-black px-6 py-0.5 shadow">برگزیده</div>' : '';

function applyTheme() {
  const p = S.set.primary_color || '#E50914', bg = S.set.background_color || '#07070B';
  document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--p', p); document.body.style.background = bg;
  const lightMode = localStorage.getItem('blad_light') === '1';
  document.body.classList.toggle('light-mode', lightMode);
  const blurVal = localStorage.getItem('blad_blur') || '18';
  document.documentElement.style.setProperty('--glass-blur', blurVal + 'px');
  $('glassOrbs').classList.toggle('hidden', lightMode || S.set.glass_mode === false || localStorage.getItem('blad_anim') === '0');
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
  const yrs = ['<button onclick="pickYear(0)" class="shrink-0 px-3 py-1 rounded-xl text-[11px] font-bold bg-white/15">همه</button>'];
  for (let y = 2026; y >= 1970; y--) yrs.push(`<button onclick="pickYear(${y})" class="yr-btn shrink-0 snap-center px-3 py-1 rounded-xl text-[11px] font-bold ${S.sYear === y ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-300'}">${y}</button>`);
  $('yearWheel').innerHTML = yrs.join('');
}

function pickYear(y) { S.sYear = y; $('wheelVal').innerText = y ? toEn(y) : 'همه'; populateFilters(); renderSearch(); }
function toggleExcl(gid) { S.sExcl = S.sExcl.includes(gid) ? S.sExcl.filter(x => x !== gid) : [...S.sExcl, gid]; renderSearch(); }
function switchTab(t) {
  haptic(10); S.tab = t; document.querySelectorAll('.p-pane').forEach(x => x.classList.add('hidden')); $('pane-' + t).classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(b => { const active = b.dataset.tab === t; b.style.color = active ? 'var(--p)' : '#8E8EA4'; b.classList.toggle('bg-white/15', active); b.classList.toggle('scale-105', active); });
  if (t === 'list') renderListTab(); if (t === 'profile') renderProfile(); if (t === 'req') loadMyReqs();
}

const tName = (x) => S.lang === 'fa' ? x.title_fa : (x.title_en || x.title_fa);
const cardHtml = (x, rank = null, note = false) => `
  <div onclick="openTitle('${x.id}')" class="shrink-0 w-32 cursor-pointer active:scale-95 transition">
    <div class="relative w-32 h-48 rounded-2xl overflow-hidden glass-card">
      <img loading="lazy" src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent"></div>
      ${ribbonHtml(x.badge_tag)}
      <div class="absolute top-2 left-2">${imdbBadge(x.imdb_rating)}</div>
      ${x.has_dubbed ? '<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-emerald-600/95 text-[9px] font-extrabold shadow">دوبله</span>' : ''}
      ${note && x.update_note_fa ? `<span class="absolute bottom-2 inset-x-1.5 truncate px-1.5 py-0.5 rounded bg-red-600/90 text-[9px] text-center font-bold">${x.update_note_fa}</span>` : ''}
      ${rank ? `<span class="absolute -bottom-2 right-1 text-5xl font-black text-white/95 drop-shadow">${toEn(rank)}</span>` : ''}
    </div>
    <div class="mt-2 text-xs font-bold truncate">${tName(x)}</div>
    <div class="text-[10px] text-gray-400">${toEn(x.release_year || '')} • ${x.type === 'movie' ? 'سینمایی' : 'سریال'}</div>
  </div>`;

function showPopupIfAny() {
  const p = S.popup; if (!p || localStorage.getItem('blad_pop_' + p.id) === '1') return;
  localStorage.setItem('blad_pop_' + p.id, '1');
  const med = p.media_url ? (p.media_type === 'video' ? `<video src="${p.media_url}" autoplay muted loop playsinline class="w-full h-44 object-cover"></video>` : `<img src="${p.media_url}" class="w-full h-44 object-cover" />`) : '';
  $('popupBox').innerHTML = `${med}<div class="p-5 space-y-3 text-center"><h3 class="font-black text-base text-amber-300">${p.title_fa}</h3><p class="text-xs text-gray-300 leading-5">${p.body_fa || ''}</p><div class="flex gap-2">${p.link_url ? `<a href="${p.link_url}" target="_blank" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">مشاهده</a>` : ''}<button onclick="$('popupModal').classList.add('hidden')" class="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold">بستن</button></div></div>`;
  $('popupModal').classList.remove('hidden');
}

function pollCardHtml() {
  if (!S.poll) return '';
  const a = S.titles.find(x => x.id === S.poll.title_a_id), b = S.titles.find(x => x.id === S.poll.title_b_id); if (!a || !b) return '';
  const tot = Math.max(1, (S.poll.votes_a || 0) + (S.poll.votes_b || 0));
  const pA = Math.round(((S.poll.votes_a || 0) / tot) * 100), pB = 100 - pA;
  return `<div class="rounded-3xl p-4 glass-card space-y-3"><div class="text-xs font-black text-amber-300 text-center">${S.poll.question_fa}</div><div class="relative h-52 rounded-2xl overflow-hidden flex"><div onclick="votePoll('a')" class="relative w-1/2 h-full cursor-pointer overflow-hidden" style="clip-path:polygon(0 0,100% 0,88% 100%,0 100%)"><img src="${a.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-3"><div class="text-xs font-black truncate">${tName(a)}</div><div class="text-[11px] text-red-400 font-bold">${toEn(pA)}% (${toEn(S.poll.votes_a || 0)})</div></div></div><div onclick="votePoll('b')" class="relative w-1/2 h-full cursor-pointer overflow-hidden -mr-3" style="clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)"><img src="${b.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-3 text-left"><div class="text-xs font-black truncate">${tName(b)}</div><div class="text-[11px] text-sky-400 font-bold">${toEn(pB)}% (${toEn(S.poll.votes_b || 0)})</div></div></div><div class="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-gradient-to-b from-amber-300 via-red-500 to-sky-400 rotate-6 shadow-[0_0_18px_#E50914]"></div></div></div>`;
}

async function votePoll(ch) {
  haptic(20); const { data } = await sb.rpc('vote_poll', { p_poll_id: S.poll.id, p_voter_key: voterKey(), p_choice: ch });
  try { await sb.from('tool_events').insert({ event_type: 'poll' }); } catch (e) {}
  if (data?.[0]) { S.poll.votes_a = data[0].votes_a; S.poll.votes_b = data[0].votes_b; renderHome(); }
}

function bentoHtml(items) {
  if (items.length < 3) return '';
  const [b1, b2, b3] = items;
  return `<div class="space-y-2.5"><h3 class="font-extrabold text-sm">ویترین منتخب</h3><div class="grid grid-cols-12 gap-2.5 h-56">
    <div onclick="openTitle('${b1.id}')" class="col-span-7 relative rounded-2xl overflow-hidden glass-card cursor-pointer"><img src="${b1.poster_url || b1.banner_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex flex-col justify-end p-3"><div class="font-black text-sm truncate">${tName(b1)}</div><div class="mt-1">${imdbBadge(b1.imdb_rating)}</div></div></div>
    <div class="col-span-5 grid grid-rows-2 gap-2.5">
      <div onclick="openTitle('${b2.id}')" class="relative rounded-2xl overflow-hidden glass-card cursor-pointer"><img src="${b2.banner_url || b2.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black to-transparent text-[11px] font-bold truncate">${tName(b2)}</div></div>
      <div onclick="openTitle('${b3.id}')" class="relative rounded-2xl overflow-hidden glass-card cursor-pointer"><img src="${b3.banner_url || b3.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black to-transparent text-[11px] font-bold truncate">${tName(b3)}</div></div>
    </div></div></div>`;
}

function onSliderScroll() {
  const el = $('heroSlider'); if (!el) return;
  const mid = el.scrollLeft + el.clientWidth / 2;
  el.querySelectorAll('.h-slide').forEach(c => {
    const dist = Math.abs((c.offsetLeft + c.offsetWidth / 2) - mid);
    const active = dist < c.offsetWidth * 0.45;
    c.style.transform = active ? 'scale(1)' : 'scale(0.91)';
    c.style.opacity = active ? '1' : '0.6';
  });
}

function renderAll() { renderHome(); renderSearch(); renderListTab(); renderProfile(); switchTab(S.tab); }

function renderHome() {
  if (!S.titles.length) { $('pane-home').innerHTML = '<div class="text-center py-20 text-gray-400 text-sm">هنوز فیلمی اضافه نشده است.</div>' + donateCardHtml(); return; }
  const hero = S.titles.filter(x => x.is_featured || (x.home_tags || []).includes('slider')), slider = hero.length ? hero : S.titles.slice(0, 5);
  const banner = S.set.ads_enabled ? S.ads.find(a => a.placement === 'home_banner') : null;
  let html = `<div id="heroSlider" onscroll="onSliderScroll()" class="flex gap-2 overflow-x-auto snap-x no-scrollbar -mx-4 px-6 py-1">${slider.map((x, idx) => `
    <div onclick="openTitle('${x.id}')" class="h-slide shrink-0 w-[84vw] max-w-md h-[370px] rounded-3xl overflow-hidden relative snap-center cursor-pointer glass-card transition-all duration-300" style="${idx === 0 ? '' : 'transform:scale(0.91);opacity:0.6'}">
      <img src="${x.banner_url || x.poster_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/40 to-transparent"></div>
      ${x.has_dubbed ? '<span class="absolute top-4 right-4 px-3 py-1 rounded-full bg-emerald-600/95 text-[11px] font-extrabold shadow-lg">دوبله فارسی</span>' : ''}
      <div class="absolute inset-x-0 bottom-0 p-5 space-y-2"><div class="flex items-center gap-2">${imdbBadge(x.imdb_rating)}<span class="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">${toEn(x.release_year || '')}</span></div><h2 class="text-2xl font-black leading-tight">${tName(x)}</h2><div class="text-[11px] text-gray-300 font-light" dir="ltr">${x.title_en || ''}</div><div class="flex gap-2 pt-1"><span style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-center text-xs font-extrabold shadow-lg">تماشای آنلاین</span><span class="px-4 py-2.5 rounded-xl bg-white/15 text-xs font-bold">جزئیات</span></div></div>
    </div>`).join('')}</div>`;
  html += `<button onclick="openLucky()" class="w-full py-3 rounded-2xl glass-card flex items-center justify-center gap-2 text-xs font-extrabold text-amber-300 active:scale-95 transition">شانس امشب من چیه؟ (کشف تصادفی هوشمند)</button>`;
  html += pollCardHtml();
  const bentoPool = S.titles.filter(x => (x.home_tags || []).includes('bento'));
  html += bentoHtml(bentoPool.length >= 3 ? bentoPool : S.titles.slice(0, 3));
  if (banner) html += `<a href="${banner.target_url || '#'}" target="_blank" class="block rounded-2xl overflow-hidden h-24 glass-card"><img src="${banner.media_url}" class="w-full h-full object-cover" /></a>`;

  S.secs.filter(s => s.section_type !== 'hero_slider' && s.section_type !== 'bento').forEach(sec => {
    const st = sec.section_type, isTrend = st === 'trending', isUpd = st === 'updated';
    const items = st === 'latest_movies' ? S.titles.filter(x => x.type === 'movie' || (x.home_tags || []).includes('latest_movies'))
      : st === 'latest_series' ? S.titles.filter(x => x.type === 'series' || (x.home_tags || []).includes('latest_series'))
      : isTrend ? [...S.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0))
      : isUpd ? [...S.titles].sort((a, b) => new Date(b.last_content_update || b.created_at) - new Date(a.last_content_update || a.created_at))
      : S.titles;
    if (items.length) html += `<div><h3 class="font-extrabold text-sm mb-3">${S.lang === 'fa' ? sec.title_fa : sec.title_en}</h3><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.slice(0, 10).map((x, i) => cardHtml(x, isTrend ? i + 1 : null, isUpd)).join('')}</div></div>`;
  });
  html += donateCardHtml(); $('pane-home').innerHTML = html;
}
