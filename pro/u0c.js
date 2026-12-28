document.getElementById('appRoot').innerHTML = window._appUi + `
<div id="lightboxModal" onclick="this.classList.add('hidden')" class="hidden fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"><img id="lbImg" class="max-w-full max-h-full rounded-2xl" /></div>
<div id="playerModal" class="hidden fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden transition-all duration-300">
  <div id="pVideoWrap" class="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
    <video id="vid" playsinline webkit-playsinline preload="auto" ontimeupdate="onVidTime()" onended="onVidEnd()" class="w-full h-full object-contain"></video>
    <div id="pBrightMask" class="pointer-events-none absolute inset-0 bg-black opacity-0"></div>
    <div id="pBuf" class="hidden pointer-events-none absolute px-4 py-2 rounded-2xl bg-black/80 text-xs font-bold ring-1 ring-white/20">در حال بارگذاری ویدیو...</div>
    <div id="subBox" class="hidden pointer-events-none absolute bottom-16 inset-x-6 text-center text-[16px] font-bold bg-black/75 px-3 py-1 rounded-lg"></div>
    <div id="pGestureInd" class="hidden pointer-events-none absolute px-4 py-2 rounded-2xl bg-black/80 text-sm font-black ring-1 ring-white/20"></div>
    <button id="pUnlockBtn" onclick="togglePLock(false)" class="hidden absolute top-5 right-5 z-30 px-4 py-2 rounded-xl bg-red-600/90 text-xs font-bold shadow-xl">باز کردن قفل</button>
    <button id="pEdgeRotBtn" onclick="toggleLandscape()" class="z-25 absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 ring-1 ring-white/25 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg></button>
    <div id="pHud" class="absolute inset-0 z-20 flex flex-col justify-between bg-gradient-to-b from-black/80 via-transparent to-black/85 p-4 transition-opacity">
      <div class="flex justify-between items-center gap-2">
        <button onclick="minimizePlayer()" class="bg-white/15 backdrop-blur p-2 rounded-xl"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="m19 9-7 7-7-7"/></svg></button>
        <div id="pTitle" class="text-xs font-black truncate flex-1 text-center"></div>
        <div class="flex gap-1.5">
          <button onclick="cycleAspect()" id="pAspectBtn" class="bg-white/15 px-2.5 py-2 rounded-xl text-[10px] font-bold">Fit</button>
          <button onclick="togglePLock(true)" class="bg-white/15 p-2 rounded-xl"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></button>
          <button onclick="$('pSettingsDrawer').classList.toggle('hidden')" class="bg-white/15 p-2 rounded-xl"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.86 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>
          <button onclick="closePlayer()" class="bg-red-600/85 p-2 rounded-xl"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
        </div>
      </div>
      <div class="flex items-center justify-center gap-8"><button onclick="$('vid').currentTime-=10;haptic()" class="w-12 h-12 rounded-full bg-black/55 ring-1 ring-white/25 text-xs font-black">-10s</button><button id="pPlayBtn" onclick="togglePlay()" class="w-16 h-16 rounded-full flex items-center justify-center text-xl font-black shadow-2xl" style="background:var(--p)">❚❚</button><button onclick="$('vid').currentTime+=10;haptic()" class="w-12 h-12 rounded-full bg-black/55 ring-1 ring-white/25 text-xs font-black">+10s</button></div>
      <div class="space-y-2"><div class="flex items-center gap-3" dir="ltr"><span id="pCur" class="text-[11px] font-mono">0:00</span><input id="pSeek" type="range" min="0" max="100" value="0" oninput="seekVid(this.value)" class="flex-1 accent-red-600" /><span id="pDur" class="text-[11px] font-mono">0:00</span></div><div class="flex justify-center"><button id="pNextEpBtn" class="hidden px-4 py-1.5 rounded-xl bg-emerald-600 text-xs font-bold">قسمت بعدی</button></div></div>
    </div>
    <div id="pSettingsDrawer" class="hidden absolute bottom-16 right-4 z-30 w-72 max-h-[68vh] overflow-y-auto rounded-2xl bg-[#14141C]/95 backdrop-blur-xl ring-1 ring-white/20 p-4 space-y-3 text-xs">
      <div class="flex justify-between font-bold border-b border-white/10 pb-1.5"><span>تنظیمات پخش</span><button onclick="$('pSettingsDrawer').classList.add('hidden')">✕</button></div>
      <div><div class="text-gray-400 mb-1">کیفیت و صوت:</div><div id="qualBtns" class="flex flex-wrap gap-1.5"></div></div>
      <div><div class="text-gray-400 mb-1">زیرنویس:</div><div id="subBtns" class="flex flex-wrap gap-1.5"></div></div>
      <div><div class="text-gray-400 mb-1">اندازه و رنگ زیرنویس:</div><div class="flex flex-wrap gap-1"><button onclick="setSubStyle(13,null)" class="px-2 py-1 rounded bg-white/10">ریز</button><button onclick="setSubStyle(17,null)" class="px-2 py-1 rounded bg-white/10">متوسط</button><button onclick="setSubStyle(22,null)" class="px-2 py-1 rounded bg-white/10">درشت</button><button onclick="setSubStyle(null,'#fff')" class="px-2 py-1 rounded bg-white/20">سفید</button><button onclick="setSubStyle(null,'#facc15')" class="px-2 py-1 rounded bg-yellow-500/30 text-yellow-300">زرد</button></div></div>
      <div><div class="text-gray-400 mb-1">سرعت:</div><div class="flex gap-1.5"><button onclick="setRate(0.75)" class="px-2 py-1 rounded bg-white/10">0.75x</button><button onclick="setRate(1)" class="px-2 py-1 rounded bg-white/10">1x</button><button onclick="setRate(1.25)" class="px-2 py-1 rounded bg-white/10">1.25x</button><button onclick="setRate(1.5)" class="px-2 py-1 rounded bg-white/10">1.5x</button><button onclick="setRate(2)" class="px-2 py-1 rounded bg-white/10">2x</button></div></div>
    </div>
    <div id="endPollBox" class="hidden absolute inset-0 z-30 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4"><div class="w-full max-w-xs rounded-3xl bg-[#14141C] ring-1 ring-white/20 p-5 text-center space-y-3"><div class="font-black text-sm">پایانش چطور بود؟</div><div class="grid grid-cols-3 gap-2 text-xs font-bold"><button onclick="voteEnding('great')" class="py-2.5 rounded-xl bg-emerald-600/30 text-emerald-300">عالی</button><button onclick="voteEnding('ok')" class="py-2.5 rounded-xl bg-amber-600/30 text-amber-300">معمولی</button><button onclick="voteEnding('bad')" class="py-2.5 rounded-xl bg-rose-600/30 text-rose-300">ضعیف</button></div><button onclick="$('endPollBox').classList.add('hidden')" class="text-xs text-gray-400">بستن</button></div></div>
  </div>
  <div id="miniBar" class="hidden w-full h-10 bg-[#12121A] px-2.5 flex items-center gap-2 border-t border-white/10">
    <button onclick="restorePlayer()" class="w-7 h-7 rounded-lg bg-red-600 text-xs font-black shrink-0">⤢</button>
    <div onclick="restorePlayer()" id="miniTitle" class="flex-1 truncate text-[11px] font-bold cursor-pointer"></div>
    <button onclick="togglePlay()" id="miniPlayBtn" class="text-xs px-2 py-1 rounded bg-white/15 font-bold">❚❚</button>
    <button onclick="closePlayer()" class="text-xs px-2 py-1 rounded bg-white/10 text-red-400 font-bold">✕</button>
  </div>
</div>`;
