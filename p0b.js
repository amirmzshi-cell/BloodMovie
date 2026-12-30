window._ui += `
    <section id="tab-builder" class="tab-pane hidden space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-2 bg-[#14141C] p-4 rounded-2xl border border-white/10">
        <div><h2 class="font-bold text-red-500">Visual Page Builder (صفحه‌ساز بصری)</h2><p class="text-[11px] text-gray-400">بخش‌ها را با کشیدن جابجا، ویرایش و پیش‌نویس یا منتشر کنید</p></div>
        <div class="flex gap-2 text-xs font-bold">
          <button type="button" onclick="publishBuilder()" class="bg-emerald-600 px-3.5 py-2 rounded-xl">انتشار تغییرات</button>
          <button type="button" onclick="revertBuilder()" class="bg-white/10 px-3.5 py-2 rounded-xl">بازگردانی</button>
        </div>
      </div>
      <div class="grid gap-5 lg:grid-cols-12">
        <div class="lg:col-span-7 rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-3">
          <div id="builderList" class="space-y-2 max-h-96 overflow-y-auto"></div>
          <div class="border-t border-white/10 pt-3 grid grid-cols-2 gap-2 text-xs">
            <input id="bldEditId" type="hidden" />
            <input id="bldFa" oninput="prevBuilder()" placeholder="عنوان بخش" class="bg-black/50 p-2 rounded-xl" />
            <select id="bldType" onchange="prevBuilder()" class="bg-black/50 p-2 rounded-xl"><option value="top_250_movies">250 فیلم برتر</option><option value="top_250_series">250 سریال برتر</option><option value="latest_movies">تازه‌ترین فیلم‌ها</option><option value="latest_series">جدیدترین سریال‌ها</option><option value="top_movies">برترین فیلم‌ها</option><option value="top_series">برترین سریال‌ها</option><option value="hero_slider">اسلایدر</option><option value="popular">بخش دستی</option></select>
            <select id="bldSize" onchange="prevBuilder()" class="bg-black/50 p-2 rounded-xl"><option value="sm">کارت کوچک</option><option value="md" selected>کارت متوسط</option><option value="lg">کارت بزرگ</option></select>
            <input id="bldBg" type="color" value="#07070B" oninput="prevBuilder()" class="h-9 w-full bg-transparent" />
            <input id="bldPad" type="number" value="12" oninput="prevBuilder()" placeholder="فاصله عمودی" class="bg-black/50 p-2 rounded-xl" />
            <input id="bldLim" type="number" value="12" placeholder="تعداد" class="bg-black/50 p-2 rounded-xl" />
            <button type="button" onclick="saveBuilderDraft()" class="col-span-2 bg-amber-500 text-black py-2 rounded-xl font-bold">ذخیره پیش‌نویس بخش</button>
          </div>
        </div>
        <div class="lg:col-span-5 rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-2">
          <h3 class="font-bold text-xs text-gray-300">پیش‌نمایش زنده موبایل</h3>
          <div id="builderPreview" class="rounded-3xl bg-[#07070B] ring-1 ring-white/20 p-3 space-y-3 min-h-[340px] max-h-96 overflow-y-auto"></div>
        </div>
      </div>
    </section>
    <section id="tab-popups" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
        <h3 class="font-bold text-rose-400">ویرایشگر پاپ‌آپ چندرنگ</h3>
        <input id="popEditId" type="hidden" /><input id="popTitle" oninput="prevPopup()" placeholder="تیتر اعلان" class="w-full bg-black/50 p-2 rounded-xl text-xs" />
        <div class="grid grid-cols-3 gap-2 text-xs"><input id="popTSize" type="number" value="20" oninput="prevPopup()" class="bg-black/50 p-2 rounded-xl" /><input id="popTCol" type="color" value="#ffffff" oninput="prevPopup()" class="h-9 w-full bg-transparent" /><select id="popTWeight" onchange="prevPopup()" class="bg-black/50 p-2 rounded-xl"><option value="900">ضخیم</option><option value="700">متوسط</option></select></div>
        <textarea id="popBody" rows="2" oninput="prevPopup()" placeholder="توضیحات..." class="w-full bg-black/50 p-2 rounded-xl text-xs"></textarea>
        <div class="grid grid-cols-3 gap-2 text-xs"><input id="popBSize" type="number" value="13" oninput="prevPopup()" class="bg-black/50 p-2 rounded-xl" /><input id="popBCol" type="color" value="#D1D5DB" oninput="prevPopup()" class="h-9 w-full bg-transparent" /><select id="popBAlign" onchange="prevPopup()" class="bg-black/50 p-2 rounded-xl"><option value="center">وسط</option><option value="right">راست</option></select></div>
        <div class="grid grid-cols-3 gap-2 text-[11px] text-center"><div>شروع<input id="popG1" type="color" value="#240a12" oninput="prevPopup()" class="h-8 w-full bg-transparent" /></div><div>وسط<input id="popG2" type="color" value="#4c0918" oninput="prevPopup()" class="h-8 w-full bg-transparent" /></div><div>پایان<input id="popG3" type="color" value="#0B0B10" oninput="prevPopup()" class="h-8 w-full bg-transparent" /></div></div>
        <div class="grid grid-cols-2 gap-2 text-xs"><select id="popIcon" onchange="prevPopup()" class="bg-black/50 p-2 rounded-xl"><option value="sparkles">ویژه</option><option value="megaphone">فوری</option><option value="gift">هدیه</option></select><input id="popICol" type="color" value="#F59E0B" oninput="prevPopup()" class="h-9 w-full bg-transparent" /></div>
        <div class="grid grid-cols-2 gap-2 text-xs"><select id="popMType" class="bg-black/50 p-2 rounded-xl"><option value="image">تصویر</option><option value="video">ویدیو</option></select><input id="popMedia" placeholder="لینک تصویر/ویدیو" class="bg-black/50 p-2 rounded-xl" dir="ltr" /></div>
        <div class="grid grid-cols-3 gap-2 text-xs"><input id="popBtnTxt" value="مشاهده" oninput="prevPopup()" class="bg-black/50 p-2 rounded-xl" /><input id="popBtnCol" type="color" value="#E50914" oninput="prevPopup()" class="h-9 w-full bg-transparent" /><input id="popLink" placeholder="لینک" class="bg-black/50 p-2 rounded-xl" dir="ltr" /></div>
        <div class="grid grid-cols-2 gap-2 text-[11px]"><input id="popStart" type="datetime-local" class="bg-black/50 p-1.5 rounded-xl" /><input id="popEnd" type="datetime-local" class="bg-black/50 p-1.5 rounded-xl" /></div>
        <label class="flex items-center gap-2 text-xs"><input id="popActive" type="checkbox" checked /> فعال</label>
        <button type="button" onclick="savePopup()" class="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold">ذخیره پاپ‌آپ</button>
      </div>
      <div class="space-y-4"><div class="rounded-2xl bg-[#14141C] border border-white/10 p-5"><div id="popupLivePreview" class="flex justify-center"></div></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-5"><div id="popupsList" class="space-y-2"></div></div></div>
    </section>
    <section id="tab-ads" class="tab-pane hidden space-y-5">
      <div class="grid gap-5 lg:grid-cols-12">
        <div class="lg:col-span-7 rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
          <h3 class="font-bold text-red-500">ADVERTISEMENT CENTER</h3><input id="adEditId" type="hidden" />
          <div class="grid sm:grid-cols-2 gap-2 text-xs">
            <select id="adTpl" onchange="prevAd()" class="bg-black/50 p-2 rounded-xl"><option value="banner_h">بنر افقی</option><option value="slider">اسلایدی (6 ثانیه)</option><option value="full_w">تمام‌عرض</option><option value="card">کارتی</option></select>
            <select id="adPage" class="bg-black/50 p-2 rounded-xl"><option value="home">صفحه اصلی</option><option value="movie_detail">جزئیات فیلم</option><option value="series_detail">جزئیات سریال</option><option value="search">جست‌وجو</option><option value="profile">پروفایل</option><option value="all">همه صفحات</option></select>
            <select id="adPos" class="bg-black/50 p-2 rounded-xl"><option value="top">بالای صفحه</option><option value="middle">وسط</option><option value="bottom">پایین</option></select>
            <select id="adTargetGrp" class="bg-black/50 p-2 rounded-xl"><option value="all">همه</option><option value="guests">مهمان</option><option value="members">اعضا</option></select>
            <input id="adTitle" oninput="prevAd()" placeholder="عنوان" class="bg-black/50 p-2 rounded-xl" /><input id="adDesc" oninput="prevAd()" placeholder="توضیح" class="bg-black/50 p-2 rounded-xl" />
            <input id="adMedia" oninput="prevAd()" placeholder="لینک تصویر تبلیغ *" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="adTarget" placeholder="لینک کلیک" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
          </div>
          <div class="grid grid-cols-4 gap-2 text-[11px]"><input id="adW" value="100%" oninput="prevAd()" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="adH" value="140px" oninput="prevAd()" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="adRad" type="number" value="16" oninput="prevAd()" class="bg-black/50 p-2 rounded-xl" /><input id="adPri" type="number" value="1" class="bg-black/50 p-2 rounded-xl" /></div>
          <div class="grid grid-cols-2 gap-2 text-[11px]"><input id="adStart" type="datetime-local" class="bg-black/50 p-1.5 rounded-xl" /><input id="adEnd" type="datetime-local" class="bg-black/50 p-1.5 rounded-xl" /></div>
          <label class="flex items-center gap-2 text-xs"><input id="adActive" type="checkbox" checked /> فعال</label>
          <button type="button" onclick="saveAd()" class="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold">ذخیره تبلیغ</button>
        </div>
        <div class="lg:col-span-5 rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3"><h3 class="font-bold text-sm">پیش‌نمایش زنده (تمام تصویر بدون نوشته اضافه)</h3><div id="adPreviewWrap" class="bg-black/50 p-2 rounded-xl flex justify-center"><div id="adPreviewBox" style="resize:both;overflow:auto;max-width:100%"></div></div></div>
      </div>
      <div id="adsList" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>`;
