function renderListTab() {
  $('favListBox').innerHTML = S.favs.length ? S.favs.map(f => f.titles ? `<div onclick="openTitle('${f.title_id}')" class="flex gap-3 p-2.5 rounded-2xl items-center cursor-pointer ${glassCls()}"><img src="${f.titles.poster_url || ''}" class="w-16 h-24 object-cover rounded-xl" /><div><div class="font-bold text-sm">${tName(f.titles)}</div><div class="text-xs text-amber-400 mt-1">★ ${f.titles.imdb_rating || 0}</div></div></div>` : '').join('') : `<p class="text-xs text-gray-400 text-center py-6">علاقه‌مندی خالی است.</p>`;
  $('histListBox').innerHTML = S.hist.length ? S.hist.map(h => h.titles ? `<div onclick="openTitle('${h.title_id}')" class="flex gap-3 p-2.5 rounded-2xl items-center cursor-pointer ${glassCls()}"><img src="${h.titles.poster_url || ''}" class="w-14 h-20 object-cover rounded-xl" /><div class="flex-1"><div class="font-bold text-xs">${tName(h.titles)}</div><div class="text-[11px] text-gray-400 mt-1">${h.episodes ? 'قسمت ' + h.episodes.episode_number + ' • ' : ''}دقیقه ${Math.floor((h.progress_seconds || 0) / 60)}:${String((h.progress_seconds || 0) % 60).padStart(2, '0')}</div></div></div>` : '').join('') : `<p class="text-xs text-gray-400 text-center py-6">تاریخچه خالی است.</p>`;
}

function renderProfile() {
  const animOn = localStorage.getItem('blad_anim') !== '0';
  $('profileBox').innerHTML = S.user ? `
    <div class="p-4 rounded-3xl space-y-3 ${glassCls()}">
      <div class="flex items-center gap-3">
        <img src="${S.prof?.avatar_url || 'https://ui-avatars.com/api/?background=E50914&color=fff&name=' + encodeURIComponent(S.prof?.full_name || 'B')}" class="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/20" />
        <div class="flex-1"><div class="font-black text-sm">${S.prof?.full_name || 'کاربر BLOODMOVIE'}</div><div class="text-[11px] text-gray-400">${S.user.email}</div></div>
        <button onclick="sb.auth.signOut().then(()=>{S.user=null;S.prof=null;S.favs=[];S.hist=[];renderAll()})" class="text-xs bg-red-600/25 text-red-300 px-3 py-2 rounded-xl font-bold">خروج</button>
      </div>
      <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
        <input id="pNameIn" value="${S.prof?.full_name || ''}" placeholder="نام نمایشی جدید" class="rounded-xl bg-black/50 p-2 text-xs" />
        <label class="cursor-pointer rounded-xl bg-white/10 p-2 text-xs text-center font-bold">تغییر آواتار<input type="file" accept="image/*" hidden onchange="uploadAvatar(this)" /></label>
      </div>
      <button onclick="saveProfile()" style="background:var(--p)" class="w-full py-2 rounded-xl text-xs font-bold">ذخیره مشخصات پروفایل</button>
      <div class="flex justify-between items-center pt-2 border-t border-white/10 text-xs">
        <span>نورهای متحرک پس‌زمینه</span>
        <button onclick="localStorage.setItem('blad_anim',${animOn ? "'0'" : "'1'"});applyTheme();renderProfile()" class="px-3 py-1 rounded-lg ${animOn ? 'bg-emerald-600' : 'bg-white/10'}">${animOn ? 'روشن' : 'خاموش'}</button>
      </div>
    </div>`
    : `<div class="p-4 rounded-3xl space-y-3 ${glassCls()}"><div class="font-bold text-sm">ورود یا ثبت‌نام حساب کاربری</div><input id="uEmail" type="email" placeholder="Email" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><input id="uPass" type="password" placeholder="Password" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><div class="flex gap-2"><button onclick="uAuth(false)" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ورود</button><button onclick="uAuth(true)" class="flex-1 py-2.5 rounded-xl text-xs bg-white/10 font-bold">ثبت‌نام</button></div></div>`;
  $('profileDonateBox').innerHTML = donateCardHtml();
  $('notifsBox').innerHTML = S.notifs.map(n => `<div class="p-3 rounded-2xl ${glassCls()}"><div class="text-xs font-bold text-amber-400">${n.title_fa}</div><div class="text-xs text-gray-300 mt-1">${n.body_fa}</div></div>`).join('');
}

