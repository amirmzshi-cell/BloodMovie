document.getElementById('root').innerHTML = window._ui + `
<div id="titleModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 overflow-y-auto">
  <div class="my-4 w-full max-w-2xl rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3 max-h-[92vh] overflow-y-auto">
    <div class="flex justify-between items-center border-b border-white/10 pb-2"><h3 id="tModalTitle" class="font-bold">افزودن / ویرایش</h3><button type="button" onclick="closeTitleModal()" class="text-xl">×</button></div>
    <input id="tType" type="hidden" value="movie" />
    <div class="flex flex-wrap gap-2 bg-indigo-950/30 p-2.5 rounded-xl border border-indigo-500/30">
      <input id="autoQuery" placeholder="نام انگلیسی یا IMDb ID" class="flex-1 rounded-lg bg-black/60 p-2 text-xs" dir="ltr" />
      <button type="button" onclick="autoFillTitle()" class="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold">پرکردن خودکار</button>
      <button type="button" onclick="clearTitleForm()" class="rounded-lg bg-red-600/30 text-red-300 px-3 py-2 text-xs font-bold">پاک کردن</button>
    </div>
    <div id="dupWarn" class="hidden text-xs text-amber-400 bg-amber-500/15 p-2 rounded-lg">هشدار: تکراری است!</div>
    <div class="grid gap-2 sm:grid-cols-2 text-xs">
      <input id="tFa" oninput="checkDup()" placeholder="نام فارسی *" class="bg-black/50 p-2 rounded-xl" /><input id="tEn" oninput="checkDup()" placeholder="نام انگلیسی" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
      <input id="tImdbId" placeholder="IMDb ID (tt...)" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="tTmdbId" placeholder="TMDB ID" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
      <select id="tCat" class="bg-black/50 p-2 rounded-xl"></select><select id="tCountry" class="bg-black/50 p-2 rounded-xl"></select>
      <input id="tYear" type="number" value="2026" class="bg-black/50 p-2 rounded-xl" /><input id="tImdb" type="number" step="0.1" value="8.0" class="bg-black/50 p-2 rounded-xl" />
      <input id="tDur" type="number" value="120" class="bg-black/50 p-2 rounded-xl" /><input id="tAge" placeholder="PG-13" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
      <input id="tDirector" placeholder="کارگردان" class="bg-black/50 p-2 rounded-xl" /><input id="tCast" placeholder="بازیگران" class="bg-black/50 p-2 rounded-xl" />
    </div>
    <input id="tKeywords" placeholder="کلمات کلیدی برای موتور جست‌وجو" class="w-full bg-black/50 p-2 rounded-xl text-xs" />
    <div class="grid gap-2 sm:grid-cols-2 text-xs">
      <div class="flex gap-2 items-center"><img id="prevPoster" class="w-10 h-14 object-cover rounded bg-black/50" /><input id="tPoster" oninput="$('prevPoster').src=this.value" placeholder="پوستر" class="flex-1 bg-black/50 p-2 rounded-xl" dir="ltr" /><label class="cursor-pointer bg-white/10 px-2.5 py-2 rounded-xl">آپلود<input type="file" accept="image/*" hidden onchange="uploadFile(this,'tPoster','posters',false,'prevPoster')" /></label></div>
      <div class="flex gap-2 items-center"><img id="prevBanner" class="w-14 h-10 object-cover rounded bg-black/50" /><input id="tBanner" oninput="$('prevBanner').src=this.value" placeholder="بنر" class="flex-1 bg-black/50 p-2 rounded-xl" dir="ltr" /><label class="cursor-pointer bg-white/10 px-2.5 py-2 rounded-xl">آپلود<input type="file" accept="image/*" hidden onchange="uploadFile(this,'tBanner','banners',false,'prevBanner')" /></label></div>
    </div>
    <textarea id="tGallery" rows="1" placeholder="گالری تصاویر" class="w-full bg-black/50 p-2 rounded-xl text-xs" dir="ltr"></textarea>
    <textarea id="tDesc" rows="2" placeholder="خلاصه داستان" class="w-full bg-black/50 p-2 rounded-xl text-xs"></textarea>
    <div id="tGenresBox" class="flex flex-wrap gap-1.5"></div>
    <div id="homeTagsBox" class="bg-white/5 p-2.5 rounded-xl text-[11px] flex flex-wrap gap-2.5"></div>
    <div class="flex gap-2 text-xs"><input id="tUpdNote" placeholder="متن بروزرسانی" class="flex-1 bg-black/50 p-2 rounded-xl" /><select id="tRibbon" class="bg-black/60 rounded px-2"><option value="">روبان</option><option value="new">جدید</option><option value="special">ویژه</option></select><label class="flex items-center gap-1 text-amber-300"><input id="tBump" type="checkbox" /> اول لیست</label></div>
    <div id="movieLinksBox" class="rounded-xl bg-black/30 p-3 space-y-2"><div class="flex justify-between text-xs"><b>لینک پخش فیلم</b><button type="button" onclick="addVideoRow()" class="text-red-400">+ لینک</button></div><div id="videoRows" class="space-y-2"></div><div class="flex justify-between text-xs pt-1"><span>زیرنویس</span><button type="button" onclick="addSubRow()" class="text-amber-400">+ زیرنویس</button></div><div id="subRows" class="space-y-2"></div></div>
    <div id="seriesHintBox" class="hidden rounded-xl bg-indigo-950/40 p-3 text-xs flex justify-between items-center"><span>قسمت‌های سریال پس از ذخیره ثبت می‌شوند</span><button type="button" onclick="saveTitle(true)" class="bg-indigo-600 px-3 py-1.5 rounded-lg font-bold">ذخیره و فصل‌ها</button></div>
    <div class="flex flex-wrap items-center gap-3 text-xs">
      <label class="text-amber-300 font-bold flex items-center gap-1"><input id="tTop250" type="checkbox" /> افزودن به ۲۵۰ اثر برتر <span id="top250Counter" class="text-[10px] text-amber-400/80"></span></label>
      <label><input id="tDub" type="checkbox" /> دوبله</label><label><input id="tPub" type="checkbox" checked /> منتشر</label>
      <label><input id="tOngoing" type="checkbox" /> در حال پخش</label><label><input id="tArch" type="checkbox" /> بایگانی</label>
    </div>
    <button type="button" onclick="saveTitle(false)" class="w-full rounded-xl bg-red-600 py-2.5 text-sm font-bold">ذخیره</button>
  </div>
</div><div id="seriesModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 overflow-y-auto">
  <div class="w-full max-w-3xl rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-4 max-h-[92vh] overflow-y-auto">
    <div class="flex justify-between items-center border-b border-white/10 pb-2"><h3 id="seriesTitleName" class="font-bold text-sm">فصل و قسمت‌ها</h3><button type="button" onclick="$('seriesModal').classList.add('hidden')" class="text-xl">×</button></div>
    <div class="flex flex-wrap items-center gap-2"><div id="seasonsTabs" class="flex flex-wrap gap-2"></div><div class="flex gap-1 mr-auto"><input id="newSeasonNum" type="number" value="1" class="w-14 bg-black/50 p-1.5 rounded-lg text-xs text-center" /><button type="button" onclick="addSeason()" class="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold">+ فصل</button></div></div>
    <div class="rounded-xl bg-amber-950/20 border border-amber-500/30 p-3 space-y-2 text-xs">
      <div class="flex justify-between items-center"><b class="text-amber-300">خلاصه «در فصل قبل چه گذشت؟» (حداکثر ۵ خط)</b><div class="flex items-center gap-3"><span id="recapLineInfo" class="text-[10px] text-gray-400">۰/۵ خط</span><label class="flex items-center gap-1"><input id="sRecapOn" type="checkbox" /> فعال</label></div></div>
      <textarea id="sRecapTxt" rows="3" oninput="updateRecapLineInfo()" placeholder="خلاصه فصل قبل را حداکثر در ۵ خط بنویسید..." class="w-full bg-black/60 p-2 rounded-lg"></textarea>
      <button type="button" onclick="saveSeasonRecap()" class="bg-amber-500 text-black px-3 py-1.5 rounded-lg font-bold">ذخیره خلاصه فصل</button>
    </div>
    <div class="rounded-xl bg-black/40 p-3 space-y-2"><input id="epEditId" type="hidden" /><div class="flex justify-between text-xs"><b class="text-red-400">آپلود دستی / ویرایش قسمت</b><button type="button" onclick="addEpVideoRow()" class="text-emerald-400">+ کیفیت دیگر</button></div><div class="grid grid-cols-12 gap-2"><input id="epNum" type="number" value="1" class="col-span-4 bg-black/60 p-2 rounded-lg text-xs" /><input id="epTitle" placeholder="عنوان قسمت" class="col-span-8 bg-black/60 p-2 rounded-lg text-xs" /></div><div id="epRows" class="space-y-1.5"></div><input id="epSub" placeholder="لینک زیرنویس" class="w-full bg-black/60 p-2 rounded-lg text-xs" dir="ltr" /><button type="button" onclick="addEpisode()" class="w-full bg-red-600 py-2 rounded-lg text-xs font-bold">ثبت قسمت</button></div>
    <div class="rounded-2xl border border-red-600/40 bg-gradient-to-b from-[#17090d] to-[#0B0B10] p-4 space-y-3 shadow-xl">
      <div class="flex items-center justify-between gap-2 border-b border-red-600/25 pb-2.5">
        <div class="flex items-center gap-2"><span class="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 font-black">⚡</span><div><h4 class="text-xs font-black text-red-400">آپلود گروهی هوشمند قسمت‌ها (Smart Bulk Upload)</h4><p class="text-[10px] text-gray-400">تفکیک خودکار فصل، قسمت، کیفیت‌ها، نسخه و زبان بدون ایجاد قسمت تکراری</p></div></div>
      </div>
      <div class="grid grid-cols-12 gap-2 text-xs">
        <select id="sbSeriesSelect" class="col-span-8 bg-black/70 border border-white/10 p-2 rounded-xl"></select>
        <input id="sbSeasonInput" type="number" min="1" value="1" placeholder="فصل پیش‌فرض" class="col-span-4 bg-black/70 border border-white/10 p-2 rounded-xl text-center" />
      </div>
      <textarea id="sbRawLinks" rows="5" placeholder="تمام لینک‌های دانلود قسمت‌های فصل را یکجا اینجا پیست کنید (هر لینک در یک خط)..." class="w-full rounded-xl bg-black/75 border border-white/15 focus:border-red-500 outline-none p-3 text-xs leading-6" dir="ltr"></textarea>
      <div class="flex gap-2">
        <button type="button" onclick="runSmartBulkParse()" class="flex-1 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 text-xs font-black shadow-lg shadow-red-600/25">⚡ پردازش هوشمند لینک‌ها</button>
        <button type="button" onclick="clearSmartBulk()" class="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold">پاک کردن</button>
      </div>
      <div id="sbAlertsBox" class="hidden space-y-1.5"></div>
      <div id="sbPreviewWrap" class="hidden space-y-2.5 border-t border-white/10 pt-3"></div>
    </div>
    <div class="rounded-xl bg-indigo-950/30 p-3 space-y-2"><div class="grid grid-cols-2 gap-2"><select id="bulkAudio" class="bg-black/60 p-1.5 rounded-lg text-xs"><option value="subbed">زیرنویس</option><option value="dubbed">دوبله</option><option value="original">اورجینال</option></select><select id="bulkRel" class="bg-black/60 p-1.5 rounded-lg text-xs"><option>WEB-DL</option><option>BluRay</option><option value="CAM">CAM</option></select></div><textarea id="bulkEpsBox" rows="2" placeholder="افزودن ساده متوالی (هر خط یک لینک)" class="w-full bg-black/60 p-2 rounded-lg text-xs" dir="ltr"></textarea><button type="button" onclick="addBulkEpisodes()" class="w-full bg-indigo-600 py-2 rounded-lg text-xs font-bold">+ افزودن دسته‌جمعی ساده</button></div>
    <div id="epGroupTabs" class="flex flex-wrap gap-1.5"></div><div id="episodesList" class="space-y-2"></div>
  </div>
</div>`;
