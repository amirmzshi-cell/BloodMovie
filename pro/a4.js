async function loadComments(tid) {
  const { data } = await sb.from('comments').select('*').eq('title_id', tid).order('created_at', { ascending: false });
  $('dComments').innerHTML = (data || []).map(cm => `
    <div class="p-3 rounded-2xl ${glassCls()} space-y-1.5">
      <div class="flex justify-between items-center text-[11px]"><b class="text-amber-300">${cm.author_name}</b><span class="text-gray-400">${new Date(cm.created_at).toLocaleDateString('fa-IR')}</span></div>
      <p class="text-xs text-gray-200 leading-5">${cm.body}</p>
      <div class="flex gap-3 pt-1 text-xs">
        <button onclick="voteComment('${cm.id}',1)" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300">پسند <span id="lk-${cm.id}">${cm.likes_count || 0}</span></button>
        <button onclick="voteComment('${cm.id}',-1)" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300">ناپسند <span id="dl-${cm.id}">${cm.dislikes_count || 0}</span></button>
      </div>
    </div>`).join('') || '<div class="text-xs text-gray-400">اولین نظر را شما بنویسید!</div>';
}

async function postComment() {
  const body = $('cBody').value.trim(); if (!body) return alert('متن نظر را بنویسید');
  const author = $('cAuthor').value.trim() || S.prof?.full_name || S.user?.email?.split('@')[0] || 'کاربر';
  const { error } = await sb.from('comments').insert({ title_id: S.curTitle.id, user_id: S.user?.id || null, author_name: author, body });
  if (error) return alert(error.message);
  $('cBody').value = ''; loadComments(S.curTitle.id);
}

async function voteComment(cid, val) {
  const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: val });
  if (data?.[0]) { $('lk-' + cid).innerText = data[0].likes_count; $('dl-' + cid).innerText = data[0].dislikes_count; }
}

const audLabel = (a) => a === 'dubbed' ? 'دوبله فارسی' : a === 'original' ? 'زبان اصلی' : 'زیرنویس فارسی';

function renderMovieSources() {
  const list = S.curAudio === 'all' ? S.activeSrcs : S.activeSrcs.filter(s => (s.audio_type || 'subbed') === S.curAudio);
  $('dSourcesBox').innerHTML = list.length ? list.map((s, idx) => {
    const rIdx = S.activeSrcs.indexOf(s);
    const dlUrl = s.download_url || s.video_url;
    return `<div class="p-3 rounded-2xl ${glassCls()} flex flex-wrap items-center justify-between gap-2">
      <div><span class="text-xs font-extrabold">${s.quality}</span> <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-amber-300">${s.release_type || 'WEB-DL'}</span> <span class="text-[10px] text-emerald-300">${audLabel(s.audio_type)}</span></div>
      <div class="flex gap-1.5">
        <button onclick="checkGate(()=>startPlayer(null,S.activeSrcs,S.activeSubs,${rIdx}))" style="background:var(--p)" class="px-3 py-1.5 rounded-xl text-[11px] font-bold">پخش</button>
        <button onclick="checkGate(()=>openExternal('${s.video_url}','mx'))" class="px-2.5 py-1.5 rounded-xl bg-indigo-600/40 text-indigo-200 text-[11px] font-bold">MX</button>
        <button onclick="checkGate(()=>downloadDirect('${dlUrl}','${(S.curTitle.title_en || 'BloodMovie').replace(/\s+/g,'_')}_${s.quality}.mp4'))" class="px-2.5 py-1.5 rounded-xl bg-emerald-600/35 text-emerald-200 text-[11px] font-bold">دانلود</button>
      </div>
    </div>`;
  }).join('') : '<div class="text-xs text-gray-400">لینکی برای این گروه صوتی ثبت نشده است.</div>';
}

