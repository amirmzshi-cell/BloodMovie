window._ui = `
<div id="loginBox" class="min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-sm rounded-2xl border border-white/10 bg-[#14141C] p-6 space-y-4">
    <div class="text-center"><h1 class="text-2xl font-black text-red-600">BLOODMOVIE</h1><p class="text-xs text-gray-400 mt-1">پنل مدیریت نسخه ۲.۰</p></div>
    <input id="loginEmail" type="email" placeholder="ایمیل ادمین" class="w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm" dir="ltr" />
    <input id="loginPass" type="password" placeholder="رمز عبور" class="w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm" dir="ltr" />
    <button type="button" onclick="handleLogin()" class="w-full rounded-xl bg-red-600 py-3 font-bold">ورود به پنل</button>
    <p id="loginMsg" class="text-xs text-center text-amber-400 min-h-[20px]">آماده ورود...</p>
  </div>
</div>
<div id="appBox" class="hidden min-h-screen flex flex-col">
  <header class="border-b border-white/10 bg-[#14141C] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
    <div><span class="text-xl font-black text-red-600">BLOODMOVIE</span> <span class="text-xs font-bold text-gray-400">PRO</span></div>
    <nav class="flex flex-wrap gap-1.5">
      <button type="button" onclick="switchTab('titles')" class="tab-btn rounded-xl bg-red-600 px-3 py-2 text-xs font-bold" data-tab="titles">فیلم و سریال</button>
      <button type="button" onclick="switchTab('theme')" class="tab-btn rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="theme">ظاهر، تلگرام و دونیت</button>
      <button type="button" onclick="switchTab('requests')" class="tab-btn rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="requests">درخواست و گزارش</button>
      <button type="button" onclick="switchTab('more')" class="tab-btn rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="more">دسته‌ها، نظرات و تبلیغ</button>
      <button type="button" onclick="switchTab('stats')" class="tab-btn rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="stats">آمار</button>
      <button type="button" onclick="logout()" class="rounded-xl bg-white/5 px-3 py-2 text-xs text-red-400">خروج</button>
    </nav>
  </header>
  <main class="mx-auto w-full max-w-5xl p-4 flex-1">
    <section id="tab-stats" class="tab-pane hidden space-y-5">
      <div class="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">فیلم‌ها</p><p id="statMovies" class="mt-1 text-2xl font-black">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">سریال‌ها</p><p id="statSeries" class="mt-1 text-2xl font-black">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">قسمت‌ها</p><p id="statEps" class="mt-1 text-2xl font-black text-indigo-400">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">بازدید کل</p><p id="statViews" class="mt-1 text-2xl font-black text-red-500">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">کاربران</p><p id="statUsers" class="mt-1 text-2xl font-black text-amber-400">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">نظرات</p><p id="statComments" class="mt-1 text-2xl font-black text-emerald-400">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 col-span-2"><p class="text-xs text-gray-400">درخواست در انتظار</p><p id="statReqs" class="mt-1 text-2xl font-black text-rose-400">0</p></div>
      </div>
      <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3"><h3 class="font-bold text-sm">پربازدیدترین عناوین</h3><div id="topTitlesChart" class="space-y-2.5"></div></div>
    </section>
    <section id="tab-titles" class="tab-pane space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold">مدیریت فیلم‌ها و سریال‌ها</h2><button type="button" onclick="openTitleModal()" class="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold">+ افزودن جدید</button></div>
      <div id="titlesList" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>
    <section id="tab-theme" class="tab-pane hidden grid gap-5 lg:grid-cols-2">
      <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3">
        <h3 class="font-bold">تنظیمات ظاهر، عضویت و دونیت</h3>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <div><label class="text-[11px] text-gray-400">نام پلتفرم</label><input id="setAppName" class="mt-1 w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /></div>
          <div><label class="text-[11px] text-gray-400">زبان</label><select id="setLang" class="mt-1 w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs"><option value="fa">فارسی</option><option value="en">انگلیسی</option></select></div>
          <div><label class="text-[11px] text-gray-400">شعار فارسی</label><input id="setTagFa" class="mt-1 w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /></div>
          <div><label class="text-[11px] text-gray-400">شعار انگلیسی</label><input id="setTagEn" class="mt-1 w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /></div>
        </div>
        <input id="setSplashSub" placeholder="متن صفحه ورود اولیه" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" />
        <div class="flex gap-2"><input id="setLogo" placeholder="لینک لوگو" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /><label class="cursor-pointer rounded-xl bg-white/10 px-3 py-2 text-xs shrink-0">آپلود<input type="file" accept="image/*" hidden onchange="uploadFile(this,'setLogo','logos')" /></label></div>
        <div class="grid grid-cols-2 gap-3"><div><label class="text-[11px] text-gray-400 block">رنگ اصلی</label><input id="setPrimary" type="color" class="mt-1 h-9 w-full bg-transparent" /></div><div><label class="text-[11px] text-gray-400 block">پس‌زمینه</label><input id="setBg" type="color" class="mt-1 h-9 w-full bg-transparent" /></div></div>
        <div class="flex flex-wrap gap-3 text-xs"><label class="flex items-center gap-1"><input id="setGlass" type="checkbox" /> حالت گلس</label><label class="flex items-center gap-1"><input id="setAds" type="checkbox" /> تبلیغات</label><label class="flex items-center gap-1 text-amber-400"><input id="setMaint" type="checkbox" /> حالت تعمیر</label></div>
        <div class="border-t border-white/10 pt-2.5 space-y-2"><h4 class="font-bold text-xs text-sky-400">قفل ثبت‌نام و تلگرام</h4><div class="flex gap-3 text-xs"><label class="flex items-center gap-1"><input id="setReqAuth" type="checkbox" /> ثبت‌نام اجباری</label><label class="flex items-center gap-1"><input id="setReqTg" type="checkbox" /> تلگرام اجباری</label></div><input id="setTgTitle" placeholder="عنوان پنجره تلگرام" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="setTgUrl" placeholder="لینک کانال تلگرام" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /></div>
        <div class="border-t border-white/10 pt-2.5 space-y-2"><h4 class="font-bold text-xs text-rose-400">بخش دونیت</h4><label class="flex items-center gap-1 text-xs"><input id="setDonateOn" type="checkbox" /> نمایش دونیت</label><input id="setDonateTitle" placeholder="عنوان دونیت" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><textarea id="setDonateText" rows="2" placeholder="متن دونیت" class="w-full rounded-xl bg-black/50 border border-white/10 p-2 text-xs"></textarea><div class="grid grid-cols-2 gap-2"><input id="setDonateBtn" placeholder="متن دکمه" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="setDonateUrl" placeholder="لینک دونیت" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /></div></div>
        <button type="button" onclick="saveTheme()" class="w-full rounded-xl bg-red-600 py-2.5 text-sm font-bold">ذخیره تنظیمات</button>
      </div>
      <div class="rounded-2xl border border-white/10 bg-[#14141C] p-5 space-y-3"><h3 class="font-bold">ترتیب و جابجایی صفحه اصلی</h3><div id="sectionsList" class="space-y-2"></div><div class="grid gap-2 pt-3 border-t border-white/10 sm:grid-cols-2"><input id="secTitleFa" placeholder="عنوان فارسی" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" /><input id="secTitleEn" placeholder="عنوان انگلیسی" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs" dir="ltr" /><select id="secType" class="rounded-xl bg-black/50 border border-white/10 p-2 text-xs"><option value="hero_slider">اسلایدر</option><option value="updated">بروزرسانی‌های جدید</option><option value="latest">تازه‌ترین</option><option value="trending">پربازدید</option><option value="ad_banner">بنر</option></select><button type="button" onclick="addSection()" class="rounded-xl bg-emerald-600 py-2 text-xs font-bold">+ افزودن بخش</button></div></div>
    </section>`;
