window._ui = `
<div id="loginBox" class="min-h-screen flex items-center justify-center p-4">
  <div class="w-full max-w-sm rounded-3xl border border-white/10 bg-[#14141C] p-6 space-y-4 shadow-2xl">
    <div class="text-center"><h1 class="text-2xl font-black text-red-600">BLOOD MOVIE</h1><p class="text-xs text-gray-400 mt-1">پنل مدیریت پیشرفته v6.0</p></div>
    <input id="loginEmail" type="email" placeholder="ایمیل مدیر یا کارمند" class="w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm" dir="ltr" />
    <input id="loginPass" type="password" placeholder="رمز عبور" class="w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm" dir="ltr" />
    <button type="button" onclick="handleLogin()" class="w-full rounded-xl bg-red-600 py-3 font-bold">ورود به پنل</button>
    <p id="loginMsg" class="text-xs text-center text-amber-400 min-h-[20px]">آماده ورود...</p>
  </div>
</div>
<div id="appBox" class="hidden min-h-screen flex flex-col">
  <header class="sticky top-0 z-30 border-b border-white/10 bg-[#121218]/95 px-4 h-16 flex items-center justify-between">
    <div class="flex items-center gap-3">
      <button type="button" onclick="toggleDrawer(true)" class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-lg">☰</button>
      <div><span class="text-lg font-black text-red-600">BLOOD MOVIE</span> <span id="roleBadge" class="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-amber-300">ADMIN</span></div>
    </div>
    <button type="button" onclick="logout()" class="rounded-xl bg-red-600/20 text-red-300 px-3 py-1.5 text-xs font-bold">خروج</button>
  </header>
  <div id="sideBackdrop" onclick="toggleDrawer(false)" class="hidden fixed inset-0 z-40 bg-black/75"></div>
  <aside id="sideDrawer" class="fixed inset-y-0 right-0 z-50 w-64 bg-[#121218] border-l border-white/10 p-4 flex flex-col gap-1.5 translate-x-full transition-transform duration-200 overflow-y-auto">
    <div class="flex justify-between items-center pb-3 mb-2 border-b border-white/10"><b class="text-red-500">منوی مدیریت</b><button type="button" onclick="toggleDrawer(false)" class="text-lg">✕</button></div>
    <button type="button" onclick="switchTab('movies')" class="tab-btn text-right rounded-xl bg-red-600 px-3.5 py-2.5 text-xs font-bold" data-tab="movies">مدیریت فیلم‌ها</button>
    <button type="button" onclick="switchTab('series')" class="tab-btn text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="series">مدیریت سریال‌ها</button>
    <button type="button" onclick="switchTab('builder')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="builder">Visual Page Builder</button>
    <button type="button" onclick="switchTab('ads')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="ads">ADVERTISEMENT CENTER</button>
    <button type="button" onclick="switchTab('popups')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="popups">اعلان پاپ‌آپ چندرنگ</button>
    <button type="button" onclick="switchTab('homecfg')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="homecfg">جست‌وجو و کلمات کلیدی</button>
    <button type="button" onclick="switchTab('comments')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="comments">مدیریت نظرات</button>
    <button type="button" onclick="switchTab('engage')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="engage">دوئل، کمپین و درخواست</button>
    <button type="button" onclick="switchTab('theme')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="theme">تنظیمات و پروکسی</button>
    <button type="button" onclick="switchTab('more')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="more">کاربران، نشان‌ها و دسته‌ها</button>
    <button type="button" onclick="switchTab('stats')" class="tab-btn admin-only text-right rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-bold" data-tab="stats">آمار پیشرفته</button>
  </aside>
  <main class="mx-auto w-full max-w-6xl p-4 flex-1">
    <section id="tab-movies" class="tab-pane space-y-4">
      <div class="flex flex-wrap justify-between gap-2"><h2 class="text-lg font-bold">مدیریت فیلم‌ها</h2><div class="flex gap-2"><button type="button" onclick="toggleViewMode()" class="vmode-btn rounded-xl bg-white/10 px-3 py-2 text-xs font-bold">نمای جدولی</button><button type="button" onclick="openTitleModal(null,'movie')" class="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold">+ آپلود فیلم</button></div></div>
      <div class="flex gap-2"><input id="mSearchInp" oninput="debTitleFilter()" placeholder="جست‌وجو در فیلم‌ها (بدون بسته‌شدن کیبورد)..." class="flex-1 rounded-xl bg-[#14141C] border border-white/15 p-2.5 text-xs" /><select onchange="state.tSort=this.value;renderTitleLists()" class="rounded-xl bg-[#14141C] border border-white/15 p-2 text-xs"><option value="new">جدیدترین</option><option value="imdb">IMDb</option><option value="year">سال</option><option value="views">بازدید</option></select></div>
      <div id="moviesList"></div>
    </section>
    <section id="tab-series" class="tab-pane hidden space-y-4">
      <div class="flex flex-wrap justify-between gap-2"><h2 class="text-lg font-bold">مدیریت سریال‌ها</h2><div class="flex gap-2"><button type="button" onclick="toggleViewMode()" class="vmode-btn rounded-xl bg-white/10 px-3 py-2 text-xs font-bold">نمای جدولی</button><button type="button" onclick="openTitleModal(null,'series')" class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold">+ افزودن سریال</button></div></div>
      <div class="flex gap-2"><input id="sSearchInp" oninput="debTitleFilter()" placeholder="جست‌وجو در سریال‌ها..." class="flex-1 rounded-xl bg-[#14141C] border border-white/15 p-2.5 text-xs" /><select onchange="state.tSort=this.value;renderTitleLists()" class="rounded-xl bg-[#14141C] border border-white/15 p-2 text-xs"><option value="new">جدیدترین</option><option value="imdb">IMDb</option><option value="year">سال</option><option value="views">بازدید</option></select></div>
      <div id="seriesList"></div>
    </section>
    <section id="tab-comments" class="tab-pane hidden space-y-4"><div class="flex flex-wrap justify-between gap-2 bg-[#14141C] p-4 rounded-2xl border border-white/10"><h2 class="text-base font-bold">مدیریت نظرات و ضداسپم</h2><div class="flex gap-2 items-center"><select id="cmtFilterTitle" onchange="renderCommentsAdmin()" class="rounded-xl bg-black/60 p-2 text-xs"></select><label class="text-xs text-amber-300"><input id="setCmtAppr" type="checkbox" onchange="toggleCmtApproval()" /> تایید دستی</label></div></div><div id="commentsAdminList" class="grid gap-3 sm:grid-cols-2"></div></section>
    <section id="tab-stats" class="tab-pane hidden space-y-4"><div id="growthCard" class="rounded-2xl bg-gradient-to-l from-red-600/20 to-indigo-600/20 border border-white/10 p-4 text-xs font-bold"></div><div class="grid gap-3 grid-cols-2 sm:grid-cols-4"><div class="rounded-2xl bg-[#14141C] border border-emerald-500/30 p-4"><p class="text-xs text-emerald-400">آنلاین</p><p id="statOnline" class="text-2xl font-black">0</p></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4"><p class="text-xs text-gray-400">فیلم / سریال / قسمت</p><p class="text-lg font-black"><span id="statMovies">0</span>/<span id="statSeries">0</span>/<span id="statEps">0</span></p></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4"><p class="text-xs text-gray-400">تبدیل به عضو</p><p id="statConv" class="text-2xl font-black text-sky-400">0%</p></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4"><p class="text-xs text-gray-400">آرای دوئل</p><p id="statTools" class="text-lg font-black text-amber-400">0</p></div></div><div class="grid gap-4 lg:grid-cols-3"><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-2"><h3 class="font-bold text-xs">محبوبیت دوبله/زیرنویس</h3><div id="audioShareChart" class="space-y-2"></div></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-2"><h3 class="font-bold text-xs">ساعات اوج</h3><div id="peakHoursChart" class="space-y-1.5"></div></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-2"><h3 class="font-bold text-xs text-amber-300">سرچ‌های ناموجود</h3><div id="missingSearchesList" class="space-y-1.5"></div></div></div><div class="grid gap-4 lg:grid-cols-2"><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-2"><h3 class="font-bold text-xs">کارنامه کارمندان</h3><div id="staffStatsList" class="space-y-1.5"></div></div><div class="rounded-2xl bg-[#14141C] border border-white/10 p-4 space-y-2"><h3 class="font-bold text-xs">پربازدیدترین‌ها</h3><div id="topTitlesChart" class="space-y-2"></div></div></div></section>`;
