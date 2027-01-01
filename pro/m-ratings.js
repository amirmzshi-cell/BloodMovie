(() => {
  const FALLBACK_STAR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#E50914"/><path fill="#FACC15" d="M12 4.5l2.2 4.6 5.1.7-3.7 3.6.9 5.1L12 16.1l-4.5 2.4.9-5.1-3.7-3.6 5.1-.7z"/></svg>')}`;

  function getUserRateSrc() {
    const custom = (window.BM_USER_RATE_ICON || S.set?.user_rate_icon_url || (typeof USER_RATE_LOGO !== 'undefined' ? USER_RATE_LOGO : '') || '').trim();
    return custom ? mediaUrl(custom) : FALLBACK_STAR_SVG;
  }

  window.ratingsRow = function (x) {
    const imdb = toEn(Number(x?.imdb_rating || 8.0).toFixed(1));
    const usr = toEn(Number(x?.user_rating_avg || 0).toFixed(1));
    const uIcon = getUserRateSrc();
    return `
      <div class="bm-rate-bar text-[9px] font-black">
        <span class="bm-rate-item shrink-0">
          <svg width="26" height="14" viewBox="0 0 64 32" class="shrink-0 rounded-[3px] block" aria-label="IMDb">
            <rect width="64" height="32" rx="6" fill="#F5C518"/>
            <text x="32" y="22.5" text-anchor="middle" fill="#000" font-size="18" font-weight="900" font-family="Arial Black,Arial,sans-serif" letter-spacing="-0.5">IMDb</text>
          </svg>
          <span class="text-white truncate">${imdb}</span>
        </span>
        <span class="bm-rate-item shrink-0">
          <span class="w-[14px] h-[14px] rounded-full overflow-hidden ring-1 ring-white/30 bg-black/60 shrink-0 flex items-center justify-center">
            <img src="${uIcon}" onerror="this.onerror=null;this.src='${FALLBACK_STAR_SVG}'" class="w-full h-full object-cover rounded-full block" alt="امتیاز کاربران" />
          </span>
          <span class="text-amber-300 truncate">${usr}</span>
        </span>
      </div>`;
  };

  window.cardHtml = function (x, sz = 'md', rank = null) {
    const wCls = sz === 'sm' ? 'w-24' : sz === 'lg' ? 'w-40' : 'w-32';
    const hCls = sz === 'sm' ? 'h-36' : sz === 'lg' ? 'h-60' : 'h-48';
    return `
      <div onclick="openTitle('${x.id}')" class="shrink-0 ${wCls} cursor-pointer active:scale-95 transition-transform">
        <div class="relative ${wCls} ${hCls} rounded-2xl overflow-hidden bg-[#14141C] ring-1 ring-white/15 shadow-lg">
          <img loading="lazy" decoding="async" src="${mediaUrl(x.poster_url || x.banner_url || '')}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent"></div>
          ${rank ? `<span class="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-amber-500 text-black text-[10px] font-black">#${toEn(rank)}</span>` : ''}
          ${x.has_dubbed ? '<span class="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-emerald-600 text-[9px] font-extrabold">دوبله</span>' : ''}
          <div class="absolute bottom-1.5 inset-x-1.5 overflow-hidden">${window.ratingsRow(x)}</div>
        </div>
        <div class="mt-1.5 text-xs font-bold truncate">${tName(x)}</div>
        <div class="text-[10px] text-gray-400">${toEn(x.release_year || '')} • ${x.type === 'movie' ? 'سینمایی' : 'سریال'}</div>
      </div>`;
  };
})();
