function donateCardHtml() {
  if (S.set.donate_enabled === false) return '';
  const url = (S.set.donate_url || '').trim(), action = url ? `window.open('${url}','_blank')` : `alert('لینک دونیت در پنل ثبت نشده است.')`;
  return `<div class="rounded-3xl p-5 glass-card bg-gradient-to-br from-rose-600/20 via-white/[0.04] to-amber-500/10 space-y-2.5"><div class="flex items-center justify-between"><h3 class="font-black text-sm text-rose-300">${S.set.donate_title_fa || 'حمایت از BLOODMOVIE'}</h3><span class="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">دونیت</span></div><p class="text-xs text-gray-300 leading-5">${S.set.donate_text_fa || ''}</p><button onclick="${action}" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-extrabold shadow-lg">${S.set.donate_button_fa || 'حمایت مالی'}</button></div>`;
}

function getSmartPicks() {
  const gScore = {}, localH = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]');
  const seedIds = [...S.favs.map(f => f.title_id), ...S.hist.map(h => h.title_id), ...localH.map(h => h.id)];
  seedIds.forEach(tid => S.tg.filter(g => g.title_id === tid).forEach(g => { gScore[g.genre_id] = (gScore[g.genre_id] || 0) + 1; }));
  if (!Object.keys(gScore).length) return S.titles.slice(0, 8);
  return S.titles.filter(t => !seedIds.includes(t.id)).map(t => ({ t, sc: S.tg.filter(g => g.title_id === t.id).reduce((a, g) => a + (gScore[g.genre_id] || 0), 0) })).sort((a, b) => b.sc - a.sc).slice(0, 10).map(x => x.t);
}

async function openLucky() {
  if (!S.titles.length) return;
  haptic(25); $('luckyModal').classList.remove('hidden');
  try { await sb.from('tool_events').insert({ event_type: 'lucky' }); } catch (e) {}
  const pool = getSmartPicks().length ? getSmartPicks() : S.titles; let step = 0;
  const iv = setInterval(() => {
    const r = S.titles[Math.floor(Math.random() * S.titles.length)];
    $('luckyBox').innerHTML = `<div class="text-xs text-amber-300 font-bold">در حال چرخش هوشمند...</div><img src="${r.poster_url || ''}" class="w-32 h-48 mx-auto rounded-2xl object-cover animate-pulse" /><div class="font-bold text-sm">${tName(r)}</div>`;
    if (++step >= 7) {
      clearInterval(iv); const pick = pool[Math.floor(Math.random() * pool.length)];
      $('luckyBox').innerHTML = `<div class="text-xs text-emerald-400 font-bold">پیشنهاد امشب شما:</div><img src="${pick.poster_url || ''}" class="w-36 h-52 mx-auto rounded-2xl object-cover ring-2 ring-red-500" /><div class="font-black text-base">${tName(pick)}</div><div>${imdbBadge(pick.imdb_rating)}</div><button onclick="$('luckyModal').classList.add('hidden');openTitle('${pick.id}')" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-bold">مشاهده و پخش</button>`;
    }
  }, 110);
}

function debSearch() { clearTimeout(searchDebTimer); searchDebTimer = setTimeout(renderSearch, 160); }
function resetFilters() { $('searchInput').value = ''; $('fCountry').value = ''; $('fCat').value = ''; $('fMinImdb').value = ''; $('fSort').value = 'new'; S.sType = 'all'; S.sGenre = null; S.sExcl = []; pickYear(0); }

