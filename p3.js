function srcRowHtml(cls, a='subbed', q='1080p', r='WEB-DL', f='mp4', u='', d='') {
  return `<div class="grid grid-cols-12 gap-1 bg-black/40 p-2 rounded-xl ${cls}">
    <select class="col-span-4 rounded bg-black/70 border border-white/10 p-1 text-[11px] r-a"><option value="dubbed" ${a==='dubbed'?'selected':''}>دوبله فارسی</option><option value="subbed" ${a==='subbed'?'selected':''}>زیرنویس</option><option value="original" ${a==='original'?'selected':''}>اورجینال</option></select>
    <select class="col-span-3 rounded bg-black/70 border border-white/10 p-1 text-[11px] r-q"><option ${q==='480p'?'selected':''}>480p</option><option ${q==='720p'?'selected':''}>720p</option><option ${q==='1080p'?'selected':''}>1080p</option><option ${q==='4K'?'selected':''}>4K</option></select>
    <select class="col-span-3 rounded bg-black/70 border border-white/10 p-1 text-[11px] r-r"><option ${r==='BluRay'?'selected':''}>BluRay</option><option ${r==='WEB-DL'?'selected':''}>WEB-DL</option><option ${r==='HDRip'?'selected':''}>HDRip</option><option value="CAM" ${r==='CAM'?'selected':''}>پرده‌ای CAM</option><option ${r==='HDTS'?'selected':''}>HDTS</option><option ${r==='DVDRip'?'selected':''}>DVDRip</option></select>
    <select class="col-span-2 rounded bg-black/70 border border-white/10 p-1 text-[11px] r-f"><option value="mp4" ${f==='mp4'?'selected':''}>MP4</option><option value="hls" ${f==='hls'?'selected':''}>HLS</option></select>
    <input value="${u}" placeholder="لینک پخش مستقیم *" class="col-span-6 rounded bg-black/70 border border-white/10 p-1.5 text-[11px] r-u" dir="ltr" />
    <input value="${d}" placeholder="لینک دانلود (اختیاری)" class="col-span-6 rounded bg-black/70 border border-white/10 p-1.5 text-[11px] r-d" dir="ltr" />
  </div>`;
}
function addVideoRow(a,q,r,f,u,d) { $('videoRows').insertAdjacentHTML('beforeend', srcRowHtml('v-row',a,q,r,f,u,d)); }
function addEpVideoRow(a,q,r,f,u,d) { $('epRows').insertAdjacentHTML('beforeend', srcRowHtml('ep-v-row',a,q,r,f,u,d)); }
function addSubRow(l='fa', u='') { $('subRows').insertAdjacentHTML('beforeend', `<div class="grid grid-cols-12 gap-1.5 s-row"><select class="col-span-3 rounded bg-black/60 border border-white/10 p-1.5 text-xs s-l"><option value="fa" ${l==='fa'?'selected':''}>فارسی</option><option value="en" ${l==='en'?'selected':''}>انگلیسی</option></select><input value="${u}" placeholder="https://.../sub.srt" class="col-span-9 rounded bg-black/60 border border-white/10 p-1.5 text-xs s-u" dir="ltr" /></div>`); }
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
  $('tImdb').value = item?.imdb_rating || 8.0; $('tDur').value = item?.duration_minutes || 120; $('tAge').value = item?.age_rating || 'PG-13';
  $('tDirector').value = item?.director_fa || ''; $('tCast').value = item?.cast_list || '';
  $('tTrailer').value = item?.trailer_url || ''; $('tPoster').value = item?.poster_url || ''; $('tBanner').value = item?.banner_url || '';
  $('tGallery').value = (item?.gallery_urls || []).join('\n'); $('tDesc').value = item?.description_fa || '';
  $('tUpdNote').value = item?.update_note_fa || ''; $('tBump').checked = !id;
  $('tDub').checked = !!item?.has_dubbed; $('tSub').checked = !!item?.has_subbed; $('tOrig').checked = item ? !!item.has_original : true;
  $('tFeatured').checked = !!item?.is_featured; $('tPub').checked = item ? !!item.is_published : true;
  $('videoRows').innerHTML = ''; $('subRows').innerHTML = '';
  if (id && item?.type === 'movie') {
    const [vs, subRes] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    (vs.data || []).forEach(v => addVideoRow(v.audio_type, v.quality, v.release_type, v.format, v.video_url, v.download_url));
    (subRes.data || []).forEach(s => addSubRow(s.language, s.subtitle_url));
  }
  if (!document.querySelectorAll('.v-row').length) addVideoRow();
  toggleMovieLinks(); $('titleModal').classList.remove('hidden');
}
function closeTitleModal() { $('titleModal').classList.add('hidden'); }

function readRows(sel) {
  return [...document.querySelectorAll(sel)].map(r => ({
    audio_type: r.querySelector('.r-a').value, quality: r.querySelector('.r-q').value,
    release_type: r.querySelector('.r-r').value, format: r.querySelector('.r-f').value,
    video_url: r.querySelector('.r-u').value.trim(), download_url: r.querySelector('.r-d').value.trim(), source_type: 'direct_link'
  })).filter(x => x.video_url);
}

