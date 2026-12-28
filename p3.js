function fillSettingsForm(d) {
  $('setAppName').value = d.app_name || ''; $('setLang').value = d.default_language || 'fa';
  $('setTagFa').value = d.tagline_fa || ''; $('setTagEn').value = d.tagline_en || '';
  $('setSplashSub').value = d.splash_subtitle_fa || ''; $('setLogo').value = d.logo_url || '';
  $('setPrimary').value = d.primary_color || '#E50914'; $('setBg').value = d.background_color || '#07070B';
  $('setGlass').checked = d.glass_mode !== false; $('setAds').checked = !!d.ads_enabled; $('setMaint').checked = !!d.maintenance_mode;
  $('setReqAuth').checked = d.require_auth !== false; $('setReqTg').checked = d.require_telegram !== false; $('setTgUrl').value = d.telegram_url || '';
  $('setDonateOn').checked = d.donate_enabled !== false; $('setDonateTitle').value = d.donate_title_fa || ''; $('setDonateUrl').value = d.donate_url || '';
  $('setWelcome').value = d.welcome_msg_fa || ''; $('setBlockedDomains').value = d.blocked_domains || '';
  $('setOmdb').value = d.omdb_key || ''; $('setProxy').value = d.api_proxy_url || '';
  $('setAbout').value = d.about_fa || ''; $('setRules').value = d.rules_fa || ''; $('setGuide').value = d.guide_fa || '';
  $('setCmtAppr').checked = !!d.require_comment_approval;
}

function renderSections() {
  $('sectionsList').innerHTML = state.sections.map((x, i) => `<div class="flex justify-between items-center rounded-xl bg-black/40 p-2 text-xs gap-2"><span class="truncate">${toEn(i + 1)}. ${x.title_fa}</span><div class="flex gap-1 shrink-0"><button type="button" onclick="moveSec(${i},-1)" class="bg-white/10 px-2 py-1 rounded">▲</button><button type="button" onclick="moveSec(${i},1)" class="bg-white/10 px-2 py-1 rounded">▼</button><button type="button" onclick="delRow('home_sections',${x.id})" class="text-red-400 px-1">حذف</button></div></div>`).join('');
}
async function moveSec(idx, dir) { const a = state.sections[idx], b = state.sections[idx + dir]; if (!a || !b) return; await Promise.all([sb.from('home_sections').update({ sort_order: b.sort_order }).eq('id', a.id), sb.from('home_sections').update({ sort_order: a.sort_order }).eq('id', b.id)]); loadAdminExtras(); }

function renderPolls(polls) {
  const opts = state.titles.map(t => `<option value="${t.id}">${t.title_fa}</option>`).join(''); $('pollA').innerHTML = opts; $('pollB').innerHTML = opts;
  $('pollsList').innerHTML = polls.map(p => {
    const winId = p.votes_a >= p.votes_b ? p.title_a_id : p.title_b_id;
    return `<div class="flex justify-between items-center bg-black/40 p-2 rounded-xl text-xs gap-2"><span>${p.question_fa} (${toEn(p.votes_a)}-${toEn(p.votes_b)})</span><div class="flex gap-1"><button type="button" onclick="publishWinner('${winId}')" class="bg-emerald-600/40 px-2 py-1 rounded">برنده در اسلایدر</button><button type="button" onclick="delRow('polls',${p.id})" class="text-red-400">حذف</button></div></div>`;
  }).join('');
}
async function publishWinner(tid) { await sb.from('titles').update({ is_featured: true }).eq('id', tid); alert('برنده در اسلایدر منتشر شد!'); }
async function savePoll() { const a = $('pollA').value, b = $('pollB').value; if (!a || !b || a === b) return alert('دو فیلم متفاوت انتخاب کنید'); await sb.from('polls').update({ is_active: false }).neq('id', 0); await sb.from('polls').insert({ question_fa: $('pollQ').value, title_a_id: a, title_b_id: b, is_active: true }); loadAdminExtras(); }

function renderEngageExtras(pops, cmps, reqs) {
  $('popupsList').innerHTML = pops.map(p => `<div class="flex justify-between bg-black/40 p-2 rounded-lg text-xs"><span>${p.title_fa}</span><button type="button" onclick="delRow('popups',${p.id})" class="text-red-400">حذف</button></div>`).join('');
  $('campaignsList').innerHTML = cmps.map(c => `<div class="bg-black/40 p-2 rounded-xl text-xs space-y-1"><div class="flex justify-between"><b>${c.name}</b><span>کلیک: ${toEn(c.clicks_count)} | ثبت‌نام: ${toEn(c.signups_count)}</span></div><div class="text-[10px] text-sky-400" dir="ltr">https://amirmzshi-cell.github.io/BloodMovie/pro/index.html?ref=${c.code}</div></div>`).join('');
  $('reqsList').innerHTML = reqs.map(r => `<div class="bg-black/40 p-2.5 rounded-xl text-xs space-y-1"><div class="flex justify-between"><b>${r.title_name}</b><span class="${r.status === 'done' ? 'text-emerald-400' : 'text-amber-400'}">${r.status}</span></div><div class="text-gray-300">${r.message || ''}</div><div class="flex gap-2">${r.status !== 'done' ? `<button type="button" onclick="markReq('${r.id}')" class="bg-emerald-600 px-2 py-0.5 rounded">انجام شد</button>` : ''}<button type="button" onclick="delReq('${r.id}')" class="text-red-400">حذف</button></div></div>`).join('');
}

