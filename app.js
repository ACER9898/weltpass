{
const app = document.getElementById('app'), tabs = document.getElementById('tabs');
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const MED = [null, {n: 'Bronze', f: 3, ab: 2, t: 'Das Wichtigste'}, {n: 'Silber', f: 5, ab: 4, t: 'Gut aufgepasst'}, {n: 'Gold', f: 7, ab: 5, t: 'Für Länderprofis'}];
const SICHT = {Europa: [14, 54, 2.7], Asien: [88, 32, 1.35], Afrika: [18, 2, 1.45], Nordamerika: [-92, 40, 1.4], 'Südamerika': [-60, -22, 1.5], Ozeanien: [160, -18, 1.45]}; // Blick der Weltkugel: Länge, Breite, Vergrößerung
let S = {v: 'reise'};
const KEYS = Object.keys(LAENDER);
let WELT = [], KARTEN = {};

/* ---------- Mitmach-Slides aus extras.js: Satz nach der Sprache, Fettnäpfchen nach den Bräuchen ---------- */
KEYS.forEach((k, i) => {
  const l = LAENDER[k], s = SATZ[k], n = NAPF[k], nach = (t, z) => l.szenen.splice(l.szenen.findIndex(x => x.t == t) + 1, 0, z);
  const dreh = (a, v) => a.map((_, j) => (j + v) % a.length);
  nach('sprache', {t: 'satz', satz: s[0], laut: s[1], wort: s[2], o: s[3], folge: dreh(s[3], i), loesung: 0, h: s[3][0], p: s[4], lang: s[5]});
  nach('braeuche', {t: 'napf', lage: n[0], o: n[1], folge: dreh(n[1], (i * 5 + 3 >> 2)), loesung: 0, h: n[2], p: n[3]});
  const h = l.quiz.find(q => q[0] == 1 && /Hauptstadt/.test(q[1])), stadt = l.szenen.find(x => x.t == 'karte');
  stadt.o ||= h ? h.slice(2, 6) : ['Bern', 'Zürich', 'Genf', 'Basel']; stadt.folge = dreh(stadt.o, i * 3 + (i >> 2)); stadt.frage ||= {PSE: 'Welche Stadt beansprucht Palästina als Hauptstadt?', LKA: 'Wie heißt der offizielle Regierungssitz?', ISR: 'Welche Stadt nennt Israel als seine Hauptstadt?', BOL: 'Welche Stadt ist laut Verfassung die Hauptstadt?'}[k] || (h && k != 'ZAF' ? 'Wie heißt die Hauptstadt?' : 'In welcher Stadt sitzt die Regierung?');
  l.quiz.push([2, `Was bedeutet „${s[2]}“?`, ...s[3], SATZ[KEYS[(i + 7) % KEYS.length]][3][0], `So sagt man es ${s[6] || (s[1].includes('sprich') || k == 'CHE' || k == 'LIE' ? 'im Dialekt' : 'im Original')}: ${s[0]}`]);
});

/* ---------- Schätzen: Regler von 500 bis 2 Milliarden, jede Verdopplung ist gleich weit ---------- */
const EINHEIT = {Menschen: 1, Tausend: 1e3, Millionen: 1e6, Milliarden: 1e9};
const reglerWert = t => +(500 * 4e6 ** (t / 1000)).toPrecision(2);
const inWorten = n => { const [e, f] = n >= 1e9 ? ['Milliarden', 1e9] : n >= 1e6 ? ['Millionen', 1e6] : n >= 1e3 ? ['Tausend', 1e3] : ['Menschen', 1]; const w = n / f; return [w.toLocaleString('de-DE', {maximumFractionDigits: 1}), w == 1 ? e.replace(/en$|arden$/, m => m == 'en' ? '' : 'arde') : e]; };
function urteil(tipp, z) {
  const echt = z.zahl * EINHEIT[z.einheit], v = tipp / echt, f = Math.max(v, 1 / v);
  return `<b>${f <= 1.15 ? 'Volltreffer!' : f <= 1.5 ? 'Richtig nah dran!' : f <= 3 ? 'Die Richtung stimmt.' : 'Ordentlich daneben!'}</b> Dein Tipp: ${inWorten(tipp).join(' ')}${f <= 1.15 ? '' : v > 1 ? ', also zu viel' : ', also zu wenig'}.`;
}
const offen = () => { const z = LAENDER[S.k].szenen[S.i]; return ['karte', 'menschen'].includes(z.t) && S.kl[S.i] == null; };

/* ---------- Vorlesen: nur wenn das Gerät eine passende Stimme hat ---------- */
const stimme = lang => { if (!lang || !window.speechSynthesis) return null; const g = s => s.toLowerCase().replace('_', '-'), a = speechSynthesis.getVoices(), w = g(lang), kurz = w.split('-')[0];
  return a.find(v => g(v.lang) == w) || a.find(v => g(v.lang).split('-')[0] == kurz) || (kurz == 'nb' && a.find(v => g(v.lang).split('-')[0] == 'no')) || null; };
function sprich(z) { const v = stimme(z.lang); if (!v) return; const u = new SpeechSynthesisUtterance(z.satz); u.voice = v; u.lang = v.lang; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); }
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { const z = S.v == 'tour' && LAENDER[S.k].szenen[S.i]; if (z && z.t == 'satz' && !app.querySelector('[data-do=sprich]')) zeige(true); });

/* ---------- Spielstand: sofort im Browser, dazu im Konto (Handy und Computer) ---------- */
let stand = {}, ablage = null;
const sauber = d => d && [1, 2, 3].includes(d.m) && /^\d{4}-\d\d-\d\d$/.test(d.d) ? {m: d.m, d: d.d} : null;
try { const roh = JSON.parse(localStorage.getItem('weltpass.v1') || '{}'); for (const k in roh) { const s = sauber(roh[k]); if (s) stand[k] = s; } } catch {}
const lokal = () => { try { localStorage.setItem('weltpass.v1', JSON.stringify(stand)); } catch {} };
let kette = Promise.resolve();
const hoch = k => { if (ablage) kette = kette.then(() => ablage.doc(k).set(stand[k])).catch(() => {}); };
function merke(k, m) {
  if (stand[k] && stand[k].m >= m) return;
  stand[k] = {m, d: stand[k]?.d || tagName()};
  lokal(); hoch(k);
}

