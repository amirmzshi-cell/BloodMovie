const s1 = document.createElement('script'); s1.src = 'p1.js?v=3';
s1.onload = () => { const s2 = document.createElement('script'); s2.src = 'p2.js?v=3'; document.body.appendChild(s2); };
document.body.appendChild(s1);
