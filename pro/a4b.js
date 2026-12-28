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
  try {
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
    const dm = $('detailModal'); dm.scrollTop = 0; dm.classList.remove('hidden'); dm.style.opacity = '1'; dm.style.transform = 'scale(1)';
    if (S.curTitle.type === 'movie') {
      const [{ data: vs }, { data: sub }] = await Promise.all([sb.from('video_sources').select('*').eq('title_id', id), sb.from('subtitles').select('*').eq('title_id', id)]);
      S.activeSrcs = vs || []; S.activeSubs = sub || [];
      if (S.activeSrcs.length) { S.curAudio = S.activeSrcs[0].audio_type || 'subbed'; $('dAudioTabs').classList.remove('hidden'); renderMovieSources(); }
    } else {
      const { data: se } = await sb.from('seasons').select('*').eq('title_id', id).order('season_number');
      $('dSeasons').innerHTML = (se || []).map((s, i) => `<button onclick="loadSeasonEps('${s.id}', this)" class="s-tab px-4 py-2 rounded-xl text-xs font-bold shrink-0 ${i === 0 ? 'text-white' : 'bg-white/10'}" style="${i === 0 ? 'background:var(--p)' : ''}">${s.name_fa || 'فصل ' + toEn(s.season_number)}</button>`).join('');
      if (se?.[0]) loadSeasonEps(se[0].id);
    }
  } catch (e) { alert('خطا در باز کردن: ' + e.message); }
}
function closeDetail() { const dm = $('detailModal'); dm.style.opacity = '0'; dm.style.transform = 'scale(0.95)'; setTimeout(() => dm.classList.add('hidden'), 200); }
