function addVideoRow(q='1080p', f='mp4', u='') {
  $('videoRows').insertAdjacentHTML('beforeend', `<div class="grid grid-cols-12 gap-1.5 v-row"><select class="col-span-3 rounded bg-black/60 border border-white/10 p-1.5 text-xs v-q"><option ${q==='480p'?'selected':''}>480p</option><option ${q==='720p'?'selected':''}>720p</option><option ${q==='1080p'?'selected':''}>1080p</option><option ${q==='4K'?'selected':''}>4K</option></select><select class="col-span-3 rounded bg-black/60 border border-white/10 p-1.5 text-xs v-f"><option value="mp4" ${f==='mp4'?'selected':''}>MP4</option><option value="hls" ${f==='hls'?'selected':''}>HLS</option></select><input value="${u}" placeholder="https://.../movie.mp4" class="col-span-6 rounded bg-black/60 border border-white/10 p-1.5 text-xs v-u" dir="ltr" /></div>`);
}
function addSubRow(l='fa', u='') {
  $('subRows').insertAdjacentHTML('beforeend', `<div class="grid grid-cols-12 gap-1.5 s-row"><select class="col-span-3 rounded bg-black/60 border border-white/10 p-1.5 text-xs s-l"><option value="fa" ${l==='fa'?'selected':''}>فارسی</option><option value="en" ${l==='en'?'selected':''}>انگلیسی</option></select><input value="${u}" placeholder="https://.../sub.srt" class="col-span-9 rounded bg-black/60 border border-white/10 p-1.5 text-xs s-u" dir="ltr" /></div>`);
}
function toggleMovieLinks() { $('movieLinksBox').classList.toggle('hidden', $('tType').value !== 'movie'); }

async function openTitleModal(id = null) {
  state.editId = id;
  $('tCat').innerHTML = '<option value="">دسته‌بندی...</option>' + state.categories.map(c => `<option value="${c.id}">${c.name_fa}</option>`).join('');
  $('tCountry').innerHTML = '<option value="">کشور سازنده...</option>' + state.countries.map(c => `<option value="${c.id}">${c.name_fa}</option>`).join('');
  const item = id ? state.titles.find(x => x.id === id) : null;
  const gIds = item?.title_genres?.map(x => x.genre_id) || [];
  $('tGenresBox').innerHTML = state.genres.map(g => `<label class="text-xs bg-black/40 px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1"><input type="checkbox" class="g-chk" value="${g.id}" ${gIds.includes(g.id)?'checked':''}/>${g.name_fa}</label>`).join('');
  $('tType').value = item?.type || 'movie'; $('tCat').value = item?.category_id || ''; $('tCountry').value = item?.country_id || '';
  $('tFa').value = item?.title_fa || ''; $('tEn').value = item?.title_en || ''; $('tYear').value = item?.release_year || 2026;
  $('tImdb').value = item?.imdb_rating || 8.0; $('tTrailer').value = item?.trailer_url || ''; $('tPoster').value = item?.poster_url || '';
  $('tBanner').value = item?.banner_url || ''; $('tDesc').value = item?.description_fa || ''; $('tFeatured').checked = !!item?.is_featured;
  $('tPub').checked = item ? !!item.is_published : true; $('videoRows').innerHTML = ''; $('subRows').innerHTML = '';
  if (id && item?.type === 'movie') {
    const [vs, subRes] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    (vs.data || []).forEach(v => addVideoRow(v.quality, v.format, v.video_url));
    (subRes.data || []).forEach(s => addSubRow(s.language, s.subtitle_url));
  }
  if (!document.querySelectorAll('.v-row').length) addVideoRow();
  toggleMovieLinks(); $('titleModal').classList.remove('hidden');
}
function closeTitleModal() { $('titleModal').classList.add('hidden'); }

