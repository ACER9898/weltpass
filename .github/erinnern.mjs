// Schickt die Abend-Erinnerung, wenn die App für heute noch kein Land gemeldet hat.
// ABO und HEUTE legt die App selbst als Geheimnisse an (app.js, Abschnitt Erinnerung).
import {createPrivateKey, createPublicKey, sign} from 'node:crypto';

const {ABO, HEUTE, PROBE} = process.env;
if (!ABO) { console.log('Erinnerung ist nicht eingeschaltet.'); process.exit(); }

const berlin = new Date().toLocaleString('sv', {timeZone: 'Europe/Berlin'}); // 2027-01-31 21:53:00
if (PROBE != 'true') {
  if (berlin.startsWith(HEUTE || '-')) { console.log('Heute schon geschafft.'); process.exit(); }
  if (+berlin.slice(11, 13) < 12) { console.log('GitHub war zu spät dran, der Tag ist vorbei.'); process.exit(); }
}

const {endpoint, jwk} = JSON.parse(ABO), b64 = x => Buffer.from(x).toString('base64url');
const key = createPrivateKey({key: jwk, format: 'jwk'}), {x, y} = createPublicKey(key).export({format: 'jwk'});
const oeffentlich = b64(Buffer.concat([Buffer.of(4), Buffer.from(x, 'base64url'), Buffer.from(y, 'base64url')]));
const kopf = `${b64('{"typ":"JWT","alg":"ES256"}')}.${b64(JSON.stringify({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: 'https://acer9898.github.io/weltpass/'}))}`;
const jwt = `${kopf}.${b64(sign('sha256', Buffer.from(kopf), {key, dsaEncoding: 'ieee-p1363'}))}`;

// Ohne Inhalt: Den Text kennt sw.js. Nach zwei Stunden verfällt die Nachricht.
const r = await fetch(endpoint, {method: 'POST', headers: {Authorization: `vapid t=${jwt}, k=${oeffentlich}`, TTL: '7200', Urgency: 'high'}});
console.log('Antwort:', r.status);
if (!r.ok) { console.log(await r.text()); process.exit(1); } // GitHub meldet den Fehler per E-Mail
