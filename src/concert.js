// Нарисованный анимированный концерт для главной: сцена-юрта, певица, домбрист, барабанщик и толпа.
// Всё — собственный SVG + CSS-анимации (никаких чужих картинок). Анимации стоят на паузе, пока сцена не на экране.
import { rng } from './common.js';

const INK = '#0b0c10';

// Силуэт человека в толпе: голова + плечи, иногда поднятая рука с фонариком телефона
function fan(x, y, s, i, r) {
  const arm = r() < 0.38;
  const left = r() < 0.5;
  const phone = arm && r() < 0.6;
  const ax = left ? -16 : 16;
  return `<g class="fan" style="--d:${(r() * 1.2).toFixed(2)}s;--a:${(0.55 + r() * 0.5).toFixed(2)}s" transform="translate(${x} ${y}) scale(${s})">
    <g class="fan-b">
      ${arm ? `<g class="arm${left ? ' l' : ''}"><path d="M${ax * 0.6} -40 L${ax} -92" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${phone ? `<rect x="${ax - 4}" y="-104" width="8" height="13" rx="2" fill="#ede4d3"/><circle class="flash" cx="${ax}" cy="-104" r="9" fill="#fff6d8"/>` : ''}</g>` : ''}
      <circle cy="-62" r="15" fill="${INK}"/>
      <path d="M-30 0 C -30 -34 -18 -46 0 -46 C 18 -46 30 -34 30 0 Z" fill="${INK}"/>
    </g>
  </g>`;
}