async function saveTitle() {
  const titleFa = $('tFa').value.trim(); if (!titleFa) return alert('نام فارسی الزامی است');
  const vList = $('tType').value === 'movie' ? readRows('.v-row') : [];
  const updNote = $('tUpdNote').value.trim();
  const payload = {
    type: $('tType').value, category_id: $('tCat').value ? Number($('tCat').value) : null,
    country_id: $('tCountry').value ? Number($('tCountry').value) : null,
    title_fa: titleFa, title_en: $('tEn').value, release_year: Number($('tYear').value),
    imdb_rating: Number($('tImdb').value), duration_minutes: Number($('tDur').value) || 0, age_rating: $('tAge').value,
    director_fa: $('tDirector').value, cast_list: $('tCast').value, trailer_url: $('tTrailer').value,
    poster_url: $('tPoster').value, banner_url: $('tBanner').value,
    gallery_urls: $('tGallery').value.split(/[\n,]+/).map(x => x.trim()).filter(Boolean),
    description_fa: $('tDesc').value, update_note_fa: updNote,
    has_dubbed: $('tDub').checked || vList.some(v => v.audio_type === 'dubbed'),
    has_subbed: $('tSub').checked || vList.some(v => v.audio_type === 'subbed'),
    has_original: $('tOrig').checked || vList.some(v => v.audio_type === 'original'),
    is_featured: $('tFeatured').checked, is_published: $('tPub').checked
  };
  if ($('tBump').checked || !state.editId) payload.last_content_update = new Date().toISOString();
  let tid = state.editId;
  if (tid) await sb.from('titles').update(payload).eq('id', tid);
  else { const { data, error } = await sb.from('titles').insert(payload).select().single(); if (error) return alert(error.message); tid = data.id; }
  if (updNote && $('tBump').checked) await sb.from('title_updates').insert({ title_id: tid, note_fa: updNote });
  await sb.from('title_genres').delete().eq('title_id', tid);
  const gSel = [...document.querySelectorAll('.g-chk:checked')].map(c => ({ title_id: tid, genre_id: Number(c.value) }));
  if (gSel.length) await sb.from('title_genres').insert(gSel);
  if (payload.type === 'movie') {
    await sb.from('video_sources').delete().eq('title_id', tid);
    if (vList.length) await sb.from('video_sources').insert(vList.map(v => ({ ...v, title_id: tid })));
    await sb.from('subtitles').delete().eq('title_id', tid);
    const sList = [...document.querySelectorAll('.s-row')].map(r => ({ title_id: tid, language: r.querySelector('.s-l').value, label: r.querySelector('.s-l').value === 'fa' ? 'فارسی' : 'English', subtitle_url: r.querySelector('.s-u').value.trim() })).filter(x => x.subtitle_url);
    if (sList.length) await sb.from('subtitles').insert(sList);
  }
  closeTitleModal(); loadAll();
}

async function delTitle(id) { if (confirm('حذف شود؟')) { await sb.from('titles').delete().eq('id', id); loadAll(); } }

async function openSeries(id, keepSeasonId = null) {
  state.seriesId = id; const item = state.titles.find(x => x.id === id);
  $('seriesTitleName').innerText = 'فصل و قسمت‌ها: ' + (item?.title_fa || '');
  const { data } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
  const activeSid = keepSeasonId || (data?.[0]?.id || null); state.seasonId = activeSid;
  $('seasonsTabs').innerHTML = (data || []).map(s => `<div class="flex items-center gap-1"><button type="button" onclick="loadEps('${s.id}')" class="px-3 py-1.5 rounded-lg text-xs font-bold ${s.id === activeSid ? 'bg-red-600' : 'bg-white/10'}">${s.name_fa || 'فصل ' + s.season_number}</button><button type="button" onclick="delSeason('${s.id}')" class="text-xs text-red-400 px-1">×</button></div>`).join('');
  $('newSeasonNum').value = (data?.length ? Math.max(...data.map(x => x.season_number)) + 1 : 1);
  if (activeSid) await loadEps(activeSid); else $('episodesList').innerHTML = '<p class="text-xs text-gray-400">ابتدا یک فصل بسازید.</p>';
  $('epEditId').value = ''; $('epRows').innerHTML = ''; addEpVideoRow(); $('seriesModal').classList.remove('hidden');
}

async function addSeason() { const num = Number($('newSeasonNum').value) || 1; const { data } = await sb.from('seasons').insert({ title_id: state.seriesId, season_number: num, name_fa: 'فصل ' + num, name_en: 'Season ' + num }).select().single(); openSeries(state.seriesId, data?.id); }
async function delSeason(sid) { if (!confirm('حذف کل این فصل؟')) return; await sb.from('seasons').delete().eq('id', sid); openSeries(state.seriesId); }

