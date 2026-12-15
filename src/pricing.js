// Цены и расчёт стоимости билетов в зал «Шаңырақ».
// Отдельный модуль без DOM — его же проверяют тесты (tests/unit.mjs).

export const ROWS = ['А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З', 'И', 'К', 'Л', 'М'];

export const PRICES = {
  zones: [
    { id: 'ring', name: 'Первый круг', rows: ['А', 'Б', 'В'], price: 28000, color: 'var(--z-ring)', note: 'Три ряда у самой сцены. Видно лица и руки музыкантов.' },
    { id: 'parter', name: 'Партер', rows: ['Г', 'Д', 'Е', 'Ж'], price: 19000, color: 'var(--z-parter)', note: 'Центр зала с лучшим звуком — сюда же ставят пульт.' },
    { id: 'amph', name: 'Амфитеатр', rows: ['З', 'И', 'К', 'Л', 'М'], price: 12000, color: 'var(--z-amph)', note: 'Высокие ряды: видна вся сцена и световой купол.' },
  ],
  categories: [
    { id: 'adult', name: 'Взрослый', k: 1 },
    { id: 'student', name: 'Студент', k: 0.7, note: 'студенческий на входе' },
    { id: 'child', name: 'Детский до 12', k: 0.5 },
  ],
  passDiscount: 0.2,
  feeRate: 0.03,
  promos: { DALA10: 0.1, STEPPE15: 0.15 },
  maxSeats: 6,
};

export const zoneOfRow = (row) => PRICES.zones.find((z) => z.rows.includes(row));
export const catById = (id) => PRICES.categories.find((c) => c.id === id) || PRICES.categories[0];

// Сколько мест в каждом ряду (дугой, к концу зала шире)
export const seatsInRow = (i) => 16 + i * 2;

export function normalizePromo(code) {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

/**
 * seats: [{ row, n, cat }], days: [1] | [2] | [3] | [1,2,3]
 * Возвращает построчный расчёт и итог. Округление — до целых тенге.
 */
export function quote(seats, days, promoCode = '') {
  const isPass = days.length === 3;
  const lines = seats.map((s) => {
    const z = zoneOfRow(s.row);
    const c = catById(s.cat);
    const perDay = Math.round(z.price * c.k);
    return { ...s, zone: z.id, zoneName: z.name, catName: c.name, perDay, sum: perDay * days.length };
  });
  const base = lines.reduce((a, l) => a + l.sum, 0);
  const passOff = isPass ? Math.round(base * PRICES.passDiscount) : 0;
  const promo = normalizePromo(promoCode);
  const promoRate = PRICES.promos[promo] || 0;
  const promoOff = Math.round((base - passOff) * promoRate);
  const sub = base - passOff - promoOff;
  const fee = Math.round(sub * PRICES.feeRate);
  return {
    lines, base, passOff, promo: promoRate ? promo : '', promoRate, promoOff, fee,
    total: sub + fee,
    validPromo: !promo || promoRate > 0,
  };
}
