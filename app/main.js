import { DEALS } from './data.js';
import { dealCard, dealDetail, resultsSummary, emptyResults } from './views.js';

const byId = (id) => document.getElementById(id);
const controls = Object.fromEntries(
  ['search', 'category', 'store', 'verdict', 'minimum', 'sort'].map((id) => [id, byId(id)]),
);
const state = {};
const ranks = { 'Record low': 0, 'Strong deal': 1, 'Fair price': 2, 'Inflated anchor': 3 };
const saving = (deal) => deal.usual - deal.sale;
const discount = (deal) => deal.usual > 0 ? Math.round(saving(deal) / deal.usual * 100) : 0;
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = (value) => currency.format(value);
const helpers = { discount, saving, money };
const homeTitle = 'TrueTag — Every price checked. Every discount audited.';

for (const key of ['category', 'store']) {
  const values = [...new Set(DEALS.map((deal) => deal[key]))].sort((a, b) => a.localeCompare(b));
  for (const value of values) {
    controls[key].add(new Option(value, value));
  }
}

byId('stat-deals').textContent = DEALS.length;
byId('stat-stores').textContent = new Set(DEALS.map((deal) => deal.store)).size;
byId('stat-records').textContent = DEALS.filter((deal) => deal.verdict === 'Record low').length;
byId('stat-average').textContent = `${DEALS.length ? Math.round(DEALS.reduce((sum, deal) => sum + discount(deal), 0) / DEALS.length) : 0}%`;

function readState() {
  for (const [key, control] of Object.entries(controls)) state[key] = control.value;
}

function renderList() {
  readState();
  const query = state.search.trim().toLocaleLowerCase();
  const matches = DEALS.filter((deal) => {
    const searchable = [deal.name, deal.store, deal.category, deal.note].join(' ').toLocaleLowerCase();
    return (!query || searchable.includes(query))
      && (!state.category || deal.category === state.category)
      && (!state.store || deal.store === state.store)
      && (!state.verdict || deal.verdict === state.verdict)
      && discount(deal) >= Number(state.minimum);
  });
  const compare = {
    discount: (a, b) => discount(b) - discount(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.sale - b.sale,
    verdict: (a, b) => ranks[a.verdict] - ranks[b.verdict] || discount(b) - discount(a),
  };
  matches.sort(compare[state.sort] || compare.discount);
  const filtered = Boolean(query || state.category || state.store || state.verdict || Number(state.minimum));
  byId('results-summary').innerHTML = resultsSummary(matches.length, DEALS.length, filtered);
  byId('deal-grid').innerHTML = matches.map((deal) => dealCard(deal, helpers)).join('');
  byId('empty-results').innerHTML = matches.length ? '' : emptyResults();
}

function route() {
  const match = /^#\/deal\/([^/]+)$/.exec(window.location.hash);
  let slug = '';
  if (match) {
    try { slug = decodeURIComponent(match[1]); } catch { slug = ''; }
  }
  const deal = DEALS.find((item) => item.slug === slug);
  byId('list-view').hidden = Boolean(deal);
  byId('detail-view').hidden = !deal;
  document.querySelector('.intro-row').hidden = Boolean(deal);
  if (deal) {
    byId('detail-view').innerHTML = dealDetail(deal, helpers);
    document.title = `${deal.name} — ${money(deal.sale)} | TrueTag`;
  } else {
    byId('detail-view').innerHTML = '';
    document.title = homeTitle;
    renderList();
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

for (const control of Object.values(controls)) {
  control.addEventListener('input', renderList);
}
byId('filters').addEventListener('submit', (event) => event.preventDefault());
byId('empty-results').addEventListener('click', (event) => {
  if (!event.target.closest('[data-clear-filters]')) return;
  byId('filters').reset();
  renderList();
  controls.search.focus();
});
window.addEventListener('hashchange', route);
route();
