let cropImg = null;

function openAvatarModal() {
  $('avCatList').innerHTML = AVATARS.map(([name, u]) => `<div onclick="selectPresetAvatar('${u}')" class="cursor-pointer text-center space-y-1"><img src="${u}" class="w-16 h-16 mx-auto rounded-2xl ring-1 ring-white/25" /><div class="text-[10px] font-bold truncate">${name}</div></div>`).join('');
  $('avCropWrap').classList.add('hidden'); $('avatarModal').classList.remove('hidden');
}
async function selectPresetAvatar(url) { if (!S.user) return openAuthModal('login'); await sb.from('profiles').update({ avatar_url: url }).eq('id', S.user.id); await loadUserData(); renderProfile(); $('avatarModal').classList.add('hidden'); }
function loadCropImg(inp) { const f = inp.files?.[0]; if (!f) return; const img = new Image(); img.onload = () => { cropImg = img; $('avCropWrap').classList.remove('hidden'); drawCrop(); }; img.src = URL.createObjectURL(f); }
function drawCrop() { if (!cropImg) return; const cv = $('avCanvas'), ctx = cv.getContext('2d'), z = Number($('avZoom').value), x = Number($('avX').value), y = Number($('avY').value); ctx.clearRect(0, 0, 200, 200); const sc = Math.max(200 / cropImg.width, 200 / cropImg.height) * z, w = cropImg.width * sc, h = cropImg.height * sc; ctx.drawImage(cropImg, (200 - w) / 2 + x, (200 - h) / 2 + y, w, h); }
async function saveCroppedAvatar() {
  if (!S.user) return openAuthModal('login');
  $('avCanvas').toBlob(async b => {
    const path = `avatars/${S.user.id}-${Date.now()}.jpg`; await sb.storage.from('blad-media').upload(path, b, { contentType: 'image/jpeg' });
    await sb.from('profiles').update({ avatar_url: sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl }).eq('id', S.user.id);
    await loadUserData(); renderProfile(); $('avatarModal').classList.add('hidden');
  }, 'image/jpeg', 0.85);
}

function fmtBytes(mb) { return mb >= 1024 ? toEn((mb / 1024).toFixed(2)) + ' GB' : toEn(mb.toFixed(1)) + ' MB'; }

