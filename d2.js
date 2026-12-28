BM.Movies = ({ data, reload, mode = 'movie' }) => {
  const h = BM.h, [modal, setModal] = React.useState(false), [editId, setEditId] = React.useState(null);
  const [f, setF] = React.useState({ title_fa: '', title_en: '', release_year: 2026, imdb_rating: 8.0, description_fa: '', poster_url: '', banner_url: '', category_id: '', has_dubbed: false, is_featured: false, is_published: true, genre_ids: [] });
  const [srcs, setSrcs] = React.useState([{ quality: '1080p', audio_type: 'subbed', format: 'mp4', video_url: '', download_url: '' }]);
  const [subs, setSubs] = React.useState([]);
  const [serModal, setSerModal] = React.useState(null), [selSid, setSelSid] = React.useState(''), [epNum, setEpNum] = React.useState(1), [epTitle, setEpTitle] = React.useState(''), [epQual, setEpQual] = React.useState('1080p'), [epAud, setEpAud] = React.useState('subbed'), [epUrl, setEpUrl] = React.useState(''), [epDl, setEpDl] = React.useState(''), [epSub, setEpSub] = React.useState(''), [epEdit, setEpEdit] = React.useState(null);

  const list = data.titles.filter(t => t.type === mode);

  const openEdit = (item = null) => {
    setEditId(item?.id || null);
    setF(item ? { ...item, category_id: item.category_id || '', genre_ids: item.title_genres?.map(x => x.genre_id) || [] } : { title_fa: '', title_en: '', release_year: 2026, imdb_rating: 8.0, description_fa: '', poster_url: '', banner_url: '', category_id: '', has_dubbed: false, is_featured: false, is_published: true, genre_ids: [] });
    const vs = item ? data.sources.filter(s => s.title_id === item.id) : [];
    setSrcs(vs.length ? vs : [{ quality: '1080p', audio_type: 'subbed', format: 'mp4', video_url: '', download_url: '' }]);
    setSubs(item ? data.subtitles.filter(s => s.title_id === item.id) : []);
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const payload = { type: mode, title_fa: f.title_fa, title_en: f.title_en, release_year: Number(f.release_year), imdb_rating: Number(f.imdb_rating), description_fa: f.description_fa, poster_url: f.poster_url, banner_url: f.banner_url, category_id: f.category_id ? Number(f.category_id) : null, has_dubbed: f.has_dubbed || srcs.some(x => x.audio_type === 'dubbed'), is_featured: f.is_featured, is_published: f.is_published };
    let tid = editId;
    if (tid) await BM.sb.from('titles').update(payload).eq('id', tid);
    else { const { data: ins, error } = await BM.sb.from('titles').insert(payload).select().single(); if (error) return alert(error.message); tid = ins.id; }
    await BM.sb.from('title_genres').delete().eq('title_id', tid);
    if (f.genre_ids.length) await BM.sb.from('title_genres').insert(f.genre_ids.map(g => ({ title_id: tid, genre_id: g })));
    if (mode === 'movie') {
      await BM.sb.from('video_sources').delete().eq('title_id', tid);
      const vs = srcs.filter(x => x.video_url.trim()).map(x => ({ title_id: tid, quality: x.quality, audio_type: x.audio_type, format: x.format, video_url: x.video_url.trim(), download_url: (x.download_url || '').trim(), source_type: 'direct_link' }));
      if (vs.length) await BM.sb.from('video_sources').insert(vs);
      await BM.sb.from('subtitles').delete().eq('title_id', tid);
      const sbList = subs.filter(x => x.subtitle_url.trim()).map(x => ({ title_id: tid, language: x.language, label: x.language === 'fa' ? 'فارسی' : 'English', subtitle_url: x.subtitle_url.trim() }));
      if (sbList.length) await BM.sb.from('subtitles').insert(sbList);
    }
    setModal(false); reload();
  };

  const openSeries = (item) => {
    setSerModal(item);
    const se = data.seasons.filter(s => s.title_id === item.id);
    setSelSid(se[0]?.id || ''); setEpEdit(null); setEpUrl(''); setEpDl(''); setEpTitle('');
  };
  const addSeason = async () => {
    const se = data.seasons.filter(s => s.title_id === serModal.id);
    const num = se.length ? Math.max(...se.map(x => x.season_number)) + 1 : 1;
    const { data: ns } = await BM.sb.from('seasons').insert({ title_id: serModal.id, season_number: num, name_fa: 'فصل ' + num }).select().single();
    if (ns) setSelSid(ns.id); reload();
  };
  const saveEp = async (e) => {
    e.preventDefault(); if (!selSid || !epUrl.trim()) return;
    let eid = epEdit;
    const epPay = { season_id: selSid, episode_number: Number(epNum), title_fa: epTitle || ('قسمت ' + epNum) };
    if (eid) await BM.sb.from('episodes').update(epPay).eq('id', eid);
    else { const { data: ne } = await BM.sb.from('episodes').insert(epPay).select().single(); eid = ne.id; }
    await BM.sb.from('video_sources').delete().eq('episode_id', eid);
    await BM.sb.from('video_sources').insert({ episode_id: eid, quality: epQual, audio_type: epAud, format: epUrl.includes('.m3u8') ? 'hls' : 'mp4', video_url: epUrl.trim(), download_url: epDl.trim(), source_type: 'direct_link' });
    await BM.sb.from('subtitles').delete().eq('episode_id', eid);
    if (epSub.trim()) await BM.sb.from('subtitles').insert({ episode_id: eid, language: 'fa', label: 'فارسی', subtitle_url: epSub.trim() });
    setEpEdit(null); setEpNum(Number(epNum) + 1); setEpTitle(''); setEpUrl(''); setEpDl(''); setEpSub(''); reload();
  };

  const curSeasons = serModal ? data.seasons.filter(s => s.title_id === serModal.id) : [];
  const curEps = selSid ? data.episodes.filter(e => e.season_id === selSid) : [];

  return h('div', { className: 'space-y-5' },
    h('div', { className: 'flex justify-between items-center' },
      h('h2', { className: 'text-lg font-bold' }, mode === 'movie' ? 'Movie List (مدیریت فیلم‌ها)' : 'TV Shows (مدیریت سریال‌ها)'),
      h('button', { onClick: () => openEdit(), className: 'rounded-xl bg-[#E50914] px-4 py-2 text-xs font-bold' }, mode === 'movie' ? '+ افزودن فیلم' : '+ افزودن سریال')
    ),
    h('div', { className: 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }, list.map(x => h('div', { key: x.id, className: 'rounded-2xl bg-[#141418] border border-white/10 overflow-hidden' },
      h('div', { className: 'h-40 bg-black/60 relative' }, x.banner_url || x.poster_url ? h('img', { src: x.banner_url || x.poster_url, className: 'w-full h-full object-cover' }) : null, x.has_dubbed && h('span', { className: 'absolute top-2 left-2 bg-emerald-600 px-2 py-0.5 rounded text-[10px] font-bold' }, 'دوبله')),
      h('div', { className: 'p-4 space-y-2' },
        h('div', { className: 'font-bold text-sm truncate' }, x.title_fa),
        h('div', { className: 'text-xs text-gray-400' }, `${x.release_year} • IMDb ${x.imdb_rating}`),
        h('div', { className: 'flex gap-2 pt-2' },
          h('button', { onClick: () => openEdit(x), className: 'flex-1 bg-white/10 py-1.5 rounded-lg text-xs' }, 'ویرایش'),
          mode === 'series' && h('button', { onClick: () => openSeries(x), className: 'flex-1 bg-indigo-600 py-1.5 rounded-lg text-xs font-bold' }, 'فصل و قسمت'),
          h('button', { onClick: async () => { if (confirm('حذف شود؟')) { await BM.sb.from('titles').delete().eq('id', x.id); reload(); } }, className: 'bg-red-600/30 text-red-300 px-3 py-1.5 rounded-lg text-xs' }, 'حذف')
        )
      )
    ))),
    modal && h('div', { className: 'fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto' },
      h('form', { onSubmit: save, className: 'my-6 w-full max-w-2xl rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3 max-h-[90vh] overflow-y-auto' },
        h('div', { className: 'flex justify-between font-bold border-b border-white/10 pb-2' }, h('span', null, editId ? 'ویرایش' : 'افزودن'), h('button', { type: 'button', onClick: () => setModal(false) }, '✕')),
        h('div', { className: 'grid gap-2.5 sm:grid-cols-2' },
          h('input', { required: true, placeholder: 'نام فارسی *', value: f.title_fa, onChange: e => setF({ ...f, title_fa: e.target.value }), className: 'rounded-xl bg-black/60 border border-white/10 p-2 text-xs' }),
          h('input', { placeholder: 'نام انگلیسی', value: f.title_en || '', onChange: e => setF({ ...f, title_en: e.target.value }), className: 'rounded-xl bg-black/60 border border-white/10 p-2 text-xs', dir: 'ltr' }),
          h('input', { type: 'number', placeholder: 'سال', value: f.release_year, onChange: e => setF({ ...f, release_year: e.target.value }), className: 'rounded-xl bg-black/60 border border-white/10 p-2 text-xs' }),
          h('input', { type: 'number', step: '0.1', placeholder: 'امتیاز', value: f.imdb_rating, onChange: e => setF({ ...f, imdb_rating: e.target.value }), className: 'rounded-xl bg-black/60 border border-white/10 p-2 text-xs' }),
          h('select', { value: f.category_id, onChange: e => setF({ ...f, category_id: e.target.value }), className: 'rounded-xl bg-black/60 border border-white/10 p-2 text-xs' }, h('option', { value: '' }, 'دسته‌بندی...'), data.categories.map(c => h('option', { key: c.id, value: c.id }, c.name_fa)))
        ),
        h('div', { className: 'grid gap-2 sm:grid-cols-2' },
          h('div', { className: 'flex gap-1' }, h('input', { placeholder: 'لینک پوستر', value: f.poster_url || '', onChange: e => setF({ ...f, poster_url: e.target.value }), className: 'flex-1 rounded-xl bg-black/60 border border-white/10 p-2 text-xs', dir: 'ltr' }), h('label', { className: 'cursor-pointer bg-white/10 px-2.5 py-2 rounded-xl text-xs' }, 'آپلود', h('input', { type: 'file', hidden: true, accept: 'image/*', onChange: async e => { if (e.target.files[0]) setF({ ...f, poster_url: await BM.upload(e.target.files[0], 'posters') }); } }))),
          h('div', { className: 'flex gap-1' }, h('input', { placeholder: 'لینک بنر', value: f.banner_url || '', onChange: e => setF({ ...f, banner_url: e.target.value }), className: 'flex-1 rounded-xl bg-black/60 border border-white/10 p-2 text-xs', dir: 'ltr' }), h('label', { className: 'cursor-pointer bg-white/10 px-2.5 py-2 rounded-xl text-xs' }, 'آپلود', h('input', { type: 'file', hidden: true, accept: 'image/*', onChange: async e => { if (e.target.files[0]) setF({ ...f, banner_url: await BM.upload(e.target.files[0], 'banners') }); } })))
        ),
        h('textarea', { rows: 2, placeholder: 'توضیحات...', value: f.description_fa || '', onChange: e => setF({ ...f, description_fa: e.target.value }), className: 'w-full rounded-xl bg-black/60 border border-white/10 p-2 text-xs' }),
        h('div', { className: 'flex flex-wrap gap-1.5' }, data.genres.map(g => h('button', { type: 'button', key: g.id, onClick: () => setF({ ...f, genre_ids: f.genre_ids.includes(g.id) ? f.genre_ids.filter(x => x !== g.id) : [...f.genre_ids, g.id] }), className: `px-2.5 py-1 rounded-full text-xs ${f.genre_ids.includes(g.id) ? 'bg-[#E50914]' : 'bg-white/10'}` }, g.name_fa))),
        mode === 'movie' && h('div', { className: 'bg-black/40 p-3 rounded-xl space-y-2 border border-white/10' },
          h('div', { className: 'flex justify-between text-xs font-bold' }, h('span', null, 'لینک پخش و دانلود'), h('button', { type: 'button', onClick: () => setSrcs([...srcs, { quality: '720p', audio_type: 'subbed', format: 'mp4', video_url: '', download_url: '' }]), className: 'text-red-400' }, '+ کیفیت')),
          srcs.map((s, i) => h('div', { key: i, className: 'grid grid-cols-12 gap-1' },
            h('select', { value: s.quality, onChange: e => { const n = [...srcs]; n[i].quality = e.target.value; setSrcs(n); }, className: 'col-span-3 bg-black/60 p-1.5 rounded text-[11px]' }, ['480p', '720p', '1080p', '4K'].map(q => h('option', { key: q }, q))),
            h('select', { value: s.audio_type, onChange: e => { const n = [...srcs]; n[i].audio_type = e.target.value; setSrcs(n); }, className: 'col-span-3 bg-black/60 p-1.5 rounded text-[11px]' }, h('option', { value: 'dubbed' }, 'دوبله'), h('option', { value: 'subbed' }, 'زیرنویس'), h('option', { value: 'original' }, 'اورجینال')),
            h('input', { placeholder: 'لینک پخش *', value: s.video_url, onChange: e => { const n = [...srcs]; n[i].video_url = e.target.value; setSrcs(n); }, className: 'col-span-3 bg-black/60 p-1.5 rounded text-[11px]', dir: 'ltr' }),
            h('input', { placeholder: 'لینک دانلود', value: s.download_url || '', onChange: e => { const n = [...srcs]; n[i].download_url = e.target.value; setSrcs(n); }, className: 'col-span-3 bg-black/60 p-1.5 rounded text-[11px]', dir: 'ltr' })
          )),
          h('div', { className: 'flex justify-between text-xs pt-1' }, h('span', null, 'زیرنویس'), h('button', { type: 'button', onClick: () => setSubs([...subs, { language: 'fa', subtitle_url: '' }]), className: 'text-amber-400' }, '+ زیرنویس')),
          subs.map((sb, i) => h('div', { key: i, className: 'flex gap-1' }, h('select', { value: sb.language, onChange: e => { const n = [...subs]; n[i].language = e.target.value; setSubs(n); }, className: 'bg-black/60 p-1.5 rounded text-xs' }, h('option', { value: 'fa' }, 'فارسی'), h('option', { value: 'en' }, 'انگلیسی')), h('input', { placeholder: 'https://.../sub.srt', value: sb.subtitle_url, onChange: e => { const n = [...subs]; n[i].subtitle_url = e.target.value; setSubs(n); }, className: 'flex-1 bg-black/60 p-1.5 rounded text-xs', dir: 'ltr' })))
        ),
        h('div', { className: 'flex gap-4 text-xs' }, h('label', null, h('input', { type: 'checkbox', checked: f.has_dubbed, onChange: e => setF({ ...f, has_dubbed: e.target.checked }) }), ' دوبله'), h('label', null, h('input', { type: 'checkbox', checked: f.is_featured, onChange: e => setF({ ...f, is_featured: e.target.checked }) }), ' اسلایدر'), h('label', null, h('input', { type: 'checkbox', checked: f.is_published, onChange: e => setF({ ...f, is_published: e.target.checked }) }), ' منتشر')),
        h('button', { type: 'submit', className: 'w-full rounded-xl bg-[#E50914] py-2.5 font-bold text-sm' }, 'ذخیره')
      )
    ),
    serModal && h('div', { className: 'fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto' },
      h('div', { className: 'w-full max-w-2xl rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4 max-h-[90vh] overflow-y-auto' },
        h('div', { className: 'flex justify-between font-bold border-b border-white/10 pb-2' }, h('span', null, 'فصل و قسمت: ' + serModal.title_fa), h('button', { onClick: () => setSerModal(null) }, '✕')),
        h('div', { className: 'flex flex-wrap gap-2' }, curSeasons.map(s => h('button', { key: s.id, onClick: () => setSelSid(s.id), className: `px-3 py-1.5 rounded-lg text-xs font-bold ${selSid === s.id ? 'bg-[#E50914]' : 'bg-white/10'}` }, s.name_fa || 'فصل ' + s.season_number)), h('button', { onClick: addSeason, className: 'px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold' }, '+ فصل جدید')),
        selSid && h('form', { onSubmit: saveEp, className: 'grid grid-cols-12 gap-2 bg-black/40 p-3 rounded-xl border border-white/10' },
          h('input', { type: 'number', value: epNum, onChange: e => setEpNum(e.target.value), placeholder: 'قسمت', className: 'col-span-3 bg-black/60 p-2 rounded text-xs' }),
          h('input', { value: epTitle, onChange: e => setEpTitle(e.target.value), placeholder: 'عنوان', className: 'col-span-5 bg-black/60 p-2 rounded text-xs' }),
          h('select', { value: epQual, onChange: e => setEpQual(e.target.value), className: 'col-span-2 bg-black/60 p-2 rounded text-xs' }, ['720p', '1080p', '4K'].map(q => h('option', { key: q }, q))),
          h('select', { value: epAud, onChange: e => setEpAud(e.target.value), className: 'col-span-2 bg-black/60 p-2 rounded text-xs' }, h('option', { value: 'subbed' }, 'زیرنویس'), h('option', { value: 'dubbed' }, 'دوبله')),
          h('input', { required: true, value: epUrl, onChange: e => setEpUrl(e.target.value), placeholder: 'لینک پخش *', className: 'col-span-6 bg-black/60 p-2 rounded text-xs', dir: 'ltr' }),
          h('input', { value: epDl, onChange: e => setEpDl(e.target.value), placeholder: 'لینک دانلود', className: 'col-span-6 bg-black/60 p-2 rounded text-xs', dir: 'ltr' }),
          h('input', { value: epSub, onChange: e => setEpSub(e.target.value), placeholder: 'لینک زیرنویس', className: 'col-span-9 bg-black/60 p-2 rounded text-xs', dir: 'ltr' }),
          h('button', { type: 'submit', className: 'col-span-3 bg-[#E50914] rounded font-bold text-xs' }, epEdit ? 'ویرایش' : '+ افزودن')
        ),
        h('div', { className: 'space-y-1.5' }, curEps.map(ep => {
          const vs = data.sources.find(s => s.episode_id === ep.id);
          return h('div', { key: ep.id, className: 'flex justify-between items-center bg-white/5 p-2.5 rounded-xl text-xs' },
            h('span', null, `قسمت ${ep.episode_number}: ${ep.title_fa} (${vs?.quality || ''})`),
            h('div', { className: 'flex gap-2' },
              h('button', { onClick: () => { setEpEdit(ep.id); setEpNum(ep.episode_number); setEpTitle(ep.title_fa); setEpUrl(vs?.video_url || ''); setEpDl(vs?.download_url || ''); }, className: 'text-indigo-400' }, 'ویرایش'),
              h('button', { onClick: async () => { await BM.sb.from('episodes').delete().eq('id', ep.id); reload(); }, className: 'text-red-400' }, 'حذف')
            )
          );
        }))
      )
    )
  );
};
