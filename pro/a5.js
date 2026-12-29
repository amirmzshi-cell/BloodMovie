async function loadSeasonEps(sid, btn) {
  if (btn) { document.querySelectorAll('.s-tab').forEach(b => { b.style.background = ''; b.classList.add('bg-white/10'); }); btn.style.background = 'var(--p)'; btn.classList.remove('bg-white/10'); }
  const { data } = await sb.from('episodes').select('*, video_sources(*), subtitles(*)').eq('season_id', sid).order('episode_number');
  S.curEps = data || []; renderEpGroup(0);
}

function renderEpGroup(grp) {
  const groups = Math.ceil(S.curEps.length / 10);
  $('dEpGroups').innerHTML = groups > 1 ? Array.from({ length: groups }, (_, i) => `<button onclick="renderEpGroup(${i})" class="px-3 py-1 rounded-xl text-[11px] font-bold shrink-0 ${i === grp ? 'bg-indigo-600 text-white' : 'bg-white/10'}">${toEn(i * 10 + 1)}-${toEn((i + 1) * 10)}</button>`).join('') : '';
  $('dEpisodes').innerHTML = S.curEps.slice(grp * 10, (grp + 1) * 10).map((ep, idx) => {
    const rIdx = grp * 10 + idx, valid = (ep.video_sources || []).filter(v => !isBlocked(v.video_url));
    return `<div class="p-3 rounded-2xl space-y-2 glass-card"><div class="text-xs font-bold">قسمت ${toEn(ep.episode_number)}: ${ep.title_fa}</div><div class="flex flex-wrap gap-1.5">${valid.map((v, vi) => `<button onclick="checkGate(()=>playEpIdx(${rIdx},${vi}))" style="background:var(--p)" class="px-3 py-1.5 rounded-xl text-[11px] font-bold">پخش ${v.quality} (${v.audio_type === 'dubbed' ? 'دوبله' : v.audio_type === 'original' ? 'اورجینال' : 'زیرنویس'})</button>`).join('')}</div></div>`;
  }).join('');
}

function playEpIdx(idx, srcIdx = 0) { S.curEpIdx = idx; const ep = S.curEps[idx]; if (ep) startPlayer(ep.id, (ep.video_sources || []).filter(v => !isBlocked(v.video_url)), ep.subtitles || [], srcIdx); }
async function toggleFav() { haptic(22); if (!S.user) { openAuthModal('login'); return; } const id = S.curTitle.id; if (S.favs.some(f => f.title_id === id)) await sb.from('favorites').delete().eq('user_id', S.user.id).eq('title_id', id); else await sb.from('favorites').insert({ user_id: S.user.id, title_id: id }); await loadUserData(); $('dFavBtn').innerHTML = heartSvg(S.favs.some(f => f.title_id === id)); renderListTab(); }

function renderSubButtons(activeIdx = -1) {
  $('subBtns').innerHTML = '<button onclick="loadSub(-1,this)" class="sub-t-btn px-2 py-1 rounded bg-white/10 text-[10px]">خاموش</button>' + S.activeSubs.map((s, i) => `<button onclick="loadSub(${i},this)" class="sub-t-btn px-2 py-1 rounded ${i === activeIdx ? 'bg-[#E50914] text-white' : 'bg-white/10'} text-[10px]">${s.label || s.language}</button>`).join('');
}

function loadSub(idx, btn) {
  if (idx === -1) { S.cues = []; $('subBox').classList.add('hidden'); renderSubButtons(-1); return; }
  const s = S.activeSubs[idx]; if (!s) return;
  renderSubButtons(idx);
  if (s.cues) { S.cues = s.cues; return; }
  if (s.subtitle_url) fetch(s.subtitle_url).then(r => r.text()).then(t => S.cues = parseAnySub(t)).catch(() => {});
}

function setRate(r, btn) { S.rate = r; $('vid').playbackRate = r; $('pRateBtn').innerText = r + 'x'; document.querySelectorAll('.r-btn').forEach(b => { b.classList.remove('bg-[#E50914]', 'font-bold'); b.classList.add('bg-white/10'); }); if (btn) { btn.classList.remove('bg-white/10'); btn.classList.add('bg-[#E50914]', 'font-bold'); } }
function setBright(v) { S.bright = Number(v); $('pBrightMask').style.opacity = String((1 - S.bright) * 0.75); window.BloodNative?.setBrightness(S.bright); }
function setVol(v) { $('vid').volume = Math.max(0, Math.min(1, Number(v) / 100)); $('pVolSlider').value = v; }
function showHud() { if (S.locked) return; $('pHud').classList.remove('opacity-0', 'pointer-events-none'); clearTimeout(S.hudTimer); S.hudTimer = setTimeout(() => { if (!$('vid').paused && $('pSettingsDrawer').classList.contains('hidden')) $('pHud').classList.add('opacity-0', 'pointer-events-none'); }, 3500); }
function togglePLock(lk) { haptic(); S.locked = lk; $('pHud').classList.toggle('hidden', lk); $('pUnlockBtn').classList.toggle('hidden', !lk); if (!lk) showHud(); }
function togglePlay() { haptic(10); const v = $('vid'); if (v.paused) v.play().catch(() => {}); else v.pause(); const ic = v.paused ? '▶' : '❚❚'; $('pPlayBtn').innerText = ic; $('pPlayBtnBot').innerText = ic; showHud(); }
function seekVid(val) { const v = $('vid'); if (v.duration) v.currentTime = (val / 100) * v.duration; showHud(); }
const aspects = [['contain', 'Fit'], ['cover', 'Fill'], ['fill', 'Full']];
function cycleAspect() { S.aspect = (S.aspect + 1) % 3; $('vid').style.objectFit = aspects[S.aspect][0]; $('pAspectBtn').innerText = aspects[S.aspect][1]; showHud(); }

