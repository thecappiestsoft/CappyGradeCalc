/* CappyGradeCalc – czytanie wklejonych ocen, średnia ważona, progi i pytanie „co trzeba dostać?” (działa też w Node) */
(function (g) {
  'use strict';
  const G = {}, EPS = 1e-9, KT = g.KT || (typeof require !== 'undefined' ? require('./kapi-tool.js') : null);
  G.wzory = { a: { n: 'Od 0,61|From 0.61', plus: .5, minus: -.25, progi: [1.61, 2.61, 3.61, 4.61, 5.51] }, b: { n: 'Od 0,50|From 0.50', plus: .5, minus: -.25, progi: [1.5, 2.5, 3.5, 4.5, 5.5] }, c: { n: 'Od 0,75|From 0.75', plus: .5, minus: -.25, progi: [1.75, 2.75, 3.75, 4.75, 5.75] } };
  /* wartość oceny: cyfra i plus albo minus; „4.5” to po prostu 4,5 */
  G.wart = (v, r) => { v = String(v); const z = v.slice(-1); return z === '+' ? +v.slice(0, -1) + r.plus : z === '-' ? +v.slice(0, -1) + r.minus : +v; };
  G.waga = (o, kat) => { if (o.w != null) return o.w; const k = (kat || []).find(x => x.id === o.cat); return k ? k.weight : 1; };
  G.suma = (oc, r, kat) => oc.reduce((s, o) => { const w = G.waga(o, kat); s.v += G.wart(o.v, r) * w; s.w += w; return s; }, { v: 0, w: 0 });
  G.srednia = (oc, r, kat) => { const s = G.suma(oc, r, kat); return s.w > 0 ? s.v / s.w : null; };
  /* progi[0] to najniższa średnia na 2, progi[4] na 6 */
  G.ocena = (sr, r) => sr == null ? null : 1 + r.progi.filter(p => sr >= p - EPS).length;
  /* dwa miejsca po przecinku; gdy zaokrąglenie przeskoczyłoby próg, ucinamy, żeby 4,609 nie udawało 4,61 */
  G.zapis = (sr, r) => { if (sr == null) return '–'; let x = Math.round((sr + EPS) * 100) / 100; if (G.ocena(x, r) !== G.ocena(sr, r)) x = Math.floor((sr + EPS) * 100) / 100; return x.toFixed(2); };
  G.skala = r => { const l = []; for (let i = 1; i < 7; i++) for (const z of ['-', '', '+']) if (!(i === 1 && z === '-') && !(i === 6 && z === '+')) l.push([i + z, G.wart(i + z, r)]); return l.sort((a, b) => a[1] - b[1] || a[0].length - b[0].length); };
  /* najniższa ocena o wadze w, która da średnią co najmniej P */
  G.potrzeba = (oc, P, w, r, kat) => {
    const s = G.suma(oc, r, kat); if (!(w > 0)) return { typ: 'waga' }; const x = (P * (s.w + w) - s.v) / w; if (x <= 1 + EPS) return { typ: 'kazda', x };
    const t = G.skala(r).find(q => q[1] >= x - EPS && q[1] <= 6 + EPS); if (t) return { typ: 'ocena', x, v: t[0], wart: t[1] };
    return { typ: 'niemozliwe', x, szostek: P < 6 - EPS ? Math.max(2, Math.ceil((P * s.w - s.v) / (w * (6 - P)) - EPS)) : null };
  };
  /* stan osoby: średnia, ocena, odległość od progów */
  G.stan = (oc, r, kat, gran) => { const sr = G.srednia(oc, r, kat); if (sr == null) return { sr, oc: null, gora: null, dol: null, granica: '' }; const o = G.ocena(sr, r), gora = o < 6 ? r.progi[o - 1] - sr : null, dol = o > 1 ? sr - r.progi[o - 2] : null; return { sr, oc: o, gora, dol, granica: gora != null && gora <= gran + EPS ? 'gora' : dol != null && dol <= gran + EPS ? 'dol' : '' }; };

  /* --- czytanie wklejonego tekstu --- */
  const pr = x => String(x).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /* kategoria po początku słów: „spr. 2” to sprawdzian, „kartk.” to kartkówka */
  G.kategoria = (n, kat) => { const s = pr(n).match(/[a-z]{3,}/g) || []; if (!s.length) return ''; const w = kat.map(k => { const c = pr(k.name).match(/[a-z]{3,}/g) || []; return [k.id, c.filter(a => s.some(b => a.startsWith(b) || b.startsWith(a.slice(0, 5)))).length]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]); return w.length && (w.length < 2 || w[0][1] > w[1][1]) ? w[0][0] : ''; };
  const LICZ = x => Math.min(100, parseFloat(String(x).replace(',', '.'))), WAGA = /[([]\s*(?:w(?:aga|eight)?\.?|x|×)?\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*[)\]]/i, OCENA = /^(?:([1-6])(\.\d{1,2}(?!\d))?([+\-−–])?|([+\-−–])([1-6]))(?![\d.]\d|\d|(?!x\s*\d)\p{L})/u, BEZ = /^(?:nb|np|bz|zw|nk|bd|ns|abs|n\/a|[-–—.]+)(?=$|[\s,;()|/])/i;
  G.czytaj = (tx, kat, b0 = {}) => {
    const oceny = [], zle = []; let pom = 0, i = 0, b = b0; tx = tx.replace(/\u00a0/g, ' ');
    while (i < tx.length) {
      const q = tx.slice(i); let m = q.match(/^[\s,;|/]+/); if (m) { i += m[0].length; continue; }
      m = q.match(/^(\p{L}[\p{L} .]*(?:\d+\s*)?)((?:\([^)]*\))?)\s*:/u); if (m) { const w = m[2].match(WAGA), c = G.kategoria(m[1], kat); b = { cat: c, w: w ? LICZ(w[1]) : null }; if (!c && !w) zle.push(m[1].trim()); i += m[0].length; continue; }
      m = q.match(OCENA); if (m) {
        const zn = m[3] || m[4] || '', o = { v: (m[1] || m[5]) + (m[2] || '') + (m[2] ? '' : zn === '+' ? '+' : zn ? '-' : ''), w: b.w == null ? null : b.w, cat: b.cat || '' }; i += m[0].length; const r = tx.slice(i); let w = r.match(new RegExp('^\\s*' + WAGA.source, 'i')) || r.match(/^\s*[x×*]\s*(\d+(?:[.,]\d+)?)/i);
        if (w) { o.w = LICZ(w[1]); i += w[0].length; } else { w = r.match(/^\s*\((\p{L}[^)]*)\)/u); if (w) { const c = G.kategoria(w[1], kat); if (c) { o.cat = c; o.w = null; } else zle.push(w[1]); i += w[0].length; } } if (+o.v > 6) zle.push(o.v); else oceny.push(o); continue;
      }
      m = q.match(BEZ); if (m) { pom++; i += m[0].length; continue; }
      m = q.match(/^[^\s,;|]+/); zle.push(m[0]); i += m[0].length;
    }
    return { oceny, zle, pom };
  };
  const NAZW = /ucze|ucznio|nazwisk|imi[eęo]|name|student|pupil/i, NR = /^(nr|lp\.?|l\.p\.|no\.?|#)$/i, POM = /średni|srednia|average|mean|przewid|proponow|końcow|koncow|roczn|final|uwagi|notes/i;
  G.parsuj = (tekst, kat) => {
    const w = [], zle = [], linie = String(tekst).slice(0, 2e5).split(/\r?\n/).filter(x => x.trim()); if (!linie.length) return { ucz: [], zle, pom: 0 }; let pom = 0;
    const czyste = x => { const r = G.czytaj(x, kat); return x.trim() && !r.zle.length && (r.oceny.length || r.pom); }, dodaj = (nr, naz, c) => { if (!c.oceny.length && !naz && !c.pom) { c.zle.forEach(z => zle.push({ kto: '', co: z })); return; } const n = naz.replace(/\s+/g, ' ').trim().slice(0, 80); pom += c.pom; c.zle.forEach(z => zle.push({ kto: n || String(nr), co: z })); w.push({ name: n, grades: c.oceny.slice(0, 200), pom: c.pom }); };
    const il = z => linie[0].split(z).length - 1, sep = il('\t') || linie.some(x => x.includes('\t')) ? '\t' : il(';') > 1 && !/:/.test(linie[0]) ? ';' : il(',') > 1 && !linie[0].split(',').slice(1).some(czyste) && linie.length > 1 && !linie[0].includes(':') ? ',' : '';
    if (sep) {
      const t = KT.csv(linie.join('\n')), T = sep === '\t' && !linie[0].includes('\t') ? linie.map(x => x.split('\t').map(y => y.trim())) : t; let ng = null, wg = null, i0 = 0;
      if (!T[0].slice(1).some(czyste) && T[0].filter(Boolean).length > 1) { ng = T[0]; i0 = 1; }
      if (T[i0] && T[i0].some(x => /^(wag[aio]|weights?)\b/i.test(x))) { wg = T[i0].map(x => /^\d+([.,]\d+)?$/.test(x) ? LICZ(x) : null); i0++; }
      const kol = i => { const n = ng ? ng[i] || '' : '', q = n.match(WAGA); return { cat: G.kategoria(n.replace(/\([^)]*\)/g, ''), kat), w: wg && wg[i] != null ? wg[i] : q ? LICZ(q[1]) : null }; };
      T.slice(i0).forEach((r, k) => {
        let naz = [], od = 0; if (ng && ng.some(x => NAZW.test(x))) { const j = ng.map((x, i) => NAZW.test(x) ? i : -1).filter(i => i >= 0); naz = j.map(i => r[i] || ''); od = -1; const c = { oceny: [], zle: [], pom: 0 }; r.forEach((x, i) => { if (!x || j.includes(i) || NR.test(ng[i] || '') || POM.test(ng[i] || '')) return; const q = G.czytaj(x, kat, kol(i)); c.oceny.push(...q.oceny); c.zle.push(...q.zle); c.pom += q.pom; }); return dodaj(k + 1, naz.join(' '), c); }
        if (/^\d+[.)]?$/.test(r[0] || '') && /\p{L}{2}/u.test(r[1] || '') && !czyste(r[1])) od = 1; while (od < r.length && naz.length < 2 && r[od] && /\p{L}/u.test(r[od]) && !czyste(r[od]) && !/\d/.test(r[od])) naz.push(r[od++]);
        const c = { oceny: [], zle: [], pom: 0 }; r.forEach((x, i) => { if (i < od || !x || (ng && POM.test(ng[i] || ''))) return; const q = G.czytaj(x, kat, kol(i)); c.oceny.push(...q.oceny); c.zle.push(...q.zle); c.pom += q.pom; }); dodaj(k + 1, naz.join(' '), c);
      });
    } else linie.forEach((x, k) => {
      x = x.replace(/^\s*\d{1,2}[.)]\s+(?=\p{L})/u, '').trim(); let naz = '', d = x.indexOf(':'); if (d > 0 && !/\d/.test(x.slice(0, d)) && !G.kategoria(x.slice(0, d), kat)) { naz = x.slice(0, d); x = x.slice(d + 1); }
      else if (!(d > 0 && G.kategoria(x.slice(0, d).replace(/\([^)]*\)/g, ''), kat) && !/\d/.test(x.slice(0, d).replace(/\([^)]*\)/g, '')))) { const m = x.match(/^[^\d]*/)[0].replace(/(?:^|\s)(?:nb|np|bz|zw)(?=[\s,;]|$)[\s\S]*$/i, '').replace(/[\s,;+\-–−]+$/, ''); naz = m; x = x.slice(m.length); }
      dodaj(k + 1, naz, G.czytaj(x, kat));
    });
    return { ucz: w.slice(0, 60), zle: zle.slice(0, 60), pom };
  };
  /* z powrotem na tekst, do poprawiania w jednym polu */
  G.naTekst = (oc, kat) => oc.map(o => { const k = kat.find(x => x.id === o.cat); return o.v + (o.w != null ? '(w' + o.w + ')' : k ? '(' + k.name + ')' : ''); }).join(', ');
  g.GC = G; if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
