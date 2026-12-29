window._ui += `
    <section id="tab-popups" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
        <h3 class="font-bold text-rose-400">ویرایشگر حرفه‌ای پاپ‌آپ چندرنگ</h3>
        <input id="popEditId" type="hidden" />
        <input id="popTitle" oninput="prevPopup()" placeholder="تیتر بزرگ اعلان" class="w-full bg-black/50 border border-white/10 p-2 rounded-xl text-xs" />
        <div class="grid grid-cols-3 gap-2 text-xs"><input id="popTSize" type="number" value="20" oninput="prevPopup()" placeholder="سایز تیتر" class="bg-black/50 p-2 rounded-xl" /><input id="popTCol" type="color" value="#ffffff" oninput="prevPopup()" class="h-9 w-full bg-transparent" /><select id="popTWeight" onchange="prevPopup()" class="bg-black/50 p-2 rounded-xl"><option value="900">ضخیم</option><option value="700">متوسط</option><option value="400">نازک</option></select></div>
        <textarea id="popBody" rows="2" oninput="prevPopup()" placeholder="توضیحات اعلان..." class="w-full bg-black/50 border border-white/10 p-2 rounded-xl text-xs"></textarea>
        <div class="grid grid-cols-3 gap-2 text-xs"><input id="popBSize" type="number" value="13" oninput="prevPopup()" class="bg-black/50 p-2 rounded-xl" /><input id="popBCol" type="color" value="#D1D5DB" oninput="prevPopup()" class="h-9 w-full bg-transparent" /><select id="popBAlign" onchange="prevPopup()" class="bg-black/50 p-2 rounded-xl"><option value="center">وسط</option><option value="right">راست</option></select></div>
        <div class="grid grid-cols-3 gap-2 text-[11px] text-center"><div>شروع<input id="popG1" type="color" value="#240a12" oninput="prevPopup()" class="h-8 w-full bg-transparent" /></div><div>وسط<input id="popG2" type="color" value="#4c0918" oninput="prevPopup()" class="h-8 w-full bg-transparent" /></div><div>پایان<input id="popG3" type="color" value="#0B0B10" oninput="prevPopup()" class="h-8 w-full bg-transparent" /></div></div>
        <div class="grid grid-cols-2 gap-2 text-xs"><select id="popIcon" onchange="prevPopup()" class="bg-black/50 p-2 rounded-xl"><option value="sparkles">جشن / ویژه</option><option value="megaphone">اطلاعیه فوری</option><option value="gift">هدیه / تخفیف</option><option value="send">تلگرام</option></select><input id="popICol" type="color" value="#F59E0B" oninput="prevPopup()" class="h-9 w-full bg-transparent" /></div>
        <div class="grid grid-cols-2 gap-2 text-xs"><select id="popMType" class="bg-black/50 p-2 rounded-xl"><option value="image">تصویر</option><option value="video">ویدیو</option></select><input id="popMedia" placeholder="لینک تصویر/ویدیو" class="bg-black/50 p-2 rounded-xl" dir="ltr" /></div>
        <div class="grid grid-cols-3 gap-2 text-xs"><input id="popBtnTxt" value="مشاهده" oninput="prevPopup()" class="bg-black/50 p-2 rounded-xl" /><input id="popBtnCol" type="color" value="#E50914" oninput="prevPopup()" class="h-9 w-full bg-transparent" /><input id="popLink" placeholder="لینک دکمه" class="bg-black/50 p-2 rounded-xl" dir="ltr" /></div>
        <div class="grid grid-cols-2 gap-2 text-[11px]"><div>شروع نمایش<input id="popStart" type="datetime-local" class="w-full bg-black/50 p-1.5 rounded-xl mt-1" /></div><div>پایان نمایش<input id="popEnd" type="datetime-local" class="w-full bg-black/50 p-1.5 rounded-xl mt-1" /></div></div>
        <label class="flex items-center gap-2 text-xs"><input id="popActive" type="checkbox" checked /> فعال (نمایش فوری و با هر ورود)</label>
        <button type="button" onclick="savePopup()" class="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold">ذخیره و انتشار پاپ‌آپ</button>
      </div>
      <div class="space-y-4">
        <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3"><h3 class="font-bold text-sm">پیش‌نمایش زنده پاپ‌آپ</h3><div id="popupLivePreview" class="flex justify-center"></div></div>
        <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-2"><h3 class="font-bold text-sm">لیست اعلان‌های پاپ‌آپ</h3><div id="popupsList" class="space-y-2"></div></div>
      </div>
    </section>

    <section id="tab-ads" class="tab-pane hidden space-y-5">
      <div class="grid gap-5 lg:grid-cols-12">
        <div class="lg:col-span-7 rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
          <h3 class="font-bold text-red-500">ADVERTISEMENT CENTER</h3>
          <input id="adEditId" type="hidden" />
          <div class="grid sm:grid-cols-2 gap-2 text-xs">
            <select id="adTpl" onchange="prevAd()" class="bg-black/50 p-2 rounded-xl"><option value="banner_h">بنر افقی</option><option value="banner_v">بنر عمودی</option><option value="full_w">تمام‌عرض</option><option value="fullscreen">تمام‌صفحه</option><option value="slider">اسلایدی صفحه اصلی</option><option value="animated">تصویری متحرک</option><option value="video">ویدیویی</option><option value="floating">شناور</option><option value="card">کارت‌مانند</option><option value="inline">بین محتوا</option><option value="popup">پاپ‌آپ</option><option value="hero">ویژه صفحه اصلی</option></select>
            <select id="adPage" class="bg-black/50 p-2 rounded-xl"><option value="home">صفحه اصلی</option><option value="movie_detail">جزئیات فیلم</option><option value="series_detail">جزئیات سریال</option><option value="categories">دسته‌بندی‌ها</option><option value="search">جست‌وجو</option><option value="player">صفحه پخش</option><option value="profile">پروفایل</option><option value="all">همه صفحات</option></select>
            <select id="adPos" class="bg-black/50 p-2 rounded-xl"><option value="top">بالای صفحه</option><option value="middle">بین کارت‌ها / وسط</option><option value="bottom">پایین صفحه</option></select>
            <select id="adTargetGrp" class="bg-black/50 p-2 rounded-xl"><option value="all">همه کاربران</option><option value="guests">فقط مهمان‌ها</option><option value="members">فقط اعضا</option></select>
            <input id="adTitle" oninput="prevAd()" placeholder="عنوان تبلیغ" class="bg-black/50 p-2 rounded-xl" /><input id="adDesc" oninput="prevAd()" placeholder="توضیحات تبلیغ" class="bg-black/50 p-2 rounded-xl" />
            <input id="adMedia" oninput="prevAd()" placeholder="لینک تصویر یا ویدیو" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="adTarget" placeholder="لینک کلیک مقصد" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
          </div>
          <div class="grid grid-cols-4 gap-2 text-[11px]">
            <input id="adW" value="100%" oninput="prevAd()" placeholder="عرض (px/%)" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
            <input id="adH" value="120px" oninput="prevAd()" placeholder="ارتفاع" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
            <input id="adRad" type="number" value="18" oninput="prevAd()" placeholder="گردی گوشه" class="bg-black/50 p-2 rounded-xl" />
            <input id="adPad" type="number" value="14" oninput="prevAd()" placeholder="فاصله داخلی" class="bg-black/50 p-2 rounded-xl" />
          </div>
          <div class="grid grid-cols-4 gap-2 text-[11px]">
            <div>پس‌زمینه<input id="adBg" value="linear-gradient(135deg,#2a0812,#0b0b12)" oninput="prevAd()" class="w-full bg-black/50 p-1.5 rounded-lg" dir="ltr" /></div>
            <div>رنگ متن<input id="adTxtCol" type="color" value="#ffffff" oninput="prevAd()" class="h-8 w-full bg-transparent" /></div>
            <div>رنگ دکمه<input id="adBtnCol" type="color" value="#E50914" oninput="prevAd()" class="h-8 w-full bg-transparent" /></div>
            <input id="adBtnTxt" value="مشاهده" oninput="prevAd()" class="bg-black/50 p-2 rounded-xl self-end" />
          </div>
          <div class="grid grid-cols-3 gap-2 text-[11px]">
            <input id="adFSize" type="number" value="13" oninput="prevAd()" placeholder="سایز فونت" class="bg-black/50 p-2 rounded-xl" />
            <input id="adPri" type="number" value="1" placeholder="اولویت" class="bg-black/50 p-2 rounded-xl" />
            <input id="adSlideSec" type="number" value="4" placeholder="ثانیه اسلاید" class="bg-black/50 p-2 rounded-xl" />
          </div>
          <div class="grid grid-cols-2 gap-2 text-[11px]"><div>شروع<input id="adStart" type="datetime-local" class="w-full bg-black/50 p-1.5 rounded-xl" /></div><div>پایان<input id="adEnd" type="datetime-local" class="w-full bg-black/50 p-1.5 rounded-xl" /></div></div>
          <label class="flex items-center gap-2 text-xs"><input id="adActive" type="checkbox" checked /> فعال باشد</label>
          <button type="button" onclick="saveAd()" class="w-full rounded-xl bg-red-600 py-2.5 text-xs font-bold">ذخیره تبلیغ</button>
        </div>
        <div class="lg:col-span-5 rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
          <div class="flex justify-between items-center"><h3 class="font-bold text-sm">پیش‌نمایش و تغییر اندازه زنده</h3><span class="text-[10px] text-gray-400">گوشه پایین را بکشید</span></div>
          <div id="adPreviewWrap" class="bg-black/50 p-3 rounded-xl overflow-hidden flex justify-center"><div id="adPreviewBox" style="resize:both;overflow:auto;max-width:100%"></div></div>
        </div>
      </div>
      <div id="adsList" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>`;
