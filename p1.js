let sb = null;
let state = { titles: [], genres: [], categories: [], countries: [], sections: [], popups: [], ads: [], comments: [], users: [], editId: null, seriesId: null, seasonId: null, eps: [], epGroup: 0, role: 'user', viewMode: 'card', mSearch: '', sSearch: '', tSort: 'new' };
const $ = (id) => document.getElementById(id);
const setMsg = (t) => { if ($('loginMsg')) $('loginMsg').innerText = t; };
const toEn = (s) => String(s ?? '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

function getClient() { if (!window.supabase) return null; if (!sb) sb = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x'); return sb; }
function toggleDrawer(open) { $('sideDrawer').classList.toggle('translate-x-full', !open); $('sideBackdrop').classList.toggle('hidden', !open); }

async function init() {
  try {
    const c = getClient(); if (!c) return setMsg('فایل اتصال لود نشد.');
    const { data: { user } } = await c.auth.getUser();
    if (user) {
      const { data: p, error } = await c.from('profiles').select('role').eq('id', user.id).maybeSingle();
      if (error) return setMsg('خطا: ' + error.message);
      if (p && (p.role === 'admin' || p.role === 'uploader')) {
        state.role = p.role; state.uid = user.id; $('roleBadge').innerText = p.role === 'admin' ? 'ADMIN' : 'UPLOADER';
        document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', p.role !== 'admin'));
        $('loginBox').classList.add('hidden'); $('appBox').classList.remove('hidden'); loadAll(); return;
      }
      setMsg('دسترسی مدیر ندارید.');
    } else { setMsg('آماده ورود'); }
  } catch (e) { setMsg('خطای ارتباط.'); }
  $('loginBox').classList.remove('hidden'); $('appBox').classList.add('hidden');
}

async function handleLogin() {
  const email = $('loginEmail').value.trim(), password = $('loginPass').value; if (!email || !password) return setMsg('ایمیل و رمز را بنویس.');
  setMsg('در حال بررسی...'); const { error } = await getClient().auth.signInWithPassword({ email, password });
  if (error) return setMsg('خطا: ' + error.message); await init();
}
async function logout() { if (sb) await sb.auth.signOut(); init(); }
function switchTab(name) {
  toggleDrawer(false); document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
  if ($('tab-' + name)) $('tab-' + name).classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach(b => { b.classList.toggle('bg-red-600', b.dataset.tab === name); b.classList.toggle('bg-white/5', b.dataset.tab !== name); });
  if (state.role === 'admin' && typeof loadTabOnDemand === 'function') loadTabOnDemand(name);
}
function compressImg(file, maxW) {
  return new Promise(res => {
    const img = new Image(), r = new FileReader(); r.onload = e => { img.src = e.target.result; };
    img.onload = () => { const sc = Math.min(1, maxW / img.width), cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); cv.toBlob(b => res(b || file), 'image/jpeg', 0.78); };
    r.readAsDataURL(file);
  });
}
async function uploadFile(input, targetId, folder, append = false, prevId = null) {
  const raw = input.files[0]; if (!raw) return;
  const file = await compressImg(raw, folder === 'banners' ? 1280 : 750), path = `${folder}/${Date.now()}.jpg`;
  const { error } = await sb.storage.from('blad-media').upload(path, file, { contentType: 'image/jpeg' }); if (error) return alert(error.message);
  const url = sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
  $(targetId).value = append && $(targetId).value.trim() ? $(targetId).value.trim() + '\n' + url : url;
  if (prevId && $(prevId)) $(prevId).src = url;
}
function toggleViewMode() { state.viewMode = state.viewMode === 'card' ? 'table' : 'card'; document.querySelectorAll('.vmode-btn').forEach(b => b.innerText = state.viewMode === 'card' ? 'نمای جدولی' : 'نمای کارتی'); renderTitleLists(); }

function renderTitleLists() {
  const mk = (tp, qVal, key) => {
    const s = (qVal || '').trim().toLowerCase();
    let list = state.titles.filter(x => x.type === tp && (!s || (x.title_fa || '').toLowerCase().includes(s) || (x.title_en || '').toLowerCase().includes(s)));
    if (state.tSort === 'imdb') list.sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0));
    else if (state.tSort === 'year') list.sort((a, b) => (b.release_year || 0) - (a.release_year || 0));
    else if (state.tSort === 'views') list.sort((a, b) => (b.views_count || 0) - (a.views_count || 0));
    const bar = `<div class="flex gap-2 mb-3"><input value="${qVal}" oninput="state.${key}=this.value;renderTitleLists()" placeholder="جست‌وجو..." class="flex-1 rounded-xl bg-[#14141C] border border-white/15 p-2.5 text-xs" /><select onchange="state.tSort=this.value;renderTitleLists()" class="rounded-xl bg-[#14141C] border border-white/15 p-2 text-xs"><option value="new" ${state.tSort==='new'?'selected':''}>جدیدترین</option><option value="imdb" ${state.tSort==='imdb'?'selected':''}>امتیاز IMDb</option><option value="year" ${state.tSort==='year'?'selected':''}>سال</option><option value="views" ${state.tSort==='views'?'selected':''}>بازدید</option></select></div>`;
    const body = state.viewMode === 'table'
      ? `<div class="overflow-x-auto rounded-2xl border border-white/10 bg-[#14141C]"><table class="w-full text-xs text-right"><thead class="bg-white/5 text-gray-400"><tr><th class="p-2.5">نام</th><th class="p-2.5">سال</th><th class="p-2.5">IMDb</th><th class="p-2.5">بازدید</th><th class="p-2.5">عملیات</th></tr></thead><tbody>${list.map(x => `<tr class="border-t border-white/5"><td class="p-2.5 font-bold">${x.title_fa}</td><td class="p-2.5">${toEn(x.release_year || '')}</td><td class="p-2.5 text-amber-400">${toEn(x.imdb_rating || 0)}</td><td class="p-2.5">${toEn(x.views_count || 0)}</td><td class="p-2.5 flex gap-1"><button type="button" onclick="openTitleModal('${x.id}','${x.type}')" class="bg-white/10 px-2 py-1 rounded">ویرایش</button>${x.type === 'series' ? `<button type="button" onclick="openSeries('${x.id}')" class="bg-indigo-600 px-2 py-1 rounded">قسمت‌ها</button>` : ''}<button type="button" onclick="delTitle('${x.id}')" class="text-red-400 px-1">حذف</button></td></tr>`).join('')}</tbody></table></div>`
      : `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${list.map(x => `<div class="rounded-2xl border border-white/10 bg-[#14141C] overflow-hidden"><div class="h-36 bg-black/60 relative">${x.banner_url || x.poster_url ? `<img loading="lazy" src="${x.banner_url || x.poster_url}" class="w-full h-full object-cover" />` : ''}${x.has_dubbed ? '<span class="absolute top-2 left-2 bg-emerald-600 px-2 py-0.5 rounded text-[10px] font-bold">دوبله</span>' : ''}</div><div class="p-3.5 space-y-2"><div class="font-bold text-sm truncate">${x.title_fa}</div><div class="text-[11px] text-gray-400">${toEn(x.release_year || '')} • IMDb ${toEn(x.imdb_rating || 0)} • ${toEn(x.views_count || 0)}</div><div class="flex gap-1.5"><button type="button" onclick="openTitleModal('${x.id}','${x.type}')" class="flex-1 bg-white/10 py-1.5 rounded-lg text-xs">ویرایش</button>${x.type === 'series' ? `<button type="button" onclick="openSeries('${x.id}')" class="flex-1 bg-indigo-600 py-1.5 rounded-lg text-xs font-bold">فصل و قسمت</button>` : ''}<button type="button" onclick="delTitle('${x.id}')" class="bg-red-600/30 text-red-300 px-2 py-1.5 rounded-lg text-xs">حذف</button></div></div></div>`).join('')}</div>`;
    return bar + (list.length ? body : '<div class="text-xs text-gray-400">موردی یافت نشد.</div>');
  };
  $('moviesList').innerHTML = mk('movie', state.mSearch, 'mSearch');
  $('seriesList').innerHTML = mk('series', state.sSearch, 'sSearch');
}

async function loadAll() {
  const [t, g, c, co, sec] = await Promise.all([sb.from('titles').select('*, title_genres(genre_id)').order('last_content_update', { ascending: false }).limit(300), sb.from('genres').select('*'), sb.from('categories').select('*').order('sort_order'), sb.from('countries').select('*').order('name_fa'), sb.from('home_sections').select('*').eq('is_active', true).order('sort_order')]);
  state.titles = t.data || []; state.genres = g.data || []; state.categories = c.data || []; state.countries = co.data || []; state.sections = sec.data || [];
  renderTitleLists();
}
