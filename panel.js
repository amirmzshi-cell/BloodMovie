const ld = (s, cb) => { const e = document.createElement('script'); e.src = s; e.onload = cb; document.body.appendChild(e); };
ld('p1.js?v=4', () => ld('p2.js?v=4', () => ld('p3.js?v=4', () => {})));