/* ---------- Streak: jeder Tag mit bestandenem Quiz zählt, auch bei Wiederholungen ---------- */
const BLITZ = '_blitz', TAGE = '_tage', istTag = d => typeof d == 'string' && /^\d{4}-\d\d-\d\d$/.test(d);
let tage = new Set();
try { for (const d of JSON.parse(localStorage.getItem('weltpass.tage') || '[]')) if (istTag(d)) tage.add(d); } catch {}
function tagName(vor = 0) { const t = new Date(), z = n => String(n).padStart(2, '0'); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - vor); return `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}`; }
let rekord = 0;
try { rekord = Math.max(0, parseInt(localStorage.getItem('weltpass.blitz')) || 0); } catch {}
const rekordLokal = () => { try { localStorage.setItem('weltpass.blitz', rekord); } catch {} };
const rekordHoch = () => { if (ablage) kette = kette.then(() => ablage.doc(BLITZ).set({best: rekord})).catch(() => {}); };
const tageLokal = () => { try { localStorage.setItem('weltpass.tage', JSON.stringify([...tage].sort())); } catch {} };
const tageHoch = () => { if (ablage) kette = kette.then(() => ablage.doc(TAGE).set({tage: [...tage].sort()})).catch(() => {}); };
function merkeTag() { const d = tagName(); if (tage.has(d)) return; tage.add(d); tageLokal(); tageHoch(); melde(); }
function streak() {
  const alle = new Set([...tage, ...Object.values(stand).map(s => s.d)]), heute = alle.has(tagName());
  let n = 0; while (alle.has(tagName(n + (heute ? 0 : 1)))) n++;
  return {n, heute};
}
async function verbinde() {
  if (!window.claude?.use) return;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const id = db && user && await user.id(); if (!id) return;
  ablage = db.collection('data/users/' + id);
  ablage.onSnapshot(snap => {
    const da = {}; let neu = false, fern = new Set(), fernRekord = 0;
    snap.docs.forEach(x => { if (x.id == BLITZ) { fernRekord = +x.data()?.best || 0; return; } if (x.id == TAGE) { fern = new Set((x.data()?.tage || []).filter(istTag)); return; } const s = sauber(x.data()); if (!s) return; da[x.id] = s;
      if (!stand[x.id] || stand[x.id].m < s.m) { stand[x.id] = s; neu = true; } });
    for (const d of fern) if (!tage.has(d)) { tage.add(d); neu = true; }
    if (fernRekord > rekord) { rekord = fernRekord; rekordLokal(); neu = true; }
    if (neu) { lokal(); tageLokal(); if (HAUPT.includes(S.v)) zeige(true); }
    if (!snap.metadata?.fromCache) for (const k in stand) if (!da[k] || da[k].m < stand[k].m) hoch(k);
    if (!snap.metadata?.fromCache && [...tage].some(d => !fern.has(d))) tageHoch();
    if (!snap.metadata?.fromCache && rekord > fernRekord) rekordHoch();
  }, () => {});
}

/* ---------- Helfer ---------- */
const HAUPT = ['reise', 'karte', 'pass', 'sammlung'];
const los = s => { window.speechSynthesis?.cancel(); fenster.close(); S = {...S, ...s}; zeige(); };
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const datum = d => d.split('-').reverse().join('.');
const geschafft = () => Object.keys(stand).filter(k => LAENDER[k]).length;
const farben = k => `style="--f:${LAENDER[k].farbe};--t:${LAENDER[k].tinte}"`;
const flagge = k => `<div class="flagge">${FLAGGE[k]}</div>`;
const FLAMME = '<svg class="flamme" viewBox="0 0 40 48" aria-hidden="true"><path d="M21 1c2 9 15 15 15 29a16 16 0 0 1-32 0c0-8 5-11 6-18 4 2 6 5 6 9 5-5 6-12 5-20Z" fill="#ff7a2f"/><path d="M21 21c1 5 7 8 7 15a8 8 0 0 1-16 0c0-5 3-6 4-10 2 1 3 2 3 4 2-2 3-5 2-9Z" fill="#ffd83d"/></svg>';
const tageText = n => n == 1 ? '1 Tag' : `${n} Tage`;
function streakKarte() {
  const s = streak(), an = erinnertAn(), text = `${FLAMME}${tageText(s.n)} Streak`, sagt = `${tageText(s.n)} Streak, heute ${s.heute ? 'geschafft' : 'noch offen'}`, kl = `class="streak ${s.heute ? 'an' : ''}"`;
  return window.claude ? `<p ${kl} role="img" aria-label="${sagt}">${text}</p>`
    : `<button ${kl} data-do="erinnern" aria-label="${sagt}. Erinnerung ist ${an ? 'an' : 'aus'}">${text}<svg class="glocke ${an ? 'an' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4Z"/><path d="M10 22h4"/></svg></button>`;
}

/* ---------- Erinnerung: .github/workflows/erinnern.yml schickt abends eine Nachricht, wenn HEUTE nicht von heute ist ---------- */
const merk = (n, w) => { try { if (w === undefined) return localStorage.getItem('weltpass.' + n); w === null ? localStorage.removeItem('weltpass.' + n) : localStorage.setItem('weltpass.' + n, w); } catch {} };
const erinnertAn = () => !!merk('schluessel');
const github = (pfad, schluessel, o) => fetch(`https://api.github.com/repos/ACER9898/weltpass/actions/secrets/${pfad}`, {...o, cache: 'no-store', headers: {Authorization: `Bearer ${schluessel}`, Accept: 'application/vnd.github+json'}}).then(r => { if (!r.ok) throw r.status; return r; });
async function hinterlege(name, wert, schluessel) { // GitHub nimmt Geheimnisse nur versiegelt an
  const [{key, key_id}, {versiegle}] = await Promise.all([github('public-key', schluessel).then(r => r.json()), import('./siegel.js')]);
  await github(name, schluessel, {method: 'PUT', body: JSON.stringify({encrypted_value: versiegle(wert, key), key_id})});
}
async function melde() {
  const heute = tagName(), schluessel = merk('schluessel'); if (window.claude || !schluessel || !streak().heute || merk('gemeldet') == heute) return;
  try { await hinterlege('HEUTE', heute, schluessel); merk('gemeldet', heute); } catch (e) { if (e == 401) merk('schluessel', null); } // ohne Netz: nächster Versuch beim nächsten Öffnen
}
async function erinnereMich(schluessel) {
  if (await Notification.requestPermission() != 'granted') throw 'nein';
  await github('public-key', schluessel);
  const paar = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']), reg = await navigator.serviceWorker.ready;
  await (await reg.pushManager.getSubscription())?.unsubscribe();
  const abo = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: await crypto.subtle.exportKey('raw', paar.publicKey)});
  await hinterlege('ABO', JSON.stringify({endpoint: abo.endpoint, jwk: await crypto.subtle.exportKey('jwk', paar.privateKey)}), schluessel);
  merk('schluessel', schluessel); merk('gemeldet', null); melde();
  reg.showNotification('Weltpass', {body: 'Die Erinnerung ist an.', icon: 'symbol/192.png'});
}
function zeigeErinnerung(fehler = '') {
  const an = erinnertAn(), kann = 'PushManager' in window && 'Notification' in window;
  fenster.style.cssText = '--f:#ffb3c4;--t:#3a0a1b';
  fenster.innerHTML = `<div><button class="x" data-do="zu" aria-label="Schließen">×</button><h2 id="fenstertitel">Erinnerung</h2>${!kann ? '<p>Das klappt nur in der App: Lege Weltpass auf den Homebildschirm und öffne es über das Symbol.</p>'
    : an ? '<p>Hast du gegen 22 Uhr noch kein Land geschafft, bekommst du eine Nachricht.</p><button class="btn hell" data-do="erinnernAus">Ausschalten</button>'
    : `<p>Hast du gegen 22 Uhr noch kein Land geschafft, bekommst du eine Nachricht. Dafür braucht die App einmal einen Schlüssel von GitHub.</p><a class="btn hell" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=Weltpass&description=Erinnerung&target_name=ACER9898&expires_in=366&secrets=write">1. Schlüssel erstellen</a>
      <input class="suchfeld" id="schluessel" type="password" autocomplete="off" aria-label="Schlüssel von GitHub" placeholder="2. Schlüssel einfügen"><button class="btn" data-do="erinnernAn">3. Einschalten</button>`}<p role="alert"><b>${fehler}</b></p></div>`;
  if (!fenster.open) fenster.showModal();
}
// Der Stiefel schwebt, landet daneben (gute Wahl) oder mitten im Fettnäpfchen.
const napfBild = g => `<svg class="napf ${g == null ? '' : g == 0 ? 'gut-aus' : 'platsch'}" viewBox="0 0 220 130" role="img" aria-label="${g == null ? 'Ein Stiefel über einem Fettnäpfchen' : g == 0 ? 'Der Stiefel steht neben dem Fettnäpfchen' : 'Der Stiefel steht im Fettnäpfchen'}">
  <ellipse cx="110" cy="122" rx="104" ry="7" fill="var(--t)" opacity=".15"/><ellipse cx="78" cy="84" rx="54" ry="14" fill="#a83a1c"/><ellipse cx="78" cy="85" rx="46" ry="10" fill="#ffd34d"/>
  <g class="schuh"><path d="M58 4h34v44c10 8 30 6 34 22v10H56Z" fill="#2f6fd0"/><path d="M80 4h12v44c10 8 30 6 34 22v10H92c6-20-10-28-12-40Z" fill="#1c4794"/><path d="M54 78h74v9H54Z" fill="#1c1420"/><path d="M54 2h42v11H54Z" fill="#fff"/></g>
  <path d="M24 85c4 30 20 38 54 38s50-8 54-38c-18 14-90 14-108 0Z" fill="#d9552f"/><path d="M132 85c-4 30-20 38-54 38 26-8 36-20 38-31 7-2 12-4 16-7Z" fill="#a83a1c"/>
  ${g > 0 ? '<g class="spritzer" fill="#ffd34d"><path d="M26 74c-14-8-16-20-10-30 8 8 14 18 10 30ZM136 72c14-6 18-18 14-30-10 6-18 18-14 30ZM44 60c-8-12-6-22 2-30 4 10 6 20-2 30Z"/><circle cx="8" cy="70" r="5"/><circle cx="164" cy="62" r="6"/><circle cx="30" cy="22" r="4"/></g>' : ''}</svg>`;
