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
