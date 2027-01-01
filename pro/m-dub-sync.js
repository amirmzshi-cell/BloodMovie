window.BM_DUB = (() => {
  const vid = $('vid');
  let audioEl = $('bmDubAudio');
  if (!audioEl) {
    audioEl = document.createElement('audio');
    audioEl.id = 'bmDubAudio';
    audioEl.crossOrigin = 'anonymous';
    audioEl.preload = 'auto';
    document.body.appendChild(audioEl);
  }

  let activeTrack = null, delaySec = 0, objectUrl = null;
  const providers = [];

  function registerProvider(name, searchFn) { providers.push({ name, searchFn }); }

  registerProvider('supabase_dub_tracks', async (q, signal) => {
    if (!sb) return [];
    let req = sb.from('dub_tracks').select('*').limit(15);
    if (q.imdb) req = req.eq('imdb_id', q.imdb);
    else if (q.title) req = req.ilike('title_name', `%${q.title}%`);
    if (q.season) req = req.eq('season_number', Number(q.season));
    if (q.episode) req = req.eq('episode_number', Number(q.episode));
    const { data } = await req.abortSignal(signal);
    return (data || []).map(d => ({
      id: 'db_' + d.id, title: d.title_name, studio: d.studio_name || 'دوبله فارسی',
      lang: d.language || 'FA', url: d.audio_url, offset: Number(d.default_offset_sec || 0), kind: 'audio'
    }));
  });

  registerProvider('local_video_sources', async (q) => {
    const srcs = (S.activeSrcs || []).filter(s => s.audio_type === 'dubbed');
    return srcs.map((s, i) => ({
      id: 'vs_' + i, title: `${tName(S.curTitle || {})} (${s.quality})`,
      studio: s.release_type || 'نسخه دوبله سرور', lang: 'FA', url: s.video_url, offset: 0, kind: 'video', srcIdx: S.activeSrcs.indexOf(s)
    }));
  });

  registerProvider('custom_endpoint', async (q, signal) => {
    const base = (q.apiUrl || S.set?.dub_api_url || '').trim();
    if (!base) return [];
    const u = new URL(base);
    if (q.title) u.searchParams.set('query', q.title);
    if (q.imdb) u.searchParams.set('imdb_id', q.imdb);
    if (q.season) u.searchParams.set('season', q.season);
    if (q.episode) u.searchParams.set('episode', q.episode);
    const json = await BM_NET.fetchJson('dub_ext_' + u.toString(), u.toString(), { retries: 1 });
    const list = Array.isArray(json) ? json : (json?.results || json?.tracks || []);
    return list.map((t, i) => ({
      id: 'ext_' + i, title: t.title || q.title, studio: t.studio || t.source || 'سرویس آنلاین',
      lang: t.lang || 'FA', url: t.url || t.audio_url, offset: Number(t.offset || 0), kind: t.kind || 'audio'
    })).filter(x => x.url);
  });

  async function search(q) {
    return BM_NET.request('dub_search', async (signal) => {
      const all = await Promise.all(providers.map(p => p.searchFn(q, signal).catch(() => [])));
      return all.flat();
    }, { retries: 1 });
  }

  async function cacheAndPlay(track) {
    if (track.kind === 'video' && track.srcIdx >= 0) { disable(); playSrc(track.srcIdx); return; }
    activeTrack = track; delaySec = Number(track.offset || 0);
    try {
      const cache = await caches.open('bm-dub-cache-v1');
      let res = await cache.match(track.url);
      if (!res) { res = await fetch(track.url); if (res.ok) await cache.put(track.url, res.clone()); }
      const blob = await res.blob();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(blob);
      audioEl.src = objectUrl;
    } catch { audioEl.src = track.url; }
    vid.muted = true;
    audioEl.playbackRate = vid.playbackRate || 1;
    audioEl.currentTime = Math.max(0, (vid.currentTime || 0) + delaySec);
    if (!vid.paused) audioEl.play().catch(() => {});
  }

  function disable() {
    activeTrack = null; audioEl.pause(); audioEl.removeAttribute('src');
    vid.muted = false;
  }

  function setDelay(d) {
    delaySec = Math.max(-5, Math.min(5, Number(d.toFixed(1))));
    if (activeTrack) audioEl.currentTime = Math.max(0, (vid.currentTime || 0) + delaySec);
    return delaySec;
  }

  vid.addEventListener('play', () => { if (activeTrack) { audioEl.currentTime = Math.max(0, vid.currentTime + delaySec); audioEl.play().catch(() => {}); } });
  vid.addEventListener('pause', () => { if (activeTrack) audioEl.pause(); });
  vid.addEventListener('seeking', () => { if (activeTrack) audioEl.currentTime = Math.max(0, vid.currentTime + delaySec); });
  vid.addEventListener('ratechange', () => { if (activeTrack) audioEl.playbackRate = vid.playbackRate; });
  vid.addEventListener('timeupdate', () => {
    if (!activeTrack || vid.paused || audioEl.seeking) return;
    const target = Math.max(0, vid.currentTime + delaySec);
    if (Math.abs(audioEl.currentTime - target) > 0.22) audioEl.currentTime = target;
  });

  return { registerProvider, search, cacheAndPlay, disable, setDelay, getState: () => ({ activeTrack, delaySec }) };
})();
