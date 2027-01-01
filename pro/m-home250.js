(() => {
  const CACHE_KEY = 'bm_top250_cache_v1';

  function readTop250Cache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch { return {}; }
  }

  function writeTop250Cache(movies, series) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), movie: movies, series }));
    } catch {}
  }

  function getTop250Fast(tp) {
    const mediaType = tp === 'top_250_movies' ? 'movie' : 'series';
    if (S.titles?.length) {
      const fresh = S.titles
        .filter(x => x.type === mediaType && x.is_top250)
        .sort((a, b) => Number(b.imdb_rating || 0) - Number(a.imdb_rating || 0))
        .slice(0, 250);
      const cur = readTop250Cache();
      cur[mediaType] = fresh;
      writeTop250Cache(cur.movie || [], cur.series || []);
      return fresh;
    }
    return readTop250Cache()[mediaType] || [];
  }

  const origGetCore = window.getCoreList;
  window.getCoreList = function (tp) {
    if (tp === 'top_250_movies' || tp === 'top_250_series') return getTop250Fast(tp);
    return origGetCore ? origGetCore(tp) : [];
  };

  const origApplyTheme = window.applyTheme;
  window.applyTheme = function () {
    if (origApplyTheme) origApplyTheme();
    const g = S.set?.theme_glass;
    if (g?.bgCss) {
      document.body.style.background = g.bgCss;
      if (g.blur) document.body.style.backdropFilter = `blur(${g.blur}px)`;
    }
  };

  function secStyleAttr(sec) {
    const st = sec?.section_style || {};
    const bg = st.glassBg || sec?.bg_color || 'transparent';
    const blur = st.glassBlur ? `backdrop-filter:blur(${st.glassBlur}px);-webkit-backdrop-filter:blur(${st.glassBlur}px);` : '';
    const pad = st.pad ? `padding:${st.pad}px 6px;` : '';
    return `style="background:${bg};${blur}${pad}"`;
  }

  window.renderHome = function () {
    const hero = [...S.titles.filter(x => x.is_featured || (x.home_tags || []).includes('slider'))]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 7);
    const slider = hero.length ? hero : S.titles.slice(0, 7);
    let html = renderAdsAt('home', 'top');
    html += `<div id="heroWrap" class="flex gap-3 overflow-x-auto snap-x no-scrollbar -mx-4 px-4 py-1">${slider.map(x => `
      <div onclick="openTitle('${x.id}')" class="shrink-0 w-[86vw] max-w-md h-80 rounded-3xl overflow-hidden relative snap-center cursor-pointer bg-[#14141C] ring-1 ring-white/25 shadow-2xl">
        <img src="${mediaUrl(x.banner_url || x.poster_url || '')}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-[#07070B] via-[#07070B]/45 to-transparent"></div>
        <div class="absolute inset-x-0 bottom-0 p-5 space-y-2"><div class="flex items-center gap-2">${ratingsRow(x)}<span class="text-[11px] text-gray-300">${toEn(x.release_year || '')}</span></div><h2 class="text-xl font-black">${tName(x)}</h2>${x.title_en ? `<span class="inline-block px-2.5 py-0.5 rounded-lg bg-white/10 backdrop-blur-md ring-1 ring-white/20 text-[10px] text-gray-200" dir="ltr">${x.title_en}</span>` : ''}<div class="flex gap-2 pt-1"><span style="background:var(--p)" class="px-5 py-2 rounded-xl text-xs font-extrabold">تماشا</span><span class="px-4 py-2 rounded-xl bg-white/15 text-xs font-bold">جزئیات</span></div></div>
      </div>`).join('')}</div>`;
    html += `<button onclick="openWhatToWatch()" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600/35 via-[#14141C] to-amber-500/20 ring-1 ring-red-500/50 font-black text-xs text-white shadow-[0_0_25px_rgba(229,9,20,0.3)]">امشب چی ببینم؟ (انتخاب هوشمند 3 مرحله‌ای)</button>`;
    html += duelCardHtml() + renderAdsAt('home', 'middle');

    const coreRows = [['latest_movies', 'تازه‌ترین فیلم‌ها'], ['latest_series', 'جدیدترین سریال‌ها'], ['top_movies', 'برترین فیلم‌ها'], ['top_series', 'برترین سریال‌ها']];
    coreRows.forEach(([tp, lbl]) => {
      const custom = S.secs.find(s => s.section_type === tp);
      const items = getCoreList(tp).slice(0, custom?.card_limit || 12);
      if (items.length) html += `<div ${secStyleAttr(custom)} class="rounded-2xl"><div class="flex justify-between items-center mb-3"><h3 class="font-extrabold text-sm">${custom?.title_fa || lbl}</h3><button onclick="openCategoryFull('${tp}','${custom?.title_fa || lbl}')" class="text-xs text-red-400 font-bold">بیشتر ←</button></div><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.map(x => cardHtml(x, custom?.section_style?.cardSize || 'md')).join('')}</div></div>`;
    });

    const excluded = ['hero_slider', 'top_250_movies', 'top_250_series', 'latest_movies', 'latest_series', 'top_movies', 'top_series'];
    S.secs.filter(s => !excluded.includes(s.section_type)).forEach(sec => {
      const items = getCoreList(sec.section_type).slice(0, sec.card_limit || 12);
      if (items.length) html += `<div ${secStyleAttr(sec)} class="rounded-2xl"><div class="flex justify-between items-center mb-3"><h3 class="font-extrabold text-sm">${sec.title_fa}</h3><button onclick="openCategoryFull('${sec.section_type}','${sec.title_fa}')" class="text-xs text-red-400 font-bold">بیشتر ←</button></div><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.map(x => cardHtml(x, sec.section_style?.cardSize || 'md')).join('')}</div></div>`;
    });

    [['top_250_movies', '۲۵۰ فیلم برتر'], ['top_250_series', '۲۵۰ سریال برتر']].forEach(([tp, lbl]) => {
      const sec = S.secs.find(s => s.section_type === tp);
      const items = getTop250Fast(tp).slice(0, sec?.card_limit || 20);
      if (items.length) html += `<div ${secStyleAttr(sec)} class="rounded-2xl"><div class="flex justify-between items-center mb-3"><h3 class="font-extrabold text-sm text-amber-300">${sec?.title_fa || lbl}</h3><button onclick="openCategoryFull('${tp}','${sec?.title_fa || lbl}')" class="text-xs text-red-400 font-bold">مشاهده همه ۲۵۰ ←</button></div><div class="flex gap-3 overflow-x-auto no-scrollbar">${items.map((x, i) => cardHtml(x, sec?.section_style?.cardSize || 'md', i + 1)).join('')}</div></div>`;
    });

    html += donateCardHtml() + renderAdsAt('home', 'bottom');
    $('pane-home').innerHTML = html; startDuelTimer(); startTimers(slider.length);
  };
})();
