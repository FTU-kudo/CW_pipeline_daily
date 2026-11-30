/** Build a ticker-indexed view of the pipeline's already-calculated CW scores. */
export function indexScoringRows(ranking = []) {
  const scores = new Map();
  for (const row of ranking || []) {
    const ticker = String(row?.t ?? '').trim().toUpperCase();
    const rawScore = row?.score;
    const score = Number(rawScore);
    if (!ticker || rawScore === null || rawScore === undefined || rawScore === '' || !Number.isFinite(score)) continue;
    scores.set(ticker, { score, rank: Number.isFinite(Number(row.rank)) ? Number(row.rank) : Infinity });
  }
  return scores;
}

/** Join score data onto valuation rows without changing the source objects. */
export function mergeValuationScores(rows = [], scores = new Map()) {
  return (rows || []).map(row => {
    const scored = scores.get(String(row?.ticker ?? '').trim().toUpperCase());
    return { ...row, score: scored?.score ?? null, _scoreRank: scored?.rank ?? Infinity };
  });
}

/** Sort the default valuation results by composite score, keeping unscored rows last. */
export function sortValuationRowsByScore(rows = [], direction = 'desc') {
  const sign = direction === 'asc' ? 1 : -1;
  return [...(rows || [])].sort((a, b) => {
    const aMissing = a.score === null || a.score === undefined || !Number.isFinite(Number(a.score));
    const bMissing = b.score === null || b.score === undefined || !Number.isFinite(Number(b.score));
    if (aMissing !== bMissing) return aMissing ? 1 : -1;
    if (aMissing) return String(a.ticker || '').localeCompare(String(b.ticker || ''));
    const scoreDiff = (Number(a.score) - Number(b.score)) * sign;
    if (scoreDiff) return scoreDiff;
    const rankDiff = Number(a._scoreRank ?? Infinity) - Number(b._scoreRank ?? Infinity);
    return Number.isFinite(rankDiff) && rankDiff !== 0
      ? rankDiff : String(a.ticker || '').localeCompare(String(b.ticker || ''));
  });
}
