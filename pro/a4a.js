const thumbUpSvg = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>';
const thumbDnSvg = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>';
const heartSvg = (filled) => filled ? '<svg class="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' : '<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
const isBlocked = (url) => (S.set.blocked_domains || '').split(/[\n,]+/).map(x => x.trim().toLowerCase()).filter(Boolean).some(d => (url || '').toLowerCase().includes(d));

function applyPosterGlow(url, id) {
  const cols = ['#E50914', '#ea580c', '#0284c7', '#16a34a', '#9333ea'];
  $('detailGlow').style.background = `radial-gradient(circle at 50% 15%, ${cols[(id || '').charCodeAt(0) % cols.length]}, transparent 70%)`;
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
  if (!appr) alert('پس از تایید مدیر نمایش داده می‌شود.'); else loadComments(S.curTitle.id);
}
async function voteComment(cid, val) { haptic(); const { data } = await sb.rpc('vote_comment', { p_comment_id: cid, p_voter_key: voterKey(), p_vote: val }); if (data?.[0]) { $('lk-' + cid).innerText = toEn(data[0].likes_count); $('dl-' + cid).innerText = toEn(data[0].dislikes_count); } }
