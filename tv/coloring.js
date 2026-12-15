// Coloring book for the kitchen display: a "Color" chip on Today opens a book of tap-to-fill pages,
// with a shelf for each kid (Josie: unicorns etc., Junie: animals + roller coasters, Louie: baseball).
// Same tap-to-fill idea as Josie's birthday unicorn. Colors stay while the display is open (until reload).

/* ---------- tiny drawing helpers (all pages are 400×300) ---------- */
const P = (d) => `<path data-f d="${d}"/>`;
const C = (cx, cy, r) => `<circle data-f cx="${cx}" cy="${cy}" r="${r}"/>`;
const E = (cx, cy, rx, ry, rot = 0) => `<ellipse data-f cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
const R = (x, y, w, h, rx = 4) => `<rect data-f x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const L = (d, w = 3) => `<path d="${d}" fill="none" stroke-width="${w}"/>`; // outline only, not fillable
const DOT = (cx, cy, r = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a2233" stroke="none"/>`;
const T = (x, y, size, text) => `<text data-f x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="900" font-family="system-ui, sans-serif" stroke-width="3">${text}</text>`;
const FRAME = R(2, 2, 396, 296, 14);
const star = (cx, cy, r) => P(Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
  return `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
}).join(' ') + ' Z');
const heart = (cx, cy, s = 1) => P(`M${cx} ${cy + 14 * s} C${cx - 30 * s} ${cy - 6 * s} ${cx - 14 * s} ${cy - 26 * s} ${cx} ${cy - 10 * s} C${cx + 14 * s} ${cy - 26 * s} ${cx + 30 * s} ${cy - 6 * s} ${cx} ${cy + 14 * s} Z`);
const cloud = (x, y, s = 1) => P(`M${x} ${y} a${15 * s} ${15 * s} 0 0 1 ${20 * s} ${-18 * s} a${20 * s} ${20 * s} 0 0 1 ${36 * s} ${-4 * s} a${15 * s} ${15 * s} 0 0 1 ${14 * s} ${22 * s} Z`);
const flower = (cx, cy, r) => [0, 72, 144, 216, 288].map((a) => C((cx + r * Math.cos(a * Math.PI / 180)).toFixed(1), (cy + r * Math.sin(a * Math.PI / 180)).toFixed(1), r * 0.75)).join('') + C(cx, cy, r * 0.6);
const ball = (cx, cy, r) => C(cx, cy, r) + L(`M${cx - r * 0.55} ${cy - r * 0.8} Q${cx - r * 0.2} ${cy} ${cx - r * 0.55} ${cy + r * 0.8} M${cx + r * 0.55} ${cy - r * 0.8} Q${cx + r * 0.2} ${cy} ${cx + r * 0.55} ${cy + r * 0.8}`, 2);
const bat = (cx, cy, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot})">${P('M-125 -5 L70 -14 C98 -15 98 15 70 14 L-125 5 Z')}${C(-130, 0, 9)}</g>`;

/* ---------- the pages ---------- */
const UNICORN = `${FRAME}${C(58, 58, 30)}${P('M2 250 Q110 205 220 245 T398 235 V298 H2 Z')}
  ${P('M330 20 l7 14 15 2 -11 10 3 15 -14 -7 -14 7 3 -15 -11 -10 15 -2 z')}${P('M150 30 l5 10 11 1 -8 7 2 11 -10 -5 -10 5 2 -11 -8 -7 11 -1 z')}
  ${P('M40 175 c-12 -14 -32 0 -16 16 l16 14 16 -14 c16 -16 -4 -30 -16 -16 z')}${P('M110 150 C70 140 60 190 80 215 C70 185 95 175 105 190 C95 165 115 160 118 165 Z')}
  ${R(128, 190, 18, 48, 6)}${R(160, 195, 18, 44, 6)}${R(232, 195, 18, 44, 6)}${R(262, 190, 18, 48, 6)}
  ${R(126, 232, 22, 14)}${R(158, 234, 22, 13)}${R(230, 234, 22, 13)}${R(260, 232, 22, 14)}
  ${E(205, 172, 98, 48)}${P('M255 150 L272 85 L315 92 L300 165 Z')}${E(318, 92, 42, 27, 18)}
  ${P('M298 70 l2 -24 14 18 z')}${P('M318 66 L352 14 L333 70 Z')}
  ${P('M300 66 C276 58 262 80 266 96 C256 104 254 122 260 136 C248 146 250 162 256 168 C262 150 270 140 274 132 C270 116 276 104 284 98 C284 84 292 74 300 72 Z')}
  ${DOT(325, 88, 4)}${L('M325 70 L340 40 M330 60 L346 50', 2)}`;

const PAGES = {
  Josie: [
    ['Unicorn', UNICORN],
    ['Unicorn princess', `${FRAME}${star(60, 60, 24)}${star(345, 245, 20)}${star(345, 55, 14)}${heart(65, 230, 1.3)}
      ${P('M195 170 L270 170 L295 298 L178 298 Z')}
      ${P('M160 60 C105 90 100 170 125 220 C135 250 115 270 135 298 L205 298 C190 262 205 235 195 200 C185 160 180 110 200 80 Z')}
      ${P('M195 95 L182 48 L222 84 Z')}${E(238, 140, 70, 58)}${E(262, 180, 48, 32)}
      ${P('M232 84 L246 14 L260 86 Z')}${L('M236 68 L254 62 M240 48 L252 44', 2)}
      ${flower(178, 98, 12)}${flower(206, 80, 12)}${flower(282, 86, 12)}${flower(305, 106, 11)}
      ${C(218, 168, 11)}${L('M228 130 Q242 142 256 130 M232 134 L226 142 M242 138 L242 147 M252 134 L258 142')}${DOT(282, 182, 4)}`],
    ['Castle', `${FRAME}${C(345, 55, 28)}
      ${P('M10 255 A190 190 0 0 1 390 255 Z')}${P('M30 255 A170 170 0 0 1 370 255 Z')}${P('M50 255 A150 150 0 0 1 350 255 Z')}${P('M70 255 A130 130 0 0 1 330 255 Z')}
      ${cloud(20, 70, 1.1)}${cloud(300, 120, 0.9)}${P('M2 252 Q200 236 398 252 V298 H2 Z')}
      ${R(175, 95, 50, 70, 2)}${P('M168 95 L200 40 L232 95 Z')}
      ${R(130, 150, 140, 112, 2)}${[130, 165, 200, 235].map((x) => R(x + 6, 136, 22, 16, 2)).join('')}
      ${R(95, 120, 50, 142, 2)}${R(255, 120, 50, 142, 2)}${P('M88 120 L120 52 L152 120 Z')}${P('M248 120 L280 52 L312 120 Z')}
      ${L('M120 52 V28 M280 52 V28 M200 40 V16')}${P('M120 28 L146 35 L120 42 Z')}${P('M280 28 L306 35 L280 42 Z')}${P('M200 16 L226 23 L200 30 Z')}
      ${P('M180 262 V218 Q200 192 220 218 V262 Z')}${[110, 270, 190].map((x) => P(`M${x} ${x === 190 ? 140 : 175} v-18 q10 -16 20 0 v18 z`)).join('')}
      ${heart(200, 180, 0.7)}`],
    ['Butterfly', `${FRAME}${C(345, 50, 26)}${P('M2 262 Q200 245 398 262 V298 H2 Z')}
      ${L('M60 262 V232 M340 262 V232 M300 270 V250')}${flower(60, 222, 13)}${flower(340, 222, 13)}${flower(300, 245, 9)}
      ${P('M200 140 C150 60 70 50 80 120 C85 160 150 165 200 150 Z')}${P('M200 140 C250 60 330 50 320 120 C315 160 250 165 200 150 Z')}
      ${P('M200 155 C160 160 110 200 140 235 C165 255 195 210 200 172 Z')}${P('M200 155 C240 160 290 200 260 235 C235 255 205 210 200 172 Z')}
      ${C(130, 112, 20)}${C(270, 112, 20)}${C(104, 90, 9)}${C(296, 90, 9)}${C(160, 208, 13)}${C(240, 208, 13)}
      ${E(200, 168, 11, 56)}${C(200, 106, 15)}${L('M193 94 Q180 60 165 58 M207 94 Q220 60 235 58')}${C(163, 58, 6)}${C(237, 58, 6)}
      ${heart(45, 60, 0.8)}${heart(110, 270, 0.6)}`],
    ['Cupcake', `${FRAME}${star(55, 60, 22)}${star(345, 60, 22)}${star(70, 240, 14)}${star(335, 240, 14)}
      ${R(193, 40, 14, 62, 3)}${P('M200 12 C211 26 209 37 200 40 C191 37 189 26 200 12 Z')}
      ${E(200, 272, 120, 14)}
      ${Array.from({ length: 5 }, (_, i) => P(`M${110 + 36 * i} 172 L${146 + 36 * i} 172 L${(132 + 27.2 * (i + 1)).toFixed(1)} 268 L${(132 + 27.2 * i).toFixed(1)} 268 Z`)).join('')}
      ${P('M100 172 C88 146 112 128 136 134 C136 104 176 94 194 112 C202 84 244 90 248 116 C270 100 306 116 294 142 C316 146 316 172 300 174 Z')}
      ${L('M130 150 Q200 128 272 150', 2)}${[[140, 150, 20], [170, 125, -30], [205, 140, 60], [240, 118, 10], [265, 150, -45], [120, 160, 70], [225, 158, 30]]
        .map(([x, y, r]) => `<rect data-f x="${x}" y="${y}" width="16" height="6" rx="3" transform="rotate(${r} ${x + 8} ${y + 3})"/>`).join('')}`],
    ['Kitty', `${FRAME}${C(330, 245, 32)}${L('M305 230 Q330 250 360 232 M310 262 Q332 238 352 268', 2)}${L('M298 255 Q270 270 260 285', 2)}
      ${P('M255 235 C305 225 315 170 288 148 C282 166 296 195 258 210 Z')}${E(205, 222, 62, 56)}${E(178, 272, 20, 10)}${E(234, 272, 20, 10)}
      ${P('M138 102 L142 46 L182 80 Z')}${P('M200 76 L238 46 L244 102 Z')}${E(190, 132, 60, 56)}
      ${P('M150 90 L151 62 L170 80 Z')}${P('M213 80 L232 62 L235 90 Z')}
      ${P('M226 86 L204 70 L204 102 Z')}${P('M226 86 L248 70 L248 102 Z')}${C(226, 86, 7)}
      ${P('M146 174 Q190 196 234 174 L236 186 Q190 210 144 186 Z')}${C(190, 200, 9)}
      ${E(168, 128, 9, 13)}${E(212, 128, 9, 13)}${DOT(170, 130, 4)}${DOT(214, 130, 4)}
      ${P('M183 148 L197 148 L190 156 Z')}${L('M190 156 Q182 166 174 160 M190 156 Q198 166 206 160 M160 152 L122 146 M160 158 L124 162 M220 152 L258 146 M220 158 L256 162', 2)}`],
    ['Ice cream', `${FRAME}${heart(60, 70, 1.3)}${heart(340, 220, 1.1)}${star(330, 60, 20)}${star(70, 225, 18)}
      ${P('M146 150 L254 150 L200 288 Z')}${L('M168 180 L236 190 M175 205 L229 215 M184 230 L222 238 M172 160 L222 270 M228 160 L180 268', 2)}
      ${P('M138 150 C128 112 160 90 200 92 C240 90 272 112 262 150 C252 166 240 150 230 166 C220 178 210 150 200 168 C190 182 178 150 168 166 C158 176 146 162 138 150 Z')}
      ${C(200, 70, 42)}${C(208, 24, 13)}${L('M208 12 Q212 2 222 4')}
      ${[[182, 52, 20], [216, 56, -30], [196, 84, 60], [170, 118, 10], [232, 120, -40], [205, 132, 30]]
        .map(([x, y, r]) => `<rect data-f x="${x}" y="${y}" width="14" height="6" rx="3" transform="rotate(${r} ${x + 7} ${y + 3})"/>`).join('')}`],
  ],
  Junie: [
    ['Roller coaster', `${FRAME}${C(232, 128, 24)}${cloud(12, 160, 0.9)}
      ${P('M2 232 C60 232 70 92 130 92 C190 92 190 202 240 202 C290 202 300 62 360 62 C380 62 395 80 398 92 V298 H2 Z')}
      ${L('M2 244 C60 244 72 104 130 104 C188 104 188 214 240 214 C292 214 302 74 360 74 C378 74 392 90 398 104', 2)}
      ${L('M40 225 V270 M80 160 V270 M130 104 V270 M175 160 V270 M240 214 V270 M295 140 V270 M345 72 V270 M385 82 V270', 3)}
      ${P('M2 268 H398 V298 H2 Z')}
      ${C(115, 52, 11)}${C(145, 52, 11)}${L('M108 62 L96 38 M122 62 L130 36 M138 62 L132 36 M152 62 L162 38')}
      ${P('M96 90 L164 90 L158 60 L102 60 Z')}${C(108, 92, 6)}${C(152, 92, 6)}
      ${L('M360 62 V34')}${P('M360 34 L386 41 L360 48 Z')}${T(250, 52, 34, 'WHEEE!')}`],
    ['Puppy', `${FRAME}${C(345, 55, 28)}${P('M2 270 Q200 255 398 270 V298 H2 Z')}
      ${P('M300 268 a9 9 0 1 1 6 -12 L346 256 a9 9 0 1 1 6 12 a9 9 0 1 1 -6 12 L306 280 a9 9 0 1 1 -6 -12 Z')}
      ${R(158, 230, 24, 48, 10)}${R(196, 236, 22, 42, 10)}${R(248, 236, 22, 42, 10)}${R(276, 230, 22, 48, 10)}
      ${P('M290 212 C320 198 326 172 316 162 C306 178 300 194 284 202 Z')}${E(228, 222, 78, 44)}
      ${P('M106 106 C80 112 74 176 100 188 C116 176 116 130 116 112 Z')}${P('M194 106 C220 112 226 176 200 188 C184 176 184 130 184 112 Z')}
      ${C(150, 140, 54)}${C(172, 118, 13)}${E(150, 172, 30, 22)}${E(150, 160, 11, 8)}${P('M142 184 Q150 204 158 184 Z')}
      ${DOT(130, 135, 6)}${DOT(170, 138, 6)}${L('M150 168 V176 M136 178 Q150 186 164 178', 2)}
      ${P('M106 186 Q150 204 194 186 L196 198 Q150 218 104 198 Z')}${C(150, 212, 8)}`],
    ['Fox', `${FRAME}${C(330, 55, 28)}${star(60, 50, 14)}${star(110, 80, 9)}${star(260, 35, 10)}${P('M2 272 Q200 258 398 272 V298 H2 Z')}
      ${P('M240 262 C330 272 362 200 330 150 C322 190 292 222 240 226 Z')}${P('M330 150 C346 172 352 198 340 218 C332 202 324 182 318 168 Z')}
      ${P('M150 280 C140 222 160 172 200 162 C240 172 260 222 250 280 Z')}${P('M176 280 C170 232 186 198 200 192 C214 198 230 232 224 280 Z')}
      ${P('M146 106 L148 48 L188 84 Z')}${P('M254 106 L252 48 L212 84 Z')}${P('M155 96 L156 66 L176 84 Z')}${P('M245 96 L244 66 L224 84 Z')}
      ${P('M138 112 L200 76 L262 112 L200 168 Z')}${P('M138 112 L200 168 L176 124 Z')}${P('M262 112 L200 168 L224 124 Z')}
      ${DOT(200, 160, 6)}${DOT(180, 114, 5)}${DOT(220, 114, 5)}${E(180, 282, 16, 8)}${E(220, 282, 16, 8)}
      ${E(60, 250, 16, 8, -30)}${E(95, 262, 14, 7, 20)}${E(345, 262, 15, 7, -20)}`],
    ['Turtle', `${FRAME}${C(340, 58, 30)}${cloud(40, 70, 1)}${P('M2 250 Q200 238 398 250 V298 H2 Z')}
      ${E(135, 236, 18, 22)}${E(265, 236, 18, 22)}${P('M298 214 L332 222 L298 230 Z')}
      ${E(86, 190, 34, 27)}${P('M110 220 C110 130 290 130 290 220 Z')}${P('M100 220 H300 Q300 236 290 236 H110 Q100 236 100 220 Z')}
      ${E(200, 182, 32, 26)}${E(148, 202, 18, 14)}${E(252, 202, 18, 14)}${E(158, 168, 14, 10)}${E(242, 168, 14, 10)}
      ${DOT(78, 182, 5)}${L('M66 198 Q76 206 88 200', 2)}${star(345, 268, 18)}${P('M40 282 C40 262 80 262 80 282 Z')}${L('M50 282 L60 266 M70 282 L60 266', 2)}`],
    ['Owl', `${FRAME}${C(332, 55, 30)}${star(55, 50, 16)}${star(110, 30, 9)}${star(370, 130, 10)}
      ${P('M2 248 L398 226 L398 246 L2 268 Z')}${E(60, 238, 18, 8, -20)}${E(350, 218, 18, 8, 20)}
      ${P('M142 96 L136 44 L178 84 Z')}${P('M258 96 L264 44 L222 84 Z')}${E(200, 168, 76, 90)}
      ${P('M128 150 C104 190 114 240 150 250 C140 220 140 186 128 150 Z')}${P('M272 150 C296 190 286 240 250 250 C260 220 260 186 272 150 Z')}
      ${E(200, 204, 48, 52)}${L('M180 190 q6 8 12 0 M208 190 q6 8 12 0 M170 214 q6 8 12 0 M194 214 q6 8 12 0 M218 214 q6 8 12 0 M184 238 q6 8 12 0 M206 238 q6 8 12 0', 2)}
      ${C(168, 132, 30)}${C(232, 132, 30)}${C(168, 132, 15)}${C(232, 132, 15)}${DOT(168, 132, 6)}${DOT(232, 132, 6)}
      ${P('M189 158 L211 158 L200 178 Z')}${E(180, 258, 11, 7)}${E(220, 258, 11, 7)}`],
    ['Elephant', `${FRAME}${C(345, 55, 28)}${cloud(150, 60, 1)}${P('M2 268 Q200 255 398 268 V298 H2 Z')}
      ${R(162, 212, 32, 62, 8)}${R(206, 222, 30, 52, 8)}${R(266, 222, 30, 52, 8)}${R(304, 212, 32, 62, 8)}
      ${L('M332 172 Q352 186 348 208', 3)}${E(240, 186, 100, 64)}
      ${P('M92 158 C70 200 62 240 86 262 C98 252 88 232 96 206 C102 186 112 172 108 160 Z')}${C(125, 140, 55)}
      ${P('M142 94 C206 80 220 172 162 188 C142 160 140 120 142 94 Z')}${DOT(108, 128, 5)}${P('M110 174 Q98 196 120 192 Z')}
      ${[170, 214, 274, 312].map((x) => E(x + 8, 272, 5, 3)).join('')}${heart(60, 60, 1)}${heart(40, 100, 0.6)}`],
  ],
  Louie: [
    ['Glove & ball', `${FRAME}${star(60, 55, 20)}${star(340, 50, 16)}${P('M2 270 Q200 258 398 270 V298 H2 Z')}
      ${P('M118 258 L184 262 L180 290 L116 286 Z')}
      ${P('M120 262 C80 232 80 150 110 110 L130 70 C135 58 152 62 150 76 L148 120 L160 60 C165 47 184 50 182 64 L178 120 L192 66 C197 52 216 56 212 70 L205 126 L222 86 C228 73 246 78 240 93 L226 150 C242 140 264 150 256 168 C236 200 216 246 182 266 Z')}
      ${L('M140 128 L150 150 L170 140 L176 160 M138 180 Q170 200 200 180', 2)}${[[128, 96], [152, 96], [180, 92], [204, 98], [226, 112]].map(([x, y]) => DOT(x, y, 3)).join('')}
      ${ball(292, 196, 56)}${L('M262 160 l8 -4 M258 176 l9 -2 M258 194 l9 0 M260 212 l9 2 M266 228 l8 4 M322 160 l-8 -4 M326 176 l-9 -2 M326 194 l-9 0 M324 212 l-9 2 M318 228 l-8 4', 2)}`],
    ['Batter up', `${FRAME}${C(345, 55, 26)}${cloud(20, 60, 0.9)}${P('M2 262 Q200 248 398 262 V298 H2 Z')}${P('M70 276 L110 276 L110 286 L90 296 L70 286 Z')}
      ${ball(85, 115, 15)}${L('M110 112 H140 M106 124 H130', 2)}
      ${P('M175 196 L160 270 L182 270 L196 200 Z')}${P('M202 200 L216 270 L238 270 L220 196 Z')}${E(166, 274, 20, 8)}${E(232, 274, 20, 8)}
      ${R(168, 128, 56, 74, 14)}${T(196, 186, 40, '9')}
      ${P('M246 113 L292 38 C298 30 314 38 310 46 L253 122 Z')}
      ${P('M180 140 L240 118 L246 130 L184 154 Z')}${P('M214 142 L244 116 L252 126 L220 154 Z')}${C(248, 120, 10)}
      ${C(195, 96, 28)}${P('M165 96 C165 58 225 58 225 96 L242 99 L242 106 L165 101 Z')}${DOT(206, 98, 4)}${L('M194 112 Q202 118 210 112', 2)}`],
    ['Ballpark', `${FRAME}${C(355, 45, 24)}${cloud(15, 60, 0.8)}
      ${P('M200 292 L30 122 A240 240 0 0 1 370 122 Z')}${P('M200 292 L94 186 A150 150 0 0 1 306 186 Z')}
      ${P('M200 270 L132 202 L200 134 L268 202 Z')}
      ${L('M200 270 L30 122 M200 270 L370 122', 2)}
      ${[[268, 202], [200, 134], [132, 202]].map(([x, y]) => P(`M${x} ${y - 9} L${x + 9} ${y} L${x} ${y + 9} L${x - 9} ${y} Z`)).join('')}
      ${C(200, 206, 14)}${P('M190 280 L210 280 L210 288 L200 294 L190 288 Z')}${T(200, 40, 30, "LOUIE'S FIELD")}`],
    ['Jersey', `${FRAME}${star(50, 50, 18)}${star(350, 50, 18)}${star(50, 250, 14)}${star(350, 250, 14)}
      ${P('M140 52 L176 40 Q200 62 224 40 L260 52 L330 96 L305 146 L270 126 L270 282 L130 282 L130 126 L95 146 L70 96 Z')}
      ${P('M176 40 Q200 62 224 40 L216 37 Q200 52 184 37 Z')}${P('M70 96 L95 146 L106 140 L81 90 Z')}${P('M330 96 L305 146 L294 140 L319 90 Z')}
      ${T(200, 112, 30, 'LOUIE')}${T(200, 250, 120, '9')}`],
    ['Bats & helmet', `${FRAME}${star(50, 50, 18)}${star(350, 50, 18)}${P('M2 268 Q200 256 398 268 V298 H2 Z')}
      ${bat(200, 200, -28)}${bat(200, 200, 208)}${ball(330, 250, 22)}
      ${P('M150 150 C138 178 152 206 178 208 C192 196 192 166 176 150 Z')}${P('M128 172 C122 78 278 78 272 172 Z')}${P('M256 160 L326 168 L324 184 L250 180 Z')}
      ${star(200, 120, 18)}${C(158, 125, 5)}${C(244, 125, 5)}${C(200, 86, 5)}${DOT(170, 182, 5)}`],
    ['Ballpark snacks', `${FRAME}${L('M200 20 V100')}${P('M200 20 L250 36 L200 52 Z')}
      ${[0, 1, 2].map((i) => P(`M${70 + 26.7 * i} 76 L${70 + 26.7 * (i + 1)} 76 L${80 + 20 * (i + 1)} 168 L${80 + 20 * i} 168 Z`)).join('')}
      ${[[78, 70, 13], [100, 60, 14], [124, 62, 13], [145, 70, 12], [110, 44, 12], [88, 50, 10], [134, 48, 10]].map(([x, y, r]) => C(x, y, r)).join('')}
      ${P('M278 68 L340 68 L332 168 L286 168 Z')}${R(272, 58, 74, 12, 4)}${P('M306 58 L316 22 L323 24 L313 58 Z')}${P('M290 100 L328 100 L325 130 L293 130 Z')}
      ${E(200, 232, 148, 36)}${R(48, 214, 304, 30, 15)}${L('M68 228 l14 -8 14 8 14 -8 14 8 14 -8 14 8 14 -8 14 8 14 -8 14 8 14 -8 14 8 14 -8 14 8 14 -8 14 8 14 -8 14 8', 3)}
      ${P('M52 232 C70 286 330 286 348 232 C300 252 100 252 52 232 Z')}`],
  ],
};

const RAINBOW = 'linear-gradient(90deg,#ff4d4d,#ffa23d,#ffe03d,#4ddc6a,#3db3ff,#9b5cff)';
const CRAYONS = ['#ff4d6d', '#ff6eb4', '#ffa23d', '#ffe03d', '#4ddc6a', '#1f9e4a', '#3db3ff', '#2f5bd8', '#aa5aff', '#8a5a3c', '#2a2233', '#ffffff', 'url(#cbrb)'];
const svg = (inner, cls = 'page', label = '') =>
  `<svg class="${cls}" viewBox="0 0 400 300"${label ? ` aria-label="${label} coloring page"` : ' aria-hidden="true"'}><g stroke="#2a2233" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${inner}</g></svg>`;
const saved = {}; // "Kid:i" → fills by shape index; lasts until the display reloads

export const coloringChip = () => '<button class="banner cbchip" data-coloring>🖍️ Coloring</button>';

/** Full-screen coloring book in `el` (reuses the #bday overlay). kc(kid) gives each kid's calendar color. */
export function showColoring(el, kc, onClose) {
  let kid = 'Josie', crayon = '#ff6eb4';
  el.classList.add('cb');
  const paint = (root, key) => (saved[key] || []).forEach((f, i) => f && root.querySelectorAll('[data-f]')[i]?.setAttribute('fill', f));
  const shelf = () => {
    el.querySelector('.cb-body').innerHTML = `
      <div class="cb-tabs">${Object.keys(PAGES).map((k) => `<button class="cb-tab${k === kid ? ' on' : ''}" data-kid="${k}" style="--k:${kc(k) || '#aa5aff'}">${k}</button>`).join('')}</div>
      <div class="cb-grid">${PAGES[kid].map(([name, art], i) => `<button class="cb-thumb" data-i="${i}">${svg(art, 'cb-mini')}<span>${name}</span></button>`).join('')}</div>`;
    el.querySelectorAll('.cb-thumb').forEach((b) => paint(b, `${kid}:${b.dataset.i}`));
    el.querySelectorAll('[data-kid]').forEach((b) => (b.onclick = () => { kid = b.dataset.kid; shelf(); }));
    el.querySelectorAll('.cb-thumb').forEach((b) => (b.onclick = () => page(+b.dataset.i)));
    el.querySelector('[data-back]').hidden = true;
  };
  const page = (i) => {
    const key = `${kid}:${i}`, [name, art] = PAGES[kid][i];
    el.querySelector('.cb-body').innerHTML = `${svg(art, 'page', name)}
      <div class="crayons">${CRAYONS.map((c) => `<button class="crayon${c === crayon ? ' on' : ''}" data-c="${c}" style="--c:${c.startsWith('url') ? RAINBOW : c}" aria-label="${c.startsWith('url') ? 'Rainbow' : 'Crayon'}"></button>`).join('')}
        <button class="cb-clear" data-clear>Start over</button></div>`;
    const shapes = [...el.querySelectorAll('.page [data-f]')];
    paint(el, key);
    shapes.forEach((p, n) => (p.onclick = () => { p.setAttribute('fill', crayon); (saved[key] ||= [])[n] = crayon; }));
    el.querySelectorAll('.crayon').forEach((b) => (b.onclick = () => {
      crayon = b.dataset.c; el.querySelectorAll('.crayon').forEach((x) => x.classList.toggle('on', x === b));
    }));
    el.querySelector('[data-clear]').onclick = () => { delete saved[key]; page(i); };
    el.querySelector('[data-back]').hidden = false;
  };
  el.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="cbrb" x1="0" x2="1">${['#ff4d4d', '#ffa23d', '#ffe03d', '#4ddc6a', '#3db3ff', '#9b5cff']
      .map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs></svg>
    <button class="bd-close cb-back" data-back hidden>‹ Pages</button><button class="bd-close" data-close>Done</button>
    <section class="bd-stage cb-body"></section>`;
  el.onclick = (ev) => ev.stopPropagation();
  el.querySelector('[data-back]').onclick = shelf;
  const close = () => { el.hidden = true; el.innerHTML = ''; el.classList.remove('cb'); onClose && onClose(); };
  el.querySelector('[data-close]').onclick = close;
  shelf();
  el.hidden = false;
  return close;
}

