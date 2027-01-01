window.BM_FADED = (() => {
  const store = {};
  const hexToRgba = (hex, a = 1) => {
    const h = (hex || '#07070B').replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16) || 0;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Number(a).toFixed(2)})`;
  };

  function getCss(id) {
    const inp = $(id);
    const hex = inp?.value || '#07070B';
    const st = store[id];
    if (!st?.on) return hex;
    return hexToRgba(hex, st.alpha);
  }

  function getMeta(id) {
    const st = store[id] || { on: false, alpha: 0.45, blur: 12 };
    return { ...st, hex: $(id)?.value || '#07070B', css: getCss(id) };
  }

  function enhanceInput(inp) {
    if (!inp.id || inp.dataset.bmFaded) return;
    inp.dataset.bmFaded = '1';
    store[inp.id] = store[inp.id] || { on: false, alpha: 0.45, blur: 12 };
    const row = document.createElement('div');
    row.className = 'flex items-center gap-1.5 mt-1 text-[10px] text-gray-300';
    row.innerHTML = `<label class="flex items-center gap-1 cursor-pointer shrink-0"><input type="checkbox" class="f-on" /> محو</label><input type="range" min="0.1" max="1" step="0.05" value="0.45" class="f-al flex-1 accent-red-500 hidden" /><label class="f-blw hidden items-center gap-1 shrink-0"><input type="checkbox" class="f-bl" checked /> مات</label>`;
    inp.insertAdjacentElement('afterend', row);

    const chk = row.querySelector('.f-on'), rng = row.querySelector('.f-al'), blw = row.querySelector('.f-blw'), bl = row.querySelector('.f-bl');
    const sync = () => {
      store[inp.id] = { on: chk.checked, alpha: Number(rng.value), blur: bl.checked ? 12 : 0 };
      rng.classList.toggle('hidden', !chk.checked);
      blw.classList.toggle('hidden', !chk.checked);
      blw.classList.toggle('flex', chk.checked);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    };
    chk.onchange = sync; rng.oninput = sync; bl.onchange = sync;
  }

  function scan() { document.querySelectorAll('input[type="color"]').forEach(enhanceInput); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();

  const origPrevPopup = window.prevPopup;
  window.prevPopup = function () {
    if (origPrevPopup) origPrevPopup();
    const box = $('popupLivePreview')?.firstElementChild;
    if (!box) return;
    box.style.background = `linear-gradient(145deg,${getCss('popG1')},${getCss('popG2')},${getCss('popG3')})`;
    box.style.backdropFilter = (store.popG1?.blur || store.popG2?.blur) ? 'blur(14px)' : '';
  };

  const origSaveBld = window.saveBuilderDraft;
  window.saveBuilderDraft = async function () {
    const id = $('bldEditId').value, m = getMeta('bldBg');
    const pay = { title_fa: $('bldFa').value || 'بخش جدید', title_en: $('bldFa').value || 'Section', section_type: $('bldType').value, card_limit: Number($('bldLim').value) || 12, bg_color: $('bldBg').value, section_style: { cardSize: $('bldSize').value, pad: Number($('bldPad').value) || 12, glassBg: m.on ? m.css : '', glassBlur: m.on ? m.blur : 0 }, is_draft: true, is_active: true };
    if (id) await sb.from('home_sections').update(pay).eq('id', id);
    else { pay.sort_order = state.sections.length + 1; await sb.from('home_sections').insert(pay); }
    $('bldEditId').value = ''; loadBuilderAdmin();
  };

  const origSaveTheme = window.saveTheme;
  window.saveTheme = async function () {
    if (origSaveTheme) await origSaveTheme();
    const m = getMeta('setBg');
    await sb.from('app_settings').update({ theme_glass: { bgCss: m.on ? m.css : '', blur: m.on ? m.blur : 0 } }).eq('id', 1);
  };

  return { getCss, getMeta, scan };
})();
