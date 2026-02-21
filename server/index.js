const express = require('express');
const path = require('path');
const cors = require('cors');
const { markets, US_MEDIAN_HOME_PRICE } = require('./data/markets');
const { scoreMarket, getGradeColor } = require('./scoring');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

// ── API Routes ──────────────────────────────────────────────

// GET /api/markets - all markets with scores
app.get('/api/markets', (req, res) => {
  const { state, sort, order, minScore, maxPrice, minEducation, maxUnemployment } = req.query;

  // Parse custom weights if provided
  let weights = null;
  if (req.query.wUnemployment || req.query.wJobDiversity || req.query.wEducation || req.query.wAffordability || req.query.wRentToPrice) {
    weights = {
      unemployment: parseFloat(req.query.wUnemployment) || 20,
      jobDiversity: parseFloat(req.query.wJobDiversity) || 20,
      education: parseFloat(req.query.wEducation) || 15,
      affordability: parseFloat(req.query.wAffordability) || 25,
      rentToPrice: parseFloat(req.query.wRentToPrice) || 20,
    };
  }

  let results = markets.map(m => {
    const score = scoreMarket(m, weights);
    return {
      ...m,
      score: score.overall,
      scoreBreakdown: score.breakdown,
      grade: score.grade,
      gradeColor: getGradeColor(score.grade),
      belowMedian: m.medianHome <= US_MEDIAN_HOME_PRICE,
      affordabilityDelta: US_MEDIAN_HOME_PRICE - m.medianHome,
    };
  });

  // Filters
  if (state && state !== 'all') {
    results = results.filter(m => m.state === state);
  }
  if (minScore) {
    results = results.filter(m => m.score >= parseFloat(minScore));
  }
  if (maxPrice) {
    results = results.filter(m => m.medianHome <= parseFloat(maxPrice));
  }
  if (minEducation) {
    results = results.filter(m => m.bachelorsPct >= parseFloat(minEducation));
  }
  if (maxUnemployment) {
    results = results.filter(m => m.unemployment <= parseFloat(maxUnemployment));
  }

  // Sorting
  const sortField = sort || 'score';
  const sortOrder = order === 'asc' ? -1 : 1;
  results.sort((a, b) => {
    if (sortField === 'score') return (b.score - a.score) * sortOrder;
    if (sortField === 'unemployment') return (a.unemployment - b.unemployment) * sortOrder;
    if (sortField === 'jobDiversity') return (b.jobDiversityIndex - a.jobDiversityIndex) * sortOrder;
    if (sortField === 'education') return (b.bachelorsPct - a.bachelorsPct) * sortOrder;
    if (sortField === 'medianHome') return (a.medianHome - b.medianHome) * sortOrder;
    if (sortField === 'rentToPrice') return (b.rentToPrice - a.rentToPrice) * sortOrder;
    if (sortField === 'metro') return a.metro.localeCompare(b.metro) * sortOrder;
    return (b.score - a.score) * sortOrder;
  });

  res.json({
    count: results.length,
    usMedianHomePrice: US_MEDIAN_HOME_PRICE,
    markets: results,
  });
});

// GET /api/markets/:metro - single market detail
app.get('/api/markets/:metro', (req, res) => {
  const market = markets.find(m =>
    m.metro.toLowerCase().replace(/[^a-z0-9]/g, '') ===
    req.params.metro.toLowerCase().replace(/[^a-z0-9]/g, '')
  );
  if (!market) {
    return res.status(404).json({ error: 'Market not found' });
  }
  const score = scoreMarket(market);
  res.json({
    ...market,
    score: score.overall,
    scoreBreakdown: score.breakdown,
    grade: score.grade,
    gradeColor: getGradeColor(score.grade),
    belowMedian: market.medianHome <= US_MEDIAN_HOME_PRICE,
    affordabilityDelta: US_MEDIAN_HOME_PRICE - market.medianHome,
    usMedianHomePrice: US_MEDIAN_HOME_PRICE,
  });
});

// GET /api/states - list of states with market counts
app.get('/api/states', (req, res) => {
  const stateMap = {};
  markets.forEach(m => {
    if (!stateMap[m.state]) {
      stateMap[m.state] = { code: m.state, name: m.stateFullName, count: 0 };
    }
    stateMap[m.state].count++;
  });
  const states = Object.values(stateMap).sort((a, b) => a.name.localeCompare(b.name));
  res.json(states);
});

// GET /api/stats - summary statistics
app.get('/api/stats', (req, res) => {
  const scores = markets.map(m => scoreMarket(m).overall);
  const prices = markets.map(m => m.medianHome);
  const unemployment = markets.map(m => m.unemployment);

  res.json({
    totalMarkets: markets.length,
    usMedianHomePrice: US_MEDIAN_HOME_PRICE,
    avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10,
    marketsBelowMedian: markets.filter(m => m.medianHome <= US_MEDIAN_HOME_PRICE).length,
    avgUnemployment: Math.round(unemployment.reduce((a, b) => a + b, 0) / unemployment.length * 10) / 10,
    priceRange: { min: Math.min(...prices), max: Math.max(...prices) },
    scoreRange: { min: Math.min(...scores), max: Math.max(...scores) },
  });
});

