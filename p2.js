async function loadTabOnDemand(tab) {
  if (tab === 'builder') loadBuilderAdmin();
  if (tab === 'popups') loadPopupsAdmin();
  if (tab === 'ads') loadAdsAdmin();
  if (tab === 'homecfg') loadHomeCfgAdmin();
  if (tab === 'comments') loadCommentsAdmin();
  if (tab === 'engage') loadEngageAdmin();
  if (tab === 'theme') loadThemeAdmin();
  if (tab === 'more') loadMoreAdmin();
  if (tab === 'stats') loadStatsAdmin();
}

async function loadBuilderAdmin() {
  const { data } = await sb.from('home_sections').select('*').order('sort_order');
  state.sections = data || [];
  $('builderList').innerHTML = state.sections.map((x, i) => `
    <div draggable="true" ondragstart="state.dragIdx=${i}" ondragover="event.preventDefault()" ondrop="dropBuilder(${i})" class="flex justify-between items-center rounded-xl bg-black/45 p-2.5 text-xs gap-2 cursor-move border ${x.is_draft ? 'border-amber-500/40' : 'border-white/10'}">
      <span class="truncate">${toEn(i + 1)}. ${x.title_fa} ${x.is_draft ? '<b class="text-amber-400">(پیش‌نویس)</b>' : ''}</span>
      <div class="flex gap-1 shrink-0">
        <button type="button" onclick="editBuilder(${x.id})" class="bg-white/10 px-2 py-0.5 rounded">ویرایش</button>
        <button type="button" onclick="moveBuilder(${i},-1)" class="bg-white/10 px-2 py-0.5 rounded">▲</button>
        <button type="button" onclick="moveBuilder(${i},1)" class="bg-white/10 px-2 py-0.5 rounded">▼</button>
        <button type="button" onclick="sb.from('home_sections').delete().eq('id',${x.id}).then(loadBuilderAdmin)" class="text-red-400 px-1">✕</button>
      </div>
    </div>`).join('');
  prevBuilder();
}
function editBuilder(id) {
  const s = state.sections.find(x => x.id === id); if (!s) return;
  $('bldEditId').value = s.id; $('bldFa').value = s.title_fa; $('bldType').value = s.section_type;
  $('bldSize').value = s.section_style?.cardSize || 'md'; $('bldBg').value = s.bg_color || '#07070B';
  $('bldPad').value = s.section_style?.pad || 12; $('bldLim').value = s.card_limit || 12; prevBuilder();
}
async function dropBuilder(to) { const a = state.sections[state.dragIdx], b = state.sections[to]; if (!a || !b) return; await Promise.all([sb.from('home_sections').update({ sort_order: b.sort_order }).eq('id', a.id), sb.from('home_sections').update({ sort_order: a.sort_order }).eq('id', b.id)]); loadBuilderAdmin(); }
async function moveBuilder(i, d) { state.dragIdx = i; dropBuilder(i + d); }
async function saveBuilderDraft() {
  const id = $('bldEditId').value, pay = { title_fa: $('bldFa').value || 'بخش جدید', title_en: $('bldFa').value || 'Section', section_type: $('bldType').value, card_limit: Number($('bldLim').value) || 12, bg_color: $('bldBg').value, section_style: { cardSize: $('bldSize').value, pad: Number($('bldPad').value) || 12 }, is_draft: true, is_active: true };
  if (id) await sb.from('home_sections').update(pay).eq('id', id); else { pay.sort_order = state.sections.length + 1; await sb.from('home_sections').insert(pay); }
  $('bldEditId').value = ''; loadBuilderAdmin();
}
async function publishBuilder() {
  const { data: snap } = await sb.from('home_sections').select('*').eq('is_draft', false).order('sort_order');
  if (snap?.length) await sb.from('page_builder_snapshots').insert({ sections_json: snap });
  await sb.from('home_sections').update({ is_draft: false }).neq('id', 0);
  alert('تغییرات منتشر شد و نسخه قبلی برای بازگردانی ذخیره گردید!'); loadBuilderAdmin();
}
async function revertBuilder() {
  const { data: snaps } = await sb.from('page_builder_snapshots').select('*').order('id', { ascending: false }).limit(1);
  if (snaps?.length && Array.isArray(snaps[0].sections_json)) {
    await sb.from('home_sections').delete().neq('id', 0);
    const clean = snaps[0].sections_json.map(({ id, ...rest }) => ({ ...rest, is_draft: false }));
    if (clean.length) await sb.from('home_sections').insert(clean);
    alert('چیدمان به آخرین نسخه منتشرشده بازگردانده شد!');
  } else {
    await sb.from('home_sections').update({ is_draft: false }).eq('is_draft', true);
    alert('حالت پیش‌نویس لغو شد.');
  }
  loadBuilderAdmin();
}
function prevBuilder() {
  const sz = $('bldSize').value === 'sm' ? 'w-12 h-16' : $('bldSize').value === 'lg' ? 'w-20 h-28' : 'w-16 h-24';
  $('builderPreview').innerHTML = state.sections.map(s => `<div style="background:${s.bg_color || 'transparent'};padding:${s.section_style?.pad || 8}px 0" class="space-y-1.5 border-b border-white/5"><div class="text-[11px] font-bold flex justify-between"><span>${s.title_fa}</span><span class="text-red-400 text-[9px]">بیشتر</span></div><div class="flex gap-1.5 overflow-hidden"><div class="${sz} rounded-lg bg-white/10 shrink-0"></div><div class="${sz} rounded-lg bg-white/10 shrink-0"></div><div class="${sz} rounded-lg bg-white/10 shrink-0"></div></div></div>`).join('');
}function prevPopup() {
  const t = $('popTitle').value || 'تیتر اعلان', b = $('popBody').value || 'توضیحات اعلان', g1 = $('popG1').value, g2 = $('popG2').value, g3 = $('popG3').value;
  $('popupLivePreview').innerHTML = `<div class="w-72 rounded-3xl p-5 space-y-2.5 ring-1 ring-white/25 shadow-2xl" style="background:linear-gradient(145deg,${g1},${g2},${g3});text-align:${$('popBAlign').value}"><div class="text-center text-xs font-black" style="color:${$('popICol').value}">★ ${$('popIcon').value.toUpperCase()}</div><div style="font-size:${$('popTSize').value}px;color:${$('popTCol').value};font-weight:${$('popTWeight').value}">${t}</div><p style="font-size:${$('popBSize').value}px;color:${$('popBCol').value}">${b}</p><button class="w-full py-2 rounded-xl text-xs font-bold text-white" style="background:${$('popBtnCol').value}">${$('popBtnTxt').value || 'مشاهده'}</button></div>`;
}
async function loadPopupsAdmin() { prevPopup(); const { data } = await sb.from('popups').select('*').order('created_at', { ascending: false }); state.popups = data || []; $('popupsList').innerHTML = state.popups.map(p => `<div class="flex justify-between items-center bg-black/40 p-2 rounded-xl text-xs"><span class="truncate">${p.title_fa}</span><div class="flex gap-1"><button onclick="editPopup(${p.id})" class="bg-white/10 px-2 py-0.5 rounded">ویرایش</button><button onclick="sb.from('popups').delete().eq('id',${p.id}).then(loadPopupsAdmin)" class="text-red-400">حذف</button></div></div>`).join(''); }
function editPopup(id) { const p = state.popups.find(x => x.id === id); if (!p) return; $('popEditId').value = p.id; $('popTitle').value = p.title_fa || ''; $('popBody').value = p.body_fa || ''; $('popLink').value = p.link_url || ''; prevPopup(); }
async function savePopup() { const id = $('popEditId').value, pay = { title_fa: $('popTitle').value, body_fa: $('popBody').value, title_size: Number($('popTSize').value), title_color: $('popTCol').value, title_weight: $('popTWeight').value, body_size: Number($('popBSize').value), body_color: $('popBCol').value, body_align: $('popBAlign').value, grad_from: $('popG1').value, grad_via: $('popG2').value, grad_to: $('popG3').value, icon_name: $('popIcon').value, icon_color: $('popICol').value, media_type: $('popMType').value, media_url: $('popMedia').value.trim(), btn_text: $('popBtnTxt').value, btn_color: $('popBtnCol').value, link_url: $('popLink').value.trim(), is_active: $('popActive').checked, start_at: $('popStart').value || null, end_at: $('popEnd').value || null }; if (id) await sb.from('popups').update(pay).eq('id', id); else await sb.from('popups').insert(pay); $('popEditId').value = ''; alert('ذخیره شد!'); loadPopupsAdmin(); }

