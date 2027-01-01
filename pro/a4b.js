const heartSvg = (filled) => filled ? '<svg class="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' : '<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
const isBlocked = (u) => (S.set.blocked_domains || '').split(/[\n,]+/).map(x => x.trim().toLowerCase()).filter(Boolean).some(d => (u || '').toLowerCase().includes(d));

function openGenrePage(gid) {
  haptic(); const g = S.genres.find(x => x.id === gid); $('genreModalTitle').innerText = 'ژانر: ' + (g?.name_fa || '');
  const list = S.titles.filter(t => S.tg.some(x => x.title_id === t.id && x.genre_id === gid)).sort((a, b) => Number(b.imdb_rating || 0) - Number(a.imdb_rating || 0));
  $('genreModalList').innerHTML = list.map(x => `<div onclick="$('genreModal').classList.add('hidden');openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#14141C]"><img loading="lazy" src="${mediaUrl(x.poster_url || '')}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div><div class="absolute bottom-1.5 inset-x-1.5">${ratingsRow(x)}</div></div><div class="mt-1 text-xs font-bold truncate">${tName(x)}</div></div>`).join('');
  $('genreModal').classList.remove('hidden');
}

async function rate10(n) {
  haptic(18); $('userRateSheet').classList.add('hidden');
  const { data } = await sb.rpc('rate_title_10', { p_tid: S.curTitle.id, p_vk: voterKey(), p_r: n });
  if (data?.[0]) { S.curTitle.user_rating_avg = data[0].avg_rating; S.curTitle.user_rating_count = data[0].total_votes; $('dBadgesRow').innerHTML = ratingsRow(S.curTitle); }
  $('dMyScoreTxt').innerText = `امتیاز شما: ${toEn(n)} / 10`; renderRate10(n);
}
function renderRate10(sel = 0) { $('dRate10').innerHTML = [1,2,3,4,5,6,7,8,9,10].map(n => `<button onclick="rate10(${n})" class="py-2 rounded-xl text-xs font-black transition ${n <= sel ? 'bg-[#E50914] text-white' : 'bg-white/10 text-gray-300'}">${toEn(n)}</button>`).join(''); }

async function loadComments(tid) {
  const { data } = await sb.from('comments').select('*').eq('title_id', tid).neq('is_approved', false).order('created_at', { ascending: false });
  const parents = (data || []).filter(c => !c.parent_id), ch = (data || []).filter(c => c.parent_id);
  const cCard = (cm, rep = false) => `<div class="p-3 rounded-2xl bg-white/[0.05] space-y-1.5 ${rep ? 'mr-5 border-r-2 border-red-500/40' : ''}"><div class="flex justify-between text-[11px]"><b class="text-amber-300">${cm.author_name}</b><span class="text-gray-400">${toEn(new Date(cm.created_at).toLocaleDateString('en-GB'))}</span></div>${cm.is_spoiler ? `<div onclick="this.classList.remove('blur-sm')" class="text-xs blur-sm cursor-pointer">${cm.body}</div>` : `<p class="text-xs text-gray-200">${cm.body}</p>`}<div class="flex gap-2 text-[11px]"><button onclick="voteComment('${cm.id}',1)" class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">👍 <span id="lk-${cm.id}">${toEn(cm.likes_count || 0)}</span></button><button onclick="voteComment('${cm.id}',-1)" class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">👎 <span id="dl-${cm.id}">${toEn(cm.dislikes_count || 0)}</span></button>${!rep ? `<button onclick="S.replyTo='${cm.id}';$('cReplyHint').classList.remove('hidden')" class="px-2 py-0.5 rounded bg-white/10">پاسخ</button>` : ''}</div></div>`;
  $('dComments').innerHTML = parents.map(p => cCard(p) + ch.filter(x => x.parent_id === p.id).map(x => cCard(x, true)).join('')).join('') || '<div class="text-xs text-gray-400">اولین نظر را بنویسید!</div>';
}
async function postComment() {
  haptic(); const b = $('cBody').value.trim(); if (!b) return;
  const { error } = await sb.from('comments').insert({ title_id: S.curTitle.id, user_id: S.user?.id || null, author_name: $('cAuthor').value.trim() || S.prof?.full_name || 'کاربر', body: b, is_spoiler: $('cSpoiler').checked, parent_id: S.replyTo || null });
  if (error) return alert(error.message);
  $('cBody').value = ''; S.replyTo = null; $('cReplyHint').classList.add('hidden'); loadComments(S.curTitle.id);
}
async function voteComment(cid, v) { haptic(); const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: v }); if (data?.[0]) { $('lk-' + cid).innerText = toEn(data[0].likes_count); $('dl-' + cid).innerText = toEn(data[0].dislikes_count); } }
async function shareTitle() { haptic(); const u = `https://amirmzshi-cell.github.io/BloodMovie/pro/index.html?title=${S.curTitle.id}`; if (navigator.share) navigator.share({ title: tName(S.curTitle), url: u }).catch(() => {}); navigator.clipboard?.writeText(u); alert('لینک کپی شد!'); }
function reportBroken() { openReqModal('broken_link', tName(S.curTitle)); }

