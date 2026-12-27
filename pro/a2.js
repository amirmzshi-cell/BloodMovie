function getSmartPicks() {
  const gScore = {};
  const localH = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]');
  const seedIds = [...S.favs.map(f => f.title_id), ...S.hist.map(h => h.title_id), ...localH.map(h => h.id)];
  seedIds.forEach(tid => S.tg.filter(g => g.title_id === tid).forEach(g => { gScore[g.genre_id] = (gScore[g.genre_id] || 0) + 1; }));
  if (!Object.keys(gScore).length) return [];
  return S.titles.filter(t => !seedIds.includes(t.id)).map(t => ({
    t, sc: S.tg.filter(g => g.title_id === t.id).reduce((a, g) => a + (gScore[g.genre_id] || 0), 0)
  })).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 10).map(x => x.t);
}

function renderAll() { renderHome(); renderSearch(); renderListTab(); renderProfile(); switchTab(S.tab); }

function renderHome() {
  if (!S.titles.length) { $('pane-home').innerHTML = `<div class="text-center py-20 text-gray-400 text-sm">هنوز فیلم منتشرشده‌ای وجود ندارد.</div>` + donateCardHtml(); return; }
  const hero = S.titles.filter(x => x.is_featured), slider = hero.length ? hero : S.titles.slice(0, 5);
  const banner = S.set.ads_enabled ? S.ads.find(a => a.placement === 'home_banner') : null;
  const localH = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]');
  const histItems = S.hist.length ? S.hist.map(h => h.titles).filter(Boolean) : localH.map(lh => S.titles.find(t => t.id === lh.id)).filter(Boolean);
  const smart = getSmartPicks();

  let html = `<div class="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-4 px-4">${slider.map(x => `
    <div onclick="openTitle('${x.id}')" class="shrink-0 w-[90vw] max-w-md h-[360px] rounded-3xl overflow-hidden relative snap-center cursor-pointer ${glassCls()}">
      <img src="${x.banner_url || x.poster_url || ''}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/40 to-transparent"></div>
      <div class="absolute inset-x-0 bottom-0 p-5 space-y-2">
        <div class="flex items-center gap-2 text-[11px] font-bold"><span class="px-2 py-0.5 rounded-full bg-amber-400 text-black">IMDb ${x.imdb_rating || '8.0'}</span><span class="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md">${x.release_year || ''}</span></div>
        <h2 class="text-2xl font-black">${tName(x)}</h2>
        <div class="flex gap-2 pt-1"><span style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-center text-xs font-extrabold">▶ تماشای آنلاین</span><span class="px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-md text-xs font-bold">+ جزئیات</span></div>
      </div>
    </div>`).join('')}</div>`;

  if (histItems.length) html += `<div><h3 class="font-extrabold text-sm mb-3">▶ ادامه تماشا</h3><div class="flex gap-3 overflow-x-auto no-scrollbar">${histItems.slice(0, 10).map(x => cardHtml(x)).join('')}</div></div>`;
  if (smart.length) html += `<div><h3 class="font-extrabold text-sm mb-3 text-amber-300">✨ پیشنهاد هوشمند برای شما</h3><div class="flex gap-3 overflow-x-auto no-scrollbar">${smart.map(x => cardHtml(x)).join('')}</div></div>`;
  if (banner) html += `<a href="${banner.target_url || '#'}" target="_blank" class="block rounded-2xl overflow-hidden h-24 ${glassCls()}"><img src="${banner.media_url}" class="w-full h-full object-cover" /></a>`;

  S.secs.filter(s => s.section_type !== 'hero_slider').forEach(sec => {
    const isTrend = sec.section_type === 'trending';
    const items = isTrend ? [...S.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)) : S.titles;
    html += `<div><h3 class="font-extrabold text-sm mb-3">${S.lang === 'fa' ? sec.title_fa : sec.title_en}</h3><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.slice(0, 10).map((x, i) => cardHtml(x, isTrend ? i + 1 : null)).join('')}</div></div>`;
  });
  html += donateCardHtml();
  $('pane-home').innerHTML = html;
}

function resetFilters() {
  $('searchInput').value = ''; $('fCountry').value = ''; $('fCat').value = '';
  $('fYear').value = ''; $('fMinImdb').value = ''; $('fSort').value = 'new';
  S.sType = 'all'; S.sGenre = null; renderSearch();
}

