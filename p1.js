let sb = null;
let state = { titles: [], genres: [], categories: [], countries: [], editId: null, seriesId: null, seasonId: null };
const $ = (id) => document.getElementById(id);
const setMsg = (t) => { if ($('loginMsg')) $('loginMsg').innerText = t; };

function getClient() {
  if (!window.supabase) return null;
  if (!sb) sb = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x');
  return sb;
}

async function init() {
  try {
    const c = getClient();
    if (!c) return setMsg('فایل اتصال لود نشد؛ صفحه را تازه کن.');
    const { data: { user } } = await c.auth.getUser();
    if (user) {
      const { data: p, error } = await c.from('profiles').select('role').eq('id', user.id).maybeSingle();
      if (error) return setMsg('خطا در دیتابیس: ' + error.message);
      if (p && p.role === 'admin') {
        $('loginBox').classList.add('hidden');
        $('appBox').classList.remove('hidden');
        loadAll();
        return;
      }
      setMsg('این حساب هنوز مدیر نیست.');
    } else { setMsg('آماده ورود ✅'); }
  } catch (e) { setMsg('خطای اتصال به سرور.'); }
  $('loginBox').classList.remove('hidden');
  $('appBox').classList.add('hidden');
}

async function handleLogin() {
  const email = $('loginEmail').value.trim(), password = $('loginPass').value;
  if (!email || !password) return setMsg('ایمیل و رمز را بنویس.');
  setMsg('در حال بررسی...');
  try {
    const c = getClient();
    const { error } = await c.auth.signInWithPassword({ email, password });
    if (error) return setMsg('خطا: ' + error.message);
    await init();
  } catch (e) { setMsg('مشکل ارتباط با سرور.'); }
}

async function logout() { if (sb) await sb.auth.signOut(); init(); }
function switchTab(name) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
  $('tab-' + name).classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('bg-red-600', b.dataset.tab === name);
    b.classList.toggle('bg-white/5', b.dataset.tab !== name);
  });
}

async function uploadFile(input, targetId, folder) {
  const file = input.files[0]; if (!file) return;
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
  const { error } = await sb.storage.from('blad-media').upload(path, file);
  if (error) return alert('خطا: ' + error.message);
  $(targetId).value = sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
}

