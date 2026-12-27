function renderCommentsHtml(list) {
  const parents = list.filter(c => !c.parent_id), children = list.filter(c => c.parent_id);
  const cCard = (cm, isRep = false) => `
    <div class="p-3 rounded-2xl ${glassCls()} space-y-1.5 ${isRep ? 'mr-6 border-r-2 border-red-500/40' : ''}">
      <div class="flex justify-between items-center text-[11px]"><b class="text-amber-300">${cm.author_name}</b><span class="text-gray-400">${new Date(cm.created_at).toLocaleDateString('fa-IR')}</span></div>
      ${cm.is_spoiler ? `<div onclick="this.classList.remove('blur-sm');this.nextElementSibling?.remove()" class="text-xs text-gray-200 leading-5 blur-sm cursor-pointer transition">${cm.body}</div><div class="text-[10px] text-amber-400">حاوی اسپویل — برای خواندن متن بالا را لمس کنید</div>` : `<p class="text-xs text-gray-200 leading-5">${cm.body}</p>`}
      <div class="flex gap-2 pt-1 text-[11px]">
        <button onclick="voteComment('${cm.id}',1)" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300">پسند <span id="lk-${cm.id}">${cm.likes_count || 0}</span></button>
        <button onclick="voteComment('${cm.id}',-1)" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300">ناپسند <span id="dl-${cm.id}">${cm.dislikes_count || 0}</span></button>
        ${!isRep ? `<button onclick="S.replyTo='${cm.id}';$('cReplyHint').classList.remove('hidden');$('cBody').focus()" class="px-2.5 py-1 rounded-lg bg-white/10">پاسخ</button>` : ''}
      </div>
    </div>`;
  return parents.map(p => cCard(p) + children.filter(ch => ch.parent_id === p.id).map(ch => cCard(ch, true)).join('')).join('');
}

async function loadComments(tid) {
  const { data } = await sb.from('comments').select('*').eq('title_id', tid).order('created_at', { ascending: false });
  $('dComments').innerHTML = (data || []).length ? renderCommentsHtml(data) : '<div class="text-xs text-gray-400">اولین نظر را بنویسید!</div>';
}

async function postComment() {
  const body = $('cBody').value.trim(); if (!body) return alert('متن نظر را بنویسید');
  const author = $('cAuthor').value.trim() || S.prof?.full_name || S.user?.email?.split('@')[0] || 'کاربر';
  const { error } = await sb.from('comments').insert({ title_id: S.curTitle.id, user_id: S.user?.id || null, author_name: author, body, is_spoiler: $('cSpoiler').checked, parent_id: S.replyTo || null });
  if (error) return alert(error.message);
  $('cBody').value = ''; $('cSpoiler').checked = false; S.replyTo = null; $('cReplyHint').classList.add('hidden'); loadComments(S.curTitle.id);
}

async function voteComment(cid, val) {
  const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: val });
  if (data?.[0]) { $('lk-' + cid).innerText = data[0].likes_count; $('dl-' + cid).innerText = data[0].dislikes_count; }
}

