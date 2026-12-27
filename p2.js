function fillSettingsForm(d) {
  $('setAppName').value = d.app_name || ''; $('setLang').value = d.default_language || 'fa';
  $('setTagFa').value = d.tagline_fa || ''; $('setTagEn').value = d.tagline_en || '';
  $('setSplashSub').value = d.splash_subtitle_fa || ''; $('setLogo').value = d.logo_url || '';
  $('setPrimary').value = d.primary_color || '#E50914'; $('setBg').value = d.background_color || '#07070B';
  $('setAds').checked = !!d.ads_enabled; $('setMaint').checked = !!d.maintenance_mode;
  $('setGlass').checked = d.glass_mode !== false; $('setReqAuth').checked = d.require_auth !== false;
  $('setReqTg').checked = d.require_telegram !== false; $('setTgUrl').value = d.telegram_url || '';
  $('setTgTitle').value = d.telegram_title_fa || ''; $('setDonateOn').checked = d.donate_enabled !== false;
  $('setDonateTitle').value = d.donate_title_fa || ''; $('setDonateText').value = d.donate_text_fa || '';
  $('setDonateBtn').value = d.donate_button_fa || ''; $('setDonateUrl').value = d.donate_url || '';
}

function renderSections() {
  $('sectionsList').innerHTML = state.sections.map((x, i) => `
    <div class="flex justify-between items-center rounded-xl bg-black/40 p-2.5 text-xs gap-2">
      <span class="truncate">${i + 1}. ${x.title_fa} (${x.section_type})</span>
      <div class="flex gap-1 shrink-0">
        <button type="button" onclick="moveSec(${i},-1)" class="bg-white/10 px-2 py-1 rounded">▲</button>
        <button type="button" onclick="moveSec(${i},1)" class="bg-white/10 px-2 py-1 rounded">▼</button>
        <button type="button" onclick="delRow('home_sections',${x.id})" class="text-red-400 px-1.5">حذف</button>
      </div>
    </div>`).join('');
}

async function moveSec(idx, dir) {
  const a = state.sections[idx], b = state.sections[idx + dir]; if (!a || !b) return;
  await Promise.all([
    sb.from('home_sections').update({ sort_order: b.sort_order }).eq('id', a.id),
    sb.from('home_sections').update({ sort_order: a.sort_order }).eq('id', b.id)
  ]);
  loadAll();
}

function renderMoreLists(ads, cmts, users, reqs) {
  $('reqsList').innerHTML = reqs.map(r => `
    <div class="bg-black/40 p-3 rounded-xl text-xs space-y-1.5 border border-white/5">
      <div class="flex justify-between items-center"><span class="px-2 py-0.5 rounded ${r.req_type === 'broken_link' ? 'bg-rose-600/30 text-rose-300' : 'bg-indigo-600/30 text-indigo-300'}">${r.req_type === 'broken_link' ? 'خرابی لینک' : 'درخواست فیلم'}</span><span class="${r.status === 'done' ? 'text-emerald-400' : 'text-amber-400'}">${r.status === 'done' ? 'انجام شد' : 'در انتظار'}</span></div>
      <div class="font-bold">${r.title_name}</div>
      <div class="text-gray-300">${r.message || ''}</div>
      <div class="flex justify-between items-center pt-1 text-gray-400"><span>${r.user_email || 'مهمان'}</span><div class="flex gap-2">${r.status !== 'done' ? `<button type="button" onclick="markReq('${r.id}')" class="bg-emerald-600 text-white px-2.5 py-1 rounded">انجام شد</button>` : ''}<button type="button" onclick="delReq('${r.id}')" class="text-red-400">حذف</button></div></div>
    </div>`).join('') || '<div class="text-xs text-gray-400">درخواستی ثبت نشده است.</div>';

  $('genresList').innerHTML = state.genres.map(x => `<span class="bg-white/10 px-3 py-1 rounded-full text-xs flex items-center gap-2">${x.name_fa}<button type="button" onclick="delRow('genres',${x.id})" class="text-red-400">×</button></span>`).join('');
  $('catsList').innerHTML = state.categories.map(x => `<span class="bg-white/10 px-3 py-1 rounded-full text-xs flex items-center gap-2">${x.name_fa}<button type="button" onclick="delRow('categories',${x.id})" class="text-red-400">×</button></span>`).join('');
  $('adsList').innerHTML = ads.map(x => `<div class="flex justify-between items-center bg-black/40 p-2 rounded-lg text-xs"><span>${x.title}</span><button type="button" onclick="delRow('ads',${x.id})" class="text-red-400">حذف</button></div>`).join('');
  $('commentsAdminList').innerHTML = cmts.map(cm => `<div class="flex justify-between items-start bg-black/40 p-2.5 rounded-xl text-xs gap-2"><div><b>${cm.author_name}</b> <span class="text-gray-400">(${cm.titles?.title_fa || ''})</span><div class="text-gray-200 mt-1">${cm.body}</div></div><button type="button" onclick="delComment('${cm.id}')" class="text-red-400 shrink-0">حذف</button></div>`).join('') || '<div class="text-xs text-gray-400">نظری نیست.</div>';
  $('usersList').innerHTML = users.map(u => `<div class="flex justify-between items-center bg-black/40 p-2.5 rounded-xl text-xs"><div><b>${u.full_name || 'کاربر'}</b> (${u.role})</div><div class="flex gap-1"><button type="button" onclick="toggleRole('${u.id}','${u.role}')" class="bg-white/10 px-2 py-1 rounded">نقش</button><button type="button" onclick="toggleBan('${u.id}',${u.is_banned})" class="bg-red-600/30 px-2 py-1 rounded">${u.is_banned ? 'آزاد' : 'مسدود'}</button></div></div>`).join('');
}

