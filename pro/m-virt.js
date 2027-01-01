window.BM_VIRT = (() => {
  const htmlMemo = new Map();
  const observers = new WeakMap();

  function renderItemMemo(item, fn, keyExtra = '') {
    const k = `${item.id}_${item.imdb_rating || 0}_${item.user_rating_avg || 0}_${keyExtra}`;
    if (!htmlMemo.has(k)) htmlMemo.set(k, fn(item));
    return htmlMemo.get(k);
  }

  function renderGrid(container, items, itemFn, { batch = 18, keyPrefix = '' } = {}) {
    if (!container) return;
    const prevObs = observers.get(container);
    if (prevObs) prevObs.disconnect();

    if (!items.length) { container.innerHTML = ''; return; }
    let rendered = 0;
    const sentinel = document.createElement('div');
    sentinel.className = 'col-span-full h-4';

    const appendChunk = () => {
      if (rendered >= items.length) { sentinel.remove(); return; }
      const slice = items.slice(rendered, rendered + batch);
      const frag = document.createElement('template');
      frag.innerHTML = slice.map((x, idx) => renderItemMemo(x, (it) => itemFn(it, rendered + idx), keyPrefix)).join('');
      if (sentinel.parentNode === container) container.insertBefore(frag.content, sentinel);
      else container.appendChild(frag.content);
      rendered += slice.length;
      if (rendered >= items.length) sentinel.remove();
    };

    requestAnimationFrame(() => {
      container.innerHTML = '';
      container.appendChild(sentinel);
      appendChunk();
      if (rendered < items.length) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some(e => e.isIntersecting)) requestAnimationFrame(appendChunk);
        }, { rootMargin: '220px' });
        io.observe(sentinel);
        observers.set(container, io);
      }
    });
  }

  function patchSearchAndModals() {
    if (typeof window.openCategoryFull === 'function') {
      window.openCategoryFull = function (tp, title) {
        haptic(); $('genreModalTitle').innerText = title;
        const list = getCoreList(tp), is250 = tp === 'top_250_movies' || tp === 'top_250_series';
        $('genreModal').classList.remove('hidden');
        renderGrid($('genreModalList'), list, (x, i) => `<div onclick="$('genreModal').classList.add('hidden');openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#14141C]"><img loading="lazy" decoding="async" src="${mediaUrl(x.poster_url || '')}" class="w-full h-full object-cover" />${is250 ? `<span class="absolute top-1.5 left-1.5 bg-amber-500 text-black px-1.5 py-0.5 rounded text-[10px] font-black">#${toEn(i + 1)}</span>` : ''}<div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div><div class="absolute bottom-1.5 inset-x-1.5 overflow-hidden">${ratingsRow(x)}</div></div><div class="mt-1 text-xs font-bold truncate">${tName(x)}</div></div>`, { keyPrefix: tp });
      };
    }
    if (typeof window.openGenrePage === 'function') {
      window.openGenrePage = function (gid) {
        haptic(); const g = S.genres.find(x => x.id === gid); $('genreModalTitle').innerText = 'ژانر: ' + (g?.name_fa || '');
        const list = S.titles.filter(t => S.tg.some(x => x.title_id === t.id && x.genre_id === gid)).sort((a, b) => Number(b.imdb_rating || 0) - Number(a.imdb_rating || 0));
        $('genreModal').classList.remove('hidden');
        renderGrid($('genreModalList'), list, (x) => `<div onclick="$('genreModal').classList.add('hidden');openTitle('${x.id}')" class="cursor-pointer"><div class="relative aspect-[2/3] rounded-2xl overflow-hidden bg-[#14141C]"><img loading="lazy" decoding="async" src="${mediaUrl(x.poster_url || '')}" class="w-full h-full object-cover" /><div class="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div><div class="absolute bottom-1.5 inset-x-1.5 overflow-hidden">${ratingsRow(x)}</div></div><div class="mt-1 text-xs font-bold truncate">${tName(x)}</div></div>`, { keyPrefix: 'g_' + gid });
      };
    }
  }

  patchSearchAndModals();
  return { renderGrid, clearMemo: () => htmlMemo.clear() };
})();