const zahl = n => n.toLocaleString('de-DE');

function stempel(k, kl = '') {
  const l = LAENDER[k], s = stand[k], b = KARTEN[k].bb, g = Math.min(96 / (b[2] - b[0]), 66 / (b[3] - b[1])), i = KEYS.indexOf(k), rund = i % 2 == 0;
  const rahmen = rund ? '<circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="85" stroke-width="1.500"/>' : '<rect x="8" y="22" width="184" height="156" rx="12"/><rect x="14" y="28" width="172" height="144" rx="8" stroke-width="1.500"/>';
  return `<svg class="stempel ${kl}" viewBox="0 0 200 200" role="img" aria-label="Stempel ${l.n}, ${MED[s.m].n}, ${datum(s.d)}"><g transform="rotate(${[-7, 5, -4, 8, -6][i % 5]} 100 100)">
  <g fill="none" stroke="${l.stempel}" stroke-width="4">${rahmen}</g>
  <text x="100" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${Math.min(26, 245 / l.n.length).toFixed(1)}" fill="${l.stempel}">${l.n}</text>
  <path d="${KARTEN[k].sil}" fill="${l.stempel}" transform="translate(${100 - g * (b[0] + b[2]) / 2} ${100 - g * (b[1] + b[3]) / 2}) scale(${g})"/>
  <rect x="62" y="137" width="76" height="22" rx="11" fill="var(--${MED[s.m].n.toLowerCase()})"/><text x="100" y="153" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="600" font-size="14" fill="${s.m == 3 ? '#1c1420' : '#fff'}">${MED[s.m].n}</text>
  <text x="100" y="${rund ? 176 : 168}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="600" font-size="${rund ? 12 : 10}" fill="${l.stempel}">${datum(s.d)}</text></g></svg>`;
}

/* ---------- Souvenirs: gehören zum Stempel, deshalb kein eigener Speicher ---------- */
const andenken = k => `<svg class="andenken" viewBox="-4 -4 108 108" aria-hidden="true">${SOUVENIR[k][3]}</svg>`;

// Fenster über der Sammlung: schließen führt genau dorthin zurück, wo man war.
const fenster = document.body.appendChild(Object.assign(document.createElement('dialog'), {className: 'fenster'}));
// Klappfelder in Reisepass und Sammlung: anfangs zu, was offen ist, bleibt bis zum Beenden offen.
const aufgeklappt = new Set();
const klappfeld = (id, titel, zahl, inhalt) => `<details class="koll" data-klapp="${id}"${aufgeklappt.has(id) ? ' open' : ''}><summary><h2>${titel}</h2><span>${zahl}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></summary>${inhalt}</details>`;
// Reisepass und Sammlung teilen sich dieselben Kontinente in derselben Reihenfolge.
const inKontinent = c => KEYS.filter(k => kontinent(k) == c);
const jeKontinent = (art, inhalt) => Object.keys(SICHT).map(c => { const a = inKontinent(c); return klappfeld(art + c, c, `${a.filter(k => stand[k]).length} von ${a.length}`, inhalt(a)); }).join('');
app.addEventListener('click', e => {
  const d = e.target.closest('summary')?.parentElement; if (!d) return;
  e.preventDefault(); d.open = !d.open; aufgeklappt[d.open ? 'add' : 'delete'](d.dataset.klapp);
  const y = d.getBoundingClientRect().top - app.getBoundingClientRect().top; if (!d.open && y < 0) app.scrollTop += y - 12;
});
fenster.setAttribute('aria-labelledby', 'fenstertitel');
fenster.addEventListener('click', e => { if (e.target == fenster) fenster.close(); });
function zeigeSouvenir(k) {
  const s = SOUVENIR[k], l = LAENDER[k], da = stand[k];
  fenster.style.cssText = `--f:${l.farbe};--t:${l.tinte}`;
  fenster.innerHTML = `<div class="${da ? '' : 'fehlt'}"><button class="x" data-do="zu" aria-label="Schließen">×</button>${andenken(k)}<p>${l.n}</p>${da
    ? `<h2 id="fenstertitel">${s[1]}</h2><p>${ANDENKENTEXT[k]}</p><button class="btn" data-do="zu">Schließen</button>`
    : `<h2 id="fenstertitel">Noch nicht gefunden</h2><p>Hol dir den ersten Stempel, dann gehört dieses Souvenir dir.</p><div class="reihe"><button class="btn" data-tour="${k}">Hinreisen</button><button class="btn hell" data-do="zu">Schließen</button></div>`}</div>`;
  fenster.showModal();
}

