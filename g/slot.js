// Quay hinh: mot engine dung chung cho "Pho Den Long" (denlong) va "Dem Trung Thu" (trungthu).
// Ca van duoc quyet bang rnd truoc, settle mot lan roi moi dien. Math.random chi dung cho hinh.

// ===================== Hinh symbol (khung 100x100) =====================
const slAn = (k, s) => `<g class="sl-a a-${k}">${s}</g>`;
const slStroke = (d, c, wd) => `<path d="${d}" stroke="#3d0b2e" stroke-width="${wd + 5}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const slStarPath = (cx, cy, R, r) => 'M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r : R; return `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`; }).join('L') + 'Z';
// Vien luon song quanh tam, dung cho banh va bo long lan
const slScallop = (cx, cy, r, n, bump) => {
  const p = i => `${(cx + r * Math.cos(i * 2 * Math.PI / n)).toFixed(1)} ${(cy + r * Math.sin(i * 2 * Math.PI / n)).toFixed(1)}`;
  return `M${p(0)}` + Array.from({ length: n }, (_, i) => `A${bump} ${bump} 0 0 1 ${p(i + 1)}`).join('') + 'Z';
};
const slRays = (n = 12, r = 47) => `<path class="sl-rays" d="${Array.from({ length: n }, (_, i) => {
  const a = i * 2 * Math.PI / n, b = a + Math.PI / n * .8, p = t => `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
  return `M50 50L${p(a)}L${p(b)}Z`;
}).join('')}" fill="#fff" opacity=".22"/>`;
const slRibbon = t => `<path d="M8 78h84l-6 9 6 9H8l6-9Z" ${rg('#ff6d8d', '#a80a34')} ${OL}/><text x="50" y="92" font-size="13.5" font-weight="800" text-anchor="middle" fill="#fff6b8" stroke="#5a0020" stroke-width="2.5" paint-order="stroke">${t}</text>`;