function startPlayer(epId, srcs, subs, startIdx = 0) {
  const valid = srcs.filter(s => !isBlocked(s.video_url)); if (!valid.length) return alert('لینک پخشی موجود نیست.');
  if (!epId) S.curEpIdx = -1;
  S.curEp = epId; S.activeSrcs = valid; S.activeSubs = subs.map(x => ({ ...x })); S.cues = []; S.lastSave = 0; S.locked = false; S.rate = 1; S.subDelay = 0;
  $('subDelayVal').innerText = '0.0s'; $('playerModal').classList.remove('hidden'); $('pHud').classList.remove('hidden'); $('pUnlockBtn').classList.add('hidden'); $('endPollBox').classList.add('hidden');
  $('pTitle').innerText = tName(S.curTitle);
  $('pSubTitle').innerText = epId && S.curEps[S.curEpIdx] ? `قسمت ${toEn(S.curEps[S.curEpIdx].episode_number)}: ${S.curEps[S.curEpIdx].title_fa}` : (S.curTitle.title_en || '');
  $('qualBtns').innerHTML = valid.map((s, i) => `<button onclick="playSrc(${i},this)" class="q-btn px-2.5 py-1 rounded-lg ${i === startIdx ? 'bg-[#E50914]' : 'bg-white/15'} text-[11px] font-bold">${s.quality}</button>`).join('');
  const auds = [...new Set(valid.map(s => s.audio_type || 'subbed'))];
  $('audioBtns').innerHTML = auds.map(a => `<button onclick="switchAudioInPlayer('${a}')" class="px-2.5 py-1 rounded-lg bg-white/15 text-[11px] font-bold">${a === 'dubbed' ? 'دوبله فارسی' : a === 'original' ? 'اورجینال' : 'زیرنویس'}</button>`).join('');
  renderSubButtons(subs.length ? 0 : -1);
  $('pNextEpBtn').classList.toggle('hidden', !(S.curEpIdx >= 0 && S.curEpIdx + 1 < S.curEps.length));
  $('pNextEpBtn').onclick = () => playEpIdx(S.curEpIdx + 1);
  playSrc(Math.min(startIdx, valid.length - 1)); if (subs[0]) loadSub(0);
  sb.rpc('increment_title_view', { p_title_id: S.curTitle.id }).then(() => {}, () => {});
  sb.rpc('ping_presence', { p_session: voterKey(), p_hour: new Date().getHours() }).then(() => {}, () => {});
  if (S.user) {
    let q = sb.from('watch_history').select('progress_seconds').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
    q = epId ? q.eq('episode_id', epId) : q.is('episode_id', null);
    q.maybeSingle().then(({ data }) => { if (data?.progress_seconds) $('vid').currentTime = data.progress_seconds; });
  }
}

function switchAudioInPlayer(a) { const i = S.activeSrcs.findIndex(s => (s.audio_type || 'subbed') === a); if (i >= 0) playSrc(i); }

function playSrc(idx, btn) {
  if (btn) { document.querySelectorAll('.q-btn').forEach(b => { b.classList.remove('bg-[#E50914]'); b.classList.add('bg-white/15'); }); btn.classList.remove('bg-white/15'); btn.classList.add('bg-[#E50914]'); }
  const s = S.activeSrcs[idx] || S.activeSrcs[0], url = (s.video_url || '').trim(), v = $('vid'), keepT = v.currentTime || 0;
  S.curQ = s.quality || '720p'; $('pQualBtn').innerText = S.curQ; $('pBuf').classList.remove('hidden');
  if (hls) { hls.destroy(); hls = null; }
  v.onplaying = () => { $('pBuf').classList.add('hidden'); $('pPlayBtn').innerText = '❚❚'; $('pPlayBtnBot').innerText = '❚❚'; v.playbackRate = S.rate; };
  v.onpause = () => { $('pPlayBtn').innerText = '▶'; $('pPlayBtnBot').innerText = '▶'; };
  v.onwaiting = () => $('pBuf').classList.remove('hidden');
  v.oncanplay = () => $('pBuf').classList.add('hidden');
  v.onerror = () => { $('pBuf').classList.add('hidden'); alert('خطا در پخش لینک؛ اینترنت را بررسی کنید.'); };
  if (url.includes('.m3u8') && window.Hls && Hls.isSupported()) {
    hls = new Hls(); hls.loadSource(url); hls.attachMedia(v);
    hls.on(Hls.Events.MANIFEST_PARSED, () => { if (keepT > 2) v.currentTime = keepT; v.play().catch(() => {}); });
  } else { v.src = url; v.load(); if (keepT > 2) v.currentTime = keepT; v.play().catch(() => {}); }
  showHud();
}

