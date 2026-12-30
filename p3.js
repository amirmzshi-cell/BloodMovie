async function loadHomeCfgAdmin() {
  const [{ data: sec }, { data: sLogs }] = await Promise.all([sb.from('home_sections').select('*').order('sort_order'), sb.from('search_logs').select('query').eq('results_count', 0).limit(200)]);
  state.sections = sec || [];
  $('sectionsList').innerHTML = state.sections.map((x, i) => `<div draggable="true" ondragstart="state.dragIdx=${i}" ondragover="event.preventDefault()" ondrop="dropSec(${i})" class="flex justify-between items-center rounded-xl bg-black/40 p-2.5 text-xs gap-2 cursor-move border border-white/5"><span class="truncate">${toEn(i + 1)}. ${x.title_fa}</span><div class="flex gap-1 shrink-0"><button type="button" onclick="moveSec(${i},-1)" class="bg-white/10 px-2 py-0.5 rounded">▲</button><button type="button" onclick="moveSec(${i},1)" class="bg-white/10 px-2 py-0.5 rounded">▼</button><button type="button" onclick="toggleSec(${x.id},${!x.is_active})" class="px-2 py-0.5 rounded ${x.is_active ? 'bg-emerald-600/30 text-emerald-300' : 'bg-gray-600/30'}">${x.is_active ? 'فعال' : 'خاموش'}</button><button type="button" onclick="delSec(${x.id})" class="text-red-400 px-1">✕</button></div></div>`).join('');
  const qMap = {}; (sLogs || []).forEach(q => qMap[q.query] = (qMap[q.query] || 0) + 1);
  $('searchAdminList').innerHTML = Object.entries(qMap).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([q, n]) => `<div class="flex justify-between bg-black/40 p-2 rounded-lg text-xs"><span>${q}</span><span class="text-amber-400">${toEn(n)}</span></div>`).join('') || '<div class="text-xs text-gray-400">موردی نیست.</div>';
}
async function dropSec(to) { const a = state.sections[state.dragIdx], b = state.sections[to]; if (!a || !b) return; await Promise.all([sb.from('home_sections').update({ sort_order: b.sort_order }).eq('id', a.id), sb.from('home_sections').update({ sort_order: a.sort_order }).eq('id', b.id)]); loadHomeCfgAdmin(); }
async function moveSec(i, dir) { state.dragIdx = i; dropSec(i + dir); }
async function toggleSec(id, v) { await sb.from('home_sections').update({ is_active: v }).eq('id', id); loadHomeCfgAdmin(); }
async function delSec(id) { await sb.from('home_sections').delete().eq('id', id); loadHomeCfgAdmin(); }
async function addSection() { await sb.from('home_sections').insert({ title_fa: $('secTitleFa').value, title_en: $('secTitleEn').value, section_type: $('secType').value, card_limit: Number($('secLimit').value) || 12, sort_order: state.sections.length + 1 }); loadHomeCfgAdmin(); }

async function loadCommentsAdmin() {
  const [{ data: cmts }, { data: s }] = await Promise.all([sb.from('comments').select('*, titles(title_fa)').order('created_at', { ascending: false }).limit(60), sb.from('app_settings').select('require_comment_approval').eq('id', 1).maybeSingle()]);
  state.comments = cmts || []; $('setCmtAppr').checked = !!s?.require_comment_approval;
  $('cmtFilterTitle').innerHTML = '<option value="">همه</option>' + state.titles.map(t => `<option value="${t.id}">${t.title_fa}</option>`).join('');
  renderCommentsAdmin();
}
function renderCommentsAdmin() {
  const f = $('cmtFilterTitle').value, list = f ? state.comments.filter(c => c.title_id === f) : state.comments;
  $('commentsAdminList').innerHTML = list.map(c => `<div class="bg-[#14141C] border border-white/10 p-3 rounded-xl text-xs space-y-1"><div class="flex justify-between"><b>${c.author_name}</b><span class="text-amber-300">${c.titles?.title_fa || ''}</span></div><div>${c.body}</div><div class="flex gap-2 pt-1">${c.is_approved === false ? `<button type="button" onclick="approveCmt('${c.id}')" class="bg-emerald-600 px-2 py-0.5 rounded">تایید</button>` : ''}<button type="button" onclick="delComment('${c.id}')" class="text-red-400">حذف</button></div></div>`).join('');
}
async function toggleCmtApproval() { await sb.from('app_settings').update({ require_comment_approval: $('setCmtAppr').checked }).eq('id', 1); }
async function approveCmt(id) { await sb.from('comments').update({ is_approved: true }).eq('id', id); loadCommentsAdmin(); }
async function delComment(id) { await sb.from('comments').delete().eq('id', id); loadCommentsAdmin(); }

