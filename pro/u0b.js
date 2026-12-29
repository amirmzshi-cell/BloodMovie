window._appUi += `
<div id="popupModal" class="hidden fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4"><div id="popupBox" class="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"></div></div>
<div id="authModal" class="hidden fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4">
  <div class="w-full max-w-sm rounded-3xl bg-[#14141C] ring-1 ring-white/20 p-6 space-y-4">
    <div class="flex justify-between items-center"><h3 class="font-black text-base">حساب کاربری</h3><button onclick="$('authModal').classList.add('hidden')" class="text-xl">✕</button></div>
    <div id="authStepLogin" class="space-y-3"><input id="aEmail" type="email" placeholder="ایمیل" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><input id="aPass" type="password" placeholder="رمز عبور (حداقل 6 حرف)" class="w-full rounded-xl bg-black/50 p-3 text-sm" dir="ltr" /><div class="flex gap-2"><button onclick="doAuth(false)" style="background:var(--p)" class="flex-1 py-2.5 rounded-xl text-xs font-bold">ورود</button><button onclick="doAuth(true)" class="flex-1 py-2.5 rounded-xl text-xs bg-white/10 font-bold">ثبت‌نام</button></div><p id="aMsg" class="text-xs text-amber-400 text-center"></p></div>
    <div id="authStepTg" class="hidden space-y-3 text-center"><h4 class="font-bold text-sm text-sky-400">کانال تلگرام BLOOD MOVIE</h4><p class="text-xs text-gray-300">کانال تلگرام را ببینید و وارد پخش آنلاین شوید:</p><button onclick="startTgJoin()" class="w-full py-3 rounded-xl bg-sky-600 font-bold text-xs">مشاهده کانال تلگرام</button><p id="tgStatus" class="text-xs text-amber-300"></p></div>
  </div>
</div>
<div id="whatModal" class="hidden fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-3 overflow-y-auto"><div id="whatBody" class="w-full max-w-md rounded-3xl bg-[#0C0C12] ring-1 ring-red-500/40 p-5 space-y-4 shadow-[0_0_50px_rgba(229,9,20,0.3)] my-6"></div></div>
<div id="avatarModal" class="hidden fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
  <div class="w-full max-w-md rounded-3xl bg-[#14141C] ring-1 ring-white/20 p-5 space-y-4">
    <div class="flex justify-between font-bold text-sm"><span>انتخاب و برش آواتار</span><button onclick="$('avatarModal').classList.add('hidden')">✕</button></div>
    <div id="avCatList" class="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto"></div>
    <div class="border-t border-white/10 pt-3 space-y-2 text-center">
      <label class="inline-block cursor-pointer bg-white/10 px-4 py-2 rounded-xl text-xs font-bold">آپلود عکس از گالری<input type="file" accept="image/*" hidden onchange="loadCropImg(this)" /></label>
      <div id="avCropWrap" class="hidden space-y-2"><canvas id="avCanvas" width="200" height="200" class="mx-auto rounded-full ring-2 ring-red-500 bg-black"></canvas><input id="avZoom" type="range" min="1" max="3" step="0.1" value="1" oninput="drawCrop()" class="w-44 accent-red-600" /><div class="flex gap-2 justify-center text-xs"><input id="avX" type="range" min="-100" max="100" value="0" oninput="drawCrop()" class="w-24" /><input id="avY" type="range" min="-100" max="100" value="0" oninput="drawCrop()" class="w-24" /></div><button onclick="saveCroppedAvatar()" style="background:var(--p)" class="w-full py-2 rounded-xl text-xs font-bold">تایید و ذخیره آواتار</button></div>
    </div>
  </div>
</div>
<div id="detailModal" class="hidden fixed inset-0 z-40 bg-[#07070B] overflow-y-auto">
  <button onclick="closeDetail()" style="top:var(--safe-top,14px)" class="fixed right-4 z-50 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md ring-1 ring-white/20 flex items-center justify-center font-bold">✕</button>
  <div class="relative h-72"><img id="dBg" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/45 to-transparent"></div></div>
  <div class="px-4 -mt-20 relative z-10 max-w-2xl mx-auto space-y-4 pb-16">
    <div class="flex gap-4 items-end"><img id="dPoster" class="w-28 h-40 object-cover rounded-2xl ring-2 ring-white/20 shadow-2xl shrink-0 bg-white/5" /><div class="space-y-1.5 pb-1 flex-1"><h2 id="dName" class="text-xl font-black leading-snug"></h2><div id="dEnName" class="text-xs text-gray-400 font-light" dir="ltr"></div><div id="dBadgesRow" class="flex flex-wrap items-center gap-3 pt-1"></div></div></div>
    <div id="dInfoGrid" class="grid grid-cols-4 gap-1.5"></div>
    <div id="dGenres" class="flex flex-wrap gap-1.5"></div>
    <div class="flex flex-wrap gap-2 items-center"><button id="dTrailerBtn" class="hidden px-3.5 py-2 rounded-xl bg-white/10 text-xs font-bold">تریلر</button><button id="dFavBtn" onclick="toggleFav()" class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center"></button><button onclick="shareTitle()" class="bg-sky-600/25 text-sky-300 px-3.5 py-2 rounded-xl text-xs font-bold">اشتراک</button></div>
    <div class="rounded-2xl bg-white/[0.05] ring-1 ring-white/10 p-3 space-y-2"><div class="flex justify-between items-center text-xs font-bold"><span>امتیاز شما (1 تا 10):</span><span id="dMyScoreTxt" class="text-amber-400"></span></div><div id="dRate10" class="grid grid-cols-5 gap-1.5"></div></div>
    <p id="dDesc" class="text-xs text-gray-300 leading-6"></p>
    <div id="dCastBox" class="grid gap-2 sm:grid-cols-2"></div>
    <div id="ad-detail-mid"></div>
    <div id="dAudioTabs" class="hidden flex gap-2"><button onclick="S.curAudio='dubbed';renderMovieSources()" class="aud-t flex-1 py-2 rounded-xl text-xs font-bold bg-white/10" data-a="dubbed">دوبله فارسی</button><button onclick="S.curAudio='subbed';renderMovieSources()" class="aud-t flex-1 py-2 rounded-xl text-xs font-bold bg-white/10" data-a="subbed">زیرنویس</button><button onclick="S.curAudio='original';renderMovieSources()" class="aud-t flex-1 py-2 rounded-xl text-xs font-bold bg-white/10" data-a="original">اورجینال</button></div>
    <div id="dSourcesBox" class="space-y-2"></div>
    <div id="dSeasons" class="flex gap-2 overflow-x-auto no-scrollbar pt-1"></div>
    <div id="dSerAudioWrap" class="hidden grid grid-cols-2 gap-2"><button onclick="setSerAudio('dubbed')" id="serBtnDub" class="py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600">دوبله فارسی</button><button onclick="setSerAudio('subbed')" id="serBtnSub" class="py-2.5 rounded-xl text-xs font-extrabold bg-white/10">زیرنویس</button></div>
    <div id="dEpisodes" class="space-y-2"></div>
    <div id="dSimilar" class="space-y-2"></div>
    <div class="pt-4 border-t border-white/10 space-y-3"><h3 class="font-extrabold text-sm">نظرات</h3><div class="rounded-2xl bg-white/[0.05] p-3 space-y-2"><div id="cReplyHint" class="hidden text-[11px] text-amber-300 flex justify-between"><span>در حال پاسخ</span><button onclick="S.replyTo=null;$('cReplyHint').classList.add('hidden')">لغو</button></div><input id="cAuthor" placeholder="نام شما" class="w-full rounded-xl bg-black/50 p-2 text-xs" /><textarea id="cBody" rows="2" placeholder="نظر شما..." class="w-full rounded-xl bg-black/50 p-2 text-xs"></textarea><label class="flex items-center gap-2 text-xs text-amber-300"><input id="cSpoiler" type="checkbox" /> حاوی اسپویل (تار شود)</label><button onclick="postComment()" style="background:var(--p)" class="w-full py-2 rounded-xl text-xs font-bold">ارسال نظر</button></div><div id="dComments" class="space-y-2.5"></div></div>
  </div>
</div>`;