function prevAd() {
  const box = $('adPreviewBox'); box.style.width = $('adW').value || '100%'; box.style.height = $('adH').value || '140px'; box.style.borderRadius = ($('adRad').value || 16) + 'px'; box.style.position = 'relative'; box.style.overflow = 'hidden';
  const m = $('adMedia').value.trim(); box.innerHTML = m ? `<img src="${m}" style="width:100%;height:100%;object-fit:cover;display:block" />` : '<div class="h-full flex items-center justify-center text-xs text-gray-500">پیش‌نمایش تصویر بنر</div>';
}
async function loadAdsAdmin() { prevAd(); const { data } = await sb.from('ads').select('*').order('priority', { ascending: false }); state.ads = data || []; $('adsList').innerHTML = state.ads.map(a => `<div class="rounded-2xl bg-[#14141C] border border-white/10 p-3 text-xs space-y-1.5"><div class="flex justify-between font-bold"><span>${a.title}</span><span class="text-amber-400">${a.placement_page}</span></div><div class="text-[11px] text-gray-400">نمایش: ${toEn(a.views_count || 0)} | کلیک: ${toEn(a.clicks_count || 0)}</div><div class="flex gap-1.5"><button onclick="editAd(${a.id})" class="bg-white/10 px-2 py-0.5 rounded">ویرایش</button><button onclick="sb.from('ads').delete().eq('id',${a.id}).then(loadAdsAdmin)" class="text-red-400">حذف</button></div></div>`).join(''); }
function editAd(id) { const a = state.ads.find(x => x.id === id); if (!a) return; $('adEditId').value = a.id; $('adTpl').value = a.template_type || 'banner_h'; $('adPage').value = a.placement_page || 'home'; $('adPos').value = a.placement_pos || 'middle'; $('adTitle').value = a.title || ''; $('adDesc').value = a.description || ''; $('adMedia').value = a.media_url || ''; $('adTarget').value = a.target_url || ''; $('adW').value = a.width_val || '100%'; $('adH').value = a.height_val || '140px'; $('adRad').value = a.border_radius || 16; prevAd(); }
async function saveAd() { const id = $('adEditId').value, tpl = $('adTpl').value, pay = { title: $('adTitle').value || 'Ad', description: $('adDesc').value, template_type: tpl, placement: tpl === 'slider' ? 'slider' : 'home_banner', placement_page: $('adPage').value, placement_pos: $('adPos').value, target_group: $('adTargetGrp').value, media_url: $('adMedia').value.trim(), target_url: $('adTarget').value.trim(), width_val: $('adW').value, height_val: $('adH').value, border_radius: Number($('adRad').value), priority: Number($('adPri').value), start_at: $('adStart').value || null, end_at: $('adEnd').value || null, is_active: $('adActive').checked }; if (id) await sb.from('ads').update(pay).eq('id', id); else await sb.from('ads').insert(pay); $('adEditId').value = ''; alert('ذخیره شد!'); loadAdsAdmin(); }
