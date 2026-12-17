import { CRITERIA, DEFAULT_WEIGHTS, RATING_SCALES } from '../data/journalData.js';

export function convertToRating(criterionKey, rawValue) {
  const bands = RATING_SCALES[criterionKey];
  const numeric = Number(rawValue) || 0;
  if (!bands || bands.length === 0) {
    return { rating: 1, rangeLabel: '-', category: '-' };
  }

  for (const band of bands) {
    if (band.max === null || numeric <= band.max) {
      return {
        rating: band.rating,
        rangeLabel: band.rangeLabel,
        category: band.category,
      };
    }
  }

  const last = bands[bands.length - 1];
  return {
    rating: last.rating,
    rangeLabel: last.rangeLabel,
    category: last.category,
  };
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

/**
 * Perhitungan SAW berbasis Rating Kecocokan (Skala 1–5):
 * 1. Konversi nilai spesifikasi mentah setiap alternatif ke Rating Kecocokan (1–5) -> Matriks Keputusan X.
 * 2. Menentukan Nilai Acuan Min (Cost) / Max (Benefit) dari Matriks X.
 * 3. Normalisasi Matriks Keputusan X -> Matriks Ternormalisasi R.
 * 4. Perhitungan Nilai Preferensi Vi = Σ (Wj × rij) dan Perangkingan.
 */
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

  // 1. Konversi data mentah ke Rating Kecocokan (Matriks Keputusan X)
  const withRatings = laptops.map((laptop) => {
    const ratings = {};
    const ratingDetails = {};
    criteria.forEach((c) => {
      const converted = convertToRating(c.key, laptop[c.key]);
      ratings[c.key] = converted.rating;
      ratingDetails[c.key] = converted;
    });
    return { laptop, ratings, ratingDetails };
  });

  // 2. Nilai Acuan Min (Cost) / Max (Benefit) berdasarkan Matriks Rating X
  const references = {};
  criteria.forEach((c) => {
    const ratingValues = withRatings.map((item) => item.ratings[c.key]);
    const minVal = Math.min(...ratingValues);
    const maxVal = Math.max(...ratingValues);

    references[c.key] = {
      type: c.type,
      min: minVal,
      max: maxVal,
      value: c.type === 'cost' ? minVal : maxVal,
      label: c.type === 'cost' ? 'Min' : 'Max',
    };
  });

  // 3. Normalisasi Matriks R & Kontribusi Terbobot (Wj × rij)
  const evaluated = withRatings.map(({ laptop, ratings, ratingDetails }) => {
    const normalized = {};
    const formulas = {};
    const contributions = {};
    let score = 0;

    criteria.forEach((c) => {
      const xij = ratings[c.key];
      const ref = references[c.key];
      let rij = 0;
      let formula = '';

      if (c.type === 'cost') {
        rij = xij > 0 ? ref.value / xij : 0;
        formula = `${ref.value} / ${xij}`;
      } else {
        rij = ref.value > 0 ? xij / ref.value : 0;
        formula = `${xij} / ${ref.value}`;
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
      ratings,
      ratingDetails,
      normalized,
      formulas,
      contributions,
      score,
      rank: 0,
    };
  });

  // 4. Perangkingan berdasarkan Vi tertinggi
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