async function rateTitle(r) {
  const { data } = await sb.rpc('rate_title', { p_title_id: S.curTitle.id, p_voter_key: voterKey(), p_rating: r });
  if (data?.[0]) { S.curTitle.user_rating_avg = data[0].avg_rating; S.curTitle.user_rating_count = data[0].total_votes; $('dUserRateBadge').innerText = `امتیاز اعضا: ${data[0].avg_rating}/5 (${data[0].total_votes})`; }
  renderRateBtns(r);
}
function renderRateBtns(sel = 0) {
  $('dRateStars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button onclick="rateTitle(${n})" class="w-7 h-7 rounded-lg text-xs font-black ${n <= sel ? 'bg-amber-400 text-black' : 'bg-white/10 text-gray-300'}">${n}</button>`).join('');
}

async function shareTitle() {
  const url = `https://amirmzshi-cell.github.io/BloodMovie/pro/index.html?title=${S.curTitle.id}`;
  const text = `🎬 ${tName(S.curTitle)}\nIMDb: ${S.curTitle.imdb_rating || 8}\n${(S.curTitle.description_fa || '').slice(0, 120)}...\nتماشای آنلاین در BLOODMOVIE:\n${url}`;
  if (navigator.share) { navigator.share({ title: tName(S.curTitle), text, url }).catch(() => {}); }
  try { await navigator.clipboard.writeText(text); alert('لینک و مشخصات فیلم کپی شد! می‌توانید در تلگرام یا اینستاگرام بفرستید.'); } catch (e) {}
}

function renderMovieSources() {
  document.querySelectorAll('.aud-t').forEach(b => { b.style.background = b.dataset.a === S.curAudio ? 'var(--p)' : ''; b.classList.toggle('bg-white/10', b.dataset.a !== S.curAudio); });
  const list = S.activeSrcs.filter(s => (s.audio_type || 'subbed') === S.curAudio);
  $('dSourcesBox').innerHTML = list.length ? list.map(s => {
    const rIdx = S.activeSrcs.indexOf(s);
    return `<div class="p-3 rounded-2xl ${glassCls()} flex items-center justify-between gap-2"><div><span class="text-xs font-extrabold">${s.quality}</span> <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-amber-300">${s.release_type || 'WEB-DL'}</span></div><button onclick="checkGate(()=>startPlayer(null,S.activeSrcs,S.activeSubs,${rIdx}))" style="background:var(--p)" class="px-5 py-2 rounded-xl text-xs font-bold shadow">پخش آنلاین</button></div>`;
  }).join('') : '<div class="text-xs text-gray-400">لینکی برای این بخش صوتی ثبت نشده است.</div>';
}

async function openTitle(id) {
  S.curTitle = S.titles.find(x => x.id === id); if (!S.curTitle) return;
  $('dBg').src = S.curTitle.banner_url || S.curTitle.poster_url || ''; $('dPoster').src = S.curTitle.poster_url || S.curTitle.banner_url || '';
  $('dName').innerText = tName(S.curTitle); $('dImdbBadge').innerHTML = imdbBadge(S.curTitle.imdb_rating);
  $('dUserRateBadge').innerText = S.curTitle.user_rating_count ? `امتیاز اعضا: ${S.curTitle.user_rating_avg}/5 (${S.curTitle.user_rating_count})` : 'اولین امتیاز را بدهید';
  const co = S.countries.find(c => c.id === S.curTitle.country_id);
  $('dInfoGrid').innerHTML = [
    ['سال ساخت', S.curTitle.release_year || '-'], ['مدت زمان', (S.curTitle.duration_minutes || 120) + ' دقیقه'],
    ['رده سنی', S.curTitle.age_rating || 'PG-13'], ['کشور', co ? co.name_fa : '-']
  ].map(([k, v]) => `<div class="rounded-2xl ${glassCls()} p-2.5 text-center"><div class="text-[10px] text-gray-400">${k}</div><div class="text-xs font-extrabold mt-0.5">${v}</div></div>`).join('');
  $('dDesc').innerText = S.curTitle.description_fa || '';
  $('dCastBox').innerHTML = (S.curTitle.director_fa ? `<div class="rounded-2xl ${glassCls()} p-3 text-xs"><div class="text-[10px] text-gray-400">کارگردان</div><div class="font-bold mt-0.5">${S.curTitle.director_fa}</div></div>` : '') + (S.curTitle.cast_list ? `<div class="rounded-2xl ${glassCls()} p-3 text-xs"><div class="text-[10px] text-gray-400">بازیگران</div><div class="font-bold mt-0.5">${S.curTitle.cast_list}</div></div>` : '');
  const gal = S.curTitle.gallery_urls || [];
  $('dGalleryBox').innerHTML = gal.length ? `<h4 class="text-xs font-bold text-gray-300">گالری تصاویر</h4><div class="flex gap-2 overflow-x-auto no-scrollbar">${gal.map(u => `<img onclick="$('lbImg').src='${u}';$('lightboxModal').classList.remove('hidden')" src="${u}" class="w-36 h-24 object-cover rounded-xl cursor-pointer ring-1 ring-white/15 shrink-0" />`).join('')}</div>` : '';
  const gIds = S.tg.filter(x => x.title_id === id).map(x => x.genre_id);
  $('dGenres').innerHTML = S.genres.filter(g => gIds.includes(g.id)).map(g => `<span class="px-2.5 py-1 rounded-full bg-white/10 text-[11px]">${g.name_fa}</span>`).join('');
  $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? 'حذف از لیست' : '+ لیست من';
  $('dTrailerBtn').classList.toggle('hidden', !S.curTitle.trailer_url);
  if (S.curTitle.trailer_url) $('dTrailerBtn').onclick = () => startPlayer(null, [{ quality: 'Trailer', video_url: S.curTitle.trailer_url }], []);
  renderRateBtns(0); $('dSeasons').innerHTML = ''; $('dEpGroups').innerHTML = ''; $('dEpisodes').innerHTML = ''; $('dSourcesBox').innerHTML = ''; $('dAudioTabs').classList.add('hidden');
  renderSimilar(id, gIds); loadComments(id);
  sb.from('title_updates').select('*').eq('title_id', id).order('created_at', { ascending: false }).limit(5).then(({ data }) => {
    $('dUpdatesBox').innerHTML = (data || []).length ? `<div class="p-3 rounded-2xl ${glassCls()} space-y-1"><div class="text-xs font-bold text-amber-300">گزارش بروزرسانی‌ها</div>${data.map(u => `<div class="text-[11px] text-gray-300">• ${u.note_fa} (${new Date(u.created_at).toLocaleDateString('fa-IR')})</div>`).join('')}</div>` : '';
  });
  $('detailModal').scrollTop = 0; $('detailModal').classList.remove('hidden');
  if (S.curTitle.type === 'movie') {
    const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    S.activeSrcs = vs || []; S.activeSubs = sub || [];
    if (S.activeSrcs.length) { S.curAudio = S.activeSrcs[0].audio_type || 'subbed'; $('dAudioTabs').classList.remove('hidden'); renderMovieSources(); }
  } else {
    const { data: se } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
    $('dSeasons').innerHTML = (se || []).map((s, i) => `<button onclick="loadSeasonEps('${s.id}', this)" class="s-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${i === 0 ? 'text-white' : 'bg-white/10'}" style="${i === 0 ? 'background:var(--p)' : ''}">${s.name_fa || 'فصل ' + s.season_number}</button>`).join('');
    if (se?.[0]) loadSeasonEps(se[0].id);
  }
}
