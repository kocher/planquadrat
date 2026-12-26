/* Alle Grafiken als SVG-Code. Ein Feld ist 100 × 100 Einheiten groß. */
(function (root) {
  'use strict';
  const INK = '#1d1b3a';

  /* ---------- Böden (SVG-Muster) ---------- */
  const BOEDEN = {
    dielen: `<pattern id="b-dielen" width="100" height="50" patternUnits="userSpaceOnUse"><rect width="100" height="50" fill="#d9a06b"/><path d="M0 0H100M0 25H100M30 0V25M80 25V50" stroke="#b97e4b" stroke-width="2"/></pattern>`,
    sterne: `<pattern id="b-sterne" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#5560a8"/><g fill="#8b95d6"><path d="M50 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><circle cx="14" cy="18" r="2.5"/><circle cx="82" cy="78" r="2.5"/><circle cx="20" cy="80" r="1.8"/><circle cx="80" cy="22" r="1.8"/></g></pattern>`,
    fliesen: `<pattern id="b-fliesen" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#e3f3ee"/><path d="M0 0H25V25H0zM25 25H50V50H25z" fill="#b5ddd2"/></pattern>`,
    beton: `<pattern id="b-beton" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#c3c9d4"/><g fill="#a9b0be"><circle cx="20" cy="30" r="2"/><circle cx="70" cy="15" r="3"/><circle cx="85" cy="70" r="2"/><circle cx="40" cy="80" r="3"/><circle cx="52" cy="48" r="1.6"/></g></pattern>`,
    velours: `<pattern id="b-velours" width="25" height="25" patternUnits="userSpaceOnUse"><rect width="25" height="25" fill="#e3b7cf"/><path d="M12.5 7.500l5 5-5 5-5-5z" fill="#d49dbb"/></pattern>`,
    deck: `<pattern id="b-deck" width="20" height="100" patternUnits="userSpaceOnUse"><rect width="20" height="100" fill="#9dbb8c"/><path d="M0 0V100" stroke="#7d9d6c" stroke-width="3"/></pattern>`,
    rasen: `<pattern id="b-rasen" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#a5cf72"/><path d="M15 25l3-9 3 9M60 18l3-9 3 9M82 60l3-9 3 9M35 72l3-9 3 9M65 92l3-9 3 9" fill="none" stroke="#7bab49" stroke-width="3" stroke-linecap="round"/></pattern>`,
    sand: `<pattern id="b-sand" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#f3dda3"/><path d="M8 30q12-9 24 0t24 0M50 75q12-9 24 0t24 0" fill="none" stroke="#dcbf78" stroke-width="3" stroke-linecap="round"/><g fill="#dcbf78"><circle cx="80" cy="22" r="2.5"/><circle cx="22" cy="68" r="2.5"/></g></pattern>`,
    schnee: `<pattern id="b-schnee" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#eef4fc"/><path d="M12 40q14-12 30 0M55 85q14-12 30 0" fill="none" stroke="#c9d9ee" stroke-width="4" stroke-linecap="round"/><g fill="#c9d9ee"><circle cx="75" cy="25" r="3"/><circle cx="28" cy="75" r="3"/></g></pattern>`,
    marmor: `<pattern id="b-marmor" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#f0eaf1"/><path d="M0 30Q30 20 45 45T100 60M60 0Q55 25 80 30T100 20" fill="none" stroke="#d3c6d8" stroke-width="2.5"/><path d="M0 0H100V100" fill="none" stroke="#cbbdd1" stroke-width="2"/></pattern>`,
    schach: `<pattern id="b-schach" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#f1ede4"/><path d="M0 0H50V50H0zM50 50H100V100H50z" fill="#a9a3bd"/></pattern>`,
    parkett: `<pattern id="b-parkett" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#c98a55"/><path d="M0 25L25 0L50 25M0 50L25 25L50 50M25 0V25M25 25V50" fill="none" stroke="#a96b3a" stroke-width="2"/></pattern>`,
    metall: `<pattern id="b-metall" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#9db0c0"/><path d="M8 18l9-9M33 43l9-9M33 9l9 9M8 34l9 9" stroke="#7b91a3" stroke-width="4" stroke-linecap="round"/></pattern>`,
    erde: `<pattern id="b-erde" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#b98f66"/><path d="M0 20H100M0 53H100M0 86H100" stroke="#9a7049" stroke-width="7" stroke-dasharray="30 8"/></pattern>`,
    kies: `<pattern id="b-kies" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#d6cfc4"/><g fill="#b8ae9f"><ellipse cx="10" cy="12" rx="5" ry="3.5"/><ellipse cx="33" cy="8" rx="4" ry="3"/><ellipse cx="22" cy="28" rx="5" ry="4"/><ellipse cx="42" cy="34" rx="5" ry="3.5"/><ellipse cx="9" cy="42" rx="4" ry="3"/></g></pattern>`,
    bad: `<pattern id="b-bad" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#a9dcee"/><path d="M0 0H50V50M0 25H50M25 0V50" fill="none" stroke="#7dbdd6" stroke-width="2.5"/></pattern>`,
    samt: `<pattern id="b-samt" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#b8495a"/><path d="M25 8l8 17-8 17-8-17z" fill="#a03a4b"/></pattern>`,
    tannen: `<pattern id="b-tannen" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#5f9284"/><path d="M0 0L50 50M50 0L0 50" stroke="#4d7d70" stroke-width="3"/></pattern>`,
  };

  /* ---------- Gegenstände, Draufsicht ---------- */
  const st = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const duenn = `stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"`;

  const ZEICHNE = {
    regal() {
      const f = ['#c8374a', '#f4b63a', '#3b6fd4', '#ece7f7', '#2f9378', '#e07a2f'];
      const br = [12, 9, 14, 10, 15, 12]; let x = 14, s = '';
      br.forEach((b, i) => { s += `<rect x="${x}" y="${22 + (i % 3) * 3}" width="${b}" height="${54 - (i % 3) * 3}" fill="${f[i]}" ${st} stroke-width="2"/>`; x += b; });
      return `<rect x="7" y="13" width="86" height="74" rx="4" fill="#8a5230" ${st}/><rect x="12" y="18" width="76" height="62" fill="#5f3620"/>${s}`;
    },
    tisch() {
      return `<rect x="9" y="14" width="82" height="72" rx="12" fill="#a9673a" ${st}/><rect x="16" y="21" width="68" height="58" rx="7" fill="#bd7a49"/>
      <circle cx="37" cy="44" r="14" fill="#fff" ${st}/><circle cx="37" cy="44" r="8" fill="#7b3f1d"/><path d="M51 40q9 4 0 9" ${duenn}/>
      <rect x="57" y="50" width="22" height="18" rx="2" fill="#ece7f7" ${st} transform="rotate(12 68 59)"/><path d="M62 57l12 2.500M61 63l12 2.5" ${duenn}/>`;
    },
    herd() {
      const p = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3b3a55" ${st}/><circle cx="${x}" cy="${y}" r="${r - 6}" fill="none" stroke="#e4572e" stroke-width="3"/>`;
      return `<rect x="8" y="8" width="84" height="84" rx="6" fill="#f3f4f8" ${st}/>${p(31, 30, 14)}${p(69, 30, 14)}${p(31, 63, 14)}
      <circle cx="69" cy="62" r="17" fill="#2f9378" ${st}/><circle cx="69" cy="62" r="11" fill="#f4b63a"/><path d="M69 79v11" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <g fill="${INK}"><circle cx="20" cy="85" r="3"/><circle cx="31" cy="85" r="3"/><circle cx="42" cy="85" r="3"/></g>`;
    },
    pflanze() {
      let s = '';
      for (let i = 0; i < 8; i++) s += `<path d="M50 50Q32 26 50 7Q68 26 50 50" fill="${i % 2 ? '#2f8f5b' : '#57b56f'}" ${st} stroke-width="2.5" transform="rotate(${i * 45} 50 50)"/>`;
      return `<circle cx="50" cy="50" r="33" fill="#d4663c" ${st}/><circle cx="50" cy="50" r="25" fill="#5b3524"/>${s}<circle cx="50" cy="50" r="6" fill="#f4b63a" ${st} stroke-width="2"/>`;
    },
    teppich(w, h) {
      const W = w * 100, H = h * 100; let fr = '';
      for (let y = 20; y <= H - 20; y += 10) fr += `M4 ${y}h10M${W - 14} ${y}h10`;
      return `<path d="${fr}" stroke="#f7e3b0" stroke-width="4" stroke-linecap="round"/><rect x="12" y="14" width="${W - 24}" height="${H - 28}" fill="#c8374a" ${st}/>
      <rect x="21" y="23" width="${W - 42}" height="${H - 46}" fill="none" stroke="#f4b63a" stroke-width="4"/>
      <path d="M${W / 2} ${H / 2 - 20}L${W / 2 + 32 * w} ${H / 2}L${W / 2} ${H / 2 + 20}L${W / 2 - 32 * w + (w > 1 ? 0 : 8)} ${H / 2}Z" fill="#f4b63a"/><path d="M${W / 2} ${H / 2 - 10}l12 10-12 10-12-10z" fill="#5560a8"/>`;
    },
    bett(w, h) {
      const H = h * 100;
      return `<rect x="10" y="8" width="80" height="${H - 16}" rx="8" fill="#8a5230" ${st}/><rect x="16" y="16" width="68" height="${H - 32}" rx="6" fill="#fff"/>
      <rect x="22" y="22" width="56" height="34" rx="10" fill="#dfe5fb" ${st}/><path d="M16 74H84V${H - 22}q0 6-6 6H22q-6 0-6-6z" fill="#3b6fd4" ${st}/><path d="M16 74H84V92H16z" fill="#a9c1f3" ${st}/>
      <path d="M34 92V${H - 16}M66 92V${H - 16}M16 125H84M16 155H84" stroke="#6f97e6" stroke-width="3"/>`;
    },
    stuhl() {
      return `<rect x="22" y="24" width="56" height="58" rx="10" fill="#f4b63a" ${st}/><rect x="30" y="38" width="40" height="36" rx="6" fill="#fbd77f"/><rect x="16" y="12" width="68" height="17" rx="8" fill="#b9702a" ${st}/>`;
    },
    teleskop() {
      return `<circle cx="100" cy="100" r="86" fill="#c3c9d4" ${st}/><circle cx="100" cy="100" r="72" fill="#8d95a8" ${st}/>
      <g ${duenn}>${Array.from({ length: 12 }, (_, i) => `<path d="M100 17v9" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g>
      <g transform="rotate(38 100 100)"><rect x="60" y="92" width="80" height="34" rx="8" fill="#3b3a55" ${st}/><rect x="76" y="22" width="48" height="134" rx="8" fill="#fff" ${st}/><rect x="76" y="58" width="48" height="12" fill="#c8374a" ${st}/><rect x="76" y="118" width="48" height="8" fill="#f4b63a" ${st}/>
      <rect x="69" y="8" width="62" height="26" rx="6" fill="#ece7f7" ${st}/><path d="M76 8h48" stroke="#6fc4e8" stroke-width="7" stroke-linecap="round"/><rect x="88" y="156" width="24" height="20" rx="4" fill="${INK}"/></g>`;
    },
    werkbank() {
      return `<rect x="8" y="16" width="184" height="68" rx="5" fill="#b9854f" ${st}/><path d="M8 38H192M8 62H192" stroke="#97683a" stroke-width="2"/>
      <g transform="rotate(-18 60 50)"><rect x="34" y="46" width="50" height="8" rx="3" fill="#e07a2f" ${st}/><rect x="80" y="36" width="14" height="28" rx="3" fill="#8d95a8" ${st}/></g>
      <circle cx="122" cy="50" r="17" fill="#8d95a8" ${st}/><circle cx="122" cy="50" r="6" fill="#b9854f" ${st}/><g ${duenn}>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M122 33v-5" stroke-width="6" transform="rotate(${a} 122 50)"/>`).join('')}</g>
      <rect x="154" y="26" width="26" height="48" rx="4" fill="#c8374a" ${st}/><path d="M160 50h14" stroke="#fff" stroke-width="5"/>`;
    },
  };

  // Größe, in der ein Gegenstand gezeichnet ist (Standard 1 × 1). Teppiche passen sich jeder Größe an.
  const MASS = { teleskop: [2, 2], brunnen: [2, 2], werkbank: [2, 1], klavier: [2, 1], billard: [2, 1], auto: [2, 1], boot: [2, 1], mischpult: [2, 1], sofa: [2, 1], bank: [2, 1], bett: [1, 2], badewanne: [1, 2], sarg: [1, 2] };

  Object.assign(ZEICHNE, {
    klavier: () => `<rect x="8" y="10" width="184" height="80" rx="8" fill="#2b2947" ${st}/><rect x="16" y="17" width="168" height="26" rx="4" fill="#4a4775"/><rect x="70" y="20" width="60" height="19" rx="2" fill="#fff" ${st}/><path d="M78 27h20M78 33h20M104 27h18M104 33h18" ${duenn}/><rect x="16" y="50" width="168" height="33" fill="#fff" ${st}/><path d="${Array.from({ length: 13 }, (_, i) => `M${28 + i * 12} 50v33`).join('')}" stroke="${INK}" stroke-width="1.5"/><path d="${[28, 40, 64, 76, 88, 112, 124, 148, 160, 172].map((x) => `M${x} 51v18`).join('')}" stroke="${INK}" stroke-width="7"/>`,
    billard: () => `<rect x="6" y="8" width="188" height="84" rx="10" fill="#8a5230" ${st}/><rect x="18" y="20" width="164" height="60" fill="#2f9378" ${st}/><g fill="${INK}"><circle cx="19" cy="21" r="8"/><circle cx="100" cy="18" r="7"/><circle cx="181" cy="21" r="8"/><circle cx="19" cy="79" r="8"/><circle cx="100" cy="82" r="7"/><circle cx="181" cy="79" r="8"/></g><path d="M34 62L88 48" stroke="#f3dda3" stroke-width="5" stroke-linecap="round"/><g ${st}><circle cx="102" cy="45" r="7" fill="#fff"/><circle cx="138" cy="42" r="7" fill="#c8374a"/><circle cx="151" cy="50" r="7" fill="#f4b63a"/><circle cx="138" cy="58" r="7" fill="#3b6fd4"/></g>`,
    aquarium: () => `<rect x="8" y="14" width="84" height="72" rx="6" fill="#3b3a55" ${st}/><rect x="15" y="21" width="70" height="58" rx="3" fill="#6fc4e8" ${st}/><path d="M22 78q-3-14 4-22M31 78q4-10 0-18M76 78q4-12-2-20" stroke="#2f8f5b" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#e4572e" ${st}><path d="M40 40q10-10 22 0l9-7v14l-9-7q-12 10-22 0z"/></g><path d="M64 65q-7-7-15 0l-6-5v10l6-5q8 7 15 0z" fill="#f4b63a" ${st}/><g fill="#fff"><circle cx="30" cy="32" r="3"/><circle cx="36" cy="27" r="2"/></g>`,
    statue: () => `<rect x="12" y="12" width="76" height="76" rx="4" fill="#a7adbb" ${st}/><rect x="21" y="21" width="58" height="58" rx="3" fill="#c9cedb"/><path d="M22 72Q22 54 40 52H60Q78 54 78 72Z" fill="#f4f2f8" ${st}/><ellipse cx="50" cy="42" rx="15" ry="18" fill="#f4f2f8" ${st}/><path d="M35 37Q37 24 50 24T65 37" fill="none" stroke="#2f9378" stroke-width="6" stroke-linecap="round" stroke-dasharray="5 7"/><path d="M44 43h2M54 43h2M46 51h8" ${duenn}/>`,
    brunnen: () => `<circle cx="100" cy="100" r="86" fill="#a7adbb" ${st}/><circle cx="100" cy="100" r="70" fill="#6fc4e8" ${st}/><g fill="none" stroke="#d5f0fb" stroke-width="4" stroke-linecap="round"><path d="M50 85q8-20 24-30M150 115q-8 20-24 30M60 135q8 10 18 14M140 65q-8-10-18-14"/></g><circle cx="100" cy="100" r="33" fill="#c9cedb" ${st}/><circle cx="100" cy="100" r="22" fill="#9adcf4" ${st}/><g ${duenn}>${Array.from({ length: 16 }, (_, i) => `<path d="M100 15v14" transform="rotate(${i * 22.5} 100 100)"/>`).join('')}</g><circle cx="100" cy="100" r="8" fill="#fff" ${st}/>`,
    kiste: () => `<rect x="12" y="12" width="76" height="76" rx="3" fill="#d29a5b" ${st}/><path d="M24 24L76 76" stroke="${INK}" stroke-width="18"/><path d="M22 22L78 78" stroke="#b97e42" stroke-width="12"/><path d="M12 12H88V26H12zM12 74H88V88H12z" fill="#b97e42" ${st}/><g fill="${INK}"><circle cx="20" cy="19" r="2.5"/><circle cx="80" cy="19" r="2.5"/><circle cx="20" cy="81" r="2.5"/><circle cx="80" cy="81" r="2.5"/></g>`,
    fass: () => `<circle cx="50" cy="50" r="40" fill="#8d95a8" ${st}/><circle cx="50" cy="50" r="33" fill="#b9702a" ${st}/><path d="M33 23V77M44 18V82M56 18V82M67 23V77" stroke="#8a4f1b" stroke-width="3"/><circle cx="50" cy="38" r="7" fill="#f3dda3" ${st}/>`,
    kamin: () => `<rect x="6" y="10" width="88" height="80" rx="3" fill="#b5573f" ${st}/><path d="M6 27H94M6 73H94M26 10V27M50 10V27M74 10V27M20 73V90M40 73V90M62 73V90M82 73V90" stroke="#8b3b28" stroke-width="3"/><rect x="17" y="30" width="66" height="42" rx="4" fill="${INK}"/><path d="M28 68Q24 50 36 42Q37 52 44 48Q46 36 54 33Q53 45 62 48Q64 42 68 41Q78 54 72 68Z" fill="#e4572e"/><path d="M38 68Q36 57 45 55Q50 50 53 47Q54 56 61 59Q63 64 61 68Z" fill="#f4b63a"/>`,
    vitrine: () => `<rect x="9" y="9" width="82" height="82" rx="4" fill="#8a5230" ${st}/><rect x="18" y="18" width="64" height="64" fill="#b0479f" ${st}/><path d="M32 60V40l9 9 9-14 9 14 9-9v20z" fill="#f4b63a" ${st}/><g fill="#6fc4e8"><circle cx="41" cy="55" r="3"/><circle cx="50" cy="55" r="3"/><circle cx="59" cy="55" r="3"/></g><path d="M22 36L36 22M22 48L30 40" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/>`,
    baum: () => `<path d="M50 6q15-1 20 12 17 1 19 17 9 14-3 25 0 17-17 19-9 14-22 9-15 7-24-7-15-3-14-20-10-13 1-25 1-17 19-18Q36 5 50 6z" fill="#2f8f5b" ${st}/><path d="M50 22q11-2 14 8 11 2 10 12 4 10-6 15-2 10-13 9-9 6-15-3-11-1-10-12-6-9 3-15 1-12 17-14z" fill="#57b56f"/><g fill="#c8374a" ${st}><circle cx="33" cy="33" r="5"/><circle cx="68" cy="45" r="5"/><circle cx="44" cy="68" r="5"/></g>`,
    waschbecken: () => `<rect x="8" y="10" width="84" height="80" rx="10" fill="#fff" ${st}/><ellipse cx="50" cy="58" rx="33" ry="24" fill="#a9dcee" ${st}/><circle cx="50" cy="60" r="5" fill="${INK}"/><path d="M50 20V44" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M50 20V43" stroke="#a7adbb" stroke-width="8" stroke-linecap="round"/><circle cx="27" cy="23" r="6" fill="#c8374a" ${st}/><circle cx="73" cy="23" r="6" fill="#3b6fd4" ${st}/>`,
    waschmaschine: () => `<rect x="10" y="8" width="80" height="84" rx="7" fill="#fff" ${st}/><path d="M10 28H90" ${duenn}/><rect x="18" y="14" width="24" height="8" rx="2" fill="#a7adbb"/><circle cx="66" cy="18" r="4" fill="#c8374a"/><circle cx="79" cy="18" r="4" fill="#2f9378"/><circle cx="50" cy="59" r="27" fill="#a7adbb" ${st}/><circle cx="50" cy="59" r="20" fill="#6fc4e8" ${st}/><path d="M32 62q9-9 18 0t18 0q-3 16-18 16T32 62z" fill="#e4572e"/><g fill="#fff"><circle cx="44" cy="53" r="4"/><circle cx="55" cy="50" r="3"/></g>`,
    lampe: () => `<circle cx="50" cy="50" r="44" fill="#fbe39a" fill-opacity=".55"/><circle cx="50" cy="50" r="29" fill="#e07a2f" ${st}/><g ${duenn}>${Array.from({ length: 10 }, (_, i) => `<path d="M50 23v12" transform="rotate(${i * 36} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="14" fill="#fff3c4" ${st}/>`,
    kasse: () => `<rect x="7" y="16" width="86" height="68" rx="5" fill="#8a5230" ${st}/><rect x="24" y="23" width="52" height="54" rx="5" fill="#2f9378" ${st}/><rect x="31" y="29" width="38" height="13" rx="2" fill="#d5f3c0" ${st}/><g fill="#fff">${[50, 59, 68].map((y) => [35, 45, 55, 65].map((x) => `<rect x="${x - 3.5}" y="${y - 3}" width="7" height="6" rx="1"/>`).join('')).join('')}</g><path d="M80 34q8 8 0 18" stroke="#fff" stroke-width="6" fill="none"/>`,
    auto: () => `<g fill="${INK}"><rect x="34" y="6" width="32" height="88" rx="6"/><rect x="134" y="6" width="32" height="88" rx="6"/></g><rect x="8" y="13" width="184" height="74" rx="24" fill="#c8374a" ${st}/><rect x="60" y="21" width="86" height="58" rx="12" fill="#e8687a" ${st}/><path d="M64 26Q52 50 64 74L78 68V32z" fill="#bfe6f5" ${st}/><path d="M142 28Q150 50 142 72L128 66V34z" fill="#bfe6f5" ${st}/><g fill="#fbe39a" ${st}><circle cx="17" cy="29" r="6"/><circle cx="17" cy="71" r="6"/></g><path d="M26 50h24" ${duenn}/>`,
    boot: () => `<path d="M8 50Q40 10 110 12H184Q192 50 184 88H110Q40 90 8 50Z" fill="#3b6fd4" ${st}/><path d="M26 50Q54 23 112 23H174V77H112Q54 77 26 50Z" fill="#d9a06b" ${st}/><path d="M80 25H98V75H80zM134 23H152V77H134z" fill="#a9673a" ${st}/><path d="M62 88L150 34" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M62 88L150 34" stroke="#f3dda3" stroke-width="4" stroke-linecap="round"/>`,
    mischpult: () => `<rect x="7" y="12" width="186" height="76" rx="7" fill="#3b3a55" ${st}/><path d="${Array.from({ length: 9 }, (_, i) => `M${24 + i * 14} 46V78`).join('')}" stroke="#8d95a8" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${19 + i * 14}" y="${50 + (i * 7) % 20}" width="10" height="7" rx="2" fill="#fff"/><circle cx="${24 + i * 14}" cy="28" r="5" fill="${['#c8374a', '#f4b63a', '#2f9e8a'][i % 3]}"/>`).join('')}<rect x="150" y="21" width="34" height="24" rx="3" fill="#9adcf4" ${st}/><path d="M154 34l6-6 6 10 6-7 7 4" ${duenn}/><circle cx="167" cy="65" r="13" fill="#f4b63a" ${st}/>`,
    roulette: () => `<circle cx="50" cy="50" r="42" fill="#8a5230" ${st}/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 50L41.5 18.300A33 33 0 0 1 58.5 18.300Z" fill="${i ? (i % 2 ? '#c8374a' : '#2b2947') : '#2f9378'}" transform="rotate(${i * 30} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="33" fill="none" ${st}/><circle cx="50" cy="50" r="17" fill="#f4b63a" ${st}/><path d="M50 38V62M38 50H62" ${duenn}/><circle cx="67" cy="29" r="5" fill="#fff" ${st}/>`,
    sofa: () => `<rect x="8" y="8" width="184" height="32" rx="12" fill="#1f7a68" ${st}/><rect x="8" y="20" width="28" height="68" rx="12" fill="#1f7a68" ${st}/><rect x="164" y="20" width="28" height="68" rx="12" fill="#1f7a68" ${st}/><rect x="36" y="34" width="64" height="52" rx="8" fill="#3fb39b" ${st}/><rect x="100" y="34" width="64" height="52" rx="8" fill="#3fb39b" ${st}/><rect x="44" y="28" width="30" height="24" rx="6" fill="#f4b63a" ${st} transform="rotate(-9 59 40)"/>`,
    bank: () => `<path d="M30 14V88M170 14V88" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><g fill="#c98a4b" ${st}><rect x="10" y="17" width="180" height="13" rx="4"/><rect x="10" y="38" width="180" height="13" rx="4"/><rect x="10" y="55" width="180" height="13" rx="4"/><rect x="10" y="72" width="180" height="13" rx="4"/></g>`,
    liegestuhl: () => `<rect x="20" y="7" width="60" height="86" rx="6" fill="#b9702a" ${st}/><rect x="27" y="13" width="46" height="74" fill="#fff" ${st}/><path d="M36 13V87M50 13V87M64 13V87" stroke="#3b9fd4" stroke-width="7"/><rect x="29" y="16" width="42" height="17" rx="7" fill="#f4b63a" ${st}/>`,
    pfuetze: () => `<path d="M20 40Q22 20 46 24Q66 10 78 28Q96 38 86 58Q88 80 62 78Q44 90 30 76Q8 66 20 40Z" fill="#5fb6dd" ${st}/><path d="M34 44Q38 34 50 36M62 66Q72 64 73 54" fill="none" stroke="#d5f0fb" stroke-width="5" stroke-linecap="round"/>`,
    badewanne: () => `<rect x="10" y="8" width="80" height="184" rx="34" fill="#fff" ${st}/><rect x="21" y="20" width="58" height="160" rx="26" fill="#6fc4e8" ${st}/><g fill="#fff" ${st}><circle cx="38" cy="120" r="12"/><circle cx="58" cy="128" r="14"/><circle cx="42" cy="145" r="14"/><circle cx="62" cy="152" r="10"/></g><path d="M50 10V34" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M50 10V33" stroke="#a7adbb" stroke-width="7" stroke-linecap="round"/>`,
    heu: () => `<rect x="10" y="18" width="80" height="64" rx="9" fill="#e9bf4f" ${st}/><path d="M18 32l12 4M40 28l14 3M66 30l14 5M18 50l14-3M42 48l12 4M64 52l16-4M20 68l12 3M42 70l14-4M66 68l12 4" stroke="#b98a22" stroke-width="3" stroke-linecap="round"/><path d="M34 18V82M66 18V82" stroke="#c8374a" stroke-width="5"/>`,
    kissen: () => `<rect x="17" y="17" width="66" height="66" rx="20" fill="#8a5bc4" ${st}/><rect x="27" y="27" width="46" height="46" rx="14" fill="none" stroke="#c6a6ec" stroke-width="4" stroke-dasharray="7 6"/><circle cx="50" cy="50" r="6" fill="#f4b63a" ${st}/>`,
podest: () => `<circle cx="50" cy="50" r="42" fill="#f4b63a" ${st}/>${Array.from({ length: 8 }, (_, i) => `<path d="M50 50L42 9A42 42 0 0 1 58 9Z" fill="#7a4fb0" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="42" fill="none" ${st}/><circle cx="50" cy="50" r="25" fill="#fbe39a" ${st}/><circle cx="50" cy="50" r="16" fill="none" stroke="#e07a2f" stroke-width="3" stroke-dasharray="4 5"/>`,
    grill: () => `<circle cx="50" cy="50" r="40" fill="#c8374a" ${st}/><circle cx="50" cy="50" r="32" fill="#2b2947" ${st}/><path d="M22 38H78M19 50H81M22 62H78M34 24V76M50 19V81M66 24V76" stroke="#8d95a8" stroke-width="3"/><g ${st}><path d="M28 40q10-9 20 0t-4 8q-10 2-16-8z" fill="#b9702a"/><rect x="54" y="52" width="24" height="9" rx="4.5" fill="#e07a2f" transform="rotate(-24 66 56)"/><circle cx="40" cy="66" r="7" fill="#f4b63a"/></g>`,
    tresor: () => `<rect x="9" y="9" width="82" height="82" rx="7" fill="#46526b" ${st}/><rect x="19" y="19" width="62" height="62" rx="4" fill="#8d95a8" ${st}/><circle cx="45" cy="50" r="18" fill="#c9cedb" ${st}/><path d="M45 28V72M23 50H67M30 35L60 65M60 35L30 65" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="45" cy="50" r="8" fill="#f4b63a" ${st}/><path d="M74 32v12M74 56v12" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    kaefig: () => `<rect x="9" y="9" width="82" height="82" rx="6" fill="#e9bf4f" ${st}/><path d="M30 66Q24 44 42 40Q44 28 54 34Q70 32 72 50Q74 68 56 70Q40 74 30 66Z" fill="#b9702a" ${st}/><path d="M58 38l3-9 7 7M50 50h2M62 50h2M53 59q4 3 8 0" ${duenn}/><path d="M22 9V91M36 9V91M50 9V91M64 9V91M78 9V91" stroke="${INK}" stroke-width="7"/><path d="M22 10V90M36 10V90M50 10V90M64 10V90M78 10V90" stroke="#a7adbb" stroke-width="3"/>`,
    globus: () => `<circle cx="50" cy="50" r="42" fill="#8a5230" ${st}/><circle cx="50" cy="50" r="33" fill="#3b9fd4" ${st}/><path d="M30 32q12-10 20 0 2 10-8 12-4 12-12 4-6-8 0-16zM56 48q14-6 20 4-2 16-14 20-8-4-6-12-6-6 0-12z" fill="#57b56f" stroke="${INK}" stroke-width="2"/><path d="M50 6V17M50 83V94" stroke="#f4b63a" stroke-width="7" stroke-linecap="round"/>`,
    anker: () => `<circle cx="50" cy="50" r="42" fill="#d9a06b" ${st}/><g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"><path d="M50 30V80M34 42H66M22 58Q26 80 50 80T78 58" stroke-width="13"/><circle cx="50" cy="22" r="7" stroke-width="10"/></g><g fill="none" stroke="#a7adbb" stroke-linecap="round" stroke-linejoin="round"><path d="M50 30V80M34 42H66M22 58Q26 80 50 80T78 58" stroke-width="7"/><circle cx="50" cy="22" r="7" stroke-width="5"/></g>`,
    thron: () => `<rect x="14" y="8" width="72" height="84" rx="8" fill="#f4b63a" ${st}/><path d="M18 20L22 4 36 14 50 2 64 14 78 4 82 20Z" fill="#fbd77f" ${st}/><rect x="28" y="28" width="44" height="52" rx="8" fill="#a03a4b" ${st}/><rect x="13" y="36" width="13" height="44" rx="6" fill="#d99a2b" ${st}/><rect x="74" y="36" width="13" height="44" rx="6" fill="#d99a2b" ${st}/><circle cx="50" cy="20" r="4.5" fill="#3b9fd4" ${st}/>`,
    schlitten: () => `<path d="M26 92V26Q26 10 38 8M74 92V26Q74 10 62 8" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M26 90V26Q26 11 37 9M74 90V26Q74 11 63 9" fill="none" stroke="#8d95a8" stroke-width="5" stroke-linecap="round"/><g fill="#d29a5b" ${st}><rect x="18" y="26" width="64" height="10" rx="3"/><rect x="33" y="30" width="10" height="56" rx="3"/><rect x="45" y="30" width="10" height="56" rx="3"/><rect x="57" y="30" width="10" height="56" rx="3"/><rect x="18" y="68" width="64" height="10" rx="3"/></g>`,
    sarg: () => `<path d="M34 6H66L84 56 68 194H32L16 56Z" fill="#7a4fb0" ${st}/><path d="M38 16H62L74 56 60 184H40L26 56Z" fill="#e9dcf7" ${st}/><rect x="34" y="24" width="32" height="26" rx="10" fill="#fff" ${st}/><path d="M50 72l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z" fill="#f4b63a" ${st}/>`,
  });
  const PASSEND = new Set(['teppich']);

  function objekt(o) {
    const w = o.w || 1, h = o.h || 1, [mw, mh] = MASS[o.typ] || [1, 1];
    if (!PASSEND.has(o.typ) && (mw !== w || mh !== h)) { // quer statt hoch oder umgekehrt
      const t = mw > mh ? 'translate(100 0) rotate(90)' : 'translate(0 100) rotate(-90)';
      return `<g transform="translate(${o.c * 100} ${o.r * 100}) ${t}">${ZEICHNE[o.typ](mw, mh)}</g>`;
    }
    const dreh = o.dreh ? ` rotate(${o.dreh} ${w * 50} ${h * 50})` : '';
    return `<g transform="translate(${o.c * 100} ${o.r * 100})${dreh}">${ZEICHNE[o.typ](w, h)}</g>`;
  }
  function symbol(typ) {
    const [w, h] = MASS[typ] || [1, 1];
    return `<svg viewBox="0 0 ${w * 100} ${h * 100}" aria-hidden="true">${ZEICHNE[typ](w, h)}</svg>`;
  }

  /* ---------- Spielplan ---------- */
  const RAND = { l: 38, t: 20, r: 14, b: 38 };
  // Auf großen Plänen wächst die Schrift mit, damit sie auf dem Handy lesbar bleibt
  const schrift = (n) => Math.max(1, Math.min(1.35, n / 6.5));
  const schildBreite = (name, n) => (name.length * 10.5 + 22) * schrift(n);
  const muster = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.values(BOEDEN).join('')}</defs></svg>`;

  /** Markierte Felder: Rauten im Casino, Dampf in der Therme, Scheinwerfer im Theater. */
  // Je Zone zwei Lagen: Boden unter den Gegenständen, Zeichen darüber. So bleibt jeder Gegenstand gut erkennbar.
  const raute = (f) => ['', `<path d="M17 66L29 78 17 90 5 78Z" fill="${f}" stroke="#fff" stroke-width="3"/>`];
  const rahmen = (f) => `<rect x="7" y="7" width="86" height="86" rx="9" fill="none" stroke="${f}" stroke-width="5"/>`;
  const ZONE = {
    rot: raute('#d3263c'),
    schwarz: raute('#15132a'),
    dampf: [`<rect width="100" height="100" fill="#fff" fill-opacity=".6"/><g fill="#fff" fill-opacity=".8"><circle cx="24" cy="30" r="17"/><circle cx="48" cy="22" r="19"/><circle cx="74" cy="32" r="18"/><circle cx="28" cy="76" r="16"/><circle cx="56" cy="82" r="16"/><circle cx="80" cy="74" r="15"/></g>`,
      `${rahmen('#fff')}<circle cx="80" cy="79" r="18" fill="#fff"/><path d="M72 90q-5-6 0-11t0-11M80 90q-5-6 0-11t0-11M88 90q-5-6 0-11t0-11" fill="none" stroke="#4d7f9c" stroke-width="3.5" stroke-linecap="round"/>`],
    licht: [`<rect width="100" height="100" fill="#ffe34d" fill-opacity=".85"/><path d="M50 8v12M50 80v12M8 50h12M80 50h12M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`, rahmen('#ffe34d')],
  };
  const zonenSymbol = (x) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="8" fill="#8a86b8"/>${/rot|schwarz/.test(x) ? `<g transform="translate(0 -176) scale(2.9)">${ZONE[x][1]}</g>` : ZONE[x].join('')}</svg>`;

  function plan(fall, schilder = true) {
    const n = fall.n, G = n * 100, k = fall.karte, z = schrift(n);
    let boden = '', linien = '', waende = '', tueren = '';
    for (const f of fall.felder) {
      const x = f.c * 100, y = f.r * 100;
      boden += `<rect x="${x}" y="${y}" width="100.5" height="100.5" fill="url(#b-${fall.raeume[f.raum].boden})"/>`;
      if (f.c < n - 1) (k[f.r][f.c + 1] === f.raum) ? linien += `M${x + 100} ${y}v100` : waende += `M${x + 100} ${y}v100`;
      if (f.r < n - 1) (k[f.r + 1][f.c] === f.raum) ? linien += `M${x} ${y + 100}h100` : waende += `M${x} ${y + 100}h100`;
    }
    for (const [r, c, s] of fall.tueren || []) {
      tueren += s === 'o' ? `M${c * 100 + 100} ${r * 100 + 32}v40` : `M${c * 100 + 32} ${r * 100 + 100}h40`;
    }
    let text = '';
    if (schilder) {
      for (let i = 0; i < n; i++) {
        text += `<text class="koord" x="${i * 100 + 50}" y="${G + 32}" font-size="${24 * z}">${String.fromCharCode(65 + i)}</text><text class="koord" x="-21" y="${i * 100 + 58}" font-size="${24 * z}">${i + 1}</text>`;
      }
      for (const id in fall.raeume) {
        const { name, schild: [x, y] } = fall.raeume[id], b = schildBreite(name, n);
        text += `<rect x="${x * 100 - b / 2}" y="${y * 100 - 7 * z}" width="${b}" height="${28 * z}" rx="6" fill="${INK}"/><text class="schild" x="${x * 100}" y="${y * 100 + 13.5 * z}" font-size="${19 * z}">${name}</text>`;
      }
    }
    const vb = schilder ? `${-RAND.l} ${-RAND.t} ${G + RAND.l + RAND.r} ${G + RAND.t + RAND.b}` : `-6 -6 ${G + 12} ${G + 12}`;
    const zone = (lage) => fall.felder.filter((f) => f.zone && f.frei).map((f) => `<g transform="translate(${f.c * 100} ${f.r * 100})">${ZONE[f.zone][lage]}</g>`).join('');
    return `<svg viewBox="${vb}" aria-hidden="true">${boden}${zone(0)}
      <path d="${linien}" stroke="${INK}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="6 7"/>
      ${fall.objekte.map(objekt).join('')}${zone(1)}
      <path d="${waende}" stroke="${INK}" stroke-width="10" stroke-linecap="square"/><path d="${tueren}" stroke="#f7e3b0" stroke-width="6"/>
      <rect width="${G}" height="${G}" fill="none" stroke="${INK}" stroke-width="12" rx="3"/></svg>${schilder ? `<svg class="schilder" viewBox="${vb}" aria-hidden="true">${text}</svg>` : ''}`;
  }

  /* ---------- Figuren ---------- */
  const koerper = (f) => `<path d="M8 101Q10 76 37 71H63Q90 76 92 101Z" fill="${f}"/>`;
  const kopf = (h, sch) => `<path d="M41 58h18v14q-9 9-18 0z" fill="${sch}"/><ellipse cx="50" cy="45" rx="19" ry="22" fill="${h}"/>`;
  const augen = `<g fill="${INK}"><circle cx="43" cy="45" r="2.6"/><circle cx="57" cy="45" r="2.6"/></g>`;
  const mund = `<path d="M44 57q6 4 12 0" ${duenn}/>`;

  const FIGUREN = {
    alma: { farbe: '#3b6fd4', bild: `<path d="M27 66Q21 18 50 18Q79 18 73 66Z" fill="#241a2e"/>${koerper('#24407f')}<path d="M37 71l13 17 13-17" fill="#fff"/>${kopf('#a5693f', '#8a5430')}
      <path d="M30 42Q33 22 50 22Q67 22 70 42Q58 36 54 28Q46 38 30 42Z" fill="#241a2e"/>${augen}<g fill="none" stroke="#f4b63a" stroke-width="2.5"><circle cx="42" cy="45" r="7"/><circle cx="58" cy="45" r="7"/><path d="M49 45h2"/></g>${mund}<path d="M22 86l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#f4b63a"/>` },
    bjoern: { farbe: '#e58a35', bild: `${koerper('#7c4a2a')}<path d="M30 73v28h40V73l-8-2v14H38V71z" fill="#2c4a6e"/>${kopf('#eebb95', '#d79c74')}<path d="M31 47Q30 72 50 74Q70 72 69 47Q66 56 58 54Q50 50 42 54Q34 56 31 47Z" fill="#8f3d1c"/>
      <path d="M45 60q5 3 10 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>${augen}<path d="M37 39l9 1M63 39l-9 1" stroke="#8f3d1c" stroke-width="3.5" stroke-linecap="round"/><path d="M28 34Q30 16 50 16Q70 16 72 34Z" fill="#46526b"/><path d="M26 33Q50 25 78 34Q80 39 72 38Q50 31 30 38Q24 38 26 33Z" fill="${INK}"/>` },
    clara: { farbe: '#2f9e8a', bild: `<circle cx="50" cy="15" r="11" fill="#b9bfca"/><path d="M29 50Q26 20 50 20Q74 20 71 50Z" fill="#b9bfca"/>${koerper('#fff')}<path d="M44 73v28M56 73v28" stroke="#cfd5e2" stroke-width="2"/><path d="M36 71q14 12 28 0l-3 9q-11 7-22 0z" fill="#c8374a"/>${kopf('#f3cdaa', '#dcae88')}
      <path d="M30 43Q32 24 50 24Q68 24 70 43Q62 32 50 33Q38 32 30 43Z" fill="#cdd2dc"/>${augen}<g fill="#ee9d8b"><circle cx="37" cy="52" r="4"/><circle cx="63" cy="52" r="4"/></g><path d="M42 55q8 8 16 0" ${duenn}/>` },
    dominik: { farbe: '#98b83c', bild: `${koerper('#4d6b2f')}<path d="M37 71l13 11 13-11-4 16H41z" fill="#f7e3b0"/>${kopf('#e2a878', '#c78c5c')}<path d="M31 38q-2 10 1 14l3-12zM69 38q2 10-1 14l-3-12z" fill="#5b3524"/>${augen}
      <g fill="#b97345"><circle cx="38" cy="52" r="1.3"/><circle cx="42" cy="54" r="1.3"/><circle cx="58" cy="54" r="1.3"/><circle cx="62" cy="52" r="1.3"/></g>${mund}<ellipse cx="50" cy="34" rx="37" ry="8" fill="#d99a2b"/><path d="M32 33Q32 11 50 11Q68 11 68 33Q50 39 32 33Z" fill="#f4c55a"/><path d="M32 27q18 7 36 0v6q-18 6-36 0z" fill="#c8374a"/>` },
    elena: { farbe: '#b0479f', bild: `<path d="M26 74Q20 17 50 17Q80 17 74 74Z" fill="#15132a"/>${koerper('#7a1f5c')}${kopf('#f6dccb', '#dfbda8')}<g fill="#fff" stroke="#b9a7c9"><circle cx="39" cy="73" r="3.2"/><circle cx="46" cy="77" r="3.2"/><circle cx="54" cy="77" r="3.2"/><circle cx="61" cy="73" r="3.2"/></g>
      <path d="M31 48Q28 21 50 21Q72 21 69 48Q66 32 50 26Q34 32 31 48Z" fill="#15132a"/><path d="M66 27Q74 6 90 5Q86 22 69 31Z" fill="#3f8fa8"/><path d="M68 29L86 9" stroke="#15132a" stroke-width="1.5"/>${augen}<path d="M38 40q5-3 9 0M53 40q5-3 9 0" ${duenn}/><path d="M43 57q4-3 7-1 3-2 7 1-7 6-14 0z" fill="#c8374a"/>` },
    osmund: { farbe: '#8d95a8', bild: `<path d="M24 50Q14 40 25 33Q22 18 38 20Q50 8 62 20Q78 18 75 33Q86 40 76 50Z" fill="#fff"/>${koerper('#4a4f63')}<path d="M37 71l13 20 13-20" fill="#fff"/><path d="M50 78l-9-5v11zM50 78l9-5v11z" fill="#c8374a"/>${kopf('#dcd3d6', '#bfb3b8')}
      <path d="M31 46Q30 26 50 27Q70 26 69 46Q62 34 50 35Q38 34 31 46Z" fill="#fff"/><path d="M39 42l7 6M46 42l-7 6M54 42l7 6M61 42l-7 6" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M36 55Q43 50 50 54Q57 50 64 55Q58 76 50 78Q42 76 36 55Z" fill="#fff"/><path d="M46 62h8" ${duenn}/>` },
  };

  /* Baukasten-Porträts: { haut, haar, frisur, bart, brille, hut, kleid, stoff, grund }.
     haut/haar/stoff/grund sind Indizes bzw. Farben, der Rest Namen aus den Tabellen. */
  const HAUT = [['#f8dcc8', '#e2bda4'], ['#f0c39d', '#d8a37a'], ['#dea577', '#c2875a'], ['#b97a4b', '#9b6038'], ['#8a5635', '#6e4127'], ['#6a4029', '#50301e']];
  const HAAR = ['#1f1a2e', '#5b3524', '#9a5a2c', '#c0562a', '#e3b757', '#b9bfca', '#f1eff5'];
  const VORN = {
    kurz: 'M30 45Q27 19 50 19Q73 19 70 45Q68 34 61 30Q50 35 39 30Q32 34 30 45Z',
    seite: 'M30 46Q26 18 52 18Q75 19 70 46Q68 33 58 27Q46 38 33 36Q31 41 30 46Z',
    bob: 'M30 42Q33 21 50 21Q67 21 70 42Q58 36 54 28Q46 38 30 42Z',
    mitte: 'M31 48Q28 20 50 20Q72 20 69 48Q66 32 50 26Q34 32 31 48Z',
    pony: 'M30 46Q28 19 50 19Q72 19 70 46L66 36H34Z',
    stachel: 'M30 42L27 27 35 28 35 16 44 22 50 11 56 22 65 16 65 28 73 27 70 42Q62 30 50 31Q38 30 30 42Z',
    ansatz: 'M31 41Q36 24 50 24T69 41Q60 31 50 31T31 41Z',
  };
  const kreise = (l, r) => l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  const FRISUR = {
    kurz: ['', VORN.kurz], seite: ['', VORN.seite], stachel: ['', VORN.stachel],
    glatze: ['', '<path d="M31 38q-4 8 0 15l3-12zM69 38q4 8 0 15l-3-12z"/>'],
    bob: ['<path d="M27 66Q21 17 50 17Q79 17 73 66Z"/>', VORN.bob],
    pagen: ['<path d="M27 62Q23 17 50 17Q77 17 73 62Z"/>', VORN.pony],
    lang: ['<path d="M23 90Q18 16 50 16Q82 16 77 90Z"/>', VORN.mitte],
    dutt: ['<circle cx="50" cy="14" r="11"/><path d="M29 50Q26 19 50 19Q74 19 71 50Z"/>', VORN.ansatz],
    zoepfe: [`<path d="M28 50Q25 18 50 18Q75 18 72 50Z"/>${kreise([[24, 56], [21, 67], [20, 78], [76, 56], [79, 67], [80, 78]], 7)}`, VORN.mitte],
    locken: [kreise([[28, 34], [25, 47], [29, 60], [72, 34], [75, 47], [71, 60], [36, 23], [50, 18], [64, 23]], 11), kreise([[36, 29], [45, 25], [55, 25], [64, 29]], 7)],
    afro: ['<circle cx="50" cy="36" r="31"/>', VORN.ansatz],
  };
  const BART = {
    voll: '<path d="M31 47Q30 73 50 75Q70 73 69 47Q66 56 58 53.500Q50 50 42 53.500Q34 56 31 47Z"/>',
    schnurr: '<path d="M50 53Q42 49 34 57Q42 61 50 56Q58 61 66 57Q58 49 50 53Z"/>',
    kinn: '<path d="M42 62Q50 58 58 62Q57 74 50 76Q43 74 42 62Z"/>',
  };
  const BRILLE = {
    rund: '<g fill="#fff" fill-opacity=".25" stroke="#1d1b3a" stroke-width="2.5"><circle cx="42" cy="45" r="7"/><circle cx="58" cy="45" r="7"/><path d="M49 45h2"/></g>',
    eckig: '<g fill="#fff" fill-opacity=".25" stroke="#c8374a" stroke-width="2.8"><rect x="34" y="39" width="14" height="11" rx="2"/><rect x="52" y="39" width="14" height="11" rx="2"/><path d="M48 43h4"/></g>',
  };
  const HUT = {
    kappe: '<path d="M28 34Q30 14 50 14Q70 14 72 34Z" fill="#3b6fd4"/><path d="M26 33Q50 25 78 34Q80 39 72 38Q50 31 30 38Q24 38 26 33Z" fill="#24407f"/>',
    stroh: '<ellipse cx="50" cy="34" rx="37" ry="8" fill="#d99a2b"/><path d="M32 33Q32 11 50 11Q68 11 68 33Q50 39 32 33Z" fill="#f4c55a"/><path d="M32 27q18 7 36 0v6q-18 6-36 0z" fill="#2f9378"/>',
    zylinder: '<path d="M33 31L31 3H69L67 31Z" fill="#2b2947"/><path d="M32.5 22H67.500L67 31H33Z" fill="#c8374a"/><ellipse cx="50" cy="32" rx="29" ry="5.5" fill="#2b2947"/>',
    koch: '<path d="M33 34V24Q20 20 26 9Q33 1 42 6Q50-2 58 6Q67 1 74 9Q80 20 67 24V34Z" fill="#fff" stroke="#c3c8d8" stroke-width="2"/><path d="M42 24v8M50 24v8M58 24v8" stroke="#c3c8d8" stroke-width="2"/>',
    kapitaen: '<path d="M24 24Q26 9 50 9Q74 9 76 24L70 31H30Z" fill="#fff" stroke="#c3c8d8" stroke-width="1.5"/><path d="M30 26H70V34H30Z" fill="#24407f"/><path d="M30 34Q50 28 70 34Q60 41 50 40Q40 41 30 34Z" fill="#1d1b3a"/><circle cx="50" cy="22" r="5" fill="#f4b63a"/>',
    helm: '<path d="M28 35Q27 11 50 11Q73 11 72 35Z" fill="#f4b63a"/><path d="M45 11h10v22H45z" fill="#d99a2b"/><rect x="24" y="32" width="52" height="6" rx="3" fill="#d99a2b"/>',
    muetze: '<circle cx="50" cy="9" r="7" fill="#fff"/><path d="M29 34Q29 12 50 12Q71 12 71 34Z" fill="#c8374a"/><rect x="27" y="29" width="46" height="9" rx="4.5" fill="#fff"/><path d="M35 30v7M43 30v7M51 30v7M59 30v7M66 30v7" stroke="#d5d9e6" stroke-width="2"/>',
    barett: '<path d="M27 32Q20 13 48 13Q80 10 78 26Q72 34 50 31Q36 30 27 32Z" fill="#7a1f5c"/><path d="M50 13l2-6" stroke="#7a1f5c" stroke-width="4" stroke-linecap="round"/>',
    schleife: '<path d="M62 20L50 12V30ZM62 20L76 12V30Z" fill="#e4572e"/><circle cx="62" cy="20" r="4.5" fill="#b93d1b"/>',
    kopfhoerer: '<path d="M29 45Q27 14 50 14T71 45" fill="none" stroke="#1d1b3a" stroke-width="5"/><rect x="24" y="38" width="10" height="17" rx="5" fill="#e4572e"/><rect x="66" y="38" width="10" height="17" rx="5" fill="#e4572e"/>',
  };
  const KLEID = {
    pulli: (f) => koerper(f) + '<path d="M36 71q14 14 28 0l2 5q-16 14-32 0z" fill="#fff" fill-opacity=".45"/>',
    hemd: (f) => koerper(f) + '<path d="M37 71l13 11 13-11 3 6-12 13-4-5-4 5-12-13z" fill="#fff"/><path d="M50 88v12" stroke="#fff" stroke-width="2" stroke-dasharray="2 4"/>',
    anzug: (f) => koerper(f) + '<path d="M37 71l13 24 13-24" fill="#fff"/><path d="M47 77h6l2 14-5 7-5-7z" fill="#c8374a"/>',
    kittel: () => koerper('#fff') + '<path d="M37 71l13 22 13-22" fill="#a9c1f3"/><path d="M50 93v8M66 88h12" stroke="#b7bed0" stroke-width="2.5"/>',
    latz: (f) => koerper('#f3dda3') + `<path d="M30 73v28h40V73l-8-2v14H38V71z" fill="${f}"/>`,
    kragen: (f) => koerper(f) + '<path d="M34 72q16 20 32 0l4 5q-20 24-40 0z" fill="#f4b63a"/>',
    perlen: (f) => koerper(f) + '<g fill="#fff"><circle cx="38" cy="73" r="3.2"/><circle cx="45" cy="77.5" r="3.2"/><circle cx="55" cy="77.5" r="3.2"/><circle cx="62" cy="73" r="3.2"/></g>',
  };
  const tot = `<path d="M39 42l7 6M46 42l-7 6M54 42l7 6M61 42l-7 6" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M46 60h8" ${duenn}/>`;

  function baukasten(b, opfer) {
    const [hinten, vorn] = FRISUR[b.frisur], hf = HAAR[b.haar];
    return `<g fill="${hf}">${hinten}</g>${KLEID[b.kleid](b.stoff)}${kopf(...HAUT[b.haut])}
      <g fill="${hf}">${vorn[0] === '<' ? vorn : `<path d="${vorn}"/>`}</g>${opfer ? '' : mund}
      ${b.bart ? `<g fill="${hf}" ${b.haar > 4 ? 'stroke="#a7adbb" stroke-width="1"' : ''}>${BART[b.bart]}</g>` : ''}${opfer ? tot : augen}${b.brille ? BRILLE[b.brille] : ''}${b.hut ? HUT[b.hut] : ''}`;
  }

  // Eine Person hat entweder Baukasten-Angaben (bild) oder ein handgezeichnetes Porträt unter ihrer id.
  const farbe = (p) => (p.bild ? p.bild.grund : FIGUREN[p.id].farbe);
  const figur = (p) => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${farbe(p)}"/>${p.bild ? baukasten(p.bild, p.opfer) : FIGUREN[p.id].bild}</svg>`;

  /* ---------- Bedien-Symbole ---------- */
  const PFADE = {
    setzen: '<circle cx="12" cy="8" r="4"/><path d="M4 21q0-8 8-8t8 8"/>',
    kreuz: '<path d="M6 6l12 12M18 6L6 18"/>',
    notiz: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
    zurueck: '<path d="M9 5L4 10l5 5"/><path d="M4 10h10a6 6 0 010 12h-3"/>',
    hinweis: '<path d="M9 18h6M10 21h4"/><path d="M8 15q-3-2-3-6a7 7 0 0114 0q0 4-3 6z"/>',
    neu: '<path d="M20 12a8 8 0 11-2.5-5.8"/><path d="M20 3v5h-5"/>',
    hilfe: '<path d="M8.5 9a3.5 3.5 0 117 0c0 2.5-3.5 2.5-3.5 5"/><path d="M12 18v.2"/>',
    haken: '<path d="M5 13l5 5L19 7"/>',
  };
  const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PFADE[n]}</svg>`;

  root.Kunst = { plan, muster, schildBreite, MASS, BOEDEN, ZEICHNE, zonenSymbol, FRISUR, KLEID, HUT, symbol, figur, farbe, icon, RAND };
})(globalThis);
