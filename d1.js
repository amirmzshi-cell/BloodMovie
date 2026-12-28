BM.Sidebar = ({ active, setActive, open, setOpen, onLogout }) => {
  const h = BM.h;
  return h(React.Fragment, null,
    open && h('div', { onClick: () => setOpen(false), className: 'fixed inset-0 z-40 bg-black/70 lg:hidden' }),
    h('aside', { className: `fixed inset-y-0 right-0 z-50 w-64 bg-[#141418] border-l border-white/10 flex flex-col transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : 'translate-x-full'}` },
      h('div', { className: 'h-16 px-5 flex items-center justify-between border-b border-white/10' },
        h('div', { className: 'flex items-center gap-2.5' },
          h('span', { className: 'w-8 h-8 rounded-lg bg-[#E50914] flex items-center justify-center font-black text-sm' }, 'B'),
          h('div', null, h('div', { className: 'font-black text-sm text-[#E50914]' }, 'BLOOD MOVIE'), h('div', { className: 'text-[10px] text-gray-400' }, 'Admin Dashboard'))
        ),
        h('button', { onClick: () => setOpen(false), className: 'lg:hidden text-gray-400 text-lg' }, '✕')
      ),
      h('nav', { className: 'flex-1 overflow-y-auto p-3 space-y-1' },
        BM.MENU.map(([k, en, fa, d]) => h('button', {
          key: k, onClick: () => { setActive(k); setOpen(false); },
          className: `w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition ${active === k ? 'bg-[#E50914] text-white font-bold shadow-lg shadow-red-600/25' : 'text-gray-300 hover:bg-white/5'}`
        },
          h('span', { className: 'flex items-center gap-2.5' },
            h('svg', { className: 'w-4 h-4 shrink-0', fill: 'none', stroke: 'currentColor', strokeWidth: 2, viewBox: '0 0 24 24' }, h('path', { d })),
            h('span', null, en)
          ),
          h('span', { className: 'text-[10px] opacity-70' }, fa)
        ))
      ),
      h('div', { className: 'p-3 border-t border-white/10' },
        h('button', { onClick: onLogout, className: 'w-full rounded-xl bg-white/5 py-2.5 text-xs text-red-400 hover:bg-red-600/15 font-bold' }, 'خروج از پنل')
      )
    )
  );
};

