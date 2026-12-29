const AVATARS = [
  ['اکشن', 'https://api.dicebear.com/9.x/bottts-neutral/png?seed=JohnWick&backgroundColor=E50914'],
  ['مرموز', 'https://api.dicebear.com/9.x/avataaars/png?seed=Shadow&backgroundColor=14141C'],
  ['فانتزی', 'https://api.dicebear.com/9.x/adventurer/png?seed=Elven&backgroundColor=3b0764'],
  ['مدرن', 'https://api.dicebear.com/9.x/micah/png?seed=Neo&backgroundColor=0f172a']
];
let cropImg = null;

function openAvatarModal() {
  $('avCatList').innerHTML = AVATARS.map(([cat, u]) => `<div onclick="selectPresetAvatar('${u}')" class="cursor-pointer text-center space-y-1"><img src="${u}" class="w-16 h-16 mx-auto rounded-2xl ring-1 ring-white/20" /><div class="text-[10px]">${cat}</div></div>`).join('');
  $('avCropWrap').classList.add('hidden'); $('avatarModal').classList.remove('hidden');
}

async function selectPresetAvatar(url) {
  if (!S.user) return openAuthModal('login');
  await sb.from('profiles').update({ avatar_url: url }).eq('id', S.user.id);
  await loadUserData(); renderProfile(); $('avatarModal').classList.add('hidden');
}

function loadCropImg(inp) {
  const f = inp.files?.[0]; if (!f) return;
  const img = new Image(); img.onload = () => { cropImg = img; $('avCropWrap').classList.remove('hidden'); drawCrop(); };
  img.src = URL.createObjectURL(f);
}
function drawCrop() {
  if (!cropImg) return;
  const cv = $('avCanvas'), ctx = cv.getContext('2d'), z = Number($('avZoom').value), x = Number($('avX').value), y = Number($('avY').value);
  ctx.clearRect(0, 0, 200, 200);
  const sc = Math.max(200 / cropImg.width, 200 / cropImg.height) * z, w = cropImg.width * sc, h = cropImg.height * sc;
  ctx.drawImage(cropImg, (200 - w) / 2 + x, (200 - h) / 2 + y, w, h);
}
async function saveCroppedAvatar() {
  if (!S.user) return openAuthModal('login');
  $('avCanvas').toBlob(async b => {
    const path = `avatars/${S.user.id}-${Date.now()}.jpg`;
    await sb.storage.from('blad-media').upload(path, b, { contentType: 'image/jpeg' });
    const url = sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
    await sb.from('profiles').update({ avatar_url: url }).eq('id', S.user.id);
    await loadUserData(); renderProfile(); $('avatarModal').classList.add('hidden');
  }, 'image/jpeg', 0.85);
}

function renderProfile() {
  const p = S.prof || {}, fr = p.avatar_frame || 'ring-red-500';
  $('profileBox').innerHTML = S.user ? `
    <div class="rounded-3xl bg-gradient-to-b from-red-950/40 to-[#14141C] ring-1 ring-white/15 p-5 space-y-3">
      <div class="flex items-center gap-4">
        <img onclick="openAvatarModal()" src="${p.avatar_url || AVATARS[0][1]}" class="w-18 h-18 w-20 h-20 rounded-full object-cover ring-4 ${fr} cursor-pointer shadow-xl" />
        <div class="flex-1 min-w-0"><div class="font-black text-base truncate">${p.full_name || 'کاربر BLOOD MOVIE'}</div><div class="text-[11px] text-gray-400 truncate">@${p.username || 'user'} • ${S.user.email}</div><div class="text-[10px] text-emerald-400 mt-0.5">عضویت: ${toEn(new Date(S.user.created_at).toLocaleDateString('en-GB'))} • فعال</div></div>
      </div>
      <div class="grid grid-cols-2 gap-2 text-xs">
        <input id="pfName" value="${p.full_name || ''}" placeholder="نام نمایشی" class="bg-black/50 p-2 rounded-xl" /><input id="pfUser" value="${p.username || ''}" placeholder="نام کاربری" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
        <input id="pfPhone" value="${p.phone || ''}" placeholder="شماره تلفن" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><button onclick="openAvatarModal()" class="bg-white/10 rounded-xl font-bold">آواتار و برش</button>
      </div>
      <div class="flex gap-1.5 text-[10px]">${[['ring-red-500', 'نئون قرمز'], ['ring-amber-400', 'طلایی'], ['ring-sky-400', 'نئون آبی']].map(([cls, lbl]) => `<button onclick="sb.from('profiles').update({avatar_frame:'${cls}'}).eq('id',S.user.id).then(loadUserData).then(renderProfile)" class="flex-1 py-1.5 rounded-lg ${fr === cls ? 'bg-red-600' : 'bg-white/10'}">${lbl}</button>`).join('')}</div>
      <div class="flex gap-2"><button onclick="saveUserProfile()" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ذخیره حساب</button><button onclick="sb.auth.signOut().then(()=>{S.user=null;S.prof=null;renderAll()})" class="px-4 py-2.5 rounded-xl bg-red-600/20 text-red-300 text-xs font-bold">خروج</button></div>
    </div>` : `<div class="rounded-3xl bg-[#14141C] ring-1 ring-white/15 p-5 text-center space-y-3"><div class="font-bold text-sm">وارد حساب خود شوید</div><button onclick="openAuthModal('login')" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-bold">ورود / ثبت‌نام</button></div>`;

  $('profSettingsBox').innerHTML = S.user ? `
    <div class="rounded-3xl bg-[#14141C] ring-1 ring-white/15 p-4 space-y-2.5 text-xs">
      <div class="font-bold text-amber-300">تنظیمات شخصی برنامه</div>
      <div class="flex justify-between items-center"><span>تم تیره / روشن</span><button onclick="updProf({theme_pref:'${p.theme_pref === 'light' ? 'dark' : 'light'}'})" class="px-3 py-1 rounded-lg bg-white/10">${p.theme_pref === 'light' ? 'روشن' : 'تیره'}</button></div>
      <div class="flex justify-between items-center"><span>رنگ اصلی</span><input type="color" value="${p.accent_pref || '#E50914'}" onchange="updProf({accent_pref:this.value})" class="h-7 w-12 bg-transparent" /></div>
      <div class="flex justify-between items-center"><span>اندازه نوشته‌ها</span><input type="range" min="0.85" max="1.25" step="0.05" value="${p.font_scale || 1}" onchange="updProf({font_scale:Number(this.value)})" class="w-28 accent-red-600" /></div>
      <label class="flex justify-between items-center"><span>اعلان فیلم و قسمت جدید</span><input type="checkbox" ${p.notif_new_title !== false ? 'checked' : ''} onchange="updProf({notif_new_title:this.checked})" /></label>
    </div>` : '';
  $('notifsBox').innerHTML = S.notifs.map(n => `<div class="p-3 rounded-2xl bg-[#14141C] text-xs"><b class="text-amber-400">${n.title_fa}</b><div class="text-gray-300 mt-1">${n.body_fa}</div></div>`).join('');
}

async function updProf(patch) { await sb.from('profiles').update(patch).eq('id', S.user.id); await loadUserData(); applyTheme(); renderProfile(); }
async function saveUserProfile() { await updProf({ full_name: $('pfName').value.trim(), username: $('pfUser').value.trim(), phone: $('pfPhone').value.trim() }); alert('ذخیره شد!'); }
