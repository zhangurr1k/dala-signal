import './css/venue.css';

// Общий рисунок острова Жасыл: им пользуются страница «Карта» и блок «Площадка» на главной.
// ─────────────  Площадка: граф дорожек и точки  ─────────────
export const NODES = {
  M: [780, 905], G: [780, 765], P: [780, 680], C: [800, 480], W: [560, 600], WW: [410, 470],
  NW: [560, 320], N: [800, 290], NE: [1040, 320], E: [1190, 470], SE: [1020, 625],
};
export const EDGES = [['M', 'G'], ['G', 'P'], ['P', 'W'], ['P', 'SE'], ['P', 'C'], ['W', 'WW'], ['WW', 'NW'], ['NW', 'N'], ['N', 'NE'], ['NE', 'E'], ['E', 'SE'], ['W', 'C'], ['C', 'N'], ['C', 'SE'], ['NW', 'C']];

export const LAYERS = {
  stage: { name: 'Сцены', color: 'var(--c-sound)' },
  food: { name: 'Еда и вода', color: 'var(--c-craft)' },
  service: { name: 'Сервис', color: 'var(--c-ideas)' },
  transport: { name: 'Транспорт', color: 'var(--bone)' },
};

export const POINTS = [
  { id: 'shanyraq', layer: 'stage', x: 505, y: 330, node: 'NW', name: 'Шаңырақ', sub: 'Крытый зал, 324 места', glyph: 'Ш' },
  { id: 'kokzhiek', layer: 'stage', x: 1250, y: 520, node: 'E', name: 'Көкжиек', sub: 'Главная сцена у воды', glyph: 'К' },
  { id: 'tal', layer: 'stage', x: 330, y: 575, node: 'WW', name: 'Тал', sub: 'Шатёр в ивняке', glyph: 'Т' },
  { id: 'oshaq', layer: 'stage', x: 900, y: 575, node: 'C', name: 'Ошақ', sub: 'Мастерские у очага', glyph: 'О' },
  { id: 'bazaar', layer: 'food', x: 1060, y: 680, node: 'SE', name: 'Базар', sub: '14 фудкортов: степная кухня, вегетарианское, кофе', glyph: 'Б' },
  { id: 'samovar', layer: 'food', x: 640, y: 500, node: 'W', name: 'Самовар', sub: 'Чайная с баурсаками, работает до 02:00', glyph: 'Ч' },
  { id: 'water1', layer: 'food', x: 800, y: 410, node: 'C', name: 'Вода', sub: 'Бесплатный питьевой фонтан', glyph: '≈' },
  { id: 'water2', layer: 'food', x: 1130, y: 580, node: 'E', name: 'Вода', sub: 'Бесплатный питьевой фонтан', glyph: '≈' },
  { id: 'water3', layer: 'food', x: 420, y: 530, node: 'WW', name: 'Вода', sub: 'Бесплатный питьевой фонтан', glyph: '≈' },
  { id: 'info', layer: 'service', x: 845, y: 700, node: 'P', name: 'Инфоцентр', sub: 'Браслеты, камера хранения, зарядка телефонов, потерянные вещи', glyph: 'i' },
  { id: 'med', layer: 'service', x: 705, y: 705, node: 'P', name: 'Медпункт', sub: 'Круглосуточно, врач и скорая у моста', glyph: '+' },
  { id: 'wc1', layer: 'service', x: 610, y: 650, node: 'W', name: 'Туалеты', sub: 'Есть кабина для маломобильных гостей', glyph: 'WC' },
  { id: 'wc2', layer: 'service', x: 1110, y: 370, node: 'NE', name: 'Туалеты', sub: 'У северного луга', glyph: 'WC' },
  { id: 'wc3', layer: 'service', x: 460, y: 420, node: 'WW', name: 'Туалеты', sub: 'За залом Шаңырақ', glyph: 'WC' },
  { id: 'observ', layer: 'service', x: 800, y: 215, node: 'N', name: 'Обсерватория', sub: 'Телескопы и шезлонги. Тёмная зона: без фонариков', glyph: '✳' },
  { id: 'gate', layer: 'transport', x: 780, y: 775, node: 'G', name: 'Вход', sub: 'Проверка билетов и браслетов. Покажите QR-код', glyph: '→' },
  { id: 'bus', layer: 'transport', x: 1080, y: 930, node: 'M', name: 'Автобус', sub: 'Маршруты 12, 21, 40 — остановка «Жасыл»', glyph: 'A' },
  { id: 'parking', layer: 'transport', x: 470, y: 930, node: 'M', name: 'Парковка', sub: '400 мест, с 18:00 заполняется к 19:30', glyph: 'P' },
  { id: 'taxi', layer: 'transport', x: 930, y: 950, node: 'M', name: 'Такси', sub: 'Зона посадки, ночью — дежурный координатор', glyph: 'T' },
];
export const P = Object.fromEntries(POINTS.map((p) => [p.id, p]));

