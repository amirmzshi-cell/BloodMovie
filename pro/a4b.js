async function loadSeasonEps(sid, btn) {
  if (btn) { document.querySelectorAll('.s-tab').forEach(b => { b.style.background = ''; b.classList.add('bg-white/10'); }); btn.style.background = 'var(--p)'; btn.classList.remove('bg-white/10'); }
  const { data } = await sb.from('episodes').select('*, video_sources(*), subtitles(*)').eq('season_id', sid).order('episode_number');
  S.curEps = data || []; renderEpGroup(0);
}

function renderEpGroup(grp) {
  const groups = Math.ceil(S.curEps.length / 10);
  $('dEpGroups').innerHTML = groups > 1 ? Array.from({ length: groups }, (_, i) => `<button onclick="renderEpGroup(${i})" class="px-3 py-1 rounded-xl text-[11px] font-bold shrink-0 ${i === grp ? 'bg-indigo-600 text-white' : 'bg-white/10'}">قسمت ${i * 10 + 1} تا ${(i + 1) * 10}</button>`).join('') : '';
  const slice = S.curEps.slice(grp * 10, (grp + 1) * 10);
  $('dEpisodes').innerHTML = slice.map((ep, idx) => {
    const rIdx = grp * 10 + idx;
    return `<div class="p-3 rounded-2xl space-y-2 ${glassCls()}"><div class="text-xs font-bold">قسمت ${ep.episode_number}: ${ep.title_fa}</div><div class="flex flex-wrap gap-1.5">${(ep.video_sources || []).map((v, vi) => `<button onclick="checkGate(()=>playEpIdx(${rIdx},${vi}))" style="background:var(--p)" class="px-3 py-1.5 rounded-xl text-[11px] font-bold">پخش ${v.quality} (${v.audio_type === 'dubbed' ? 'دوبله' : v.audio_type === 'original' ? 'اورجینال' : 'زیرنویس'})</button>`).join('')}</div></div>`;
  }).join('');
}

function playEpIdx(idx, srcIdx = 0) { S.curEpIdx = idx; const ep = S.curEps[idx]; if (ep) startPlayer(ep.id, ep.video_sources || [], ep.subtitles || [], srcIdx); }
async function toggleFav() { if (!S.user) { openAuthModal('login'); return; } const id = S.curTitle.id; if (S.favs.some(f => f.title_id === id)) await sb.from('favorites').delete().eq('user_id', S.user.id).eq('title_id', id); else await sb.from('favorites').insert({ user_id: S.user.id, title_id: id }); await loadUserData(); $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? 'حذف از لیست' : '+ لیست من'; renderListTab(); }

function parseSub(raw) { const toS = (t) => { const p = t.replace(',', '.').trim().split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }; return raw.replace(/\r/g, '').split('\n\n').map(b => { const l = b.split('\n').filter(Boolean), i = l.findIndex(x => x.includes('-->')); if (i === -1) return null; const [a, z] = l[i].split('-->'); return { s: toS(a), e: toS(z), t: l.slice(i + 1).join('\n') }; }).filter(Boolean); }
function loadSub(idx) { if (idx === -1) { S.cues = []; $('subBox').classList.add('hidden'); return; } const u = S.activeSubs[idx]?.subtitle_url; if (u) fetch(u).then(r => r.text()).then(txt => S.cues = parseSub(txt)).catch(() => {}); }
function setSubStyle(sz, col) { if (sz) S.subSize = sz; if (col) S.subColor = col; $('subBox').style.fontSize = S.subSize + 'px'; $('subBox').style.color = S.subColor; }
function setRate(r) { $('vid').playbackRate = r; }

function showHud() { if (S.locked || S.mini) return; $('pHud').classList.remove('opacity-0', 'pointer-events-none'); clearTimeout(S.hudTimer); S.hudTimer = setTimeout(() => { if (!$('vid').paused && $('pSettingsDrawer').classList.contains('hidden')) $('pHud').classList.add('opacity-0', 'pointer-events-none'); }, 3500); }
function togglePLock(lk) { S.locked = lk; $('pHud').classList.toggle('hidden', lk); $('pUnlockBtn').classList.toggle('hidden', !lk); if (!lk) showHud(); }
function togglePlay() { const v = $('vid'); if (v.paused) v.play(); else v.pause(); $('pPlayBtn').innerText = v.paused ? '▶' : '❚❚'; showHud(); }
function seekVid(val) { const v = $('vid'); if (v.duration) v.currentTime = (val / 100) * v.duration; showHud(); }

function minimizePlayer() {
  S.mini = true; $('pHud').classList.add('hidden'); $('pSettingsDrawer').classList.add('hidden');
  $('playerModal').className = 'fixed bottom-36 left-3 z-40 w-56 h-32 rounded-2xl overflow-hidden ring-2 ring-white/25 bg-black shadow-2xl';
  $('miniTitle').innerText = tName(S.curTitle); $('miniPlayer').classList.remove('hidden');
}
function restorePlayer() {
  S.mini = false; $('miniPlayer').classList.add('hidden');
  $('playerModal').className = 'fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden';
  if (!S.locked) { $('pHud').classList.remove('hidden'); showHud(); }
}