/* ---------- Blitzrunde ---------- */
const kontinent = k => WELT.find(x => x.k == k)?.c, STADT = k => LAENDER[k].szenen.find(x => x.t == 'karte').o[0];
const OHNE_STADT = ['CHE', 'ZAF', 'MEX', 'LUX', 'SGP', 'ISR', 'BOL', 'PSE', 'PAN', 'LKA', 'MCO', 'VAT', 'GTM', 'AND', 'SMR', 'KWT', 'SLV', 'NRU', 'DJI', 'GNB', 'SWZ', 'BEN', 'STP', 'GNQ']; // kein klarer Hauptstadt-Fall oder zu leicht
function blitzFrage(b) {
  if (!b.stapel.length) b.stapel = mische(KEYS.filter(k => k != b.f?.k));
  const k = b.stapel.pop(), arten = OHNE_STADT.includes(k) ? ['flagge', 'umriss'] : ['flagge', 'umriss', Math.random() < .5 ? 'stadt' : 'wo'];
  const t = mische(arten.filter(a => a != b.f?.t))[0], rest = mische(KEYS.filter(x => x != k && !(t == 'stadt' && OHNE_STADT.includes(x))));
  const nah = rest.filter(x => kontinent(x) == kontinent(k)).slice(0, 2);
  b.f = {k, t, o: mische([k, ...nah, ...rest.filter(x => !nah.includes(x)).slice(0, 3 - nah.length)])}; b.a = null;
}
function blitzTakt() {
  const b = S.b, jetzt = Date.now(), dt = Math.min(300, jetzt - b.zuletzt); b.zuletzt = jetzt; b.rest -= dt; // im Hintergrund läuft die Zeit praktisch nicht weiter
  if (b.rest <= 0) { b.neu = b.p > rekord; if (b.neu) { rekord = b.p; rekordLokal(); rekordHoch(); } return los({v: 'blitzende'}); }
  if (b.a != null && (b.pause -= dt) <= 0) { blitzFrage(b); return zeige(true); }
  const s = document.getElementById('sek'); s.textContent = Math.ceil(b.rest / 1000); document.getElementById('zeit').style.width = b.rest / 600 + '%';
}

