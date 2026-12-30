async function loadTabOnDemand(tab) {
  if (tab === 'popups') loadPopupsAdmin();
  if (tab === 'ads') loadAdsAdmin();
  if (tab === 'homecfg') loadHomeCfgAdmin();
  if (tab === 'comments') loadCommentsAdmin();
  if (tab === 'engage') loadEngageAdmin();
  if (tab === 'theme') loadThemeAdmin();
  if (tab === 'more') loadMoreAdmin();
  if (tab === 'stats') loadStatsAdmin();
}

function prevPopup() {
  const t = $('popTitle').value || 'تیتر اعلان', b = $('popBody').value || 'توضیحات اعلان', g1 = $('popG1').value, g2 = $('popG2').value, g3 = $('popG3').value;
  $('popupLivePreview').innerHTML = `<div class="w-72 rounded-3xl p-5 space-y-2.5 ring-1 ring-white/25 shadow-2xl" style="background:linear-gradient(145deg,${g1},${g2},${g3});text-align:${$('popBAlign').value}"><div class="text-center text-xs font-black" style="color:${$('popICol').value}">★ ${$('popIcon').value.toUpperCase()}</div><div style="font-size:${$('popTSize').value}px;color:${$('popTCol').value};font-weight:${$('popTWeight').value}">${t}</div><p style="font-size:${$('popBSize').value}px;color:${$('popBCol').value}">${b}</p><button class="w-full py-2 rounded-xl text-xs font-bold text-white" style="background:${$('popBtnCol').value}">${$('popBtnTxt').value || 'مشاهده'}</button></div>`;
}

async function loadPopupsAdmin() {
  prevPopup();
  const { data } = await sb.from('popups').select('*').order('created_at', { ascending: false });
  state.popups = data || [];
  $('popupsList').innerHTML = state.popups.map(p => `<div class="flex justify-between items-center bg-black/40 p-2.5 rounded-xl text-xs gap-2"><span class="truncate">${p.title_fa} <b class="${p.is_active ? 'text-emerald-400' : 'text-gray-500'}">(${p.is_active ? 'فعال' : 'خاموش'})</b></span><div class="flex gap-1"><button type="button" onclick="editPopup(${p.id})" class="bg-white/10 px-2 py-1 rounded">ویرایش</button><button type="button" onclick="togglePopup(${p.id},${!p.is_active})" class="bg-amber-500/20 px-2 py-1 rounded">${p.is_active ? 'خاموش' : 'فعال'}</button><button type="button" onclick="delPopup(${p.id})" class="text-red-400 px-1">حذف</button></div></div>`).join('');
}

function editPopup(id) {
  const p = state.popups.find(x => x.id === id); if (!p) return;
  $('popEditId').value = p.id; $('popTitle').value = p.title_fa || ''; $('popBody').value = p.body_fa || '';
  $('popTSize').value = p.title_size || 20; $('popTCol').value = p.title_color || '#ffffff'; $('popTWeight').value = p.title_weight || '900';
  $('popBSize').value = p.body_size || 13; $('popBCol').value = p.body_color || '#D1D5DB'; $('popBAlign').value = p.body_align || 'center';
  $('popG1').value = p.grad_from || '#240a12'; $('popG2').value = p.grad_via || '#4c0918'; $('popG3').value = p.grad_to || '#0B0B10';
  $('popIcon').value = p.icon_name || 'sparkles'; $('popICol').value = p.icon_color || '#F59E0B';
  $('popMType').value = p.media_type || 'image'; $('popMedia').value = p.media_url || '';
  $('popBtnTxt').value = p.btn_text || 'مشاهده'; $('popBtnCol').value = p.btn_color || '#E50914'; $('popLink').value = p.link_url || '';
  $('popActive').checked = !!p.is_active; prevPopup();
}
async function togglePopup(id, v) { await sb.from('popups').update({ is_active: v }).eq('id', id); loadPopupsAdmin(); }
async function delPopup(id) { await sb.from('popups').delete().eq('id', id); loadPopupsAdmin(); }

async function savePopup() {
  const id = $('popEditId').value;
  const payload = {
    title_fa: $('popTitle').value, body_fa: $('popBody').value, title_size: Number($('popTSize').value), title_color: $('popTCol').value,
    title_weight: $('popTWeight').value, body_size: Number($('popBSize').value), body_color: $('popBCol').value, body_align: $('popBAlign').value,
    grad_from: $('popG1').value, grad_via: $('popG2').value, grad_to: $('popG3').value, icon_name: $('popIcon').value, icon_color: $('popICol').value,
    media_type: $('popMType').value, media_url: $('popMedia').value.trim(), btn_text: $('popBtnTxt').value, btn_color: $('popBtnCol').value,
    link_url: $('popLink').value.trim(), is_active: $('popActive').checked, start_at: $('popStart').value || null, end_at: $('popEnd').value || null
  };
  if (id) await sb.from('popups').update(payload).eq('id', id); else await sb.from('popups').insert(payload);
  $('popEditId').value = ''; alert('اعلان ذخیره شد!'); loadPopupsAdmin();
}

