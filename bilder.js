// Gezeichnete Szenen (400 x 300): je Land eine Landschaft, ein Essen, eine Flagge.
const rep = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const svg = (b, l, inhalt) => `<svg viewBox="${b}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${l}">${inhalt}</svg>`;
const teller = (tisch, inhalt) => `<rect width="400" height="300" fill="${tisch}"/><path d="M0 225H400V300H0Z" fill="#000" opacity=".12"/>${inhalt}`;
const schale = (f, f2, inhalt) => `<ellipse cx="212" cy="262" rx="120" ry="16" fill="#000" opacity=".25"/>
  <path d="M75 140C78 215 135 260 200 260S322 215 325 140Z" fill="${f}"/><path d="M325 140C322 215 265 260 200 260C262 240 285 195 288 140Z" fill="${f2}"/>
  <ellipse cx="200" cy="140" rx="125" ry="40" fill="${f}"/>${inhalt}`;

const BILD = {
DEU: svg('0 0 400 300', 'Brandenburger Tor in Berlin', `
  <defs><linearGradient id="d1" x2="0" y2="1"><stop stop-color="#ffb52e"/><stop offset="1" stop-color="#ffe9a6"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#d1)"/><circle cx="318" cy="78" r="34" fill="#fff6d8"/>
  <path d="M0 215V170h30v-14h26v20h22v-34h8v34h22v39ZM300 215v-52h24v14h20v-30l8-14 8 14v30h40v38Z" fill="#e39a2b" opacity=".6"/>
  <path d="M0 212H400V300H0Z" fill="#c98a35"/><path d="M95 232H400V300H190Z" fill="#a96a20" opacity=".55"/>
  <g fill="#f3dfb5"><path d="M92 96H308V120H92ZM104 80H296V96H104ZM84 120H316V132H84Z"/>${rep(6, i => `<path d="M${96 + i * 38}.5 132h17v86h-17Z"/>`)}<path d="M84 216H316V228H84Z"/></g>
  <g fill="#b98947">${rep(6, i => `<path d="M${107 + i * 38} 132h6.500v84h-6.500Z"/>`)}<path d="M92 114H308V120H92ZM84 128H316V132H84Z"/></g>
  <path d="M150 104h100" stroke="#b98947" stroke-width="3" stroke-dasharray="10 6"/>
  <g fill="#3d7a68"><path d="M176 80v-6h48v6ZM196 74V52h8v22Z"/><circle cx="200" cy="48" r="4.500"/><path d="M204 60l10-24 2 .8-8 26Z"/><path d="M180 74c-2-9 0-15 5-17l-2-5 7 4c2 6 1 12 0 18ZM166 76c-2-9 0-15 5-17l-2-5 7 4c2 6 1 12 0 18Z"/><path d="M220 74c2-9 0-15-5-17l2-5-7 4c-2 6-1 12 0 18ZM234 76c2-9 0-15-5-17l2-5-7 4c-2 6-1 12 0 18Z"/></g>
  ${rep(7, i => `<g transform="translate(${60 + i * 47} ${244 + (i % 3) * 12})"><circle r="4" cy="-20" fill="#5a3412"/><path d="M-5 0l1-15h8l1 15Z" fill="${['#1b3fae', '#c01834', '#1c1420'][i % 3]}"/></g>`)}`),
JPN: svg('0 0 400 300', 'Der Fuji mit einem roten Torii im Wasser', `
  <defs><linearGradient id="j1" x2="0" y2="1"><stop stop-color="#ff8fa6"/><stop offset="1" stop-color="#ffe3dc"/></linearGradient><linearGradient id="j2" x2="0" y2="1"><stop stop-color="#7f8fd6"/><stop offset="1" stop-color="#3d4c9c"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#j1)"/><circle cx="92" cy="84" r="38" fill="#e8233f"/>
  <path d="M40 212C130 185 178 92 205 74h42c26 20 74 112 160 138Z" fill="#6474c4"/><path d="M247 74c26 20 74 112 160 138H262c12-50 0-90-15-138Z" fill="#4a58a6"/>
  <path d="M205 74h42c13 10 28 34 44 60l-16-8-12 16-16-18-14 20-15-20-14 14-11-12-20 12c14-26 22-52 32-64Z" fill="#fff"/><path d="M247 74c13 10 28 34 44 60l-16-8-12 16-10-11Z" fill="#cfd6f5"/>
  <path d="M0 206c60-14 90-4 140 0s180-8 260 0v94H0Z" fill="url(#j2)"/><g stroke="#aab6ef" stroke-width="3" stroke-linecap="round"><path d="M30 236h60M250 228h90M320 262h50M40 274h36M180 284h70"/></g>
  <g fill="#d3202f"><path d="M88 132c50 10 134 10 184 0l4 16c-56 9-136 9-192 0ZM100 170h160v11H100Z"/><path d="M118 146h15l-4 126h-17ZM227 146h15l6 126h-17Z"/><path d="M174 148h12v24h-12Z"/></g>
  <path d="M88 132c50 10 134 10 184 0l1 5c-50 9-136 9-186 0Z" fill="#40131b"/><path d="M127 146h6l-4 126h-7ZM236 146h6l6 126h-7Z" fill="#8f1020"/>
  <path d="M400 10C350 22 318 20 290 44" stroke="#5b2a2f" stroke-width="7" fill="none"/>${rep(16, i => `<circle cx="${290 + (i * 37) % 112}" cy="${18 + (i * 23) % 44}" r="${8 + i % 3 * 2}" fill="${i % 2 ? '#ffd3dd' : '#fff0f3'}"/>`)}`),
BRA: svg('0 0 400 300', 'Zuckerhut und Christusstatue in Rio de Janeiro', `
  <defs><linearGradient id="b1" x2="0" y2="1"><stop stop-color="#1fb5e8"/><stop offset="1" stop-color="#ffe98a"/></linearGradient><linearGradient id="b2" x2="0" y2="1"><stop stop-color="#1c9ad0"/><stop offset="1" stop-color="#0a5f9c"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#b1)"/><circle cx="205" cy="128" r="32" fill="#fff5bd"/>
  <path d="M0 190c50-50 70-20 120-36s80 20 130 12 90-34 150-8v60H0Z" fill="#6cb8a0"/>
  <path d="M0 200H400V300H0Z" fill="url(#b2)"/>
  <path d="M232 206c14-26 26-28 34-60 8-34 18-56 38-56 24 0 32 34 40 66 6 26 20 34 34 50Z" fill="#2d7a55"/><path d="M304 90c24 0 32 34 40 66 6 26 20 34 34 50h-66c10-44 8-80-8-116Z" fill="#1c5a3e"/>
  <path d="M0 300V160C30 150 52 118 80 112c26 4 44 44 78 70 20 16 40 22 56 40-30 30-90 60-120 78Z" fill="#0f8a50"/><path d="M80 112c26 4 44 44 78 70 20 16 40 22 56 40-30 30-90 60-120 78 20-70 6-130-14-188Z" fill="#086238"/>
  <g fill="#fffdf2"><path d="M70 104h20v10H70ZM74 60h12l5 46H69ZM40 56h80v8l-34 5H74l-34-5Z"/><circle cx="80" cy="49" r="7.500"/></g><path d="M82 60h4l5 46h-9Z" fill="#c9d6c5"/>
  <path d="M190 252h52l-9 12h-34ZM214 212v38h-24Z" fill="#fff"/><path d="M218 218v32h20Z" fill="#ffd21f"/>
  <path d="M352 300c4-40 2-62-10-88" stroke="#5a3a17" stroke-width="9" fill="none"/><g fill="#0b6b3a"><path d="M342 212c-20-24-44-22-58-6 20-6 38-2 58 6ZM342 212c4-28 26-38 46-30-20 4-34 14-46 30ZM342 212c-14 0-34 12-36 34 10-16 22-24 36-34ZM342 212c22-2 42 8 46 30-14-18-28-24-46-30ZM342 212c-8-26-22-34-34-34 14 8 24 18 34 34Z"/></g>`),
KEN: svg('0 0 400 300', 'Giraffen und eine Akazie in der Savanne vor dem Mount Kenya', `
  <defs><linearGradient id="k1" x2="0" y2="1"><stop stop-color="#e8421f"/><stop offset="1" stop-color="#ffd257"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#k1)"/><circle cx="238" cy="150" r="52" fill="#fff0a8"/>
  <path d="M0 206c60-16 90-60 118-82l10 8 10-16 12 18c30 24 70 60 130 72Z" fill="#c95a3a"/><path d="M118 124l10 8 10-16 12 18-9 8-8-5-9 6Z" fill="#ffe9d6"/>
  <path d="M0 200c80-12 300-8 400 2v98H0Z" fill="#d98a24"/><path d="M0 236c120-20 280-8 400 6v58H0Z" fill="#8f4a10"/>
  <g fill="#2f1408"><path d="M306 262c4-50 0-70-14-104l8-3 13 38 16-42 7 3-18 54c-2 20 0 38 4 54Z"/><path d="M222 146c8-22 40-20 52-30 20-10 60-6 74 6 24-2 48 10 50 24-40 8-130 10-176 0Z"/></g><path d="M222 146c40 6 130 6 176 0-2-5-6-9-11-13-50 10-110 10-160 4Z" fill="#5a5a14"/>
  ${[[72, 262, 1], [150, 254, .68]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0l3-52c-2-14 6-24 24-26l22-6 20-70c-4-2-4-8 0-11l3-8 3 7 14 6 8 8-3 6-13-3-14 76c0 14-3 22-7 28l3 53h-7l-6-46h-28l-8 46h-8l-1-20Z" fill="#f0b24a"/><path d="M39-150l5 1-14 78c0 14-3 22-7 28l3 43h-3l-6-46c14-20 12-60 22-104Z" fill="#b8701c"/><g fill="#8a3f10"><path d="M-20-64l10-6 6 9-9 7ZM0-70l11-4 3 10-10 5ZM-16-46l11-1 1 10-11 2ZM4-52l9-2 2 10-9 2ZM22-92l8-3 1 10-8 4ZM27-114l6-2 1 9-7 3ZM33-134l5-1v8l-6 3Z"/></g></g>`).join('')}
  <g stroke="#ffcf5a" stroke-width="2.500" stroke-linecap="round">${rep(18, i => `<path d="M${i * 24 + 4} ${292 - i % 4 * 5}l${i % 2 ? 4 : -3}-14"/>`)}</g>`),
ISL: svg('0 0 400 300', 'Polarlicht über Bergen und bunten Häusern', `
  <defs><linearGradient id="i1" x2="0" y2="1"><stop stop-color="#0c1245"/><stop offset="1" stop-color="#3f5bd0"/></linearGradient><linearGradient id="i2" x2="0" y2="1"><stop stop-color="#7dffc8" stop-opacity="0"/><stop offset=".75" stop-color="#7dffc8" stop-opacity=".85"/><stop offset="1" stop-color="#c8ffe6"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#i1)"/>${rep(26, i => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 130}" r="${i % 3 ? 1 : 1.8}" fill="#fff"/>`)}
  <path d="M-10 20C60-10 110 60 180 20S320-10 410 30V96C330 70 280 120 200 96S70 90-10 124Z" fill="url(#i2)"/><path d="M40 0C110 30 160 10 230 34S350 50 410 10V52C350 90 290 70 230 78S110 60 40 70Z" fill="url(#i2)" opacity=".55"/>
  <path d="M0 210l70-84 34 38 50-66 66 82 36-34 60-60 84 92v40H0Z" fill="#8398ea"/><path d="M154 98l66 82 36-34 60-60 84 92v40H170c14-50 4-80-16-120Z" fill="#5a6fcb"/><path d="M70 126l20 22-12-2-10 10-12-6-10 4ZM154 98l26 32-14-2-10 14-14-12-12 2ZM316 86l28 30-16-2-12 12-12-10-16 2Z" fill="#fff"/>
  <path d="M0 212c100-10 300-8 400 0v88H0Z" fill="#16206b"/><path d="M40 262h80M210 278h110M300 256h70" stroke="#7dffc8" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <path d="M0 236c120-22 220-8 400-14v18C300 246 120 250 0 256Z" fill="#f2f6ff"/>
  ${[[60, '#e5344a'], [128, '#ffc629'], [196, '#fff'], [264, '#e5344a'], [326, '#38c6b4']].map(([x, f], i) => `<g transform="translate(${x} ${232 - i % 2 * 3})"><path d="M0 0v-32l20-20 20 20V0Z" fill="${f}"/><path d="M20-52l20 20V0H27v-32Z" fill="#000" opacity=".2"/><path d="M-4-29l24-26 24 26-4 4-20-21-20 21Z" fill="#222b57"/><path d="M8-24h9v10H8Z" fill="#fff2a8"/></g>`).join('')}`)
};

const ESSEN = {
DEU: svg('0 0 400 300', 'Brotlaib und Brezel', teller('#ffc629', `
  <path d="M30 228H370l-14 22H44Z" fill="#8a5426"/><path d="M30 228H370l-3 6H33Z" fill="#b9783c"/>
  <path d="M46 228c-14-60 26-108 98-108s106 48 94 108Z" fill="#b5651d"/><path d="M144 120c72 0 106 48 94 108h-60c26-40 10-86-34-108Z" fill="#86430f"/><g stroke="#ffe2ae" stroke-width="9" stroke-linecap="round" fill="none"><path d="M88 152c16 8 22 18 24 32M130 138c18 10 24 22 26 38M172 144c14 10 20 20 20 32"/></g>
  <g fill="none" stroke-linecap="round"><path id="brz" d="M262 214c-30-40-22-92 14-94 24-2 32 28 26 52-4 20-14 34-6 46M334 214c30-40 22-92-14-94-24-2-32 28-26 52 4 20 14 34 6 46M262 214c20 12 52 12 72 0" stroke="#7d3c0c" stroke-width="22"/><path d="M262 214c-30-40-22-92 14-94 24-2 32 28 26 52-4 20-14 34-6 46M334 214c30-40 22-92-14-94-24-2-32 28-26 52 4 20 14 34 6 46M262 214c20 12 52 12 72 0" stroke="#c9741f" stroke-width="15"/></g>
  <g fill="#fff"><path d="M256 146h6v5h-6ZM250 178h6v5h-6ZM274 122h6v5h-6ZM334 146h6v5h-6ZM340 180h6v5h-6ZM312 122h6v5h-6ZM296 218h6v5h-6Z"/></g>`)),
JPN: svg('0 0 400 300', 'Eine Schale Ramen mit Ei und Stäbchen', teller('#ff9fb0', schale('#b91c2f', '#7f0f1f', `
  <ellipse cx="200" cy="141" rx="113" ry="33" fill="#e0913a"/><g fill="none" stroke="#ffe39a" stroke-width="6" stroke-linecap="round"><path d="M112 146c30-18 50 14 84-4s50 10 90-6M118 158c30-14 60 10 90-4s40 6 66-2M130 132c24-10 40 8 66-4"/></g>
  <ellipse cx="156" cy="130" rx="28" ry="16" fill="#fff"/><ellipse cx="156" cy="129" rx="14" ry="9" fill="#ff9d1c"/><circle cx="236" cy="152" r="17" fill="#fff"/><path d="M236 152m-8 0a8 8 0 1 1 8 8" stroke="#ff7d9b" stroke-width="4" fill="none"/>
  <path d="M250 84l44 8-12 46-40-6Z" fill="#17402f"/><g fill="#3fae5a"><circle cx="198" cy="126" r="4"/><circle cx="212" cy="134" r="4"/><circle cx="186" cy="152" r="4"/><circle cx="206" cy="116" r="4"/></g>
  <path d="M196 140L330 30M212 144L346 42" stroke="#5a2c12" stroke-width="7" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"><path d="M130 96c-12-16 12-26 0-44M172 88c-12-16 12-26 0-44"/></g>`))),