function renderMoreLists(ads, sps) {
  $('genresList').innerHTML = state.genres.map(x => `<span class="bg-white/10 px-2.5 py-1 rounded-full text-xs flex items-center gap-1.5">${x.name_fa}<button type="button" onclick="delRow('genres',${x.id})" class="text-red-400">×</button></span>`).join('');
  $('catsList').innerHTML = state.categories.map(x => `<span class="bg-white/10 px-2.5 py-1 rounded-full text-xs flex items-center gap-1.5">${x.name_fa}<button type="button" onclick="delRow('categories',${x.id})" class="text-red-400">×</button></span>`).join('');
  $('sponsorsList').innerHTML = sps.map(x => `<div class="flex justify-between bg-black/40 p-2 rounded-lg text-xs"><span>${x.name}</span><button type="button" onclick="delRow('sponsors',${x.id})" class="text-red-400">حذف</button></div>`).join('');
  $('adsList').innerHTML = ads.map(x => `<div class="flex justify-between bg-black/40 p-2 rounded-lg text-xs"><span>${x.title}</span><button type="button" onclick="delRow('ads',${x.id})" class="text-red-400">حذف</button></div>`).join('');
  const addStaffBox = `<div class="bg-indigo-950/40 border border-indigo-500/30 p-3 rounded-xl space-y-2 mb-3"><div class="text-xs font-bold text-indigo-300">+ افزودن کارمند یا مدیر با جیمیل</div><div class="grid grid-cols-2 gap-1.5"><input id="stEmail" placeholder="جیمیل کارمند" class="rounded bg-black/60 p-2 text-xs" dir="ltr" /><input id="stPass" placeholder="رمز عبور (حداقل 6)" class="rounded bg-black/60 p-2 text-xs" dir="ltr" /><input id="stName" placeholder="نام کارمند" class="rounded bg-black/60 p-2 text-xs" /><select id="stRole" class="rounded bg-black/60 p-2 text-xs"><option value="uploader">آپلودر (فقط فیلم و سریال)</option><option value="admin">مدیر کل</option></select></div><button type="button" onclick="addStaffByGmail()" class="w-full rounded-lg bg-indigo-600 py-2 text-xs font-bold">ثبت و اعطای دسترسی</button></div>`;
  $('usersList').innerHTML = addStaffBox + state.users.map(u => `<div class="bg-black/40 p-2.5 rounded-xl text-xs space-y-1.5"><div class="flex justify-between"><b>${u.full_name || 'کاربر'} ${u.badge_label ? '[' + u.badge_label + ']' : ''}</b><span class="text-amber-300">${u.role}</span></div><div class="flex flex-wrap gap-1"><button type="button" onclick="setRole('${u.id}','user')" class="bg-white/10 px-2 py-0.5 rounded">کاربر</button><button type="button" onclick="setRole('${u.id}','uploader')" class="bg-indigo-600/40 px-2 py-0.5 rounded">آپلودر</button><button type="button" onclick="setRole('${u.id}','admin')" class="bg-emerald-600/40 px-2 py-0.5 rounded">ادمین</button><button type="button" onclick="giveBadge('${u.id}')" class="bg-amber-500/30 px-2 py-0.5 rounded">نشان</button><button type="button" onclick="msgUser('${u.id}')" class="bg-sky-600/30 px-2 py-0.5 rounded">پیام</button>${u.device_id ? `<button type="button" onclick="banDevice('${u.device_id}')" class="bg-red-600/40 px-2 py-0.5 rounded">بن دستگاه</button>` : ''}</div></div>`).join('');
}

async function addStaffByGmail() {
  const email = $('stEmail').value.trim(), password = $('stPass').value, name = $('stName').value.trim(), role = $('stRole').value;
  if (!email) return alert('جیمیل را وارد کنید');
  if (password.length >= 6) {
    const tmp = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x', { auth: { persistSession: false, autoRefreshToken: false } });
    await tmp.auth.signUp({ email, password, options: { data: { full_name: name || 'کارمند' } } });
    await new Promise(r => setTimeout(r, 600));
  }
  const { data, error } = await sb.rpc('promote_user_by_email', { p_email: email, p_name: name, p_role: role });
  if (error) return alert('خطا: ' + error.message);
  if (data === 'NOT_FOUND') return alert('برای کاربر جدید رمز عبور (حداقل 6 حرف) هم وارد کنید.');
  alert('دسترسی ' + role + ' با موفقیت ثبت شد!'); loadAdminExtras();
}