async function saveTheme() {
  await sb.from('app_settings').update({
    app_name: $('setAppName').value, default_language: $('setLang').value, tagline_fa: $('setTagFa').value, tagline_en: $('setTagEn').value,
    splash_subtitle_fa: $('setSplashSub').value, logo_url: $('setLogo').value, primary_color: $('setPrimary').value,
    background_color: $('setBg').value, ads_enabled: $('setAds').checked, maintenance_mode: $('setMaint').checked,
    glass_mode: $('setGlass').checked, require_auth: $('setReqAuth').checked, require_telegram: $('setReqTg').checked,
    telegram_url: $('setTgUrl').value.trim(), telegram_title_fa: $('setTgTitle').value, donate_enabled: $('setDonateOn').checked,
    donate_title_fa: $('setDonateTitle').value, donate_text_fa: $('setDonateText').value, donate_button_fa: $('setDonateBtn').value,
    donate_url: $('setDonateUrl').value.trim(), updated_at: new Date().toISOString()
  }).eq('id', 1);
  alert('همه تنظیمات ذخیره شد!');
}
async function addSection() { await sb.from('home_sections').insert({ title_fa: $('secTitleFa').value, title_en: $('secTitleEn').value, section_type: $('secType').value, sort_order: state.sections.length + 1 }); loadAll(); }
async function addGenre() { const fa = $('gFa').value, en = $('gEn').value; if (!fa || !en) return; await sb.from('genres').insert({ name_fa: fa, name_en: en, slug: en.toLowerCase().replace(/\s+/g, '-') }); $('gFa').value = ''; $('gEn').value = ''; loadAll(); }
async function addCat() { const fa = $('catFa').value, en = $('catEn').value; if (!fa || !en) return; await sb.from('categories').insert({ name_fa: fa, name_en: en, slug: en.toLowerCase().replace(/\s+/g, '-'), sort_order: state.categories.length + 1 }); $('catFa').value = ''; $('catEn').value = ''; loadAll(); }
async function sendNotif() { await sb.from('notifications').insert({ title_fa: $('nTitle').value, body_fa: $('nBody').value }); alert('ارسال شد!'); }
async function addAd() { await sb.from('ads').insert({ title: $('adTitle').value, placement: $('adPlace').value, media_url: $('adMedia').value, target_url: $('adTarget').value }); loadAll(); }
async function delRow(tbl, id) { await sb.from(tbl).delete().eq('id', id); loadAll(); }
async function delComment(id) { await sb.from('comments').delete().eq('id', id); loadAll(); }
async function markReq(id) { await sb.from('requests_reports').update({ status: 'done' }).eq('id', id); loadAll(); }
async function delReq(id) { await sb.from('requests_reports').delete().eq('id', id); loadAll(); }
async function toggleRole(id, r) { await sb.from('profiles').update({ role: r === 'admin' ? 'user' : 'admin' }).eq('id', id); loadAll(); }
async function toggleBan(id, b) { await sb.from('profiles').update({ is_banned: !b }).eq('id', id); loadAll(); }