export function concertSvg() {
  const r = rng(2027);
  // Толпа в три ряда: дальние мельче
  const rows = [[300, 0.62, 16], [345, 0.8, 13], [400, 1, 11]];
  let crowd = '';
  rows.forEach(([y, s, n], ri) => {
    for (let i = 0; i < n; i++) {
      const x = 40 + ((1120) / (n - 1)) * i + (ri % 2 ? 30 : 0) + (r() - 0.5) * 30;
      crowd += fan(x.toFixed(0), y + (r() - 0.5) * 10, s, i, r);
    }
  });
  // Ноты, вылетающие от певицы
  const notes = ['♪', '♫', '♪', '♬', '♪', '♫'].map((n, i) => `<text class="note" style="--d:${(i * 0.7).toFixed(1)}s;--x:${(i % 2 ? 1 : -1) * (30 + i * 12)}px" x="612" y="150">${n}</text>`).join('');
  // Решётка купола юрты (шаңырақ) над сценой
  const kerege = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI + (Math.PI * i) / 12;
    return `<path d="M600 262 L${(600 + Math.cos(a) * 380).toFixed(0)} ${(262 + Math.sin(a) * 210).toFixed(0)}"/>`;
  }).join('');

  return `<svg class="concert-svg" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Рисованный концерт: певица у микрофона, домбрист и барабанщик на сцене, толпа машет руками">
  <defs>
    <radialGradient id="cGlow" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#ff5b23" stop-opacity=".9"/><stop offset=".45" stop-color="#ff5b23" stop-opacity=".35"/><stop offset="1" stop-color="#ff5b23" stop-opacity="0"/></radialGradient>
    <linearGradient id="cBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff2d6" stop-opacity="0"/></linearGradient>
    <clipPath id="cDome"><path d="M220 262 A380 210 0 0 1 980 262 Z"/></clipPath>
  </defs>

  <!-- Небо и звёзды -->
  <rect width="1200" height="460" fill="#0c0e13"/>
  ${Array.from({ length: 40 }, () => `<circle class="star" style="--d:${(r() * 3).toFixed(2)}s" cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 200).toFixed(0)}" r="${(0.6 + r() * 1.3).toFixed(1)}" fill="#ede4d3"/>`).join('')}

  <!-- Купол-юрта: свечение и решётка -->
  <g class="dome">
    <path d="M220 262 A380 210 0 0 1 980 262 Z" fill="url(#cGlow)"/>
    <g clip-path="url(#cDome)" stroke="#ffb08c" stroke-opacity=".28" stroke-width="2" fill="none">${kerege}
      ${[120, 210, 300].map((rr) => `<path d="M${600 - rr} 262 A${rr} ${rr * 0.55} 0 0 1 ${600 + rr} 262"/>`).join('')}
    </g>
    <path d="M220 262 A380 210 0 0 1 980 262" fill="none" stroke="#ff8a5c" stroke-width="3"/>
    <circle cx="600" cy="52" r="20" fill="none" stroke="#ff8a5c" stroke-width="3"/>
  </g>

  <!-- Лучи прожекторов -->
  <g class="beams">
    <path class="beam b1" d="M330 40 L270 300 L420 300 Z" fill="url(#cBeam)"/>
    <path class="beam b2" d="M870 40 L780 300 L930 300 Z" fill="url(#cBeam)"/>
    <path class="beam b3" d="M600 40 L530 300 L670 300 Z" fill="url(#cBeam)"/>
  </g>

  <!-- Сцена -->
  <path d="M170 262 H1030 L1070 300 H130 Z" fill="#1a1e27" stroke="#ede4d3" stroke-opacity=".4"/>
  ${Array.from({ length: 7 }, (_, i) => `<circle class="bulb" style="--d:${(i * 0.25).toFixed(2)}s" cx="${220 + i * 126}" cy="281" r="4" fill="#ffd27a"/>`).join('')}

  <!-- Домбрист (слева) -->
  <g class="player" transform="translate(430 262)">
    <g class="sway" style="--d:.2s">
      <path d="M-26 0 L-20 -70 C -18 -84 18 -84 20 -70 L26 0 Z" fill="${INK}"/>
      <circle cy="-98" r="16" fill="${INK}"/>
      <path d="M-18 -104 C -14 -124 14 -124 18 -104 L26 -100 L-26 -100 Z" fill="${INK}"/>
      <!-- домбра: длинный гриф и корпус-капля -->
      <g transform="rotate(-28)">
        <path d="M-4 -40 L-4 -150" stroke="#ede4d3" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="-4" cy="-32" rx="17" ry="24" fill="#ede4d3"/>
        <circle cx="-4" cy="-30" r="4" fill="${INK}"/>
      </g>
      <g class="strum"><path d="M14 -58 L-2 -40" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>
    </g>
  </g>

  <!-- Певица с микрофоном (в центре) -->
  <g class="singer" transform="translate(600 262)">
    <path d="M40 0 L40 -96" stroke="#ede4d3" stroke-width="3"/>
    <path d="M20 0 H60" stroke="#ede4d3" stroke-width="3"/>
    <g class="sway" style="--d:0s">
      <path d="M-34 0 L-24 -76 C -20 -92 20 -92 24 -76 L34 0 Z" fill="${INK}"/>
      <path d="M-30 0 C -40 -30 -36 -40 -26 -52" stroke="${INK}" stroke-width="10" fill="none"/>
      <g class="head">
        <circle cy="-108" r="19" fill="${INK}"/>
        <path d="M-20 -112 C -24 -136 20 -140 22 -112 C 30 -96 26 -80 18 -74 L-18 -74 C -28 -86 -26 -100 -20 -112Z" fill="${INK}"/>
        <ellipse class="mouth" cx="12" cy="-100" rx="4" ry="5" fill="#ff5b23"/>
      </g>
      <path d="M18 -70 L36 -92" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <rect x="32" y="-108" width="9" height="16" rx="4" fill="#ede4d3"/>
    </g>
    ${notes.replace(/x="612" y="150"/g, 'x="20" y="-130"')}
  </g>

  <!-- Барабанщик (справа) -->
  <g class="drummer" transform="translate(775 262)">
    <g class="sway" style="--d:.4s">
      <path d="M-22 -10 L-18 -66 C -16 -80 16 -80 18 -66 L22 -10 Z" fill="${INK}"/>
      <circle cy="-92" r="15" fill="${INK}"/>
    </g>
    <ellipse cx="-44" cy="-36" rx="22" ry="7" fill="#ede4d3" fill-opacity=".85"/>
    <ellipse cx="46" cy="-44" rx="24" ry="7" fill="#d9c27a"/>
    <path d="M46 -44 L46 -10" stroke="#ede4d3" stroke-width="2"/>
    <rect x="-24" y="-30" width="48" height="30" rx="6" fill="#1a1e27" stroke="#ede4d3" stroke-opacity=".7"/>
    <g class="stick s1"><path d="M-12 -62 L-44 -40" stroke="#ede4d3" stroke-width="4" stroke-linecap="round"/></g>
    <g class="stick s2"><path d="M12 -62 L44 -48" stroke="#ede4d3" stroke-width="4" stroke-linecap="round"/></g>
  </g>

  <!-- Толпа -->
  <g class="crowd">${crowd}</g>
  <rect y="400" width="1200" height="60" fill="${INK}"/>
</svg>`;
}
