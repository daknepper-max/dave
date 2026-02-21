// ═══════════════════════════════════════════════════
// Rental Market Analyzer - Frontend Application
// ═══════════════════════════════════════════════════

const API_BASE = '';
let allMarkets = [];
let currentSort = 'score';
let currentOrder = 'desc';

// ── Initialization ──────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initWeightSliders();
  initSortHeaders();
  loadStates();
  loadMarkets();
});

// ── Navigation ──────────────────────────────────────

function initNavigation() {
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('page-' + tab.dataset.page).classList.add('active');
    });
  });
}

// ── Weight Sliders ──────────────────────────────────

function initWeightSliders() {
  const sliderIds = ['wAffordability', 'wUnemployment', 'wJobDiversity', 'wRentToPrice', 'wEducation'];
  sliderIds.forEach(id => {
    const slider = document.getElementById(id);
    const valEl = document.getElementById(id + '-val');
    slider.addEventListener('input', () => {
      valEl.textContent = slider.value + '%';
    });
    slider.addEventListener('change', () => {
      loadMarkets();
    });
  });
}

function getWeights() {
  return {
    wAffordability: document.getElementById('wAffordability').value,
    wUnemployment: document.getElementById('wUnemployment').value,
    wJobDiversity: document.getElementById('wJobDiversity').value,
    wRentToPrice: document.getElementById('wRentToPrice').value,
    wEducation: document.getElementById('wEducation').value,
  };
}

// ── Sort Headers ────────────────────────────────────

function initSortHeaders() {
  document.querySelectorAll('.market-table thead th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.sort;
      if (field === currentSort) {
        currentOrder = currentOrder === 'desc' ? 'asc' : 'desc';
      } else {
        currentSort = field;
        currentOrder = field === 'metro' ? 'asc' : 'desc';
      }
      loadMarkets();
    });
  });
}

// ── Load States ─────────────────────────────────────

async function loadStates() {
  try {
    const res = await fetch(API_BASE + '/api/states');
    const states = await res.json();
    const select = document.getElementById('filter-state');

    // Populate compare dropdowns too
    const compare1 = document.getElementById('compare-market1');
    const compare2 = document.getElementById('compare-market2');

    states.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.code;
      opt.textContent = s.name + ' (' + s.count + ')';
      select.appendChild(opt);
    });

    document.getElementById('stat-states').textContent = states.length;
  } catch (e) {
    console.error('Failed to load states:', e);
  }
}

// ── Load Markets ────────────────────────────────────

async function loadMarkets() {
  try {
    const params = new URLSearchParams();
    const state = document.getElementById('filter-state').value;
    if (state !== 'all') params.set('state', state);

    const price = document.getElementById('filter-price').value;
    if (price) params.set('maxPrice', price);

    const unemployment = document.getElementById('filter-unemployment').value;
    if (unemployment) params.set('maxUnemployment', unemployment);

    const education = document.getElementById('filter-education').value;
    if (education) params.set('minEducation', education);

    const score = document.getElementById('filter-score').value;
    if (score) params.set('minScore', score);

    params.set('sort', currentSort);
    params.set('order', currentOrder);

    // Weights
    const weights = getWeights();
    Object.keys(weights).forEach(k => params.set(k, weights[k]));

    const res = await fetch(API_BASE + '/api/markets?' + params.toString());
    const data = await res.json();
    allMarkets = data.markets;

    document.getElementById('stat-markets').textContent = data.count;
    document.getElementById('stat-median').textContent = formatCurrency(data.usMedianHomePrice);

    updateSummaryCards(data);
    renderTable(data.markets);
    renderCharts(data.markets);
    populateCompareDropdowns(data.markets);
  } catch (e) {
    console.error('Failed to load markets:', e);
    document.getElementById('market-tbody').innerHTML =
      '<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--gray-400)">Failed to load market data. Ensure the server is running.</td></tr>';
  }
}

function applyFilters() {
  loadMarkets();
}

function resetFilters() {
  document.getElementById('filter-state').value = 'all';
  document.getElementById('filter-price').value = '';
  document.getElementById('filter-unemployment').value = '';
  document.getElementById('filter-education').value = '';
  document.getElementById('filter-score').value = '';
  loadMarkets();
}

