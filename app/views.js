import { CHECKED_LABEL, VERDICT_INFO } from './data.js';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const variants = {
  'Record low': 'record',
  'Strong deal': 'strong',
  'Fair price': 'fair',
  'Inflated anchor': 'inflated',
};

function verdictChip(verdict) {
  const variant = variants[verdict] || 'fair';
  return `<span class="verdict-chip verdict-${variant}"><span class="chip-dot" aria-hidden="true"></span>${escapeHTML(verdict)}</span>`;
}

export function dealCard(deal, { discount, money }) {
  const off = escapeHTML(discount(deal));
  return `<article class="deal-card${deal.verdict === 'Inflated anchor' ? ' warning-card' : ''}">
    <a class="card-link" href="#/deal/${escapeHTML(encodeURIComponent(deal.slug))}">
      <div class="card-top"><span class="category-label">${escapeHTML(deal.category)}</span><span class="discount-badge">-${off}%</span></div>
      <h2 class="product-name">${escapeHTML(deal.name)}</h2>
      <p class="store-name">${escapeHTML(deal.store)}</p>
      <div class="card-prices"><strong class="sale-price">${escapeHTML(money(deal.sale))}</strong><s class="usual-price">${escapeHTML(money(deal.usual))}</s></div>
      <div class="card-bottom">${verdictChip(deal.verdict)}<span class="card-arrow" aria-hidden="true">↗</span></div>
      <p class="checked-label">Checked ${escapeHTML(CHECKED_LABEL)}</p>
    </a>
  </article>`;
}

export function dealDetail(deal, { discount, saving, money }) {
  const off = escapeHTML(discount(deal));
  return `<a class="back-link" href="#/">← Back to all deals</a>
    <div class="detail-panel${deal.verdict === 'Inflated anchor' ? ' warning-card' : ''}">
      <div class="detail-product">
        <p class="eyebrow">${escapeHTML(deal.store)} · ${escapeHTML(deal.category)}</p>
        <h1 class="detail-title">${escapeHTML(deal.name)}</h1>
        <div class="detail-prices"><strong class="sale-price">${escapeHTML(money(deal.sale))}</strong><s class="usual-price">${escapeHTML(money(deal.usual))}</s><span class="discount-badge">-${off}%</span></div>
        <p class="saving-line">You save ${escapeHTML(money(saving(deal)))} (${off}%)</p>
        <a class="store-button" href="${escapeHTML(deal.url)}" target="_blank" rel="noopener">Shop at ${escapeHTML(deal.store)} <span aria-hidden="true">↗</span></a>
        <p class="store-disclaimer">Check the current price and availability at the store.</p>
      </div>
      <div class="detail-evidence">
        ${verdictChip(deal.verdict)}
        <p class="verdict-explanation">${escapeHTML(VERDICT_INFO[deal.verdict] || '')}</p>
        <h2>What we found</h2>
        <p class="evidence-note">${escapeHTML(deal.note)}</p>
        <p class="source-line">Price read from: ${escapeHTML(deal.source)}</p>
        <p class="detail-checked">Checked: Friday 27 November 2026</p>
      </div>
    </div>`;
}

export function resultsSummary(shown, total, filtered) {
  return filtered
    ? `<strong>${escapeHTML(shown)}</strong> of ${escapeHTML(total)} checked deals match your filters`
    : `<strong>${escapeHTML(shown)}</strong> checked deals <span class="summary-separator">/</span> All prices, all the evidence`;
}

export function emptyResults() {
  return `<div class="empty-state"><span class="empty-symbol" aria-hidden="true">⌕</span><h2>No deals match just yet.</h2><p>Try a different search or clear your filters to explore every checked price.</p><button class="clear-button" type="button" data-clear-filters>Clear filters</button></div>`;
}