BRA: svg('0 0 400 300', 'Feijoada mit Reis und Orange', teller('#12b76a', schale('#8a4a24', '#5c2c10', `
  <ellipse cx="200" cy="141" rx="113" ry="33" fill="#2a1410"/>${rep(24, i => `<ellipse cx="${112 + (i * 47) % 178}" cy="${124 + (i * 13) % 36}" rx="9" ry="6" fill="${i % 2 ? '#4a2620' : '#170907'}" transform="rotate(${i * 31} ${112 + (i * 47) % 178} ${124 + (i * 13) % 36})"/>`)}
  <path d="M140 128l30-8 8 16-30 9ZM216 146l34-6 6 14-34 7Z" fill="#c4553d"/><path d="M140 128l30-8 2 4-30 9ZM216 146l34-6 1 4-34 7Z" fill="#f2b8a2"/>
  <circle cx="318" cy="112" r="36" fill="#ff8a00"/><circle cx="318" cy="112" r="30" fill="#ffe0a0"/>${rep(8, i => `<path d="M318 109l-7-22c4-4 10-4 14 0Z" fill="#ffa21a" transform="rotate(${i * 45} 318 112)"/>`)}
  <path d="M40 150c2-44 80-44 84 0-20 12-64 12-84 0Z" fill="#fff"/><path d="M92 120c20 6 30 16 32 30-10 6-24 9-40 9 12-12 14-24 8-39Z" fill="#d8e6da"/>`))),
