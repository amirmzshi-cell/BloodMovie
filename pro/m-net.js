window.BM_NET = (() => {
  const ctrls = new Map();
  const inflight = new Map();

  function abort(key) {
    const c = ctrls.get(key);
    if (c) { c.abort(); ctrls.delete(key); }
  }

  function getSwr(k, maxAgeMs = 1800000) {
    try {
      const raw = localStorage.getItem('bm_swr_' + k);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return { data: obj.d, stale: (Date.now() - obj.t) > maxAgeMs };
    } catch { return null; }
  }

  function setSwr(k, data) {
    try { localStorage.setItem('bm_swr_' + k, JSON.stringify({ t: Date.now(), d: data })); } catch {}
  }

  async function runWithBackoff(fn, retries = 2, signal) {
    let lastErr;
    for (let i = 0; i <= retries; i++) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      try { return await fn(signal); } catch (e) {
        if (e?.name === 'AbortError') throw e;
        lastErr = e;
        if (i < retries) await new Promise(r => setTimeout(r, 280 * Math.pow(2, i)));
      }
    }
    throw lastErr;
  }

  async function request(key, fetcher, { retries = 2, swrKey = '', onStale = null } = {}) {
    if (swrKey && onStale) {
      const cached = getSwr(swrKey);
      if (cached?.data) onStale(cached.data, cached.stale);
    }
    if (inflight.has(key)) return inflight.get(key);
    abort(key);
    const ac = new AbortController();
    ctrls.set(key, ac);
    const p = runWithBackoff(fetcher, retries, ac.signal).then(res => {
      if (swrKey && res !== undefined) setSwr(swrKey, res);
      return res;
    }).finally(() => {
      inflight.delete(key);
      if (ctrls.get(key) === ac) ctrls.delete(key);
    });
    inflight.set(key, p);
    return p;
  }

  async function fetchJson(key, url, opts = {}) {
    return request(key, async (signal) => {
      const res = await fetch(url, { ...opts, signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }, opts);
  }

  return { abort, request, fetchJson, getSwr, setSwr };
})();