function prevAd() {
  const box = $('adPreviewBox');
  box.style.width = $('adW').value || '100%'; box.style.height = $('adH').value || '140px';
  box.style.background = $('adBg').value; box.style.borderRadius = ($('adRad').value || 16) + 'px';
  box.style.color = $('adTxtCol').value; box.style.fontSize = ($('adFSize').value || 13) + 'px';
  box.style.position = 'relative'; box.style.overflow = 'hidden';
  const m = $('adMedia').value.trim(), pad = $('adPad').value || 12;
  box.innerHTML = `${m ? `<img src="${m}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" />` : ''}<div style="position:absolute;inset-x:0;bottom:0;z-index:2;padding:${pad}px;background:linear-gradient(to top,rgba(0,0,0,0.92),rgba(0,0,0,0.55),transparent);display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="flex-1 min-w-0"><div class="font-bold truncate">${$('adTitle').value || 'عنوان تبلیغ'}</div><div class="text-[10px] opacity-85 truncate">${$('adDesc').value || ''}</div></div><span class="px-3 py-1 rounded-lg text-[11px] font-bold shrink-0" style="background:${$('adBtnCol').value};color:#fff">${$('adBtnTxt').value || 'مشاهده'}</span></div>`;
}

async function loadAdsAdmin() {
  prevAd();
  const { data } = await sb.from('ads').select('*').order('priority', { ascending: false });
  state.ads = data || [];
  $('adsList').innerHTML = state.ads.map(a => {
    const ctr = a.views_count ? ((a.clicks_count / a.views_count) * 100).toFixed(1) : '0.0';
    return `<div class="rounded-2xl bg-[#14141C] border border-white/10 p-3.5 text-xs space-y-2"><div class="flex justify-between font-bold"><span>${a.title}</span><span class="text-amber-400">${a.placement_page} / ${a.placement_pos}</span></div><div class="text-[11px] text-gray-400">سایز: ${a.width_val} × ${a.height_val} | نمایش: ${toEn(a.views_count || 0)} | کلیک: ${toEn(a.clicks_count || 0)} | CTR: ${toEn(ctr)}%</div><div class="flex gap-1.5"><button type="button" onclick="editAd(${a.id})" class="bg-white/10 px-2.5 py-1 rounded">ویرایش</button><button type="button" onclick="copyAd(${a.id})" class="bg-indigo-600/40 px-2.5 py-1 rounded">کپی</button><button type="button" onclick="toggleAd(${a.id},${!a.is_active})" class="bg-amber-500/20 px-2.5 py-1 rounded">${a.is_active ? 'فعال' : 'خاموش'}</button><button type="button" onclick="delAd(${a.id})" class="text-red-400 px-2">حذف</button></div></div>`;
  }).join('');
}

function editAd(id) {
  const a = state.ads.find(x => x.id === id); if (!a) return;
  $('adEditId').value = a.id; $('adTpl').value = a.template_type || 'banner_h'; $('adPage').value = a.placement_page || 'home';
  $('adPos').value = a.placement_pos || 'middle'; $('adTargetGrp').value = a.target_group || 'all';
  $('adTitle').value = a.title || ''; $('adDesc').value = a.description || ''; $('adMedia').value = a.media_url || '';
  $('adTarget').value = a.target_url || ''; $('adW').value = a.width_val || '100%'; $('adH').value = a.height_val || '140px';
  $('adRad').value = a.border_radius || 16; $('adPad').value = a.padding_val || 12; $('adBg').value = a.bg_style || '';
  $('adTxtCol').value = a.text_color || '#ffffff'; $('adBtnCol').value = a.btn_color || '#E50914'; $('adBtnTxt').value = a.btn_text || 'مشاهده';
  $('adFSize').value = a.font_size || 13; $('adPri').value = a.priority || 1; $('adSlideSec').value = a.slider_sec || 6;
  $('adActive').checked = !!a.is_active; prevAd();
}
async function copyAd(id) { const a = { ...state.ads.find(x => x.id === id) }; delete a.id; delete a.created_at; a.title += ' (کپی)'; await sb.from('ads').insert(a); loadAdsAdmin(); }
async function toggleAd(id, v) { await sb.from('ads').update({ is_active: v }).eq('id', id); loadAdsAdmin(); }
async function delAd(id) { await sb.from('ads').delete().eq('id', id); loadAdsAdmin(); }

async function saveAd() {
  const id = $('adEditId').value, tpl = $('adTpl').value;
  const payload = {
    title: $('adTitle').value, description: $('adDesc').value, template_type: tpl,
    placement: tpl === 'slider' ? 'slider' : tpl === 'popup' ? 'popup' : 'home_banner',
    placement_page: $('adPage').value, placement_pos: $('adPos').value, target_group: $('adTargetGrp').value,
    media_url: $('adMedia').value.trim(), target_url: $('adTarget').value.trim(),
    width_val: $('adW').value, height_val: $('adH').value, border_radius: Number($('adRad').value), padding_val: Number($('adPad').value),
    bg_style: $('adBg').value, text_color: $('adTxtCol').value, btn_color: $('adBtnCol').value, btn_text: $('adBtnTxt').value,
    font_size: Number($('adFSize').value), priority: Number($('adPri').value), slider_sec: Number($('adSlideSec').value),
    start_at: $('adStart').value || null, end_at: $('adEnd').value || null, is_active: $('adActive').checked
  };
  if (id) await sb.from('ads').update(payload).eq('id', id); else await sb.from('ads').insert(payload);
  $('adEditId').value = ''; alert('تبلیغ ذخیره شد!'); loadAdsAdmin();
}