KEN: svg('0 0 400 300', 'Ugali mit Grünkohl und gegrilltem Fleisch', teller('#ff7a2f', `
  <ellipse cx="206" cy="222" rx="170" ry="46" fill="#000" opacity=".25"/><ellipse cx="200" cy="205" rx="170" ry="52" fill="#fff"/><ellipse cx="200" cy="201" rx="138" ry="38" fill="#e3e8f5"/>
  <path d="M82 196c0-60 34-86 74-86s72 26 72 86c-30 20-116 20-146 0Z" fill="#fff8e2"/><path d="M156 110c40 0 72 26 72 86-14 10-40 14-66 14 40-30 34-70-6-100Z" fill="#e6d7ab"/>
  ${rep(9, i => `<path d="M0 0c-12-10-10-28 6-30 14-2 24 10 18 24-4 8-16 12-24 6Z" fill="${['#1d8a3c', '#0f6129', '#3fb053'][i % 3]}" transform="translate(${222 + (i % 5) * 16} ${190 + (i % 3) * 13}) rotate(${i * 50})"/>`)}
  <g><path d="M258 206l36-14 14 16-36 16ZM296 188l30-8 10 16-30 10Z" fill="#7a2e12"/><path d="M258 206l36-14 4 5-36 14ZM296 188l30-8 3 5-30 9Z" fill="#c4602f"/></g>
  <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M130 92c-12-14 12-24 0-40M172 90c-12-14 12-24 0-40"/></g>`)),
