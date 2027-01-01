(() => {
  const wrap = $('pVideoWrap'), vid = $('vid');
  if (!wrap || !vid) return;

  wrap.style.touchAction = 'none';
  vid.style.transformOrigin = 'center center';

  let scale = 1, tx = 0, ty = 0;
  let startDist = 0, baseScale = 1, isPinching = false, isPanning = false;
  let panStartX = 0, panStartY = 0, baseTx = 0, baseTy = 0, lastTap = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const dist2 = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  function applyTransform(animate = false) {
    const maxX = Math.max(0, (wrap.clientWidth * (scale - 1)) / 2);
    const maxY = Math.max(0, (wrap.clientHeight * (scale - 1)) / 2);
    tx = clamp(tx, -maxX, maxX);
    ty = clamp(ty, -maxY, maxY);
    vid.style.transition = animate ? 'transform .24s cubic-bezier(.22,1,.36,1)' : 'none';
    vid.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
  }

  function showZoomInd() {
    const ind = $('pGestureInd');
    if (!ind) return;
    ind.innerText = 'بزرگ‌نمایی: ' + toEn(scale.toFixed(1)) + 'x';
    ind.classList.remove('hidden');
    clearTimeout(showZoomInd._t);
    showZoomInd._t = setTimeout(() => ind.classList.add('hidden'), 650);
  }

  function resetZoom(animate = true) {
    scale = 1; tx = 0; ty = 0;
    applyTransform(animate);
  }

  wrap.addEventListener('touchstart', (e) => {
    if (e.target.closest('button, input, label, #pSettingsDrawer, #endPollBox, #pVolPop')) return;
    if (e.touches.length === 2) {
      isPinching = true; isPanning = false;
      startDist = dist2(e.touches[0], e.touches[1]);
      baseScale = scale;
      e.preventDefault(); e.stopImmediatePropagation();
      return;
    }
    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTap < 270) {
        lastTap = 0;
        if (scale > 1.05) resetZoom(true);
        else { scale = 1.8; applyTransform(true); showZoomInd(); }
        e.preventDefault(); e.stopImmediatePropagation();
        return;
      }
      lastTap = now;
      if (scale > 1.05) {
        isPanning = true;
        panStartX = e.touches[0].clientX; panStartY = e.touches[0].clientY;
        baseTx = tx; baseTy = ty;
        e.stopImmediatePropagation();
      }
    }
  }, { passive: false, capture: true });

  wrap.addEventListener('touchmove', (e) => {
    if (isPinching && e.touches.length === 2) {
      e.preventDefault(); e.stopImmediatePropagation();
      const d = dist2(e.touches[0], e.touches[1]);
      if (startDist > 10) {
        scale = clamp(baseScale * (d / startDist), 1, 3);
        if (scale <= 1.02) { scale = 1; tx = 0; ty = 0; }
        applyTransform(false); showZoomInd();
      }
      return;
    }
    if (isPanning && e.touches.length === 1 && scale > 1.05) {
      e.preventDefault(); e.stopImmediatePropagation();
      tx = baseTx + (e.touches[0].clientX - panStartX);
      ty = baseTy + (e.touches[0].clientY - panStartY);
      applyTransform(false);
    }
  }, { passive: false, capture: true });

  wrap.addEventListener('touchend', (e) => {
    if (isPinching && e.touches.length < 2) { isPinching = false; e.stopImmediatePropagation(); }
    if (isPanning && e.touches.length === 0) { isPanning = false; e.stopImmediatePropagation(); }
  }, { passive: true, capture: true });

  const origClose = window.closePlayer;
  window.closePlayer = function () { resetZoom(false); if (origClose) origClose(); };
  window.BM_ZOOM = { reset: resetZoom, getScale: () => scale };
})();
