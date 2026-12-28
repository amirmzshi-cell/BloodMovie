BM.Pages = ({ page, data, reload }) => {
  const h = BM.h, s = data.settings || {};
  const [st, setSt] = React.useState(s), [in1, setIn1] = React.useState(''), [in2, setIn2] = React.useState(''), [in3, setIn3] = React.useState('');
  React.useEffect(() => setSt(data.settings || {}), [data]);

  const box = (title, body) => h('div', { className: 'rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4' }, h('h2', { className: 'font-bold text-base' }, title), body);

  if (page === 'categories') return box('Categories & Genres (دسته‌بندی‌ها و ژانرها)', h('div', { className: 'grid gap-5 lg:grid-cols-2' },
    h('div', { className: 'space-y-2' }, h('div', { className: 'flex gap-2' }, h('input', { placeholder: 'دسته فارسی', value: in1, onChange: e => setIn1(e.target.value), className: 'flex-1 bg-black/50 p-2 rounded-xl text-xs' }), h('input', { placeholder: 'English', value: in2, onChange: e => setIn2(e.target.value), className: 'flex-1 bg-black/50 p-2 rounded-xl text-xs', dir: 'ltr' }), h('button', { onClick: async () => { if (!in1 || !in2) return; await BM.sb.from('categories').insert({ name_fa: in1, name_en: in2, slug: in2.toLowerCase().replace(/\s+/g, '-') }); setIn1(''); setIn2(''); reload(); }, className: 'bg-[#E50914] px-4 rounded-xl text-xs font-bold' }, '+')),
      data.categories.map(c => h('div', { key: c.id, className: 'flex justify-between bg-black/40 p-2.5 rounded-xl text-xs' }, h('span', null, `${c.name_fa} (${c.name_en})`), h('button', { onClick: async () => { await BM.sb.from('categories').delete().eq('id', c.id); reload(); }, className: 'text-red-400' }, 'حذف')))),
    h('div', { className: 'space-y-2' }, h('div', { className: 'flex gap-2' }, h('input', { placeholder: 'ژانر فارسی', value: in3, onChange: e => setIn3(e.target.value), className: 'flex-1 bg-black/50 p-2 rounded-xl text-xs' }), h('button', { onClick: async () => { if (!in3) return; await BM.sb.from('genres').insert({ name_fa: in3, name_en: in3, slug: 'g-' + Date.now() }); setIn3(''); reload(); }, className: 'bg-indigo-600 px-4 rounded-xl text-xs font-bold' }, '+ ژانر')),
      h('div', { className: 'flex flex-wrap gap-2' }, data.genres.map(g => h('span', { key: g.id, className: 'bg-white/10 px-3 py-1 rounded-full text-xs flex gap-2' }, g.name_fa, h('button', { onClick: async () => { await BM.sb.from('genres').delete().eq('id', g.id); reload(); }, className: 'text-red-400' }, '×')))))
  ));

  if (page === 'users') return box('Users (کاربران و فعالیت)', h('div', { className: 'space-y-2' }, data.users.map(u => h('div', { key: u.id, className: 'flex flex-wrap justify-between items-center bg-black/40 p-3 rounded-xl text-xs gap-2' },
    h('div', null, h('b', null, u.full_name || 'کاربر'), ` • نقش: ${u.role} • تماشا: ${data.history.filter(x => x.user_id === u.id).length}`),
    h('div', { className: 'flex gap-2' },
      h('button', { onClick: async () => { await BM.sb.from('profiles').update({ role: u.role === 'admin' ? 'user' : 'admin' }).eq('id', u.id); reload(); }, className: 'bg-white/10 px-2.5 py-1 rounded' }, 'تغییر نقش'),
      h('button', { onClick: async () => { await BM.sb.from('profiles').update({ is_banned: !u.is_banned }).eq('id', u.id); reload(); }, className: `px-2.5 py-1 rounded ${u.is_banned ? 'bg-emerald-600' : 'bg-red-600/40 text-red-300'}` }, u.is_banned ? 'رفع مسدودی' : 'مسدود')
    )
  ))));

  if (page === 'ads' || page === 'advertisements') return box('Ads & Banners (تبلیغات و بنرها)', h('div', { className: 'space-y-3' },
    h('div', { className: 'grid sm:grid-cols-3 gap-2' }, h('input', { placeholder: 'عنوان تبلیغ', value: in1, onChange: e => setIn1(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs' }), h('input', { placeholder: 'لینک تصویر', value: in2, onChange: e => setIn2(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs', dir: 'ltr' }), h('input', { placeholder: 'لینک مقصد', value: in3, onChange: e => setIn3(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs', dir: 'ltr' })),
    h('button', { onClick: async () => { if (!in1 || !in2) return; await BM.sb.from('ads').insert({ title: in1, placement: page === 'ads' ? 'pre_roll_video' : 'home_banner', media_url: in2, target_url: in3 }); setIn1(''); setIn2(''); setIn3(''); reload(); }, className: 'bg-[#E50914] px-4 py-2 rounded-xl text-xs font-bold' }, '+ ثبت تبلیغ'),
    data.ads.map(a => h('div', { key: a.id, className: 'flex justify-between bg-black/40 p-2.5 rounded-xl text-xs' }, h('span', null, `${a.title} (${a.placement})`), h('button', { onClick: async () => { await BM.sb.from('ads').delete().eq('id', a.id); reload(); }, className: 'text-red-400' }, 'حذف')))
  ));

  if (page === 'uploads') return box('Uploads (مدیریت فایل‌های آپلودشده)', h('div', { className: 'space-y-3' },
    h('label', { className: 'inline-block cursor-pointer bg-[#E50914] px-4 py-2 rounded-xl text-xs font-bold' }, '+ آپلود تصویر جدید', h('input', { type: 'file', hidden: true, accept: 'image/*', onChange: async e => { if (e.target.files[0]) { await BM.upload(e.target.files[0], 'posters'); reload(); } } })),
    h('div', { className: 'grid grid-cols-2 sm:grid-cols-4 gap-3' }, data.files.map(f => { const u = BM.sb.storage.from('blad-media').getPublicUrl('posters/' + f.name).data.publicUrl; return h('div', { key: f.name, className: 'bg-black/40 p-2 rounded-xl text-[10px] space-y-1' }, h('img', { src: u, className: 'w-full h-24 object-cover rounded' }), h('button', { onClick: () => { navigator.clipboard.writeText(u); alert('لینک کپی شد!'); }, className: 'w-full bg-white/10 py-1 rounded' }, 'کپی لینک')); }))
  ));

  if (page === 'pricing' || page === 'plans') return box('Pricing & Plans (پلن‌های اشتراک)', h('div', { className: 'space-y-3' },
    h('div', { className: 'grid sm:grid-cols-3 gap-2' }, h('input', { placeholder: 'نام پلن', value: in1, onChange: e => setIn1(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs' }), h('input', { type: 'number', placeholder: 'قیمت', value: in2, onChange: e => setIn2(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs' }), h('input', { placeholder: 'امکانات', value: in3, onChange: e => setIn3(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs' })),
    h('button', { onClick: async () => { if (!in1) return; await BM.sb.from('plans').insert({ name: in1, price: Number(in2) || 0, features: in3 }); setIn1(''); setIn2(''); setIn3(''); reload(); }, className: 'bg-[#E50914] px-4 py-2 rounded-xl text-xs font-bold' }, '+ افزودن پلن'),
    data.plans.map(p => h('div', { key: p.id, className: 'flex justify-between bg-black/40 p-3 rounded-xl text-xs' }, h('span', null, `${p.name} — $${p.price} (${p.features})`), h('button', { onClick: async () => { await BM.sb.from('plans').delete().eq('id', p.id); reload(); }, className: 'text-red-400' }, 'حذف')))
  ));

  if (page === 'widgets') return box('Widgets & Settings (تنظیمات اپلیکیشن)', h('div', { className: 'space-y-3' },
    h('div', { className: 'grid sm:grid-cols-2 gap-3' },
      h('input', { placeholder: 'نام برنامه', value: st.app_name || '', onChange: e => setSt({ ...st, app_name: e.target.value }), className: 'bg-black/50 p-2.5 rounded-xl text-xs' }),
      h('input', { placeholder: 'فونت', value: st.font_family || 'Vazirmatn', onChange: e => setSt({ ...st, font_family: e.target.value }), className: 'bg-black/50 p-2.5 rounded-xl text-xs' }),
      h('div', { className: 'flex gap-1' }, h('input', { placeholder: 'لینک لوگو', value: st.logo_url || '', onChange: e => setSt({ ...st, logo_url: e.target.value }), className: 'flex-1 bg-black/50 p-2 rounded-xl text-xs', dir: 'ltr' }), h('label', { className: 'cursor-pointer bg-white/10 px-3 py-2 rounded-xl text-xs' }, 'آپلود', h('input', { type: 'file', hidden: true, accept: 'image/*', onChange: async e => { if (e.target.files[0]) setSt({ ...st, logo_url: await BM.upload(e.target.files[0], 'logos') }); } }))),
      h('div', { className: 'flex gap-3 items-center text-xs' }, h('span', null, 'رنگ اصلی:'), h('input', { type: 'color', value: st.primary_color || '#E50914', onChange: e => setSt({ ...st, primary_color: e.target.value }) }), h('span', null, 'پس‌زمینه:'), h('input', { type: 'color', value: st.background_color || '#0B0B0F', onChange: e => setSt({ ...st, background_color: e.target.value }) }))
    ),
    h('div', { className: 'space-y-1.5 pt-2 border-t border-white/10' }, h('div', { className: 'text-xs font-bold' }, 'منوها و بخش‌های صفحه اصلی:'), data.sections.map(sec => h('div', { key: sec.id, className: 'flex justify-between bg-black/40 p-2 rounded-xl text-xs' }, h('span', null, sec.title_fa), h('button', { onClick: async () => { await BM.sb.from('home_sections').update({ is_active: !sec.is_active }).eq('id', sec.id); reload(); }, className: sec.is_active ? 'text-emerald-400' : 'text-gray-500' }, sec.is_active ? 'فعال' : 'غیرفعال')))),
    h('button', { onClick: async () => { await BM.sb.from('app_settings').update({ app_name: st.app_name, font_family: st.font_family, logo_url: st.logo_url, primary_color: st.primary_color, background_color: st.background_color }).eq('id', 1); alert('تنظیمات ذخیره و در اپ اعمال شد!'); reload(); }, className: 'w-full bg-[#E50914] py-2.5 rounded-xl font-bold text-sm' }, 'ذخیره تنظیمات')
  ));

  if (page === 'pages') return box('Pages (مدیریت صفحات)', h('div', { className: 'space-y-3' },
    h('textarea', { rows: 3, placeholder: 'درباره ما', value: st.about_fa || '', onChange: e => setSt({ ...st, about_fa: e.target.value }), className: 'w-full bg-black/50 p-2.5 rounded-xl text-xs' }),
    h('textarea', { rows: 3, placeholder: 'قوانین و حریم خصوصی', value: st.rules_fa || '', onChange: e => setSt({ ...st, rules_fa: e.target.value }), className: 'w-full bg-black/50 p-2.5 rounded-xl text-xs' }),
    h('button', { onClick: async () => { await BM.sb.from('app_settings').update({ about_fa: st.about_fa, rules_fa: st.rules_fa }).eq('id', 1); alert('ذخیره شد!'); reload(); }, className: 'bg-[#E50914] px-5 py-2 rounded-xl text-xs font-bold' }, 'ذخیره صفحات')
  ));

  if (page === 'faq') return box('FAQ (سوالات متداول)', h('div', { className: 'space-y-3' },
    h('input', { placeholder: 'سوال', value: in1, onChange: e => setIn1(e.target.value), className: 'w-full bg-black/50 p-2 rounded-xl text-xs' }),
    h('textarea', { rows: 2, placeholder: 'پاسخ', value: in2, onChange: e => setIn2(e.target.value), className: 'w-full bg-black/50 p-2 rounded-xl text-xs' }),
    h('button', { onClick: async () => { if (!in1 || !in2) return; await BM.sb.from('faqs').insert({ question: in1, answer: in2 }); setIn1(''); setIn2(''); reload(); }, className: 'bg-[#E50914] px-4 py-2 rounded-xl text-xs font-bold' }, '+ افزودن سوال'),
    data.faqs.map(fq => h('div', { key: fq.id, className: 'flex justify-between bg-black/40 p-3 rounded-xl text-xs' }, h('div', null, h('b', null, fq.question), h('div', { className: 'text-gray-400 mt-1' }, fq.answer)), h('button', { onClick: async () => { await BM.sb.from('faqs').delete().eq('id', fq.id); reload(); }, className: 'text-red-400' }, 'حذف')))
  ));

  return box('Purchase (گزارش خریدها)', h('div', { className: 'space-y-3' },
    h('div', { className: 'grid sm:grid-cols-3 gap-2' }, h('input', { placeholder: 'ایمیل کاربر', value: in1, onChange: e => setIn1(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs', dir: 'ltr' }), h('input', { placeholder: 'نام پلن', value: in2, onChange: e => setIn2(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs' }), h('input', { type: 'number', placeholder: 'مبلغ', value: in3, onChange: e => setIn3(e.target.value), className: 'bg-black/50 p-2 rounded-xl text-xs' })),
    h('button', { onClick: async () => { if (!in1 || !in2) return; await BM.sb.from('purchases').insert({ user_email: in1, plan_name: in2, amount: Number(in3) || 0 }); setIn1(''); setIn2(''); setIn3(''); reload(); }, className: 'bg-emerald-600 px-4 py-2 rounded-xl text-xs font-bold' }, '+ ثبت خرید'),
    data.purchases.map(p => h('div', { key: p.id, className: 'flex justify-between bg-black/40 p-2.5 rounded-xl text-xs' }, h('span', null, `${p.user_email} • ${p.plan_name} • $${p.amount}`), h('span', { className: 'text-emerald-400' }, p.status)))
  ));
};

BM.App = () => {
  const h = BM.h, [user, setUser] = React.useState(null), [loading, setLoading] = React.useState(true), [err, setErr] = React.useState('');
  const [email, setEmail] = React.useState(''), [pass, setPass] = React.useState(''), [page, setPage] = React.useState('dashboard'), [sideOpen, setSideOpen] = React.useState(false), [data, setData] = React.useState(null);

  const check = async () => {
    setLoading(true);
    const { data: { user: u } } = await BM.sb.auth.getUser();
    if (u) {
      const { data: p } = await BM.sb.from('profiles').select('role').eq('id', u.id).maybeSingle();
      if (p?.role === 'admin') { setUser(u); setData(await BM.loadAll()); setLoading(false); return; }
      setErr('فقط مدیر کل مجاز به ورود است.');
    }
    setUser(null); setLoading(false);
  };
  React.useEffect(() => { check(); }, []);

  const login = async (e) => {
    e.preventDefault(); setErr('');
    const { error } = await BM.sb.auth.signInWithPassword({ email: email.trim(), password: pass });
    if (error) return setErr(error.message); check();
  };

  if (loading) return h('div', { className: 'min-h-screen flex items-center justify-center text-sm' }, 'در حال بارگذاری BLOOD MOVIE...');
  if (!user || !data) return h('div', { className: 'min-h-screen flex items-center justify-center p-4 bg-[#0B0B0F]' },
    h('form', { onSubmit: login, className: 'w-full max-w-sm rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-4' },
      h('div', { className: 'text-center' }, h('h1', { className: 'text-2xl font-black text-[#E50914]' }, 'BLOOD MOVIE'), h('p', { className: 'text-xs text-gray-400 mt-1' }, 'ورود مدیر کل')),
      h('input', { type: 'email', required: true, placeholder: 'ایمیل مدیر', value: email, onChange: e => setEmail(e.target.value), className: 'w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm', dir: 'ltr' }),
      h('input', { type: 'password', required: true, placeholder: 'رمز عبور', value: pass, onChange: e => setPass(e.target.value), className: 'w-full rounded-xl bg-black/60 border border-white/10 p-3 text-sm', dir: 'ltr' }),
      h('button', { type: 'submit', className: 'w-full rounded-xl bg-[#E50914] py-3 font-bold text-sm' }, 'ورود به داشبورد'),
      err && h('p', { className: 'text-xs text-red-400 text-center' }, err)
    )
  );

  return h('div', { className: 'min-h-screen flex bg-[#0B0B0F] text-white' },
    h(BM.Sidebar, { active: page, setActive: setPage, open: sideOpen, setOpen: setSideOpen, onLogout: async () => { await BM.sb.auth.signOut(); check(); } }),
    h('div', { className: 'flex-1 flex flex-col min-w-0' },
      h('header', { className: 'h-16 px-5 bg-[#141418] border-b border-white/10 flex items-center justify-between' },
        h('div', { className: 'flex items-center gap-3' }, h('button', { onClick: () => setSideOpen(true), className: 'lg:hidden text-xl' }, '☰'), h('h1', { className: 'font-bold text-sm capitalize' }, page)),
        h('span', { className: 'text-xs text-gray-400' }, user.email)
      ),
      h('main', { className: 'p-5 flex-1 overflow-y-auto' },
        page === 'dashboard' ? h(BM.Dashboard, { data }) :
        page === 'movies' ? h(BM.Movies, { data, reload: check, mode: 'movie' }) :
        page === 'tvshows' ? h(BM.Movies, { data, reload: check, mode: 'series' }) :
        h(BM.Pages, { page, data, reload: check })
      )
    )
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(h(BM.App));
