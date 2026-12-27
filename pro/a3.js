function renderSimilar(id, gIds) {
  const sims = S.titles.filter(x => x.id !== id).map(x => {
    const xG = S.tg.filter(g => g.title_id === x.id).map(g => g.genre_id);
    let sc = xG.filter(g => gIds.includes(g)).length * 3 + (x.type === S.curTitle.type ? 1 : 0) + (x.country_id && x.country_id === S.curTitle.country_id ? 1 : 0);
    return { x, sc };
  }).sort((a, b) => b.sc - a.sc).slice(0, 8).map(s => s.x);
  $('dSimilar').innerHTML = sims.length ? `<h3 class="font-extrabold text-sm pt-2">🎯 عناوین مشابه</h3><div class="flex gap-3 overflow-x-auto no-scrollbar pb-2">${sims.map(x => cardHtml(x)).join('')}</div>` : '';
}

async function loadComments(tid) {
  const { data } = await sb.from('comments').select('*').eq('title_id', tid).order('created_at', { ascending: false });
  $('dComments').innerHTML = (data || []).map(cm => `
    <div class="p-3 rounded-2xl ${glassCls()} space-y-1.5">
      <div class="flex justify-between items-center text-[11px]"><b class="text-amber-300">${cm.author_name}</b><span class="text-gray-400">${new Date(cm.created_at).toLocaleDateString('fa-IR')}</span></div>
      <p class="text-xs text-gray-200 leading-5">${cm.body}</p>
      <div class="flex gap-3 pt-1 text-xs">
        <button onclick="voteComment('${cm.id}', 1)" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300">👍 <span id="lk-${cm.id}">${cm.likes_count || 0}</span></button>
        <button onclick="voteComment('${cm.id}', -1)" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300">👎 <span id="dl-${cm.id}">${cm.dislikes_count || 0}</span></button>
      </div>
    </div>`).join('') || '<div class="text-xs text-gray-400">هنوز نظری ثبت نشده؛ اولین نفر باشید!</div>';
}

async function postComment() {
  const body = $('cBody').value.trim(); if (!body) return alert('متن نظر را بنویسید');
  const author = $('cAuthor').value.trim() || (S.user?.email?.split('@')[0]) || 'کاربر';
  const { error } = await sb.from('comments').insert({ title_id: S.curTitle.id, user_id: S.user?.id || null, author_name: author, body });
  if (error) return alert(error.message);
  $('cBody').value = ''; loadComments(S.curTitle.id);
}

async function voteComment(cid, val) {
  const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: val });
  if (data?.[0]) { $('lk-' + cid).innerText = data[0].likes_count; $('dl-' + cid).innerText = data[0].dislikes_count; }
}