function renderSearch() {
  const q = norm($('searchInput')?.value || '').trim();
  const fCo = Number($('fCountry')?.value || 0), fCa = Number($('fCat')?.value || 0);
  const fYr = Number($('fYear')?.value || 0), fImdb = Number($('fMinImdb')?.value || 0), fSort = $('fSort')?.value || 'new';

  let list = S.titles.filter(x => {
    if (S.sType !== 'all' && x.type !== S.sType) return false;
    if (S.sGenre && !S.tg.some(g => g.title_id === x.id && g.genre_id === S.sGenre)) return false;
    if (fCo && x.country_id !== fCo) return false;
    if (fCa && x.category_id !== fCa) return false;
    if (fYr && Number(x.release_year) !== fYr) return false;
    if (fImdb && Number(x.imdb_rating || 0) < fImdb) return false;
    if (q && !norm(x.title_fa).includes(q) && !norm(x.title_en).includes(q) && !norm(x.description_fa).includes(q)) return false;
    return true;
  });

  if (fSort === 'imdb') list.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
  else if (fSort === 'views') list.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
  else if (fSort === 'year') list.sort((a, b) => (b.release_year || 0) - (a.release_year || 0));

  $('genreChips').innerHTML = S.genres.map(g => `<button onclick="S.sGenre=S.sGenre===${g.id}?null:${g.id};renderSearch()" class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold ${S.sGenre === g.id ? 'text-white' : 'bg-white/5 text-gray-300 ring-1 ring-white/10'}" style="${S.sGenre === g.id ? 'background:var(--p)' : ''}">${S.lang === 'fa' ? g.name_fa : g.name_en}</button>`).join('');
  $('searchResults').innerHTML = list.length ? list.map(x => `<div onclick="openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden ${glassCls()}"><img src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" /><span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-[10px] text-amber-400">★ ${x.imdb_rating || 0}</span></div><div class="mt-1.5 text-xs font-bold truncate">${tName(x)}</div></div>`).join('') : '<div class="col-span-3 text-center py-10 text-xs text-gray-400">نتیجه‌ای با این فیلترها پیدا نشد.</div>';
}

function renderListTab() { $('favListBox').innerHTML = S.favs.length ? S.favs.map(f => f.titles ? `<div onclick="openTitle('${f.title_id}')" class="flex gap-3 p-2.5 rounded-2xl items-center cursor-pointer ${glassCls()}"><img src="${f.titles.poster_url || ''}" class="w-16 h-24 object-cover rounded-xl" /><div><div class="font-bold text-sm">${tName(f.titles)}</div><div class="text-xs text-amber-400 mt-1">★ ${f.titles.imdb_rating || 0}</div></div></div>` : '').join('') : `<p class="text-xs text-gray-400 text-center py-12">لیست خالی است.</p>`; }

function renderProfile() {
  $('profileAuthBox').innerHTML = S.user
    ? `<div class="p-4 rounded-2xl flex justify-between items-center ${glassCls()}"><span class="text-sm font-bold">${S.user.email}</span><button onclick="sb.auth.signOut().then(()=>{S.user=null;S.favs=[];S.hist=[];renderAll()})" class="text-xs bg-red-600/25 text-red-300 px-3 py-2 rounded-xl font-bold">خروج</button></div>`
    : `<div class="p-4 rounded-2xl space-y-3 ${glassCls()}"><input id="uEmail" type="email" placeholder="Email" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><input id="uPass" type="password" placeholder="Password" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><div class="flex gap-2"><button onclick="uAuth(false)" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ورود</button><button onclick="uAuth(true)" class="flex-1 py-2.5 rounded-xl text-xs bg-white/10 font-bold">ثبت‌نام</button></div></div>`;
  $('profileDonateBox').innerHTML = donateCardHtml();
  $('notifsBox').innerHTML = S.notifs.map(n => `<div class="p-3 rounded-2xl ${glassCls()}"><div class="text-xs font-bold text-amber-400">${n.title_fa}</div><div class="text-xs text-gray-300 mt-1">${n.body_fa}</div></div>`).join('');
}

async function uAuth(isUp) { const res = isUp ? await sb.auth.signUp({ email: $('uEmail').value.trim(), password: $('uPass').value }) : await sb.auth.signInWithPassword({ email: $('uEmail').value.trim(), password: $('uPass').value }); if (res.error) return alert(res.error.message); S.user = res.data.user; if (S.user) await loadUserData(); renderAll(); }
function toggleLang() { S.lang = S.lang === 'fa' ? 'en' : 'fa'; localStorage.setItem('blad_lang', S.lang); applyTheme(); populateFilters(); renderAll(); }
