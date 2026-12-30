// Erdkugel. Beim Zufallsland dreht sie sich, hält beim gezogenen Land und zoomt hinein (dreh).
// Als Weltkarte lässt sie sich mit dem Finger drehen, zoomen und antippen (kugel).
const Erde = (() => {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const G = Math.PI / 180, MEER = '#2456b8', LAND = '#f0cf9a';
  let D = null, reihe = [], laden = null, lage = null, bild = 0;
  const kette = (p, z) => { const n = p.length / 2, a = new Float32Array(n * 3); let x = 0, y = 0;
    for (let i = 0; i < n; i++) { x += p[2 * i]; y += p[2 * i + 1]; const l = x / z * G, b = y / z * G, c = Math.cos(b); a[3 * i] = c * Math.cos(l); a[3 * i + 1] = c * Math.sin(l); a[3 * i + 2] = Math.sin(b); }
    let mx = 0, my = 0, mz = 0; for (let i = 0; i < n; i++) { mx += a[3 * i]; my += a[3 * i + 1]; mz += a[3 * i + 2]; }
    const q = Math.hypot(mx, my, mz) || 1; mx /= q; my /= q; mz /= q; let w = 1; for (let i = 0; i < n; i++) w = Math.min(w, a[3 * i] * mx + a[3 * i + 1] * my + a[3 * i + 2] * mz);
    return {a, m: [mx, my, mz], w: Math.acos(Math.max(-1, w))}; };
  const lade = () => laden ??= fetch('erde.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(j => {
    for (const k in j) { const e = j[k]; e.g = e.g.map(p => kette(p, 100)); e.f = e.f.map(p => kette(p, 100)); e.n = e.n && e.n.map(p => kette(p, 1000)); }
    reihe = Object.keys(j).sort((a, b) => (j[b].r ?? 999) - (j[a].r ?? 999)); D = j; }).catch(e => { laden = null; throw e; });

  function male(cv, l, ziel, an, karte) { // l: {x, y, r}: Länge, Breite, Radius; an: 0 bis 1, wie stark das Ziel hervortritt; karte: Farben und Auswahl der Weltkarte
    const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width != Math.round(W * dpr) || cv.height != Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'), cx = W / 2, cy = karte ? H / 2 : mitteY(H), R = l.r;
    const sl = Math.sin(l.x * G), cl = Math.cos(l.x * G), sb = Math.sin(l.y * G), cb = Math.cos(l.y * G);
    const mx = cb * cl, my = cb * sl, mz = sb, weit = Math.asin(Math.min(1, Math.hypot(W, H) / R)); // weit: sichtbarer Winkel
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.fillStyle = '#ffffff1c'; c.beginPath(); c.arc(cx, cy, R * 1.05, 0, 7); c.fill();
    c.fillStyle = MEER; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    const pfad = s => { const w = Math.acos(Math.max(-1, Math.min(1, s.m[0] * mx + s.m[1] * my + s.m[2] * mz)));
      if (w - s.w > weit) return; const a = s.a;
      for (let i = 0; i < a.length; i += 3) { const px = a[i], py = a[i + 1], pz = a[i + 2], q = px * cl + py * sl, t = q * cb + pz * sb;
        let u = py * cl - px * sl, v = pz * cb - q * sb;
        if (t < 0) { const h = Math.hypot(u, v) || 1; u /= h; v /= h; } // hinter dem Horizont: an den Rand schieben
        i ? c.lineTo(cx + u * R, cy - v * R) : c.moveTo(cx + u * R, cy - v * R); }
      c.closePath(); };
    if (karte) return maleKarte(c, pfad, {W, H, R, cx, cy, sl, cl, sb, cb}, karte);
    const nahe = R > Math.min(W, H) * .8; c.lineJoin = 'round';
    const teil = (k, f, s, b) => { const e = D[k]; c.beginPath(); for (const p of k == ziel && an && e.n ? e.n : nahe ? e.f : e.g) pfad(p); c.strokeStyle = s; c.lineWidth = b; c.stroke(); c.fillStyle = f; c.fill('evenodd'); if (k != ziel || !an) c.stroke(); };
    for (const k in D) teil(k, LAENDER[k]?.farbe || LAND, MEER, nahe ? 1.2 : .6);
    if (!ziel || !an) return;
    c.globalAlpha = an * .62; c.fillStyle = '#1a2f78'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.globalAlpha = 1;
    teil(ziel, LAENDER[ziel].farbe, '#fff', 2 + 3 * an);
    for (const p of D[ziel].n || []) if (p.w * R < 4) { // winzige Inseln als Punkt zeigen
      const q = p.m[0] * cl + p.m[1] * sl, u = p.m[1] * cl - p.m[0] * sl, v = p.m[2] * cb - q * sb; if (q * cb + p.m[2] * sb < 0) continue;
      c.globalAlpha = an; c.fillStyle = LAENDER[ziel].farbe; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx + u * R, cy - v * R, 4.5, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
    if (D[ziel].r * G * R < 34) { // winzige Länder bekommen einen Ring
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.globalAlpha = an; c.beginPath(); c.arc(cx, cy, 44 + 60 * (1 - an), 0, 7); c.stroke();
      if (D[ziel].r * G * R < 7) { c.fillStyle = LAENDER[ziel].farbe; c.beginPath(); c.arc(cx, cy, 8, 0, 7); c.fill(); c.lineWidth = 2.5; c.stroke(); }
      c.globalAlpha = 1; }
  }
  function maleKarte(c, pfad, {W, H, R, cx, cy, sl, cl, sb, cb}, {farbe, wahl}) {
    const nahe = R > Math.min(W, H) * .8, fein = R > 1200; c.lineJoin = 'round';
    const land = (liste, f, s, b) => { c.beginPath(); liste.forEach(pfad); c.strokeStyle = s; c.lineWidth = b; c.stroke(); c.fillStyle = f; c.fill('evenodd'); };
    const zieh = (k, s, b) => { const e = D[k]; land(nahe ? e.f : e.g, farbe(k), s, b); if ((fein || k == wahl) && e.n) land(e.n, farbe(k), s, b); };
    for (const k of reihe) zieh(k, '#173f8f', nahe ? 1.6 : 1);
    if (wahl) { zieh(wahl, '#fff', 5);
      const e = D[wahl], x = e.m[0] * G, y = e.m[1] * G, pz = Math.sin(y), px = Math.cos(y) * Math.cos(x), py = Math.cos(y) * Math.sin(x), q = px * cl + py * sl;
      if (e.r * G * R < 9 && q * cb + pz * sb > 0) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(cx + (py * cl - px * sl) * R, cy - (pz * cb - q * sb) * R, 18, 0, 7); c.stroke(); } } // nur das gewählte Kleinstland bekommt einen Ring
    const g = c.createRadialGradient(cx - R * .35, cy - R * .4, R * .2, cx, cy, R); g.addColorStop(0, '#ffffff26'); g.addColorStop(.6, '#ffffff00'); g.addColorStop(1, '#06103a66');
    if (R < Math.max(W, H) * 2) { c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); }
  }

  /* Weltkarte zum Anfassen. o: {farbe(k), gewaehlt(k)}, k ist null im Meer und '_' bei Gebieten, die nicht mitzählen */
  let blick = null;
  function kugel(cv, o) {
    halt(); let wahl = null, frei = false, letzte = 0;
    const mass = () => Math.min(cv.clientWidth, cv.clientHeight) * .46, MAX = 60000;
    const grenze = l => { l.r = Math.max(mass(), Math.min(MAX, l.r)); l.y = Math.max(-85, Math.min(85, l.y)); l.x = ((l.x + 180) % 360 + 360) % 360 - 180; return l; };
    const mal = () => { grenze(blick); male(cv, blick, null, 0, {farbe: o.farbe, wahl}); };
    const lauf = f => { halt(); let t0 = 0; const takt = t => { if (!cv.isConnected) return halt(); const dt = t0 ? Math.min(50, t - t0) : 0; t0 = t; const weiter = f(dt); mal(); bild = weiter ? requestAnimationFrame(takt) : 0; }; bild = requestAnimationFrame(takt); };
    const bald = () => { if (!bild) lauf(() => false); };
    // Bildschirmpunkt zu Länge und Breite; null neben der Kugel
    const ort = (px, py) => { const u = (px - cv.clientWidth / 2) / blick.r, v = (cv.clientHeight / 2 - py) / blick.r, h = u * u + v * v; if (h > 1) return null;
      const t = Math.sqrt(1 - h), sb = Math.sin(blick.y * G), cb = Math.cos(blick.y * G), z = v * cb + t * sb, q = t * cb - v * sb; return [blick.x + Math.atan2(u, q) / G, Math.asin(Math.max(-1, Math.min(1, z))) / G]; };
    const schieb = (dx, dy) => { blick.x -= dx / blick.r / G / Math.max(.25, Math.cos(blick.y * G)); blick.y += dy / blick.r / G; };
    const zoom = (f, px = cv.clientWidth / 2, py = cv.clientHeight / 2) => { const a = ort(px, py); blick.r *= f; grenze(blick); const b = ort(px, py); if (a && b) { blick.x += a[0] - b[0]; blick.y += a[1] - b[1]; } };
    const flug = (zu, ms = 900) => { grenze(blick); if (ruhig.matches) { blick = {...zu}; return bald(); } const von = {...blick}, dx = ((zu.x - von.x + 540) % 360 + 360) % 360 - 180; let z = 0;
      lauf(dt => { z += dt; const p = Math.min(1, z / ms), e = p * p * (3 - 2 * p); blick = {x: von.x + dx * e, y: von.y + (zu.y - von.y) * e, r: von.r * (zu.r / von.r) ** e}; return p < 1; }); };
    const treffer = (px, py) => { const p = ort(px, py); if (!p) return null; const x = p[0] * G, y = p[1] * G, sl = Math.sin(x), cl = Math.cos(x), sb = Math.sin(y), cb = Math.cos(y), P = [cb * cl, cb * sl, sb];
      const drin = s => { if (Math.acos(Math.max(-1, Math.min(1, s.m[0] * P[0] + s.m[1] * P[1] + s.m[2] * P[2]))) > s.w + .001) return false;
        const a = s.a, n = a.length / 3; let in_ = false, u0, v0; const pr = i => { const q = a[3 * i] * cl + a[3 * i + 1] * sl; let u = a[3 * i + 1] * cl - a[3 * i] * sl, v = a[3 * i + 2] * cb - q * sb; if (q * cb + a[3 * i + 2] * sb < 0) { const h = Math.hypot(u, v) || 1; u /= h; v /= h; } return [u, v]; };
        [u0, v0] = pr(n - 1); for (let i = 0; i < n; i++) { const [u, v] = pr(i); if (v > 0 != v0 > 0 && 0 < u - v * (u0 - u) / (v0 - v)) in_ = !in_; u0 = u; v0 = v; } return in_; };
      const in_ = l => l && l.filter(drin).length % 2, k = [...reihe].reverse().find(k => in_(D[k].f) || in_(D[k].n));
      // Kleine Länder sind schwer zu treffen: ein Tipp knapp daneben zählt, wenn man schon etwas von ihnen sieht
      let best = null, m = 18; for (const j of reihe) if (j != '_') for (const s of D[j].n ? [...D[j].f, ...D[j].n] : D[j].f) { const gr = s.w * blick.r; if (gr < .8 || gr > 14 || gr * 9 < D[j].r * G * blick.r && k && k != '_') continue;
        const w = Math.acos(Math.max(-1, Math.min(1, s.m[0] * P[0] + s.m[1] * P[1] + s.m[2] * P[2]))) * blick.r; if (w < m) { m = w; best = j; } }
      return best || k || null; };
    const waehle = k => { wahl = k && k != '_' ? k : null; o.gewaehlt(k); bald(); };
    const zeig = k => { const e = D[k]; waehle(k); flug({x: e.m[0], y: e.m[1], r: Math.min(MAX, mass() * .8 / Math.sin(Math.min(60, Math.max(e.r * 1.3, .05)) * G))}, 1400); };

    const f = new Map(); let weg = 0, d0 = 0, vx = 0, vy = 0;
    const paar = () => { const [a, b] = [...f.values()]; return {d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}; };
    const pos = e => { const r = cv.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; };
    cv.onpointerdown = e => { halt(); frei = true; f.set(e.pointerId, pos(e)); vx = vy = 0; if (f.size == 1) weg = 0; else weg = 99; if (f.size == 2) d0 = paar(); cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { const a = f.get(e.pointerId); if (!a) return; const n = pos(e), dx = n.x - a.x, dy = n.y - a.y; f.set(e.pointerId, n); weg += Math.abs(dx) + Math.abs(dy);
      if (f.size == 1 && weg > 6) { schieb(dx, dy); const t = e.timeStamp - letzte; if (t > 0) { vx = .6 * vx + .4 * dx / t; vy = .6 * vy + .4 * dy / t; } bald(); }
      else if (f.size == 2) { const p = paar(); schieb(p.x - d0.x, p.y - d0.y); if (d0.d > 10) zoom(p.d / d0.d, p.x, p.y); d0 = p; bald(); }
      letzte = e.timeStamp; };
    cv.onpointercancel = e => f.delete(e.pointerId);
    cv.onpointerup = e => { const a = f.get(e.pointerId); if (!f.delete(e.pointerId)) return; if (f.size) { weg = 99; vx = vy = 0; return; }
      if (weg <= 6) return waehle(treffer(a.x, a.y));
      if (!ruhig.matches && e.timeStamp - letzte < 60 && Math.hypot(vx, vy) > .05) lauf(dt => { schieb(vx * dt, vy * dt); const b = Math.exp(-dt / 320); vx *= b; vy *= b; return Math.hypot(vx, vy) > .02; }); };
    cv.onwheel = e => { e.preventDefault(); frei = true; halt(); const p = pos(e); zoom(Math.exp(-e.deltaY * .0015), p.x, p.y); bald(); };

    const neu = !blick; blick ||= {x: 12, y: 22, r: 0};
    mal(); if (neu && !o.ziel && !ruhig.matches) lauf(dt => { blick.x -= dt * .006; return !frei; }); // dreht sich, bis man sie anfasst
    if (o.ziel) zeig(o.ziel);
    return {neu: () => bald(), zoom: q => { frei = true; flug(grenze({...blick, r: blick.r * q}), 260); }, welt: () => { frei = true; waehle(null); flug({x: blick.x, y: 15, r: mass()}); }, flug: (x, y, q) => { frei = true; waehle(null); flug({x, y, r: mass() * q}); }};
  }
  const mitteY = H => H * .38;
  const klein = cv => Math.min(cv.clientWidth * .42, cv.clientHeight * .3);
  const endlage = (cv, k) => { const e = D[k]; return {x: e.m[0], y: e.m[1], r: Math.max(klein(cv), Math.min(cv.clientWidth * .38, cv.clientHeight * .27) / Math.sin(Math.min(70, Math.max(e.r, e.w || 1.6)) * G))}; };
  const halt = () => { cancelAnimationFrame(bild); bild = 0; };
  const fertig = (cv, k) => { halt(); if (!D) return; lage = endlage(cv, k); male(cv, lage, k, 1); };

  function dreh(cv, k, danach) {
    halt(); const DREH = 2600, ZOOM = 1200, FLACH = .42;
    const r0 = klein(cv), von = lage && lage.r ? {...lage} : {x: D[k].m[0] + 800, y: 12, r: r0}, zu = endlage(cv, k); let anfang = 0;
    let weg = ((von.x - zu.x) % 360 + 360) % 360 + 720; // die Erde dreht sich nach Osten
    const bis = von.x - weg, gl = 1 / (FLACH + (1 - FLACH) / 3);
    const takt = t => { if (!cv.isConnected) return halt(); anfang ||= t; const z = t - anfang;
      if (z >= DREH + ZOOM) { fertig(cv, k); return danach(); }
      if (z < DREH) { const p = z / DREH, q = Math.max(0, (p - FLACH) / (1 - FLACH));
        const s = p < FLACH ? p * gl : gl * (FLACH + (1 - FLACH) / 3 * (1 - (1 - q) ** 3)), e = q * q * (3 - 2 * q), f = Math.min(1, z / 500), a = f * f * (3 - 2 * f), mild = 12 + (von.y - 12) * (1 - a);
        lage = {x: von.x - weg * s, y: mild + (zu.y - mild) * e, r: Math.exp(Math.log(von.r) + (Math.log(klein(cv)) - Math.log(von.r)) * a)}; male(cv, lage, k, 0); }
      else { const p = (z - DREH) / ZOOM, e = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; lage = {x: bis, y: zu.y, r: Math.exp(Math.log(klein(cv)) + (Math.log(zu.r) - Math.log(klein(cv))) * e)}; male(cv, lage, k, Math.min(1, p * 1.6)); }
      bild = requestAnimationFrame(takt); };
    bild = requestAnimationFrame(takt);
  }
  return {lade, kugel, dreh, fertig, halt, da: () => !!D, vergiss: () => { lage = null; }};
})();