// ── Summary Cards ───────────────────────────────────

function updateSummaryCards(data) {
  const markets = data.markets;
  if (markets.length === 0) {
    document.getElementById('card-top-market').textContent = 'No results';
    document.getElementById('card-top-score').textContent = 'Adjust filters';
    document.getElementById('card-count').textContent = '0';
    document.getElementById('card-below-median').textContent = '';
    document.getElementById('card-avg-unemployment').textContent = '--';
    document.getElementById('card-avg-price').textContent = '--';
    document.getElementById('card-vs-national').textContent = '';
    return;
  }

  const top = markets.reduce((a, b) => a.score > b.score ? a : b);
  document.getElementById('card-top-market').textContent = top.metro;
  document.getElementById('card-top-score').textContent = 'Score: ' + top.score + ' (' + top.grade + ')';

  document.getElementById('card-count').textContent = markets.length;
  const belowCount = markets.filter(m => m.belowMedian).length;
  document.getElementById('card-below-median').textContent = belowCount + ' below national median';

  const avgUnemp = markets.reduce((s, m) => s + m.unemployment, 0) / markets.length;
  document.getElementById('card-avg-unemployment').textContent = avgUnemp.toFixed(1) + '%';

  const avgPrice = markets.reduce((s, m) => s + m.medianHome, 0) / markets.length;
  document.getElementById('card-avg-price').textContent = formatCurrency(Math.round(avgPrice));
  const diff = data.usMedianHomePrice - avgPrice;
  document.getElementById('card-vs-national').textContent =
    (diff > 0 ? formatCurrency(Math.round(diff)) + ' below' : formatCurrency(Math.round(-diff)) + ' above') + ' national median';
}

// ── Table Rendering ─────────────────────────────────

function renderTable(markets) {
  const tbody = document.getElementById('market-tbody');
  document.getElementById('table-count').textContent = markets.length + ' markets';

  // Update sort indicators
  document.querySelectorAll('.market-table thead th').forEach(th => {
    th.classList.remove('sorted');
    const arrow = th.querySelector('.sort-arrow');
    if (arrow) arrow.innerHTML = '&#9650;';
    if (th.dataset.sort === currentSort) {
      th.classList.add('sorted');
      if (arrow) arrow.innerHTML = currentOrder === 'desc' ? '&#9660;' : '&#9650;';
    }
  });

  if (markets.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--gray-400)">No markets match your filters. Try adjusting criteria.</td></tr>';
    return;
  }

  tbody.innerHTML = markets.map((m, i) => {
    const scoreColor = getScoreColor(m.score);
    const affordClass = m.belowMedian ? 'below-median' : 'above-median';
    const affordTag = m.belowMedian
      ? '<span class="affordable-tag yes">Below Median</span>'
      : '<span class="affordable-tag no">Above Median</span>';

    return `<tr onclick="openMarketDetail('${encodeURIComponent(m.metro)}')">
      <td class="rank-cell">${i + 1}</td>
      <td class="metro-cell">${m.metro}<span class="state-badge">${m.state}</span></td>
      <td class="score-bar-cell">
        <div class="score-bar-wrapper">
          <div class="score-bar"><div class="score-bar-fill" style="width:${m.score}%;background:${scoreColor}"></div></div>
          <span class="score-value" style="color:${scoreColor}">${m.score}</span>
        </div>
      </td>
      <td><span class="grade-badge" style="background:${m.gradeColor}20;color:${m.gradeColor}">${m.grade}</span></td>
      <td>${m.unemployment}%</td>
      <td>${(m.jobDiversityIndex * 100).toFixed(0)}/100</td>
      <td>${m.bachelorsPct}%</td>
      <td class="${affordClass}">${formatCurrency(m.medianHome)} ${affordTag}</td>
      <td>${m.rentToPrice}%</td>
    </tr>`;
  }).join('');
}

// ── Charts ──────────────────────────────────────────

