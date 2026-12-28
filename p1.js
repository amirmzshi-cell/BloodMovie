let sb = null;
let state = { titles: [], genres: [], categories: [], countries: [], sections: [], comments: [], users: [], editId: null, seriesId: null, seasonId: null, eps: [], epGroup: 0, role: 'user', viewMode: 'card' };
const $ = (id) => document.getElementById(id);
const setMsg = (t) => { if ($('loginMsg')) $('loginMsg').innerText = t; };
const toEn = (s) => String(s ?? '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

function getClient() { if (!window.supabase) return null; if (!sb) sb = window.supabase.createClient('https://kspqjyhvammehxvuyova.supabase.co', 'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x'); return sb; }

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
      setMsg('این حساب دسترسی مدیریت ندارد.');
    } else { setMsg('آماده ورود ✅'); }
  } catch (e) { setMsg('خطای ارتباط با سرور.'); }
  $('loginBox').classList.remove('hidden'); $('appBox').classList.add('hidden');
}

async function handleLogin() {
  const email = $('loginEmail').value.trim(), password = $('loginPass').value;
  if (!email || !password) return setMsg('ایمیل و رمز را بنویس.');
  setMsg('در حال بررسی...');
  const { error } = await getClient().auth.signInWithPassword({ email, password });
  if (error) return setMsg('خطا: ' + error.message);
  await init();
}
async function logout() { if (sb) await sb.auth.signOut(); init(); }
function switchTab(name) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
  $('tab-' + name).classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach(b => { b.classList.toggle('bg-red-600', b.dataset.tab === name); b.classList.toggle('bg-white/5', b.dataset.tab !== name); });
}

function compressImg(file, maxW) {
  return new Promise(res => {
    const img = new Image(), r = new FileReader();
    r.onload = e => { img.src = e.target.result; };
    img.onload = () => {
      const sc = Math.min(1, maxW / img.width), w = Math.round(img.width * sc), h = Math.round(img.height * sc);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      cv.toBlob(b => res(b || file), 'image/jpeg', 0.78);
    };
    r.readAsDataURL(file);
  });
}

async function uploadFile(input, targetId, folder, append = false, prevId = null) {
  const raw = input.files[0]; if (!raw) return;
  const file = await compressImg(raw, folder === 'banners' ? 1280 : 750);
  const path = `${folder}/${Date.now()}.jpg`;
  const { error } = await sb.storage.from('blad-media').upload(path, file, { contentType: 'image/jpeg' });
  if (error) return alert('خطا: ' + error.message);
  const url = sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
  $(targetId).value = append && $(targetId).value.trim() ? $(targetId).value.trim() + '\n' + url : url;
  if (prevId && $(prevId)) $(prevId).src = url;
}

function toggleViewMode() {
  state.viewMode = state.viewMode === 'card' ? 'table' : 'card';
  $('viewModeBtn').innerText = state.viewMode === 'card' ? 'نمای جدولی' : 'نمای کارتی';
  renderTitleLists();
}

function renderTitleLists() {
  const mk = (list) => state.viewMode === 'table'
    ? `<div class="overflow-x-auto rounded-2xl border border-white/10 bg-[#14141C]"><table class="w-full text-xs text-right"><thead class="bg-white/5"><tr><th class="p-2.5">نام</th><th class="p-2.5">سال</th><th class="p-2.5">IMDb</th><th class="p-2.5">بازدید</th><th class="p-2.5">عملیات</th></tr></thead><tbody>${list.map(x => `<tr class="border-t border-white/5"><td class="p-2.5 font-bold">${x.title_fa} ${x.is_archived ? '(بایگانی)' : ''}</td><td class="p-2.5">${toEn(x.release_year || '')}</td><td class="p-2.5">${toEn(x.imdb_rating || 0)}</td><td class="p-2.5">${toEn(x.views_count || 0)}</td><td class="p-2.5 flex gap-1"><button type="button" onclick="openTitleModal('${x.id}','${x.type}')" class="bg-white/10 px-2 py-1 rounded">ویرایش</button>${x.type === 'series' ? `<button type="button" onclick="openSeries('${x.id}')" class="bg-indigo-600 px-2 py-1 rounded">قسمت‌ها</button>` : ''}<button type="button" onclick="delTitle('${x.id}')" class="text-red-400 px-1">حذف</button></td></tr>`).join('')}</tbody></table></div>`
    : `<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${list.map(x => `<div class="rounded-2xl border border-white/10 bg-[#14141C] overflow-hidden"><div class="h-36 bg-black/60 relative">${x.banner_url || x.poster_url ? `<img src="${x.banner_url || x.poster_url}" class="w-full h-full object-cover" />` : ''}${x.has_dubbed ? '<span class="absolute top-2 left-2 bg-emerald-600 px-2 py-0.5 rounded text-[10px] font-bold">دوبله</span>' : ''}${x.is_archived ? '<span class="absolute bottom-2 right-2 bg-amber-600 px-2 py-0.5 rounded text-[10px] font-bold">بایگانی</span>' : ''}</div><div class="p-3.5 space-y-2"><div class="font-bold text-sm truncate">${x.title_fa}</div><div class="text-[11px] text-gray-400">${toEn(x.release_year || '')} • IMDb ${toEn(x.imdb_rating || 0)} • ${toEn(x.views_count || 0)} بازدید</div><div class="flex gap-1.5 pt-1"><button type="button" onclick="openTitleModal('${x.id}','${x.type}')" class="flex-1 bg-white/10 py-1.5 rounded-lg text-xs">ویرایش</button>${x.type === 'series' ? `<button type="button" onclick="openSeries('${x.id}')" class="flex-1 bg-indigo-600 py-1.5 rounded-lg text-xs font-bold">فصل و قسمت</button>` : ''}<button type="button" onclick="toggleArchive('${x.id}',${!!x.is_archived})" class="bg-amber-600/25 text-amber-300 px-2 py-1.5 rounded-lg text-xs">${x.is_archived ? 'انتشار' : 'بایگانی'}</button><button type="button" onclick="delTitle('${x.id}')" class="bg-red-600/30 text-red-300 px-2 py-1.5 rounded-lg text-xs">حذف</button></div></div></div>`).join('')}</div>`;
  $('moviesList').innerHTML = mk(state.titles.filter(x => x.type === 'movie'));
  $('seriesList').innerHTML = mk(state.titles.filter(x => x.type === 'series'));
}

async function toggleArchive(id, cur) { await sb.from('titles').update({ is_archived: !cur }).eq('id', id); loadAll(); }

async function loadAll() {
  const [t, g, c, co] = await Promise.all([
    sb.from('titles').select('*, title_genres(genre_id)').order('last_content_update', { ascending: false }),
    sb.from('genres').select('*'), sb.from('categories').select('*').order('sort_order'), sb.from('countries').select('*').order('name_fa')
  ]);
  state.titles = t.data || []; state.genres = g.data || []; state.categories = c.data || []; state.countries = co.data || [];
  renderTitleLists();
  if (state.role !== 'admin') return;
  loadAdminExtras();
}
