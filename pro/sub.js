S.subDelay = 0; S.foundSubs = []; S.autoNext = true;

function parseAnySub(raw) {
  const txt = (raw || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
  const toSec = (t) => { const p = (t || '').replace(',', '.').trim().split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : (p[0] || 0) * 60 + (p[1] || 0); };
  if (/Dialogue:/i.test(txt)) {
    const cues = []; let sIdx = 1, eIdx = 2, tIdx = 9;
    for (const line of txt.split('\n')) {
      if (/^Format:/i.test(line)) { const c = line.slice(7).split(',').map(x => x.trim().toLowerCase()); if (c.includes('start')) sIdx = c.indexOf('start'); if (c.includes('end')) eIdx = c.indexOf('end'); if (c.includes('text')) tIdx = c.indexOf('text'); }
      else if (/^Dialogue:/i.test(line)) { const p = line.slice(9).split(','); if (p.length > tIdx) { const t = p.slice(tIdx).join(',').replace(/\{[^}]*\}/g, '').replace(/\\N|\\n/g, '\n').trim(); if (t) cues.push({ s: toSec(p[sIdx]), e: toSec(p[eIdx]), t }); } }
    }
    return cues;
  }
  return txt.replace(/<[^>]+>/g, '').split(/\n\s*\n/).map(b => {
    const l = b.split('\n').filter(Boolean), i = l.findIndex(x => x.includes('-->'));
    if (i === -1) return null;
    const [a, z] = l[i].split('-->');
    return { s: toSec(a), e: toSec((z || '').trim().split(/\s+/)[0]), t: l.slice(i + 1).join('\n') };
  }).filter(c => c && c.e > c.s);
}

function decodeSubBytes(buf) {
  let txt = new TextDecoder('utf-8').decode(buf);
  if (txt.includes('\uFFFD')) txt = new TextDecoder('windows-1256').decode(buf);
  return txt;
}

function pickLocalSub(inp) {
  const f = inp.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const c = parseAnySub(decodeSubBytes(r.result));
    if (!c.length) return alert('فایل زیرنویس قابل خواندن نبود.');
    S.cues = c; S.activeSubs.push({ id: 'loc_' + Date.now(), label: f.name, cues: c });
    renderSubButtons(S.activeSubs.length - 1); $('pSettingsDrawer').classList.add('hidden');
  };
  r.readAsArrayBuffer(f);
}

function openSubSearch() {
  $('ssName').value = S.curTitle?.title_en || S.curTitle?.title_fa || '';
  $('ssImdb').value = S.curTitle?.imdb_id || '';
  $('ssYear').value = S.curTitle?.release_year || '';
  $('ssSeason').value = S.curEp ? ($('pSubTitle').innerText.match(/\d+/)?.[0] || '1') : '';
  $('ssEp').value = (S.curEp && S.curEps[S.curEpIdx]) ? S.curEps[S.curEpIdx].episode_number : '';
  $('ssResults').innerHTML = ''; $('ssStatus').innerText = ''; $('subSearchModal').classList.remove('hidden');
}

async function resolveImdbId(name, isSeries) {
  if (!name) return '';
  try {
    const tp = isSeries ? 'series' : 'movie';
    const r = await fetch(`https://v3-cinemeta.strem.io/catalog/${tp}/top/search=${encodeURIComponent(name)}.json`).then(x => x.json());
    const hit = r.metas?.[0]?.imdb_id || r.metas?.[0]?.id || '';
    if (hit.startsWith('tt')) return hit;
    const alt = await fetch(`https://v3-cinemeta.strem.io/catalog/${isSeries ? 'movie' : 'series'}/top/search=${encodeURIComponent(name)}.json`).then(x => x.json());
    return alt.metas?.[0]?.imdb_id || alt.metas?.[0]?.id || '';
  } catch (e) { return ''; }
}

