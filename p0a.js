window._ui = `
<div id="loginBox" class="min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-sm rounded-3xl border border-white/10 bg-[#14141C] p-6 space-y-4 shadow-2xl">
    <div class="text-center"><h1 class="text-2xl font-black text-red-600">BLOODMOVIE</h1><p class="text-xs text-gray-400 mt-1">پنل مدیریت پیشرفته نسخه ۳.۰</p></div>
    <input id="loginEmail" type="email" placeholder="ایمیل مدیر یا کارمند" class="w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm" dir="ltr" />
    <input id="loginPass" type="password" placeholder="رمز عبور" class="w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm" dir="ltr" />
    <button type="button" onclick="handleLogin()" class="w-full rounded-xl bg-red-600 py-3 font-bold">ورود به پنل</button>
    <p id="loginMsg" class="text-xs text-center text-amber-400 min-h-[20px]">آماده ورود...</p>
  </div>
</div>
<div id="appBox" class="hidden min-h-screen flex flex-col">
  <header class="border-b border-white/10 bg-[#14141C] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2"><span class="text-xl font-black text-red-600">BLOODMOVIE</span><span id="roleBadge" class="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-amber-300">ADMIN</span></div>
    <nav class="flex flex-wrap gap-1.5">
      <button type="button" onclick="switchTab('movies')" class="tab-btn rounded-xl bg-red-600 px-3 py-2 text-xs font-bold" data-tab="movies">فیلم‌ها</button>
      <button type="button" onclick="switchTab('series')" class="tab-btn rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="series">سریال‌ها</button>
      <button type="button" onclick="switchTab('links')" class="tab-btn rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="links">سلامت لینک‌ها</button>
      <button type="button" onclick="switchTab('requests')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="requests">دوئل و درخواست‌ها</button>
      <button type="button" onclick="switchTab('theme')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="theme">ظاهر و تنظیمات</button>
      <button type="button" onclick="switchTab('more')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="more">دسته‌ها و کاربران</button>
      <button type="button" onclick="switchTab('stats')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="stats">آمار زنده</button>
      <button type="button" onclick="logout()" class="rounded-xl bg-white/5 px-3 py-2 text-xs text-red-400">خروج</button>
    </nav>
  </header>
  <main class="mx-auto w-full max-w-5xl p-4 flex-1">
    <section id="tab-movies" class="tab-pane space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold">مدیریت فیلم‌های سینمایی</h2><button type="button" onclick="openTitleModal(null,'movie')" class="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold">+ آپلود فیلم جدید</button></div>
      <div id="moviesList" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>
    <section id="tab-series" class="tab-pane hidden space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold">مدیریت سریال‌ها و قسمت‌ها</h2><button type="button" onclick="openTitleModal(null,'series')" class="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold">+ افزودن سریال جدید</button></div>
      <div id="seriesList" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"></div>
    </section>
    <section id="tab-links" class="tab-pane hidden space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3"><h2 class="text-lg font-bold">بررسی خودکار لینک‌های خراب</h2><button type="button" onclick="runLinkCheck()" class="rounded-xl bg-amber-500 text-black px-4 py-2.5 text-xs font-bold">شروع بررسی همه لینک‌ها</button></div>
      <div id="linkCheckStatus" class="text-xs text-gray-400">دکمه بالا را بزنید تا لینک‌های فیلم و سریال آزمایش شوند.</div>
      <div id="linkCheckResults" class="space-y-2"></div>
    </section>
    <section id="tab-stats" class="tab-pane hidden space-y-5">
      <div class="grid gap-3 grid-cols-2 sm:grid-cols-3">
        <div class="rounded-2xl border border-emerald-500/30 bg-[#14141C] p-4"><p class="text-xs text-emerald-400">کاربران آنلاین الان</p><p id="statOnline" class="mt-1 text-2xl font-black">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">فیلم / سریال / قسمت</p><p class="mt-1 text-xl font-black"><span id="statMovies">0</span> / <span id="statSeries">0</span> / <span id="statEps">0</span></p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">بازدید کل / کاربران</p><p class="mt-1 text-xl font-black text-red-500"><span id="statViews">0</span> / <span id="statUsers">0</span></p></div>
      </div>
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-sm">ساعات اوج تماشا</h3><div id="peakHoursChart" class="space-y-1.5"></div></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-sm text-amber-300">کلماتی که سرچ شده ولی در سایت نیست</h3><div id="missingSearchesList" class="space-y-1.5"></div></div>
      </div>
      <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-sm">پربازدیدترین‌ها</h3><div id="topTitlesChart" class="space-y-2"></div></div>
    </section>`;