function renderMovieSources() {
  document.querySelectorAll('.aud-t').forEach(b => { b.style.background = b.dataset.a === S.curAudio ? 'var(--p)' : ''; b.classList.toggle('bg-white/10', b.dataset.a !== S.curAudio); });
  const list = S.activeSrcs.filter(s => (s.audio_type || 'subbed') === S.curAudio && !isBlocked(s.video_url));
  $('dSourcesBox').innerHTML = list.map(s => `<div class="p-3 rounded-2xl bg-white/[0.06] flex justify-between items-center"><span class="text-xs font-bold">${s.quality} • ${s.release_type || 'WEB-DL'}</span><button onclick="checkGate(()=>startPlayer(null,S.activeSrcs,S.activeSubs,${S.activeSrcs.indexOf(s)}))" style="background:var(--p)" class="px-5 py-2 rounded-xl text-xs font-bold">پخش آنلاین</button></div>`).join('') || '<div class="text-xs text-gray-400">لینکی نیست.</div>';
}

function setSerAudio(aud) {
  S.serAudio = aud;
  $('serBtnDub').className = `py-2.5 rounded-xl text-xs font-extrabold ${aud === 'dubbed' ? 'bg-red-600 text-white ring-2 ring-red-400' : 'bg-red-600/25 text-red-200'}`;
  $('serBtnSub').className = `py-2.5 rounded-xl text-xs font-extrabold ${aud === 'subbed' ? 'bg-blue-600 text-white ring-2 ring-blue-400' : 'bg-blue-600/25 text-blue-200'}`;
  const list = S.curEps.filter(ep => (ep.video_sources || []).some(v => (v.audio_type || 'subbed') === aud));
  $('dEpisodes').innerHTML = list.map(ep => {
    const rIdx = S.curEps.indexOf(ep);
    return `<button onclick="openEpQualitySheet(${rIdx}, this)" class="w-full p-3.5 rounded-2xl bg-white/[0.06] ring-1 ring-white/10 flex justify-between items-center text-xs font-bold active:scale-95 transition"><span>قسمت ${toEn(ep.episode_number)}: ${ep.title_fa}</span><span class="px-2.5 py-1 rounded-lg bg-white/10 text-[10px]">انتخاب کیفیت ▼</span></button>`;
  }).join('') || '<div class="text-xs text-gray-400 text-center py-3">قسمتی برای این بخش ثبت نشده است.</div>';
}

function openEpQualitySheet(epIdx, btn) {
  haptic(); const ep = S.curEps[epIdx]; if (!ep) return;
  const srcs = (ep.video_sources || []).filter(v => (v.audio_type || 'subbed') === S.serAudio && !isBlocked(v.video_url));
  $('epQTitle').innerText = `کیفیت قسمت ${toEn(ep.episode_number)} (${S.serAudio === 'dubbed' ? 'دوبله فارسی' : 'زیرنویس فارسی'})`;
  $('epQList').innerHTML = srcs.map(v => `<button onclick="$('epQualitySheet').classList.add('hidden');checkGate(()=>playEpIdx(${epIdx},${ep.video_sources.indexOf(v)}))" class="w-full p-3 rounded-2xl bg-white/10 hover:bg-red-600 flex justify-between items-center text-xs font-bold"><span>کیفیت ${v.quality} (${v.release_type || 'WEB-DL'})</span><span class="px-3 py-1 rounded-xl bg-[#E50914]">پخش آنلاین ▶</span></button>`).join('') || '<div class="text-xs text-gray-400 text-center">کیفیتی یافت نشد.</div>';
  openAnchoredMenu('epQualitySheet', btn);
}

