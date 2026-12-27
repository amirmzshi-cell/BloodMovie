window._appUi = `
<div id="glassOrbs" class="fixed inset-0 pointer-events-none overflow-hidden z-0">
  <div class="orb1 absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-35" style="background:var(--p)"></div>
  <div class="orb2 absolute top-1/3 -left-28 w-80 h-80 rounded-full blur-3xl opacity-25" style="background:#b91c1c"></div>
  <div class="orb1 absolute -bottom-24 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-20" style="background:var(--p)"></div>
</div>
<div id="netBanner" class="hidden fixed top-20 inset-x-3 z-50 rounded-2xl bg-rose-600/95 backdrop-blur-xl px-4 py-2.5 flex justify-between items-center text-xs font-bold shadow-2xl">
  <span>اتصال اینترنت قطع است</span><button onclick="boot()" class="bg-white/20 px-3 py-1 rounded-lg">تلاش مجدد</button>
</div>
<div id="maintBox" class="hidden min-h-screen flex flex-col items-center justify-center p-6 text-center relative z-10"><h1 class="text-3xl font-black text-red-600 mb-2">BLOODMOVIE</h1><p id="maintMsg" class="text-sm text-gray-300"></p></div>
<div id="mainApp" class="relative z-10">
  <header id="topHeader" style="padding-top:var(--safe-top,14px)" class="sticky top-0 z-20 pb-3.5 px-4 flex items-center justify-between bg-[#07070B]/80 backdrop-blur-2xl border-b border-white/10 shadow-lg">
    <div class="flex items-center gap-3"><img id="brandLogo" class="hidden w-11 h-11 rounded-2xl object-cover ring-1 ring-white/20 shadow" /><div><div class="flex items-center gap-2"><span id="brandName" class="text-[22px] font-black tracking-wide leading-none" style="color:var(--p)">BLOODMOVIE</span><span id="netDot" class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span></div><div id="brandTag" class="text-[11px] text-gray-400 mt-1"></div></div></div>
    <div class="flex gap-2">
      <button onclick="openLucky()" title="شانس امشب" class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md ring-1 ring-white/15 flex items-center justify-center text-amber-400"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/></svg></button>
      <button onclick="boot()" class="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md ring-1 ring-white/15 flex items-center justify-center"><svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
    </div>
  </header>
  <main class="p-4 max-w-2xl mx-auto">
    <div id="pane-home" class="p-pane space-y-6"></div>
    <div id="pane-search" class="p-pane hidden space-y-3">
      <div class="flex gap-2"><input id="searchInput" oninput="debSearch()" placeholder="نام فیلم، سریال، بازیگر یا کارگردان..." class="flex-1 rounded-2xl bg-white/[0.07] backdrop-blur-xl ring-1 ring-white/15 p-3.5 text-sm outline-none" /><button onclick="$('advBox').classList.toggle('hidden')" class="px-4 rounded-2xl bg-white/10 ring-1 ring-white/15 text-xs font-bold">فیلتر</button></div>
      <div id="advBox" class="hidden rounded-2xl bg-white/[0.06] backdrop-blur-xl ring-1 ring-white/15 p-3 grid grid-cols-2 gap-2">
        <select id="fCountry" onchange="renderSearch()" class="rounded-xl bg-black/60 ring-1 ring-white/10 p-2 text-xs"></select><select id="fCat" onchange="renderSearch()" class="rounded-xl bg-black/60 ring-1 ring-white/10 p-2 text-xs"></select>
        <input id="fYear" type="number" oninput="renderSearch()" placeholder="سال ساخت" class="rounded-xl bg-black/60 ring-1 ring-white/10 p-2 text-xs" /><select id="fMinImdb" onchange="renderSearch()" class="rounded-xl bg-black/60 ring-1 ring-white/10 p-2 text-xs"><option value="">همه امتیازها</option><option value="6">IMDb +6</option><option value="7">IMDb +7</option><option value="8">IMDb +8</option></select>
        <select id="fSort" onchange="renderSearch()" class="rounded-xl bg-black/60 ring-1 ring-white/10 p-2 text-xs"><option value="new">جدیدترین</option><option value="imdb">بیشترین امتیاز</option><option value="views">پربازدیدترین</option><option value="year">سال ساخت</option></select><button onclick="resetFilters()" class="rounded-xl bg-red-600/30 text-red-300 text-xs font-bold">پاک کردن</button>
      </div>
      <div class="flex gap-2"><button onclick="S.sType='all';renderSearch()" class="px-4 py-1.5 rounded-xl bg-white/10 text-xs font-bold">همه</button><button onclick="S.sType='movie';renderSearch()" class="px-4 py-1.5 rounded-xl bg-white/10 text-xs font-bold">فیلم</button><button onclick="S.sType='series';renderSearch()" class="px-4 py-1.5 rounded-xl bg-white/10 text-xs font-bold">سریال</button></div>
      <div id="genreChips" class="flex gap-2 overflow-x-auto no-scrollbar pb-1"></div>
      <div id="searchResults" class="grid grid-cols-3 gap-3 pt-1"></div>
    </div>
    <div id="pane-list" class="p-pane hidden space-y-6">
      <div id="smartListBox" class="space-y-3"></div>
      <div class="space-y-2.5"><h2 class="font-extrabold text-base">علاقه‌مندی‌های من</h2><div id="favListBox" class="space-y-2.5"></div></div>
      <div class="space-y-2.5"><h2 class="font-extrabold text-base">تاریخچه تماشا</h2><div id="histListBox" class="space-y-2.5"></div></div>
    </div>
    <div id="pane-req" class="p-pane hidden space-y-4"><h2 class="font-extrabold text-base">درخواست فیلم و گزارش خرابی</h2><div class="rounded-3xl bg-white/[0.06] backdrop-blur-xl ring-1 ring-white/15 p-4 space-y-3"><select id="reqType" class="w-full rounded-xl bg-black/50 p-2.5 text-xs"><option value="request">درخواست فیلم یا سریال</option><option value="broken_link">گزارش خرابی لینک</option></select><input id="reqTitle" placeholder="نام فیلم یا سریال" class="w-full rounded-xl bg-black/50 p-2.5 text-xs" /><textarea id="reqMsg" rows="3" placeholder="توضیحات شما..." class="w-full rounded-xl bg-black/50 p-2.5 text-xs"></textarea><button onclick="submitReq()" style="background:var(--p)" class="w-full py-2.5 rounded-xl text-xs font-bold">ارسال به مدیر</button></div><div id="myReqsList" class="space-y-2"></div></div>
    <div id="pane-profile" class="p-pane hidden space-y-4"><div id="profileBox"></div><div id="badgesBox"></div><div id="profileDonateBox"></div><button onclick="toggleLang()" class="w-full bg-white/[0.06] backdrop-blur-xl ring-1 ring-white/15 p-4 rounded-2xl flex justify-between text-sm font-bold"><span>زبان / Language</span><span style="color:var(--p)">FA / EN</span></button><h3 class="font-extrabold text-sm">اعلان‌ها</h3><div id="notifsBox" class="space-y-2"></div></div>
  </main>
  <nav class="fixed bottom-3 inset-x-3 z-30 h-[76px] max-w-xl mx-auto rounded-[28px] bg-[#101018]/85 backdrop-blur-2xl ring-1 ring-white/20 flex justify-around items-center px-2 shadow-[0_12px_40px_rgba(0,0,0,0.85)]">
    <button onclick="switchTab('home')" data-tab="home" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[11px] font-extrabold transition-all"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>خانه</button>
    <button onclick="switchTab('search')" data-tab="search" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[11px] font-extrabold transition-all"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>جست‌وجو</button>
    <button onclick="switchTab('list')" data-tab="list" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[11px] font-extrabold transition-all"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>لیست من</button>
    <button onclick="switchTab('req')" data-tab="req" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[11px] font-extrabold transition-all"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>درخواست</button>
    <button onclick="switchTab('profile')" data-tab="profile" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[11px] font-extrabold transition-all"><svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>پروفایل</button>
  </nav>
</div>`;
