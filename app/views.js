import { VERDICT_INFO } from './data.js';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

export function verdictChip(verdict) {
  const safe = escapeHTML(verdict);
  const tones = {
    'Record low': 'record',
    'Strong deal': 'strong',
    'Fair price': 'fair',
    'Inflated anchor': 'inflated',
  };
  return '<span class="verdict-chip verdict-' + (tones[verdict] ?? 'fair') + '">' + safe + '</span>';
}

export function dealCard(deal, { discount, money }) {
  const safeName = escapeHTML(deal.name);
  return [
    '<article class="deal-card' + (deal.verdict === 'Inflated anchor' ? ' deal-card-warning' : '') + '">',
    '<div class="card-topline"><span class="deal-category">' + escapeHTML(deal.category) + '</span>',
    '<span class="discount-badge">-' + discount + '%</span></div>',
    '<h2><a class="card-title" href="#/deal/' + encodeURIComponent(deal.slug) + '">' + safeName + '</a></h2>',
    '<p class="store-name">' + escapeHTML(deal.store) + '</p>',
    deal.verdict === 'Inflated anchor'
      ? '<p class="anchor-warning">⚠ Reference price is inflated</p>'
      : '',
    '<div class="price-row"><strong class="sale-price">' + money(deal.sale) + '</strong>',
    '<span class="usual-price">' + money(deal.usual) + '</span></div>',
    '<div class="card-footer">' + verdictChip(deal.verdict) + '<span class="checked-label">Checked 27 Nov 2026</span></div>',
    '</article>',
  ].join('');
}

export function resultsSummary(count, total, hasFilters) {
  const deals = count + ' ' + (count === 1 ? 'deal' : 'deals');
  return '<span><strong>' + deals + '</strong> ' + (hasFilters
    ? 'found <span class="summary-muted">from ' + total + ' checked</span>'
    : 'checked and ready to browse') + '</span>';
}

export function dealDetail(deal, { discount, saving, money }) {
  return [
    '<article class="detail-panel' + (deal.verdict === 'Inflated anchor' ? ' detail-warning' : '') + '">',
    '<a class="back-link" href="#/">← <span>Back to all deals</span></a>',
    '<div class="detail-kicker">' + escapeHTML(deal.store) + ' <span aria-hidden="true">·</span> ' + escapeHTML(deal.category) + '</div>',
    '<h1>' + escapeHTML(deal.name) + '</h1>',
    '<div class="detail-prices" aria-label="Sale and usual prices">',
    '<div><span class="price-caption">Black Friday price</span><strong class="detail-sale">' + money(deal.sale) + '</strong></div>',
    '<div><span class="price-caption">Usual price</span><span class="detail-usual">' + money(deal.usual) + '</span></div>',
    '<span class="discount-badge detail-discount">-' + discount + '%</span></div>',
    '<p class="saving-line">You save <strong>' + money(saving) + '</strong> (' + discount + '%)</p>',
    '<section class="verdict-explanation">' + verdictChip(deal.verdict),
    deal.verdict === 'Inflated anchor'
      ? '<p class="anchor-warning anchor-warning-detail">Advertised savings use an inflated reference price.</p>'
      : '',
    '<h2>' + escapeHTML(deal.verdict) + '</h2><p>' + escapeHTML(VERDICT_INFO[deal.verdict]) + '</p></section>',
    '<section class="evidence-block"><h2>What we found</h2><p>' + escapeHTML(deal.note) + '</p>',
    '<p class="source-line"><strong>Price read from:</strong> ' + escapeHTML(deal.source) + '</p>',
    '<p class="checked-detail"><strong>Checked:</strong> Friday 27 November 2026</p></section>',
    '<a class="store-button" href="' + escapeHTML(deal.url) + '" target="_blank" rel="noopener">See price at ' + escapeHTML(deal.store) + ' <span aria-hidden="true">↗</span></a>',
    '</article>',
  ].join('');
}

export function emptyResults() {
  return [
    '<section class="empty-state"><span class="empty-mark" aria-hidden="true">⌕</span>',
    '<h2>No deals match those filters</h2>',
    '<p>Try a different search or clear a filter to see all checked deals.</p>',
    '<button class="clear-filters" type="button" data-clear-filters>Clear filters</button></section>',
  ].join('');
}