async function renderProfile() {
  $('ad-profile-top').innerHTML = renderAdsAt('profile', 'top');
  const p = S.prof || {}, fr = p.avatar_frame || 'ring-red-500';
  $('profileBox').innerHTML = S.user ? `
    <div class="rounded-3xl bg-gradient-to-b from-red-950/40 to-[#14141C] ring-1 ring-white/15 p-5 space-y-3">
      <div class="flex items-center gap-4"><img onclick="openAvatarModal()" src="${mediaUrl(p.avatar_url || AVATARS[0][1])}" class="w-20 h-20 rounded-full object-cover ring-4 ${fr} cursor-pointer shadow-xl" /><div class="flex-1 min-w-0"><div class="font-black text-base truncate">${p.full_name || 'کاربر BLOOD MOVIE'}</div><div class="text-[11px] text-gray-400 truncate">@${p.username || 'user'} • ${S.user.email}</div><div class="text-[10px] text-emerald-400 mt-0.5">عضویت: ${toEn(new Date(S.user.created_at).toLocaleDateString('en-GB'))}</div></div></div>
      <div class="grid grid-cols-2 gap-2 text-xs"><input id="pfName" value="${p.full_name || ''}" placeholder="نام نمایشی" class="bg-black/50 p-2 rounded-xl" /><input id="pfUser" value="${p.username || ''}" placeholder="نام کاربری" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="pfPhone" value="${p.phone || ''}" placeholder="تلفن" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><button onclick="openAvatarModal()" class="bg-white/10 rounded-xl font-bold">8 آواتار و برش</button></div>
      <div class="flex gap-1.5 text-[10px]">${[['ring-red-500', 'نئون قرمز'], ['ring-amber-400', 'طلایی'], ['ring-sky-400', 'آبی']].map(([cls, lbl]) => `<button onclick="updProf({avatar_frame:'${cls}'})" class="flex-1 py-1.5 rounded-lg ${fr === cls ? 'bg-red-600' : 'bg-white/10'}">${lbl}</button>`).join('')}</div>
      <div class="flex gap-2"><button onclick="saveUserProfile()" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ذخیره حساب</button><button onclick="sb.auth.signOut().then(()=>{S.user=null;S.prof=null;renderAll()})" class="px-4 py-2.5 rounded-xl bg-red-600/20 text-red-300 text-xs font-bold">خروج</button></div>
    </div>` : `<div class="rounded-3xl bg-[#14141C] ring-1 ring-white/15 p-5 text-center space-y-3"><div class="font-bold text-sm">وارد حساب خود شوید</div><button onclick="openAuthModal('login')" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-bold">ورود / ثبت‌نام</button></div>`;

  const totSec = S.hist.reduce((a, h) => a + (h.progress_seconds || 0), 0), hrs = Math.floor(totSec / 3600), mins = Math.floor((totSec % 3600) / 60);
  const gCnt = {}; [...S.hist.map(h => h.title_id), ...S.favs.map(f => f.title_id)].forEach(tid => S.tg.filter(g => g.title_id === tid).forEach(g => gCnt[g.genre_id] = (gCnt[g.genre_id] || 0) + 1));
  const topG = S.genres.find(g => g.id === Number(Object.entries(gCnt).sort((a, b) => b[1] - a[1])[0]?.[0] || 0))?.name_fa || 'تعیین‌نشده';
  let realBadgesHtml = '<div class="text-[11px] text-gray-400">برای دریافت نشان‌ها وارد حساب کاربری شوید.</div>';
  if (S.user) {
    const { data: bgs } = await sb.rpc('sync_user_badges', { p_uid: S.user.id });
    if (bgs?.length) realBadgesHtml = `<div class="grid grid-cols-2 gap-2">${bgs.map(b => `<div class="p-2.5 rounded-xl border ${b.earned ? 'bg-amber-500/15 border-amber-400/50' : 'bg-black/40 border-white/10 opacity-65'} space-y-1"><div class="flex justify-between items-center text-xs font-black"><span style="color:${b.color_hex}">${b.name_fa}</span><span>${b.earned ? '✓' : `${toEn(b.current_val)}/${toEn(b.threshold_val)}`}</span></div><div class="text-[10px] text-gray-300">${b.description_fa}</div></div>`).join('')}</div>`;
  }
  $('badgesBox').innerHTML = `<div class="p-4 rounded-3xl bg-[#14141C] ring-1 ring-white/10 space-y-2.5"><div class="text-xs font-bold text-amber-300">نشان‌ها و افتخارات واقعی</div><div class="grid grid-cols-2 gap-2 text-xs"><div class="bg-black/40 p-2.5 rounded-xl">تماشا: <b>${toEn(hrs)}h ${toEn(mins)}m</b></div><div class="bg-black/40 p-2.5 rounded-xl">ژانر اول: <b>${topG}</b></div></div>${realBadgesHtml}</div>`;

  const du = JSON.parse(localStorage.getItem('blad_data_usage') || '{"wifi":0,"cell":0}');
  $('dataUsageBox').innerHTML = `<div class="p-3.5 rounded-3xl bg-[#14141C] ring-1 ring-white/10 grid grid-cols-2 gap-2 text-xs text-center"><div class="bg-black/40 p-2.5 rounded-xl"><div class="text-gray-400">مصرف Wi-Fi</div><div class="font-black text-sky-400 mt-1">${fmtBytes(du.wifi || 0)}</div></div><div class="bg-black/40 p-2.5 rounded-xl"><div class="text-gray-400">مصرف سیم‌کارت</div><div class="font-black text-amber-400 mt-1">${fmtBytes(du.cell || 0)}</div></div></div>`;

  $('leaderboardBox').innerHTML = `<div class="p-4 rounded-3xl bg-[#14141C] ring-1 ring-white/10 space-y-2"><div class="text-xs font-bold text-emerald-300">10 منتقد برتر اپلیکیشن</div>${S.leaders.slice(0, 10).map((l, i) => `<div class="flex justify-between text-xs bg-black/40 p-2 rounded-xl"><span>${toEn(i + 1)}. ${l.full_name || 'کاربر'}</span><span class="text-amber-400">${toEn(l.likes_received || 0)} پسند</span></div>`).join('') || '<div class="text-xs text-gray-400">هنوز امتیازی ثبت نشده است.</div>'}</div>`;

  $('profileDonateBox').innerHTML = donateCardHtml();
  $('sponsorsBox').innerHTML = S.sponsors.length ? `<div class="p-3 rounded-2xl bg-[#14141C] flex gap-2 justify-center flex-wrap">${S.sponsors.map(sp => `<a href="${sp.link_url || '#'}" target="_blank" class="bg-white/10 px-3 py-1.5 rounded-xl text-xs">${sp.name}</a>`).join('')}</div>` : '';
}

async function updProf(patch) { await sb.from('profiles').update(patch).eq('id', S.user.id); await loadUserData(); applyTheme(); renderProfile(); }
async function saveUserProfile() { await updProf({ full_name: $('pfName').value.trim(), username: $('pfUser').value.trim(), phone: $('pfPhone').value.trim() }); alert('ذخیره شد!'); }
function openInfoPage(k) { $('infoTitle').innerText = k === 'about' ? 'درباره ما' : k === 'rules' ? 'قوانین' : 'راهنما'; $('infoBody').innerText = S.set[k + '_fa'] || 'محتوایی ثبت نشده است.'; $('infoModal').classList.remove('hidden'); }
function openReqModal(tp = 'request', title = '') { $('reqType').value = tp; $('reqTitle').value = title; $('reqMsg').value = tp === 'broken_link' ? 'لینک پخش خراب است.' : ''; $('reqModal').classList.remove('hidden'); loadMyReqs(); }
async function submitReq() { const n = $('reqTitle').value.trim(); if (!n) return alert('نام فیلم را بنویسید'); await sb.from('requests_reports').insert({ req_type: $('reqType').value, title_name: n, message: $('reqMsg').value.trim(), user_id: S.user?.id || null, user_email: S.user?.email || 'مهمان' }); alert('ارسال شد!'); $('reqModal').classList.add('hidden'); }
async function loadMyReqs() { if (!S.user) return; const { data } = await sb.from('requests_reports').select('*').eq('user_id', S.user.id).order('created_at', { ascending: false }).limit(5); $('myReqsList').innerHTML = (data || []).map(r => `<div class="flex justify-between text-[11px] bg-black/40 p-2 rounded"><span>${r.title_name}</span><span>${r.status}</span></div>`).join(''); }
