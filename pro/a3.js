let wState = { step: 1, mood: '', dur: '', comp: '' };
const MOODS = [
  ['action', 'اکشن', 'M13 2 3 14h9l-1 8 10-12h-9l1-8z'], ['comedy', 'کمدی', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm-3.5-8.5c1 2 6 2 7 0'],
  ['horror', 'ترسناک', 'M12 2a7 7 0 0 0-7 7v5l2 2v3h10v-3l2-2V9a7 7 0 0 0-7-7z'], ['romance', 'عاشقانه', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'],
  ['drama', 'درام', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z'], ['thriller', 'هیجان‌انگیز', 'M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83'],
  ['relax', 'آرامش‌بخش', 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z']
];

function openWhatToWatch() { haptic(18); wState = { step: 1, mood: '', dur: '', comp: '' }; $('whatModal').classList.remove('hidden'); renderWhatStep(); }

function renderWhatStep() {
  const hdr = `<div class="flex justify-between items-center"><span class="text-sm font-black text-red-500">امشب چی ببینم؟ (${toEn(wState.step)}/3)</span><button onclick="$('whatModal').classList.add('hidden')" class="text-lg">✕</button></div>`;
  if (wState.step === 1) {
    $('whatBody').innerHTML = hdr + `<div class="text-xs text-gray-300">1. حال و هوای امشبت چطوره؟</div><div class="grid grid-cols-2 gap-2.5">${MOODS.map(([k, lbl, d]) => `<button onclick="haptic();wState.mood='${k}';wState.step=2;renderWhatStep()" class="p-3.5 rounded-2xl bg-white/[0.05] hover:bg-red-600/20 ring-1 ring-white/15 hover:ring-red-500 flex items-center gap-3 transition active:scale-95"><svg class="w-6 h-6 text-red-500 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="${d}"/></svg><span class="text-xs font-bold">${lbl}</span></button>`).join('')}</div>`;
  } else if (wState.step === 2) {
    $('whatBody').innerHTML = hdr + `<div class="text-xs text-gray-300">2. چقدر زمان داری؟</div><div class="space-y-2.5">${[['short', 'کمتر از 90 دقیقه'], ['med', '90 تا 120 دقیقه'], ['long', 'بیشتر از 2 ساعت']].map(([k, lbl]) => `<button onclick="haptic();wState.dur='${k}';wState.step=3;renderWhatStep()" class="w-full p-4 rounded-2xl bg-white/[0.05] ring-1 ring-white/15 hover:ring-red-500 flex items-center gap-3 text-xs font-bold transition active:scale-95"><svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg><span>${lbl}</span></button>`).join('')}</div>`;
  } else if (wState.step === 3) {
    $('whatBody').innerHTML = hdr + `<div class="text-xs text-gray-300">3. با چه کسانی تماشا می‌کنی؟</div><div class="space-y-2.5">${[['friends', 'با دوستان'], ['family', 'با خانواده'], ['solo', 'تنهایی']].map(([k, lbl]) => `<button onclick="haptic(22);wState.comp='${k}';showWhatResult()" class="w-full p-4 rounded-2xl bg-white/[0.05] ring-1 ring-white/15 hover:ring-red-500 flex items-center gap-3 text-xs font-bold transition active:scale-95"><svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><span>${lbl}</span></button>`).join('')}</div>`;
  }
}

function showWhatResult() {
  let pool = S.titles.filter(t => {
    const dur = t.duration_minutes || 100;
    if (wState.dur === 'short' && dur > 95) return false;
    if (wState.dur === 'med' && (dur < 85 || dur > 125)) return false;
    if (wState.dur === 'long' && dur < 115) return false;
    if (wState.comp === 'family' && (t.age_rating || '').includes('18')) return false;
    return true;
  });
  const gMatch = pool.filter(t => S.tg.some(x => x.title_id === t.id && S.genres.some(g => g.id === x.genre_id && g.slug.includes(wState.mood))));
  if (gMatch.length) pool = gMatch; if (!pool.length) pool = S.titles;
  const pick = pool[Math.floor(Math.random() * pool.length)]; if (!pick) return;
  $('whatBody').innerHTML = `<div class="flex justify-between items-center"><span class="text-xs font-black text-emerald-400">بهترین پیشنهاد برای شما</span><button onclick="$('whatModal').classList.add('hidden')">✕</button></div><img src="${pick.poster_url || ''}" class="w-40 h-56 mx-auto rounded-2xl object-cover ring-2 ring-red-500 shadow-2xl" /><div class="text-center space-y-1.5"><div class="font-black text-lg">${tName(pick)}</div><div>${ratingsRow(pick)}</div><p class="text-[11px] text-gray-300 line-clamp-2">${pick.description_fa || ''}</p></div><div class="flex gap-2"><button onclick="$('whatModal').classList.add('hidden');openTitle('${pick.id}')" style="background:var(--p)" class="flex-1 py-3 rounded-xl text-xs font-bold">تماشای فیلم</button><button onclick="showWhatResult()" class="px-4 py-3 rounded-xl bg-white/10 text-xs font-bold">پیشنهاد مجدد</button></div>`;
}

function debSearch() { clearTimeout(searchDeb); searchDeb = setTimeout(() => renderSearch(true), 200); }
function startVoiceSearch() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return alert('مرورگر این دستگاه جست‌وجوی صوتی ندارد');
  const rec = new SR(); rec.lang = 'fa-IR'; rec.onresult = e => { $('searchInput').value = e.results[0][0].transcript; renderSearch(true); }; rec.start();
}
function saveFavSearch() { const q = $('searchInput').value.trim(); if (!q) return; const arr = JSON.parse(localStorage.getItem('blad_saved_q') || '[]'); if (!arr.includes(q)) arr.unshift(q); localStorage.setItem('blad_saved_q', JSON.stringify(arr.slice(0, 6))); renderSearch(true); }
function shareSearch() { navigator.clipboard?.writeText(location.href); alert('لینک جست‌وجو کپی شد'); }
function resetFilters() { $('searchInput').value = ''; $('fCountry').value = ''; $('fYrFrom').value = ''; $('fYrTo').value = ''; $('fMinRate').value = ''; $('fQual').value = ''; $('fDub').checked = false; $('fSub').checked = false; $('fComp').checked = false; S.sType = 'all'; S.sGenre = null; renderSearch(true); }

function renderSearch(resetPage = false) {
  if (resetPage) S.sPage = 1;
  const rawQ = norm($('searchInput')?.value || '').trim();
  const yrMatch = rawQ.match(/(19|20)\d{2}/);
  const fYrFrom = Number($('fYrFrom')?.value || (yrMatch && rawQ.includes('از') ? yrMatch[0] : 0));
  const fYrTo = Number($('fYrTo')?.value || 0);
  const fRate = Number($('fMinRate')?.value || (rawQ.includes('بالا') ? 7.5 : 0));
  const fCo = Number($('fCountry')?.value || 0), fDub = $('fDub')?.checked, fSub = $('fSub')?.checked, fComp = $('fComp')?.checked;
  const cleanQ = rawQ.replace(/فیلم|سریال|امتیاز بالا|از سال|(19|20)\d{2}/g, '').trim();

  let list = S.titles.filter(x => {
    if (S.sType !== 'all' && x.type !== S.sType) return false;
    if (rawQ.includes('فیلم') && x.type !== 'movie') return false;
    if (rawQ.includes('سریال') && x.type !== 'series') return false;
    if (S.sGenre && !S.tg.some(g => g.title_id === x.id && g.genre_id === S.sGenre)) return false;
    if (fCo && x.country_id !== fCo) return false; if (fDub && !x.has_dubbed) return false; if (fSub && !x.has_subbed) return false; if (fComp && x.is_completed === false) return false;
    if (fYrFrom && (x.release_year || 0) < fYrFrom) return false; if (fYrTo && (x.release_year || 9999) > fYrTo) return false;
    if (fRate && (x.imdb_rating || 0) < fRate) return false;
    if (cleanQ && !norm(`${x.title_fa} ${x.title_en} ${x.director_fa} ${x.cast_list} ${x.alt_keywords} ${x.imdb_id}`).includes(cleanQ)) return false;
    return true;
  });

  const s = $('fSort')?.value || 'new';
  if (s === 'rating') list.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
  else if (s === 'views') list.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
  if (cleanQ.length >= 2) { $('searchAuto').classList.remove('hidden'); $('searchAuto').innerHTML = list.slice(0, 5).map(x => `<div onclick="$('searchAuto').classList.add('hidden');openTitle('${x.id}')" class="flex gap-2 items-center p-1.5 rounded-xl hover:bg-white/10 cursor-pointer text-xs"><img src="${x.poster_url || ''}" class="w-8 h-11 rounded object-cover" /><div class="flex-1 truncate"><b>${tName(x)}</b><div class="text-[10px] text-gray-400">${toEn(x.release_year || '')}</div></div></div>`).join(''); }
  else $('searchAuto').classList.add('hidden');

  const savedQ = JSON.parse(localStorage.getItem('blad_saved_q') || '[]');
  $('savedSearchBox').innerHTML = savedQ.map(q => `<button onclick="$('searchInput').value='${q}';renderSearch(true)" class="px-2.5 py-1 rounded-full bg-white/10 text-[10px] shrink-0">${q}</button>`).join('');
  $('genreChips').innerHTML = S.genres.map(g => `<button onclick="S.sGenre=S.sGenre===${g.id}?null:${g.id};renderSearch(true)" class="shrink-0 px-3 py-1 rounded-full text-xs ${S.sGenre === g.id ? 'bg-red-600 text-white' : 'bg-white/10 text-gray-300'}">${g.name_fa}</button>`).join('');
  $('searchCount').innerText = `${toEn(list.length)} نتیجه پیدا شد`;
  const paged = list.slice(0, S.sPage * 18);
  $('searchResults').innerHTML = paged.map(x => `<div onclick="openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#14141C]"><img loading="lazy" src="${x.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute bottom-1.5 inset-x-1.5">${ratingsRow(x)}</div></div><div class="mt-1 text-xs font-bold truncate">${tName(x)}</div></div>`).join('');
  $('searchMoreBtn').classList.toggle('hidden', paged.length >= list.length);
}

function renderListTab() {
  $('favListBox').innerHTML = S.favs.map(f => f.titles ? `<div onclick="openTitle('${f.title_id}')" class="flex gap-3 p-2.5 rounded-2xl bg-[#14141C] items-center cursor-pointer"><img src="${f.titles.poster_url || ''}" class="w-14 h-20 object-cover rounded-xl" /><div><div class="font-bold text-sm">${tName(f.titles)}</div><div class="mt-1">${ratingsRow(f.titles)}</div></div></div>` : '').join('') || '<p class="text-xs text-gray-400">لیست خالی است.</p>';
  $('histListBox').innerHTML = S.hist.map(h => h.titles ? `<div onclick="openTitle('${h.title_id}')" class="flex gap-3 p-2.5 rounded-2xl bg-[#14141C] items-center cursor-pointer"><img src="${h.titles.poster_url || ''}" class="w-12 h-16 object-cover rounded-lg" /><div><div class="font-bold text-xs">${tName(h.titles)}</div><div class="text-[10px] text-gray-400">دقیقه ${toEn(Math.floor((h.progress_seconds || 0) / 60))}</div></div></div>` : '').join('');
}