/** SVG-содержимое острова (defs + слой world). labels: 'all' | 'stages' */
export function worldSvg({ labels = 'all' } = {}) {
  const showLabel = (p) => p.layer === 'stage' || (labels === 'all' && ['bazaar', 'observ', 'gate', 'samovar', 'info'].includes(p.id)) || (labels === 'stages' && p.id === 'gate');
  return `
      <defs>
        <pattern id="water" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><path style="stroke:var(--c-ideas)" d="M0 6h12" stroke-opacity=".16"/></pattern>
        <pattern id="meadow" width="9" height="9" patternUnits="userSpaceOnUse"><circle style="fill:var(--c-craft)" cx="2" cy="2" r=".9" fill-opacity=".22"/></pattern>
        <radialGradient id="glow"><stop style="stop-color:var(--c-sound)" offset="0" stop-opacity=".45"/><stop style="stop-color:var(--c-sound)" offset="1" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="world">
        <rect style="fill:var(--m-water)" x="-800" y="-600" width="3200" height="2200"/>
        <rect x="-800" y="-600" width="3200" height="2200" fill="url(#water)"/>
        <!-- Набережная -->
        <path style="fill:var(--m-land);stroke:var(--m-line)" d="M-800 860 C 200 830 600 880 1000 860 S 1900 830 2400 870 L2400 1600 L-800 1600Z" stroke-opacity=".35"/>
        <path style="stroke:var(--m-line)" d="M-800 880 C 200 850 600 900 1000 880 S 1900 850 2400 890" fill="none" stroke-opacity=".12" stroke-dasharray="2 6"/>
        <text x="160" y="985" class="m-water-lbl">НАБЕРЕЖНАЯ</text>
        <text x="1300" y="140" class="m-water-lbl">ЕСИЛЬ</text>
        <text x="230" y="250" class="m-water-lbl">ЕСИЛЬ</text>
        <!-- Остров -->
        <path style="fill:var(--m-land);stroke:var(--m-line)" id="island" d="M190 470 C 170 330 330 210 520 190 C 680 170 760 140 900 160 C 1100 185 1260 240 1360 360 C 1450 470 1420 610 1300 690 C 1180 770 1000 760 860 770 C 700 780 560 760 420 700 C 270 640 205 580 190 470Z" stroke-opacity=".55" stroke-width="1.5"/>
        ${[1, 2, 3].map((i) => `<path style="stroke:var(--m-line)" d="M${190 + i * 22} 470 C ${170 + i * 22} ${330 + i * 14} ${330 + i * 6} ${210 + i * 20} 520 ${190 + i * 22} C 680 ${170 + i * 22} 760 ${140 + i * 24} 900 ${160 + i * 22} C 1100 ${185 + i * 22} ${1260 - i * 14} ${240 + i * 22} ${1360 - i * 22} ${360 + i * 12}" fill="none" stroke-opacity=".06"/>`).join('')}
        <path d="M600 230 C 700 200 900 190 1020 230 C 1080 260 1060 300 980 300 C 860 300 700 300 620 290 C 560 280 560 245 600 230Z" fill="url(#meadow)"/>
        <ellipse cx="1110" cy="460" rx="120" ry="70" fill="url(#meadow)"/>
        <!-- Ивы и деревья -->
        <g class="trees">${trees()}</g>
        <!-- Мост -->
        <g class="bridge"><path style="stroke:var(--m-line)" d="M770 770 L770 870 M790 770 L790 870" stroke-opacity=".7" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => `<path style="stroke:var(--m-line)" d="M770 ${780 + i * 11} h20" stroke-opacity=".3"/>`).join('')}</g>
        <!-- Постройки сцен -->
        <g class="builds">
          <path style="fill:var(--m-fill);stroke:var(--c-ideas)" d="M455 300 h100 v62 h-100z" stroke-width="2"/><circle style="stroke:var(--c-ideas)" cx="505" cy="331" r="20" fill="none" stroke-opacity=".6"/><path style="stroke:var(--c-ideas)" d="M485 331 h40 M505 311 v40 M491 317 l28 28 M519 317 l-28 28" stroke-opacity=".4"/>
          <path style="fill:var(--m-fill);stroke:var(--c-sound)" d="M1210 470 L1310 470 L1290 570 L1230 570Z" stroke-width="2"/><path style="stroke:var(--c-sound)" d="M1060 470 C 1100 520 1100 560 1070 610" fill="none" stroke-opacity=".25" stroke-dasharray="4 6"/><ellipse style="fill:var(--c-sound)" cx="1150" cy="525" rx="70" ry="85" fill-opacity=".05"/>
          <circle style="fill:var(--m-fill);stroke:var(--c-ideas)" cx="330" cy="575" r="38" stroke-width="2"/><path style="stroke:var(--c-ideas)" d="M330 537 L330 613 M292 575 L368 575" stroke-opacity=".35"/>
          <circle cx="900" cy="575" r="56" fill="url(#glow)"/><circle style="fill:var(--m-fill);stroke:var(--c-craft)" cx="900" cy="575" r="26" stroke-width="2"/>
          <rect style="fill:var(--m-fill);stroke:var(--c-craft)" x="1000" y="650" width="120" height="58" stroke-opacity=".7" stroke-dasharray="3 3"/>
        </g>
        <!-- Дорожки -->
        <g class="paths">${EDGES.map(([a, b]) => `<path d="M${NODES[a]} L${NODES[b]}"/>`).join('')}</g>
        <path id="route" class="route" d=""/>
        <!-- Точки -->
        <g id="pts">${POINTS.map((p) => `
          <g class="pt l-${p.layer}" data-id="${p.id}" style="--x:${p.x}px;--y:${p.y}px" tabindex="-1">
            ${p.layer === 'stage' ? '<circle class="pt-live" r="30"/>' : ''}
            <circle class="pt-dot" r="${p.layer === 'stage' ? 19 : 14}"/>
            <text class="pt-g" dy="${p.glyph.length > 1 ? 4 : 5}" font-size="${p.glyph.length > 1 ? 10 : 14}">${p.glyph}</text>
            ${showLabel(p) ? `<text class="pt-l${p.layer === 'stage' ? ' big' : ''}" x="${p.layer === 'stage' ? 28 : 22}" dy="5">${p.name}</text>` : ''}
          </g>`).join('')}</g>
      </g>
`;
}

function trees() {
  let seed = 7, out = '';
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const zones = [[300, 600, 110, 70], [620, 640, 60, 40], [1320, 420, 60, 120], [700, 360, 70, 40], [380, 340, 60, 50], [1000, 420, 40, 30]];
  for (const [cx, cy, rx, ry] of zones) for (let i = 0; i < 16; i++) {
    const a = r() * 6.28, d = Math.sqrt(r());
    out += `<circle cx="${(cx + Math.cos(a) * rx * d).toFixed(0)}" cy="${(cy + Math.sin(a) * ry * d).toFixed(0)}" r="${(5 + r() * 7).toFixed(1)}"/>`;
  }
  return out;
}