BM.Dashboard = ({ data }) => {
  const h = BM.h, pieRef = React.useRef(null), catRef = React.useRef(null), topRef = React.useRef(null);
  const titles = data.titles || [], users = data.users || [], cats = data.categories || [], genres = data.genres || [];
  const views = titles.reduce((a, b) => a + (b.views_count || 0), 0);
  const dls = titles.reduce((a, b) => a + (b.downloads_count || 0), 0);
  const visitors = Math.max(views, users.length * 4);

  React.useEffect(() => {
    if (!window.Chart) return;
    const c1 = new Chart(pieRef.current, {
      type: 'doughnut',
      data: {
        labels: ['New Users', 'Subscribers', 'Staff'],
        datasets: [{ data: [Math.max(1, users.filter(u => u.role === 'user').length), Math.max(1, data.purchases.length), Math.max(1, users.filter(u => u.role !== 'user').length)], backgroundColor: ['#E50914', '#F59E0B', '#3B82F6'], borderWidth: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#D1D5DB', font: { size: 11 } } } } }
    });
    const catList = cats.length ? cats : [{ id: 1, name_en: 'Movies' }, { id: 2, name_en: 'Series' }];
    const c2 = new Chart(catRef.current, {
      type: 'bar',
      data: {
        labels: catList.map(c => c.name_en || c.name_fa),
        datasets: [{ label: 'Items', data: catList.map(c => titles.filter(t => t.category_id === c.id).length || 1), backgroundColor: '#E50914', borderRadius: 6 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#9CA3AF' }, grid: { display: false } }, y: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.06)' } } } }
    });
    const gList = genres.slice(0, 6);
    const c3 = new Chart(topRef.current, {
      type: 'bar',
      data: {
        labels: gList.map(g => g.name_en || g.name_fa),
        datasets: [{ label: 'Top Category', data: gList.map(g => titles.filter(t => t.title_genres?.some(x => x.genre_id === g.id)).length || 1), backgroundColor: '#F59E0B', borderRadius: 6 }]
      },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.06)' } }, y: { ticks: { color: '#9CA3AF' }, grid: { display: false } } } }
    });
    return () => { c1.destroy(); c2.destroy(); c3.destroy(); };
  }, [data]);

  const cards = [
    ['Views', 'بازدیدها', views, '+24%', 'bg-red-600/20 text-red-500'],
    ['Downloads', 'دانلودها', dls, '+18%', 'bg-emerald-600/20 text-emerald-400'],
    ['Visitors', 'بازدیدکنندگان', visitors, '+12%', 'bg-sky-600/20 text-sky-400'],
    ['Users', 'کاربران', users.length, '+9%', 'bg-amber-500/20 text-amber-400']
  ];
  const topRated = [...titles].sort((a, b) => (b.imdb_rating || 0) - (a.imdb_rating || 0)).slice(0, 6);
  const recent = [...titles].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 8);

  return h('div', { className: 'space-y-6' },
    h('div', { className: 'grid gap-5 lg:grid-cols-12' },
      h('div', { className: 'lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4' },
        cards.map(([en, fa, val, tr, cls]) => h('div', { key: en, className: 'rounded-2xl bg-[#141418] border border-white/10 p-5 flex items-center justify-between' },
          h('div', null, h('div', { className: 'text-xs text-gray-400' }, `${en} (${fa})`), h('div', { className: 'mt-2 text-2xl font-black', dir: 'ltr' }, Number(val).toLocaleString('en-US')), h('div', { className: 'mt-1.5 text-[11px] font-bold text-emerald-400' }, tr)),
          h('div', { className: `w-12 h-12 rounded-2xl flex items-center justify-center font-black ${cls}` }, en[0])
        ))
      ),
      h('div', { className: 'lg:col-span-5 rounded-2xl bg-[#141418] border border-white/10 p-5' },
        h('div', { className: 'flex justify-between mb-2' }, h('h3', { className: 'font-bold text-sm' }, 'Users of Product'), h('span', { className: 'text-[11px] text-gray-400' }, 'نمودار کاربران')),
        h('div', { className: 'h-52 relative' }, h('canvas', { ref: pieRef }))
      )
    ),
    h('div', { className: 'rounded-2xl bg-[#141418] border border-white/10 p-5' },
      h('div', { className: 'flex justify-between mb-4' }, h('h3', { className: 'font-bold text-sm' }, 'Top Rated Items'), h('span', { className: 'text-xs text-gray-400' }, 'برترین عناوین')),
      h('div', { className: 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4' },
        topRated.map(x => h('div', { key: x.id, className: 'rounded-xl bg-[#0B0B0F] border border-white/10 overflow-hidden' },
          h('div', { className: 'relative h-40 bg-black/50' }, x.poster_url && h('img', { src: x.poster_url, className: 'w-full h-full object-cover' }), h('span', { className: 'absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded text-[10px] font-bold text-amber-400' }, 'IMDb ' + (x.imdb_rating || 0))),
          h('div', { className: 'p-2.5' }, h('div', { className: 'text-xs font-bold truncate' }, x.title_fa), h('div', { className: 'text-[10px] text-gray-400 mt-0.5' }, `${x.type === 'movie' ? 'Movie' : 'TV Show'} • ${x.views_count || 0}`))
        ))
      )
    ),
    h('div', { className: 'grid gap-5 lg:grid-cols-2' },
      h('div', { className: 'rounded-2xl bg-[#141418] border border-white/10 p-5' }, h('h3', { className: 'font-bold text-sm mb-3' }, 'Categories'), h('div', { className: 'h-56 relative' }, h('canvas', { ref: catRef }))),
      h('div', { className: 'rounded-2xl bg-[#141418] border border-white/10 p-5' }, h('h3', { className: 'font-bold text-sm mb-3' }, 'Top Category'), h('div', { className: 'h-56 relative' }, h('canvas', { ref: topRef })))
    ),
    h('div', { className: 'rounded-2xl bg-[#141418] border border-white/10 p-5 overflow-x-auto' },
      h('h3', { className: 'font-bold text-sm mb-3' }, 'Recently Viewed Items'),
      h('table', { className: 'w-full text-xs text-right min-w-[600px]' },
        h('thead', { className: 'bg-white/5 text-gray-400' }, h('tr', null, ['عنوان', 'نوع', 'امتیاز', 'سال', 'بازدید', 'دانلود', 'وضعیت'].map(c => h('th', { key: c, className: 'p-2.5' }, c)))),
        h('tbody', { className: 'divide-y divide-white/5' }, recent.map(x => h('tr', { key: x.id },
          h('td', { className: 'p-2.5 flex items-center gap-2.5' }, x.poster_url && h('img', { src: x.poster_url, className: 'w-8 h-11 rounded object-cover' }), h('span', { className: 'font-bold' }, x.title_fa)),
          h('td', { className: 'p-2.5' }, x.type === 'movie' ? 'Movie' : 'TV Show'),
          h('td', { className: 'p-2.5 text-amber-400 font-bold' }, x.imdb_rating || 0),
          h('td', { className: 'p-2.5' }, x.release_year),
          h('td', { className: 'p-2.5 font-bold' }, x.views_count || 0),
          h('td', { className: 'p-2.5' }, x.downloads_count || 0),
          h('td', { className: 'p-2.5' }, h('span', { className: `px-2 py-0.5 rounded-full text-[10px] ${x.is_published ? 'bg-emerald-600/20 text-emerald-400' : 'bg-gray-600/30 text-gray-400'}` }, x.is_published ? 'منتشر' : 'پیش‌نویس'))
        )))
      )
    )
  );
};