async function saveProfile() {
  if (!S.user) return;
  await sb.from('profiles').update({ full_name: $('pNameIn').value.trim() }).eq('id', S.user.id);
  await loadUserData(); renderProfile(); alert('ذخیره شد!');
}

async function uploadAvatar(inp) {
  const f = inp.files[0]; if (!f || !S.user) return;
  const path = `avatars/${S.user.id}-${Date.now()}.jpg`;
  const { error } = await sb.storage.from('blad-media').upload(path, f);
  if (error) return alert(error.message);
  const url = sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
  await sb.from('profiles').update({ avatar_url: url }).eq('id', S.user.id);
  await loadUserData(); renderProfile();
}

async function uAuth(isUp) { const res = isUp ? await sb.auth.signUp({ email: $('uEmail').value.trim(), password: $('uPass').value }) : await sb.auth.signInWithPassword({ email: $('uEmail').value.trim(), password: $('uPass').value }); if (res.error) return alert(res.error.message); S.user = res.data.user; if (S.user) await loadUserData(); renderAll(); }
function toggleLang() { S.lang = S.lang === 'fa' ? 'en' : 'fa'; localStorage.setItem('blad_lang', S.lang); applyTheme(); populateFilters(); renderAll(); }

async function submitReq() {
  const name = $('reqTitle').value.trim(), msg = $('reqMsg').value.trim(), tp = $('reqType').value;
  if (!name) return alert('نام فیلم یا سریال را بنویسید');
  await sb.from('requests_reports').insert({ req_type: tp, title_name: name, message: msg, user_id: S.user?.id || null, user_email: S.user?.email || 'مهمان' });
  $('reqTitle').value = ''; $('reqMsg').value = ''; alert('پیام شما برای مدیر ثبت شد!'); loadMyReqs();
}

async function loadMyReqs() {
  if (!S.user) { $('myReqsList').innerHTML = '<div class="text-xs text-gray-400">برای پیگیری وضعیت درخواست‌ها وارد حساب شوید.</div>'; return; }
  const { data } = await sb.from('requests_reports').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false });
  $('myReqsList').innerHTML = (data || []).map(r => `<div class="p-3 rounded-2xl ${glassCls()} flex justify-between text-xs"><span>${r.title_name}</span><span class="${r.status === 'done' ? 'text-emerald-400' : 'text-amber-400'}">${r.status === 'done' ? 'انجام شد' : 'در انتظار'}</span></div>`).join('');
}

function reportBroken() {
  $('detailModal').classList.add('hidden');
  switchTab('req');
  $('reqType').value = 'broken_link';
  $('reqTitle').value = tName(S.curTitle);
  $('reqMsg').value = 'لینک پخش یا دانلود این عنوان خراب است.';
}

function renderSimilar(id, gIds) {
  const sims = S.titles.filter(x => x.id !== id).map(x => {
    const xG = S.tg.filter(g => g.title_id === x.id).map(g => g.genre_id);
    return { x, sc: xG.filter(g => gIds.includes(g)).length * 3 + (x.type === S.curTitle.type ? 1 : 0) };
  }).sort((a, b) => b.sc - a.sc).slice(0, 8).map(s => s.x);
  $('dSimilar').innerHTML = sims.length ? `<h3 class="font-extrabold text-sm pt-2">عناوین مشابه</h3><div class="flex gap-3 overflow-x-auto no-scrollbar pb-2">${sims.map(x => cardHtml(x)).join('')}</div>` : '';
}
