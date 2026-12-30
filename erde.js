// Erdkugel für das Zufallsland: dreht sich, wird langsamer, hält beim gezogenen Land und zoomt hinein.
const Erde = (() => {
  const G = Math.PI / 180, MEER = '#2456b8', LAND = '#f0cf9a';
  let D = null, laden = null, lage = null, bild = 0;
  const kette = (p, z) => { const n = p.length / 2, a = new Float32Array(n * 3); let x = 0, y = 0;
    for (let i = 0; i < n; i++) { x += p[2 * i]; y += p[2 * i + 1]; const l = x / z * G, b = y / z * G, c = Math.cos(b); a[3 * i] = c * Math.cos(l); a[3 * i + 1] = c * Math.sin(l); a[3 * i + 2] = Math.sin(b); }
    let mx = 0, my = 0, mz = 0; for (let i = 0; i < n; i++) { mx += a[3 * i]; my += a[3 * i + 1]; mz += a[3 * i + 2]; }
    const q = Math.hypot(mx, my, mz) || 1; mx /= q; my /= q; mz /= q; let w = 1; for (let i = 0; i < n; i++) w = Math.min(w, a[3 * i] * mx + a[3 * i + 1] * my + a[3 * i + 2] * mz);
    return {a, m: [mx, my, mz], w: Math.acos(Math.max(-1, w))}; };
  const lade = () => laden ??= fetch('erde.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(j => {
    for (const k in j) { const e = j[k]; e.g = e.g.map(p => kette(p, 100)); e.f = e.f.map(p => kette(p, 100)); e.n = e.n && e.n.map(p => kette(p, 1000)); }
    D = j; }).catch(e => { laden = null; throw e; });

  function male(cv, l, ziel, an) { // l: {x, y, r}: Länge, Breite, Radius; an: 0 bis 1, wie stark das Ziel hervortritt
    const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width != Math.round(W * dpr) || cv.height != Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d'), cx = W / 2, cy = mitteY(H), R = l.r;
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
  return {lade, dreh, fertig, halt, da: () => !!D, vergiss: () => { lage = null; }};
})();