async function saveTitle() {
  const titleFa = $('tFa').value.trim(); if (!titleFa) return alert('نام فارسی الزامی است');
  const payload = {
    type: $('tType').value, category_id: $('tCat').value ? Number($('tCat').value) : null,
    country_id: $('tCountry').value ? Number($('tCountry').value) : null,
    title_fa: titleFa, title_en: $('tEn').value, release_year: Number($('tYear').value),
    imdb_rating: Number($('tImdb').value), trailer_url: $('tTrailer').value,
    poster_url: $('tPoster').value, banner_url: $('tBanner').value, description_fa: $('tDesc').value,
    is_featured: $('tFeatured').checked, is_published: $('tPub').checked
  };
  let tid = state.editId;
  if (tid) await sb.from('titles').update(payload).eq('id', tid);
  else { const { data, error } = await sb.from('titles').insert(payload).select().single(); if (error) return alert(error.message); tid = data.id; }
  await sb.from('title_genres').delete().eq('title_id', tid);
  const gSel = [...document.querySelectorAll('.g-chk:checked')].map(c => ({ title_id: tid, genre_id: Number(c.value) }));
  if (gSel.length) await sb.from('title_genres').insert(gSel);
  if (payload.type === 'movie') {
    await sb.from('video_sources').delete().eq('title_id', tid);
    const vList = [...document.querySelectorAll('.v-row')].map(r => ({ title_id: tid, quality: r.querySelector('.v-q').value, format: r.querySelector('.v-f').value, video_url: r.querySelector('.v-u').value.trim(), source_type: 'direct_link' })).filter(x => x.video_url);
    if (vList.length) await sb.from('video_sources').insert(vList);
    await sb.from('subtitles').delete().eq('title_id', tid);
    const sList = [...document.querySelectorAll('.s-row')].map(r => ({ title_id: tid, language: r.querySelector('.s-l').value, label: r.querySelector('.s-l').value === 'fa' ? 'فارسی' : 'English', subtitle_url: r.querySelector('.s-u').value.trim() })).filter(x => x.subtitle_url);
    if (sList.length) await sb.from('subtitles').insert(sList);
  }
  closeTitleModal(); loadAll();
}

async function delTitle(id) { if (confirm('حذف شود؟')) { await sb.from('titles').delete().eq('id', id); loadAll(); } }

function addEpVideoRow(q='1080p', f='mp4', u='') {
  $('epRows').insertAdjacentHTML('beforeend', `<div class="grid grid-cols-12 gap-1.5 ep-v-row"><select class="col-span-3 rounded bg-black/60 border border-white/10 p-1.5 text-xs ep-q"><option ${q==='480p'?'selected':''}>480p</option><option ${q==='720p'?'selected':''}>720p</option><option ${q==='1080p'?'selected':''}>1080p</option><option ${q==='4K'?'selected':''}>4K</option></select><select class="col-span-3 rounded bg-black/60 border border-white/10 p-1.5 text-xs ep-f"><option value="mp4">MP4</option><option value="hls">HLS</option></select><input value="${u}" placeholder="لینک پخش قسمت *" class="col-span-6 rounded bg-black/60 border border-white/10 p-1.5 text-xs ep-u" dir="ltr" /></div>`);
}

async function openSeries(id, keepSeasonId = null) {
  state.seriesId = id; const item = state.titles.find(x => x.id === id);
  $('seriesTitleName').innerText = 'فصل‌ها و قسمت‌ها: ' + (item?.title_fa || '');
  const { data } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
  const activeSid = keepSeasonId || (data?.[0]?.id || null); state.seasonId = activeSid;
  $('seasonsTabs').innerHTML = (data || []).map(s => `<div class="flex items-center gap-1"><button type="button" onclick="loadEps('${s.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold ${s.id === activeSid ? 'bg-red-600' : 'bg-white/10'}">${s.name_fa || 'فصل ' + s.season_number}</button><button type="button" onclick="delSeason('${s.id}')" class="text-xs text-red-400 px-1">×</button></div>`).join('');
  $('newSeasonNum').value = (data?.length ? Math.max(...data.map(x => x.season_number)) + 1 : 1);
  if (activeSid) await loadEps(activeSid); else $('episodesList').innerHTML = '<p class="text-xs text-gray-400">ابتدا یک فصل بسازید.</p>';
  $('epRows').innerHTML = ''; addEpVideoRow(); $('seriesModal').classList.remove('hidden');
}

