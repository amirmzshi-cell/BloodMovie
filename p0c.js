document.getElementById('root').innerHTML = window._ui + `
    <section id="tab-homecfg" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
        <h3 class="font-bold text-red-500">چیدمان بخش‌های صفحه اصلی (بالا/پایین و فعال‌سازی)</h3>
        <div id="sectionsList" class="space-y-2 max-h-96 overflow-y-auto"></div>
        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-xs">
          <input id="secTitleFa" placeholder="عنوان فارسی بخش جدید" class="bg-black/50 p-2 rounded-xl" /><input id="secTitleEn" placeholder="English" class="bg-black/50 p-2 rounded-xl" dir="ltr" />
          <select id="secType" class="bg-black/50 p-2 rounded-xl"><option value="hero_slider">اسلایدر اصلی</option><option value="popular">محبوب‌ترین</option><option value="latest_movies">تازه‌ترین فیلم‌ها</option><option value="latest_series">جدیدترین سریال‌ها</option><option value="trending">پربازدیدترین</option><option value="ongoing_series">سریال‌های در حال پخش</option><option value="ad_banner">بنر تبلیغاتی</option></select>
          <input id="secLimit" type="number" value="12" placeholder="تعداد کارت" class="bg-black/50 p-2 rounded-xl" />
          <button type="button" onclick="addSection()" class="col-span-2 rounded-xl bg-emerald-600 py-2 font-bold">+ افزودن بخش جدید</button>
        </div>
      </div>
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3">
        <h3 class="font-bold text-amber-300">پنل مدیریت موتور جست‌وجو</h3>
        <div class="text-xs text-gray-400">مدیریت مترادف‌ها، اولویت نتایج ویژه و جست‌وجوهای ناموجود:</div>
        <div id="searchAdminList" class="space-y-2 max-h-80 overflow-y-auto"></div>
      </div>
    </section>
    <section id="tab-engage" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3"><h3 class="font-bold text-amber-300">دوئل هفته و شمارش معکوس</h3><input id="pollQ" value="دوئل هفته: کدام یک بهتر است؟" class="w-full bg-black/50 p-2 rounded-xl text-xs" /><div class="grid grid-cols-2 gap-2"><select id="pollA" class="bg-black/50 p-2 rounded-xl text-xs"></select><select id="pollB" class="bg-black/50 p-2 rounded-xl text-xs"></select></div><input id="pollEnd" type="datetime-local" class="w-full bg-black/50 p-2 rounded-xl text-xs" /><button type="button" onclick="savePoll()" class="w-full rounded-xl bg-amber-500 text-black py-2 text-xs font-bold">شروع دوئل جدید</button><div id="pollsList" class="space-y-2"></div></div>
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3"><h3 class="font-bold">درخواست‌ها و گزارش‌های خرابی</h3><div id="reqsList" class="space-y-2 max-h-64 overflow-y-auto"></div><div class="border-t border-white/10 pt-2"><div class="flex gap-2"><input id="cmpName" placeholder="نام کمپین" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" /><input id="cmpCode" placeholder="کد" class="w-20 bg-black/50 p-2 rounded-xl text-xs" dir="ltr" /><button type="button" onclick="addCampaign()" class="bg-sky-600 px-3 rounded-xl text-xs">+</button></div><div id="campaignsList" class="space-y-1 mt-2"></div></div></div>
    </section>
    <section id="tab-theme" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-2.5 text-xs">
        <h3 class="font-bold text-sm">تنظیمات برنامه، تلگرام و دونیت</h3>
        <div class="grid grid-cols-2 gap-2"><input id="setAppName" placeholder="نام برنامه" class="bg-black/50 p-2 rounded-xl" /><select id="setLang" class="bg-black/50 p-2 rounded-xl"><option value="fa">فارسی</option><option value="en">انگلیسی</option></select><input id="setTagFa" placeholder="شعار فارسی" class="bg-black/50 p-2 rounded-xl" /><input id="setTagEn" placeholder="شعار انگلیسی" class="bg-black/50 p-2 rounded-xl" dir="ltr" /></div>
        <div class="flex gap-2"><input id="setLogo" placeholder="لینک لوگو" class="flex-1 bg-black/50 p-2 rounded-xl" dir="ltr" /><label class="cursor-pointer bg-white/10 px-3 py-2 rounded-xl">آپلود<input type="file" accept="image/*" hidden onchange="uploadFile(this,'setLogo','logos')" /></label></div>
        <div class="grid grid-cols-2 gap-3"><div>رنگ اصلی<input id="setPrimary" type="color" class="h-8 w-full bg-transparent" /></div><div>پس‌زمینه<input id="setBg" type="color" class="h-8 w-full bg-transparent" /></div></div>
        <div class="flex flex-wrap gap-3"><label><input id="setAds" type="checkbox" /> تبلیغات</label><label class="text-amber-400"><input id="setMaint" type="checkbox" /> تعمیر</label><label><input id="setReqAuth" type="checkbox" /> ثبت‌نام اجباری</label><label><input id="setReqTg" type="checkbox" /> تلگرام</label></div>
        <input id="setTgUrl" placeholder="لینک کانال تلگرام" class="w-full bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="setDonateTitle" placeholder="عنوان دونیت" class="w-full bg-black/50 p-2 rounded-xl" /><input id="setDonateUrl" placeholder="لینک دونیت" class="w-full bg-black/50 p-2 rounded-xl" dir="ltr" /><label><input id="setDonateOn" type="checkbox" /> نمایش دونیت</label>
        <input id="setWelcome" placeholder="پیام خوش‌آمدگویی" class="w-full bg-black/50 p-2 rounded-xl" /><input id="setBlockedDomains" placeholder="دامنه‌های مسدود" class="w-full bg-black/50 p-2 rounded-xl" dir="ltr" />
        <div class="grid grid-cols-2 gap-2"><input id="setOmdb" placeholder="کلید OMDb" class="bg-black/50 p-2 rounded-xl" dir="ltr" /><input id="setProxy" placeholder="پروکسی وای‌فای" class="bg-black/50 p-2 rounded-xl" dir="ltr" /></div>
        <button type="button" onclick="saveTheme()" class="w-full rounded-xl bg-red-600 py-2.5 font-bold">ذخیره تنظیمات</button>
      </div>
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-2.5 text-xs"><h3 class="font-bold text-sm">درباره ما، قوانین و راهنما</h3><textarea id="setAbout" rows="3" placeholder="درباره ما" class="w-full bg-black/50 p-2 rounded-xl"></textarea><textarea id="setRules" rows="3" placeholder="قوانین" class="w-full bg-black/50 p-2 rounded-xl"></textarea><textarea id="setGuide" rows="3" placeholder="راهنما" class="w-full bg-black/50 p-2 rounded-xl"></textarea></div>
    </section>
    <section id="tab-more" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3"><h3 class="font-bold">ژانرها و دسته‌ها</h3><div class="flex gap-2"><input id="gFa" placeholder="ژانر" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" /><input id="gEn" placeholder="En" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" dir="ltr" /><button type="button" onclick="addGenre()" class="bg-red-600 px-3 rounded-xl text-xs">+</button></div><div id="genresList" class="flex flex-wrap gap-1.5"></div><div class="flex gap-2 pt-2 border-t border-white/10"><input id="catFa" placeholder="دسته" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" /><input id="catEn" placeholder="En" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" dir="ltr" /><button type="button" onclick="addCat()" class="bg-indigo-600 px-3 rounded-xl text-xs">+</button></div><div id="catsList" class="flex flex-wrap gap-1.5"></div></div>
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3"><h3 class="font-bold">اعلان همگانی و اسپانسرها</h3><div class="flex gap-2"><input id="nTitle" placeholder="عنوان" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" /><input id="nBody" placeholder="متن" class="flex-1 bg-black/50 p-2 rounded-xl text-xs" /><button type="button" onclick="sendNotif()" class="bg-amber-500 text-black px-3 rounded-xl text-xs font-bold">ارسال</button></div><div class="grid grid-cols-3 gap-2 pt-2 border-t border-white/10"><input id="spName" placeholder="اسپانسر" class="bg-black/50 p-2 rounded-xl text-xs" /><input id="spLogo" placeholder="لوگو" class="bg-black/50 p-2 rounded-xl text-xs" dir="ltr" /><button type="button" onclick="addSponsor()" class="bg-emerald-600 rounded-xl text-xs font-bold">+ اسپانسر</button></div><div id="sponsorsList" class="space-y-1"></div></div>
      <div class="rounded-2xl bg-[#14141C] border border-white/10 p-5 space-y-3 lg:col-span-2"><h3 class="font-bold">کاربران و کارمندان</h3><div id="usersList" class="space-y-2 max-h-72 overflow-y-auto"></div></div>
    </section>
  </main>
</div>`;