function renderCharts(markets) {
  // Top 10 by score
  const topChart = document.getElementById('chart-top-scores');
  const top10 = markets.slice(0, 10);
  topChart.innerHTML = top10.map(m => {
    const color = getScoreColor(m.score);
    return `<div class="chart-row">
      <span class="chart-label" title="${m.metro}">${truncate(m.metro, 20)}</span>
      <div class="chart-bar-wrapper">
        <div class="chart-bar" style="width:${m.score}%;background:${color}">
          <span class="chart-bar-value">${m.score} (${m.grade})</span>
        </div>
      </div>
    </div>`;
  }).join('');

  // Most affordable
  const affordChart = document.getElementById('chart-affordable');
  const affordable = [...markets].filter(m => m.belowMedian).sort((a, b) => a.medianHome - b.medianHome).slice(0, 10);
  const maxDelta = affordable.length > 0 ? Math.max(...affordable.map(m => m.affordabilityDelta)) : 1;
  affordChart.innerHTML = affordable.length === 0
    ? '<p style="color:var(--gray-400);font-size:0.85rem;">No markets below median in current filter.</p>'
    : affordable.map(m => {
        const pct = (m.affordabilityDelta / maxDelta) * 100;
        return `<div class="chart-row">
          <span class="chart-label" title="${m.metro}">${truncate(m.metro, 20)}</span>
          <div class="chart-bar-wrapper">
            <div class="chart-bar" style="width:${pct}%;background:#059669">
              <span class="chart-bar-value">${formatCurrency(m.medianHome)}</span>
            </div>
          </div>
        </div>`;
      }).join('');
}

// ── Market Detail Modal ─────────────────────────────

