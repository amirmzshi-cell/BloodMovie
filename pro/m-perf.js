(() => {
  const css = `
    button,a,[onclick]{touch-action:manipulation;transition:transform .12s ease,opacity .12s ease;}
    .bm-tap-active{transform:scale(.96)!important;opacity:.85!important;}
    .bm-rate-bar{display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;max-width:100%;overflow:hidden;padding:2px 4px;border-radius:8px;background:rgba(0,0,0,.48);backdrop-filter:blur(4px);}
    .bm-rate-item{display:inline-flex;align-items:center;gap:3px;min-width:0;line-height:1;font-variant-numeric:tabular-nums;}
    .bm-skeleton{background:linear-gradient(90deg,#14141c 25%,#1e1e2b 50%,#14141c 75%);background-size:200% 100%;animation:bmSkel 1.2s infinite;}
    @keyframes bmSkel{0%{background-position:200% 0}100%{background-position:-200% 0}}
    .bm-glass-panel{backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);}
  `;
  const st = document.createElement('style');
  st.id = 'bmPerfCss';
  st.textContent = css;
  document.head.appendChild(st);

  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('button, a, [onclick]');
    if (!t) return;
    t.classList.add('bm-tap-active');
    setTimeout(() => t.classList.remove('bm-tap-active'), 140);
  }, { passive: true });

  function optimizeImg(img) {
    if (img.dataset.bmOpt) return;
    img.dataset.bmOpt = '1';
    if (!img.hasAttribute('loading')) img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
    if (!img.complete) img.classList.add('bm-skeleton');
    img.addEventListener('load', () => img.classList.remove('bm-skeleton'), { once: true });
    img.addEventListener('error', () => img.classList.remove('bm-skeleton'), { once: true });
  }

  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.tagName === 'IMG') optimizeImg(n);
        else n.querySelectorAll?.('img').forEach(optimizeImg);
      }
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();
