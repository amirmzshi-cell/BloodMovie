window._ui = `
<div id="loginBox" class="min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-sm rounded-3xl border border-white/10 bg-[#14141C] p-6 space-y-4 shadow-2xl">
    <div class="text-center"><h1 class="text-2xl font-black text-red-600">BLOODMOVIE</h1><p class="text-xs text-gray-400 mt-1">پنل مدیریت پیشرفته v4.0</p></div>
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
      <button type="button" onclick="switchTab('comments')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="comments">نظرات</button>
      <button type="button" onclick="switchTab('engage')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="engage">دوئل، پاپ‌آپ و کمپین</button>
      <button type="button" onclick="switchTab('theme')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="theme">ظاهر، صفحات و سرور</button>
      <button type="button" onclick="switchTab('more')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="more">کاربران و دسته‌ها</button>
      <button type="button" onclick="switchTab('stats')" class="tab-btn admin-only rounded-xl bg-white/5 px-3 py-2 text-xs font-bold" data-tab="stats">آمار پیشرفته</button>
      <button type="button" onclick="logout()" class="rounded-xl bg-white/5 px-3 py-2 text-xs text-red-400">خروج</button>
    </nav>
  </header>
  <main class="mx-auto w-full max-w-6xl p-4 flex-1">
    <section id="tab-movies" class="tab-pane space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="text-lg font-bold">مدیریت فیلم‌های سینمایی</h2><div class="flex gap-2"><button type="button" onclick="toggleViewMode()" id="viewModeBtn" class="rounded-xl bg-white/10 px-3 py-2 text-xs font-bold">نمای جدولی</button><button type="button" onclick="openTitleModal(null,'movie')" class="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold">+ آپلود فیلم</button></div></div>
      <div id="moviesList"></div>
    </section>
    <section id="tab-series" class="tab-pane hidden space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="text-lg font-bold">مدیریت سریال‌ها</h2><button type="button" onclick="openTitleModal(null,'series')" class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold">+ افزودن سریال و لینک‌ها</button></div>
      <div id="seriesList"></div>
    </section>
    <section id="tab-comments" class="tab-pane hidden space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 bg-[#14141C] p-4 rounded-2xl border border-white/10">
        <h2 class="text-base font-bold">مدیریت مستقل نظرات</h2>
        <div class="flex flex-wrap gap-2 items-center">
          <select id="cmtFilterTitle" onchange="renderCommentsAdmin()" class="rounded-xl bg-black/60 border border-white/10 p-2 text-xs"></select>
          <label class="flex items-center gap-1.5 text-xs text-amber-300"><input id="setCmtAppr" type="checkbox" onchange="toggleCmtApproval()" /> تایید دستی نظرات</label>
        </div>
      </div>
      <div id="commentsAdminList" class="grid gap-3 sm:grid-cols-2"></div>
    </section>
    <section id="tab-stats" class="tab-pane hidden space-y-4">
      <div id="growthCard" class="rounded-2xl bg-gradient-to-l from-red-600/20 to-indigo-600/20 border border-white/10 p-4 text-xs font-bold"></div>
      <div class="grid gap-3 grid-cols-2 sm:grid-cols-4">
        <div class="rounded-2xl border border-emerald-500/30 bg-[#14141C] p-4"><p class="text-xs text-emerald-400">آنلاین الان</p><p id="statOnline" class="mt-1 text-2xl font-black">0</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">فیلم / سریال / قسمت</p><p class="mt-1 text-lg font-black"><span id="statMovies">0</span> / <span id="statSeries">0</span> / <span id="statEps">0</span></p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">تبدیل مهمان به عضو</p><p id="statConv" class="mt-1 text-2xl font-black text-sky-400">0%</p></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4"><p class="text-xs text-gray-400">سرگرمی (شانس / دوئل)</p><p id="statTools" class="mt-1 text-lg font-black text-amber-400">0 / 0</p></div>
      </div>
      <div class="grid gap-4 lg:grid-cols-3">
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-xs">محبوبیت دوبله در برابر زیرنویس</h3><div id="audioShareChart" class="space-y-2"></div></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-xs">ساعات اوج تماشا</h3><div id="peakHoursChart" class="space-y-1.5"></div></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-xs text-amber-300">سرچ‌های ناموجود</h3><div id="missingSearchesList" class="space-y-1.5"></div></div>
      </div>
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-xs">کارنامه کارمندان و آپلودرها</h3><div id="staffStatsList" class="space-y-1.5"></div></div>
        <div class="rounded-2xl border border-white/10 bg-[#14141C] p-4 space-y-2"><h3 class="font-bold text-xs">پربازدیدترین‌ها</h3><div id="topTitlesChart" class="space-y-2"></div></div>
      </div>
    </section>`;