// k: [ten, cap quy 0..3, hinh]
const SL_SYM = {
  xanh: ['Đèn xanh', 0, slAn('den', `<path d="M50 3v12" ${LINE}/>${slStroke('M41 80v13M50 80v16M59 80v13', '#ffd23e', 3)}<ellipse cx="50" cy="49" rx="36" ry="29" ${rg('#8afff0', '#0a86b8')} ${OL}/><path d="M50 20C28 30 28 68 50 78M50 20c22 10 22 48 0 58M50 20v58" stroke="#e6ffff" stroke-width="2.5" fill="none" opacity=".8"/><rect x="33" y="13" width="34" height="11" rx="4" fill="url(#gGold)" ${OL}/><rect x="33" y="72" width="34" height="11" rx="4" fill="url(#gGold)" ${OL}/>${gl(30, 40, 6, 11, 25)}`)],
  tim: ['Đèn tím', 0, slAn('den', `<path d="M50 3v14" ${LINE}/>${slStroke('M50 80v16M40 80l-4 13M60 80l4 13', '#ffd23e', 3)}<path d="M32 18H68L86 40V60L68 80H32L14 60V40Z" ${rg('#f2b8ff', '#6a1fc0')} ${OL}/><path d="M32 18 40 40V60L32 80M68 18 60 40V60L68 80M14 40H86M14 60H86" stroke="#ffe27a" stroke-width="2.5" fill="none"/><circle cx="50" cy="50" r="17" ${rg('#fffbe0', '#ffb400')} ${OL}/><path d="M50 37q7 8 0 13-7-5 0-13ZM50 63q-7-8 0-13 7 5 0 13ZM37 50q8-7 13 0-5 7-13 0ZM63 50q-8 7-13 0 5-7 13 0Z" fill="#e0174c"/><rect x="34" y="12" width="32" height="10" rx="4" fill="url(#gGold)" ${OL}/>${gl(27, 32, 4, 9, 40)}`)],
  quat: ['Quạt giấy', 1, slAn('quat', `<path d="M50 82 6 43Q22 8 50 8T94 43Z" ${rg('#fff6d8', '#ffb45a')} ${OL}/><path d="M9 42Q24 12 50 12T91 42" fill="none" stroke="#e0174c" stroke-width="7"/><path d="M50 82 20 30M50 82 34 16M50 82V9M50 82 66 16M50 82 80 30" stroke="#a84a10" stroke-width="2"/><g>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="28" rx="7" ry="10" transform="rotate(${a} 50 37)" ${rg('#ffc4d8', '#e0174c')} stroke="#3d0b2e" stroke-width="2"/>`).join('')}<circle cx="50" cy="37" r="5" fill="url(#gGold)" ${OL}/></g><path d="M50 82 38 71q12-9 24 0Z" ${rg('#c8702a', '#6a2a10')} ${OL}/><circle cx="50" cy="83" r="6" fill="url(#gGold)" ${OL}/>${slStroke('M50 89q-6 3-4 8M50 89q6 3 4 8', '#ff2d4f', 3)}${gl(27, 30, 4, 9, 45)}`)],
  banh: ['Bánh đào', 1, slAn('banh', `<g class="sl-x sl-steam" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M30 20q-8-7 0-15"/><path d="M52 14q-8-6 0-13"/><path d="M73 20q-8-7 0-15"/></g><ellipse cx="50" cy="84" rx="42" ry="11" ${rg('#e8f4ff', '#6a9ae0')} ${OL}/><path d="M50 16C58 28 86 34 86 60 86 80 68 86 50 86S14 80 14 60C14 34 42 28 50 16Z" ${rg('#fff8ea', '#ffb86a')} ${OL}/><path d="M50 17C57 28 78 34 80 48 66 40 56 44 50 56 44 44 34 40 20 48 22 34 43 28 50 17Z" ${rg('#ffb0c8', '#f0406a')} opacity=".85"/><path d="M50 22q10 16 0 34" stroke="#c22a52" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M20 76Q2 74 4 58q18-4 24 14ZM80 76q18-2 16-18-18-4-24 14Z" ${rg('#b8f56a', '#1f8a2a')} ${OL}/>${eye(37, 62, 7)}${eye(63, 62, 7, -1)}${smile(50, 70, 7)}${blush(27, 72)}${blush(73, 72)}${gl(30, 42, 5, 8, 40)}`)],
  trong: ['Trống hội', 2, slAn('trong', `<g class="sl-x sl-boom" stroke="#fff6b8" stroke-width="4" stroke-linecap="round" fill="none"><path d="M9 22Q2 32 6 42M17 14q-9 6-12 14M91 22q7 10 3 20M83 14q9 6 12 14"/></g><path d="M16 40Q8 62 20 80 50 96 80 80 92 62 84 40Z" ${rg('#ff8a7a', '#b80a24')} ${OL}/><path d="M17 49q33 17 66 0M20 76q30 15 60 0" stroke="url(#gGold)" stroke-width="5" fill="none"/>${[[22, 55], [34, 60], [66, 60], [78, 55], [26, 74], [38, 79], [62, 79], [74, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#ffe27a" stroke="#5a1a00" stroke-width="1"/>`).join('')}<circle cx="50" cy="68" r="11" ${rg('#fff6b8', '#f09a12')} ${OL}/><path d="${slStarPath(50, 68, 8, 3.5)}" fill="#c3103f"/><ellipse cx="50" cy="40" rx="35" ry="14" ${rg('#fffdf0', '#e8c488')} ${OL}/><ellipse cx="50" cy="40" rx="24" ry="9" fill="none" stroke="#c8702a" stroke-width="2.5"/><g class="sl-stick">${slStroke('M20 12 45 37M80 12 55 37', '#e8a368', 5)}<circle cx="45" cy="37" r="6" ${rg('#ff9ab0', '#c8102e')} ${OL}/><circle cx="55" cy="37" r="6" ${rg('#ff9ab0', '#c8102e')} ${OL}/></g>${gl(24, 66, 4, 8, 20)}`)],
  meo: ['Mèo tài lộc', 2, slAn('meo', `<path d="M22 58q-8 36 28 37t28-37Z" ${rg('#ffffff', '#ffd2a8')} ${OL}/>${mir(`<path d="M24 32 20 8 42 20Z" ${rg('#ffb45a', '#e8701a')} ${OL}/><path d="M27 25 25 15 35 21Z" fill="#ff9ab0"/>`, 50)}<ellipse cx="50" cy="39" rx="31" ry="25" ${rg('#ffffff', '#ffd9b4')} ${OL}/><path d="M42 15q8 13 16 0Z" fill="#ff9a3c"/>${eye(38, 37, 7)}${eye(62, 37, 7, -1)}<path d="M46 47h8l-4 4Z" fill="#ff4d7a" ${OL}/><path d="M50 51q-4 6-9 2M50 51q4 6 9 2" ${LINE}/><path d="M24 45 9 42M25 50l-14 3M76 45l15-3M75 50l14 3" ${LINE}/>${blush(29, 50)}${blush(71, 50)}<path d="M26 58q24 12 48 0l-1 8q-23 11-46 0Z" ${rg('#ff7a8c', '#c8102e')} ${OL}/><circle cx="50" cy="71" r="7" fill="url(#gGold)" ${OL}/><ellipse cx="38" cy="83" rx="15" ry="12" ${rg('#fff6b8', '#f09a12')} ${OL}/><text x="38" y="89" font-size="16" font-weight="800" text-anchor="middle" fill="#9a4a00">Ω</text><ellipse cx="54" cy="87" rx="8" ry="7" fill="#fff" ${OL}/><g class="sl-paw">${slStroke('M72 74q16-4 14-30', '#fff2e2', 11)}<ellipse cx="85" cy="41" rx="10" ry="10" fill="#fff" ${OL}/><circle cx="85" cy="43" r="4" fill="#ff9ab0"/></g>`)],
  lan: ['Đầu lân', 3, slAn('lan', `<path d="${slScallop(50, 56, 39, 16, 8.5)}" ${rg('#ffffff', '#ffd2e0')} ${OL}/><path d="M50 4q9 8 4 20h-8Q41 12 50 4Z" fill="url(#gGold)" ${OL}/>${mir(`<path class="sl-ear" d="M24 30Q2 28 4 8q18-2 28 14Z" ${rg('#7dffb0', '#0a8a5a')} ${OL}/><path d="M22 25Q10 22 10 14q10 0 16 8Z" fill="#ff7a94"/>`, 50)}<path d="M50 17C76 17 88 34 85 52 84 64 74 70 50 70S16 64 15 52C12 34 24 17 50 17Z" ${rg('#ff8a5a', '#c8081e')} ${OL}/><circle cx="50" cy="29" r="9" ${rg('#ffffff', '#6ad0ff')} stroke="url(#gGold)" stroke-width="4"/>${mir(`<path d="M19 40q4-15 26-6l-3 7q-12-7-23-1Z" fill="url(#gGold)" ${OL}/>`, 50)}${eye(34, 47, 10)}${eye(66, 47, 10, -1)}<g class="sl-jaw"><path d="M22 66q28 8 56 0 0 27-28 27T22 66Z" ${rg('#ff6a6a', '#a8041a')} ${OL}/><path d="M29 70q21 6 42 0-2 16-21 16t-21-16Z" fill="#5a0618"/><path d="M38 84q12-12 24 0-12 6-24 0Z" fill="#ff7a94"/><path d="M29 70l6 7 6-6 9 7 9-7 6 6 6-7q-21 6-42 0Z" fill="#fff"/></g><ellipse cx="50" cy="61" rx="17" ry="9" ${rg('#fff6b8', '#f09a12')} ${OL}/><circle cx="43" cy="61" r="2.8" fill="#7a2500"/><circle cx="57" cy="61" r="2.8" fill="#7a2500"/>${blush(22, 58)}${blush(78, 58)}${gl(29, 27, 8, 3, -35)}`)],
  wild: ['Đèn thần', 3, slAn('wild', `<circle class="sl-x sl-aura" cx="50" cy="44" r="44" fill="url(#gHalo)"/>${slStroke('M36 72v20M64 72v20', '#ffd23e', 4)}<ellipse cx="50" cy="45" rx="38" ry="29" ${rg('#ffb07a', '#d3081e')} ${OL}/><path d="M50 16C24 26 24 64 50 74M50 16c26 10 26 48 0 58" stroke="url(#gGold)" stroke-width="4" fill="none"/><circle cx="50" cy="45" r="17" ${rg('#fff6b8', '#f09a12')} ${OL}/><text x="50" y="55" font-size="28" font-weight="800" text-anchor="middle" fill="#c3103f">Ω</text><path d="M32 18 28 2l12 8 10-10 10 10 12-8-4 16Z" fill="url(#gGold)" ${OL}/><circle cx="50" cy="11" r="3.5" fill="#ff2d4f"/>${gl(24, 34, 5, 10, 35)}${slRibbon('THAY')}`)],
  lixi: ['Lì xì', 3, slAn('lixi', `<g class="sl-x sl-pop">${coin(20, 18, 11)}${coin(80, 16, 12, 20)}${coin(50, 6, 10, 5)}</g><g transform="rotate(-5 50 46)"><rect x="21" y="10" width="58" height="76" rx="8" ${rg('#ff7a6a', '#c0061e')} ${OL}/><rect x="26" y="15" width="48" height="66" rx="5" fill="none" stroke="#ffd23e" stroke-width="2" stroke-dasharray="4 3"/><path d="M21 18q0-8 8-8h42q8 0 8 8L50 42Z" ${rg('#ffb08a', '#e0201e')} ${OL}/><circle cx="50" cy="44" r="15" ${rg('#fff6b8', '#f09a12')} ${OL}/><text x="50" y="50" font-size="15" font-weight="800" text-anchor="middle" fill="#a8041a">PHÚC</text></g>${slRibbon('MIỄN PHÍ')}`)],

  buoi: ['Bưởi', 0, slAn('buoi', `<path d="M50 14c8 0 10 6 12 10 18 6 28 20 28 36 0 22-18 33-40 33S10 82 10 60c0-16 10-30 28-36 2-4 4-10 12-10Z" ${rg('#efff9a', '#4aa81a')} ${OL}/><g fill="#3a8a12" opacity=".5">${[[22, 56], [28, 40], [72, 42], [80, 58], [24, 72], [76, 74], [50, 34], [62, 84], [38, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g><path d="M50 16q-2-10 4-14" ${LINE}/><path class="sl-leaf" d="M54 10q22-12 36 4-20 14-36-4Z" ${rg('#8af05a', '#0f7a2a')} ${OL}/>${eye(37, 57, 8)}${eye(63, 57, 8, -1)}${smile(50, 69, 9)}${blush(26, 70)}${blush(74, 70)}${gl(32, 40, 5, 10, 40)}`)],
  ca: ['Đèn cá chép', 0, slAn('ca', `${slStroke('M46 4v18', '#e8a368', 3)}<path d="M66 50Q80 24 96 20 88 50 96 82 80 76 66 58Z" ${rg('#fff39a', '#ff5a1f')} ${OL}/><path d="M32 28Q44 8 66 18L60 34Z" ${rg('#fff39a', '#ff5a1f')} ${OL}/><path d="M34 74q4 16 22 18l-2-20Z" ${rg('#fff39a', '#ff5a1f')} ${OL}/><path d="M6 52C12 22 56 16 76 50 56 86 12 80 6 52Z" ${rg('#ffd08a', '#e8301a')} ${OL}/><path d="M42 30q10 8 0 17 10 8 0 17 8 5 0 12M56 36q9 7 0 14 9 7 0 14" stroke="url(#gGold)" stroke-width="4" fill="none" stroke-linecap="round"/>${eye(25, 45, 9, -1)}<circle cx="9" cy="61" r="5" fill="#8a1030" ${OL}/>${blush(29, 63)}${gl(27, 31, 9, 3, -20)}${slStroke('M40 80v12M48 80v16', '#ffd23e', 2.5)}`)],
  sao: ['Đèn ông sao', 1, slAn('sao', `${slStroke('M50 60v36', '#e8a368', 5)}<circle cx="50" cy="45" r="40" fill="none" stroke="#3d0b2e" stroke-width="9"/><circle cx="50" cy="45" r="40" fill="none" stroke="#2fe08a" stroke-width="4.5" stroke-dasharray="9 5"/><path d="${slStarPath(50, 45, 42, 17)}" ${rg('#fff39a', '#ff8a00')} ${OL}/><path d="M50 45 50 3 60 31ZM50 45 90 32 66 50ZM50 45 75 79 50 62ZM50 45 25 79 34 50ZM50 45 10 32 40 31Z" fill="#ff2d4f"/><path d="${slStarPath(50, 45, 42, 17)}" ${LINE}/><circle cx="50" cy="45" r="11" ${rg('#ffffff', '#ffd23e')} ${OL}/><path d="${slStarPath(50, 45, 7, 3)}" fill="#e0174c"/>${slStroke('M14 66l-4 16M86 66l4 16', '#ff6ab0', 3)}`)],
  banhtt: ['Bánh trung thu', 1, slAn('banhtt', `<ellipse cx="50" cy="86" rx="40" ry="8" fill="#12002e" opacity=".35"/><path d="${slScallop(50, 56, 37, 12, 11)}" ${rg('#d88a3a', '#7a3808')} ${OL}/><path d="${slScallop(50, 45, 37, 12, 11)}" ${rg('#ffe29a', '#d0761a')} ${OL}/><circle cx="50" cy="45" r="27" fill="none" stroke="#9a4a0a" stroke-width="3"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M50 45q-9-9 0-21 9 12 0 21Z" transform="rotate(${a} 50 45)" ${rg('#fff0b8', '#e89a2a')} stroke="#9a4a0a" stroke-width="2.2"/>`).join('')}<circle cx="50" cy="45" r="7" ${rg('#fff6b8', '#ff8a1f')} stroke="#9a4a0a" stroke-width="2.2"/>${gl(30, 27, 8, 4, -35)}`)],
  tho: ['Thỏ ngọc', 2, slAn('tho', `${mir(`<g class="sl-ear"><path d="M30 34Q10 2 24 3q17 2 19 27Z" ${rg('#ffffff', '#ffb8d8')} ${OL}/><path d="M29 26Q18 8 25 9q9 3 11 18Z" fill="#ff8ab0"/></g>`, 44)}<ellipse cx="42" cy="78" rx="27" ry="18" ${rg('#ffffff', '#c8d8ff')} ${OL}/><ellipse cx="44" cy="48" rx="31" ry="26" ${rg('#ffffff', '#ffd0e4')} ${OL}/>${eye(33, 45, 7.5)}${eye(56, 45, 7.5, -1)}<path d="M41 56h7l-3.5 4Z" fill="#ff4d7a" ${OL}/><path d="M44 61q-4 5-9 1M44 61q5 5 10 1" ${LINE}/>${blush(24, 58)}${blush(66, 58)}<g class="sl-chay">${slStroke('M82 40v30', '#e8a368', 6)}<rect x="74" y="32" width="16" height="12" rx="5" ${rg('#f0b078', '#8a4a20')} ${OL}/></g><path d="M62 70h36l-5 20q-13 8-26 0Z" ${rg('#8affd8', '#0a8a78')} ${OL}/><ellipse cx="80" cy="70" rx="18" ry="5" ${rg('#e6fff6', '#5ad0b0')} ${OL}/><ellipse cx="62" cy="72" rx="8" ry="7" fill="#fff" ${OL}/>`)],
  cuoi: ['Chú Cuội', 2, slAn('cuoi', `<g class="sl-leaf">${[[16, 24, -35], [30, 10, -5], [84, 22, 40], [70, 9, 10], [10, 46, -70]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="12" transform="rotate(${r} ${x} ${y})" ${rg('#b8f56a', '#1f7a2a')} ${OL}/>`).join('')}</g><path d="M16 96q2-30 34-30t34 30Z" ${rg('#e0a060', '#7a3a14')} ${OL}/><path d="M39 68 50 84 61 68Z" fill="#ffd9b0" ${OL}/><path d="M50 84v12" ${LINE}/>${mir(`<circle cx="21" cy="46" r="7" ${rg('#ffe0c0', '#e8a070')} ${OL}/>`, 50)}<ellipse cx="50" cy="44" rx="28" ry="27" ${rg('#ffe8cc', '#f0a870')} ${OL}/><path d="M21 42Q18 12 50 13T79 42Q70 28 62 30 58 24 52 30 38 24 21 42Z" ${rg('#5a3a6a', '#170a2a')} ${OL}/><path d="M44 14q-2-12 12-9-2 6-6 10Z" fill="#2a1438" ${OL}/><path d="M23 30q27-12 54 0l-2 7q-25-11-50 0Z" ${rg('#ff7a8c', '#c8102e')} ${OL}/>${eye(39, 47, 6.5)}${eye(61, 47, 6.5, -1)}${smile(50, 57, 8)}${blush(31, 57)}${blush(69, 57)}<g class="sl-sao">${slStroke('M28 84 92 66', '#ffd23e', 6)}<g fill="#5a2400"><circle cx="62" cy="74.5" r="1.6"/><circle cx="70" cy="72" r="1.6"/><circle cx="78" cy="70" r="1.6"/></g><circle cx="36" cy="83" r="7" fill="#ffd9b0" ${OL}/><circle cx="54" cy="78" r="6.5" fill="#ffd9b0" ${OL}/></g><g class="sl-x sl-note" fill="#fff" font-size="17" font-weight="800"><text x="84" y="50">♪</text><text x="4" y="72">♫</text></g>`)],
  hang: ['Chị Hằng', 3, slAn('hang', `<g class="sl-lua">${slStroke('M12 92C2 62 6 34 24 22 40 2 72 4 84 26 96 44 88 66 96 82', '#7ae8ff', 6)}</g><path d="M22 70Q10 30 30 16 50 2 70 16 90 30 78 70Z" ${rg('#4a3a7a', '#140a2a')} ${OL}/>${mir(`<circle cx="24" cy="22" r="11" ${rg('#4a3a7a', '#140a2a')} ${OL}/>`, 50)}<path d="M14 97q6-30 36-30t36 30Z" ${rg('#ffc4e0', '#e0288a')} ${OL}/><path d="M34 71 50 90 66 71" stroke="url(#gGold)" stroke-width="5" fill="none"/><ellipse cx="50" cy="45" rx="23" ry="26" ${rg('#fff0e0', '#ffc4a0')} ${OL}/><path d="M27 42Q26 18 50 19T73 42Q62 40 54 27 46 40 27 42Z" ${rg('#4a3a7a', '#140a2a')} ${OL}/>${eye(40, 47, 6)}${eye(60, 47, 6, -1)}<path d="M32 39l-4-3M68 39l4-3" ${LINE}/><path d="M44 60q6 6 12 0-6 2-12 0Z" fill="#e0174c" ${OL}/>${blush(34, 57)}${blush(66, 57)}<g>${[0, 72, 144, 216, 288].map(a => `<circle cx="71" cy="16" r="5" transform="rotate(${a} 71 22)" fill="url(#gGold)" stroke="#7a3000" stroke-width="1.5"/>`).join('')}<circle cx="71" cy="22" r="4" fill="#ff2d4f"/></g><circle cx="50" cy="30" r="3" fill="#ff2d4f"/>`)],
  trang: ['Mặt trăng', 3, slAn('trang', `<circle class="sl-x sl-aura" cx="50" cy="50" r="48" fill="url(#gHalo)"/><circle cx="50" cy="46" r="37" ${rg('#fffef0', '#ffc62e')} ${OL}/><g fill="#f0a820" opacity=".55"><circle cx="30" cy="30" r="6"/><circle cx="70" cy="28" r="4"/><circle cx="76" cy="52" r="5"/><circle cx="24" cy="54" r="3.5"/></g>${eye(38, 42, 8)}${eye(62, 42, 8, -1)}${smile(50, 55, 9)}${blush(27, 55)}${blush(73, 55)}<g class="sl-may"><path d="M6 86q-6-14 10-16 4-14 20-8 10-8 18 4 16-4 16 10 12 8-2 14H18Q8 92 6 86Z" ${rg('#ffffff', '#a8b8ff')} ${OL}/><path d="M66 82q-2-12 10-12 8-8 14 3 10 3 4 11Z" ${rg('#ffffff', '#a8b8ff')} ${OL}/></g>${spark(14, 18, 8)}${spark(88, 14, 9)}`)],
};

// Nen theo cap quy: cang quy cang ruc, co tia sang
const SL_BG = [['#7aa8ff', '#26146a'], ['#6af0c8', '#0a4a6a'], ['#ffb45a', '#8a1048'], ['#fff3a0', '#f06a00']];
const slIcon = k => {
  const [name, t, art] = SL_SYM[k];
  return `<svg class="sl-i t${t}" viewBox="0 0 100 100" role="img" aria-label="${name}"><rect x="2" y="2" width="96" height="96" rx="18" ${rg(...SL_BG[t])} stroke="${t ? 'url(#gGold)' : '#b8a0ff'}" stroke-width="${2 + t}"/>${t > 1 ? slRays(t === 3 ? 14 : 8) : ''}${t === 3 ? '<circle cx="50" cy="48" r="44" fill="url(#gHalo)" opacity=".65"/>' : ''}<path d="M7 24Q8 8 24 7h52q16 1 17 17-43-14-86 0Z" fill="#fff" opacity=".22"/><g transform="translate(6 6) scale(.88)">${art}</g></svg>`;
};

// ===================== Toan: Pho Den Long =====================
// w: trong so moi o (doc lap). p: he so 3/4/5 hinh tinh theo muc cuoc dong (muc dat / 20), deu chan nen luon tra so nguyen
const SL_DL = {
  w: { xanh: 17, tim: 16, quat: 14, banh: 13, trong: 11, meo: 9, lan: 8, wild: 4, lixi: 4 },
  p: { xanh: [6, 16, 50], tim: [6, 16, 60], quat: [8, 20, 80], banh: [10, 30, 120], trong: [16, 46, 180], meo: [20, 60, 240], lan: [30, 120, 500], wild: [60, 300, 1500] },
  scat: { 3: 2, 4: 10, 5: 50 }, // nhan voi ca muc dat
  free: { 3: 8, 4: 12, 5: 15 },
  freeMul: 2,
};
const SL_LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0],
  [2, 1, 1, 1, 2], [1, 0, 1, 2, 1], [1, 2, 1, 0, 1], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2], [1, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 0, 1, 0, 0], [2, 2, 1, 2, 2], [0, 2, 0, 2, 0]];
const slBag = w => Object.entries(w).flatMap(([k, n]) => Array(n).fill(k));
const SL_DLBAG = slBag(SL_DL.w);

// Mot dong tu trai sang: lay cach tra cao nhat giua chuoi den than va chuoi hinh dau tien (den than thay duoc)
function slLine(cells) {
  let lead = 0;
  while (lead < 5 && cells[lead] === 'wild') lead++;
  let best = { sym: 'wild', n: lead, pay: lead >= 3 ? SL_DL.p.wild[lead - 3] : 0 };
  const s = cells[lead];
  if (s && s !== 'lixi') {
    let n = lead + 1;
    while (n < 5 && (cells[n] === s || cells[n] === 'wild')) n++;
    const pay = n >= 3 ? SL_DL.p[s][n - 3] : 0;
    if (pay > best.pay) best = { sym: s, n, pay };
  }
  return best;
}
// Cham mot man 5 cot x 3 hang: grid[cot][hang]
function slDlSpin(grid, bet, mul = 1) {
  const lines = [];
  SL_LINES.forEach((l, i) => { const b = slLine(l.map((row, c) => grid[c][row])); if (b.pay) lines.push({ i, sym: b.sym, n: b.n, win: b.pay * bet / 20 * mul }); });
  const sc = [];
  grid.forEach((col, c) => col.forEach((k, r) => { if (k === 'lixi') sc.push([c, r]); }));
  const scWin = sc.length >= 3 ? SL_DL.scat[Math.min(sc.length, 5)] * bet * mul : 0;
  return { grid, lines, sc, scWin, mul, win: lines.reduce((s, x) => s + x.win, scWin) };
}
// Ca van: man chinh, neu 3+ li xi thi them cac man mien phi (khong cong them luot)
function slDlRound(bet, r = rnd) {
  const grid = () => Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => SL_DLBAG[r(SL_DLBAG.length)]));
  const base = slDlSpin(grid(), bet), spins = [base];
  const free = base.sc.length >= 3 ? SL_DL.free[Math.min(base.sc.length, 5)] : 0;
  for (let i = 0; i < free; i++) spins.push(slDlSpin(grid(), bet, SL_DL.freeMul));
  return { spins, free, total: tronBuoc(spins) };
}

// ===================== Toan: Dem Trung Thu =====================
// p: tong tra theo phan muoi muc dat cho 8-9, 10-11, 12+ hinh (muc dat le thi tong ca van duoc lam tron, tronBuoc)
const SL_TT = {
  w: { buoi: 19, ca: 18, sao: 16, banhtt: 14, tho: 12, cuoi: 10, hang: 7, trang: 4 },
  p: { buoi: [2, 4, 10], ca: [2, 5, 12], sao: [3, 6, 15], banhtt: [4, 10, 25], tho: [5, 12, 30], cuoi: [8, 18, 50], hang: [12, 30, 80], trang: [30, 80, 250] },
  mul: [1, 2, 3, 5, 8],
};
const SL_TTBAG = slBag(SL_TT.w);
const slTier = n => n >= 12 ? 2 : n >= 10 ? 1 : 0;

// Moi buoc: man hinh va cac hinh trung; hinh trung no, hinh tren roi xuong, o trong duoc boc moi
function slTtRound(bet, r = rnd) {
  const draw = () => SL_TTBAG[r(SL_TTBAG.length)];
  let grid = Array.from({ length: 6 }, () => Array.from({ length: 5 }, draw));
  const steps = [];
  for (let i = 0; ; i++) {
    const count = {};
    for (const col of grid) for (const k of col) count[k] = (count[k] || 0) + 1;
    const mult = SL_TT.mul[Math.min(i, SL_TT.mul.length - 1)];
    const hits = Object.keys(count).filter(k => count[k] >= 8).map(k => ({ sym: k, n: count[k], win: SL_TT.p[k][slTier(count[k])] * bet / 10 * mult }));
    steps.push({ grid, hits, mult, win: hits.reduce((s, h) => s + h.win, 0) });
    if (!hits.length) break;
    grid = grid.map(col => { const keep = col.filter(k => count[k] < 8); return [...Array.from({ length: 5 - keep.length }, draw), ...keep]; });
  }
  return { steps, total: tronBuoc(steps) };
}

// ===================== Tu quay va phep tinh thang (g/quay.js dung chung) =====================
// Chi la giao dien: so luot va muc dung nam trong trinh duyet, moi luot van tru / cong chip nhu bam tay
const TQ_LUOT = [10, 30, 50], TQ_LO = [0, 10, 30, 100]; // TQ_LO: so lan muc dat, 0 = khong gioi han
const tq = { n: 10, lo: 0, thuong: false, lon: false };
// Cau bao ly do dung sau mot van, '' = quay tiep. dau: chip luc bam bat dau. Muc lo: khong quay them luot co the lo qua muc
const tqDung = ({ bet, net, bonus, chip, dau }) => bonus && tq.thuong ? 'Dừng tự quay: đã vào vòng thưởng.'
  : net >= bet * 8 && tq.lon ? 'Dừng tự quay: thắng lớn.'
  : tq.lo && dau - chip + bet > tq.lo * bet ? 'Dừng tự quay: chạm mức lỗ đã chọn.' : '';
function tqVe(el, coThuong) {
  const nut = (k, v, chu, on) => `<button type="button" data-tq="${k}" data-v="${v}" aria-pressed="${on}">${chu}</button>`;
  el.innerHTML = `<p>Số lượt</p><div>${TQ_LUOT.map(n => nut('n', n, n, tq.n === n)).join('')}</div>
    <p>Lỗ tối đa (chip)</p><div>${TQ_LO.map(n => nut('lo', n, n ? fmt(n * stake) : 'Không giới hạn', tq.lo === n)).join('')}</div>
    ${coThuong ? `<div>${nut('thuong', '', 'Dừng khi vào vòng thưởng', tq.thuong)}</div>` : ''}
    <div>${nut('lon', '', 'Dừng khi thắng lớn (từ 8 lần mức đặt)', tq.lon)}</div>
    <div>${nut('dong', '', 'Đóng', false)}<button type="button" class="tq-go" data-tq="go">Bắt đầu tự quay</button></div>`;
}
// Cho toi khi may chu nhan ban luu. con() = nguoi choi chua bam Dung, chua roi tro
async function tqCho(con, cho, bao) {
  if (!window.chuaLuu?.()) return;
  bao('Tạm dừng tự quay: đang chờ lưu lên máy chủ.');
  while (con() && window.chuaLuu()) await cho(1000);
  if (con()) bao('&nbsp;');
}
const tqDong = el => { el.hidden = true; el.hidePopover?.(); };
// Mo / dong bang chon; bam Bat dau thi goi chay()
function tqMo(el, coThuong, chay) {
  if (!el.hidden) return tqDong(el);
  tqVe(el, coThuong); el.hidden = false; el.showPopover?.(); // popover: noi len tren hop thoai cua tro, khong bi khung cuon cat
  el.onclick = e => {
    const b = e.target.closest('[data-tq]');
    if (!b) return;
    const k = b.dataset.tq;
    if (k === 'go' || k === 'dong') { tqDong(el); if (k === 'go') chay(); return; }
    if (k === 'n' || k === 'lo') tq[k] = +b.dataset.v; else tq[k] = !tq[k];
    tqVe(el, coThuong);
  };
}
const tqSo = x => fmt(Math.round(x * 100) / 100);
const tqChu = t => `<span>${t}</span>`;
// Mot phep tinh. ve: [[chu, so chip truoc he so, chu da la phep nhan thi khong ghi them so]]; mul: he so ca buoc; win: so chip that cua buoc (co the lech do lam tron chip le)
function tqPhep(ve, mul, win) {
  if (!ve.length) return '';
  const tong = ve.reduce((s, x) => s + x[1], 0), mot = ve.length === 1;
  let t = ve.map(([chu, v, nhan]) => nhan ? chu : `${chu} ${tqSo(v)}`).join(' + ');
  if (mul > 1) t = `${mot ? t : `(${t})`} × ${tqChu(`hệ số nhân ${mul}`)}`;
  const lech = Math.abs(tong * mul - win) > 1e-6;
  if (mot && mul <= 1 && !lech) return `${ve[0][0]} = ${tqSo(win)}`;
  return `${t} ${lech ? '≈' : '='} ${tqSo(win)}${lech ? ` ${tqChu('(làm tròn)')}` : ''}`;
}
// Ca van nhieu buoc: tong tung phan, vd "Luot dau 40 + 8 luot mien phi 720 = 760"
const tqCong = phan => !phan.length ? '' : `${phan.map(([chu, v]) => `${tqChu(chu)} ${tqSo(v)}`).join(' + ')} = ${tqSo(phan.reduce((s, x) => s + x[1], 0))}`;

// ===================== Cau day luat luc cho (g/quay.js dung chung) =====================
// Doi cau moi 5 giay khi khong quay; Giam chuyen dong thi dung yen o cau dang hien. Cac cau xep chong mot cho nen doi cau khong day bo cuc
const TQ_CAU_CHUNG = 'Mỗi ván bốc ngẫu nhiên, không theo ván trước.';
let tqCauHen = 0;
const tqCauVe = cau => `<p class="tq-cau">${cau.map((c, i) => `<span class="${i ? '' : 'on'}">${c}</span>`).join('')}</p>`;
const tqCauDung = () => { clearInterval(tqCauHen); tqCauHen = 0; };
function tqCauDoi() {
  const l = still() ? [] : Array.from(document.querySelectorAll('.tq-cau span')), i = l.findIndex(e => e.classList.contains('on'));
  if (l.length < 2) return;
  l[i]?.classList.remove('on'); l[(i + 1) % l.length].classList.add('on');
}
const tqCauChay = cho => { if (!cho) tqCauDung(); else tqCauHen ||= setInterval(tqCauDoi, 5000); };

// ===================== Hang nut Quay nhanh / Quay / Tu quay (g/quay.js, g/vuontrai.js dung chung) =====================
// m: may cua mot tep, doc va ghi thang bien cua tep do (g/choi.js, g/xemthu.js, dev/ cung dung cac bien ay).
// { p: tien to id, tok, ban: dang quay, nhanh, auto: so luot con, dau: chip luc bat dau, ve(): ve lai nut, bao(chu), cho(ms), quay() }
// quay phai goi qua ten ham (() => slSpin()), khong giu ham: g/choi.js thay slSpin / qySpin / vtSpin khi may chu giu chip
const tqNut = p => `<div class="${p}-btns"><button class="go alt" id="${p}Fast">Quay nhanh</button><button class="go ${p}-spin" id="act">Quay</button><button class="go alt" id="${p}Auto">Tự quay</button></div>
    <div class="tq" id="${p}Tq" popover="manual" role="group" aria-label="Tự quay" hidden></div>`;
function tqNutVe(m) {
  const { p, auto } = m, khoa = m.ban || auto > 0;
  document.querySelectorAll('#body [data-stake]').forEach(b => { b.disabled = khoa; b.setAttribute('aria-pressed', +b.dataset.stake === stake); });
  $('act').disabled = khoa;
  $(p + 'Fast').setAttribute('aria-pressed', m.nhanh);
  $(p + 'Auto').textContent = auto ? `Dừng (${auto})` : 'Tự quay';
  $(p + 'Auto').setAttribute('aria-pressed', auto > 0);
}
function tqNutGan(m, coThuong) {
  $('act').onclick = () => { if (!m.ban) m.quay(); };
  $(m.p + 'Fast').onclick = () => { m.nhanh = !m.nhanh; m.ve(); };
  $(m.p + 'Auto').onclick = () => {
    if (m.auto) { m.auto = 0; return m.ve(); }
    tqMo($(m.p + 'Tq'), coThuong, () => {
      m.auto = tq.n; m.dau = w.chip;
      if (m.ban) m.ve(); else m.quay();
    });
  };
}
// Sau khi dien xong mot van (m.ban da ve false): het chip hay cham muc dung thi thoi, con lai thi cho roi quay tiep
async function tqTiep(m, { bet, net, bonus, tok }) {
  if (m.auto && w.chip < stake) { m.auto = 0; m.bao(need); }
  const ly = m.auto ? tqDung({ bet, net, bonus, chip: w.chip, dau: m.dau }) : '';
  if (ly) { m.auto = 0; $(m.p + 'Msg').insertAdjacentHTML('beforeend', ` <span>${ly}</span>`); }
  m.ve();
  if (!m.auto) return;
  const con = () => tok === m.tok && m.auto && !m.ban;
  await m.cho(still() ? 900 : net > 0 ? 1500 : 650);
  await tqCho(con, m.cho, m.bao);
  if (!con()) return;
  if (document.hidden === true) { m.auto = 0; m.ve(); return $(m.p + 'Msg').insertAdjacentHTML('beforeend', ' <span>Đã dừng: trang đang ẩn.</span>'); } // nhu loat tu dong o mini.js
  m.quay();
}

// Phep tinh cua mot man Pho Den Long (co lines) hoac mot lan trung Dem Trung Thu (co hits)
function slTinh(s) {
  const mul = s.mul ?? s.mult ?? 1, ten = (n, k) => tqChu(`${n} ${SL_SYM[k][0]}`);
  const ve = (s.lines || s.hits).map(x => [ten(x.n, x.sym), x.win / mul]);
  if (s.scWin) ve.push([ten(s.sc.length, 'lixi'), s.scWin / mul]);
  return tqPhep(ve, mul, s.win);
}
// Dong hien sau van: mot buoc trung thi phep tinh cua buoc do, nhieu buoc thi cong lai
function slTinhVan(res) {
  const buoc = (res.spins || res.steps).filter(s => s.win);
  if (buoc.length < 2) return buoc.length ? slTinh(buoc[0]) : '';
  if (!res.spins) return tqCong(buoc.map((s, i) => [`Lần nổ ${i + 1}`, s.win]));
  const [dau, ...them] = res.spins, phu = them.reduce((s, x) => s + x.win, 0);
  return tqCong([['Lượt đầu', dau.win], [`${res.free} lượt miễn phí`, phu]].filter(x => x[1]));
}
const slCalc = t => { $('slTinh').innerHTML = t; };

// ===================== Engine dien =====================
const SL_GAME = {
  denlong: { name: 'Phố Đèn Lồng', cols: 5, rows: 3, w: SL_DL.w, round: slDlRound, start: 'Chọn mức rồi quay', hero: 'lan',
    cau: ['Dòng trúng cần từ 3 hình giống nhau, liền từ cột 1.', 'Đèn thần thay mọi hình trừ Lì xì.', `3 · 4 · 5 lì xì trở lên được ${[3, 4, 5].map(n => SL_DL.free[n]).join(' · ')} lượt miễn phí.`, TQ_CAU_CHUNG] },
  trungthu: { name: 'Đêm Trung Thu', cols: 6, rows: 5, w: SL_TT.w, round: slTtRound, start: 'Đủ 8 hình giống nhau là trúng', hero: 'hang',
    cau: ['Đủ 8 hình giống nhau ở ô bất kỳ là trúng.', 'Hình trúng nổ, hình trên rơi xuống, hình mới bù vào.', `Trúng nối tiếp: hệ số ${SL_TT.mul.slice(0, -1).map(m => 'x' + m).join(', ')}, rồi giữ x${SL_TT.mul.at(-1)}.`, TQ_CAU_CHUNG] },
};
let slLuot = false; // nguoi choi da cham de bo qua phan dien
let slId = 'denlong', slTok = 0, slBusy = false, slFast = false, slAuto = 0, slDau = 0, slTimers = [], slCountT;
const slLast = {};

const slCho = new Set();
const slMs = ms => slLuot ? 0 : ms * (slFast ? .35 : 1);
const slWait = ms => new Promise(ok => { const xong = () => { slCho.delete(xong); ok(); }; slCho.add(xong); slTimers.push(setTimeout(xong, slMs(ms))); });
const slSfx = name => slLuot || window.sfx?.(name);
// Hieu ung them quanh khung; dang bo qua thi thoi
const slHd = fn => { if (!slLuot && !still()) fn(); };
const slEls = sel => Array.from(document.querySelectorAll(sel));
const slCell = (c, r) => $(`sl-${c}-${r}`);
const slRandGrid = g => { const keys = Object.keys(g.w).filter(k => k !== 'lixi' && k !== 'wild'); return Array.from({ length: g.cols }, () => Array.from({ length: g.rows }, () => keys[Math.floor(Math.random() * keys.length)])); };
const slPut = (c, r, k, cls = '') => { const e = slCell(c, r); e.className = 'sl-c ' + cls; e.innerHTML = slIcon(k); return e; };
const slPaint = grid => grid.forEach((col, c) => col.forEach((k, r) => slPut(c, r, k)));
const slMsg = t => { $('slMsg').innerHTML = t; };
// So thang cong don: co tien thi o sang len
const slWinOn = n => { const e = $('slWin'); e.classList.toggle('co', n > 0); return e; };
const slSetWin = n => { clearInterval(slCountT); slWinOn(n).textContent = fmt(n); };
// Dem so tang dan; goi lai se huy lan dem truoc
function slCount(el, from, to, ms) {
  clearInterval(slCountT);
  const t0 = performance.now(), dur = slMs(ms);
  slCountT = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / dur);
    el.textContent = fmt(Math.round(from + (to - from) * k));
    if (k === 1) clearInterval(slCountT);
  }, 50);
}

function slPaytable() {
  const row = (k, name, vals) => `<div>${slIcon(k)}<em>${name}</em>${vals.map(v => `<b>${fmt(v)}</b>`).join('')}</div>`;
  const rows = (table, keys, unit) => keys.map(k => row(k, SL_SYM[k][0], table[k].map(v => v * unit))).join('');
  const head = cols => `<div class="sl-head"><span></span><span></span>${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
  if (slId === 'denlong') {
    const mini = l => `<svg viewBox="0 0 50 30" aria-hidden="true">${[0, 1, 2, 3, 4].flatMap(c => [0, 1, 2].map(r => `<rect x="${c * 10 + 1}" y="${r * 10 + 1}" width="8" height="8" rx="2" fill="${l[c] === r ? '#ffd23e' : '#ffffff22'}"/>`)).join('')}</svg>`;
    return `<p class="rule">Chip nhận cho một dòng ở mức đặt ${stake}, với 3 · 4 · 5 hình liền nhau từ trái sang.</p>
      <div class="sl-pays">${head([3, 4, 5])}${rows(SL_DL.p, Object.keys(SL_DL.p).reverse(), stake / 20)}
      ${row('lixi', `${SL_SYM.lixi[0]} (ô bất kỳ)`, [3, 4, 5].map(n => SL_DL.scat[n] * stake))}</div>
      <p class="rule">Đèn thần thay mọi hình trừ Lì xì. Mỗi dòng trả một lần, lấy mức cao nhất; các dòng cộng dồn.</p>
      <p class="rule">3 · 4 · 5 lì xì trở lên được ${SL_DL.free[3]} · ${SL_DL.free[4]} · ${SL_DL.free[5]} lượt miễn phí, tiền thắng trong đó nhân ${SL_DL.freeMul}. Lượt miễn phí tự chạy, không cộng thêm lượt.</p>
      <p class="rule">20 dòng cố định, mức đặt chia đều cho 20 dòng:</p><div class="sl-mini">${SL_LINES.map((l, i) => `<span>${mini(l)}${i + 1}</span>`).join('')}</div>
      <p class="rule">Tổng trả về lý thuyết 96,2%. Mỗi ô bốc ngẫu nhiên độc lập.</p>`;
  }
  return `<p class="rule">Chip nhận ở mức đặt ${stake} khi có 8-9 · 10-11 · từ 12 hình giống nhau ở ô bất kỳ, chưa nhân hệ số.</p>
    <div class="sl-pays">${head(['8-9', '10-11', '12+'])}${rows(SL_TT.p, Object.keys(SL_TT.p).reverse(), stake / 10)}</div>
    <p class="rule">Hình trúng nổ tung, hình phía trên rơi xuống và hình mới lấp chỗ trống. Hệ số theo từng lần trúng liên tiếp: x${SL_TT.mul.join(', x')}, sau đó giữ x${SL_TT.mul.at(-1)}.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng 95,25%. Mỗi ô bốc ngẫu nhiên độc lập.</p>`;
}

const slMay = {
  p: 'sl', get tok() { return slTok; }, get ban() { return slBusy; }, get nhanh() { return slFast; }, set nhanh(x) { slFast = x; }, get auto() { return slAuto; }, set auto(x) { slAuto = x; }, get dau() { return slDau; }, set dau(x) { slDau = x; },
  ve: () => slControls(), bao: t => slMsg(t), cho: ms => slWait(ms), quay: () => slSpin(),
};
function slControls() { tqNutVe(slMay); tqCauChay(!slBusy && !slAuto); }

function slStopAll() {
  slTok++; slBusy = false; slAuto = 0; slLuot = false; slCho.clear(); hdDon(); tqCauDung();
  slTimers.forEach(t => { clearTimeout(t); clearInterval(t); }); slTimers = [];
  clearInterval(slCountT);
  slEls('.sl-big,.sl-banner').forEach(e => e.remove());
}

function slOpen(id) {
  slStopAll();
  slId = id;
  const g = SL_GAME[id], reel = id === 'denlong';
  slLast[id] ||= slRandGrid(g);
  $('body').innerHTML = `<h2>${g.name}</h2><p class="sl-bal"><span>Chip: <b id="slChip">${fmt(w.chip)}</b></span><span class="sl-tong">Thắng: <b id="slWin">0</b></span></p>
    <div class="sl-board" id="slBoard">${reel ? '<div class="sl-tag" id="slTag">20 dòng</div>' : `<div class="sl-tag sl-mults">${SL_TT.mul.map((m, i) => `<i class="${slBac(i, 0)}">x${m}</i>`).join('')}</div>`}
      <div class="sl-frame"><div class="sl-grid">${Array.from({ length: g.cols }, (_, c) => `<div class="sl-col" id="sl-col${c}">${Array.from({ length: g.rows }, (_, r) => `<div class="sl-c" id="sl-${c}-${r}"></div>`).join('')}</div>`).join('')}</div>
      ${reel ? '<svg class="sl-lines" id="slLines" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true"></svg>' : ''}</div></div>
    <p class="msg" id="slMsg">${g.start}</p>${chipsRow()}
    ${tqNut('sl')}<p class="tq-tinh" id="slTinh"></p>${tqCauVe(g.cau)}
    <details class="sl-help"><summary>Bảng trả thưởng và luật</summary><div id="slPay"></div></details>`;
  slPaint(slLast[id]);
  $('slPay').innerHTML = slPaytable();
  onStake(() => { tqDong($('slTq')); slControls(); $('slPay').innerHTML = slPaytable(); });
  tqNutGan(slMay, id === 'denlong');
  // Cham vao khung khi dang quay: hien ket qua ngay
  $('slBoard').onclick = () => { if (!slBusy || slLuot) return; slLuot = true; hdDon(); [...slCho].forEach(f => f()); };
  slControls();
  onLeave = slStopAll;
}

// Chot chip truoc, dien sau
async function slSpin() {
  const id = slId, g = SL_GAME[id], bet = stake;
  slLuot = false;
  if (!pay(bet)) { slAuto = 0; slControls(); return slMsg(need); }
  const res = g.round(bet), tok = ++slTok;
  settle(id, bet, res.total);
  return slDienVan(id, res, bet, tok);
}
// Dien mot van da chot: dung chung voi van do may chu rut (g/choi.js)
async function slDienVan(id, res, bet, tok) {
  const net = res.total - bet;
  slTimers = []; tqDong($('slTq')); slCalc('');
  slLast[id] = (res.spins || res.steps).at(-1).grid;
  slBusy = true;
  if (slAuto) slAuto--;
  $('slChip').textContent = fmt(w.chip - res.total);
  slSetWin(0); slMsg('&nbsp;'); slControls();
  if (still()) slShowStill(res);
  else {
    slSfx('chip');
    hdChip(hdChon(), '#slBoard', { n: 3, ms: 260, nay: false }); hdNay($('act'), .9);
    $('slBoard').classList.add('chay');
    await (id === 'denlong' ? slShowDl : slShowTt)(res, bet, tok);
    if (tok !== slTok) return;
    $('slBoard').classList.remove('chay');
  }
  slLuot = false;
  slSetWin(res.total); slCalc(slTinhVan(res));
  $('slChip').textContent = fmt(w.chip);
  slMsg(!res.total ? `Chưa trúng. ${outcome(net)}` : `Nhận ${fmt(res.total)}. ${outcome(net)}`);
  if (net >= bet * 8) { await slBigWin(res.total, bet, tok); if (tok !== slTok) return; }
  else { celebrate(net, bet); if (net > 0) { hdNay('#slWin', 1.5); hdChip('#slBoard', '#slChip', { n: 8 }); } }
  slBusy = false;
  return tqTiep(slMay, { bet, net, bonus: res.free > 0, tok });
}

function slShowStill(res) {
  if (res.spins) {
    const s = res.spins.at(-1);
    slPaint(s.grid); slDlMarks(s, false);
    $('slTag').textContent = res.free ? `Đã chạy ${res.free} lượt miễn phí x${SL_DL.freeMul}` : '20 dòng';
  } else {
    slPaint(res.steps.at(-1).grid);
    slMultOn(res.steps.length - 1); // nhu luc dien xong: moi lan trung len mot nac
  }
}

// ---------- Pho Den Long ----------
const slColor = i => `hsl(${(i * 67 + 45) % 360},100%,62%)`;
function slDlMarks(s, party) {
  const cls = party ? 'got' : 'hit', on = new Set();
  s.lines.forEach(l => { for (let c = 0; c < l.n; c++) on.add(`${c}-${SL_LINES[l.i][c]}`); });
  if (s.scWin) s.sc.forEach(([c, r]) => on.add(`${c}-${r}`));
  slEls('.sl-grid .sl-c').forEach(e => { e.classList.remove('got', 'hit', 'dim'); if (on.size) e.classList.add(on.has(e.id.slice(3)) ? cls : 'dim'); });
  $('slLines').innerHTML = s.lines.map(l => {
    const pts = SL_LINES[l.i].map((r, c) => `${c * 100 + 50},${r * 100 + 50 + (l.i % 5 - 2) * 5}`).join(' ');
    return `<polyline points="${pts}" stroke="#2a0a3a" stroke-width="7"/><polyline points="${pts}" stroke="${slColor(l.i)}" stroke-width="3.5"/>`;
  }).join('');
  $('slLines').classList.add('on');
}
const slDlClear = () => { $('slLines').innerHTML = ''; $('slLines').classList.remove('on'); slEls('.sl-grid .sl-c').forEach(e => e.classList.remove('got', 'hit', 'dim')); };
// Cot quay mo roi dung lan luot tu trai sang
async function slReels(grid, tok) {
  const keys = Object.keys(SL_DL.w);
  grid.forEach((_, c) => {
    const half = Array.from({ length: 4 }, () => slIcon(keys[Math.floor(Math.random() * keys.length)])).join('');
    $(`sl-col${c}`).insertAdjacentHTML('beforeend', `<div class="sl-strip">${half}${half}</div>`);
    $(`sl-col${c}`).classList.remove('land');
    $(`sl-col${c}`).classList.add('run');
  });
  await slWait(420);
  for (let c = 0; c < grid.length; c++) {
    if (tok !== slTok) return;
    const col = $(`sl-col${c}`);
    grid[c].forEach((k, r) => slPut(c, r, k));
    col.querySelector('.sl-strip')?.remove();
    col.classList.remove('run'); col.classList.add('land');
    slHd(() => { hdRung('.sl-frame', 4, 150); const o = hdO(col); if (o) hdNo(hdDiem(o.x + o.width / 2, o.y + o.height), { n: 6, luc: 40, to: 5, vong: false }); }); // o = null khi cua so vua dong
    slSfx('stop');
    await slWait(200);
  }
  await slWait(160);
}
async function slShowDl(res, bet, tok) {
  let sum = 0;
  const party = res.total > bet;
  $('slBoard').classList.remove('free');
  $('slTag').textContent = '20 dòng';
  for (let i = 0; i < res.spins.length; i++) {
    const s = res.spins[i];
    slDlClear();
    if (i) { $('slTag').textContent = `Miễn phí ${i}/${res.free} · x${s.mul}`; slMsg('&nbsp;'); }
    await slReels(s.grid, tok);
    if (tok !== slTok) return;
    if (s.win) {
      slDlMarks(s, party);
      if (party) slHd(() => slEls('.sl-grid .sl-c.got').slice(0, 8).forEach((e, i) => { hdNo(e, { n: 6, luc: 48, to: 6, cho: i * 40, vong: false }); hdKim(e, i * 60); }));
      const parts = [];
      if (s.lines.length) parts.push(`${s.lines.length} dòng trúng`);
      if (s.scWin) parts.push(`${s.sc.length} lì xì`);
      slMsg(`${parts.join(', ')}: ${fmt(s.win)}`); slCalc(slTinh(s));
      slCount(slWinOn(s.win), sum, sum + s.win, 700);
      sum += s.win;
      if (party && res.spins.length > 1) slSfx('push');
      await slWait(res.free ? 1100 : 700);
      if (tok !== slTok) return;
    } else if (i) await slWait(250);
    if (!i && res.free) {
      $('slBoard').classList.add('free');
      await slBanner(`${res.free} lượt miễn phí`, `Tiền thắng nhân ${SL_DL.freeMul}`, tok);
      if (tok !== slTok) return;
    }
  }
  if (res.free) {
    $('slBoard').classList.remove('free');
    $('slTag').textContent = `Xong ${res.free} lượt miễn phí`;
  }
}
async function slBanner(title, sub, tok) {
  const e = document.createElement('div');
  e.className = 'sl-banner';
  e.innerHTML = `${slIcon('lixi')}<strong>${title}</strong><span>${sub}</span>`;
  $('slBoard').append(e);
  slSfx('gift');
  await slWait(1900);
  if (tok === slTok) e.remove();
}

// ---------- Dem Trung Thu ----------
// Trang thai nac j sau i lan trung: da qua, dang ap dung, ke tiep
const slBac = (j, i) => { const d = j - Math.min(i, SL_TT.mul.length - 1); return d < 0 ? 'qua' : !d ? 'on' : d === 1 ? 'ke' : ''; };
const slMultOn = i => slEls('.sl-mults i').forEach((e, j) => { e.className = slBac(j, i); });
// Hinh roi vao o tu cach do "rows" o
function slDrop(c, r, k, rows, delay) {
  const e = slPut(c, r, k);
  e.style.setProperty('--d', rows);
  e.style.animationDelay = `${slMs(delay)}ms`;
  e.style.animationDuration = `${slMs(420)}ms`;
  void e.offsetWidth;
  e.classList.add('fall');
}
const slAnim = (e, cls, ms, delay = 0) => { e.style.animationDelay = `${slMs(delay)}ms`; e.style.animationDuration = `${slMs(ms)}ms`; e.className = 'sl-c ' + cls; };
async function slShowTt(res, bet, tok) {
  let sum = 0;
  const party = res.total > bet;
  slMultOn(0);
  for (let c = 0; c < 6; c++) for (let r = 0; r < 5; r++) slAnim(slCell(c, r), 'out', 220, c * 30);
  await slWait(400);
  if (tok !== slTok) return;
  res.steps[0].grid.forEach((col, c) => col.forEach((k, r) => slDrop(c, r, k, 5, c * 90 + (4 - r) * 30)));
  for (let c = 0; c < 6; c++) slTimers.push(setTimeout(() => slSfx('stop'), slMs(c * 90 + 380)));
  await slWait(1050);
  for (let i = 0; i < res.steps.length; i++) {
    if (tok !== slTok) return;
    const s = res.steps[i];
    if (!s.hits.length) break;
    const win = new Set(s.hits.map(h => h.sym));
    slMultOn(i);
    s.grid.forEach((col, c) => col.forEach((k, r) => { const e = slCell(c, r); e.style.animationDelay = e.style.animationDuration = ''; e.className = 'sl-c ' + (win.has(k) ? (party ? 'got' : 'hit') : 'dim'); }));
    slMsg(`${s.hits.map(h => `${h.n} ${SL_SYM[h.sym][0]}`).join(', ')}${s.mult > 1 ? ` · x${s.mult}` : ''}: ${fmt(s.win)}`);
    slCalc(slTinh(s));
    slCount(slWinOn(s.win), sum, sum + s.win, 600);
    sum += s.win;
    slSfx('chip');
    await slWait(900);
    if (tok !== slTok) return;
    s.grid.forEach((col, c) => col.forEach((k, r) => slAnim(slCell(c, r), win.has(k) ? 'boom' : '', 320)));
    slSfx('push');
    slHd(() => { hdRung('.sl-frame', 5 + i * 2, 260); slEls('.sl-grid .sl-c.boom').slice(0, 14).forEach((e, j) => hdNo(e, { mau: party ? HD_VANG : HD_NUOC, n: 5, luc: 50, to: 6, cho: j * 12, vong: false })); });
    await slWait(340);
    if (tok !== slTok) return;
    slMultOn(i + 1); // roi bu: he so len nac ke
    const next = res.steps[i + 1].grid;
    s.grid.forEach((col, c) => {
      const kept = [0, 1, 2, 3, 4].filter(r => !win.has(col[r])), gone = 5 - kept.length;
      if (!gone) return;
      next[c].forEach((k, r) => {
        const fell = r < gone ? gone : r - kept[r - gone];
        if (fell) slDrop(c, r, k, fell, c * 30); else slPut(c, r, k);
      });
    });
    await slWait(640);
  }
}

// ---------- Man thang lon: dem so, cham mot lan de hien du, cham lan nua de dong ----------
function slBigWin(total, bet, tok) {
  const title = total >= bet * 60 ? 'Đại Thắng' : total >= bet * 25 ? 'Siêu Thắng' : 'Thắng Lớn';
  return new Promise(ok => {
    const e = document.createElement('div');
    e.className = 'sl-big';
    e.setAttribute('role', 'button');
    e.innerHTML = `<div class="sl-sun"></div><div class="sl-hero">${slIcon(SL_GAME[slId].hero)}</div><strong>${title}</strong><b>${fmt(still() ? total : 0)}</b><small>Chạm để tiếp tục</small>`;
    $('dlg').append(e);
    const num = e.querySelector('b'), ms = still() ? 0 : total >= bet * 25 ? 3600 : 2400, t0 = performance.now();
    let done = !ms;
    const finish = () => { done = true; clearInterval(tick); num.textContent = fmt(total); };
    const tick = setInterval(() => {
      if (tok !== slTok || done) return clearInterval(tick);
      const k = Math.min(1, (performance.now() - t0) / ms);
      num.textContent = fmt(Math.round(total * k));
      if (k === 1) finish();
    }, 50);
    slTimers.push(tick);
    const close = () => { clearInterval(tick); e.remove(); ok(); };
    e.onclick = () => done ? close() : finish();
    slSfx('bigwin'); rain(130); if (typeof rung === 'function') rung(); // may choi va test khong nap fx.js
    slTimers.push(setTimeout(() => e.isConnected && close(), ms + 2600));
  });
}

PLAY.denlong = () => slOpen('denlong');
PLAY.trungthu = () => slOpen('trungthu');

// ===================== O game o sanh =====================
// Dung <g transform> vi CSS cua sanh ep kich thuoc moi the svg long ben trong
const slAt = (k, x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) scale(${s / 100}) rotate(${rot} 50 50)">${SL_SYM[k][2]}</g>`;
ART.denlong = () => halo(80, 60, 80) + lantern(22, 36, .55, '#ff9d1f') + lantern(140, 34, .55, '#18cfae') +
  slAt('xanh', 2, 66, 46, -8) + slAt('meo', 108, 60, 56, 6) + `<g class="mas">${slAt('lan', 31, 8, 100)}</g>` +
  coin(56, 112, 13) + coin(84, 116, 11, 12) + coin(108, 112, 9, -8) + spark(46, 20, 8) + spark(116, 14, 9);
ART.trungthu = () => halo(96, 44, 76) + '<circle cx="104" cy="46" r="40" fill="#fff3b0" opacity=".9"/><g fill="#f0c040" opacity=".5"><circle cx="122" cy="32" r="8"/><circle cx="90" cy="24" r="5"/><circle cx="128" cy="62" r="5"/></g>' +
  `<g class="mas">${slAt('hang', 70, 16, 84)}</g>` + `<g class="wave">${slAt('sao', 2, 6, 66, -10)}</g>` +
  slAt('tho', 8, 62, 62) + slAt('banhtt', 100, 78, 46, 8) + coin(82, 114, 12) + spark(70, 16, 8) + spark(150, 14, 7) + spark(18, 84, 6);
