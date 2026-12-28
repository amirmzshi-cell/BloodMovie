window.BM = window.BM || {};
const h = React.createElement;
BM.h = h;

BM.sb = window.supabase.createClient(
  'https://kspqjyhvammehxvuyova.supabase.co',
  'sb_publishable_4QwLCY7x-_xyFmEX71RT4Q_ZGlNND7x'
);

BM.MENU = [
  ['dashboard', 'Dashboard', 'داشبورد', 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z'],
  ['ads', 'Ads', 'تبلیغات', 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9'],
  ['categories', 'Categories', 'دسته‌بندی‌ها', 'M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-6l-2-2H5a2 2 0 0 0-2 2z'],
  ['users', 'Users', 'کاربران', 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  ['movies', 'Movie List', 'فیلم‌ها', 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 12V9l5 3-5 3z'],
  ['tvshows', 'TV Shows', 'سریال‌ها', 'M21 6h-7.59l3.29-3.29L16 2l-4 4-4-4-.71.71L10.59 6H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2z'],
  ['pricing', 'Pricing', 'قیمت‌گذاری', 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  ['advertisements', 'Advertisements', 'بنرها', 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z'],
  ['uploads', 'Uploads', 'آپلودها', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12'],
  ['plans', 'Plans', 'پلن‌ها', 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'],
  ['widgets', 'Widgets', 'تنظیمات', 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3'],
  ['pages', 'Pages', 'صفحات', 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'],
  ['faq', 'FAQ', 'سوالات', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm-1-6h2v2h-2v-2zm1-10a3 3 0 0 0-3 3h2a1 1 0 1 1 2 0c0 1-1.5 1.3-1.5 3h2c0-1 1.5-1.5 1.5-3a3 3 0 0 0-3-3z'],
  ['purchase', 'Purchase', 'خریدها', 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18']
];

BM.upload = async (file, folder = 'posters') => {
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`;
  const { error } = await BM.sb.storage.from('blad-media').upload(path, file);
  if (error) throw error;
  return BM.sb.storage.from('blad-media').getPublicUrl(path).data.publicUrl;
};

BM.loadAll = async () => {
  const s = BM.sb;
  const [titles, genres, categories, countries, users, ads, settings, sections, plans, faqs, purchases, seasons, episodes, sources, subtitles, history, files] = await Promise.all([
    s.from('titles').select('*, title_genres(genre_id)').order('created_at', { ascending: false }),
    s.from('genres').select('*').order('id'),
    s.from('categories').select('*').order('sort_order'),
    s.from('countries').select('*').order('name_fa'),
    s.from('profiles').select('*').order('created_at', { ascending: false }),
    s.from('ads').select('*').order('created_at', { ascending: false }),
    s.from('app_settings').select('*').eq('id', 1).maybeSingle(),
    s.from('home_sections').select('*').order('sort_order'),
    s.from('plans').select('*').order('id'),
    s.from('faqs').select('*').order('sort_order'),
    s.from('purchases').select('*').order('created_at', { ascending: false }),
    s.from('seasons').select('*').order('season_number'),
    s.from('episodes').select('*').order('episode_number'),
    s.from('video_sources').select('*'),
    s.from('subtitles').select('*'),
    s.from('watch_history').select('user_id, title_id'),
    s.storage.from('blad-media').list('posters', { limit: 60 })
  ]);
  return {
    titles: titles.data || [], genres: genres.data || [], categories: categories.data || [], countries: countries.data || [],
    users: users.data || [], ads: ads.data || [], settings: settings.data || {}, sections: sections.data || [],
    plans: plans.data || [], faqs: faqs.data || [], purchases: purchases.data || [], seasons: seasons.data || [],
    episodes: episodes.data || [], sources: sources.data || [], subtitles: subtitles.data || [],
    history: history.data || [], files: files.data || []
  };
};