ISL: svg('0 0 400 300', 'Isländischer Hotdog und ein Becher Skyr', teller('#5b7cff', `
  <ellipse cx="150" cy="250" rx="130" ry="14" fill="#000" opacity=".25"/><g transform="rotate(-10 150 190)"><rect x="24" y="160" width="250" height="78" rx="39" fill="#c87f33"/><rect x="10" y="150" width="280" height="40" rx="20" fill="#a8371f"/><path d="M30 156h240" stroke="#dd6a4c" stroke-width="7" stroke-linecap="round"/><path d="M24 190c0-10 8-12 20-12h214c12 0 18 4 18 14 0 30-20 46-42 46H64c-24 0-40-18-40-48Z" fill="#eeb765"/><path d="M34 164c16-16 24 14 40 0s24 14 40 0 24 14 40 0 24 14 40 0 24 14 40 0 20 8 28 0" stroke="#ffd429" stroke-width="7" fill="none" stroke-linecap="round"/>${rep(14, i => `<path d="M${44 + i * 16} ${150 + i % 3 * 5}l8 5" stroke="${i % 2 ? '#fff' : '#7a3c10'}" stroke-width="5" stroke-linecap="round"/>`)}</g>
  <ellipse cx="340" cy="252" rx="52" ry="9" fill="#000" opacity=".25"/><path d="M296 130h84l-10 120h-64Z" fill="#fff"/><path d="M352 130h28l-10 120h-24Z" fill="#c9d3f7"/><path d="M299 164h78l-4 46h-70Z" fill="#1c2f9c"/><text x="338" y="195" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">Skyr</text><ellipse cx="338" cy="130" rx="42" ry="11" fill="#fff"/><ellipse cx="338" cy="130" rx="35" ry="8" fill="#e8edff"/><circle cx="328" cy="127" r="7" fill="#3b2aa0"/><circle cx="343" cy="129" r="7" fill="#5a3fd0"/><circle cx="353" cy="124" r="6" fill="#3b2aa0"/>`))
};

