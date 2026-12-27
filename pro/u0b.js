document.getElementById('appRoot').innerHTML = window._appUi + `
<div id="gateModal" class="hidden fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4">
  <div class="w-full max-w-sm rounded-3xl bg-[#14141C] ring-1 ring-white/20 p-6 space-y-4">
    <div class="flex justify-between items-center"><h3 class="font-black text-base">پیش‌نیاز تماشا و دانلود</h3><button onclick="$('gateModal').classList.add('hidden')" class="text-xl">✕</button></div>
    <div id="gateStepAuth" class="space-y-3"><p class="text-xs text-gray-300">برای پخش آنلاین و دانلود رایگان، ابتدا وارد حساب خود شوید:</p><input id="gEmail" type="email" placeholder="ایمیل" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><input id="gPass" type="password" placeholder="رمز عبور" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><div class="flex gap-2"><button onclick="gateAuth(false)" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ورود</button><button onclick="gateAuth(true)" class="flex-1 py-2.5 rounded-xl text-xs bg-white/10 font-bold">ثبت‌نام</button></div><p id="gMsg" class="text-xs text-amber-400 text-center"></p></div>
    <div id="gateStepTg" class="hidden space-y-3 text-center"><h4 id="tgTitle" class="font-bold text-sm text-sky-400">عضویت در کانال تلگرام</h4><p class="text-xs text-gray-300">ابتدا در کانال تلگرام ما عضو شوید و سپس به برنامه برگردید:</p><button onclick="startTgJoin()" class="w-full py-3 rounded-xl bg-sky-600 font-bold text-xs">عضویت در کانال تلگرام و ادامه</button><p id="tgStatus" class="text-xs text-amber-300"></p></div>
  </div>
</div>
<div id="detailModal" class="hidden fixed inset-0 z-40 bg-[#07070B] overflow-y-auto">
  <button onclick="$('detailModal').classList.add('hidden')" class="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md ring-1 ring-white/20 flex items-center justify-center font-bold">✕</button>
  <div class="relative h-72"><img id="dBg" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/50 to-transparent"></div></div>
  <div class="px-4 -mt-20 relative z-10 max-w-2xl mx-auto space-y-4 pb-16">
    <div class="flex gap-4 items-end"><img id="dPoster" class="w-28 h-40 object-cover rounded-2xl ring-2 ring-white/20 shadow-2xl shrink-0 bg-white/5" /><div class="space-y-1.5 pb-1"><h2 id="dName" class="text-xl font-black"></h2><div id="dMeta" class="text-[11px] text-amber-400 font-semibold"></div></div></div>
    <div id="dGenres" class="flex flex-wrap gap-1.5"></div>
    <div class="flex flex-wrap gap-2"><button id="dTrailerBtn" class="hidden px-3.5 py-2.5 rounded-xl bg-white/10 ring-1 ring-white/15 text-xs font-bold">پخش تریلر</button><button id="dFavBtn" onclick="toggleFav()" class="bg-white/10 ring-1 ring-white/15 px-4 py-2.5 rounded-xl text-xs font-bold">+ لیست من</button><button onclick="reportBroken()" class="bg-rose-600/20 text-rose-300 px-3.5 py-2.5 rounded-xl text-xs font-bold">گزارش خرابی</button></div>
    <p id="dDesc" class="text-xs text-gray-300 leading-6"></p>
    <div id="dCastBox" class="text-xs text-gray-200 space-y-1"></div>
    <div id="dGalleryBox" class="space-y-2"></div>
    <div id="dUpdatesBox"></div>
    <div id="dAudioTabs" class="hidden flex gap-2"><button onclick="S.curAudio='all';renderMovieSources()" class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold">همه</button><button onclick="S.curAudio='dubbed';renderMovieSources()" class="px-3 py-1.5 rounded-xl bg-emerald-600/30 text-emerald-300 text-xs font-bold">دوبله فارسی</button><button onclick="S.curAudio='subbed';renderMovieSources()" class="px-3 py-1.5 rounded-xl bg-amber-600/30 text-amber-300 text-xs font-bold">زیرنویس</button><button onclick="S.curAudio='original';renderMovieSources()" class="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold">اورجینال</button></div>
    <div id="dSourcesBox" class="space-y-2"></div>
    <div id="dSeasons" class="flex gap-2 overflow-x-auto no-scrollbar pt-1"></div>
    <div id="dEpisodes" class="space-y-2.5"></div>
    <div id="dSimilar" class="space-y-2"></div>
    <div class="pt-4 border-t border-white/10 space-y-3"><h3 class="font-extrabold text-sm">نظرات کاربران</h3><div class="rounded-2xl bg-white/[0.06] ring-1 ring-white/15 p-3 space-y-2"><input id="cAuthor" placeholder="نام شما (اختیاری)" class="w-full rounded-xl bg-black/50 p-2 text-xs" /><textarea id="cBody" rows="2" placeholder="نظر شما..." class="w-full rounded-xl bg-black/50 p-2 text-xs"></textarea><button onclick="postComment()" style="background:var(--p)" class="w-full py-2 rounded-xl text-xs font-bold">ارسال نظر</button></div><div id="dComments" class="space-y-2.5"></div></div>
  </div>
</div>
<div id="lightboxModal" onclick="this.classList.add('hidden')" class="hidden fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"><img id="lbImg" class="max-w-full max-h-full rounded-2xl" /></div>
<div id="playerModal" class="hidden fixed inset-0 z-50 bg-black flex flex-col justify-center">
  <div class="flex justify-between items-center p-3"><button onclick="closePlayer()" class="bg-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">بستن</button><button onclick="toggleLandscape()" class="bg-white/15 px-3 py-1.5 rounded-xl text-xs font-bold">تمام‌صفحه افقی</button></div>
  <div class="relative w-full"><video id="vid" controls playsinline ontimeupdate="onVidTime()" class="w-full max-h-[55vh] bg-black"></video><div id="subBox" class="hidden absolute bottom-12 inset-x-4 text-center text-[15px] bg-black/80 px-3 py-1 rounded-lg pointer-events-none"></div></div>
  <div class="p-3 space-y-2 overflow-y-auto">
    <div class="flex justify-center gap-2 flex-wrap"><button onclick="$('vid').currentTime-=10" class="px-3 py-1.5 rounded-lg bg-white/10 text-xs">10s عقب</button><button onclick="$('vid').currentTime+=10" class="px-3 py-1.5 rounded-lg bg-white/10 text-xs">10s جلو</button><button onclick="$('vid').playbackRate=1" class="px-2 py-1 rounded bg-white/10 text-xs">1x</button><button onclick="$('vid').playbackRate=1.5" class="px-2 py-1 rounded bg-white/10 text-xs">1.5x</button><button onclick="$('vid').playbackRate=2" class="px-2 py-1 rounded bg-white/10 text-xs">2x</button></div>
    <div id="qualBtns" class="flex justify-center gap-1.5 flex-wrap"></div>
    <div id="subBtns" class="flex justify-center gap-1.5 flex-wrap"></div>
    <div class="flex justify-center gap-1.5 flex-wrap"><button onclick="setSubStyle(13,null)" class="px-2 py-1 rounded bg-white/10 text-[10px]">زیرنویس ریز</button><button onclick="setSubStyle(16,null)" class="px-2 py-1 rounded bg-white/10 text-[10px]">متوسط</button><button onclick="setSubStyle(20,null)" class="px-2 py-1 rounded bg-white/10 text-[10px]">درشت</button><button onclick="setSubStyle(null,'#fff')" class="px-2 py-1 rounded bg-white/20 text-[10px]">سفید</button><button onclick="setSubStyle(null,'#facc15')" class="px-2 py-1 rounded bg-yellow-500/30 text-yellow-300 text-[10px]">زرد</button></div>
    <div class="flex justify-center gap-2"><button id="pMxBtn" class="px-3.5 py-2 rounded-xl bg-indigo-600 text-xs font-bold">MX Player</button><button id="pDlBtn" class="px-3.5 py-2 rounded-xl bg-emerald-600 text-xs font-bold">دانلود</button><button id="pNextEpBtn" class="hidden px-3.5 py-2 rounded-xl bg-red-600 text-xs font-bold">قسمت بعدی</button></div>
  </div>
</div>`;