function renderSearch() {
  const q = norm($('searchInput')?.value || '').trim(), fCo = Number($('fCountry')?.value || 0), fCa = Number($('fCat')?.value || 0);
  const fImdb = Number($('fMinImdb')?.value || 0), fSort = $('fSort')?.value || 'new';
  let list = S.titles.filter(x => {
    if (S.sType !== 'all' && x.type !== S.sType) return false;
    if (S.sGenre && !S.tg.some(g => g.title_id === x.id && g.genre_id === S.sGenre)) return false;
    if (S.sExcl.length && S.tg.some(g => g.title_id === x.id && S.sExcl.includes(g.genre_id))) return false;
    if (fCo && x.country_id !== fCo) return false; if (fCa && x.category_id !== fCa) return false;
    if (S.sYear && Number(x.release_year) !== S.sYear) return false; if (fImdb && Number(x.imdb_rating || 0) < fImdb) return false;
    if (q && !norm(x.title_fa).includes(q) && !norm(x.title_en).includes(q) && !norm(x.director_fa).includes(q) && !norm(x.cast_list).includes(q)) return false;
    return true;
  });
  if (q.length >= 3 && !list.length && sb) { clearTimeout(searchLogTimer); searchLogTimer = setTimeout(() => { sb.from('search_logs').insert({ query: q, results_count: 0 }).then(() => {}, () => {}); }, 900); }
  if (fSort === 'imdb') list.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
  else if (fSort === 'views') list.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
  else if (fSort === 'year') list.sort((a, b) => (b.release_year || 0) - (a.release_year || 0));
  $('genreChips').innerHTML = S.genres.map(g => `<button onclick="S.sGenre=S.sGenre===${g.id}?null:${g.id};renderSearch()" class="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold ${S.sGenre === g.id ? 'text-white' : 'bg-white/5 text-gray-300 ring-1 ring-white/10'}" style="${S.sGenre === g.id ? 'background:var(--p)' : ''}">${S.lang === 'fa' ? g.name_fa : g.name_en}</button>`).join('');
  $('excludeChips').innerHTML = S.genres.map(g => `<button onclick="toggleExcl(${g.id})" class="shrink-0 px-2.5 py-1 rounded-full text-[10px] ${S.sExcl.includes(g.id) ? 'bg-rose-600 text-white line-through' : 'bg-white/5 text-gray-400'}">${g.name_fa}</button>`).join('');
  $('searchResults').innerHTML = list.length ? list.map(x => `<div onclick="openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden glass-card"><img loading="lazy" src="${x.poster_url || x.banner_url || ''}" class="w-full h-full object-cover" /><div class="absolute top-1.5 left-1.5">${imdbBadge(x.imdb_rating)}</div>${x.has_dubbed ? '<span class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-600/95 text-[9px] font-bold">دوبله</span>' : ''}</div><div class="mt-1.5 text-xs font-bold truncate">${tName(x)}</div></div>`).join('') : '<div class="col-span-3 text-center py-10 text-xs text-gray-400">نتیجه‌ای پیدا نشد.</div>';
}

function renderListTab() {
  const smart = getSmartPicks();
  $('smartListBox').innerHTML = smart.length ? `<h2 class="font-extrabold text-base text-amber-300">پیشنهاد هوشمند برای شما</h2><div class="flex gap-3 overflow-x-auto no-scrollbar pb-1">${smart.map(x => cardHtml(x)).join('')}</div>` : '';
  $('favListBox').innerHTML = S.favs.length ? S.favs.map(f => f.titles ? `<div onclick="openTitle('${f.title_id}')" class="flex gap-3 p-2.5 rounded-2xl items-center cursor-pointer glass-card"><img src="${f.titles.poster_url || ''}" class="w-16 h-24 object-cover rounded-xl" /><div class="space-y-1"><div class="font-bold text-sm">${tName(f.titles)}</div><div>${imdbBadge(f.titles.imdb_rating)}</div></div></div>` : '').join('') : '<p class="text-xs text-gray-400 text-center py-4">لیست علاقه‌مندی خالی است.</p>';
  $('histListBox').innerHTML = S.hist.length ? S.hist.map(h => h.titles ? `<div onclick="openTitle('${h.title_id}')" class="flex gap-3 p-2.5 rounded-2xl items-center cursor-pointer glass-card"><img src="${h.titles.poster_url || ''}" class="w-14 h-20 object-cover rounded-xl" /><div class="flex-1"><div class="font-bold text-xs">${tName(h.titles)}</div><div class="text-[11px] text-gray-400 mt-1">${h.episodes ? 'قسمت ' + toEn(h.episodes.episode_number) + ' • ' : ''}دقیقه ${toEn(Math.floor((h.progress_seconds || 0) / 60))}:${toEn(String((h.progress_seconds || 0) % 60).padStart(2, '0'))}</div></div></div>` : '').join('') : '<p class="text-xs text-gray-400 text-center py-4">تاریخچه خالی است.</p>';
}