async function openTitle(id) {
  S.curTitle = S.titles.find(x => x.id === id); if (!S.curTitle) return;
  $('dBg').src = S.curTitle.banner_url || S.curTitle.poster_url || ''; $('dPoster').src = S.curTitle.poster_url || S.curTitle.banner_url || '';
  $('dName').innerText = tName(S.curTitle);
  const co = S.countries.find(c => c.id === S.curTitle.country_id);
  $('dMeta').innerText = `★ ${S.curTitle.imdb_rating || 0} • ${S.curTitle.release_year || ''}${co ? ' • ' + co.name_fa : ''}${S.curTitle.duration_minutes ? ' • ' + S.curTitle.duration_minutes + ' دقیقه' : ''} • ${S.curTitle.age_rating || 'PG-13'}`;
  $('dDesc').innerText = S.curTitle.description_fa || '';
  $('dCastBox').innerHTML = `${S.curTitle.director_fa ? `<div><b class="text-gray-400">کارگردان:</b> ${S.curTitle.director_fa}</div>` : ''}${S.curTitle.cast_list ? `<div><b class="text-gray-400">بازیگران:</b> ${S.curTitle.cast_list}</div>` : ''}`;
  const gal = S.curTitle.gallery_urls || [];
  $('dGalleryBox').innerHTML = gal.length ? `<h4 class="text-xs font-bold text-gray-300">گالری تصاویر</h4><div class="flex gap-2 overflow-x-auto no-scrollbar">${gal.map(u => `<img onclick="$('lbImg').src='${u}';$('lightboxModal').classList.remove('hidden')" src="${u}" class="w-36 h-24 object-cover rounded-xl cursor-pointer ring-1 ring-white/15 shrink-0" />`).join('')}</div>` : '';

  const gIds = S.tg.filter(x => x.title_id === id).map(x => x.genre_id);
  $('dGenres').innerHTML = S.genres.filter(g => gIds.includes(g.id)).map(g => `<span class="px-2.5 py-1 rounded-full bg-white/10 text-[11px]">${g.name_fa}</span>`).join('');
  $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? 'حذف از لیست' : '+ لیست من';
  $('dTrailerBtn').classList.toggle('hidden', !S.curTitle.trailer_url);
  if (S.curTitle.trailer_url) $('dTrailerBtn').onclick = () => startPlayer(null, [{ quality: 'Trailer', video_url: S.curTitle.trailer_url }], []);

  $('dSeasons').innerHTML = ''; $('dEpisodes').innerHTML = ''; $('dSourcesBox').innerHTML = ''; $('dAudioTabs').classList.add('hidden');
  renderSimilar(id, gIds); loadComments(id);
  sb.from('title_updates').select('*').eq('title_id', id).order('created_at', { ascending: false }).limit(5).then(({ data }) => {
    $('dUpdatesBox').innerHTML = (data || []).length ? `<div class="p-3 rounded-2xl ${glassCls()} space-y-1"><div class="text-xs font-bold text-amber-300">تاریخچه بروزرسانی‌ها</div>${data.map(u => `<div class="text-[11px] text-gray-300">• ${u.note_fa} (${new Date(u.created_at).toLocaleDateString('fa-IR')})</div>`).join('')}</div>` : '';
  });
  $('detailModal').scrollTop = 0; $('detailModal').classList.remove('hidden');

  if (S.curTitle.type === 'movie') {
    const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    S.activeSrcs = vs || []; S.activeSubs = sub || []; S.curAudio = 'all';
    if (S.activeSrcs.length) { $('dAudioTabs').classList.remove('hidden'); renderMovieSources(); }
  } else {
    const { data: se } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
    $('dSeasons').innerHTML = (se || []).map((s, i) => `<button onclick="loadSeasonEps('${s.id}', this)" class="s-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${i === 0 ? 'text-white' : 'bg-white/10'}" style="${i === 0 ? 'background:var(--p)' : ''}">${s.name_fa || 'فصل ' + s.season_number}</button>`).join('');
    if (se?.[0]) loadSeasonEps(se[0].id);
  }
}