async function openTitle(id) {
  S.curTitle = S.titles.find(x => x.id === id); if (!S.curTitle) return;
  $('dBg').src = S.curTitle.banner_url || S.curTitle.poster_url || ''; $('dPoster').src = S.curTitle.poster_url || S.curTitle.banner_url || '';
  $('dName').innerText = tName(S.curTitle);
  const co = S.countries.find(c => c.id === S.curTitle.country_id);
  $('dMeta').innerText = `★ ${S.curTitle.imdb_rating || 0} • ${S.curTitle.release_year || ''}${co ? ' • ' + co.name_fa : ''}`;
  $('dDesc').innerText = S.curTitle.description_fa || '';
  const gIds = S.tg.filter(x => x.title_id === id).map(x => x.genre_id);
  $('dGenres').innerHTML = S.genres.filter(g => gIds.includes(g.id)).map(g => `<span class="px-2.5 py-1 rounded-full bg-white/10 text-[11px]">${g.name_fa}</span>`).join('');
  $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? '❤️' : '🤍';
  $('dTrailerBtn').classList.toggle('hidden', !S.curTitle.trailer_url);
  if (S.curTitle.trailer_url) $('dTrailerBtn').onclick = () => startPlayer(null, [{ quality: 'Trailer', video_url: S.curTitle.trailer_url }], []);
  $('dSeasons').innerHTML = ''; $('dEpisodes').innerHTML = ''; $('dPlayBtn').classList.add('hidden'); $('dMxBtn').classList.add('hidden');
  renderSimilar(id, gIds); loadComments(id);
  $('detailModal').scrollTop = 0; $('detailModal').classList.remove('hidden');

  if (S.curTitle.type === 'movie') {
    const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    S.activeSrcs = vs || []; S.activeSubs = sub || [];
    if (S.activeSrcs.length) {
      $('dPlayBtn').classList.remove('hidden'); $('dPlayBtn').onclick = () => startPlayer(null, S.activeSrcs, S.activeSubs);
      $('dMxBtn').classList.remove('hidden'); $('dMxBtn').onclick = () => openExternal(S.activeSrcs[0].video_url, 'mx');
    }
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
    <div class="p-3 rounded-2xl flex justify-between items-center ${glassCls()}">
      <div onclick="playEpIdx(${idx})" class="flex-1 cursor-pointer flex items-center gap-2.5">
        <span class="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-xs font-black" style="color:var(--p)">▶</span>
        <div><div class="text-xs font-bold">قسمت ${ep.episode_number}: ${ep.title_fa}</div><div class="text-[10px] text-gray-400">${(ep.video_sources || []).map(v => v.quality).join(' / ') || 'HD'}</div></div>
      </div>
      ${ep.video_sources?.[0]?.video_url ? `<button onclick="openExternal('${ep.video_sources[0].video_url}','mx')" class="px-2.5 py-1.5 rounded-xl bg-indigo-600/30 text-indigo-300 text-[10px] font-bold shrink-0">MX Player</button>` : ''}
    </div>`).join('');
}

function playEpIdx(idx) { S.curEpIdx = idx; const ep = S.curEps[idx]; if (ep) startPlayer(ep.id, ep.video_sources || [], ep.subtitles || []); }

function openExternal(url, mode = 'mx') {
  if (!url) return;
  if (window.BloodNative && window.BloodNative.openPlayer) window.BloodNative.openPlayer(url, mode);
  else if (mode === 'mx') window.location.href = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=${url.startsWith('https') ? 'https' : 'http'};package=com.mxtech.videoplayer.ad;type=video/*;end`;
  else window.open(url, '_blank');
}

async function toggleFav() {
  if (!S.user) { $('detailModal').classList.add('hidden'); return switchTab('profile'); }
  const id = S.curTitle.id;
  if (S.favs.some(f => f.title_id === id)) await sb.from('favorites').delete().eq('user_id', S.user.id).eq('title_id', id);
  else await sb.from('favorites').insert({ user_id: S.user.id, title_id: id });
  await loadUserData(); $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? '❤️' : '🤍'; renderListTab();
}

function parseSub(raw) { const toS = (t) => { const p = t.replace(',', '.').trim().split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }; return raw.replace(/\r/g, '').split('\n\n').map(b => { const l = b.split('\n').filter(Boolean), i = l.findIndex(x => x.includes('-->')); if (i === -1) return null; const [a, z] = l[i].split('-->'); return { s: toS(a), e: toS(z), t: l.slice(i + 1).join('\n') }; }).filter(Boolean); }
function loadSub(idx) { if (idx === -1) { S.cues = []; $('subBox').classList.add('hidden'); return; } const u = S.activeSubs[idx]?.subtitle_url; if (u) fetch(u).then(r => r.text()).then(txt => S.cues = parseSub(txt)).catch(() => {}); }

async function startPlayer(epId, srcs, subs) {
  if (!srcs.length) return;
  if (!epId) S.curEpIdx = -1;
  S.curEp = epId; S.activeSrcs = srcs; S.activeSubs = subs; S.cues = []; S.lastSave = 0;
  sb.rpc('increment_title_view', { p_title_id: S.curTitle.id });
  const lh = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]').filter(x => x.id !== S.curTitle.id);
  lh.unshift({ id: S.curTitle.id, epId }); localStorage.setItem('blad_guest_hist', JSON.stringify(lh.slice(0, 12)));
  $('playerModal').classList.remove('hidden');
  $('qualBtns').innerHTML = srcs.map((s, i) => `<button onclick="playSrc(${i})" class="px-3 py-1.5 rounded-lg bg-white/15 text-xs font-bold">${s.quality}</button>`).join('');
  $('subBtns').innerHTML = subs.length ? `<button onclick="loadSub(-1)" class="px-2.5 py-1 rounded bg-white/10 text-[11px]">زیرنویس خاموش</button>` + subs.map((s, i) => `<button onclick="loadSub(${i})" class="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 text-[11px]">${s.label || s.language}</button>`).join('') : '';
  $('pNextEpBtn').classList.toggle('hidden', !(S.curEpIdx >= 0 && S.curEpIdx + 1 < S.curEps.length));
  $('pNextEpBtn').onclick = () => playEpIdx(S.curEpIdx + 1);
  playSrc(0); if (subs[0]) loadSub(0);
  if (S.user) {
    let q = sb.from('watch_history').select('progress_seconds').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
    q = epId ? q.eq('episode_id', epId) : q.is('episode_id', null);
    const { data } = await q.maybeSingle(); if (data?.progress_seconds) $('vid').currentTime = data.progress_seconds;
  }
}

function playSrc(idx) {
  const url = S.activeSrcs[idx]?.video_url, v = $('vid'), t = v.currentTime || 0;
  S.curUrl = url || ''; $('pMxBtn').onclick = () => openExternal(S.curUrl, 'mx');
  if (hls) { hls.destroy(); hls = null; }
  if (url.includes('.m3u8') && window.Hls && Hls.isSupported()) { hls = new Hls(); hls.loadSource(url); hls.attachMedia(v); }
  else { v.src = url; }
  v.currentTime = t; v.play().catch(() => {});
}

function onVidTime() {
  const v = $('vid'), t = v.currentTime, cue = S.cues.find(c => t >= c.s && t <= c.e);
  $('subBox').innerText = cue ? cue.t : ''; $('subBox').classList.toggle('hidden', !cue);
  if (S.user && Math.abs(t - S.lastSave) >= 8) {
    S.lastSave = t;
    let q = sb.from('watch_history').select('id').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
    q = S.curEp ? q.eq('episode_id', S.curEp) : q.is('episode_id', null);
    q.maybeSingle().then(({ data }) => {
      const p = { progress_seconds: Math.floor(t), duration_seconds: Math.floor(v.duration || 0), updated_at: new Date().toISOString() };
      if (data) sb.from('watch_history').update(p).eq('id', data.id);
      else sb.from('watch_history').insert({ user_id: S.user.id, title_id: S.curTitle.id, episode_id: S.curEp, ...p });
    });
  }
}
function closePlayer() { $('vid').pause(); if (hls) hls.destroy(); $('playerModal').classList.add('hidden'); }
boot();
