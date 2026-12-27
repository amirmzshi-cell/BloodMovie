async function loadComments(tid) {
  const { data } = await sb.from('comments').select('*').eq('title_id', tid).order('created_at', { ascending: false });
  $('dComments').innerHTML = (data || []).map(cm => `
    <div class="p-3 rounded-2xl ${glassCls()} space-y-1.5">
      <div class="flex justify-between items-center text-[11px]"><b class="text-amber-300">${cm.author_name}</b><span class="text-gray-400">${new Date(cm.created_at).toLocaleDateString('fa-IR')}</span></div>
      <p class="text-xs text-gray-200 leading-5">${cm.body}</p>
      <div class="flex gap-3 pt-1 text-xs">
        <button onclick="voteComment('${cm.id}',1)" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300">پسند <span id="lk-${cm.id}">${cm.likes_count || 0}</span></button>
        <button onclick="voteComment('${cm.id}',-1)" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300">ناپسند <span id="dl-${cm.id}">${cm.dislikes_count || 0}</span></button>
      </div>
    </div>`).join('') || '<div class="text-xs text-gray-400">اولین نظر را شما بنویسید!</div>';
}

async function postComment() {
  const body = $('cBody').value.trim(); if (!body) return alert('متن نظر را بنویسید');
  const author = $('cAuthor').value.trim() || S.prof?.full_name || S.user?.email?.split('@')[0] || 'کاربر';
  const { error } = await sb.from('comments').insert({ title_id: S.curTitle.id, user_id: S.user?.id || null, author_name: author, body });
  if (error) return alert(error.message);
  $('cBody').value = ''; loadComments(S.curTitle.id);
}

async function voteComment(cid, val) {
  const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: val });
  if (data?.[0]) { $('lk-' + cid).innerText = data[0].likes_count; $('dl-' + cid).innerText = data[0].dislikes_count; }
}

const audLabel = (a) => a === 'dubbed' ? 'دوبله فارسی' : a === 'original' ? 'زبان اصلی' : 'زیرنویس فارسی';

function renderMovieSources() {
  const list = S.curAudio === 'all' ? S.activeSrcs : S.activeSrcs.filter(s => (s.audio_type || 'subbed') === S.curAudio);
  $('dSourcesBox').innerHTML = list.length ? list.map(s => {
    const rIdx = S.activeSrcs.indexOf(s), dlUrl = s.download_url || s.video_url;
    return `<div class="p-3 rounded-2xl ${glassCls()} flex flex-wrap items-center justify-between gap-2">
      <div><span class="text-xs font-extrabold">${s.quality}</span> <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 text-amber-300">${s.release_type || 'WEB-DL'}</span> <span class="text-[10px] text-emerald-300">${audLabel(s.audio_type)}</span></div>
      <div class="flex gap-1.5">
        <button onclick="checkGate(()=>startPlayer(null,S.activeSrcs,S.activeSubs,${rIdx}))" style="background:var(--p)" class="px-3 py-1.5 rounded-xl text-[11px] font-bold">پخش</button>
        <button onclick="checkGate(()=>openExternal('${s.video_url}','mx'))" class="px-2.5 py-1.5 rounded-xl bg-indigo-600/40 text-indigo-200 text-[11px] font-bold">MX</button>
        <button onclick="checkGate(()=>downloadDirect('${dlUrl}','${(S.curTitle.title_en || 'BloodMovie').replace(/\s+/g,'_')}_${s.quality}.mp4'))" class="px-2.5 py-1.5 rounded-xl bg-emerald-600/35 text-emerald-200 text-[11px] font-bold">دانلود</button>
      </div>
    </div>`;
  }).join('') : '<div class="text-xs text-gray-400">لینکی برای این گروه صوتی ثبت نشده است.</div>';
}