function renderProfile() {
  const frame = localStorage.getItem('blad_frame') || 'ring-red-500', lightOn = localStorage.getItem('blad_light') === '1', blur = localStorage.getItem('blad_blur') || '18';
  const frameMap = { 'ring-red-500': 'نئون قرمز', 'ring-amber-400': 'طلایی', 'ring-orange-500': 'آتشین', 'ring-white/40': 'کلاسیک' };
  $('profileBox').innerHTML = S.user ? `
    <div class="p-4 rounded-3xl space-y-3 glass-card">
      <div class="flex items-center gap-3">
        <img src="${S.prof?.avatar_url || 'https://ui-avatars.com/api/?background=E50914&color=fff&name=' + encodeURIComponent(S.prof?.full_name || 'B')}" class="w-16 h-16 rounded-2xl object-cover ring-4 ${frame} shadow-lg" />
        <div class="flex-1"><div class="font-black text-sm">${S.prof?.full_name || 'کاربر BLOODMOVIE'} ${S.prof?.badge_label ? `<span class="text-[10px] bg-amber-400 text-black px-1.5 py-0.5 rounded font-black">${S.prof.badge_label}</span>` : ''}</div><div class="text-[11px] text-gray-400">${S.user.email}</div></div>
        <button onclick="sb.auth.signOut().then(()=>{S.user=null;S.prof=null;S.favs=[];S.hist=[];renderAll()})" class="text-xs bg-red-600/25 text-red-300 px-3 py-2 rounded-xl font-bold">خروج</button>
      </div>
      <div class="grid grid-cols-2 gap-2"><input id="pNameIn" value="${S.prof?.full_name || ''}" placeholder="نام نمایشی" class="rounded-xl bg-black/50 p-2 text-xs" /><label class="cursor-pointer rounded-xl bg-white/10 p-2 text-xs text-center font-bold">تغییر آواتار<input type="file" accept="image/*" hidden onchange="uploadAvatar(this)" /></label></div>
      <div class="flex gap-1.5 text-[10px]">${Object.entries(frameMap).map(([cls, lbl]) => `<button onclick="localStorage.setItem('blad_frame','${cls}');renderProfile()" class="flex-1 py-1 rounded-lg ${frame === cls ? 'bg-red-600 font-bold' : 'bg-white/10'}">${lbl}</button>`).join('')}</div>
      <button onclick="saveProfile()" style="background:var(--p)" class="w-full py-2 rounded-xl text-xs font-bold">ذخیره پروفایل</button>
      <div class="space-y-2 pt-2 border-t border-white/10 text-xs">
        <div class="flex justify-between"><span>ماتی شیشه‌ها (${toEn(blur)})</span><input type="range" min="0" max="28" value="${blur}" oninput="localStorage.setItem('blad_blur',this.value);applyTheme()" class="w-32 accent-red-600" /></div>
        <div class="flex justify-between items-center"><span>حالت فوق‌سبک (گوشی ضعیف)</span><button onclick="localStorage.setItem('blad_light',${lightOn ? "'0'" : "'1'"});applyTheme();renderProfile()" class="px-3 py-1 rounded-lg ${lightOn ? 'bg-emerald-600' : 'bg-white/10'}">${lightOn ? 'روشن' : 'خاموش'}</button></div>
      </div>
    </div>` : `<div class="p-4 rounded-3xl space-y-3 glass-card"><div class="font-bold text-sm">ورود یا ثبت‌نام دائمی</div><input id="uEmail" type="email" placeholder="ایمیل" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><input id="uPass" type="password" placeholder="رمز عبور (حداقل 6 حرف)" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><div class="flex gap-2"><button onclick="doAuth(false,'uEmail','uPass','uMsg')" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ورود</button><button onclick="doAuth(true,'uEmail','uPass','uMsg')" class="flex-1 py-2.5 rounded-xl text-xs bg-white/10 font-bold">ثبت‌نام سریع</button></div><p id="uMsg" class="text-xs text-amber-400 text-center"></p></div>`;

  const totSec = S.hist.reduce((a, h) => a + (h.progress_seconds || 0), 0), hrs = Math.floor(totSec / 3600), mins = Math.floor((totSec % 3600) / 60);
  const gCnt = {}; [...S.hist.map(h => h.title_id), ...S.favs.map(f => f.title_id)].forEach(tid => S.tg.filter(g => g.title_id === tid).forEach(g => gCnt[g.genre_id] = (gCnt[g.genre_id] || 0) + 1));
  const topG = S.genres.find(g => g.id === Number(Object.entries(gCnt).sort((a, b) => b[1] - a[1])[0]?.[0] || 0))?.name_fa || 'نامشخص';
  $('badgesBox').innerHTML = `<div class="p-4 rounded-3xl glass-card space-y-2.5"><div class="text-xs font-bold text-amber-300">آمار و مدال‌های سینمادوستی</div><div class="grid grid-cols-2 gap-2 text-xs"><div class="bg-black/40 p-2.5 rounded-xl">تماشا: <b>${toEn(hrs)}h ${toEn(mins)}m</b></div><div class="bg-black/40 p-2.5 rounded-xl">ژانر اول: <b>${topG}</b></div></div><div class="grid grid-cols-3 gap-2 text-center text-[11px] font-bold"><div class="p-2 rounded-xl ${totSec >= 60 ? 'bg-amber-700/30 text-amber-300' : 'bg-white/5 text-gray-500'}">برنزی</div><div class="p-2 rounded-xl ${hrs >= 5 ? 'bg-slate-400/25 text-slate-200' : 'bg-white/5 text-gray-500'}">نقره‌ای</div><div class="p-2 rounded-xl ${hrs >= 20 ? 'bg-yellow-500/25 text-yellow-300' : 'bg-white/5 text-gray-500'}">طلایی</div></div></div>`;
  const du = JSON.parse(localStorage.getItem('blad_data_usage') || '{"wifi":0,"cell":0}');
  $('dataUsageBox').innerHTML = `<div class="p-4 rounded-3xl glass-card grid grid-cols-2 gap-2 text-xs text-center"><div class="bg-black/40 p-2.5 rounded-xl"><div class="text-gray-400">مصرف Wi-Fi</div><div class="font-black text-sky-400 mt-1">${toEn((du.wifi / 1024).toFixed(2))} GB</div></div><div class="bg-black/40 p-2.5 rounded-xl"><div class="text-gray-400">مصرف سیم‌کارت</div><div class="font-black text-amber-400 mt-1">${toEn((du.cell / 1024).toFixed(2))} GB</div></div></div>`;
  $('leaderboardBox').innerHTML = S.leaders.length ? `<div class="p-4 rounded-3xl glass-card space-y-2"><div class="text-xs font-bold text-emerald-300">برترین منتقدان هفته</div>${S.leaders.map((l, i) => `<div class="flex justify-between text-xs bg-black/40 p-2 rounded-xl"><span>${toEn(i + 1)}. ${l.full_name || 'کاربر'} ${l.badge_label || ''}</span><span class="text-amber-400">${toEn(l.likes_received || 0)} پسند</span></div>`).join('')}</div>` : '';
  $('privateMsgsBox').innerHTML = S.msgs.map(m => `<div class="p-3 rounded-2xl glass-card border-r-2 border-amber-400"><div class="text-xs font-bold text-amber-300">${m.title_fa}</div><div class="text-xs text-gray-300 mt-1">${m.body_fa}</div></div>`).join('');
  $('profileDonateBox').innerHTML = donateCardHtml();
  $('sponsorsBox').innerHTML = S.sponsors.length ? `<div class="p-3 rounded-2xl glass-card space-y-2"><div class="text-[11px] text-gray-400 text-center">اسپانسرها و حامیان</div><div class="flex gap-3 justify-center flex-wrap">${S.sponsors.map(sp => `<a href="${sp.link_url || '#'}" target="_blank" class="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs"><img src="${sp.logo_url}" class="w-5 h-5 rounded object-cover" /><span>${sp.name}</span></a>`).join('')}</div></div>` : '';
  $('notifsBox').innerHTML = S.notifs.map(n => `<div class="p-3 rounded-2xl glass-card"><div class="text-xs font-bold text-amber-400">${n.title_fa}</div><div class="text-xs text-gray-300 mt-1">${n.body_fa}</div></div>`).join('');
}

