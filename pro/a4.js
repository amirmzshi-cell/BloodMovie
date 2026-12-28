const thumbUpSvg = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>';
const thumbDnSvg = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>';
const heartSvg = (filled) => filled ? '<svg class="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' : '<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

const isBlocked = (url) => (S.set.blocked_domains || '').split(/[\n,]+/).map(x => x.trim().toLowerCase()).filter(Boolean).some(d => (url || '').toLowerCase().includes(d));

function applyPosterGlow(url, id) {
  const cols = ['#E50914', '#ea580c', '#0284c7', '#16a34a', '#9333ea'];
  const fallback = cols[(id || '').charCodeAt(0) % cols.length];
  $('detailGlow').style.background = `radial-gradient(circle at 50% 15%, ${fallback}, transparent 70%)`;
  if (!url) return;
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 8; const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 8, 8);
      const d = ctx.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      $('detailGlow').style.background = `radial-gradient(circle at 50% 15%, rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)}), transparent 70%)`;
    } catch (e) {}
  };
  img.src = url;
}

function renderCommentsHtml(list) {
  const parents = list.filter(c => !c.parent_id), children = list.filter(c => c.parent_id);
  const cCard = (cm, isRep = false) => `
    <div class="p-3 rounded-2xl glass-card space-y-1.5 ${isRep ? 'mr-6 border-r-2 border-red-500/40' : ''}">
      <div class="flex justify-between items-center text-[11px]"><b class="text-amber-300">${cm.author_name}</b><span class="text-gray-400">${toEn(new Date(cm.created_at).toLocaleDateString('en-GB'))}</span></div>
      ${cm.is_spoiler ? `<div onclick="this.classList.remove('blur-sm');this.nextElementSibling?.remove()" class="text-xs text-gray-200 leading-5 blur-sm cursor-pointer transition">${cm.body}</div><div class="text-[10px] text-amber-400">حاوی اسپویل — لمس کنید</div>` : `<p class="text-xs text-gray-200 leading-5">${cm.body}</p>`}
      <div class="flex gap-2 pt-1 text-[11px] items-center">
        <button onclick="voteComment('${cm.id}',1)" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 flex items-center gap-1">${thumbUpSvg}<span id="lk-${cm.id}">${toEn(cm.likes_count || 0)}</span></button>
        <button onclick="voteComment('${cm.id}',-1)" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 flex items-center gap-1">${thumbDnSvg}<span id="dl-${cm.id}">${toEn(cm.dislikes_count || 0)}</span></button>
        ${!isRep ? `<button onclick="S.replyTo='${cm.id}';$('cReplyHint').classList.remove('hidden');$('cBody').focus()" class="px-2.5 py-1 rounded-lg bg-white/10">پاسخ</button>` : ''}
      </div>
    </div>`;
  return parents.map(p => cCard(p) + children.filter(ch => ch.parent_id === p.id).map(ch => cCard(ch, true)).join('')).join('');
}

async function loadComments(tid) {
  const { data } = await sb.from('comments').select('*').eq('title_id', tid).neq('is_approved', false).order('created_at', { ascending: false });
  $('dComments').innerHTML = (data || []).length ? renderCommentsHtml(data) : '<div class="text-xs text-gray-400">اولین نظر را بنویسید!</div>';
}
async function postComment() {
  haptic(); const body = $('cBody').value.trim(); if (!body) return alert('متن نظر را بنویسید');
  const author = $('cAuthor').value.trim() || S.prof?.full_name || S.user?.email?.split('@')[0] || 'کاربر';
  const appr = !S.set.require_comment_approval;
  const { error } = await sb.from('comments').insert({ title_id: S.curTitle.id, user_id: S.user?.id || null, author_name: author, body, is_spoiler: $('cSpoiler').checked, parent_id: S.replyTo || null, is_approved: appr });
  if (error) return alert(error.message);
  $('cBody').value = ''; $('cSpoiler').checked = false; S.replyTo = null; $('cReplyHint').classList.add('hidden');
  if (!appr) alert('نظر شما پس از تایید مدیر نمایش داده می‌شود.'); else loadComments(S.curTitle.id);
}
async function voteComment(cid, val) { haptic(); const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: val }); if (data?.[0]) { $('lk-' + cid).innerText = toEn(data[0].likes_count); $('dl-' + cid).innerText = toEn(data[0].dislikes_count); } }