// GET /api/listings/:metro - simulated MLS listings for a market
app.get('/api/listings/:metro', (req, res) => {
  const market = markets.find(m =>
    m.metro.toLowerCase().replace(/[^a-z0-9]/g, '') ===
    req.params.metro.toLowerCase().replace(/[^a-z0-9]/g, '')
  );
  if (!market) {
    return res.status(404).json({ error: 'Market not found' });
  }

  // Generate realistic sample listings based on market data
  const listings = generateListings(market);
  res.json({
    metro: market.metro,
    state: market.state,
    count: listings.length,
    listings,
    dataSources: [
      { name: 'MLS (Realtor.com/Zillow API)', status: 'demo', note: 'Connect your MLS API key for live data' },
      { name: 'Redfin Data Center', status: 'demo', note: 'Redfin public data available' },
    ],
  });
});

// GET /api/economic/:state - economic data for a state
app.get('/api/economic/:state', (req, res) => {
  const stateMarkets = markets.filter(m => m.state === req.params.state.toUpperCase());
  if (stateMarkets.length === 0) {
    return res.status(404).json({ error: 'State not found' });
  }

  const avgUnemployment = stateMarkets.reduce((s, m) => s + m.unemployment, 0) / stateMarkets.length;
  const avgEducation = stateMarkets.reduce((s, m) => s + m.bachelorsPct, 0) / stateMarkets.length;
  const avgJobDiversity = stateMarkets.reduce((s, m) => s + m.jobDiversityIndex, 0) / stateMarkets.length;
  const avgHome = stateMarkets.reduce((s, m) => s + m.medianHome, 0) / stateMarkets.length;
  const totalPop = stateMarkets.reduce((s, m) => s + m.population, 0);

  // Collect unique sectors
  const allSectors = new Set();
  stateMarkets.forEach(m => m.topSectors.forEach(s => allSectors.add(s)));

  res.json({
    state: req.params.state.toUpperCase(),
    stateName: stateMarkets[0].stateFullName,
    metroCount: stateMarkets.length,
    totalPopulation: totalPop,
    avgUnemployment: Math.round(avgUnemployment * 10) / 10,
    avgEducation: Math.round(avgEducation * 10) / 10,
    avgJobDiversity: Math.round(avgJobDiversity * 100) / 100,
    avgMedianHome: Math.round(avgHome),
    keySectors: Array.from(allSectors).slice(0, 10),
    dataSources: [
      { name: 'Bureau of Labor Statistics (BLS)', type: 'Unemployment data' },
      { name: 'U.S. Census Bureau (ACS)', type: 'Education & demographics' },
      { name: 'Bureau of Economic Analysis (BEA)', type: 'GDP & income data' },
      { name: 'Federal Reserve (FRED)', type: 'Economic indicators' },
    ],
  });
});

// ── Listing Generator ──────────────────────────────────────

function generateListings(market) {
  const types = ['Single Family', 'Townhouse', 'Condo', 'Multi-Family', 'Duplex'];
  const listings = [];

  for (let i = 0; i < 12; i++) {
    const type = types[i % types.length];
    const priceVariance = 0.6 + Math.random() * 0.8; // 60%-140% of median
    const price = Math.round(market.medianHome * priceVariance / 1000) * 1000;
    const beds = type === 'Condo' ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3);
    const baths = Math.max(1, beds - Math.floor(Math.random() * 2));
    const sqft = beds * (400 + Math.floor(Math.random() * 300));
    const yearBuilt = 1960 + Math.floor(Math.random() * 64);
    const daysOnMarket = 3 + Math.floor(Math.random() * 90);
    const estimatedRent = Math.round(price * (market.rentToPrice / 100) / 12 / 50) * 50;
    const capRate = ((estimatedRent * 12 * 0.6) / price * 100).toFixed(1); // 60% NOI ratio

    listings.push({
      id: `${market.state}-${i + 1}`,
      address: generateAddress(i),
      type,
      price,
      beds,
      baths,
      sqft,
      yearBuilt,
      daysOnMarket,
      pricePerSqft: Math.round(price / sqft),
      estimatedMonthlyRent: estimatedRent,
      estimatedCapRate: parseFloat(capRate),
      belowMedian: price <= market.medianHome,
      source: 'MLS Demo Data',
    });
  }
  return listings.sort((a, b) => a.price - b.price);
}

function generateAddress(index) {
  const streets = ['Oak', 'Maple', 'Main', 'Cedar', 'Elm', 'Pine', 'Walnut', 'Park', 'Washington', 'Lake', 'Highland', 'Spring'];
  const suffixes = ['St', 'Ave', 'Dr', 'Ln', 'Blvd', 'Way', 'Ct', 'Rd', 'Pl', 'Cir', 'Ter', 'Run'];
  const num = 100 + Math.floor(Math.random() * 9900);
  return `${num} ${streets[index % streets.length]} ${suffixes[index % suffixes.length]}`;
}

// ── Serve frontend ──────────────────────────────────────────

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Rental Market Analyzer running at http://localhost:${PORT}`);
});