async function loadSeasonEps(sid, btn) {
  if (btn) { document.querySelectorAll('.s-tab').forEach(b => { b.style.background = ''; b.classList.add('bg-white/10'); }); btn.style.background = 'var(--p)'; btn.classList.remove('bg-white/10'); }
  const { data } = await sb.from('episodes').select('*, video_sources(*), subtitles(*)').eq('season_id', sid).order('episode_number');
  S.curEps = data || [];
  $('dEpisodes').innerHTML = S.curEps.map((ep, idx) => `
    <div class="p-3 rounded-2xl space-y-2 ${glassCls()}">
      <div class="text-xs font-bold">قسمت ${ep.episode_number}: ${ep.title_fa}</div>
      <div class="flex flex-wrap gap-1.5">${(ep.video_sources || []).map((v, vi) => `
        <button onclick="checkGate(()=>playEpIdx(${idx},${vi}))" style="background:var(--p)" class="px-2.5 py-1 rounded-lg text-[10px] font-bold">پخش ${v.quality} ${v.audio_type === 'dubbed' ? '(دوبله)' : ''}</button>
        <button onclick="checkGate(()=>openExternal('${v.video_url}','mx'))" class="px-2 py-1 rounded-lg bg-indigo-600/40 text-[10px]">MX</button>
        <button onclick="checkGate(()=>downloadDirect('${v.download_url || v.video_url}','Ep${ep.episode_number}_${v.quality}.mp4'))" class="px-2 py-1 rounded-lg bg-emerald-600/35 text-[10px]">دانلود</button>
      `).join('')}</div>
    </div>`).join('');
}