async function addSeason() { const num = Number($('newSeasonNum').value) || 1; const { data } = await sb.from('seasons').insert({ title_id: state.seriesId, season_number: num, name_fa: 'فصل ' + num, name_en: 'Season ' + num }).select().single(); openSeries(state.seriesId, data?.id); }
async function delSeason(sid) { if (!confirm('حذف کل این فصل؟')) return; await sb.from('seasons').delete().eq('id', sid); openSeries(state.seriesId); }

async function loadEps(sid) {
  state.seasonId = sid;
  const { data } = await sb.from('episodes').select('*, video_sources(*)').eq('season_id', sid).order('episode_number');
  $('epNum').value = data?.length ? Math.max(...data.map(x => x.episode_number)) + 1 : 1;
  $('episodesList').innerHTML = (data || []).map(ep => `<div class="flex justify-between items-center bg-white/5 p-2.5 rounded-xl text-xs"><span>قسمت ${ep.episode_number}: ${ep.title_fa} (${(ep.video_sources || []).map(v => v.quality).join(' / ')})</span><button type="button" onclick="delEp('${ep.id}')" class="text-red-400">حذف</button></div>`).join('') || '<p class="text-xs text-gray-400">هنوز قسمتی نیست.</p>';
}
async function delEp(eid) { await sb.from('episodes').delete().eq('id', eid); loadEps(state.seasonId); }

async function addEpisode() {
  if (!state.seasonId) return alert('ابتدا یک فصل بسازید');
  const vList = [...document.querySelectorAll('.ep-v-row')].map(r => ({ quality: r.querySelector('.ep-q').value, format: r.querySelector('.ep-f').value, video_url: r.querySelector('.ep-u').value.trim(), source_type: 'direct_link' })).filter(x => x.video_url);
  if (!vList.length) return alert('حداقل یک لینک پخش وارد کنید');
  const num = Number($('epNum').value) || 1;
  const { data: ep, error } = await sb.from('episodes').insert({ season_id: state.seasonId, episode_number: num, title_fa: $('epTitle').value.trim() || ('قسمت ' + num) }).select().single();
  if (error) return alert(error.message);
  await sb.from('video_sources').insert(vList.map(v => ({ ...v, episode_id: ep.id })));
  const sub = $('epSub').value.trim(); if (sub) await sb.from('subtitles').insert({ episode_id: ep.id, language: 'fa', label: 'فارسی', subtitle_url: sub });
  $('epTitle').value = ''; $('epSub').value = ''; $('epRows').innerHTML = ''; addEpVideoRow();
  openSeries(state.seriesId, state.seasonId);
}

async function addBulkEpisodes() {
  if (!state.seasonId) return alert('ابتدا یک فصل بسازید');
  const lines = $('bulkEpsBox').value.split('\n').map(x => x.trim()).filter(Boolean);
  if (!lines.length) return alert('لینک قسمت‌ها را خط به خط وارد کنید');
  let num = Number($('epNum').value) || 1;
  for (const url of lines) {
    const { data: ep } = await sb.from('episodes').insert({ season_id: state.seasonId, episode_number: num, title_fa: 'قسمت ' + num }).select().single();
    if (ep) await sb.from('video_sources').insert({ episode_id: ep.id, quality: '1080p', video_url: url, source_type: 'direct_link', format: url.includes('.m3u8') ? 'hls' : 'mp4' });
    num++;
  }
  $('bulkEpsBox').value = ''; alert(lines.length + ' قسمت اضافه شد!'); openSeries(state.seriesId, state.seasonId);
}

init();