function openInfoPage(k) { $('infoTitle').innerText = k === 'about' ? 'درباره ما' : k === 'rules' ? 'قوانین' : 'راهنما'; $('infoBody').innerText = S.set[k + '_fa'] || 'محتوایی در پنل ثبت نشده است.'; $('infoModal').classList.remove('hidden'); }
async function saveProfile() { if (!S.user) return; await sb.from('profiles').update({ full_name: $('pNameIn').value.trim() }).eq('id', S.user.id); await loadUserData(); renderProfile(); alert('ذخیره شد!'); }
async function uploadAvatar(inp) { const f = inp.files[0]; if (!f || !S.user) return; const path = `avatars/${S.user.id}-${Date.now()}.jpg`; const { error } = await sb.storage.from('blad-media').upload(path, f); if (error) return alert(error.message); await sb.from('profiles').update({ avatar_url: sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl }).eq('id', S.user.id); await loadUserData(); renderProfile(); }
function toggleLang() { S.lang = S.lang === 'fa' ? 'en' : 'fa'; localStorage.setItem('blad_lang', S.lang); applyTheme(); populateFilters(); renderAll(); }
async function submitReq() { const name = $('reqTitle').value.trim(); if (!name) return alert('نام فیلم را بنویسید'); await sb.from('requests_reports').insert({ req_type: $('reqType').value, title_name: name, message: $('reqMsg').value.trim(), user_id: S.user?.id || null, user_email: S.user?.email || 'مهمان' }); $('reqTitle').value = ''; $('reqMsg').value = ''; alert('ثبت شد!'); loadMyReqs(); }
async function loadMyReqs() { if (!S.user) { $('myReqsList').innerHTML = '<div class="text-xs text-gray-400">برای پیگیری وضعیت وارد شوید.</div>'; return; } const { data } = await sb.from('requests_reports').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }); $('myReqsList').innerHTML = (data || []).map(r => `<div class="p-3 rounded-2xl glass-card flex justify-between text-xs"><span>${r.title_name}</span><span class="${r.status === 'done' ? 'text-emerald-400' : 'text-amber-400'}">${r.status === 'done' ? 'انجام شد' : 'در انتظار'}</span></div>`).join(''); }
function reportBroken() { closeDetail(); switchTab('req'); $('reqType').value = 'broken_link'; $('reqTitle').value = tName(S.curTitle); $('reqMsg').value = 'لینک پخش خراب است.'; }
function renderSimilar(id, gIds) { const sims = S.titles.filter(x => x.id !== id).map(x => { const xG = S.tg.filter(g => g.title_id === x.id).map(g => g.genre_id); return { x, sc: xG.filter(g => gIds.includes(g)).length * 3 + (x.type === S.curTitle.type ? 1 : 0) }; }).sort((a, b) => b.sc - a.sc).slice(0, 8).map(s => s.x); $('dSimilar').innerHTML = sims.length ? `<h3 class="font-extrabold text-sm pt-2">عناوین مشابه</h3><div class="flex gap-3 overflow-x-auto no-scrollbar pb-2">${sims.map(x => cardHtml(x)).join('')}</div>` : ''; }
