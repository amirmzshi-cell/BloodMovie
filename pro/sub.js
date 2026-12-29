S.subDelay = 0; S.foundSubs = []; S.autoNext = true;

function parseAnySub(raw) {
  const txt = (raw || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
  const toSec = (t) => {
    const p = t.replace(',', '.').trim().split(':').map(Number);
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : (p[0] || 0) * 60 + (p[1] || 0);
  };
  if (/Dialogue:/i.test(txt)) {
    const cues = [];
    let sIdx = 1, eIdx = 2, tIdx = 9;
    for (const line of txt.split('\n')) {
      if (/^Format:/i.test(line)) {
        const cols = line.slice(7).split(',').map(x => x.trim().toLowerCase());
        if (cols.includes('start')) sIdx = cols.indexOf('start');
        if (cols.includes('end')) eIdx = cols.indexOf('end');
        if (cols.includes('text')) tIdx = cols.indexOf('text');
      } else if (/^Dialogue:/i.test(line)) {
        const p = line.slice(9).split(',');
        if (p.length > tIdx) {
          const text = p.slice(tIdx).join(',').replace(/\{[^}]*\}/g, '').replace(/\\N|\\n/g, '\n').trim();
          if (text) cues.push({ s: toSec(p[sIdx]), e: toSec(p[eIdx]), t: text });
        }
      }
    }
    return cues;
  }
  return txt.replace(/<[^>]+>/g, '').split(/\n\s*\n/).map(b => {
    const l = b.split('\n').filter(Boolean), i = l.findIndex(x => x.includes('-->'));
    if (i === -1) return null;
    const [a, z] = l[i].split('-->');
    return { s: toSec(a), e: toSec(z.split(' ')[0]), t: l.slice(i + 1).join('\n') };
  }).filter(Boolean);
}

function pickLocalSub(inp) {
  const f = inp.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const cues = parseAnySub(String(r.result || ''));
    if (!cues.length) return alert('فایل زیرنویس قابل خواندن نبود.');
    S.cues = cues; S.activeSubs.push({ id: 'loc_' + Date.now(), label: f.name, cues });
    renderSubButtons(S.activeSubs.length - 1);
    $('pSettingsDrawer').classList.add('hidden');
  };
  r.readAsText(f, 'UTF-8');
}

function openSubSearch() {
  $('ssName').value = S.curTitle?.title_en || S.curTitle?.title_fa || '';
  $('ssImdb').value = S.curTitle?.imdb_id || '';
  $('ssYear').value = S.curTitle?.release_year || '';
  $('ssSeason').value = S.curEp ? ($('pSubTitle').innerText.match(/\d+/)?.[0] || '1') : '';
  $('ssEp').value = (S.curEp && S.curEps[S.curEpIdx]) ? S.curEps[S.curEpIdx].episode_number : '';
  $('ssResults').innerHTML = ''; $('ssStatus').innerText = '';
  $('subSearchModal').classList.remove('hidden');
}

async function runOnlineSubSearch() {
  $('ssStatus').innerText = 'در حال جست‌وجو در منابع زیرنویس...'; $('ssResults').innerHTML = ''; S.foundSubs = [];
  const name = $('ssName').value.trim(), imdb = $('ssImdb').value.trim(), yr = $('ssYear').value.trim();
  const sea = $('ssSeason').value.trim(), ep = $('ssEp').value.trim(), lang = $('ssLang').value, key = $('ssKey').value.trim();
  try {
    if (key) {
      const q = new URLSearchParams({ api_key: key });
      if (imdb) q.set('imdb_id', imdb); if (name) q.set('film_name', name); if (yr) q.set('year', yr);
      if (sea) { q.set('type', 'tv'); q.set('season_number', sea); if (ep) q.set('episode_number', ep); }
      if (lang !== 'ALL') q.set('languages', lang);
      const r = await fetch('https://api.subdl.com/api/v1/subtitles?' + q).then(x => x.json());
      (r.subtitles || []).forEach(x => { if (x.url) S.foundSubs.push({ title: x.release_name || x.name || 'SubDL', lang: (x.lang || lang).toUpperCase(), url: x.url.startsWith('http') ? x.url : 'https://dl.subdl.com' + x.url }); });
    }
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
    $('ssStatus').innerText = S.foundSubs.length ? `${toEn(S.foundSubs.length)} زیرنویس واقعی پیدا شد:` : 'زیرنویسی پیدا نشد (IMDb ID با tt یا کلید SubDL وارد کنید).';
    $('ssResults').innerHTML = S.foundSubs.map((s, i) => `<div onclick="loadOnlineSubItem(${i})" class="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer flex justify-between items-center text-xs"><span class="truncate flex-1">${s.title}</span><span class="px-2 py-0.5 rounded bg-[#E50914] text-[10px] font-bold mr-2">${s.lang}</span></div>`).join('');
  } catch (e) { $('ssStatus').innerText = 'خطا در اتصال به سرویس زیرنویس.'; }
}

async function loadOnlineSubItem(idx) {
  const s = S.foundSubs[idx]; if (!s) return;
  $('ssStatus').innerText = 'در حال بارگذاری زیرنویس...';
  try {
    let raw = '';
    if (s.url.endsWith('.zip') || s.url.includes('dl.subdl.com')) {
      const buf = await fetch(s.url).then(r => r.arrayBuffer());
      const zip = await JSZip.loadAsync(buf);
      const entry = Object.values(zip.files).find(f => !f.dir && /\.(srt|ass|ssa|vtt)$/i.test(f.name));
      if (!entry) throw new Error('فایل زیرنویس داخل زیپ نبود');
      raw = await entry.async('string');
    } else {
      raw = await fetch(s.url).then(r => r.text());
    }
    const cues = parseAnySub(raw);
    if (!cues.length) throw new Error('محتوای زیرنویس خالی بود');
    S.cues = cues; S.activeSubs.push({ id: 'on_' + Date.now(), label: s.lang, cues });
    renderSubButtons(S.activeSubs.length - 1);
    $('subSearchModal').classList.add('hidden'); $('pSettingsDrawer').classList.add('hidden');
  } catch (e) { $('ssStatus').innerText = 'خطا: ' + e.message; }
}

function adjSubDelay(d) {
  S.subDelay = d === 0 ? 0 : Math.round((S.subDelay + d) * 10) / 10;
  $('subDelayVal').innerText = (S.subDelay > 0 ? '+' : '') + toEn(S.subDelay.toFixed(1)) + 's';
}

function setSubStyle(sz, col, bg, pos) {
  if (sz) { S.subSize = sz; $('subBox').style.fontSize = sz + 'px'; }
  if (col) { S.subColor = col; $('subBox').style.color = col; }
  if (bg) $('subBox').style.background = bg;
  if (pos) $('subBox').style.bottom = pos + 'px';
}