/* ---------- Ansichten ---------- */
const V = {
  reise: () => `<div class="start">${streakKarte()}<h1>Weltpass</h1>
    <svg class="globus" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#f0cf9a"><circle cx="100" cy="100" r="98" stroke-width="2.500"/><path d="${KARTEN.globus.netz}" stroke-width=".5" opacity=".6"/></g><path d="${KARTEN.globus.land}" fill="#f0cf9a"/></svg>
    <p class="stand">${geschafft() ? `${geschafft()} von ${KEYS.length} Ländern gestempelt` : `Dein Pass ist noch leer. ${KEYS.length} Länder warten auf dich.`}</p>
    <div class="wege">
      <button data-go="zufall"><svg viewBox="0 0 44 44"><rect x="7" y="7" width="30" height="30" rx="6"/><path d="M15 15h.01M29 15h.01M22 22h.01M15 29h.01M29 29h.01" stroke-width="5"/></svg><b>Zufallsland</b><span>Das Los wählt.</span></button>
      <button data-go="suche"><svg viewBox="0 0 44 44"><circle cx="19" cy="19" r="12"/><path d="M28 28l10 10"/></svg><b>Auswählen</b><span>Tippe ein Land ein.</span></button>
      <button data-go="blitz"><svg viewBox="0 0 44 44"><path d="M25 4 9 25h11l-3 15 18-22H23Z"/></svg><b>Blitzrunde</b><span>${rekord ? `Dein Rekord: ${rekord}` : '60 Sekunden, los!'}</span></button>
      <button data-do="detektiv"><svg viewBox="0 0 44 44"><path d="M8 24c0-22 28-22 28 0M3 25c12 6 26 6 38 0M12 15c6 3 14 3 20 0"/><path d="M13 34h7M24 34h7"/></svg><b>Detektiv</b><span>Errate das Land.</span></button>
    </div></div>`,

  zufall: () => `<div class="rad ${S.fest ? 'da' : ''}" ${S.k ? farben(S.k) : ''}><canvas id="erde" data-ueber aria-hidden="true"></canvas><p class="tipp" data-ueber>Tippen zum Überspringen</p>
    <div class="blattl"><p>Nächster Halt</p><div class="wer">${S.k ? flagge(S.k) : ''}<b id="los" aria-live="polite" style="--w:${S.k ? langesWort(S.k) : 8}">${S.k && S.fest ? LAENDER[S.k].n : ''}</b></div>
    <button class="btn" data-tour="${S.k}">Losreisen</button><div class="reihe"><button class="btn hell" data-go="zufall">Neu losen</button><button class="btn hell" data-go="reise">Zurück</button></div></div>
    <button class="btn hell raus" data-go="reise">Zurück</button></div>`,

  suche: () => `<div class="papier rosa"><div class="seite"><div class="kopf"><button class="x" data-go="reise" aria-label="Zurück">‹</button><h1>Wohin?</h1></div>
    <input class="suchfeld" id="suchfeld" type="search" placeholder="Land eingeben" aria-label="Land eingeben" autocomplete="off"><ul class="liste" id="treffer"></ul></div></div>`,

  detektiv: () => { const d = S.d, l = LAENDER[d.k], fertig = d.ok || d.weg.length >= 5;
    return `<div class="papier mint"><div class="seite"><div class="kopf"><button class="x" data-go="reise" aria-label="Zurück">‹</button><h1>Welches Land ist es?</h1></div>
    <ol class="hinw">${l.hinweise.slice(0, d.h).map((x, i) => `<li ${i == d.h - 1 ? 'class="auf"' : ''}>${x}</li>`).join('')}</ol>
    ${d.ok ? `<h2>Richtig, es ist ${l.n}!</h2><p>Du hast ${d.h == 1 ? 'nur einen Hinweis' : d.h + ' Hinweise'} gebraucht.</p><div class="reihe" style="margin-top:18px"><button class="btn" data-tour="${d.k}">Hinreisen</button><button class="btn hell" data-do="detektiv">Neues Rätsel</button></div>`
    : `<div class="antworten zwei">${d.o.map(n => `<button data-rate="${n}" ${d.weg.includes(n) ? 'disabled class="schlecht"' : ''}>${n}</button>`).join('')}</div>
    ${d.h < 5 ? `<button class="btn hell" data-do="hinweis">Noch ein Hinweis (${d.h} von 5)</button>` : ''}`}</div></div>`; },

  tour: () => { const l = LAENDER[S.k], z = l.szenen[S.i], letzte = S.i == l.szenen.length - 1, g = S.kl?.[S.i];
    let unten = `<h2>${z.h}</h2>`; const frage = ['klischee', 'wahr', 'satz', 'napf'].includes(z.t);
    const wahl = () => `<div class="wahlen">${z.folge.map(o => `<button class="btn hell" data-kl="${o}">${z.o[o]}</button>`).join('')}</div>`;
    if (z.t == 'karte') unten = g == null ? `<h2>${z.frage}</h2><div class="wahlen paar">${z.folge.map(o => `<button class="btn hell" data-kl="${o}">${z.o[o]}</button>`).join('')}</div>`
      : `<h2>${z.h}</h2><p>${g < 0 ? '' : g == 0 ? '<b>Richtig!</b> ' : `<b>Nicht ${z.o[g]}!</b> `}${z.p}</p>`;
    else if (z.t == 'menschen') unten = g == null ? `<h2>Wie viele Menschen leben hier?</h2><input class="regler" id="regler" type="range" min="0" max="1000" value="${S.tipp ?? 680}" aria-label="Einwohnerzahl schätzen"><p class="skala"><span>500</span><span>2 Milliarden</span></p>`
      : `<h2>${z.h}</h2><p>${urteil(g, z)} ${z.p}</p>`;
    else if (z.t == 'satz') unten = `<div class="spruch"><p class="satz ${z.satz.length > 24 ? 'lang' : ''}" lang="${z.lang || 'und'}">${z.satz}</p><p>${z.laut}</p>${stimme(z.lang) ? '<button class="ton" data-do="sprich" aria-label="Satz anhören"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9Z" fill="currentColor"/><path d="M17 8.500c2 2 2 5 0 7M19.500 6c3.500 3.500 3.500 8.500 0 12"/></svg>Anhören</button>' : ''}</div><p>Wörtlich: <b>„${z.wort}“</b></p>` + (g == null
      ? `<h2>Was ist gemeint?</h2>${wahl()}` : `<h2>${z.h}</h2><p><b>${g == 0 ? 'Erraten!' : 'Knapp daneben!'}</b> ${z.p}</p>`);
    else if (z.t == 'napf') unten = `${napfBild(g)}<p class="lage">${z.lage}</p>` + (g == null
      ? `<h2>Was machst du?</h2>${wahl()}` : `<h2>${z.h}</h2><p><b>${g == 0 ? 'Elegant gelöst!' : 'Platsch, Fettnäpfchen!'}</b> ${z.p}</p>`);
    else if (frage) unten = `<p class="satz">„${z.satz}“</p>` + (g == null
      ? `<h2>${z.t == 'wahr' ? 'Wahr oder erfunden?' : 'Klischee-Check: Was meinst du?'}</h2><div class="wahl3">${(z.t == 'wahr' ? ['Wahr', 'Erfunden'] : ['Stimmt', 'Teils, teils', 'Quatsch']).map((x, i) => `<button class="btn hell" data-kl="${i}">${x}</button>`).join('')}</div>`
      : `<h2>${z.h}</h2><p><b>${g == z.loesung ? 'Gut eingeschätzt!' : 'Überraschung!'}</b> ${z.p}</p>`);
    else if (z.punkte) unten += `<ul>${z.punkte.map(p => `<li><b>${p[0]}</b>${p[1]}</li>`).join('')}</ul>`;
    else unten += `<p>${z.p}</p>`;
    if (z.quelle && !offen()) unten += `<small>Quelle: ${z.quelle}</small>`;
    return `<section class="tour t-${z.t}" ${farben(S.k)}><div class="fort" role="img" aria-label="Schritt ${S.i + 1} von ${l.szenen.length}">${l.szenen.map((_, i) => `<i class="${i <= S.i ? 'an' : ''}"></i>`).join('')}<button class="x" data-go="${S.her || 'reise'}" aria-label="Rundgang beenden">×</button></div>
    ${frage ? '' : `<div class="buehne">${buehne(z, l)}</div>`}<div class="text auf">${unten}</div>
    <div class="weiter">${S.i ? '<button class="btn hell" data-schritt="-1">Zurück</button>' : ''}<button class="btn" data-schritt="1">${offen() ? (z.t == 'menschen' ? 'Tipp abgeben' : 'Auflösen') : letzte ? 'Zum Quiz' : 'Weiter'}</button></div></section>`; },

  stufe: () => `<div class="papier" ${farben(S.k)}><div class="seite"><div class="kopf"><button class="x" data-tour="${S.k}" aria-label="Zurück zum Rundgang">‹</button><h1>Quiz: ${LAENDER[S.k].n}</h1></div><p>Wie schwer soll es sein?</p>
    <div class="stufen">${[1, 2, 3].map(m => `<button data-quiz="${m}" style="--m:var(--${MED[m].n.toLowerCase()});${m == 3 ? 'color:#1c1420' : ''}"><strong>${MED[m].f}</strong><span><b>${MED[m].n}${stand[S.k]?.m >= m ? ' ✓' : ''}</b>${MED[m].t}. ${MED[m].ab} von ${MED[m].f} müssen stimmen.</span></button>`).join('')}</div></div></div>`,

  quiz: () => { const q = S.q, f = q.f[q.i], d = LAENDER[S.k].quiz[f.n], a = q.a[q.i];
    return `<div class="papier" ${farben(S.k)}><div class="seite"><div class="kopf"><div class="punkte" role="img" aria-label="Frage ${q.i + 1} von ${q.f.length}">${q.f.map((_, i) => `<i class="${q.a[i] == null ? (i == q.i ? 'a' : '') : q.a[i] == 0 ? 'j' : 'n'}"></i>`).join('')}</div><button class="x" data-go="reise" aria-label="Quiz abbrechen">×</button></div>
    <h2>${d[1]}</h2><div class="antworten">${f.o.map(o => `<button data-antwort="${o}" ${a != null ? 'disabled' : ''} class="${a != null && o == 0 ? 'gut' : a === o ? 'schlecht' : ''}">${d[2 + o]}</button>`).join('')}</div>
    ${a != null ? `<div class="auf" aria-live="polite"><h3>${a == 0 ? 'Richtig!' : 'Leider falsch.'}</h3><p style="margin:4px 0 16px">${d[6]}</p><button class="btn" id="naechste" data-do="naechste" style="width:100%">${q.i == q.f.length - 1 ? 'Ergebnis ansehen' : 'Nächste Frage'}</button></div>` : ''}</div></div>`; },

  ende: () => { const q = S.q, r = q.a.filter(x => x == 0).length, m = q.m, ok = r >= MED[m].ab, l = LAENDER[S.k];
    return `<div class="papier" ${farben(S.k)}><div class="seite ende">${ok ? `<h1>${l.n} ${['NLD', 'USA', 'PHL', 'ARE', 'MDV', 'SYC', 'BHS', 'ATG', 'KNA', 'VCT', 'TTO', 'MHL', 'SLB', 'COM'].includes(S.k) ? 'sind' : 'ist'} gestempelt!</h1><div class="gross">${stempel(S.k, 'schlag')}</div><p>${r} von ${q.f.length} richtig. Das Land leuchtet jetzt auf deiner Weltkarte.</p><p class="feuer">${FLAMME}<b>${tageText(streak().n)} Streak</b></p>${S.q.neu ? `<button class="fund auf" data-go="sammlung">${andenken(S.k)}<span><b>${SOUVENIR[S.k][1]}</b>${inKontinent(kontinent(S.k)).every(k => stand[k]) ? `Alle Souvenirs aus ${kontinent(S.k)} gefunden!` : 'Neues Souvenir für deine Sammlung.'}</span></button>` : ''}
      <div class="reihe"><button class="btn" data-go="karte" data-zoom="${S.k}">Auf der Karte ansehen</button>${stand[S.k].m < 3 ? `<button class="btn hell" data-quiz="${stand[S.k].m + 1}">${MED[stand[S.k].m + 1].n} versuchen</button>` : ''}<button class="btn hell" data-go="reise">Weiterreisen</button></div>`
      : `<h1>Fast! Noch kein Stempel.</h1><p>${r} von ${q.f.length} richtig, du brauchst ${MED[m].ab}. Du darfst es sofort nochmal versuchen.</p><div class="reihe"><button class="btn" data-quiz="${m}">Nochmal versuchen</button><button class="btn hell" data-tour="${S.k}">Rundgang wiederholen</button></div>`}</div></div>`; },

  pass: () => `<div class="papier rosa"><div class="seite"><h1>Reisepass</h1><p>${geschafft()} von ${WELT.filter(x => x.c).length} Ländern der Welt gestempelt. Tippe auf ein Feld, um hinzureisen.</p>
    ${jeKontinent('pass-', a => `<div class="visa">${a.map(k => stand[k] ? `<button data-tour="${k}" ${farben(k)}>${stempel(k)}</button>` : `<button class="leer" data-tour="${k}"><b${/\S{14}/.test(LAENDER[k].n) ? ' style="font-size:16px"' : ''}>${LAENDER[k].n}</b><span>Visum offen</span></button>`).join('')}</div>`)}</div></div>`,

  sammlung: () => `<div class="papier flieder"><div class="seite"><h1>Sammlung</h1><p>${geschafft()} von ${KEYS.length} Souvenirs. Jeder erste Stempel bringt eins mit, bei Gold glänzt es.</p>
    ${jeKontinent('samm-', a => `<div class="faecher">${a.map(k => stand[k] ? `<button data-souvenir="${k}" class="${stand[k].m == 3 ? 'glanz' : ''}">${andenken(k)}<b>${SOUVENIR[k][1]}</b><span>${SOUVENIR[k][2]}</span></button>` : `<button data-souvenir="${k}" class="fehlt" aria-label="Noch nicht gefunden: Souvenir aus ${LAENDER[k].n}">${andenken(k)}<b>?</b><span>${LAENDER[k].n}</span></button>`).join('')}</div>`)}</div></div>`,

  blitz: () => { const b = S.b; if (!b) return `<div class="papier gelb"><div class="seite ende"><div class="kopf" style="width:100%"><button class="x" data-go="reise" aria-label="Zurück">‹</button><h1>Blitzrunde</h1></div>
      <svg class="blitzbild" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="var(--hell)"/><path d="M58 10 24 56h22l-6 34 36-48H54Z" fill="var(--t)"/></svg>
      <h2>60 Sekunden, so viele wie möglich</h2><p>Erkenne Flaggen, Umrisse und Hauptstädte aus den ${KEYS.length} Ländern.</p>${rekord ? `<p class="feuer"><b>Rekord: ${rekord}</b></p>` : ''}<button class="btn" data-do="blitz" style="width:100%">Los geht’s</button></div></div>`;
    const {k, t, o} = b.f, B = KARTEN[k].bb, w = B[2] - B[0], h = B[3] - B[1], staedte = t == 'stadt';
    return `<div class="papier gelb"><div class="seite blitz"><div class="kopf"><b class="sek" id="sek">${Math.ceil(b.rest / 1000)}</b><div class="zeit"><i id="zeit" style="width:${b.rest / 600}%"></i></div><b class="pkt" aria-label="${b.p} richtig">${b.p} ✓</b><button class="x" data-go="reise" aria-label="Blitzrunde abbrechen">×</button></div>
      <h2>${{flagge: 'Wessen Flagge ist das?', umriss: 'Welches Land ist das?', stadt: 'Hauptstadt gesucht', wo: 'Wo ist das die Hauptstadt?'}[t]}</h2>
      <div class="blitzfeld">${t == 'flagge' ? flagge(k) : t == 'umriss' ? `<svg viewBox="${B[0] - w * .04} ${B[1] - h * .04} ${w * 1.08} ${h * 1.08}" role="img" aria-label="Umriss eines Landes"><path d="${KARTEN[k].sil}" fill="var(--t)"/></svg>` : `<strong>${staedte ? LAENDER[k].n : STADT(k)}</strong>`}</div>
      <div class="antworten">${o.map(x => `<button data-blitz="${x}" ${b.a ? 'disabled' : ''} class="${b.a && x == k ? 'gut' : b.a == x ? 'schlecht' : ''}">${staedte ? STADT(x) : LAENDER[x].n}</button>`).join('')}</div></div></div>`; },

  blitzende: () => { const b = S.b, weg = [...new Set(b.falsch)].slice(0, 6);
    return `<div class="papier gelb"><div class="seite ende"><h1>${b.neu ? 'Neuer Rekord!' : 'Zeit ist um!'}</h1><p class="riesig ${b.neu ? 'schlag' : ''}"><b>${b.p}</b>Treffer von ${b.p + b.falsch.length}</p>${b.neu ? '' : `<p>Dein Rekord: ${rekord}</p>`}
      <div class="reihe"><button class="btn" data-do="blitz">Nochmal</button><button class="btn hell" data-go="reise">Fertig</button></div>
      ${weg.length ? `<h3>Das waren sie</h3><div class="verpasst">${weg.map(k => `<button data-tour="${k}">${flagge(k)}<span><b>${LAENDER[k].n}</b>${STADT(k)}</span></button>`).join('')}</div>` : ''}</div></div>`; },

  karte: () => { const alle = WELT.filter(x => x.c), hat = m => KEYS.filter(k => stand[k]?.m == m).length;
    return `<div class="weltseite"><div class="welt" id="welt"><canvas id="kugel" role="img" aria-label="Weltkugel. Ziehen zum Drehen, antippen zum Auswählen."></canvas>
    <div class="zoom"><button data-z="1.7" aria-label="Näher">+</button><button data-z=".6" aria-label="Weiter weg">−</button><button data-z="0" aria-label="Ganze Welt"><svg viewBox="0 0 24 24" width="24" style="margin:auto" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg></button></div><div id="info"></div></div>
    <div class="weltinfo"><h1>${geschafft()} von ${alle.length} Ländern</h1><div class="schluessel"><span style="--f:var(--offen)">noch offen</span>${[1, 2, 3].map(m => `<span style="--f:var(--${MED[m].n.toLowerCase()})">${MED[m].n} ${hat(m)}</span>`).join('')}</div>
    <div class="kont">${Object.keys(SICHT).map(c => { const a = alle.filter(x => x.c == c), h = a.filter(x => stand[x.k]).length; return `<button data-kont="${c}"><span>${c}</span><i style="--w:${100 * h / a.length}%"></i><em>${h} / ${a.length}</em></button>`; }).join('')}</div></div></div>`; }
};