async function openTitle(id) {
  haptic(12); S.curTitle = S.titles.find(x => x.id === id); if (!S.curTitle) return;
  $('dBg').src = mediaUrl(S.curTitle.banner_url || S.curTitle.poster_url || ''); $('dPoster').src = mediaUrl(S.curTitle.poster_url || S.curTitle.banner_url || '');
  $('dName').innerText = S.curTitle.title_fa; $('dEnName').innerText = S.curTitle.title_en || ''; $('dBadgesRow').innerHTML = ratingsRow(S.curTitle);
  const co = S.countries.find(c => c.id === S.curTitle.country_id);
  $('dInfoGrid').innerHTML = [['سال', toEn(S.curTitle.release_year || '-')], ['زمان', toEn(S.curTitle.duration_minutes || 120) + 'د'], ['سن', S.curTitle.age_rating || 'PG'], ['کشور', co ? co.name_fa : '-']].map(([k, v]) => `<div class="rounded-lg bg-white/[0.05] py-1 px-1 text-center"><div class="text-[8px] text-gray-400">${k}</div><div class="text-[10px] font-bold truncate">${v}</div></div>`).join('');
  $('dDesc').innerText = S.curTitle.description_fa || ''; $('dCastBox').innerHTML = (S.curTitle.director_fa ? `<div class="rounded-xl bg-white/[0.05] p-2.5 text-xs">کارگردان: <b>${S.curTitle.director_fa}</b></div>` : '') + (S.curTitle.cast_list ? `<div class="rounded-xl bg-white/[0.05] p-2.5 text-xs">بازیگران: <b>${S.curTitle.cast_list}</b></div>` : '');
  const gal = S.curTitle.gallery_urls || []; $('dGalleryBox').innerHTML = gal.length ? `<div class="flex gap-2 overflow-x-auto no-scrollbar">${gal.map(u => `<img loading="lazy" onclick="$('lbImg').src='${mediaUrl(u)}';$('lightboxModal').classList.remove('hidden')" src="${mediaUrl(u)}" class="w-32 h-20 object-cover rounded-xl cursor-pointer shrink-0" />`).join('')}</div>` : '';
  const gIds = S.tg.filter(x => x.title_id === id).map(x => x.genre_id);
  $('dGenres').innerHTML = S.genres.filter(g => gIds.includes(g.id)).map(g => `<button onclick="openGenrePage(${g.id})" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-red-600 text-[10px] font-bold">${g.name_fa}</button>`).join('');
  $('dFavBtn').innerHTML = heartSvg(S.favs.some(f => f.title_id === id)); renderRate10(0);
  const sims = S.titles.filter(x => x.id !== id).slice(0, 8); $('dSimilar').innerHTML = sims.length ? `<h3 class="font-bold text-xs pt-2">عناوین مشابه</h3><div class="flex gap-3 overflow-x-auto no-scrollbar pb-2">${sims.map(x => cardHtml(x)).join('')}</div>` : '';
  $('ad-detail-mid').innerHTML = renderAdsAt(S.curTitle.type === 'movie' ? 'movie_detail' : 'series_detail', 'middle');
  $('dSeasons').innerHTML = ''; $('dSeasonRecap').innerHTML = ''; $('dEpisodes').innerHTML = ''; $('dSourcesBox').innerHTML = ''; $('dAudioTabs').classList.add('hidden'); $('dSerAudioWrap').classList.add('hidden');
  loadComments(id); $('detailModal').scrollTop = 0; $('detailModal').classList.remove('hidden');
  if (S.curTitle.type === 'movie') {
    const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    S.activeSrcs = vs || []; S.activeSubs = sub || [];
    if (S.activeSrcs.length) { S.curAudio = S.activeSrcs[0].audio_type || 'subbed'; $('dAudioTabs').classList.remove('hidden'); renderMovieSources(); }
  } else {
    const { data: se } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
    S.curSeasons = se || [];
    $('dSeasons').innerHTML = S.curSeasons.map((s, i) => `<button onclick="loadSeasonEps('${s.id}', this)" class="s-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${i === 0 ? 'bg-red-600 text-white' : 'bg-white/10'}">${s.name_fa || 'فصل ' + toEn(s.season_number)}</button>`).join('');
    if (S.curSeasons[0]) loadSeasonEps(S.curSeasons[0].id);
  }
}
async function loadSeasonEps(sid, btn) {
  if (btn) { document.querySelectorAll('.s-tab').forEach(b => b.className = 's-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 bg-white/10'); btn.className = 's-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 bg-red-600 text-white'; }
  const curS = (S.curSeasons || []).find(s => s.id === sid);
  $('dSeasonRecap').innerHTML = (curS?.recap_enabled && curS?.recap_fa?.trim()) ? `<div class="rounded-2xl bg-gradient-to-l from-amber-950/50 to-red-950/35 border border-amber-500/40 p-3.5 space-y-1.5"><div class="flex items-center justify-between text-xs"><b class="text-amber-300">در فصل قبل چه گذشت؟</b><span class="px-2 py-0.5 rounded-full bg-red-600/30 border border-red-500/50 text-[10px] font-bold text-red-300">⚠ هشدار اسپویل</span></div><p class="text-xs text-gray-200 leading-5 line-clamp-5 whitespace-pre-line">${curS.recap_fa.split(/\r?\n/).slice(0,5).join('\n')}</p></div>` : '';
  const { data } = await sb.from('episodes').select('*, video_sources(*), subtitles(*)').eq('season_id', sid).order('episode_number');
  S.curEps = data || []; $('dSerAudioWrap').classList.remove('hidden');
  const hasDub = S.curEps.some(e => (e.video_sources || []).some(v => v.audio_type === 'dubbed'));
  setSerAudio(hasDub ? 'dubbed' : 'subbed');
}
function closeDetail() { $('detailModal').classList.add('hidden'); }
