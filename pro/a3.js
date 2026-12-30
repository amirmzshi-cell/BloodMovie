let wState = { step: 1, mood: '', dur: '', comp: '', topList: [], idx: 0 };
const MOODS = [
  ['action', 'اکشن', '<svg class="w-7 h-7" viewBox="0 0 24 24"><path fill="#f97316" d="M12 1l2.8 5.2L20 4l-1.8 5.4L23 12l-4.8 2.6L20 20l-5.2-2.2L12 23l-2.8-5.2L4 20l1.8-5.4L1 12l4.8-2.6L4 4l5.2 2.2z"/><circle cx="12" cy="12" r="3.5" fill="#fef08a"/></svg>'],
  ['comedy', 'کمدی', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#facc15"/><path stroke="#111" stroke-width="2" fill="none" stroke-linecap="round" d="M8 9.5c.5-1 1.5-1 2 0m4 0c.5-1 1.5-1 2 0M7.5 14c1.2 3 7.8 3 9 0z"/></svg>'],
  ['horror', 'ترسناک', '<svg class="w-7 h-7" viewBox="0 0 24 24"><path fill="#a855f7" d="M12 2a8 8 0 0 0-8 8v6l2.5-1.5L9 17l3-2 3 2 2.5-2.5L20 16v-6a8 8 0 0 0-8-8z"/><circle cx="9" cy="10" r="1.5" fill="#07070B"/><circle cx="15" cy="10" r="1.5" fill="#07070B"/></svg>'],
  ['romance', 'عاشقانه', '<svg class="w-7 h-7" viewBox="0 0 24 24"><path fill="#ec4899" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z"/></svg>'],
  ['thriller', 'هیجان‌انگیز', '<svg class="w-7 h-7" viewBox="0 0 24 24"><path fill="#38bdf8" d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>'],
  ['drama', 'درام', '<svg class="w-7 h-7" viewBox="0 0 24 24"><path fill="#f87171" d="M3 4h9v8a4.5 4.5 0 0 1-9 0V4z"/><path fill="#60a5fa" d="M12 8h9v8a4.5 4.5 0 0 1-9 0V8z"/></svg>'],
  ['relax', 'آرامش‌بخش', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="12" cy="10" r="5" fill="#fde047"/><path fill="#34d399" d="M2 18c3-2 6-2 10 0s7 2 10 0v3H2v-3z"/></svg>']
];
const TIMES = [
  ['short', 'کمتر از 90 دقیقه', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#38bdf8" stroke-width="2"/><path fill="#38bdf8" d="M12 12V5a7 7 0 0 1 7 7h-7z"/></svg>'],
  ['med', '90 تا 120 دقیقه', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#facc15" stroke-width="2"/><path fill="#facc15" d="M12 3a9 9 0 0 1 0 18V3z"/></svg>'],
  ['long', 'بیشتر از 2 ساعت', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#E50914"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M12 7v5l3 2"/></svg>']
];
const COMPS = [
  ['friends', 'با دوستان', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="8" cy="8" r="3" fill="#38bdf8"/><circle cx="16" cy="8" r="3" fill="#f472b6"/><path fill="#38bdf8" d="M2 19c0-3 2.5-5 6-5s6 2 6 5"/><path fill="#f472b6" d="M11 19c0-3 2.5-5 5-5s6 2 6 5"/></svg>'],
  ['family', 'با خانواده', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="7" cy="7" r="2.8" fill="#34d399"/><circle cx="17" cy="7" r="2.8" fill="#facc15"/><circle cx="12" cy="11" r="2.2" fill="#f87171"/><path fill="#34d399" d="M2 20c0-3 2-5 5-5s4 1 4 5"/><path fill="#facc15" d="M13 20c0-4 2-5 4-5s5 2 5 5"/><path fill="#f87171" d="M9 20c0-2.5 1.3-4 3-4s3 1.5 3 4"/></svg>'],
  ['solo', 'تنهایی', '<svg class="w-7 h-7" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="3.5" fill="#E50914"/><path fill="#E50914" d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5z"/></svg>']
];

function openWhatToWatch() { haptic(18); wState = { step: 1, mood: '', dur: '', comp: '', topList: [], idx: 0 }; $('whatModal').classList.remove('hidden'); renderWhatStep(); }
function renderWhatStep() {
  const hdr = `<div class="flex justify-between items-center"><span class="text-sm font-black text-red-500">امشب چی ببینم؟ (${toEn(wState.step)}/3)</span><button onclick="$('whatModal').classList.add('hidden')" class="text-lg">✕</button></div>`;
  if (wState.step === 1) $('whatBody').innerHTML = hdr + `<div class="text-xs text-gray-300">1. حال و هوای امشبت چطوره؟</div><div class="grid grid-cols-2 gap-2.5">${MOODS.map(([k, lbl, svg]) => `<button onclick="haptic();wState.mood='${k}';wState.step=2;renderWhatStep()" class="p-3.5 rounded-2xl bg-gradient-to-br from-white/10 to-black/60 ring-1 ring-white/15 hover:ring-red-500 shadow-[0_0_15px_rgba(229,9,20,0.15)] flex items-center gap-3 active:scale-95 transition">${svg}<span class="text-xs font-bold">${lbl}</span></button>`).join('')}</div>`;
  else if (wState.step === 2) $('whatBody').innerHTML = hdr + `<div class="text-xs text-gray-300">2. چقدر زمان داری؟</div><div class="space-y-2.5">${TIMES.map(([k, lbl, svg]) => `<button onclick="haptic();wState.dur='${k}';wState.step=3;renderWhatStep()" class="w-full p-4 rounded-2xl bg-gradient-to-r from-white/10 to-black/60 ring-1 ring-white/15 hover:ring-red-500 flex items-center gap-3 text-xs font-bold active:scale-95 transition">${svg}<span>${lbl}</span></button>`).join('')}</div>`;
  else $('whatBody').innerHTML = hdr + `<div class="text-xs text-gray-300">3. با چه کسانی تماشا می‌کنی؟</div><div class="space-y-2.5">${COMPS.map(([k, lbl, svg]) => `<button onclick="haptic(22);wState.comp='${k}';buildWhatResults()" class="w-full p-4 rounded-2xl bg-gradient-to-r from-white/10 to-black/60 ring-1 ring-white/15 hover:ring-red-500 flex items-center gap-3 text-xs font-bold active:scale-95 transition">${svg}<span>${lbl}</span></button>`).join('')}</div>`;
}

function buildWhatResults() {
  const scored = S.titles.map(t => {
    let sc = Number(t.imdb_rating || 5) * 0.4;
    const dur = t.duration_minutes || 100;
    if (wState.dur === 'short' && dur <= 95) sc += 5;
    if (wState.dur === 'med' && dur >= 85 && dur <= 125) sc += 5;
    if (wState.dur === 'long' && dur >= 115) sc += 5;
    const gMatch = S.tg.some(x => x.title_id === t.id && S.genres.some(g => g.id === x.genre_id && g.slug.includes(wState.mood)));
    if (gMatch) sc += 8;
    if (wState.comp === 'family' && ((t.age_rating || '').includes('18') || S.tg.some(x => x.title_id === t.id && S.genres.some(g => g.id === x.genre_id && g.slug.includes('horror'))))) sc -= 10;
    if (wState.comp === 'friends' && gMatch) sc += 3;
    return { t, sc };
  }).sort((a, b) => b.sc - a.sc).slice(0, 8).map(x => x.t);
  wState.topList = scored; wState.idx = 0; showWhatResult();
}

function showWhatResult() {
  const pick = wState.topList[wState.idx % Math.max(1, wState.topList.length)]; if (!pick) return;
  wState.idx++;
  $('whatBody').innerHTML = `<div class="flex justify-between items-center"><span class="text-xs font-black text-emerald-400">مرتبط‌ترین پیشنهاد هوشمند</span><button onclick="$('whatModal').classList.add('hidden')">✕</button></div><img src="${pick.poster_url || ''}" class="w-40 h-56 mx-auto rounded-2xl object-cover ring-2 ring-red-500 shadow-[0_0_30px_rgba(229,9,20,0.45)]" /><div class="text-center space-y-1.5"><div class="font-black text-lg">${tName(pick)}</div><div class="flex justify-center">${ratingsRow(pick)}</div><div class="text-[11px] text-gray-400">${toEn(pick.duration_minutes || 100)} دقیقه • ${toEn(pick.release_year || '')}</div><p class="text-[11px] text-gray-300 line-clamp-2">${pick.description_fa || ''}</p></div><div class="flex gap-2"><button onclick="$('whatModal').classList.add('hidden');openTitle('${pick.id}')" style="background:var(--p)" class="flex-1 py-3 rounded-xl text-xs font-bold">تماشا</button><button onclick="showWhatResult()" class="px-4 py-3 rounded-xl bg-white/10 text-xs font-bold">پیشنهاد مجدد</button></div>`;
}

function debSearch() { clearTimeout(searchDeb); searchDeb = setTimeout(() => renderSearch(true), 200); }
function startVoiceSearch() { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return alert('پشتیبانی نمی‌شود'); const r = new SR(); r.lang = 'fa-IR'; r.onresult = e => { $('searchInput').value = e.results[0][0].transcript; renderSearch(true); }; r.start(); }
function saveFavSearch() { const q = $('searchInput').value.trim(); if (!q) return; const arr = JSON.parse(localStorage.getItem('blad_saved_q') || '[]'); if (!arr.includes(q)) arr.unshift(q); localStorage.setItem('blad_saved_q', JSON.stringify(arr.slice(0, 6))); renderSearch(true); }
function shareSearch() { navigator.clipboard?.writeText(location.href); alert('لینک جست‌وجو کپی شد'); }
function resetFilters() { $('searchInput').value = ''; $('fCountry').value = ''; $('fYrFrom').value = ''; $('fYrTo').value = ''; $('fQual').value = ''; $('fDub').checked = false; $('fSub').checked = false; $('fComp').checked = false; S.sType = 'all'; S.sGenre = null; pickRateFilter(0); }

function renderSearch(resetPage = false) {
  if (resetPage) S.sPage = 1;
  const rawQ = norm($('searchInput')?.value || '').trim(), yrMatch = rawQ.match(/(19|20)\d{2}/);
  const fYrFrom = Number($('fYrFrom')?.value || (yrMatch && rawQ.includes('از') ? yrMatch[0] : 0)), fYrTo = Number($('fYrTo')?.value || 0);
  const fRate = S.sMinRate || (rawQ.includes('بالا') ? 7.5 : 0), fCo = Number($('fCountry')?.value || 0), fDub = $('fDub')?.checked, fSub = $('fSub')?.checked, fComp = $('fComp')?.checked;
  const cleanQ = rawQ.replace(/فیلم|سریال|امتیاز بالا|از سال|(19|20)\d{2}/g, '').trim();
  const savedQ = JSON.parse(localStorage.getItem('blad_saved_q') || '[]');
  $('savedSearchBox').innerHTML = savedQ.map(q => `<button onclick="$('searchInput').value='${q}';renderSearch(true)" class="px-2.5 py-1 rounded-full bg-white/10 text-[10px] shrink-0">${q}</button>`).join('');
  $('genreChips').innerHTML = S.genres.map(g => `<button onclick="S.sGenre=S.sGenre===${g.id}?null:${g.id};renderSearch(true)" class="shrink-0 px-3 py-1 rounded-full text-xs ${S.sGenre === g.id ? 'bg-red-600 text-white' : 'bg-white/10 text-gray-300'}">${g.name_fa}</button>`).join('');

  const hasQuery = !!(rawQ || S.sType !== 'all' || S.sGenre || fCo || fDub || fSub || fComp || fYrFrom || fYrTo || fRate);
  if (!hasQuery) { $('searchCount').innerText = ''; $('searchResults').innerHTML = ''; $('searchMoreBtn').classList.add('hidden'); return; }

  let list = S.titles.filter(x => {
    if (S.sType !== 'all' && x.type !== S.sType) return false;
    if (rawQ.includes('فیلم') && x.type !== 'movie') return false; if (rawQ.includes('سریال') && x.type !== 'series') return false;
    if (S.sGenre && !S.tg.some(g => g.title_id === x.id && g.genre_id === S.sGenre)) return false;
    if (fCo && x.country_id !== fCo) return false; if (fDub && !x.has_dubbed) return false; if (fSub && !x.has_subbed) return false; if (fComp && x.is_completed === false) return false;
    if (fYrFrom && (x.release_year || 0) < fYrFrom) return false; if (fYrTo && (x.release_year || 9999) > fYrTo) return false; if (fRate && (x.imdb_rating || 0) < fRate) return false;
    if (cleanQ && !norm(`${x.title_fa} ${x.title_en} ${x.director_fa} ${x.cast_list} ${x.alt_keywords} ${x.imdb_id}`).includes(cleanQ)) return false;
    return true;
  });
  const s = $('fSort')?.value || 'new'; if (s === 'rating') list.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)); else if (s === 'views') list.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
  $('searchCount').innerText = `${toEn(list.length)} نتیجه پیدا شد`;
  const paged = list.slice(0, S.sPage * 18);
  $('searchResults').innerHTML = paged.map(x => `<div onclick="openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#14141C]"><img loading="lazy" src="${x.poster_url || ''}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div><div class="absolute bottom-1.5 inset-x-1.5">${ratingsRow(x)}</div></div><div class="mt-1 text-xs font-bold truncate">${tName(x)}</div></div>`).join('');
  $('searchMoreBtn').classList.toggle('hidden', paged.length >= list.length);
}

function renderListTab() {
  $('favListBox').innerHTML = S.favs.map(f => f.titles ? `<div onclick="openTitle('${f.title_id}')" class="flex gap-3 p-2.5 rounded-2xl bg-[#14141C] items-center cursor-pointer"><img src="${f.titles.poster_url || ''}" class="w-14 h-20 object-cover rounded-xl" /><div><div class="font-bold text-sm">${tName(f.titles)}</div><div class="mt-1">${ratingsRow(f.titles)}</div></div></div>` : '').join('') || '<p class="text-xs text-gray-400">لیست خالی است.</p>';
  $('histListBox').innerHTML = S.hist.map(h => h.titles ? `<div onclick="openTitle('${h.title_id}')" class="flex gap-3 p-2.5 rounded-2xl bg-[#14141C] items-center cursor-pointer"><img src="${h.titles.poster_url || ''}" class="w-12 h-16 object-cover rounded-lg" /><div><div class="font-bold text-xs">${tName(h.titles)}</div><div class="text-[10px] text-gray-400">دقیقه ${toEn(Math.floor((h.progress_seconds || 0) / 60))}</div></div></div>` : '').join('');
}