async function openMarketDetail(metroEncoded) {
  const metro = decodeURIComponent(metroEncoded);
  const market = allMarkets.find(m => m.metro === metro);
  if (!market) return;

  document.getElementById('modal-title').textContent = market.metro;
  document.getElementById('modal-subtitle').textContent = market.stateFullName + ' | Population: ' + formatNumber(market.population);

  // Build modal body
  let html = '';

  // Score overview
  html += `<div class="detail-grid">
    <div class="detail-card" style="background:${market.gradeColor}15; border: 2px solid ${market.gradeColor}30;">
      <div class="detail-card-label">Investment Score</div>
      <div class="detail-card-value" style="font-size:2rem;color:${market.gradeColor}">${market.score} <span style="font-size:1rem;">(${market.grade})</span></div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Median Home Price</div>
      <div class="detail-card-value ${market.belowMedian ? 'below-median' : 'above-median'}">${formatCurrency(market.medianHome)}</div>
      <div style="font-size:0.75rem;color:var(--gray-500);margin-top:2px;">${market.belowMedian ? formatCurrency(market.affordabilityDelta) + ' below' : formatCurrency(-market.affordabilityDelta) + ' above'} national median</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Median Monthly Rent</div>
      <div class="detail-card-value">${formatCurrency(market.medianRent)}</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Unemployment Rate</div>
      <div class="detail-card-value">${market.unemployment}%</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Job Diversity Index</div>
      <div class="detail-card-value">${(market.jobDiversityIndex * 100).toFixed(0)}/100</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Bachelor's Degree+</div>
      <div class="detail-card-value">${market.bachelorsPct}%</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Rent-to-Price Ratio</div>
      <div class="detail-card-value">${market.rentToPrice}%</div>
    </div>
    <div class="detail-card">
      <div class="detail-card-label">Population</div>
      <div class="detail-card-value">${formatNumber(market.population)}</div>
    </div>
  </div>`;

  // Score breakdown
  html += `<div class="score-breakdown"><h3>Score Breakdown</h3>`;
  const breakdown = market.scoreBreakdown;
  const factors = [
    { label: 'Affordability', key: 'affordability', color: '#059669' },
    { label: 'Low Unemployment', key: 'unemployment', color: '#1a56db' },
    { label: 'Job Diversity', key: 'jobDiversity', color: '#7c3aed' },
    { label: 'Rent/Price Ratio', key: 'rentToPrice', color: '#d97706' },
    { label: 'Education', key: 'education', color: '#dc2626' },
  ];
  factors.forEach(f => {
    html += `<div class="breakdown-row">
      <span class="breakdown-label">${f.label}</span>
      <div class="breakdown-bar"><div class="breakdown-bar-fill" style="width:${breakdown[f.key]}%;background:${f.color}"></div></div>
      <span class="breakdown-value">${breakdown[f.key]}</span>
    </div>`;
  });
  html += '</div>';

  // Top sectors
  html += '<div style="margin-bottom: 20px;"><h3 style="font-size:1rem;color:var(--gray-700);margin-bottom:8px;">Key Economic Sectors</h3><div class="tags-container">';
  market.topSectors.forEach(s => {
    html += `<span class="tag">${s}</span>`;
  });
  html += '</div></div>';

  // Top employers
  html += '<div style="margin-bottom: 20px;"><h3 style="font-size:1rem;color:var(--gray-700);margin-bottom:8px;">Major Employers</h3><div class="tags-container">';
  market.topEmployers.forEach(e => {
    html += `<span class="tag employer">${e}</span>`;
  });
  html += '</div></div>';

  // Listings
  html += '<div class="listings-section"><h3>Sample Property Listings (MLS Demo)</h3>';
  html += '<p style="font-size:0.8rem;color:var(--gray-400);margin-bottom:12px;">Connect MLS API keys for live listing data. Below are representative listings based on market data.</p>';

  try {
    const listingRes = await fetch(API_BASE + '/api/listings/' + encodeURIComponent(metro));
    const listingData = await listingRes.json();
    listingData.listings.forEach(l => {
      html += `<div class="listing-card">
        <div>
          <div class="listing-address">${l.address}</div>
          <div class="listing-type">${l.type} | ${l.yearBuilt} | ${l.daysOnMarket} days on market</div>
        </div>
        <div class="listing-price">${formatCurrency(l.price)}</div>
        <div class="listing-details">${l.beds} bed / ${l.baths} bath / ${formatNumber(l.sqft)} sqft<br><span style="color:var(--gray-400)">${formatCurrency(l.pricePerSqft)}/sqft</span></div>
        <div class="listing-metrics">
          <div class="listing-rent">Est. Rent: ${formatCurrency(l.estimatedMonthlyRent)}/mo</div>
          <div class="listing-cap">Cap Rate: ${l.estimatedCapRate}%</div>
          ${l.belowMedian ? '<span class="affordable-tag yes">Below Area Median</span>' : ''}
        </div>
      </div>`;
    });
  } catch (e) {
    html += '<p style="color:var(--gray-400)">Failed to load listings.</p>';
  }
  html += '</div>';

  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// ── Compare ─────────────────────────────────────────

function populateCompareDropdowns(markets) {
  const sel1 = document.getElementById('compare-market1');
  const sel2 = document.getElementById('compare-market2');
  const prev1 = sel1.value;
  const prev2 = sel2.value;

  sel1.innerHTML = '';
  sel2.innerHTML = '';
  markets.forEach(m => {
    sel1.innerHTML += `<option value="${m.metro}">${m.metro}, ${m.state} (${m.score})</option>`;
    sel2.innerHTML += `<option value="${m.metro}">${m.metro}, ${m.state} (${m.score})</option>`;
  });

  // Restore or set defaults
  if (prev1 && markets.find(m => m.metro === prev1)) sel1.value = prev1;
  if (prev2 && markets.find(m => m.metro === prev2)) {
    sel2.value = prev2;
  } else if (markets.length > 1) {
    sel2.value = markets[1].metro;
  }
}

function runComparison() {
  const metro1 = document.getElementById('compare-market1').value;
  const metro2 = document.getElementById('compare-market2').value;
  const m1 = allMarkets.find(m => m.metro === metro1);
  const m2 = allMarkets.find(m => m.metro === metro2);
  if (!m1 || !m2) return;

  const container = document.getElementById('comparison-results');

  function compareBar(label, val1, val2, format, higherIsBetter) {
    const max = Math.max(val1, val2) || 1;
    const w1 = (val1 / max) * 100;
    const w2 = (val2 / max) * 100;
    const winner1 = higherIsBetter ? val1 >= val2 : val1 <= val2;
    const winner2 = !winner1;

    return `<div style="margin-bottom: 16px;">
      <div style="font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--gray-500);margin-bottom:6px;">${label}</div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;">
        <span style="width:90px;font-size:0.8rem;color:var(--gray-600);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${m1.metro}">${truncate(m1.metro, 14)}</span>
        <div style="flex:1;height:24px;background:var(--gray-100);border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${w1}%;background:${winner1 ? '#1a56db' : '#94a3b8'};border-radius:4px;display:flex;align-items:center;padding-left:8px;">
            <span style="font-size:0.75rem;font-weight:600;color:white;">${format(val1)}</span>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <span style="width:90px;font-size:0.8rem;color:var(--gray-600);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${m2.metro}">${truncate(m2.metro, 14)}</span>
        <div style="flex:1;height:24px;background:var(--gray-100);border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${w2}%;background:${winner2 ? '#059669' : '#94a3b8'};border-radius:4px;display:flex;align-items:center;padding-left:8px;">
            <span style="font-size:0.75rem;font-weight:600;color:white;">${format(val2)}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  let html = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:16px;">
    <div class="summary-card" style="border:2px solid #dbeafe;">
      <div class="summary-card-label" style="color:#1a56db;">${m1.metro}, ${m1.state}</div>
      <div class="summary-card-value" style="color:#1a56db;">${m1.score} <span style="font-size:1rem;">(${m1.grade})</span></div>
      <div class="summary-card-detail">${formatCurrency(m1.medianHome)} | ${m1.unemployment}% unemp</div>
    </div>
    <div class="summary-card" style="border:2px solid #d1fae5;">
      <div class="summary-card-label" style="color:#059669;">${m2.metro}, ${m2.state}</div>
      <div class="summary-card-value" style="color:#059669;">${m2.score} <span style="font-size:1rem;">(${m2.grade})</span></div>
      <div class="summary-card-detail">${formatCurrency(m2.medianHome)} | ${m2.unemployment}% unemp</div>
    </div>
  </div>`;

  html += '<div class="chart-card" style="margin-top:24px;">';
  html += '<h3>Head-to-Head Comparison</h3>';
  html += compareBar('Overall Score', m1.score, m2.score, v => v, true);
  html += compareBar('Unemployment Rate', m1.unemployment, m2.unemployment, v => v + '%', false);
  html += compareBar('Job Diversity', m1.jobDiversityIndex * 100, m2.jobDiversityIndex * 100, v => Math.round(v) + '/100', true);
  html += compareBar("Bachelor's Degree %", m1.bachelorsPct, m2.bachelorsPct, v => v + '%', true);
  html += compareBar('Median Home Price', m1.medianHome, m2.medianHome, v => formatCurrency(v), false);
  html += compareBar('Median Monthly Rent', m1.medianRent, m2.medianRent, v => formatCurrency(v), true);
  html += compareBar('Rent-to-Price Ratio', m1.rentToPrice, m2.rentToPrice, v => v + '%', true);
  html += compareBar('Population', m1.population, m2.population, v => formatNumber(v), true);
  html += '</div>';

  // Sector comparison
  html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:24px;">
    <div class="chart-card">
      <h3>Key Sectors: ${truncate(m1.metro, 20)}</h3>
      <div class="tags-container">${m1.topSectors.map(s => `<span class="tag">${s}</span>`).join('')}</div>
      <h3 style="margin-top:16px;">Major Employers</h3>
      <div class="tags-container">${m1.topEmployers.map(e => `<span class="tag employer">${e}</span>`).join('')}</div>
    </div>
    <div class="chart-card">
      <h3>Key Sectors: ${truncate(m2.metro, 20)}</h3>
      <div class="tags-container">${m2.topSectors.map(s => `<span class="tag">${s}</span>`).join('')}</div>
      <h3 style="margin-top:16px;">Major Employers</h3>
      <div class="tags-container">${m2.topEmployers.map(e => `<span class="tag employer">${e}</span>`).join('')}</div>
    </div>
  </div>`;

  container.innerHTML = html;
}

// ── Helpers ─────────────────────────────────────────

function formatCurrency(n) {
  if (n >= 1000000) return '$' + (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return '$' + Math.round(n).toLocaleString();
  return '$' + n;
}

function formatNumber(n) {
  return n.toLocaleString();
}

function truncate(str, len) {
  return str.length > len ? str.substring(0, len) + '...' : str;
}

function getScoreColor(score) {
  if (score >= 75) return '#059669';
  if (score >= 65) return '#16a34a';
  if (score >= 55) return '#ca8a04';
  if (score >= 45) return '#ea580c';
  return '#dc2626';
}
