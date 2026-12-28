window._ui += `
    <section id="tab-engage" class="tab-pane hidden space-y-5">
      <div class="grid gap-5 lg:grid-cols-2">
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3">
          <h3 class="font-bold text-amber-300">دوئل هفته و آرشیو برنده‌ها</h3>
          <input id="pollQ" value="دوئل هفته: کدام یک بهتر است؟" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" />
          <div class="grid grid-cols-2 gap-2"><select id="pollA" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></select><select id="pollB" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></select></div>
          <button type="button" onclick="savePoll()" class="w-full rounded-xl bg-amber-500 text-black py-2 text-xs font-bold">شروع دوئل جدید</button>
          <div id="pollsList" class="space-y-2 max-h-48 overflow-y-auto"></div>
        </div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3">
          <h3 class="font-bold text-rose-300">پاپ‌آپ اعلان مناسبتی و تغییر آدرس</h3>
          <input id="popTitle" placeholder="عنوان پاپ‌آپ" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" />
          <textarea id="popBody" rows="2" placeholder="متن پیام..." class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></textarea>
          <div class="grid grid-cols-2 gap-2"><select id="popType" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs"><option value="image">تصویر</option><option value="video">ویدیو</option></select><input id="popMedia" placeholder="لینک تصویر یا ویدیو" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /></div>
          <input id="popLink" placeholder="لینک دکمه (اختیاری)" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" />
          <button type="button" onclick="savePopup()" class="w-full rounded-xl bg-rose-600 py-2 text-xs font-bold">انتشار پاپ‌آپ</button>
          <div id="popupsList" class="space-y-1.5"></div>
        </div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3">
          <h3 class="font-bold text-sky-300">ساخت لینک کمپین تبلیغاتی</h3>
          <div class="flex gap-2"><input id="cmpName" placeholder="نام کمپین (مثلاً کانال ۱)" class="flex-1 rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="cmpCode" placeholder="کد (tg1)" class="w-24 rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /><button type="button" onclick="addCampaign()" class="rounded-xl bg-sky-600 px-3 text-xs font-bold">+</button></div>
          <div id="campaignsList" class="space-y-2"></div>
        </div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3">
          <h3 class="font-bold">درخواست‌های فیلم و گزارش‌های خرابی</h3>
          <div id="reqsList" class="space-y-2 max-h-64 overflow-y-auto"></div>
        </div>
      </div>
    </section>
    <section id="tab-theme" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3">
        <h3 class="font-bold">تنظیمات ظاهر، تلگرام، دونیت و سرور</h3>
        <div class="grid gap-2 sm:grid-cols-2">
          <input id="setAppName" placeholder="نام پلتفرم" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><select id="setLang" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs"><option value="fa">فارسی</option><option value="en">انگلیسی</option></select>
          <input id="setTagFa" placeholder="شعار فارسی" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="setTagEn" placeholder="شعار انگلیسی" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" />
        </div>
        <input id="setSplashSub" placeholder="متن صفحه اسپلش" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" />
        <div class="flex gap-2"><input id="setLogo" placeholder="لینک لوگو" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /><label class="cursor-pointer rounded-xl bg-white/10 px-3 py-2 text-xs shrink-0">آپلود<input type="file" accept="image/*" hidden onchange="uploadFile(this,'setLogo','logos')" /></label></div>
        <div class="grid grid-cols-2 gap-3"><div><label class="text-[11px] text-gray-400 block">رنگ اصلی</label><input id="setPrimary" type="color" class="h-8 w-full bg-transparent" /></div><div><label class="text-[11px] text-gray-400 block">پس‌زمینه</label><input id="setBg" type="color" class="h-8 w-full bg-transparent" /></div></div>
        <div class="flex flex-wrap gap-3 text-xs"><label><input id="setGlass" type="checkbox" /> گلس</label><label><input id="setAds" type="checkbox" /> تبلیغات</label><label class="text-amber-400"><input id="setMaint" type="checkbox" /> تعمیر</label><label><input id="setReqAuth" type="checkbox" /> ثبت‌نام اجباری</label><label><input id="setReqTg" type="checkbox" /> تلگرام</label></div>
        <input id="setTgUrl" placeholder="لینک کانال تلگرام" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" />
        <input id="setDonateTitle" placeholder="عنوان دونیت" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="setDonateUrl" placeholder="لینک سایت دونیت" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" />
        <label class="flex items-center gap-1 text-xs"><input id="setDonateOn" type="checkbox" /> نمایش دونیت</label>
        <input id="setWelcome" placeholder="پیام خوش‌آمدگویی خودکار" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" />
        <input id="setBlockedDomains" placeholder="دامنه‌های قطع اضطراری (با ویرگول جدا کن)" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" />
        <div class="grid grid-cols-2 gap-2"><input id="setOmdb" placeholder="کلید OMDb (اختیاری)" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /><input id="setProxy" placeholder="آدرس پروکسی وای‌فای (اختیاری)" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /></div>
        <button type="button" onclick="saveTheme()" class="w-full rounded-xl bg-red-600 py-2.5 text-sm font-bold">ذخیره تنظیمات</button>
      </div>
      <div class="space-y-5">
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3"><h3 class="font-bold">ترتیب صفحه اصلی</h3><div id="sectionsList" class="space-y-2"></div><div class="grid gap-2 pt-2 border-t border-white/10 sm:grid-cols-2"><input id="secTitleFa" placeholder="عنوان فارسی" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="secTitleEn" placeholder="English" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /><select id="secType" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs"><option value="hero_slider">اسلایدر</option><option value="bento">بنتو گرید</option><option value="updated">بروزرسانی‌ها</option><option value="latest_movies">فیلم‌های بروز</option><option value="latest_series">سریال‌های بروز</option><option value="trending">پربازدید</option></select><button type="button" onclick="addSection()" class="rounded-xl bg-emerald-600 py-2 text-xs font-bold">+ افزودن بخش</button></div></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-2"><h3 class="font-bold">ویرایشگر درباره ما، قوانین و راهنما</h3><textarea id="setAbout" rows="2" placeholder="درباره ما" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></textarea><textarea id="setRules" rows="2" placeholder="قوانین" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></textarea><textarea id="setGuide" rows="2" placeholder="راهنما" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></textarea></div>
      </div>
    </section>`;
