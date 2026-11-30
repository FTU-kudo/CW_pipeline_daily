import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../docs/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../docs/assets/ui.css', import.meta.url), 'utf8');
const columns = html.split('const valuationColumns = [')[1]?.split('\n];')[0] || '';
const rowRenderer = html.split('function valuationRow(r){')[1]?.split('\n}', 1)[0] || '';

test('valuation table removes the underlying-price source column and cells', () => {
  assert.doesNotMatch(columns, /underlyingSource|Nguồn S/);
  assert.doesNotMatch(rowRenderer, /source-pill|sourceShort|Nguồn S/);
  assert.match(html, /colspan="14"/);
  assert.doesNotMatch(css, /\.source-pill/);
});

test('S header explains that it is the underlying stock price in Vietnamese and English', () => {
  assert.match(html, /bi\('S \(giá cổ phiếu cơ sở\)','S \(underlying stock price\)'\)/);
});
