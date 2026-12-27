const load = (s, cb) => { const e = document.createElement('script'); e.src = s; e.onload = cb; document.body.appendChild(e); };
load('a1.js', () => load('a2.js', () => load('a3.js', () => {})));