async function openTitle(id) {
  S.curTitle = S.titles.find(x => x.id === id); if (!S.curTitle) return;
  $('dBg').src = S.curTitle.banner_url || S.curTitle.poster_url || ''; $('dPoster').src = S.curTitle.poster_url || S.curTitle.banner_url || '';
  $('dName').innerText = tName(S.curTitle);
  const co = S.countries.find(c => c.id === S.curTitle.country_id);
  $('dMeta').innerText = `★ ${S.curTitle.imdb_rating || 0} • ${S.curTitle.release_year || ''}${co ? ' • ' + co.name_fa : ''}${S.curTitle.duration_minutes ? ' • ' + S.curTitle.duration_minutes + ' دقیقه' : ''} • ${S.curTitle.age_rating || 'PG-13'}`;
  $('dDesc').innerText = S.curTitle.description_fa || '';
  $('dCastBox').innerHTML = `${S.curTitle.director_fa ? `<div><b class="text-gray-400">کارگردان:</b> ${S.curTitle.director_fa}</div>` : ''}${S.curTitle.cast_list ? `<div><b class="text-gray-400">بازیگران:</b> ${S.curTitle.cast_list}</div>` : ''}`;
  const gal = S.curTitle.gallery_urls || [];
  $('dGalleryBox').innerHTML = gal.length ? `<h4 class="text-xs font-bold text-gray-300">گالری تصاویر</h4><div class="flex gap-2 overflow-x-auto no-scrollbar">${gal.map(u => `<img onclick="$('lbImg').src='${u}';$('lightboxModal').classList.remove('hidden')" src="${u}" class="w-36 h-24 object-cover rounded-xl cursor-pointer ring-1 ring-white/15 shrink-0" />`).join('')}</div>` : '';
  const gIds = S.tg.filter(x => x.title_id === id).map(x => x.genre_id);
  $('dGenres').innerHTML = S.genres.filter(g => gIds.includes(g.id)).map(g => `<span class="px-2.5 py-1 rounded-full bg-white/10 text-[11px]">${g.name_fa}</span>`).join('');
  $('dFavBtn').innerText = S.favs.some(f => f.title_id === id) ? 'حذف از لیست' : '+ لیست من';
  $('dTrailerBtn').classList.toggle('hidden', !S.curTitle.trailer_url);
  if (S.curTitle.trailer_url) $('dTrailerBtn').onclick = () => startPlayer(null, [{ quality: 'Trailer', video_url: S.curTitle.trailer_url }], []);
  $('dSeasons').innerHTML = ''; $('dEpisodes').innerHTML = ''; $('dSourcesBox').innerHTML = ''; $('dAudioTabs').classList.add('hidden');
  renderSimilar(id, gIds); loadComments(id);
  sb.from('title_updates').select('*').eq('title_id', id).order('created_at', { ascending: false }).limit(5).then(({ data }) => {
    $('dUpdatesBox').innerHTML = (data || []).length ? `<div class="p-3 rounded-2xl ${glassCls()} space-y-1"><div class="text-xs font-bold text-amber-300">تاریخچه بروزرسانی‌ها</div>${data.map(u => `<div class="text-[11px] text-gray-300">• ${u.note_fa} (${new Date(u.created_at).toLocaleDateString('fa-IR')})</div>`).join('')}</div>` : '';
  });
  $('detailModal').scrollTop = 0; $('detailModal').classList.remove('hidden');
  if (S.curTitle.type === 'movie') {
    const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
    S.activeSrcs = vs || []; S.activeSubs = sub || []; S.curAudio = 'all';
    if (S.activeSrcs.length) { $('dAudioTabs').classList.remove('hidden'); renderMovieSources(); }
  } else {
    const { data: se } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
    $('dSeasons').innerHTML = (se || []).map((s, i) => `<button onclick="loadSeasonEps('${s.id}', this)" class="s-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${i === 0 ? 'text-white' : 'bg-white/10'}" style="${i === 0 ? 'background:var(--p)' : ''}">${s.name_fa || 'فصل ' + s.season_number}</button>`).join('');
    if (se?.[0]) loadSeasonEps(se[0].id);
  }
}
