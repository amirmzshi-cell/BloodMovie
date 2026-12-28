async function loadAdminExtras() {
  const [s, sec, ads, users, cmts, reqs, epsC, polls, pres, wLogs, sLogs, pops, cmps, sps, vs, tools] = await Promise.all([
    sb.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('home_sections').select('*').order('sort_order'), sb.from('ads').select('*').order('created_at', { ascending: false }),
    sb.from('profiles').select('*').order('created_at', { ascending: false }),
    sb.from('comments').select('*, titles(title_fa)').order('created_at', { ascending: false }).limit(60),
    sb.from('requests_reports').select('*').order('created_at', { ascending: false }).limit(30),
    sb.from('episodes').select('*', { count: 'exact', head: true }),
    sb.from('polls').select('*').order('created_at', { ascending: false }),
    sb.from('app_presence').select('*', { count: 'exact', head: true }).gte('last_seen', new Date(Date.now() - 180000).toISOString()),
    sb.from('watch_logs').select('watch_hour').limit(500), sb.from('search_logs').select('query').eq('results_count', 0).limit(300),
    sb.from('popups').select('*').order('created_at', { ascending: false }),
    sb.from('campaigns').select('*').order('created_at', { ascending: false }),
    sb.from('sponsors').select('*').order('sort_order'),
    sb.from('video_sources').select('audio_type'),
    sb.from('tool_events').select('event_type').limit(500)
  ]);
  state.sections = sec.data || []; state.comments = cmts.data || []; state.users = users.data || [];
  const uList = state.users, wkAgo = Date.now() - 7 * 86400000;
  const newUsersWk = uList.filter(u => new Date(u.created_at).getTime() > wkAgo).length;
  const totalV = state.titles.reduce((a, b) => a + (b.views_count || 0), 0);
  $('growthCard').innerText = `گزارش رشد هفته: ${toEn(newUsersWk)} کاربر جدید در 7 روز اخیر و مجموع ${toEn(totalV)} بازدید ثبت شده است.`;
  $('statOnline').innerText = toEn(pres.count || 0);
  $('statMovies').innerText = toEn(state.titles.filter(x => x.type === 'movie').length);
  $('statSeries').innerText = toEn(state.titles.filter(x => x.type === 'series').length);
  $('statEps').innerText = toEn(epsC.count || 0);
  const regC = uList.filter(u => u.role === 'user').length;
  $('statConv').innerText = toEn(uList.length ? Math.round((regC / Math.max(1, uList.length)) * 100) : 0) + '%';
  const lC = (tools.data || []).filter(x => x.event_type === 'lucky').length, pC = (tools.data || []).filter(x => x.event_type === 'poll').length;
  $('statTools').innerText = `${toEn(lC)} / ${toEn(pC)}`;

  const vAll = vs.data || [], dubC = vAll.filter(x => x.audio_type === 'dubbed').length, subC = vAll.filter(x => x.audio_type === 'subbed').length, orgC = vAll.filter(x => x.audio_type === 'original').length, vTot = Math.max(1, vAll.length);
  $('audioShareChart').innerHTML = [['دوبله', dubC, 'bg-emerald-500'], ['زیرنویس', subC, 'bg-amber-500'], ['اورجینال', orgC, 'bg-indigo-500']].map(([l, n, col]) => `<div class="text-xs space-y-1"><div class="flex justify-between"><span>${l}</span><span>${toEn(Math.round((n / vTot) * 100))}%</span></div><div class="h-2 rounded bg-white/10"><div class="h-full rounded ${col}" style="width:${Math.round((n / vTot) * 100)}%"></div></div></div>`).join('');

  const staff = uList.filter(u => u.role === 'admin' || u.role === 'uploader');
  $('staffStatsList').innerHTML = staff.map(st => { const mine = state.titles.filter(t => t.created_by === st.id); return `<div class="flex justify-between text-xs bg-black/40 p-2 rounded-lg"><span>${st.full_name || st.role}</span><span>${toEn(mine.length)} اثر / ${toEn(mine.reduce((a, b) => a + (b.views_count || 0), 0))} بازدید</span></div>`; }).join('') || '<div class="text-xs text-gray-400">موردی نیست.</div>';

  const hrMap = {}; (wLogs.data || []).forEach(w => hrMap[w.watch_hour] = (hrMap[w.watch_hour] || 0) + 1);
  $('peakHoursChart').innerHTML = Object.entries(hrMap).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([h, cnt]) => `<div class="flex justify-between text-xs bg-black/40 p-2 rounded-lg"><span>ساعت ${toEn(h)}:00</span><span class="text-emerald-400">${toEn(cnt)}</span></div>`).join('') || '<div class="text-xs text-gray-400">داده‌ای نیست.</div>';

  const qMap = {}; (sLogs.data || []).forEach(q => qMap[q.query] = (qMap[q.query] || 0) + 1);
  $('missingSearchesList').innerHTML = Object.entries(qMap).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([q, cnt]) => `<div class="flex justify-between text-xs bg-black/40 p-2 rounded-lg"><span>${q}</span><span class="text-amber-400">${toEn(cnt)}</span></div>`).join('') || '<div class="text-xs text-gray-400">موردی نیست.</div>';

  const top5 = [...state.titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 5), maxV = Math.max(1, top5[0]?.views_count || 1);
  $('topTitlesChart').innerHTML = top5.map(x => `<div class="space-y-1 text-xs"><div class="flex justify-between"><span>${x.title_fa}</span><span class="text-amber-400">${toEn(x.views_count || 0)}</span></div><div class="h-2 rounded-full bg-white/10"><div class="h-full bg-red-600 rounded-full" style="width:${Math.round(((x.views_count || 0) / maxV) * 100)}%"></div></div></div>`).join('');

  if (s.data) fillSettingsForm(s.data);
  $('cmtFilterTitle').innerHTML = '<option value="">همه فیلم‌ها و سریال‌ها</option>' + state.titles.map(t => `<option value="${t.id}">${t.title_fa}</option>`).join('');
  renderCommentsAdmin(); renderSections(); renderPolls(polls.data || []); renderEngageExtras(pops.data || [], cmps.data || [], reqs.data || []);
  renderMoreLists(ads.data || [], sps.data || []);
}

function renderCommentsAdmin() {
  const f = $('cmtFilterTitle').value;
  const list = f ? state.comments.filter(c => c.title_id === f) : state.comments;
  $('commentsAdminList').innerHTML = list.map(cm => `<div class="bg-[#14141C] border border-white/10 p-3 rounded-2xl text-xs space-y-1.5"><div class="flex justify-between"><b>${cm.author_name}</b><span class="text-amber-300">${cm.titles?.title_fa || ''}</span></div><div class="text-gray-300">${cm.body}</div><div class="flex gap-2 pt-1">${cm.is_approved === false ? `<button type="button" onclick="approveCmt('${cm.id}')" class="bg-emerald-600 px-2.5 py-1 rounded">تایید</button>` : ''}<button type="button" onclick="delComment('${cm.id}')" class="bg-red-600/30 text-red-300 px-2.5 py-1 rounded">حذف</button></div></div>`).join('') || '<div class="text-xs text-gray-400">نظری نیست.</div>';
}
async function toggleCmtApproval() { await sb.from('app_settings').update({ require_comment_approval: $('setCmtAppr').checked }).eq('id', 1); }
async function approveCmt(id) { await sb.from('comments').update({ is_approved: true }).eq('id', id); loadAdminExtras(); }
async function delComment(id) { await sb.from('comments').delete().eq('id', id); loadAdminExtras(); }