async function loadEngageAdmin() {
  const [{ data: polls }, { data: reqs }, { data: cmps }] = await Promise.all([sb.from('polls').select('*').order('created_at', { ascending: false }), sb.from('requests_reports').select('*').order('created_at', { ascending: false }).limit(25), sb.from('campaigns').select('*')]);
  const opts = state.titles.map(t => `<option value="${t.id}">${t.title_fa}</option>`).join(''); $('pollA').innerHTML = opts; $('pollB').innerHTML = opts;
  $('pollsList').innerHTML = (polls || []).map(p => `<div class="flex justify-between bg-black/40 p-2 rounded-xl text-xs"><span>${p.question_fa} (${toEn(p.votes_a)}-${toEn(p.votes_b)})</span><button type="button" onclick="sb.from('polls').delete().eq('id',${p.id}).then(loadEngageAdmin)" class="text-red-400">حذف</button></div>`).join('');
  $('reqsList').innerHTML = (reqs || []).map(r => `<div class="flex justify-between bg-black/40 p-2 rounded-xl text-xs gap-2"><span class="truncate flex-1">${r.title_name}: ${r.message}</span><button type="button" onclick="sb.from('requests_reports').update({status:'done'}).eq('id','${r.id}').then(loadEngageAdmin)" class="text-emerald-400 shrink-0">${r.status}</button></div>`).join('');
  $('campaignsList').innerHTML = (cmps || []).map(c => `<div class="text-xs bg-black/40 p-2 rounded-lg truncate">${c.name} (?ref=${c.code}) — ${toEn(c.clicks_count)}</div>`).join('');
}
async function savePoll() { const a = $('pollA').value, b = $('pollB').value; if (!a || !b || a === b) return; await sb.from('polls').update({ is_active: false }).neq('id', 0); await sb.from('polls').insert({ question_fa: $('pollQ').value, title_a_id: a, title_b_id: b, ends_at: $('pollEnd').value || null, is_active: true }); loadEngageAdmin(); }
async function addCampaign() { await sb.from('campaigns').insert({ name: $('cmpName').value, code: $('cmpCode').value.trim() }); loadEngageAdmin(); }

async function loadThemeAdmin() {
  const { data: d } = await sb.from('app_settings').select('*').eq('id', 1).maybeSingle(); if (!d) return;
  $('setAppName').value = d.app_name || ''; $('setLang').value = d.default_language || 'fa'; $('setTagFa').value = d.tagline_fa || ''; $('setTagEn').value = d.tagline_en || '';
  $('setLogo').value = d.logo_url || ''; $('setPrimary').value = d.primary_color || '#E50914'; $('setBg').value = d.background_color || '#07070B';
  $('setAds').checked = !!d.ads_enabled; $('setMaint').checked = !!d.maintenance_mode; $('setReqAuth').checked = d.require_auth !== false; $('setReqTg').checked = d.require_telegram !== false;
  $('setTgUrl').value = d.telegram_url || ''; $('setDonateOn').checked = d.donate_enabled !== false; $('setDonateTitle').value = d.donate_title_fa || ''; $('setDonateUrl').value = d.donate_url || '';
  $('setWelcome').value = d.welcome_msg_fa || ''; $('setBlockedDomains').value = d.blocked_domains || ''; $('setOmdb').value = d.omdb_key || ''; $('setProxy').value = d.api_proxy_url || '';
  $('setAbout').value = d.about_fa || ''; $('setRules').value = d.rules_fa || ''; $('setGuide').value = d.guide_fa || '';
}
async function saveTheme() {
  await sb.from('app_settings').update({
    app_name: $('setAppName').value, default_language: $('setLang').value, tagline_fa: $('setTagFa').value, tagline_en: $('setTagEn').value,
    logo_url: $('setLogo').value, primary_color: $('setPrimary').value, background_color: $('setBg').value, ads_enabled: $('setAds').checked,
    maintenance_mode: $('setMaint').checked, require_auth: $('setReqAuth').checked, require_telegram: $('setReqTg').checked, telegram_url: $('setTgUrl').value.trim(),
    donate_enabled: $('setDonateOn').checked, donate_title_fa: $('setDonateTitle').value, donate_url: $('setDonateUrl').value.trim(),
    welcome_msg_fa: $('setWelcome').value, blocked_domains: $('setBlockedDomains').value.trim(), omdb_key: $('setOmdb').value.trim(), api_proxy_url: $('setProxy').value.trim(),
    about_fa: $('setAbout').value, rules_fa: $('setRules').value, guide_fa: $('setGuide').value
  }).eq('id', 1); alert('ذخیره شد!');
}

