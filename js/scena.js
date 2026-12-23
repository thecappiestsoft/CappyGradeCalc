/* Scena powitalna i puste ekrany: kapibara zawsze w całości, jej wielkość zależy od miejsca pod napisem i obok niego */
(function (g) {
  'use strict';
  const { h, L } = KT, SC = g.SC = {}, INK = '#1b1230'; SC.INK = INK;
  /* kapibara na płótnie w × wys; stopy na dole, cała sylwetka z uszami i pomarańczą w środku */
  SC.kapi = (w, wys, o = {}) => { const P = KH.baza(); P.m = o.m || 'smile'; if (o.r) P.r = o.r; const s = Math.min((wys - 10) / 420, w / (o.r ? 330 : 262)); return KT.obraz(w, wys, c => KH.kapi(c, w / 2, wys - 5 - 13 * s, s, P, { futro: o.futro || 0, czapka: 'mandarynka', cien: o.cien !== false }), { class: 'kapi ' + (o.klasa || '') }); };
  SC.pusto = (tx, ...gz) => h('div', { class: 'pusto' }, SC.kapi(210, 210, { m: 'happy' }), h('p', {}, L(tx)), h('div', { class: 'rzad' }, gz));
  /* rys(c, W, t, m): m = {was, lewo, kx, ks, y}; lewo = wolne miejsce obok kapibary (w jednostkach, wysokość sceny to 400) */
  SC.hero = (tytul, guziki, rys, poza) => {
    const txt = h('div', { class: 'txt' }, h('h1', {}, L(tytul)), h('div', { class: 'rzad' }, guziki));
    const e = KT.scena((c, W, t) => { const k = 400 / (e.clientHeight || 400), was = e.clientWidth < 641, dol = was ? (txt.offsetTop + txt.offsetHeight) * k + 6 : 0, y = 382, ks = Math.max(.2, Math.min(was ? .6 : .84, (y - dol) / 402, (W - 16) / 270)), kx = W - 132 * ks - (was ? 6 : 22), lewo = kx - 132 * ks, m = { was, lewo, kx, ks, y, dol, td: (txt.offsetTop + txt.offsetHeight) * k, tp: (txt.offsetLeft + txt.offsetWidth) * k }; /* td, tp: dolny i prawy brzeg napisu */
      rys(c, W, t, m); const P = KH.baza(); P.m = 'happy'; P.r = [[-100, -140 + 8 * Math.sin(t * 2.5)], [88, -30]]; if (poza) poza(P, t); KH.kapi(c, kx, y, ks, P, { futro: 0, czapka: 'mandarynka' }); if (m.przod) m.przod(); e.kapi = { x: (kx - 128 * ks) / W, y: (y - 395 * ks) / 400, x2: (kx + 128 * ks) / W, y2: (y + 17 * ks) / 400 }; });
    return h('section', { class: 'hero' }, e, txt);
  };
  /* kroki pod sceną: [ikona, tytuł, opis, funkcja] */
  SC.kroki = l => h('section', { class: 'kroki', style: '--ile:' + l.length }, l.map(([i, a, b, f]) => h('button', { type: 'button', class: 'krok', onclick: f }, KT.ik(i), h('b', {}, L(a)), h('span', {}, L(b)))));
  SC.dane = t => h('p', { class: 'inf' }, L(t) + ' ', h('button', { type: 'button', class: 'odn', onclick: KT.dane }, L('Dane i ustawienia|Data and settings')));
  /* czyszczenie wczytanych danych */
  SC.N = (x, a, b, d) => x !== null && x !== '' && Number.isFinite(+x) ? Math.min(b, Math.max(a, +x)) : d; SC.t = (x, n) => typeof x === 'string' ? x.slice(0, n) : ''; SC.ob = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}; SC.ta = x => Array.isArray(x) ? x : [];
})(window);
