document.getElementById('appRoot').innerHTML = window._appUi + `
<div id="lightboxModal" onclick="this.classList.add('hidden')" class="hidden fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"><img id="lbImg" class="max-w-full max-h-full rounded-2xl" /></div>
<div id="playerModal" class="hidden fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden">
  <div id="pVideoWrap" class="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
    <video id="vid" playsinline webkit-playsinline preload="auto" ontimeupdate="onVidTime()" onended="onVidEnd()" class="w-full h-full object-contain"></video>
    <div id="pBrightMask" class="pointer-events-none absolute inset-0 bg-black opacity-0"></div>
    <div id="pBuf" class="hidden pointer-events-none absolute px-4 py-2 rounded-2xl bg-black/85 text-xs font-bold ring-1 ring-white/20">در حال بارگذاری...</div>
    <div id="subBox" dir="rtl" class="hidden pointer-events-none absolute inset-x-6 text-center font-bold px-3 py-1 rounded-lg leading-7" style="bottom:64px;font-size:18px;color:#fff;background:rgba(0,0,0,0.7);font-family:'Vazirmatn',sans-serif"></div>
    <div id="pGestureInd" class="hidden pointer-events-none absolute px-4 py-2 rounded-2xl bg-black/85 text-sm font-black ring-1 ring-white/20"></div>
    <button id="pUnlockBtn" onclick="event.stopPropagation();togglePLock(false)" class="hidden absolute top-5 right-5 z-40 px-4 py-2 rounded-xl bg-[#E50914] text-xs font-bold shadow-xl">باز کردن قفل</button>
    <div id="pHud" class="absolute inset-0 z-20 flex flex-col justify-between bg-gradient-to-b from-black/85 via-transparent to-black/90 p-3 transition-opacity">
      <div class="flex justify-between items-center gap-2 pt-1">
        <button onclick="event.stopPropagation();closePlayer()" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>
        <div class="flex-1 text-center truncate px-2"><div id="pTitle" class="text-sm font-black text-white truncate"></div><div id="pSubTitle" class="text-[11px] text-gray-300 truncate"></div></div>
        <button onclick="event.stopPropagation();$('pSettingsDrawer').classList.toggle('hidden')" class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.86 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>
      </div>
      <div class="flex items-center justify-center gap-8">
        <button onclick="event.stopPropagation();$('vid').currentTime-=10;haptic()" class="w-12 h-12 rounded-full bg-black/55 ring-1 ring-white/25 text-xs font-black text-white">-10s</button>
        <button id="pPlayBtn" onclick="event.stopPropagation();togglePlay()" class="w-16 h-16 rounded-full bg-black/65 ring-2 ring-white/70 flex items-center justify-center text-2xl text-white shadow-2xl">❚❚</button>
        <button onclick="event.stopPropagation();$('vid').currentTime+=10;haptic()" class="w-12 h-12 rounded-full bg-black/55 ring-1 ring-white/25 text-xs font-black text-white">+10s</button>
      </div>
      <div class="space-y-1.5 pb-1">
        <div id="pVolPop" onclick="event.stopPropagation()" class="hidden w-44 mx-auto bg-black/85 rounded-xl px-3 py-1.5 ring-1 ring-white/20 flex items-center gap-2"><span class="text-[10px]">صدا</span><input id="pVolSlider" type="range" min="0" max="100" value="100" oninput="setVol(this.value)" class="flex-1 accent-[#E50914]" /></div>
        <div class="flex items-center gap-1.5 text-white text-[11px]" dir="ltr">
          <button id="pPlayBtnBot" onclick="event.stopPropagation();togglePlay()" class="w-8 h-8 flex items-center justify-center text-sm font-bold">❚❚</button>
          <button onclick="event.stopPropagation();$('pVolPop').classList.toggle('hidden')" class="w-8 h-8 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg></button>
          <span id="pCur" class="font-mono text-[10px]">0:00</span>
          <input id="pSeek" type="range" min="0" max="100" value="0" oninput="seekVid(this.value)" class="flex-1 accent-[#E50914] h-1" />
          <span id="pRem" class="font-mono text-[10px] text-gray-300">-0:00</span>
          <button id="pQualBtn" onclick="event.stopPropagation();$('pSettingsDrawer').classList.toggle('hidden')" class="px-1.5 py-1 rounded bg-white/10 text-[10px] font-bold">HD</button>
          <button id="pRateBtn" onclick="event.stopPropagation();$('pSettingsDrawer').classList.toggle('hidden')" class="px-1.5 py-1 rounded bg-white/10 text-[10px] font-bold">1x</button>
          <button onclick="event.stopPropagation();toggleLandscape()" class="w-8 h-8 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg></button>
        </div>
        <div class="flex justify-center"><button id="pNextEpBtn" class="hidden px-4 py-1 rounded-xl bg-emerald-600 text-[11px] font-bold">قسمت بعدی</button></div>
      </div>
    </div>
    <div id="pSettingsDrawer" onclick="event.stopPropagation()" class="hidden absolute inset-y-3 right-3 z-40 w-80 max-w-[92vw] overflow-y-auto rounded-2xl bg-[#0D0D12]/95 ring-1 ring-white/20 p-4 space-y-3 text-xs shadow-2xl">
      <div class="flex justify-between font-black border-b border-white/10 pb-2"><span>تنظیمات BLOOD MOVIE PLAYER</span><button onclick="$('pSettingsDrawer').classList.add('hidden')">✕</button></div>
      <div><div class="text-gray-400 mb-1">کیفیت تصویر:</div><div id="qualBtns" class="flex flex-wrap gap-1.5"></div></div>
      <div><div class="text-gray-400 mb-1">فایل صوتی:</div><div id="audioBtns" class="flex flex-wrap gap-1.5"></div></div>
      <div><div class="text-gray-400 mb-1">سرعت پخش (0.25x تا 2x):</div><div id="rateBtns" class="flex gap-1 flex-wrap">${[0.25,0.5,0.75,1,1.25,1.5,1.75,2].map(r=>`<button onclick="setRate(${r},this)" class="r-btn px-2 py-1 rounded ${r===1?'bg-[#E50914] font-bold':'bg-white/10'}">${r}x</button>`).join('')}</div></div>
      <div class="border-t border-white/10 pt-2 space-y-2">
        <div class="font-bold text-amber-300">سیستم حرفه‌ای زیرنویس</div>
        <div class="grid grid-cols-2 gap-1.5">
          <label class="cursor-pointer bg-white/10 py-2 rounded-xl text-center font-bold">آپلود زیرنویس<input id="localSubInput" type="file" accept=".srt,.ass,.ssa,.vtt" hidden onchange="pickLocalSub(this)" /></label>
          <button onclick="openSubSearch()" class="bg-[#E50914] py-2 rounded-xl font-bold">جست‌وجوی آنلاین</button>
        </div>
        <div id="subBtns" class="flex flex-wrap gap-1.5"></div>
        <div class="flex items-center justify-between bg-black/50 p-2 rounded-xl"><span>تأخیر (0.1s): <b id="subDelayVal" class="text-[#E50914]">0.0s</b></span><div class="flex gap-1"><button onclick="adjSubDelay(-0.1)" class="px-2 py-0.5 bg-white/10 rounded">-0.1</button><button onclick="adjSubDelay(0)" class="px-2 py-0.5 bg-white/10 rounded">0</button><button onclick="adjSubDelay(0.1)" class="px-2 py-0.5 bg-white/10 rounded">+0.1</button></div></div>
        <div class="flex items-center gap-2"><span>اندازه:</span><input id="subSizeSlider" type="range" min="13" max="34" value="18" oninput="setSubStyle(this.value,null,null,null)" class="flex-1 accent-[#E50914]" /><span>محل:</span><input id="subPosSlider" type="range" min="20" max="150" value="64" oninput="setSubStyle(null,null,null,this.value)" class="w-20 accent-white" /></div>
        <div class="flex gap-1.5 items-center"><span>رنگ:</span><button onclick="setSubStyle(null,'#fff',null,null)" class="w-5 h-5 rounded-full bg-white ring-1 ring-white/40"></button><button onclick="setSubStyle(null,'#facc15',null,null)" class="w-5 h-5 rounded-full bg-yellow-400"></button><button onclick="setSubStyle(null,'#4ade80',null,null)" class="w-5 h-5 rounded-full bg-emerald-400"></button><span class="mr-2">کادر:</span><button onclick="setSubStyle(null,null,'rgba(0,0,0,0.75)',null)" class="px-2 py-0.5 rounded bg-black border border-white/30 text-[10px]">تیره</button><button onclick="setSubStyle(null,null,'transparent',null)" class="px-2 py-0.5 rounded bg-white/10 text-[10px]">شفاف</button></div>
      </div>
      <div class="border-t border-white/10 pt-2 space-y-2">
        <div class="flex items-center gap-2"><span>نور:</span><input type="range" min="0.2" max="1" step="0.05" value="1" oninput="setBright(this.value)" class="flex-1 accent-amber-400" /><span>صدا:</span><input type="range" min="0" max="100" value="100" oninput="setVol(this.value)" class="w-20 accent-[#E50914]" /></div>
        <label class="flex items-center justify-between"><span>پخش خودکار قسمت بعدی</span><input id="pAutoNextChk" type="checkbox" checked onchange="S.autoNext=this.checked" /></label>
        <div class="grid grid-cols-2 gap-2"><button onclick="togglePLock(true);$('pSettingsDrawer').classList.add('hidden')" class="py-2 rounded-xl bg-white/10 font-bold">قفل صفحه</button><button onclick="toggleLandscape()" class="py-2 rounded-xl bg-white/10 font-bold">چرخش صفحه</button></div>
      </div>
    </div>
    <div id="endPollBox" class="hidden absolute inset-0 z-40 bg-black/85 flex items-center justify-center p-4"><div class="w-full max-w-xs rounded-3xl bg-[#14141C] ring-1 ring-white/20 p-5 text-center space-y-3"><div class="font-black text-sm">پایانش چطور بود؟</div><div class="grid grid-cols-3 gap-2 text-xs font-bold"><button onclick="voteEnding('great')" class="py-2.5 rounded-xl bg-emerald-600/30 text-emerald-300">عالی</button><button onclick="voteEnding('ok')" class="py-2.5 rounded-xl bg-amber-600/30 text-amber-300">معمولی</button><button onclick="voteEnding('bad')" class="py-2.5 rounded-xl bg-rose-600/30 text-rose-300">ضعیف</button></div><button onclick="$('endPollBox').classList.add('hidden')" class="text-xs text-gray-400">بستن</button></div></div>
  </div>
</div>
<div id="subSearchModal" class="hidden fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
  <div class="w-full max-w-md rounded-2xl bg-[#111116] ring-1 ring-white/20 p-4 space-y-2.5 max-h-[85vh] flex flex-col">
    <div class="flex justify-between font-bold text-sm"><span>جست‌وجوی زیرنویس آنلاین</span><button onclick="$('subSearchModal').classList.add('hidden')">✕</button></div>
    <div class="grid grid-cols-2 gap-2 text-xs">
      <input id="ssName" placeholder="نام اصلی یا فارسی" class="col-span-2 bg-black/60 p-2 rounded-xl" />
      <input id="ssImdb" placeholder="IMDb ID (tt...)" class="bg-black/60 p-2 rounded-xl" dir="ltr" /><input id="ssYear" placeholder="سال انتشار" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
      <input id="ssSeason" placeholder="فصل (سریال)" class="bg-black/60 p-2 rounded-xl" dir="ltr" /><input id="ssEp" placeholder="قسمت (سریال)" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
      <select id="ssLang" class="bg-black/60 p-2 rounded-xl"><option value="ALL">همه زبان‌ها</option><option value="FA">فارسی</option><option value="EN">انگلیسی</option></select>
      <input id="ssKey" placeholder="کلید SubDL (اختیاری)" class="bg-black/60 p-2 rounded-xl" dir="ltr" />
    </div>
    <button onclick="runOnlineSubSearch()" class="w-full py-2 rounded-xl bg-[#E50914] text-xs font-bold">جست‌وجو</button>
    <div id="ssStatus" class="text-[11px] text-amber-300"></div>
    <div id="ssResults" class="flex-1 overflow-y-auto space-y-1.5"></div>
  </div>
</div>`;
