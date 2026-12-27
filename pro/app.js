const ld = (s, cb) => { const e = document.createElement('script'); e.src = s; e.onload = cb; document.body.appendChild(e); };
ld('a1.js?v=6', () => ld('a2.js?v=6', () => ld('a3.js?v=6', () => ld('a4.js?v=6', () => {}))));