/* ---------- Bühnenbilder im Rundgang ---------- */
function buehne(z, l) {
  const K = KARTEN[S.k];
  if (['bild', 'braeuche', 'fakten'].includes(z.t)) return BILD[S.k];
  if (z.t == 'essen') return ESSEN[S.k];
  if (z.t == 'tickt') return `<div class="plakat">${flagge(S.k)}</div>`;
  if (z.t == 'staunen') return `<div class="plakat auf"><b>${z.wort}</b></div>`;
  if (z.t == 'sprache') return `<div class="blasen">${z.worte.map((w, i) => `<div class="auf" style="animation-delay:${i * .15}s"><b>${w[0]}</b>${w[1]}</div>`).join('')}</div>`;
  if (z.t == 'karte') return `<svg class="landkarte" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Karte von ${l.n}">${K.nb.map(n => `<path class="nb" d="${n.d}"/>`).join('')}<path class="ich" d="${K.me}"/>${K.line ? `<path class="kreis" d="${K.line.d}"/>` : ''}
    ${offen() ? K.cities.map(c => `<circle cx="${c.x}" cy="${c.y}" r="7" fill="${l.tinte}" stroke="#fff" stroke-width="2.500"/>`).join('') : K.cities.map(c => { const re = c.li || c.n == 'São Paulo' || c.x > 270 && c.n != 'Rio de Janeiro'; return `<circle cx="${c.x}" cy="${c.y}" r="${c.cap ? 7 : 4}" fill="${c.cap ? '#e5143c' : l.tinte}" stroke="#fff" stroke-width="2" ${c.cap ? 'class="pin"' : ''}/><text class="ort" x="${c.x + (re ? -11 : 11)}" y="${c.y + 5}" text-anchor="${re ? 'end' : 'start'}" ${c.cap ? 'style="font-size:19px;font-weight:700"' : ''}>${c.n}</text>`; }).join('')}
    ${K.nb.filter(n => n.a > 3600 && n.x > 45 && n.x < 355 && n.y > 75 && n.y < 330).map(n => `<text class="nbn" x="${n.x}" y="${n.y}">${n.n}</text>`).join('')}</svg>`;
  if (z.t == 'groesse') { const B = KARTEN[z.mit], a = K.bb, b = B.bb, wa = a[2] - a[0], wb = b[2] - b[0], h = Math.max(a[3] - a[1], b[3] - b[1]), lu = (wa + wb) * .14, W = wa + wb + lu, f = Math.max(W, h) / 100;
    const X = Math.max(W, 60 * f), mitte = h / 2, form = (M, x, fill, n, w) => `<path d="${M.sil}" fill="${fill}" transform="translate(${x - M.bb[0]} ${mitte - (M.bb[1] + M.bb[3]) / 2})"/><text x="${x + w / 2}" y="${h + 9 * f}" text-anchor="middle" style="font-size:${5.5 * f}px" fill="${l.tinte}">${n}</text>`;
    return `<svg class="vergleich" viewBox="${-14 * f} ${-16 * f} ${X + 28 * f} ${h + 30 * f}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Größenvergleich ${l.n} und ${LAENDER[z.mit].n}">${form(K, 0, '#fff', l.kurz || l.n, wa)}${form(B, wa + lu, l.tinte, LAENDER[z.mit].n, wb)}</svg>`; }
  if (z.t == 'menschen') { const s = Math.ceil(Math.sqrt(z.dichte)), g = 100 / s; let p = '';
    for (let i = 0; i < z.dichte; i++) { const c = z.dichte < 5 ? [[25, 30], [70, 22], [38, 74], [80, 66]][i] : [(i % s + .5) * g, ((i / s | 0) + .5) * g]; p += `<circle cx="${c[0]}" cy="${c[1]}" r="${Math.min(g * .32, 4)}"/>`; }
    const w = inWorten(reglerWert(S.tipp ?? 680));
    return `<div class="dichte"><div>${offen() ? `<strong id="tipp">${w[0]}</strong><span id="tippe">${w[1]}</span>` : `<strong data-bis="${z.zahl}">${zahl(z.zahl)}</strong>${z.einheit}`}</div><svg viewBox="-3 -3 106 122" role="img" aria-label="${z.dichte} Menschen pro Quadratkilometer"><rect x="-2" y="-2" width="104" height="104" rx="5" fill="#fff" opacity=".45"/><g fill="${l.tinte}">${p}</g><text x="50" y="114" text-anchor="middle" font-size="8.500" font-weight="600" fill="${l.tinte}">${z.dichte} pro km²</text></svg></div>`; }
}

