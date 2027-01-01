window._appUi = `
<div id="glassOrbs" class="fixed inset-0 pointer-events-none overflow-hidden z-0">
  <div class="orb1 absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-35" style="background:var(--p)"></div>
  <div class="orb2 absolute top-1/3 -left-28 w-80 h-80 rounded-full blur-3xl opacity-20" style="background:#b91c1c"></div>
</div>
<div id="netBanner" class="hidden fixed top-20 inset-x-3 z-50 rounded-2xl bg-rose-600/95 px-4 py-2.5 flex justify-between items-center text-xs font-bold shadow-2xl"><span>اتصال اینترنت قطع است</span><button onclick="boot()" class="bg-white/20 px-3 py-1 rounded-lg">تلاش مجدد</button></div>
<div id="maintBox" class="hidden min-h-screen flex flex-col items-center justify-center p-6 text-center relative z-10"><h1 class="text-3xl font-black text-red-600 mb-2">BLOOD MOVIE</h1><p id="maintMsg" class="text-sm text-gray-300"></p></div>
<div id="mainApp" class="relative z-10">
  <header id="topHeader" style="padding-top:var(--safe-top,14px)" class="sticky top-0 z-20 pb-3 px-4 flex items-center justify-between bg-[#07070B]/85 backdrop-blur-2xl border-b border-white/10">
    <div class="flex items-center gap-2.5">
      <div class="w-10 h-10 rounded-xl bg-red-600/15 ring-1 ring-red-500/40 shadow overflow-hidden flex items-center justify-center"><img id="brandLogo" class="w-full h-full object-cover hidden" onload="this.classList.remove('hidden');this.nextElementSibling.classList.add('hidden')" /><svg class="w-6 h-6" viewBox="0 0 64 64"><path fill="#E50914" d="M32 6C20 22 14 32 14 42a18 18 0 0 0 36 0c0-10-6-20-18-36z"/><path fill="#fff" d="M27 33v16l13-8z"/></svg></div>
      <div><div class="flex items-center gap-1.5"><span id="brandName" class="text-lg font-black tracking-wide leading-none" style="color:var(--p)">BLOOD MOVIE</span><span id="netDot" class="w-2 h-2 rounded-full bg-emerald-500"></span></div><div id="brandTag" class="text-[10px] text-gray-400 mt-0.5"></div></div>
    </div>
    <div class="flex items-center gap-2">
      <button onclick="openQuickSearch()" class="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></button>
      <button onclick="openNotifsModal()" class="relative w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span id="hdrBellDot" class="hidden absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-[#07070B]"></span></button>
      <img id="hdrAvatar" onclick="switchTab('profile')" src="https://ui-avatars.com/api/?background=E50914&color=fff&name=B" class="w-9 h-9 rounded-xl object-cover ring-1 ring-white/25 cursor-pointer" />
    </div>
  </header>
  <main class="p-4 max-w-2xl mx-auto">
    <div id="pane-home" class="p-pane space-y-6"></div>
    <div id="pane-search" class="p-pane hidden space-y-3">
      <div id="ad-search-top"></div>
      <div class="flex gap-2 items-center rounded-2xl bg-gradient-to-l from-red-600/20 via-white/10 to-white/5 ring-1 ring-red-500/40 p-1.5 shadow-lg">
        <input id="searchInput" oninput="debSearch()" placeholder="جست‌وجوی پیشرفته (نام، بازیگر، کارگردان، tt...)" class="flex-1 bg-transparent px-3 py-2 text-xs outline-none" />
        <button onclick="startVoiceSearch()" class="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-red-400"><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg></button>
        <button onclick="$('advBox').classList.toggle('hidden')" class="px-3 py-2 rounded-xl bg-red-600 text-xs font-bold">فیلتر</button>
      </div>
      <div id="advBox" class="hidden bm-drop-down rounded-2xl bg-[#12121A] ring-1 ring-white/15 p-3 space-y-2.5 text-xs">
        <div class="grid grid-cols-2 gap-2">
          <select id="fCountry" onchange="renderSearch(true)" class="bg-black/60 p-2 rounded-xl"></select>
          <select id="fSort" onchange="renderSearch(true)" class="bg-black/60 p-2 rounded-xl"><option value="new">جدیدترین</option><option value="rating">بالاترین امتیاز</option><option value="views">پربازدیدترین</option><option value="pop">محبوب‌ترین</option></select>
          <input id="fYrFrom" type="number" oninput="renderSearch(true)" placeholder="از سال (2000)" class="bg-black/60 p-2 rounded-xl" />
          <input id="fYrTo" type="number" oninput="renderSearch(true)" placeholder="تا سال (2026)" class="bg-black/60 p-2 rounded-xl" />
          <button type="button" onclick="openAnchoredMenu('rateSheet',this)" id="fMinRateBtn" class="bg-black/60 p-2 rounded-xl text-right flex justify-between items-center"><span>همه امتیازها</span><span>▼</span></button>
          <select id="fQual" onchange="renderSearch(true)" class="bg-black/60 p-2 rounded-xl"><option value="">همه کیفیت‌ها</option><option>480p</option><option>720p</option><option>1080p</option><option>4K</option></select>
        </div>
        <div class="flex flex-wrap gap-3 text-[11px]"><label><input id="fDub" type="checkbox" onchange="renderSearch(true)" /> دوبله فارسی</label><label><input id="fSub" type="checkbox" onchange="renderSearch(true)" /> زیرنویس فارسی</label><label><input id="fComp" type="checkbox" onchange="renderSearch(true)" /> سریال کامل‌شده</label></div>
        <div class="flex gap-2"><button onclick="saveFavSearch()" class="flex-1 bg-white/10 py-1.5 rounded-xl font-bold">ذخیره</button><button onclick="shareSearch()" class="flex-1 bg-sky-600/30 text-sky-300 py-1.5 rounded-xl font-bold">اشتراک</button><button onclick="resetFilters()" class="flex-1 bg-red-600/30 text-red-300 py-1.5 rounded-xl font-bold">پاک کردن</button></div>
      </div>
      <div class="flex gap-1.5 overflow-x-auto no-scrollbar"><button onclick="S.sType='all';renderSearch(true)" class="px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-bold shrink-0">همه</button><button onclick="S.sType='movie';renderSearch(true)" class="px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-bold shrink-0">فیلم</button><button onclick="S.sType='series';renderSearch(true)" class="px-3.5 py-1.5 rounded-xl bg-white/10 text-xs font-bold shrink-0">سریال</button></div>
      <div id="genreChips" class="flex gap-1.5 overflow-x-auto no-scrollbar"></div>
      <div id="savedSearchBox" class="flex gap-1.5 overflow-x-auto no-scrollbar"></div>
      <div id="searchCount" class="text-[11px] text-gray-400"></div>
      <div id="searchResults" class="grid grid-cols-3 gap-3"></div>
      <button id="searchMoreBtn" onclick="S.sPage++;renderSearch(false)" class="hidden w-full py-2.5 rounded-xl bg-white/10 text-xs font-bold">نمایش بیشتر</button>
    </div>
    <div id="pane-list" class="p-pane hidden space-y-5"><h2 class="font-extrabold text-base">لیست من</h2><div id="favListBox" class="space-y-2.5"></div><h2 class="font-extrabold text-base">تاریخچه تماشا</h2><div id="histListBox" class="space-y-2.5"></div></div>
    <div id="pane-profile" class="p-pane hidden space-y-4"><div id="ad-profile-top"></div><div id="profileBox"></div><div id="badgesBox"></div><div id="dataUsageBox"></div><div id="leaderboardBox"></div><div id="profileDonateBox"></div><div id="sponsorsBox"></div><button onclick="openReqModal('request')" class="w-full glass-card py-3 rounded-2xl text-xs font-bold text-amber-300">درخواست فیلم یا گزارش خرابی لینک</button><div class="grid grid-cols-3 gap-2"><button onclick="openInfoPage('about')" class="glass-card py-2.5 rounded-xl text-xs font-bold">درباره ما</button><button onclick="openInfoPage('rules')" class="glass-card py-2.5 rounded-xl text-xs font-bold">قوانین</button><button onclick="openInfoPage('guide')" class="glass-card py-2.5 rounded-xl text-xs font-bold">راهنما</button></div></div>
  </main>
  <nav class="fixed bottom-3 inset-x-3 z-30 h-[74px] max-w-xl mx-auto rounded-[28px] bg-[#0B0B11]/92 backdrop-blur-2xl ring-1 ring-white/20 flex justify-around items-center px-2 shadow-2xl">
    <button onclick="switchTab('home')" data-tab="home" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[10px] font-extrabold transition"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12.71 2.29a1 1 0 0 0-1.42 0l-9 9A1 1 0 0 0 3 13h1v7a2 2 0 0 0 2 2h4v-6h4v6h4a2 2 0 0 0 2-2v-7h1a1 1 0 0 0 .71-1.71l-9-9Z"/></svg>خانه</button>
    <button onclick="switchTab('search')" data-tab="search" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[10px] font-extrabold transition"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="10.5" cy="10.5" r="7"/><path stroke-linecap="round" d="m20 20-4.35-4.35"/></svg>جست‌وجو</button>
    <button onclick="switchTab('list')" data-tab="list" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[10px] font-extrabold transition"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M6 2a2 2 0 0 0-2 2v17.2a.8.8 0 0 0 1.25.66L12 17.5l6.75 4.36A.8.8 0 0 0 20 21.2V4a2 2 0 0 0-2-2H6Z"/></svg>لیست من</button>
    <button onclick="switchTab('profile')" data-tab="profile" class="nav-btn flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 text-[10px] font-extrabold transition"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H5Zm3.5 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm7 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm-8.2 4.3a1 1 0 0 1 1.4.2 4.5 4.5 0 0 0 6.6 0 1 1 0 1 1 1.6 1.2 6.5 6.5 0 0 1-9.8 0 1 1 0 0 1 .2-1.4Z"/></svg>پروفایل</button>
  </nav>
</div>`;