async function savePopup() { await sb.from('popups').update({ is_active: false }).neq('id', 0); await sb.from('popups').insert({ title_fa: $('popTitle').value, body_fa: $('popBody').value, media_type: $('popType').value, media_url: $('popMedia').value.trim(), link_url: $('popLink').value.trim(), is_active: true }); alert('پاپ‌آپ فعال شد!'); loadAdminExtras(); }
async function addCampaign() { await sb.from('campaigns').insert({ name: $('cmpName').value, code: $('cmpCode').value.trim() }); $('cmpName').value = ''; $('cmpCode').value = ''; loadAdminExtras(); }
async function addSponsor() { await sb.from('sponsors').insert({ name: $('spName').value, logo_url: $('spLogo').value, link_url: $('spLink').value }); loadAdminExtras(); }
async function giveBadge(uid) { const b = prompt('نشان را بنویسید (مثلاً حامی یا منتقد برتر):'); if (b === null) return; await sb.from('profiles').update({ badge_label: b.trim() }).eq('id', uid); loadAdminExtras(); }
async function msgUser(uid) { const m = prompt('متن پیام خصوصی برای این کاربر:'); if (!m) return; await sb.from('user_messages').insert({ user_id: uid, title_fa: 'پیام از مدیریت BLOODMOVIE', body_fa: m }); alert('ارسال شد!'); }
async function banDevice(did) { await sb.from('banned_devices').insert({ device_id: did, reason: 'مسدودی توسط مدیر' }); alert('دستگاه مسدود شد!'); }

async function saveTheme() {
  await sb.from('app_settings').update({
    app_name: $('setAppName').value, default_language: $('setLang').value, tagline_fa: $('setTagFa').value, tagline_en: $('setTagEn').value,
    splash_subtitle_fa: $('setSplashSub').value, logo_url: $('setLogo').value, primary_color: $('setPrimary').value, background_color: $('setBg').value,
    glass_mode: $('setGlass').checked, ads_enabled: $('setAds').checked, maintenance_mode: $('setMaint').checked,
    require_auth: $('setReqAuth').checked, require_telegram: $('setReqTg').checked, telegram_url: $('setTgUrl').value.trim(),
    donate_enabled: $('setDonateOn').checked, donate_title_fa: $('setDonateTitle').value, donate_url: $('setDonateUrl').value.trim(),
    welcome_msg_fa: $('setWelcome').value, blocked_domains: $('setBlockedDomains').value.trim(), omdb_key: $('setOmdb').value.trim(),
    api_proxy_url: $('setProxy').value.trim(), about_fa: $('setAbout').value, rules_fa: $('setRules').value, guide_fa: $('setGuide').value
  }).eq('id', 1); alert('ذخیره شد!');
}
async function addSection() { await sb.from('home_sections').insert({ title_fa: $('secTitleFa').value, title_en: $('secTitleEn').value, section_type: $('secType').value, sort_order: state.sections.length + 1 }); loadAdminExtras(); }
async function addGenre() { const fa = $('gFa').value, en = $('gEn').value; if (!fa || !en) return; await sb.from('genres').insert({ name_fa: fa, name_en: en, slug: en.toLowerCase().replace(/\s+/g, '-') }); loadAdminExtras(); }
async function addCat() { const fa = $('catFa').value, en = $('catEn').value; if (!fa || !en) return; await sb.from('categories').insert({ name_fa: fa, name_en: en, slug: en.toLowerCase().replace(/\s+/g, '-'), sort_order: state.categories.length + 1 }); loadAdminExtras(); }
async function sendNotif() { await sb.from('notifications').insert({ title_fa: $('nTitle').value, body_fa: $('nBody').value }); alert('ارسال شد!'); }
async function addAd() { await sb.from('ads').insert({ title: $('adTitle').value, placement: 'home_banner', media_url: $('adMedia').value, target_url: $('adTarget').value }); loadAdminExtras(); }
async function delRow(tbl, id) { await sb.from(tbl).delete().eq('id', id); loadAdminExtras(); }
async function markReq(id) { await sb.from('requests_reports').update({ status: 'done' }).eq('id', id); loadAdminExtras(); }
async function delReq(id) { await sb.from('requests_reports').delete().eq('id', id); loadAdminExtras(); }
async function setRole(id, role) { await sb.from('profiles').update({ role }).eq('id', id); loadAdminExtras(); }