const FLAGGE = {
DEU: svg('0 0 5 3', 'Flagge Deutschlands', '<path d="M0 0h5v3H0Z" fill="#111"/><path d="M0 1h5v2H0Z" fill="#d00"/><path d="M0 2h5v1H0Z" fill="#ffce00"/>'),
JPN: svg('0 0 6 4', 'Flagge Japans', '<path d="M0 0h6v4H0Z" fill="#fff"/><circle cx="3" cy="2" r="1.2" fill="#bc002d"/>'),
BRA: svg('0 0 20 14', 'Flagge Brasiliens', '<path d="M0 0h20v14H0Z" fill="#009739"/><path d="M1.700 7L10 1.700 18.300 7 10 12.300Z" fill="#fedd00"/><circle cx="10" cy="7" r="3.500" fill="#012169"/><path d="M6.700 5.900A9.500 9.500 0 0 1 13.200 8.500" stroke="#fff" stroke-width=".6" fill="none"/><g fill="#fff"><circle cx="8.300" cy="8" r=".17"/><circle cx="9.500" cy="8.700" r=".17"/><circle cx="10.700" cy="9.300" r=".17"/><circle cx="8.800" cy="9.500" r=".17"/><circle cx="11.700" cy="9" r=".17"/><circle cx="11" cy="5.300" r=".17"/></g>'),
KEN: svg('0 0 60 40', 'Flagge Kenias', '<path d="M0 0h60v40H0Z" fill="#fff"/><path d="M0 0h60v12H0Z" fill="#111"/><path d="M0 14h60v12H0Z" fill="#bb1e10"/><path d="M0 28h60v12H0Z" fill="#00713d"/><path d="M22 6l16 28M38 6L22 34" stroke="#fff" stroke-width="1.300"/><path d="M30 6c9 7 9 21 0 28-9-7-9-21 0-28Z" fill="#bb1e10"/><path d="M24.500 13c3 4 3 10 0 14-2.200-4-2.200-10 0-14ZM35.500 13c-3 4-3 10 0 14 2.200-4 2.200-10 0-14Z" fill="#111"/><path d="M30 15c1.600 3 1.600 7 0 10-1.600-3-1.600-7 0-10Z" fill="#fff"/>'),
ISL: svg('0 0 25 18', 'Flagge Islands', '<path d="M0 0h25v18H0Z" fill="#02529c"/><path d="M7 0h4v18H7ZM0 7h25v4H0Z" fill="#fff"/><path d="M8 0h2v18H8ZM0 8h25v2H0Z" fill="#dc1e35"/>')
};