function playEpIdx(idx, srcIdx = 0) { S.curEpIdx = idx; const ep = S.curEps[idx]; if (ep) startPlayer(ep.id, ep.video_sources || [], ep.subtitles || [], srcIdx); }
function openExternal(url, mode = 'mx') { if (!url) return; if (window.BloodNative?.openPlayer) window.BloodNative.openPlayer(url, mode); else if (mode === 'mx') window.location.href = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=${url.startsWith('https') ? 'https' : 'http'};package=com.mxtech.videoplayer.ad;type=video/*;end`; else window.open(url, '_blank'); }
function downloadDirect(url, name) { if (!url) return; if (window.BloodNative?.downloadFile) window.BloodNative.downloadFile(url, name); else { const a = document.createElement('a'); a.href = url; a.download = name; a.target = '_blank'; a.click(); } }
async function toggleFav() { if (!S.user) { openGateModal('auth'); return; } const id = S.curTitle.id; if (S.favs.some(f => f.title_id === id)) await sb.from('favorites').delete().eq('user_id', S.user.id).eq('title_id', id); else await sb.from('favorites').insert({ user_id: S.user.id, title_id: id }); await loadUserData(); $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? 'حذف از لیست' : '+ لیست من'; renderListTab(); }

function parseSub(raw) { const toS = (t) => { const p = t.replace(',', '.').trim().split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }; return raw.replace(/\r/g, '').split('\n\n').map(b => { const l = b.split('\n').filter(Boolean), i = l.findIndex(x => x.includes('-->')); if (i === -1) return null; const [a, z] = l[i].split('-->'); return { s: toS(a), e: toS(z), t: l.slice(i + 1).join('\n') }; }).filter(Boolean); }
function loadSub(idx) { if (idx === -1) { S.cues = []; $('subBox').classList.add('hidden'); return; } const u = S.activeSubs[idx]?.subtitle_url; if (u) fetch(u).then(r => r.text()).then(txt => S.cues = parseSub(txt)).catch(() => {}); }
function setSubStyle(sz, col) { if (sz) S.subSize = sz; if (col) S.subColor = col; $('subBox').style.fontSize = S.subSize + 'px'; $('subBox').style.color = S.subColor; }

async function startPlayer(epId, srcs, subs, startIdx = 0) {
  if (!srcs.length) return; if (!epId) S.curEpIdx = -1;
  S.curEp = epId; S.activeSrcs = srcs; S.activeSubs = subs; S.cues = []; S.lastSave = 0;
  sb.rpc('increment_title_view', { p_title_id: S.curTitle.id });
  const lh = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]').filter(x => x.id !== S.curTitle.id);
  lh.unshift({ id: S.curTitle.id, epId }); localStorage.setItem('blad_guest_hist', JSON.stringify(lh.slice(0, 12)));
  $('playerModal').classList.remove('hidden');
  $('qualBtns').innerHTML = srcs.map((s, i) => `<button onclick="playSrc(${i})" class="px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-bold">${s.quality} ${s.audio_type === 'dubbed' ? 'دوبله' : ''}</button>`).join('');
  $('subBtns').innerHTML = subs.length ? `<button onclick="loadSub(-1)" class="px-2 py-1 rounded bg-white/10 text-[10px]">زیرنویس خاموش</button>` + subs.map((s, i) => `<button onclick="loadSub(${i})" class="px-2 py-1 rounded bg-amber-500/20 text-amber-300 text-[10px]">${s.label || s.language}</button>`).join('') : '';
  $('pNextEpBtn').classList.toggle('hidden', !(S.curEpIdx >= 0 && S.curEpIdx + 1 < S.curEps.length));
  $('pNextEpBtn').onclick = () => playEpIdx(S.curEpIdx + 1);
  playSrc(startIdx); if (subs[0]) loadSub(0);
  if (S.user) {
    let q = sb.from('watch_history').select('progress_seconds').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
    q = epId ? q.eq('episode_id', epId) : q.is('episode_id', null);
    const { data } = await q.maybeSingle(); if (data?.progress_seconds) $('vid').currentTime = data.progress_seconds;
  }
}

function playSrc(idx) {
  const s = S.activeSrcs[idx] || S.activeSrcs[0], url = s.video_url, v = $('vid'), t = v.currentTime || 0;
  S.curUrl = url || ''; $('pMxBtn').onclick = () => openExternal(S.curUrl, 'mx');
  $('pDlBtn').onclick = () => downloadDirect(s.download_url || S.curUrl, (S.curTitle?.title_en || 'video') + '.mp4');
  if (hls) { hls.destroy(); hls = null; }
  if (url.includes('.m3u8') && window.Hls && Hls.isSupported()) { hls = new Hls(); hls.loadSource(url); hls.attachMedia(v); } else { v.src = url; }
  v.currentTime = t; v.play().catch(() => {});
}
async function toggleLandscape() { try { const el = $('playerModal'); if (!document.fullscreenElement) { await el.requestFullscreen(); if (screen.orientation?.lock) await screen.orientation.lock('landscape'); } else { await document.exitFullscreen(); } } catch (e) {} }
function onVidTime() {
  const v = $('vid'), t = v.currentTime, cue = S.cues.find(c => t >= c.s && t <= c.e);
  $('subBox').innerText = cue ? cue.t : ''; $('subBox').classList.toggle('hidden', !cue);
  if (S.user && Math.abs(t - S.lastSave) >= 8) {
    S.lastSave = t; let q = sb.from('watch_history').select('id').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
    q = S.curEp ? q.eq('episode_id', S.curEp) : q.is('episode_id', null);
    q.maybeSingle().then(({ data }) => {
      const p = { progress_seconds: Math.floor(t), duration_seconds: Math.floor(v.duration || 0), updated_at: new Date().toISOString() };
      if (data) sb.from('watch_history').update(p).eq('id', data.id); else sb.from('watch_history').insert({ user_id: S.user.id, title_id: S.curTitle.id, episode_id: S.curEp, ...p });
    });
  }
}
function closePlayer() { $('vid').pause(); if (hls) hls.destroy(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('playerModal').classList.add('hidden'); }
boot();