async function loadAll() {
  const [t, g, c, co, s, sec, ads, users, cmts] = await Promise.all([
    sb.from('titles').select('*, title_genres(genre_id)').order('created_at', { ascending: false }),
    sb.from('genres').select('*'), sb.from('categories').select('*').order('sort_order'),
    sb.from('countries').select('*').order('name_fa'),
    sb.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('home_sections').select('*').order('sort_order'),
    sb.from('ads').select('*').order('created_at', { ascending: false }),
    sb.from('profiles').select('*').order('created_at', { ascending: false }),
    sb.from('comments').select('*, titles(title_fa)').order('created_at', { ascending: false }).limit(30)
  ]);
  state.titles = t.data || []; state.genres = g.data || []; state.categories = c.data || []; state.countries = co.data || [];
  $('statTitles').innerText = state.titles.length;
  $('statViews').innerText = state.titles.reduce((a, b) => a + (b.views_count || 0), 0);
  $('statUsers').innerText = (users.data || []).length;
  $('statComments').innerText = (cmts.data || []).length;

  $('titlesList').innerHTML = state.titles.map(x => `<div class="rounded-2xl border border-white/10 bg-[#14141C] overflow-hidden"><div class="h-40 bg-black/60 relative">${x.banner_url || x.poster_url ? `<img src="${x.banner_url || x.poster_url}" class="w-full h-full object-cover" />` : ''}<span class="absolute top-2 right-2 bg-black/75 px-2 py-1 rounded text-xs">${x.type === 'movie' ? '🎬 فیلم' : '📺 سریال'}</span></div><div class="p-4 space-y-2"><div class="font-bold truncate">${x.title_fa}</div><div class="text-xs text-gray-400">${x.release_year || ''} • ⭐ ${x.imdb_rating || 0}</div><div class="flex gap-2 pt-2"><button type="button" onclick="openTitleModal('${x.id}')" class="flex-1 bg-white/10 py-1.5 rounded-lg text-xs">ویرایش</button>${x.type === 'series' ? `<button type="button" onclick="openSeries('${x.id}')" class="flex-1 bg-indigo-600 py-1.5 rounded-lg text-xs font-bold">فصل و قسمت‌ها</button>` : ''}<button type="button" onclick="delTitle('${x.id}')" class="bg-red-600/30 text-red-300 px-3 py-1.5 rounded-lg text-xs">حذف</button></div></div></div>`).join('');

  if (s.data) {
    $('setAppName').value = s.data.app_name || ''; $('setLang').value = s.data.default_language || 'fa';
    $('setTagFa').value = s.data.tagline_fa || ''; $('setTagEn').value = s.data.tagline_en || '';
    $('setLogo').value = s.data.logo_url || ''; $('setPrimary').value = s.data.primary_color || '#E50914';
    $('setBg').value = s.data.background_color || '#07070B'; $('setAds').checked = !!s.data.ads_enabled;
    $('setMaint').checked = !!s.data.maintenance_mode; $('setGlass').checked = s.data.glass_mode !== false;
    $('setDonateOn').checked = s.data.donate_enabled !== false; $('setDonateTitle').value = s.data.donate_title_fa || '';
    $('setDonateText').value = s.data.donate_text_fa || ''; $('setDonateBtn').value = s.data.donate_button_fa || '';
    $('setDonateUrl').value = s.data.donate_url || '';
  }
  $('sectionsList').innerHTML = (sec.data || []).map(x => `<div class="flex justify-between items-center rounded-xl bg-black/40 p-2.5 text-xs"><span>${x.sort_order}. ${x.title_fa}</span><button type="button" onclick="delRow('home_sections',${x.id})" class="text-red-400">حذف</button></div>`).join('');
  $('genresList').innerHTML = state.genres.map(x => `<span class="bg-white/10 px-3 py-1 rounded-full text-xs flex items-center gap-2">${x.name_fa}<button type="button" onclick="delRow('genres',${x.id})" class="text-red-400">×</button></span>`).join('');
  $('adsList').innerHTML = (ads.data || []).map(x => `<div class="flex justify-between items-center bg-black/40 p-2 rounded-lg text-xs"><span>${x.title}</span><button type="button" onclick="delRow('ads',${x.id})" class="text-red-400">حذف</button></div>`).join('');
  $('commentsAdminList').innerHTML = (cmts.data || []).map(cm => `<div class="flex justify-between items-start bg-black/40 p-2.5 rounded-xl text-xs gap-2"><div><b>${cm.author_name}</b> <span class="text-gray-400">(${cm.titles?.title_fa || ''})</span><div class="text-gray-200 mt-1">${cm.body}</div><div class="text-gray-400 mt-0.5">👍 ${cm.likes_count || 0} • 👎 ${cm.dislikes_count || 0}</div></div><button type="button" onclick="delComment('${cm.id}')" class="text-red-400 shrink-0">حذف</button></div>`).join('') || '<div class="text-xs text-gray-400">نظری نیست.</div>';
  $('usersList').innerHTML = (users.data || []).map(u => `<div class="flex justify-between items-center bg-black/40 p-2.5 rounded-xl text-xs"><div><b>${u.full_name || 'کاربر'}</b> (${u.role})</div><div class="flex gap-1"><button type="button" onclick="toggleRole('${u.id}','${u.role}')" class="bg-white/10 px-2 py-1 rounded">نقش</button><button type="button" onclick="toggleBan('${u.id}',${u.is_banned})" class="bg-red-600/30 px-2 py-1 rounded">${u.is_banned ? 'آزاد' : 'مسدود'}</button></div></div>`).join('');
}

async function saveTheme() {
  await sb.from('app_settings').update({
    app_name: $('setAppName').value, default_language: $('setLang').value, tagline_fa: $('setTagFa').value, tagline_en: $('setTagEn').value,
    logo_url: $('setLogo').value, primary_color: $('setPrimary').value, background_color: $('setBg').value, ads_enabled: $('setAds').checked,
    maintenance_mode: $('setMaint').checked, glass_mode: $('setGlass').checked, donate_enabled: $('setDonateOn').checked,
    donate_title_fa: $('setDonateTitle').value, donate_text_fa: $('setDonateText').value, donate_button_fa: $('setDonateBtn').value,
    donate_url: $('setDonateUrl').value.trim(), updated_at: new Date().toISOString()
  }).eq('id', 1);
  alert('تنظیمات ذخیره شد!');
}
async function addSection() { await sb.from('home_sections').insert({ title_fa: $('secTitleFa').value, title_en: $('secTitleEn').value, section_type: $('secType').value, sort_order: 5 }); loadAll(); }
async function addGenre() { const fa = $('gFa').value, en = $('gEn').value; if (!fa || !en) return; await sb.from('genres').insert({ name_fa: fa, name_en: en, slug: en.toLowerCase().replace(/\s+/g, '-') }); $('gFa').value = ''; $('gEn').value = ''; loadAll(); }
async function sendNotif() { await sb.from('notifications').insert({ title_fa: $('nTitle').value, body_fa: $('nBody').value }); alert('ارسال شد!'); }
async function addAd() { await sb.from('ads').insert({ title: $('adTitle').value, placement: $('adPlace').value, media_url: $('adMedia').value, target_url: $('adTarget').value }); loadAll(); }
async function delRow(tbl, id) { await sb.from(tbl).delete().eq('id', id); loadAll(); }
async function delComment(id) { await sb.from('comments').delete().eq('id', id); loadAll(); }
async function toggleRole(id, r) { await sb.from('profiles').update({ role: r === 'admin' ? 'user' : 'admin' }).eq('id', id); loadAll(); }
async function toggleBan(id, b) { await sb.from('profiles').update({ is_banned: !b }).eq('id', id); loadAll(); }