async function toggleLandscape() {
  haptic(); S.isLand = !S.isLand;
  if (window.BloodNative?.setLandscape) { window.BloodNative.setLandscape(S.isLand); return; }
  try { const el = $('playerModal'); if (S.isLand) { await el.requestFullscreen(); if (screen.orientation?.lock) await screen.orientation.lock('landscape'); } else { await document.exitFullscreen(); } } catch (e) {}
}
function onVidEnd() { if (S.autoNext && S.curEpIdx >= 0 && S.curEpIdx + 1 < S.curEps.length) playEpIdx(S.curEpIdx + 1); else $('endPollBox').classList.remove('hidden'); }
async function voteEnding(ch) { haptic(); try { await sb.from('ending_polls').upsert({ title_id: S.curTitle.id, voter_key: voterKey(), choice: ch }); } catch (e) {} $('endPollBox').classList.add('hidden'); }

function onVidTime() {
  const v = $('vid'), t = v.currentTime, dur = v.duration || 0, rem = Math.max(0, dur - t);
  const fmt = (sec) => toEn(Math.floor(sec / 60)) + ':' + toEn(String(Math.floor(sec % 60)).padStart(2, '0'));
  $('pCur').innerText = fmt(t); $('pRem').innerText = '-' + fmt(rem); if (dur) $('pSeek').value = Math.round((t / dur) * 100);
  const st = t - (S.subDelay || 0), cue = S.cues.find(c => st >= c.s && st <= c.e);
  $('subBox').innerText = cue ? cue.t : ''; $('subBox').classList.toggle('hidden', !cue);
  if (Math.abs(t - S.lastSave) >= 8) {
    S.lastSave = t;
    if (S.user) {
      let q = sb.from('watch_history').select('id').eq('user_id', S.user.id).eq('title_id', S.curTitle.id);
      q = S.curEp ? q.eq('episode_id', S.curEp) : q.is('episode_id', null);
      q.maybeSingle().then(({ data }) => {
        const p = { progress_seconds: Math.floor(t), duration_seconds: Math.floor(dur), updated_at: new Date().toISOString() };
        if (data) sb.from('watch_history').update(p).eq('id', data.id); else sb.from('watch_history').insert({ user_id: S.user.id, title_id: S.curTitle.id, episode_id: S.curEp, ...p });
      });
    }
  }
}

function closePlayer() { if (window.BloodNative?.setLandscape) window.BloodNative.setLandscape(false); $('vid').pause(); $('vid').src = ''; if (hls) hls.destroy(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('playerModal').classList.add('hidden'); }

let tX = 0, tY = 0, moved = false, dStartY = 0, touchSkip = false;
$('pVideoWrap').addEventListener('touchstart', e => { touchSkip = !!e.target.closest('button, input, label, #pSettingsDrawer, #endPollBox, #pVolPop'); if (S.locked || touchSkip) return; tX = e.touches[0].clientX; tY = e.touches[0].clientY; moved = false; }, { passive: true });
$('pVideoWrap').addEventListener('touchmove', e => {
  if (S.locked || touchSkip) return; const dy = tY - e.touches[0].clientY; if (Math.abs(dy) < 16) return; moved = true; tY = e.touches[0].clientY;
  if (tX > window.innerWidth / 2) { setBright(Math.max(0.15, Math.min(1, S.bright + (dy > 0 ? 0.06 : -0.06)))); $('pGestureInd').innerText = 'نور: ' + toEn(Math.round(S.bright * 100)) + '%'; }
  else { const v = $('vid'); v.volume = Math.max(0, Math.min(1, v.volume + (dy > 0 ? 0.08 : -0.08))); const pct = window.BloodNative?.adjustVolume ? window.BloodNative.adjustVolume(dy > 0 ? 1 : -1) : Math.round(v.volume * 100); $('pGestureInd').innerText = 'صدا: ' + toEn(pct) + '%'; }
  $('pGestureInd').classList.remove('hidden');
}, { passive: true });
$('pVideoWrap').addEventListener('touchend', () => { setTimeout(() => $('pGestureInd').classList.add('hidden'), 500); if (!moved && !S.locked && !touchSkip) showHud(); });
$('detailModal').addEventListener('touchstart', e => { dStartY = $('detailModal').scrollTop <= 2 ? e.touches[0].clientY : 0; }, { passive: true });
$('detailModal').addEventListener('touchmove', e => { if (dStartY && (e.touches[0].clientY - dStartY) > 130) { dStartY = 0; closeDetail(); } }, { passive: true });
boot();