let myRate = { r: 5, st: 5, ac: 5, vf: 5, mu: 5 };
async function submitRating(r, k = 'r', val = null) {
  haptic(); if (val !== null) myRate[k] = val; else myRate.r = r;
  const { data } = await sb.rpc('rate_title_full', { p_tid: S.curTitle.id, p_vk: voterKey(), p_r: myRate.r, p_st: myRate.st, p_ac: myRate.ac, p_vf: myRate.vf, p_mu: myRate.mu });
  if (data?.[0]) { const d = data[0]; Object.assign(S.curTitle, { user_rating_avg: d.avg_rating, user_rating_count: d.total_votes, sub_story: d.s_st, sub_acting: d.s_ac, sub_vfx: d.s_vf, sub_music: d.s_mu }); renderRatingUI(); }
}

function renderRatingUI() {
  const avg = Number(S.curTitle.user_rating_avg || 0), pct = Math.round((avg / 5) * 100);
  $('dUserRateBadge').innerText = S.curTitle.user_rating_count ? `${toEn(pct)}% رضایت (${toEn(avg)}/5 از ${toEn(S.curTitle.user_rating_count)} رای)` : 'بدون امتیاز اعضا';
  $('dRateStars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button onclick="submitRating(${n})" class="text-lg leading-none ${n <= myRate.r ? 'text-amber-400' : 'text-gray-600'}">${n <= myRate.r ? '★' : '☆'}</button>`).join('');
  $('dSubRates').innerHTML = [['داستان', 'st', S.curTitle.sub_story], ['بازیگری', 'ac', S.curTitle.sub_acting], ['جلوه‌ها', 'vf', S.curTitle.sub_vfx], ['موسیقی', 'mu', S.curTitle.sub_music]].map(([lbl, k, v]) => `<div class="bg-black/40 p-2 rounded-xl flex justify-between items-center"><span>${lbl}: <b>${toEn(v || 0)}</b></span><select onchange="submitRating(myRate.r,'${k}',Number(this.value))" class="bg-white/10 rounded px-1 text-[10px]">${[1, 2, 3, 4, 5].map(x => `<option value="${x}" ${myRate[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`).join('');
}

async function shareTitle() {
  haptic(); const url = `https://amirmzshi-cell.github.io/BloodMovie/pro/index.html?title=${S.curTitle.id}`;
  const text = `${tName(S.curTitle)}\nIMDb: ${toEn(S.curTitle.imdb_rating || 8)}\n${(S.curTitle.description_fa || '').slice(0, 110)}...\n${url}`;
  if (navigator.share) navigator.share({ title: tName(S.curTitle), text, url }).catch(() => {});
  try { await navigator.clipboard.writeText(text); alert('متن و لینک مستقیم کپی شد!'); } catch (e) {}
}

function renderMovieSources() {
  document.querySelectorAll('.aud-t').forEach(b => { b.style.background = b.dataset.a === S.curAudio ? 'var(--p)' : ''; b.classList.toggle('bg-white/10', b.dataset.a !== S.curAudio); });
  const list = S.activeSrcs.filter(s => (s.audio_type || 'subbed') === S.curAudio && !isBlocked(s.video_url));
  $('dSourcesBox').innerHTML = list.length ? list.map(s => {
    const rIdx = S.activeSrcs.indexOf(s);
    return `<div class="p-3 rounded-2xl glass-card flex items-center justify-between gap-2"><div><span class="text-xs font-extrabold">${s.quality}</span> <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-amber-300">${s.release_type || 'WEB-DL'}</span></div><button onclick="checkGate(()=>startPlayer(null,S.activeSrcs,S.activeSubs,${rIdx}))" style="background:var(--p)" class="px-5 py-2 rounded-xl text-xs font-bold shadow">پخش آنلاین</button></div>`;
  }).join('') : '<div class="text-xs text-gray-400">لینکی برای این بخش صوتی ثبت نشده است.</div>';
}

async function openTitle(id) {
  haptic(12); S.curTitle = S.titles.find(x => x.id === id); if (!S.curTitle) return;
  applyPosterGlow(S.curTitle.poster_url || S.curTitle.banner_url, id);
  $('dBg').src = S.curTitle.banner_url || S.curTitle.poster_url || ''; $('dPoster').src = S.curTitle.poster_url || S.curTitle.banner_url || '';
  $('dName').innerText = S.curTitle.title_fa; $('dEnName').innerText = S.curTitle.title_en || '';
  $('dImdbBadge').innerHTML = imdbBadge(S.curTitle.imdb_rating); renderRatingUI();
  const co = S.countries.find(c => c.id === S.curTitle.country_id);
  $('dInfoGrid').innerHTML = [['سال', toEn(S.curTitle.release_year || '-')], ['زمان', toEn(S.curTitle.duration_minutes || 120) + ' دقیقه'], ['رده سنی', S.curTitle.age_rating || 'PG-13'], ['کشور', co ? co.name_fa : '-']].map(([k, v]) => `<div class="rounded-2xl glass-card p-2.5 text-center"><div class="text-[10px] text-gray-400">${k}</div><div class="text-xs font-extrabold mt-0.5">${v}</div></div>`).join('');
  $('dDesc').innerText = S.curTitle.description_fa || '';
  $('dCastBox').innerHTML = (S.curTitle.director_fa ? `<div class="rounded-2xl glass-card p-3 text-xs"><div class="text-[10px] text-gray-400">کارگردان</div><div class="font-bold mt-0.5">${S.curTitle.director_fa}</div></div>` : '') + (S.curTitle.cast_list ? `<div class="rounded-2xl glass-card p-3 text-xs"><div class="text-[10px] text-gray-400">بازیگران</div><div class="font-bold mt-0.5">${S.curTitle.cast_list}</div></div>` : '');
  const gal = S.curTitle.gallery_urls || [];
  $('dGalleryBox').innerHTML = gal.length ? `<h4 class="text-xs font-bold text-gray-300">گالری تصاویر</h4><div class="flex gap-2 overflow-x-auto no-scrollbar">${gal.map(u => `<img onclick="$('lbImg').src='${u}';$('lightboxModal').classList.remove('hidden')" src="${u}" class="w-36 h-24 object-cover rounded-xl cursor-pointer ring-1 ring-white/15 shrink-0" />`).join('')}</div>` : '';
  const gIds = S.tg.filter(x => x.title_id === id).map(x => x.genre_id);
  $('dGenres').innerHTML = S.genres.filter(g => gIds.includes(g.id)).map(g => `<span class="px-2.5 py-1 rounded-full bg-white/10 text-[11px]">${g.name_fa}</span>`).join('');
  $('dFavBtn').innerHTML = heartSvg(S.favs.some(f => f.title_id === id));
  $('dTrailerBtn').classList.toggle('hidden', !S.curTitle.trailer_url);
  if (S.curTitle.trailer_url) $('dTrailerBtn').onclick = () => startPlayer(null, [{ quality: 'Trailer', video_url: S.curTitle.trailer_url }], []);
  $('dSeasons').innerHTML = ''; $('dEpGroups').innerHTML = ''; $('dEpisodes').innerHTML = ''; $('dSourcesBox').innerHTML = ''; $('dAudioTabs').classList.add('hidden');
  renderSimilar(id, gIds); loadComments(id);
  sb.from('title_updates').select('*').eq('title_id', id).order('created_at', { ascending: false }).limit(5).then(({ data }) => {
    $('dUpdatesBox').innerHTML = (data || []).length ? `<div class="p-3 rounded-2xl glass-card space-y-1"><div class="text-xs font-bold text-amber-300">گزارش بروزرسانی‌ها</div>${data.map(u => `<div class="text-[11px] text-gray-300">• ${u.note_fa} (${toEn(new Date(u.created_at).toLocaleDateString('en-GB'))})</div>`).join('')}</div>` : '';
  });
  const dm = $('detailModal'); dm.scrollTop = 0; dm.classList.remove('hidden');
  requestAnimationFrame(() => { dm.classList.remove('scale-95', 'opacity-0'); });
  if (S.curTitle.type === 'movie') {
    const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    S.activeSrcs = vs || []; S.activeSubs = sub || [];
    if (S.activeSrcs.length) { S.curAudio = S.activeSrcs[0].audio_type || 'subbed'; $('dAudioTabs').classList.remove('hidden'); renderMovieSources(); }
  } else {
    const { data: se } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
    $('dSeasons').innerHTML = (se || []).map((s, i) => `<button onclick="loadSeasonEps('${s.id}', this)" class="s-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${i === 0 ? 'text-white' : 'bg-white/10'}" style="${i === 0 ? 'background:var(--p)' : ''}">${s.name_fa || 'فصل ' + toEn(s.season_number)}</button>`).join('');
    if (se?.[0]) loadSeasonEps(se[0].id);
  }
}
function closeDetail() { const dm = $('detailModal'); dm.classList.add('scale-95', 'opacity-0'); setTimeout(() => dm.classList.add('hidden'), 220); }