/* ---------- Zeichnen ---------- */
let uhr = 0;
function zeige(still) {
  clearInterval(uhr);
  const v = S.v; tabs.hidden = !HAUPT.includes(v);
  tabs.querySelectorAll('button').forEach(b => b.dataset.go == v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  app.innerHTML = V[v]();
  if (!still) { app.scrollTop = 0; app.focus({preventScroll: true}); }
  Erde.halt(); if (v == 'karte') karteAn();
  if (v == 'suche') { const f = document.getElementById('suchfeld'); f.value = S.s || ''; f.oninput = () => { S.s = f.value; suche(); }; suche(); f.focus(); }
  if (v == 'zufall') S.fest ? zufallAn() : lose();
  if (v == 'blitz' && S.b) { S.b.zuletzt = Date.now(); uhr = setInterval(blitzTakt, 100); }
  const reg = document.getElementById('regler');
  if (reg) reg.oninput = () => { S.tipp = +reg.value; const w = inWorten(reglerWert(S.tipp)); document.getElementById('tipp').textContent = w[0]; document.getElementById('tippe').textContent = w[1]; reg.setAttribute('aria-valuetext', w.join(' ')); };
  reg?.setAttribute('aria-valuetext', inWorten(reglerWert(+reg.value)).join(' '));
  if (v == 'quiz') document.getElementById('naechste')?.focus();
  const z = app.querySelector('[data-bis]');
  if (z && !ruhig.matches) { const bis = +z.dataset.bis, dez = bis % 1 ? 1 : 0; let n = 0; uhr = setInterval(() => { n++; const t = 1 - (1 - n / 28) ** 3; z.textContent = (bis * t).toLocaleString('de-DE', {minimumFractionDigits: dez, maximumFractionDigits: dez}); if (n >= 28) clearInterval(uhr); }, 30); }
}
const glatt = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function suche() {
  const t = glatt(S.s || '').trim(), a = WELT.filter(x => x.c && glatt(x.n).includes(t)).sort((x, y) => !!LAENDER[y.k] - !!LAENDER[x.k]);
  document.getElementById('treffer').innerHTML = a.map(x => LAENDER[x.k] ? `<li><button class="da" data-tour="${x.k}"><b>${x.n}</b><span>${stand[x.k] ? MED[stand[x.k].m].n + ', nochmal reisen' : 'Losreisen'}</span></button></li>` : `<li><button class="bald" disabled><b>${x.n}</b><span>kommt noch</span></button></li>`).join('') || '<li>Kein Land gefunden. Prüfe die Schreibweise.</li>';
}
// Erst Länder ohne Stempel, danach die ohne Gold, zuletzt alle.
function vorrat() { const a = KEYS.filter(k => !stand[k]), b = KEYS.filter(k => stand[k]?.m < 3); return a.length ? a : b.length ? b : KEYS; }
const ziehe = alt => { const v = vorrat(), o = v.filter(k => k != alt); return mische(o.length ? o : v)[0]; };
// Die Erde dreht sich, hält beim gezogenen Land und zeigt erst dann den Namen.
function lose() { S.k = ziehe(S.k); zufallAn(); }
function losDa() { if (S.v != 'zufall') return; S.fest = true; const r = app.querySelector('.rad'); r.style.cssText = `--f:${LAENDER[S.k].farbe};--t:${LAENDER[S.k].tinte}`;
  r.querySelector('.wer .flagge')?.remove(); r.querySelector('.wer').insertAdjacentHTML('afterbegin', flagge(S.k)); r.querySelector('[data-tour]').dataset.tour = S.k; r.classList.add('da'); const b = document.getElementById('los'); b.textContent = LAENDER[S.k].n; b.style.setProperty('--w', langesWort(S.k)); }
const langesWort = k => Math.max(8, ...LAENDER[k].n.split(' ').map(x => x.length));
function zufallAn() { const cv = document.getElementById('erde'), k = S.k, noch = () => cv.isConnected && S.v == 'zufall' && S.k == k;
  const ende = () => { Erde.fertig(cv, k); if (!S.fest) losDa(); };
  if (Erde.da()) return S.fest || ruhig.matches ? ende() : Erde.dreh(cv, k, losDa);
  Erde.lade().then(() => { if (noch()) S.fest || ruhig.matches ? ende() : Erde.dreh(cv, k, losDa); }, () => { if (noch() && !S.fest) losDa(); }); }

/* ---------- Weltkarte: Kugel zum Drehen, Zoomen und Antippen ---------- */
let kugel = null;
function karteAn() {
  const cv = document.getElementById('kugel'), info = document.getElementById('info'), ziel = S.zoom; S.zoom = null; kugel = null;
  if (!Erde.da()) { Erde.lade().then(() => { if (cv.isConnected) { S.zoom = ziel; karteAn(); } }, () => { if (cv.isConnected) info.innerHTML = '<div class="infokarte"><p>Die Weltkugel konnte nicht geladen werden. Bitte lade die Seite neu.</p></div>'; }); return; }
  const stil = getComputedStyle(cv), F = ['offen', 'bronze', 'silber', 'gold', 'rest'].map(n => stil.getPropertyValue('--' + n).trim());
  const gewaehlt = k => { const x = WELT.find(e => e.k == k);
    info.innerHTML = !k ? '' : `<div class="infokarte auf"><div>${x ? `<h3>${x.n}</h3><p>${x.c}${stand[k] ? `, ${MED[stand[k].m].n} seit ${datum(stand[k].d)}` : ', noch offen'}</p>` : `<p>Dieses Gebiet zählt hier nicht zu den ${WELT.length} Ländern.</p>`}</div>${x ? `<button class="btn" data-tour="${k}">${stand[k] ? 'Nochmal' : 'Losreisen'}</button>` : ''}</div>`; };
  kugel = Erde.kugel(cv, {farbe: k => k == '_' ? F[4] : F[stand[k]?.m || 0], gewaehlt, ziel});
  app.querySelectorAll('[data-z]').forEach(b => b.onclick = () => +b.dataset.z ? kugel.zoom(+b.dataset.z) : kugel.welt());
  app.querySelectorAll('[data-kont]').forEach(b => b.onclick = () => { kugel.flug(...SICHT[b.dataset.kont]); app.scrollTop = 0; });
}
addEventListener('resize', () => { if (S.v == 'karte') kugel?.neu(); if (S.v == 'zufall' && S.fest) zufallAn(); });

/* ---------- Spielzüge ---------- */
function quizStart(m) {
  const q = LAENDER[S.k].quiz, nr = s => mische(q.map((f, n) => [f[0], n]).filter(f => f[0] == s).map(f => f[1]));
  const n = m == 1 ? nr(1).slice(0, 3) : m == 2 ? [...nr(1).slice(0, 2), ...nr(2).slice(0, 3)] : [...nr(2).slice(0, 3), ...nr(3).slice(0, 4)];
  los({v: 'quiz', q: {m, i: 0, a: [], f: n.map(n => ({n, o: mische([0, 1, 2, 3])}))}});
}
function schritt(n) { const i = S.i + n; if (i < 0) return;
  if (n > 0 && offen()) { S.kl[S.i] = LAENDER[S.k].szenen[S.i].t == 'menschen' ? reglerWert(S.tipp ?? 680) : -1; return zeige(); }
  i >= LAENDER[S.k].szenen.length ? los({v: 'stufe'}) : los({i}); }
const TUN = {
  sprich() { sprich(LAENDER[S.k].szenen[S.i]); },
  detektiv() { const k = ziehe(S.d?.k); los({v: 'detektiv', d: {k, h: 1, weg: [], ok: false, o: mische([LAENDER[k].n, ...LAENDER[k].andere])}}); },
  zu() { fenster.close(); },
  erinnern() { zeigeErinnerung(); },
  async erinnernAn() {
    const f = document.getElementById('schluessel'), b = fenster.querySelector('[data-do=erinnernAn]'), w = f.value.trim(); if (!/^[\w-]+$/.test(w)) return zeigeErinnerung('Füge zuerst den Schlüssel ein.');
    b.disabled = true; b.textContent = 'Moment …';
    try { await erinnereMich(w); zeigeErinnerung(); zeige(true); }
    catch (e) { zeigeErinnerung(e == 'nein' ? 'Mitteilungen sind nicht erlaubt. Du kannst sie in den iPhone-Einstellungen unter „Mitteilungen“ bei Weltpass einschalten.' : e == 401 ? 'GitHub kennt diesen Schlüssel nicht. Kopiere ihn bitte noch einmal.' : e == 403 || e == 404 ? 'Dem Schlüssel fehlt die Erlaubnis. Wähle beim Erstellen das Projekt „weltpass“ und bei „Secrets“ „Read and write“.' : 'Das hat nicht geklappt. Prüfe dein Internet und versuche es noch einmal.'); }
  },
  async erinnernAus() {
    try { await github('ABO', merk('schluessel'), {method: 'DELETE'}); } catch (e) { if (![401, 403, 404].includes(e)) return zeigeErinnerung('Das hat nicht geklappt. Prüfe dein Internet und versuche es noch einmal.'); }
    merk('schluessel', null); navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(a => a?.unsubscribe()).catch(() => {}); zeigeErinnerung(); zeige(true);
  },
  blitz() { const b = {rest: 60000, p: 0, falsch: [], stapel: [], a: null}; blitzFrage(b); los({v: 'blitz', b}); },
  hinweis() { S.d.h++; zeige(true); },
  naechste() { const q = S.q; if (++q.i < q.f.length) return zeige(); if (q.a.filter(x => x == 0).length >= MED[q.m].ab) { q.neu = !stand[S.k]; merke(S.k, q.m); merkeTag(); if (q.neu) aufgeklappt.add('samm-' + kontinent(S.k)); } los({v: 'ende'}); }
};
document.addEventListener('click', e => {
  if (S.v == 'zufall' && !S.fest && e.target.closest('[data-ueber]')) { Erde.fertig(document.getElementById('erde'), S.k); return losDa(); }
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.go) los({v: d.go, fest: false, b: null, zoom: d.zoom || null});
  else if (d.tour) los({v: 'tour', her: HAUPT.includes(S.v) ? S.v : ['stufe', 'ende'].includes(S.v) ? S.her : 'reise', k: d.tour, i: 0, kl: {}, tipp: null});
  else if (d.souvenir) zeigeSouvenir(d.souvenir);
  else if (d.schritt) schritt(+d.schritt);
  else if (d.kl) { S.kl[S.i] = +d.kl; zeige(); }
  else if (d.quiz) quizStart(+d.quiz);
  else if (d.antwort) { S.q.a[S.q.i] = +d.antwort; zeige(true); }
  else if (d.blitz) { const b = S.b; if (b.a) return; b.a = d.blitz; if (b.a == b.f.k) b.p++; else b.falsch.push(b.f.k); b.pause = b.a == b.f.k ? 300 : 1200; zeige(true); }
  else if (d.rate) { const r = S.d; if (d.rate == LAENDER[r.k].n) r.ok = true; else { r.weg.push(d.rate); r.h = Math.min(5, r.h + 1); } zeige(true); }
  else if (d.do) TUN[d.do]();
});
addEventListener('keydown', e => { if (S.v != 'tour' || e.target.matches?.('input')) return; if (e.key == 'ArrowRight') schritt(1); if (e.key == 'ArrowLeft') schritt(-1); });
let wx = null, wy = 0;
app.addEventListener('touchstart', e => { wx = S.v == 'tour' && e.touches.length == 1 && !e.target.closest?.('input') ? e.touches[0].clientX : null; wy = e.touches[0].clientY; }, {passive: true});
app.addEventListener('touchend', e => { if (wx == null || S.v != 'tour') return; const dx = e.changedTouches[0].clientX - wx, dy = e.changedTouches[0].clientY - wy; wx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) schritt(dx < 0 ? 1 : -1); });

document.addEventListener('visibilitychange', () => { if (document.hidden) return; melde(); if (S.v == 'reise') zeige(true); });

/* ---------- Start ---------- */
window.claude?.hot?.snapshot?.(() => S);
async function start(alt) {
  try { [WELT, KARTEN] = await Promise.all(['welt.json', 'karten.json'].map(u => fetch(u).then(r => { if (!r.ok) throw r.status; return r.json(); }))); }
  catch { app.innerHTML = '<p class="laedt">Die Karten konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; return; }
  if (alt?.v && V[alt.v]) S = alt;
  zeige(); melde(); verbinde().catch(() => {}); setTimeout(() => Erde.lade().catch(() => {}), 1200);
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
