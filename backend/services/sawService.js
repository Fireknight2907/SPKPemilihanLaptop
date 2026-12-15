import { CRITERIA, DEFAULT_WEIGHTS } from '../data/journalData.js';

function formatNumberID(value) {
  return Number(value).toLocaleString('id-ID');
}

export function getEffectiveWeights(weightsPct = DEFAULT_WEIGHTS, criteria = CRITERIA) {
  const rawTotal = criteria.reduce(
    (sum, c) => sum + Math.max(0, Number(weightsPct[c.key]) || 0),
    0
  );

  const normalized = {};
  criteria.forEach((c) => {
    const val = Math.max(0, Number(weightsPct[c.key]) || 0);
    normalized[c.key] = rawTotal > 0 ? val / rawTotal : 1 / criteria.length;
  });

  return {
    rawTotal,
    isExact100: Math.abs(rawTotal - 100) < 0.001,
    normalized,
  };
}

export function calculateSAW(laptops, weightsPct = DEFAULT_WEIGHTS, criteria = CRITERIA) {
  const weightInfo = getEffectiveWeights(weightsPct, criteria);

  if (!laptops || laptops.length === 0) {
    return {
      weightInfo,
      references: {},
      results: [],
      orderedByCode: [],
    };
  }

  // 1. Nilai acuan Min (cost) / Max (benefit)
  const references = {};
  criteria.forEach((c) => {
    const values = laptops.map((item) => Number(item[c.key]) || 0);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);

    references[c.key] = {
      type: c.type,
      min: minVal,
      max: maxVal,
      value: c.type === 'cost' ? minVal : maxVal,
      label: c.type === 'cost' ? 'Min' : 'Max',
    };
  });

  // 2. Normalisasi R & kontribusi terbobot Wj * rij
  const evaluated = laptops.map((laptop) => {
    const normalized = {};
    const formulas = {};
    const contributions = {};
    let score = 0;

    criteria.forEach((c) => {
      const rawVal = Number(laptop[c.key]) || 0;
      const ref = references[c.key];
      let rij = 0;
      let formula = '';

      if (c.type === 'cost') {
        rij = rawVal > 0 ? ref.value / rawVal : 0;
        formula = `${formatNumberID(ref.value)} / ${formatNumberID(rawVal)}`;
      } else {
        rij = ref.value > 0 ? rawVal / ref.value : 0;
        formula = `${formatNumberID(rawVal)} / ${formatNumberID(ref.value)}`;
      }

      const wj = weightInfo.normalized[c.key];
      const contribution = wj * rij;

      normalized[c.key] = rij;
      formulas[c.key] = formula;
      contributions[c.key] = contribution;
      score += contribution;
    });

    return {
      laptop,
      normalized,
      formulas,
      contributions,
      score,
      rank: 0,
    };
  });

  // 3. Perangkingan berdasarkan Vi tertinggi
  const results = [...evaluated]
    .sort((a, b) => {
      if (Math.abs(b.score - a.score) > 1e-12) return b.score - a.score;
      return a.laptop.code.localeCompare(b.laptop.code);
    })
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const rankById = new Map(results.map((r) => [r.laptop.id, r.rank]));
  const orderedByCode = evaluated.map((item) => ({
    ...item,
    rank: rankById.get(item.laptop.id),
  }));

  return {
    weightInfo,
    references,
    results,
    orderedByCode,
  };
}