async function runOnlineSubSearch() {
  $('ssStatus').innerText = 'در حال جست‌وجو...'; $('ssResults').innerHTML = ''; S.foundSubs = [];
  const name = $('ssName').value.trim(), sea = $('ssSeason').value.trim(), ep = $('ssEp').value.trim(), lang = $('ssLang').value, key = $('ssKey').value.trim();
  let imdb = $('ssImdb').value.trim();
  if (!imdb.startsWith('tt') && name) { imdb = await resolveImdbId(name, !!(sea || S.curTitle?.type === 'series')); if (imdb) $('ssImdb').value = imdb; }
  try {
    if (imdb.startsWith('tt')) {
      const path = (sea && ep) ? `/subtitles/series/${imdb}:${sea}:${ep}.json` : `/subtitles/movie/${imdb}.json`;
      const r = await fetch('https://opensubtitles-v3.strem.io' + path).then(x => x.json());
      (r.subtitles || []).forEach(x => {
        const l = (x.lang || '').toLowerCase();
        if (lang === 'FA' && !l.includes('per') && !l.includes('fa')) return;
        if (lang === 'EN' && !l.includes('eng') && !l.includes('en')) return;
        if (x.url) S.foundSubs.push({ title: 'OpenSubtitles (' + l.toUpperCase() + ')', lang: l.toUpperCase(), url: x.url });
      });
    }
    if (imdb.startsWith('tt')) {
      try {
        const wr = await fetch(`https://sub.wyzie.ru/search?id=${imdb}${sea ? `&season=${sea}&episode=${ep || 1}` : ''}`).then(x => x.json());
        if (Array.isArray(wr)) wr.forEach(x => { const l = (x.language || '').toLowerCase(); if (lang === 'FA' && !l.includes('fa') && !l.includes('per')) return; if (lang === 'EN' && !l.includes('en')) return; if (x.url) S.foundSubs.push({ title: x.release || ('Wyzie ' + l.toUpperCase()), lang: l.toUpperCase(), url: x.url }); });
      } catch (e) {}
    }
    if (key) {
      const q = new URLSearchParams({ api_key: key }); if (imdb) q.set('imdb_id', imdb); if (name) q.set('film_name', name);
      if (sea) { q.set('type', 'tv'); q.set('season_number', sea); if (ep) q.set('episode_number', ep); } if (lang !== 'ALL') q.set('languages', lang);
      const r = await fetch('https://api.subdl.com/api/v1/subtitles?' + q).then(x => x.json());
      (r.subtitles || []).forEach(x => { if (x.url) S.foundSubs.push({ title: x.release_name || 'SubDL', lang: (x.lang || lang).toUpperCase(), url: x.url.startsWith('http') ? x.url : 'https://dl.subdl.com' + x.url }); });
    }
    $('ssStatus').innerText = S.foundSubs.length ? `${toEn(S.foundSubs.length)} زیرنویس پیدا شد:` : 'زیرنویسی پیدا نشد.';
    $('ssResults').innerHTML = S.foundSubs.map((s, i) => `<div onclick="loadOnlineSubItem(${i})" class="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer flex justify-between items-center text-xs"><span class="truncate flex-1">${s.title}</span><span class="px-2 py-0.5 rounded bg-[#E50914] text-[10px] font-bold mr-2">${s.lang}</span></div>`).join('');
  } catch (e) { $('ssStatus').innerText = 'خطا در اتصال به سرویس زیرنویس.'; }
}

async function loadOnlineSubItem(idx) {
  const s = S.foundSubs[idx]; if (!s) return;
  $('ssStatus').innerText = 'در حال بارگذاری روی ویدیو...';
  try {
    const buf = await fetch(s.url).then(r => r.arrayBuffer());
    let raw = '';
    if (s.url.endsWith('.zip') || s.url.includes('dl.subdl.com')) {
      const zip = await JSZip.loadAsync(buf), entry = Object.values(zip.files).find(f => !f.dir && /\.(srt|ass|ssa|vtt)$/i.test(f.name));
      if (!entry) throw new Error('زیرنویس داخل زیپ نبود');
      raw = decodeSubBytes(await entry.async('arraybuffer'));
    } else { raw = decodeSubBytes(buf); }
    const cues = parseAnySub(raw); if (!cues.length) throw new Error('فایل زیرنویس خالی بود');
    S.cues = cues; S.activeSubs.push({ id: 'on_' + Date.now(), label: s.lang, cues });
    renderSubButtons(S.activeSubs.length - 1); $('subSearchModal').classList.add('hidden'); $('pSettingsDrawer').classList.add('hidden');
  } catch (e) { $('ssStatus').innerText = 'خطا: ' + e.message; }
}
function adjSubDelay(d) { S.subDelay = d === 0 ? 0 : Math.round((S.subDelay + d) * 10) / 10; $('subDelayVal').innerText = (S.subDelay > 0 ? '+' : '') + toEn(S.subDelay.toFixed(1)) + 's'; }
function setSubStyle(sz, col, bg, pos) { if (sz) { S.subSize = sz; $('subBox').style.fontSize = sz + 'px'; } if (col) { S.subColor = col; $('subBox').style.color = col; } if (bg) $('subBox').style.background = bg; if (pos) $('subBox').style.bottom = pos + 'px'; }
