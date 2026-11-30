import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexScoringRows, mergeValuationScores, sortValuationRowsByScore } from '../../docs/assets/valuation-score.mjs';

const html = readFileSync(new URL('../../docs/index.html', import.meta.url), 'utf8');

test('valuation rows reuse the published scorer output by case-insensitive ticker', () => {
  const scores = indexScoringRows([
    { t: 'CACB2601', score: 81.25, rank: 2 },
    { t: 'VNM2601', score: 92, rank: 1 },
    { t: 'NO_SCORE', score: null, rank: 3 },
  ]);
  const source = [{ ticker: 'cacb2601', iv: 25 }, { ticker: 'UNKNOWN' }];
  const joined = mergeValuationScores(source, scores);
  assert.equal(joined[0].score, 81.25);
  assert.equal(joined[0]._scoreRank, 2);
  assert.equal(joined[1].score, null);
  assert.equal(source[0].score, undefined, 'joining must not mutate valuation source rows');
});

test('default score ordering is descending, respects published tie rank, and leaves unscored rows last', () => {
  const rows = [
    { ticker: 'NO_SCORE', score: null },
    { ticker: 'LOW', score: 60, _scoreRank: 3 },
    { ticker: 'TOP_B', score: 90, _scoreRank: 2 },
    { ticker: 'TOP_A', score: 90, _scoreRank: 1 },
  ];
  assert.deepEqual(sortValuationRowsByScore(rows).map(row => row.ticker), ['TOP_A', 'TOP_B', 'LOW', 'NO_SCORE']);
  assert.deepEqual(sortValuationRowsByScore(rows, 'asc').map(row => row.ticker), ['LOW', 'TOP_A', 'TOP_B', 'NO_SCORE']);
});

test('valuation table exposes the composite score and uses it as the default sort', () => {
  assert.match(html, /sort: 'score', dir: 'desc'/);
  assert.match(html, /\['score','Điểm tổng'\]/);
  assert.match(html, /indexScoringRows\(analytics\?\.scoring\?\.ranking/);
  assert.match(html, /valuationScoreCell\(r\.score\)/);
});
