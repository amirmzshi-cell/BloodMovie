let sb = null;
let state = { titles: [], genres: [], categories: [], countries: [], sections: [], editId: null, seriesId: null, seasonId: null, eps: [] };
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
      if (error) return setMsg('خطا: ' + error.message);
      if (p && p.role === 'admin') { $('loginBox').classList.add('hidden'); $('appBox').classList.remove('hidden'); loadAll(); return; }
      setMsg('این حساب مدیر نیست.');
    } else { setMsg('آماده ورود ✅'); }
  } catch (e) { setMsg('خطای ارتباط با سرور.'); }
  $('loginBox').classList.remove('hidden'); $('appBox').classList.add('hidden');
}

async function handleLogin() {
  const email = $('loginEmail').value.trim(), password = $('loginPass').value;
  if (!email || !password) return setMsg('ایمیل و رمز را بنویس.');
  setMsg('در حال بررسی...');
  try {
    const { error } = await getClient().auth.signInWithPassword({ email, password });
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

async function uploadFile(input, targetId, folder, append = false) {
  const file = input.files[0]; if (!file) return;
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
  const { error } = await sb.storage.from('blad-media').upload(path, file);
  if (error) return alert('خطا: ' + error.message);
  const url = sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
  $(targetId).value = append && $(targetId).value.trim() ? $(targetId).value.trim() + '\n' + url : url;
}

async function loadAll() {
  const [t, g, c, co, s, sec, ads, users, cmts, reqs, epsC] = await Promise.all([
    sb.from('titles').select('*, title_genres(genre_id)').order('last_content_update', { ascending: false }),
    sb.from('genres').select('*'), sb.from('categories').select('*').order('sort_order'),
    sb.from('countries').select('*').order('name_fa'),
    sb.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('home_sections').select('*').order('sort_order'),
    sb.from('ads').select('*').order('created_at', { ascending: false }),
    sb.from('profiles').select('*').order('created_at', { ascending: false }),
    sb.from('comments').select('*, titles(title_fa)').order('created_at', { ascending: false }).limit(30),
    sb.from('requests_reports').select('*').order('created_at', { ascending: false }).limit(40),
    sb.from('episodes').select('*', { count: 'exact', head: true })
  ]);
  state.titles = t.data || []; state.genres = g.data || []; state.categories = c.data || []; state.countries = co.data || []; state.sections = sec.data || [];
  const moviesC = state.titles.filter(x => x.type === 'movie').length;
  const seriesC = state.titles.filter(x => x.type === 'series').length;
  const pendingReqs = (reqs.data || []).filter(r => r.status === 'pending').length;

  $('statMovies').innerText = moviesC; $('statSeries').innerText = seriesC; $('statEps').innerText = epsC.count || 0;
  $('statViews').innerText = state.titles.reduce((a, b) => a + (b.views_count || 0), 0);
  $('statUsers').innerText = (users.data || []).length; $('statComments').innerText = (cmts.data || []).length;
  $('statReqs').innerText = pendingReqs;

  const top5 = [...state.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 5);
  const maxV = Math.max(1, top5[0]?.views_count || 1);
  $('topTitlesChart').innerHTML = top5.map(x => `
    <div class="space-y-1 text-xs">
      <div class="flex justify-between"><span>${x.title_fa}</span><span class="text-amber-400">${x.views_count || 0} بازدید</span></div>
      <div class="h-2 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-red-600 rounded-full" style="width:${Math.round(((x.views_count || 0) / maxV) * 100)}%"></div></div>
    </div>`).join('') || '<div class="text-xs text-gray-400">هنوز آماری نیست.</div>';

  $('titlesList').innerHTML = state.titles.map(x => `<div class="rounded-2xl border border-white/10 bg-[#14141C] overflow-hidden"><div class="h-36 bg-black/60 relative">${x.banner_url || x.poster_url ? `<img src="${x.banner_url || x.poster_url}" class="w-full h-full object-cover" />` : ''}<span class="absolute top-2 right-2 bg-black/80 px-2 py-0.5 rounded text-[11px]">${x.type === 'movie' ? 'فیلم' : 'سریال'}</span>${x.has_dubbed ? '<span class="absolute top-2 left-2 bg-emerald-600 px-2 py-0.5 rounded text-[10px] font-bold">دوبله</span>' : ''}</div><div class="p-3.5 space-y-2"><div class="font-bold text-sm truncate">${x.title_fa}</div><div class="text-[11px] text-gray-400">${x.release_year || ''} • ⭐ ${x.imdb_rating || 0} • 👁 ${x.views_count || 0}</div><div class="flex gap-1.5 pt-1"><button type="button" onclick="openTitleModal('${x.id}')" class="flex-1 bg-white/10 py-1.5 rounded-lg text-xs">ویرایش</button>${x.type === 'series' ? `<button type="button" onclick="openSeries('${x.id}')" class="flex-1 bg-indigo-600 py-1.5 rounded-lg text-xs font-bold">فصل و قسمت</button>` : ''}<button type="button" onclick="delTitle('${x.id}')" class="bg-red-600/30 text-red-300 px-2.5 py-1.5 rounded-lg text-xs">حذف</button></div></div></div>`).join('');

  if (s.data) fillSettingsForm(s.data);
  renderSections(); renderMoreLists(ads.data || [], cmts.data || [], users.data || [], reqs.data || []);
}