async function startPlayer(epId, srcs, subs, startIdx = 0) {
  if (!srcs.length) return; if (!epId) S.curEpIdx = -1;
  S.curEp = epId; S.activeSrcs = srcs; S.activeSubs = subs; S.cues = []; S.lastSave = 0; S.locked = false;
  sb.rpc('increment_title_view', { p_title_id: S.curTitle.id });
  sb.rpc('ping_presence', { p_session: voterKey(), p_hour: new Date().getHours() }).catch(() => {});
  const lh = JSON.parse(localStorage.getItem('blad_guest_hist') || '[]').filter(x => x.id !== S.curTitle.id);
  lh.unshift({ id: S.curTitle.id, epId }); localStorage.setItem('blad_guest_hist', JSON.stringify(lh.slice(0, 12)));
  restorePlayer(); $('pTitle').innerText = tName(S.curTitle) + (epId && S.curEps[S.curEpIdx] ? ' - قسمت ' + S.curEps[S.curEpIdx].episode_number : '');
  $('qualBtns').innerHTML = srcs.map((s, i) => `<button onclick="playSrc(${i})" class="px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-bold">${s.quality} (${s.audio_type === 'dubbed' ? 'دوبله' : s.audio_type === 'original' ? 'اورجینال' : 'زیرنویس'})</button>`).join('');
  $('subBtns').innerHTML = subs.length ? '<button onclick="loadSub(-1)" class="px-2 py-1 rounded bg-white/10 text-[10px]">خاموش</button>' + subs.map((s, i) => `<button onclick="loadSub(${i})" class="px-2 py-1 rounded bg-amber-500/20 text-amber-300 text-[10px]">${s.label || s.language}</button>`).join('') : '<span class="text-gray-400">زیرنویس مجزا ندارد</span>';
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
  if (hls) { hls.destroy(); hls = null; }
  if (url.includes('.m3u8') && window.Hls && Hls.isSupported()) { hls = new Hls(); hls.loadSource(url); hls.attachMedia(v); } else { v.src = url; }
  v.currentTime = t; v.play().catch(() => {}); $('pPlayBtn').innerText = '❚❚'; showHud();
}

async function toggleLandscape() { try { const el = $('playerModal'); if (!document.fullscreenElement) { await el.requestFullscreen(); if (screen.orientation?.lock) await screen.orientation.lock('landscape'); } else { await document.exitFullscreen(); } } catch (e) {} }
function onVidEnd() { if (S.curEpIdx >= 0 && S.curEpIdx + 1 < S.curEps.length) playEpIdx(S.curEpIdx + 1); }

function onVidTime() {
  const v = $('vid'), t = v.currentTime, dur = v.duration || 0;
  const fmt = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  $('pCur').innerText = fmt(t); $('pDur').innerText = fmt(dur);
  if (dur) $('pSeek').value = Math.round((t / dur) * 100);
  const cue = S.cues.find(c => t >= c.s && t <= c.e);
  $('subBox').innerText = cue ? cue.t : ''; $('subBox').classList.toggle('hidden', !cue);
  if (S.user && Math.abs(t - S.lastSave) >= 8) {
    S.lastSave = t; let q = sb.from('watch_history').select('id').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
    q = S.curEp ? q.eq('episode_id', S.curEp) : q.is('episode_id', null);
    q.maybeSingle().then(({ data }) => {
      const p = { progress_seconds: Math.floor(t), duration_seconds: Math.floor(dur), updated_at: new Date().toISOString() };
      if (data) sb.from('watch_history').update(p).eq('id', data.id); else sb.from('watch_history').insert({ user_id: S.user.id, title_id: S.curTitle.id, episode_id: S.curEp, ...p });
    });
  }
}

function closePlayer() { S.mini = false; $('miniPlayer').classList.add('hidden'); $('vid').pause(); if (hls) hls.destroy(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('playerModal').classList.add('hidden'); }

let tX = 0, tY = 0, moved = false;
$('pVideoWrap').addEventListener('touchstart', e => { if (S.locked || S.mini) return; tX = e.touches[0].clientX; tY = e.touches[0].clientY; moved = false; }, { passive: true });
$('pVideoWrap').addEventListener('touchmove', e => {
  if (S.locked || S.mini) return;
  const dy = tY - e.touches[0].clientY; if (Math.abs(dy) < 18) return; moved = true; tY = e.touches[0].clientY;
  const rightSide = tX > window.innerWidth / 2;
  if (rightSide) {
    S.bright = Math.max(0.15, Math.min(1, S.bright + (dy > 0 ? 0.06 : -0.06)));
    $('pBrightMask').style.opacity = String((1 - S.bright) * 0.75);
    window.BloodNative?.setBrightness(S.bright);
    $('pGestureInd').innerText = 'نور: ' + Math.round(S.bright * 100) + '%';
  } else {
    const v = $('vid'); v.volume = Math.max(0, Math.min(1, v.volume + (dy > 0 ? 0.08 : -0.08)));
    const pct = window.BloodNative?.adjustVolume ? window.BloodNative.adjustVolume(dy > 0 ? 1 : -1) : Math.round(v.volume * 100);
    $('pGestureInd').innerText = 'صدا: ' + pct + '%';
  }
  $('pGestureInd').classList.remove('hidden');
}, { passive: true });
$('pVideoWrap').addEventListener('touchend', () => { setTimeout(() => $('pGestureInd').classList.add('hidden'), 500); if (!moved && !S.locked && !S.mini) showHud(); });
boot();