async function loadEps(sid) {
  state.seasonId = sid;
  const { data } = await sb.from('episodes').select('*, video_sources(*), subtitles(*)').eq('season_id', sid).order('episode_number');
  state.eps = data || [];
  $('epNum').value = state.eps.length ? Math.max(...state.eps.map(x => x.episode_number)) + 1 : 1;
  $('episodesList').innerHTML = state.eps.map((ep, i) => `
    <div class="flex justify-between items-center bg-white/5 p-2.5 rounded-xl text-xs gap-2">
      <div class="truncate"><b>قسمت ${ep.episode_number}:</b> ${ep.title_fa} <span class="text-gray-400">(${(ep.video_sources || []).length} لینک)</span></div>
      <div class="flex gap-1 shrink-0">
        <button type="button" onclick="moveEp(${i},-1)" class="bg-white/10 px-1.5 py-1 rounded">▲</button>
        <button type="button" onclick="moveEp(${i},1)" class="bg-white/10 px-1.5 py-1 rounded">▼</button>
        <button type="button" onclick="editEp('${ep.id}')" class="bg-indigo-600/40 px-2 py-1 rounded">ویرایش</button>
        <button type="button" onclick="delEp('${ep.id}')" class="text-red-400 px-1">حذف</button>
      </div>
    </div>`).join('') || '<p class="text-xs text-gray-400">هنوز قسمتی نیست.</p>';
}

function editEp(eid) {
  const ep = state.eps.find(x => x.id === eid); if (!ep) return;
  $('epEditId').value = ep.id; $('epNum').value = ep.episode_number; $('epTitle').value = ep.title_fa || '';
  $('epSub').value = ep.subtitles?.[0]?.subtitle_url || ''; $('epRows').innerHTML = '';
  (ep.video_sources || []).forEach(v => addEpVideoRow(v.audio_type, v.quality, v.release_type, v.format, v.video_url, v.download_url));
  if (!(ep.video_sources || []).length) addEpVideoRow();
}

async function moveEp(idx, dir) {
  const a = state.eps[idx], b = state.eps[idx + dir]; if (!a || !b) return;
  await Promise.all([sb.from('episodes').update({ episode_number: b.episode_number }).eq('id', a.id), sb.from('episodes').update({ episode_number: a.episode_number }).eq('id', b.id)]);
  loadEps(state.seasonId);
}
async function delEp(eid) { await sb.from('episodes').delete().eq('id', eid); loadEps(state.seasonId); }

async function addEpisode() {
  if (!state.seasonId) return alert('ابتدا یک فصل بسازید');
  const vList = readRows('.ep-v-row'); if (!vList.length) return alert('حداقل یک لینک پخش وارد کنید');
  const num = Number($('epNum').value) || 1, editId = $('epEditId').value;
  let eid = editId;
  const epPayload = { season_id: state.seasonId, episode_number: num, title_fa: $('epTitle').value.trim() || ('قسمت ' + num) };
  if (editId) await sb.from('episodes').update(epPayload).eq('id', editId);
  else { const { data, error } = await sb.from('episodes').insert(epPayload).select().single(); if (error) return alert(error.message); eid = data.id; }
  await sb.from('video_sources').delete().eq('episode_id', eid);
  await sb.from('video_sources').insert(vList.map(v => ({ ...v, episode_id: eid })));
  await sb.from('subtitles').delete().eq('episode_id', eid);
  const sub = $('epSub').value.trim(); if (sub) await sb.from('subtitles').insert({ episode_id: eid, language: 'fa', label: 'فارسی', subtitle_url: sub });
  if (vList.some(v => v.audio_type === 'dubbed')) await sb.from('titles').update({ has_dubbed: true }).eq('id', state.seriesId);
  $('epEditId').value = ''; $('epTitle').value = ''; $('epSub').value = ''; $('epRows').innerHTML = ''; addEpVideoRow();
  openSeries(state.seriesId, state.seasonId);
}

async function addBulkEpisodes() {
  if (!state.seasonId) return alert('ابتدا یک فصل بسازید');
  const lines = $('bulkEpsBox').value.split('\n').map(x => x.trim()).filter(Boolean); if (!lines.length) return alert('لینک‌ها را خط به خط بنویسید');
  let num = Number($('epNum').value) || 1;
  const aud = $('bulkAudio').value, rel = $('bulkRel').value;
  for (const url of lines) {
    const { data: ep } = await sb.from('episodes').insert({ season_id: state.seasonId, episode_number: num, title_fa: 'قسمت ' + num }).select().single();
    if (ep) await sb.from('video_sources').insert({ episode_id: ep.id, audio_type: aud, quality: '1080p', release_type: rel, video_url: url, source_type: 'direct_link', format: url.includes('.m3u8') ? 'hls' : 'mp4' });
    num++;
  }
  if (aud === 'dubbed') await sb.from('titles').update({ has_dubbed: true }).eq('id', state.seriesId);
  $('bulkEpsBox').value = ''; alert(lines.length + ' قسمت اضافه شد!'); openSeries(state.seriesId, state.seasonId);
}
init();
