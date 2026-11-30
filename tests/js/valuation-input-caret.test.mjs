import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../docs/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../../docs/assets/ui.css', import.meta.url), 'utf8');

const handler = html.split('function applyValuationFilterInput(event){')[1]?.split("document.addEventListener('input', applyValuationFilterInput)")[0] || '';

test('typing in valuation filters updates results without replacing the focused form controls', () => {
  assert.match(handler, /updateValuationTableResults\(\)/);
  assert.doesNotMatch(handler, /renderValuationTable\(|setSelectionRange\(|\.focus\(/);
  assert.match(html, /function updateValuationTableResults\(\)/);
  assert.match(html, /valuation-table-body/);
  assert.match(html, /valuation-result-number/);
});

test('search and numeric filter inputs explicitly render left-to-right', () => {
  assert.match(css, /\.quant-search input\s*\{[^}]*direction:\s*ltr;[^}]*text-align:\s*left/s);
  assert.match(css, /\.valuation-range-inputs input\s*\{[^}]*direction:\s*ltr;[^}]*text-align:\s*left/s);
});
