(() => {
  const drawer = $('pSettingsDrawer');
  if (drawer && !$('dubSearchOpenBtn')) {
    const audioBox = $('audioBtns')?.parentElement;
    if (audioBox) {
      audioBox.insertAdjacentHTML('beforeend', `
        <div class="mt-2 space-y-1.5 bg-black/45 p-2 rounded-xl border border-red-500/25">
          <div class="flex gap-1.5">
            <button id="dubSearchOpenBtn" type="button" onclick="openDubSearch()" class="flex-1 bg-[#E50914] py-1.5 rounded-lg font-bold text-[11px]">جست‌وجوی آنلاین دوبله</button>
            <button id="dubOffBtn" type="button" onclick="BM_DUB.disable();updateDubUi()" class="hidden px-2.5 py-1.5 rounded-lg bg-white/10 text-[10px]">قطع دوبله</button>
          </div>
          <div id="dubSyncBar" class="hidden flex items-center justify-between text-[10px] pt-1 border-t border-white/10">
            <span>هماهنگی صدا: <b id="dubDelayVal" class="text-amber-300">0.0s</b></span>
            <div class="flex gap-1">
              <button type="button" onclick="adjDubDelay(-0.1)" class="px-2 py-0.5 bg-white/10 rounded">-0.1</button>
              <button type="button" onclick="adjDubDelay(0,true)" class="px-2 py-0.5 bg-white/10 rounded">0</button>
              <button type="button" onclick="adjDubDelay(0.1)" class="px-2 py-0.5 bg-white/10 rounded">+0.1</button>
            </div>
          </div>
        </div>`);
    }
  }

  if (!$('dubSearchModal')) {
    document.body.insertAdjacentHTML('beforeend', `
      <div id="dubSearchModal" onclick="if(event.target===this)this.classList.add('hidden')" class="hidden fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
        <div class="w-full max-w-md rounded-2xl bg-[#111116] ring-1 ring-red-500/35 p-4 space-y-2.5 max-h-[85vh] flex flex-col">
          <div class="flex justify-between font-bold text-sm"><span class="text-red-400">جست‌وجوی آنلاین دوبله هماهنگ</span><button onclick="$('dubSearchModal').classList.add('hidden')">✕</button></div>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <input id="dsName" placeholder="نام فیلم یا سریال" class="col-span-2 bg-black/60 p-2 rounded-xl" />
            <input id="dsImdb" placeholder="IMDb ID (tt...)" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
            <input id="dsSeason" placeholder="فصل" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
            <input id="dsEp" placeholder="قسمت" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
            <input id="dsApi" placeholder="آدرس API دوبله (اختیاری)" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
          </div>
          <button type="button" onclick="runOnlineDubSearch()" class="w-full py-2 rounded-xl bg-[#E50914] text-xs font-bold">جست‌وجوی دوبله</button>
          <div id="dsStatus" class="text-[11px] text-amber-300"></div>
          <div id="dsResults" class="flex-1 overflow-y-auto space-y-1.5"></div>
        </div>
      </div>`);
  }

  window._dubResults = [];
  window.updateDubUi = function () {
    const st = BM_DUB.getState();
    $('dubSyncBar')?.classList.toggle('hidden', !st.activeTrack);
    $('dubOffBtn')?.classList.toggle('hidden', !st.activeTrack);
    if ($('dubDelayVal')) $('dubDelayVal').innerText = (st.delaySec >= 0 ? '+' : '') + st.delaySec.toFixed(1) + 's';
  };
  window.adjDubDelay = function (delta, reset = false) {
    const cur = BM_DUB.getState().delaySec;
    BM_DUB.setDelay(reset ? 0 : cur + delta);
    updateDubUi();
  };
  window.openDubSearch = function () {
    const t = S.curTitle || {}, ep = S.curEps?.[S.curEpIdx];
    $('dsName').value = t.title_en || t.title_fa || '';
    $('dsImdb').value = t.imdb_id || '';
    $('dsEp').value = ep?.episode_number || '';
    $('dsResults').innerHTML = ''; $('dsStatus').innerText = '';
    $('dubSearchModal').classList.remove('hidden');
  };
  window.runOnlineDubSearch = async function () {
    $('dsStatus').innerText = 'در حال جست‌وجو...';
    try {
      const list = await BM_DUB.search({ title: $('dsName').value.trim(), imdb: $('dsImdb').value.trim(), season: $('dsSeason').value.trim(), episode: $('dsEp').value.trim(), apiUrl: $('dsApi').value.trim() });
      window._dubResults = list;
      $('dsStatus').innerText = list.length ? `${toEn(list.length)} فایل دوبله پیدا شد` : 'موردی یافت نشد';
      $('dsResults').innerHTML = list.map((tr, i) => `<button type="button" onclick="pickDubTrack(${i})" class="w-full text-right p-2.5 rounded-xl bg-white/10 hover:bg-red-600/40 flex justify-between items-center text-xs"><div><b>${tr.studio}</b><div class="text-[10px] text-gray-300">${tr.title} • ${tr.lang}</div></div><span class="px-2.5 py-1 rounded-lg bg-[#E50914] text-[10px] font-bold">اعمال و همگام‌سازی</span></button>`).join('');
    } catch { $('dsStatus').innerText = 'خطا در دریافت لیست دوبله'; }
  };
  window.pickDubTrack = async function (idx) {
    const tr = window._dubResults[idx]; if (!tr) return;
    $('dsStatus').innerText = 'در حال بارگذاری و همگام‌سازی صوت...';
    await BM_DUB.cacheAndPlay(tr);
    updateDubUi();
    $('dubSearchModal').classList.add('hidden');
  };

  const origClose = window.closePlayer;
  window.closePlayer = function () { BM_DUB.disable(); updateDubUi(); if (origClose) origClose(); };
})();