async function loadMoreAdmin() {
  const [{ data: users }, { data: sps }] = await Promise.all([sb.from('profiles').select('*').order('created_at', { ascending: false }), sb.from('sponsors').select('*')]);
  state.users = users || [];
  $('genresList').innerHTML = state.genres.map(x => `<span class="bg-white/10 px-2.5 py-1 rounded-full text-xs">${x.name_fa} <button onclick="sb.from('genres').delete().eq('id',${x.id}).then(loadAll)" class="text-red-400">×</button></span>`).join('');
  $('catsList').innerHTML = state.categories.map(x => `<span class="bg-white/10 px-2.5 py-1 rounded-full text-xs">${x.name_fa} <button onclick="sb.from('categories').delete().eq('id',${x.id}).then(loadAll)" class="text-red-400">×</button></span>`).join('');
  $('sponsorsList').innerHTML = (sps || []).map(x => `<div class="flex justify-between text-xs bg-black/40 p-2 rounded">${x.name}<button onclick="sb.from('sponsors').delete().eq('id',${x.id}).then(loadMoreAdmin)" class="text-red-400">حذف</button></div>`).join('');
  const box = `<div class="bg-indigo-950/40 p-3 rounded-xl space-y-2 mb-3"><div class="text-xs font-bold">+ افزودن کارمند با جیمیل</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5"><input id="stEmail" placeholder="جیمیل" class="w-full min-w-0 bg-black/60 p-2 rounded text-xs" dir="ltr" /><input id="stPass" placeholder="رمز (6+)" class="w-full min-w-0 bg-black/60 p-2 rounded text-xs" dir="ltr" /><input id="stName" placeholder="نام" class="w-full min-w-0 bg-black/60 p-2 rounded text-xs" /><select id="stRole" class="w-full min-w-0 bg-black/60 p-2 rounded text-xs"><option value="uploader">آپلودر</option><option value="admin">ادمین</option></select></div><button type="button" onclick="addStaffByGmail()" class="w-full bg-indigo-600 py-2 rounded text-xs font-bold">ثبت کارمند</button></div>`;
  $('usersList').innerHTML = box + state.users.map(u => `<div class="bg-black/40 p-2.5 rounded-xl text-xs space-y-1.5 overflow-hidden"><div class="flex flex-wrap justify-between gap-1"><span class="font-bold truncate">${u.full_name || 'کاربر'} <span class="text-sky-400 font-normal" dir="ltr">${u.email ? '(' + u.email + ')' : ''}</span></span><span class="text-amber-300 shrink-0">${u.role}</span></div><div class="flex flex-wrap gap-1"><button onclick="sb.from('profiles').update({role:'user'}).eq('id','${u.id}').then(loadMoreAdmin)" class="bg-white/10 px-2 py-0.5 rounded">کاربر</button><button onclick="sb.from('profiles').update({role:'uploader'}).eq('id','${u.id}').then(loadMoreAdmin)" class="bg-indigo-600/40 px-2 py-0.5 rounded">آپلودر</button><button onclick="sb.from('profiles').update({role:'admin'}).eq('id','${u.id}').then(loadMoreAdmin)" class="bg-emerald-600/40 px-2 py-0.5 rounded">ادمین</button></div></div>`).join('');
}
async function addStaffByGmail() { const e = $('stEmail').value.trim(), p = $('stPass').value, n = $('stName').value.trim(), r = $('stRole').value; if (p.length >= 6) { const tmp = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x', { auth: { persistSession: false } }); await tmp.auth.signUp({ email: e, password: p }); await new Promise(x => setTimeout(x, 600)); } await sb.rpc('promote_user_by_email', { p_email: e, p_name: n, p_role: r }); alert('انجام شد!'); loadMoreAdmin(); }
async function addGenre() { await sb.from('genres').insert({ name_fa: $('gFa').value, name_en: $('gEn').value, slug: 'g-' + Date.now() }); loadAll(); }
async function addCat() { await sb.from('categories').insert({ name_fa: $('catFa').value, name_en: $('catEn').value, slug: 'c-' + Date.now() }); loadAll(); }
async function sendNotif() { await sb.from('notifications').insert({ title_fa: $('nTitle').value, body_fa: $('nBody').value }); alert('ارسال شد!'); }
async function addSponsor() { await sb.from('sponsors').insert({ name: $('spName').value, logo_url: $('spLogo').value }); loadMoreAdmin(); }

async function loadStatsAdmin() {
  const [{ count: pres }, { count: epsC }, { data: vs }, { data: users }, { data: wLogs }, { data: sLogs }, { data: polls }] = await Promise.all([
    sb.from('app_presence').select('*', { count: 'exact', head: true }).gte('last_seen', new Date(Date.now() - 180000).toISOString()),
    sb.from('episodes').select('*', { count: 'exact', head: true }), sb.from('video_sources').select('audio_type'),
    sb.from('profiles').select('id,full_name,role,created_at'), sb.from('watch_logs').select('watch_hour').limit(400),
    sb.from('search_logs').select('query').eq('results_count', 0).limit(200), sb.from('polls').select('votes_a,votes_b')
  ]);
  const uList = users || [], wk = Date.now() - 7 * 86400000, newWk = uList.filter(u => new Date(u.created_at).getTime() > wk).length;
  const totV = state.titles.reduce((a, b) => a + (b.views_count || 0), 0), pollVotes = (polls || []).reduce((a, p) => a + (p.votes_a || 0) + (p.votes_b || 0), 0);
  $('growthCard').innerText = `گزارش رشد هفته: ${toEn(newWk)} عضو جدید در 7 روز اخیر و مجموع ${toEn(totV)} بازدید کل`;
  $('statOnline').innerText = toEn(pres || 0); $('statMovies').innerText = toEn(state.titles.filter(x => x.type === 'movie').length);
  $('statSeries').innerText = toEn(state.titles.filter(x => x.type === 'series').length); $('statEps').innerText = toEn(epsC || 0);
  $('statConv').innerText = toEn(uList.length ? Math.round((uList.filter(u => u.role === 'user').length / uList.length) * 100) : 0) + '%';
  $('statTools').innerText = toEn(pollVotes);
  const vAll = vs || [], dub = vAll.filter(x => x.audio_type === 'dubbed').length, sub = vAll.filter(x => x.audio_type === 'subbed').length, tot = Math.max(1, vAll.length);
  $('audioShareChart').innerHTML = `<div class="text-xs">دوبله: ${toEn(Math.round((dub / tot) * 100))}% | زیرنویس: ${toEn(Math.round((sub / tot) * 100))}%</div>`;
  const hrMap = {}; (wLogs || []).forEach(w => hrMap[w.watch_hour] = (hrMap[w.watch_hour] || 0) + 1);
  $('peakHoursChart').innerHTML = Object.entries(hrMap).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([h, c]) => `<div class="flex justify-between text-xs bg-black/40 p-1.5 rounded"><span>ساعت ${toEn(h)}:00</span><span>${toEn(c)}</span></div>`).join('') || '<div class="text-xs text-gray-400">داده‌ای نیست</div>';
  const qMap = {}; (sLogs || []).forEach(q => qMap[q.query] = (qMap[q.query] || 0) + 1);
  $('missingSearchesList').innerHTML = Object.entries(qMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([q, c]) => `<div class="flex justify-between text-xs bg-black/40 p-1.5 rounded"><span>${q}</span><span class="text-amber-400">${toEn(c)}</span></div>`).join('') || '<div class="text-xs text-gray-400">موردی نیست</div>';
  $('staffStatsList').innerHTML = uList.filter(u => u.role !== 'user').map(st => { const m = state.titles.filter(t => t.created_by === st.id); return `<div class="flex justify-between text-xs bg-black/40 p-1.5 rounded"><span>${st.full_name || st.role}</span><span>${toEn(m.length)} اثر</span></div>`; }).join('');
  $('topTitlesChart').innerHTML = [...state.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 5).map(x => `<div class="flex justify-between text-xs bg-black/40 p-2 rounded"><span>${x.title_fa}</span><span class="text-amber-400">${toEn(x.views_count || 0)}</span></div>`).join('');
}
