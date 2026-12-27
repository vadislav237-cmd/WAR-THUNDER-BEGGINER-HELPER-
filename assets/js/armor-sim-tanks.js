/* ==========================================================================
   Броня-сим — векторные танки-стрелки для сцены выстрела.
   Танк выбирается по нации и типу снаряда:
     США:    ББ → M4 «Шерман»,   ОБПС → M1A2 «Абрамс»
     СССР:   ББ → Т-34,          ОБПС → Т-90М «Прорыв»
     Германия: ББ → «Тигр I»,    ОБПС → Leopard 2A8
   Рисунок — условные силуэты в палитре сцены, без внешних файлов.
   Все танки стоят на одной «земле» и смотрят вправо: дульный срез ствола
   всегда в точке (184, 246) — там начинается трасса снаряда.
   ========================================================================== */
(() => {
  'use strict';

  const stroke = '#84a0ab';
  const strokeHi = '#9db5c0';
  const steel = '#15242d';
  const steelLine = '#5d7987';
  const hub = '#7b96a3';
  const accent = '#ffb45c';

  /* ---------- Общие детали ---------- */

  const shadow = (cx, rx, cy = 338) => (
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="6.5" fill="#04090c" opacity=".7"/>`
  );

  const gradient = (id, top, mid, bottom) => `
    <defs>
      <linearGradient id="sim-tank-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${top}"/>
        <stop offset=".55" stop-color="${mid}"/>
        <stop offset="1" stop-color="${bottom}"/>
      </linearGradient>
    </defs>`;

  const track = (x0, x1, top, bottom, r) => {
    const ticks = [];
    for (let x = x0 + r; x <= x1 - r + 0.01; x += 7) ticks.push(x.toFixed(1));
    const tickPath = ticks.map((x) => `M${x} ${bottom - 4} v3`).join(' ');
    return `
      <rect x="${x0}" y="${top}" width="${(x1 - x0).toFixed(1)}" height="${bottom - top}" rx="${r}" fill="#0a1319" stroke="#3e5866" stroke-width="1.4"/>
      <path d="M${(x0 + r).toFixed(1)} ${top + 2.6} H${(x1 - r).toFixed(1)}" stroke="#486472" stroke-width="2" stroke-linecap="round" opacity=".65"/>
      <path d="${tickPath}" stroke="${steelLine}" stroke-width="1.1" stroke-linecap="round" opacity=".4"/>`;
  };

  const wheel = (cx, cy, r, sw = 1.3) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${steel}" stroke="${steelLine}" stroke-width="${sw}"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.56).toFixed(2)}" fill="#1f333e" stroke="#3f5a68" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.2).toFixed(2)}" fill="${hub}"/>`;

  const sprocket = (cx, cy, r) => `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${steel}" stroke="${steelLine}" stroke-width="1.2"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.32).toFixed(2)}" fill="${hub}"/>`;

  const star = (cx, cy, r, fill, opacity = 1) => {
    const points = [];
    for (let i = 0; i < 10; i += 1) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const angle = ((-90 + i * 36) * Math.PI) / 180;
      points.push(`${(cx + Math.cos(angle) * rad).toFixed(1)},${(cy + Math.sin(angle) * rad).toFixed(1)}`);
    }
    return `<polygon points="${points.join(' ')}" fill="${fill}" opacity="${opacity}"/>`;
  };

  /* Немецкий балочный крест: светлая окантовка и тёмная середина. */
  const cross = (cx, cy, s) => `
      <rect x="${cx - s}" y="${cy - s * 0.32}" width="${s * 2}" height="${s * 0.64}" rx=".6" fill="#e9eff1"/>
      <rect x="${cx - s * 0.32}" y="${cy - s}" width="${s * 0.64}" height="${s * 2}" rx=".6" fill="#e9eff1"/>
      <rect x="${cx - s * 0.72}" y="${cy - s * 0.16}" width="${s * 1.44}" height="${s * 0.32}" fill="#172229"/>
      <rect x="${cx - s * 0.16}" y="${cy - s * 0.72}" width="${s * 0.32}" height="${s * 1.44}" fill="#172229"/>`;

  /* ---------- США: M4 «Шерман» (калиберный ББ) ---------- */

  const sherman = (id) => `
    ${gradient(id, '#3f5a4e', '#2b4239', '#1b2d27')}
    ${shadow(84, 82)}
    ${track(10, 158, 304, 334, 14)}
    ${sprocket(148, 313, 6.2)}
    ${sprocket(18, 312, 6)}
    ${[34, 80, 126].map((bx) => `
      <rect x="${bx - 15}" y="310.5" width="30" height="6" rx="3" fill="#1a2b33" stroke="#587482" stroke-width="1"/>
      <circle cx="${bx}" cy="313.5" r="2.1" fill="${hub}"/>`).join('')}
    ${[23, 45, 69, 91, 115, 137].map((x) => wheel(x, 319.5, 7.2, 1.2)).join('')}
    <path d="M10 306 L10 281 L18 270 L128 264 L144 273 L154 290 L154 306 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M20 275 H48 M20 280 H48 M20 285 H48" stroke="#0e1a1f" stroke-width="1.5" opacity=".85"/>
    <path d="M6 305 H158" stroke="#8ba6b3" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M150 305 Q157 305 159.5 311" fill="none" stroke="#8ba6b3" stroke-width="1.6" stroke-linecap="round"/>
    ${star(76, 287, 8, '#eef3f5', 0.9)}
    <path d="M50 266 L50 240 Q50 213 80 213 Q110 213 110 240 L110 266 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M56 238 Q58 221 78 218" fill="none" stroke="${strokeHi}" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>
    <rect x="56" y="207" width="16" height="8" rx="2.5" fill="#2c443b" stroke="${stroke}" stroke-width="1.2"/>
    <ellipse cx="88" cy="214.5" rx="11" ry="3.2" fill="#1b2d27" stroke="${stroke}" stroke-width="1.1"/>
    <path d="M92 212 L126 203" stroke="${strokeHi}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="93" cy="211" r="2" fill="${stroke}"/>
    <rect x="103" y="235" width="13" height="22" rx="4.5" fill="#2c443b" stroke="${stroke}" stroke-width="1.3"/>
    <circle cx="110" cy="241" r="2" fill="#101c22"/>
    <rect x="114" y="242.6" width="13" height="6.8" rx="2" fill="#32493f" stroke="${stroke}" stroke-width="1.2"/>
    <rect x="126" y="243.7" width="52" height="4.6" fill="#283e36" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="175.5" y="241.4" width="8.5" height="9.2" rx="1.8" fill="#364f45" stroke="${strokeHi}" stroke-width="1.3"/>`;

  /* ---------- СССР: Т-34 (калиберный ББ) ---------- */

  const t34 = (id) => `
    ${gradient(id, '#3c5d51', '#29433a', '#182a23')}
    ${shadow(84, 84)}
    ${track(8, 158, 302, 334, 15)}
    ${sprocket(15, 311, 6.2)}
    ${sprocket(151, 309, 5.4)}
    ${[24, 51, 78, 105, 132].map((x) => wheel(x, 319, 11, 1.4)).join('')}
    <path d="M10 304 L10 284 L20 267 L116 262 L151 290 L154 304 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M119 264 L150 290" stroke="#a5bec8" stroke-width="1.2" opacity=".4"/>
    <path d="M26 271 H50 M26 275 H50 M26 279 H50" stroke="#0e1a1f" stroke-width="1.4" opacity=".85"/>
    <path d="M6 303 H160" stroke="#8ba6b3" stroke-width="1.6" stroke-linecap="round"/>
    ${star(76, 284, 7.5, '#ff7350', 0.95)}
    <circle cx="139" cy="277" r="2.7" fill="${accent}"/>
    <rect x="1" y="271" width="17" height="24" rx="7" fill="#314b41" stroke="${stroke}" stroke-width="1.3"/>
    <path d="M4 279 H15 M4 287 H15" stroke="${stroke}" stroke-width="1" opacity=".55"/>
    <path d="M36 264 L39 250 L54 223 Q56 220 62 220 L82 220 Q88 220 90 224 L102 264 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M58 225 L47 258" stroke="#a5bec8" stroke-width="1.2" opacity=".4" stroke-linecap="round"/>
    <ellipse cx="70" cy="219.5" rx="13" ry="3.4" fill="#1c312a" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="96" y="235" width="14" height="21" rx="3.5" fill="#2f4a40" stroke="${stroke}" stroke-width="1.3"/>
    <path d="M108 242.9 L178 243.8 L178 248.2 L108 249.1 Z" fill="#273e36" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="176" y="242.3" width="8" height="7.4" rx="1.6" fill="#35504a" stroke="${strokeHi}" stroke-width="1.3"/>`;

  /* ---------- Германия: «Тигр I» (калиберный ББ) ---------- */

  const tiger = (id) => {
    const wheels = [20, 38.5, 57, 75.5, 94, 112.5, 131, 149.5]
      .map((x) => wheel(x, 320, 11.4, 1.4)).join('');
    return `
    ${gradient(id, '#48606b', '#313f48', '#1d2a32')}
    ${shadow(85, 88)}
    ${track(4, 166, 300, 336, 12)}
    ${sprocket(157, 310, 6.6)}
    ${sprocket(11, 310, 6.4)}
    ${wheels}
    <path d="M6 301 L6 272 L14 264 L152 264 L164 274 L164 301 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M18 270 H42 M18 275 H42 M18 280 H42 M18 285 H42" stroke="#0e1a20" stroke-width="1.4" opacity=".85"/>
    <path d="M2 299.5 H167" stroke="#8ba6b3" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M163 299 Q170 299 172.5 304" fill="none" stroke="#8ba6b3" stroke-width="1.6" stroke-linecap="round"/>
    ${cross(66, 283, 6)}
    <circle cx="140" cy="283" r="3.2" fill="#1b2a33" stroke="${stroke}" stroke-width="1.1"/>
    <path d="M44 265 L44 232 Q44 217 60 217 L102 217 Q112 219 116 232 L116 265 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M52 222 H106" stroke="#a5bec8" stroke-width="1.2" opacity=".45" stroke-linecap="round"/>
    <path d="M56 218 L56 208 Q56 204 60 204 L76 204 Q80 204 80 208 L80 218 Z" fill="#33454f" stroke="${stroke}" stroke-width="1.2"/>
    <ellipse cx="68" cy="203" rx="11" ry="2.8" fill="#24343d" stroke="${strokeHi}" stroke-width="1.1"/>
    <ellipse cx="96" cy="217" rx="8" ry="2.6" fill="#22323b" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="108" y="233" width="15" height="26" rx="2.5" fill="#354853" stroke="${stroke}" stroke-width="1.3"/>
    <circle cx="117" cy="240" r="1.9" fill="#0d171d"/>
    <rect x="122" y="242.7" width="13" height="6.6" rx="1.5" fill="#354853" stroke="${stroke}" stroke-width="1.2"/>
    <rect x="134" y="243.2" width="34" height="5.6" fill="#2c3d47" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="164" y="238.4" width="20" height="15.2" rx="3" fill="#364a55" stroke="${strokeHi}" stroke-width="1.3"/>
    <rect x="169.5" y="241" width="2.4" height="10" rx="1" fill="#0c161c"/>
    <rect x="176.5" y="241" width="2.4" height="10" rx="1" fill="#0c161c"/>`;
  };

  /* ---------- США: M1A2 «Абрамс» (ОБПС) ---------- */

  const abrams = (id) => `
    ${gradient(id, '#4d646b', '#35484d', '#1d2b31')}
    ${shadow(86, 90)}
    ${track(4, 170, 300, 335, 14)}
    ${sprocket(164, 311, 6.2)}
    ${sprocket(10, 311, 6)}
    ${[21, 43, 65, 87, 109, 131, 153].map((x) => wheel(x, 319, 8.4, 1.2)).join('')}
    <path d="M4 311 L4 288 L16 277 L136 274 L156 281 L170 291 L170 311 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M30 292 V310 M54 291 V310 M78 290 V310 M102 290 V310 M126 290 V310 M150 292 V310" stroke="#0f1b21" stroke-width="1.2" opacity=".8"/>
    <rect x="10" y="279" width="28" height="10" rx="2" fill="#2d3f45" stroke="#6d8995" stroke-width="1"/>
    <path d="M14 282 H34 M14 286 H34" stroke="#0e1a20" stroke-width="1.2"/>
    ${star(76, 300, 6.5, '#eef3f5', 0.9)}
    <rect x="153" y="283" width="9" height="5" rx="1.5" fill="${accent}"/>
    <path d="M157 288 l4 4" stroke="#0f1b21" stroke-width="1.3"/>
    <path d="M34 273 L34 253 Q34 243 46 239 L66 227 L120 227 L142 239 L150 253 L150 273 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M70 230 L118 230" stroke="#a5bec8" stroke-width="1.2" opacity=".45" stroke-linecap="round"/>
    <path d="M120 229 L142 241 L148 254" fill="none" stroke="#a5bec8" stroke-width="1.1" opacity=".35" stroke-linejoin="round"/>
    <rect x="19" y="238" width="17" height="30" rx="3" fill="none" stroke="${stroke}" stroke-width="1.2"/>
    <path d="M24.5 238 V268 M30 238 V268 M19 248 H36 M19 258 H36" stroke="${stroke}" stroke-width=".9" opacity=".7"/>
    <rect x="94" y="218" width="11" height="9" rx="2.5" fill="#33464c" stroke="${stroke}" stroke-width="1.2"/>
    <circle cx="101" cy="217" r="2.6" fill="#33464c" stroke="${strokeHi}" stroke-width="1.1"/>
    <path d="M74 227 L96 217" stroke="${strokeHi}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="75" cy="226" r="2.2" fill="${stroke}"/>
    <rect x="138" y="242.4" width="13" height="7.2" rx="2" fill="#33464c" stroke="${stroke}" stroke-width="1.2"/>
    <rect x="150" y="244" width="34" height="4" fill="#2b3d43" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="156" y="240.8" width="11" height="10.4" rx="3.2" fill="#3a5057" stroke="${strokeHi}" stroke-width="1.3"/>
    <rect x="179.5" y="242.8" width="4.5" height="6.4" rx="1.2" fill="#33464c" stroke="${strokeHi}" stroke-width="1.1"/>`;

  /* ---------- СССР / Россия: Т-90М «Прорыв» (ОБПС) ---------- */

  const t90m = (id) => {
    const brick = (cx, cy, w, h, rot) => (
      `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="1.6" transform="rotate(${rot} ${cx} ${cy})" fill="#31504a" stroke="${stroke}" stroke-width="1"/>`
    );
    const skirtBricks = [34, 51, 68, 85, 102, 119].map((x) => brick(x, 291, 15, 8, -33)).join('');
    const turretBricks = [
      ...[62, 78, 94].map((x) => brick(x, 238, 16, 8, -25)),
      ...[55, 72, 89, 106].map((x) => brick(x, 252, 16, 8, -25)),
      ...[54, 71, 88, 105].map((x) => brick(x, 264, 16, 8, -25))
    ].join('');
    return `
    ${gradient(id, '#3a5a50', '#243e38', '#13211c')}
    ${shadow(86, 88)}
    ${track(4, 168, 302, 335, 15)}
    ${sprocket(158, 312, 6.6)}
    ${sprocket(12, 312, 6.2)}
    ${[24, 48, 72, 96, 120, 144].map((x) => wheel(x, 319, 9.8, 1.3)).join('')}
    <path d="M4 308 L4 294 L8 285 L24 272 L118 270 L150 286 L168 296 L168 308 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="1" y="277" width="16" height="24" rx="6.5" fill="#2e4a43" stroke="${stroke}" stroke-width="1.2"/>
    <path d="M4 284.5 H14 M4 292.5 H14" stroke="${stroke}" stroke-width=".9" opacity=".55"/>
    ${skirtBricks}
    ${star(146, 297, 5.6, '#ff7350', 0.95)}
    <path d="M42 270 L40 250 Q42 232 62 226 L98 226 Q118 232 122 250 L122 270 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="28" y="246" width="15" height="24" rx="3" fill="#1d332e" stroke="${stroke}" stroke-width="1.1"/>
    <path d="M33 246 V270 M38 246 V270" stroke="${stroke}" stroke-width=".9" opacity=".65"/>
    ${turretBricks}
    <path d="M50 227 L45 207" stroke="${strokeHi}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="45" cy="206" r="2" fill="${accent}"/>
    <rect x="60" y="217" width="17" height="10" rx="3" fill="#2c4842" stroke="${stroke}" stroke-width="1.2"/>
    <ellipse cx="68.5" cy="217" rx="10" ry="2.6" fill="#223b35" stroke="${strokeHi}" stroke-width="1.1"/>
    <rect x="86" y="219" width="11" height="8" rx="2.2" fill="#2c4842" stroke="${stroke}" stroke-width="1.2"/>
    <circle cx="94" cy="221.5" r="1.8" fill="${accent}"/>
    <rect x="112" y="238" width="14" height="19" rx="3" fill="#2c4842" stroke="${stroke}" stroke-width="1.3"/>
    <rect x="124" y="242.8" width="48" height="6.4" rx="1.4" fill="#2b4640" stroke="${stroke}" stroke-width="1.2"/>
    <path d="M137 243.4 V248.6 M150 243.4 V248.6 M163 243.4 V248.6" stroke="#0f1e1a" stroke-width="1.2" opacity=".7"/>
    <rect x="171" y="244" width="13" height="4" rx="1" fill="#264039" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="172" y="237.6" width="3.2" height="6.6" rx="1" fill="${stroke}"/>`;
  };

  /* ---------- Германия: Leopard 2A8 (ОБПС) ---------- */

  const leopard = (id) => {
    const smoke = [0, 1, 2].map((i) => (
      `<rect x="${113 + i * 5.5}" y="${232 + i * 1.5}" width="10" height="3.4" rx="1.4" transform="rotate(28 ${118 + i * 5.5} ${234 + i * 1.5})" fill="#22343c" stroke="${stroke}" stroke-width=".9"/>`
    )).join('');
    return `
    ${gradient(id, '#48606c', '#2f4048', '#1a272e')}
    ${shadow(88, 92)}
    ${track(4, 172, 300, 335, 14)}
    ${sprocket(165, 311, 6.4)}
    ${sprocket(10, 311, 6.2)}
    ${[21, 43, 65, 87, 109, 131, 153].map((x) => wheel(x, 319, 8.6, 1.2)).join('')}
    <path d="M4 312 L4 290 L14 278 L142 275 L158 281 L172 291 L172 312 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M30 294 V311 M54 293 V311 M78 292 V311 M102 292 V311 M126 292 V311 M150 293 V311" stroke="#0f1b21" stroke-width="1.2" opacity=".8"/>
    <rect x="10" y="281" width="26" height="9" rx="2" fill="#2c3d45" stroke="#6d8995" stroke-width="1"/>
    <path d="M14 284 H33 M14 287.5 H33" stroke="#0e1a20" stroke-width="1.2"/>
    ${cross(78, 301, 5.6)}
    <rect x="155" y="284" width="9" height="5" rx="1.5" fill="${accent}"/>
    <path d="M28 275 L28 241 Q28 231 40 229 L64 227 L94 225 L152 260 L143 275 Z" fill="url(#sim-tank-${id})" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M98 228 L148 258" stroke="#a5bec8" stroke-width="1.2" opacity=".4" stroke-linecap="round"/>
    <rect x="13" y="238" width="18" height="32" rx="3.5" fill="none" stroke="${stroke}" stroke-width="1.2"/>
    <path d="M19 238 V270 M25 238 V270 M13 249 H31 M13 259 H31" stroke="${stroke}" stroke-width=".9" opacity=".65"/>
    <rect x="78" y="215" width="11" height="12" rx="3" fill="#2c3f47" stroke="${stroke}" stroke-width="1.2"/>
    <circle cx="83.5" cy="218" r="2.2" fill="${accent}"/>
    <ellipse cx="60" cy="227.5" rx="9" ry="2.8" fill="#22343c" stroke="${stroke}" stroke-width="1.1"/>
    <path d="M54 225 L74 214" stroke="${strokeHi}" stroke-width="1.8" stroke-linecap="round"/>
    ${smoke}
    <rect x="126" y="243.3" width="40" height="5.4" fill="#2b3d44" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="140" y="242.6" width="26" height="6.8" rx="1.5" fill="#33474f" stroke="${stroke}" stroke-width="1.2"/>
    <rect x="166" y="244" width="18" height="4" fill="#2b3d44" stroke="${stroke}" stroke-width="1.1"/>
    <rect x="176" y="240.6" width="5" height="4" rx="1" fill="${strokeHi}"/>`;
  };

  /* ---------- Выбор танка и разметка ---------- */

  const TANKS = {
    usa: {
      ap: { id: 'sherman', ru: 'M4 «Шерман»', en: 'M4 Sherman', draw: sherman },
      apfsds: { id: 'abrams', ru: 'M1A2 «Абрамс»', en: 'M1A2 Abrams', draw: abrams }
    },
    ussr: {
      ap: { id: 't34', ru: 'Т-34', en: 'T-34', draw: t34 },
      apfsds: { id: 't90m', ru: 'Т-90М «Прорыв»', en: 'T-90M Proryv', draw: t90m }
    },
    germany: {
      ap: { id: 'tiger', ru: '«Тигр I»', en: 'Tiger I', draw: tiger },
      apfsds: { id: 'leopard', ru: 'Leopard 2A8', en: 'Leopard 2A8', draw: leopard }
    }
  };

  const get = (nation, type) => (TANKS[nation] && TANKS[nation][type]) || TANKS.usa.ap;

  const markup = (nation, type) => {
    const tank = get(nation, type);
    return `<g class="sim-tank" data-tank="${tank.id}">${tank.draw(tank.id)}</g>`;
  };

  window.WT_SIM_TANKS = { get, markup };
})();
