window.BM_NOTIFS = (() => {
  let items = [];

  function ensureUi() {
    const sendBtn = document.querySelector('#tab-more button[onclick="sendNotif()"]');
    if (sendBtn && !$('notifsAdminList')) {
      sendBtn.parentElement.insertAdjacentHTML('afterend', `<div id="notifsAdminList" class="space-y-2 max-h-60 overflow-y-auto pt-2 border-t border-white/10"></div>`);
    }
    if (!$('notifEditModal')) {
      document.body.insertAdjacentHTML('beforeend', `
        <div id="notifEditModal" class="hidden fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div class="w-full max-w-md rounded-2xl bg-[#14141C] border border-white/15 p-5 space-y-3 text-xs">
            <div class="flex justify-between items-center font-bold"><span>ویرایش اعلان</span><button type="button" onclick="$('notifEditModal').classList.add('hidden')" class="text-lg">✕</button></div>
            <input id="neId" type="hidden" />
            <input id="neTitle" placeholder="عنوان اعلان" class="w-full bg-black/60 p-2.5 rounded-xl" />
            <textarea id="neBody" rows="3" placeholder="متن اعلان" class="w-full bg-black/60 p-2.5 rounded-xl"></textarea>
            <label class="flex items-center gap-2"><input id="neActive" type="checkbox" checked /> فعال در لیست کاربران</label>
            <button type="button" onclick="BM_NOTIFS.saveEdit()" class="w-full bg-red-600 py-2.5 rounded-xl font-bold">ذخیره تغییرات</button>
          </div>
        </div>`);
    }
  }

  async function load() {
    ensureUi();
    const { data, error } = await sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(50);
    if (error) return;
    items = data || [];
    render();
  }

  function render() {
    const box = $('notifsAdminList');
    if (!box) return;
    box.innerHTML = items.map(n => `
      <div class="bg-black/45 border border-white/10 rounded-xl p-2.5 text-xs space-y-1">
        <div class="flex justify-between items-center gap-2">
          <b class="truncate text-amber-300">${n.title_fa || ''}</b>
          <span class="text-[10px] ${n.is_active === false ? 'text-gray-500' : 'text-emerald-400'}">${n.is_active === false ? 'غیرفعال' : 'فعال'}</span>
        </div>
        <div class="text-[11px] text-gray-300 line-clamp-2">${n.body_fa || ''}</div>
        <div class="flex gap-1.5 pt-1">
          <button type="button" onclick="BM_NOTIFS.openEdit('${n.id}')" class="bg-sky-600/30 text-sky-300 px-2.5 py-1 rounded-lg">ویرایش</button>
          <button type="button" onclick="BM_NOTIFS.remove('${n.id}')" class="bg-red-600/30 text-red-300 px-2.5 py-1 rounded-lg">حذف</button>
        </div>
      </div>`).join('') || '<div class="text-xs text-gray-400">اعلانی ثبت نشده است.</div>';
  }

  function openEdit(id) {
    const n = items.find(x => String(x.id) === String(id)); if (!n) return;
    $('neId').value = n.id; $('neTitle').value = n.title_fa || ''; $('neBody').value = n.body_fa || '';
    $('neActive').checked = n.is_active !== false;
    $('notifEditModal').classList.remove('hidden');
  }

  async function saveEdit() {
    const id = $('neId').value, title_fa = $('neTitle').value.trim(), body_fa = $('neBody').value.trim(), is_active = $('neActive').checked;
    if (!title_fa) return alert('عنوان الزامی است');
    const { error } = await sb.from('notifications').update({ title_fa, body_fa, is_active }).eq('id', id);
    if (error) return alert(error.message);
    items = items.map(x => String(x.id) === String(id) ? { ...x, title_fa, body_fa, is_active } : x);
    $('notifEditModal').classList.add('hidden');
    render();
  }

  async function remove(id) {
    if (!confirm('این اعلان برای همیشه حذف شود؟')) return;
    const { error } = await sb.from('notifications').delete().eq('id', id);
    if (error) return alert(error.message);
    items = items.filter(x => String(x.id) !== String(id));
    render();
  }

  const origSend = window.sendNotif;
  window.sendNotif = async function () {
    if (!$('nTitle').value.trim()) return alert('عنوان اعلان را بنویسید');
    await sb.from('notifications').insert({ title_fa: $('nTitle').value.trim(), body_fa: $('nBody').value.trim(), is_active: true });
    $('nTitle').value = ''; $('nBody').value = '';
    await load();
  };

  const origMore = window.loadMoreAdmin;
  window.loadMoreAdmin = async function () { if (origMore) await origMore(); await load(); };

  return { load, openEdit, saveEdit, remove };
})();
