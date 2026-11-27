import { DEALS } from './data.js';
import { dealCard, dealDetail, emptyResults, resultsSummary } from './views.js';

const byId = (id) => document.getElementById(id);
const controls = {
  search: byId('search'),
  category: byId('category'),
  store: byId('store'),
  verdict: byId('verdict'),
  minimum: byId('minimum'),
  sort: byId('sort'),
};
const state = { search: '', category: '', store: '', verdict: '', minimum: 0, sort: 'discount' };
const verdictRank = { 'Record low': 0, 'Strong deal': 1, 'Fair price': 2, 'Inflated anchor': 3 };

const discountOf = (deal) => Math.round((1 - deal.sale / deal.usual) * 100);
const savingOf = (deal) => Math.round((deal.usual - deal.sale) * 100) / 100;
const money = (amount) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  maximumFractionDigits: 2,
}).format(amount);

function populateSelect(select, values) {
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.append(option);
  }
}

const categories = [...new Set(DEALS.map(({ category }) => category))].sort((a, b) => a.localeCompare(b));
const stores = [...new Set(DEALS.map(({ store }) => store))].sort((a, b) => a.localeCompare(b));
populateSelect(controls.category, categories);
populateSelect(controls.store, stores);

byId('stat-deals').textContent = String(DEALS.length);
byId('stat-stores').textContent = String(stores.length);
byId('stat-records').textContent = String(DEALS.filter(({ verdict }) => verdict === 'Record low').length);
byId('stat-average').textContent = String(Math.round(DEALS.reduce((total, deal) => total + discountOf(deal), 0) / DEALS.length)) + '%';

function filteredDeals() {
  const query = state.search.trim().toLocaleLowerCase();
  const matching = DEALS.filter((deal) => {
    const textMatch = !query || [deal.name, deal.store, deal.category, deal.note]
      .some((part) => part.toLocaleLowerCase().includes(query));
    return textMatch
      && (!state.category || deal.category === state.category)
      && (!state.store || deal.store === state.store)
      && (!state.verdict || deal.verdict === state.verdict)
      && discountOf(deal) >= state.minimum;
  });
  const sorters = {
    discount: (a, b) => discountOf(b) - discountOf(a) || savingOf(b) - savingOf(a),
    saving: (a, b) => savingOf(b) - savingOf(a) || discountOf(b) - discountOf(a),
    price: (a, b) => a.sale - b.sale || discountOf(b) - discountOf(a),
    verdict: (a, b) => verdictRank[a.verdict] - verdictRank[b.verdict] || discountOf(b) - discountOf(a),
  };
  return matching.sort(sorters[state.sort]);
}

function hasActiveFilters() {
  return Boolean(state.search || state.category || state.store || state.verdict || state.minimum);
}

function renderList() {
  const deals = filteredDeals();
  byId('results-summary').innerHTML = resultsSummary(deals.length, DEALS.length, hasActiveFilters());
  byId('deal-grid').innerHTML = deals.map((deal) => dealCard(deal, {
    discount: discountOf(deal),
    money,
  })).join('');
  byId('empty-results').innerHTML = deals.length ? '' : emptyResults();
}

function renderRoute() {
  const route = location.hash || '#/';
  const match = route.match(/^#\/deal\/([^/]+)$/);
  let deal = null;
  if (match) {
    try {
      deal = DEALS.find((item) => item.slug === decodeURIComponent(match[1])) ?? null;
    } catch {
      deal = null;
    }
  }
  const isDetail = Boolean(match && deal);
  byId('list-view').hidden = isDetail;
  byId('detail-view').hidden = !isDetail;
  if (isDetail) {
    byId('detail-view').innerHTML = dealDetail(deal, {
      discount: discountOf(deal),
      saving: savingOf(deal),
      money,
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  } else {
    if (match && !deal) location.hash = '#/';
    renderList();
  }
  document.title = isDetail
    ? deal.name + ' — TrueTag'
    : 'TrueTag — Every price checked. Every discount audited.';
}

function syncStateFromControls() {
  state.search = controls.search.value;
  state.category = controls.category.value;
  state.store = controls.store.value;
  state.verdict = controls.verdict.value;
  state.minimum = Number(controls.minimum.value);
  state.sort = controls.sort.value;
  renderList();
}

for (const input of Object.values(controls)) input.addEventListener('input', syncStateFromControls);
byId('filters').addEventListener('submit', (event) => event.preventDefault());
byId('empty-results').addEventListener('click', (event) => {
  if (!event.target.closest('[data-clear-filters]')) return;
  controls.search.value = '';
  controls.category.value = '';
  controls.store.value = '';
  controls.verdict.value = '';
  controls.minimum.value = '0';
  syncStateFromControls();
});
window.addEventListener('hashchange', renderRoute);

if (!location.hash) location.hash = '#/';
else renderRoute();
