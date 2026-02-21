// Market scoring algorithm for rental property investment analysis
// Weights each factor based on its importance to rental property investors

const { US_MEDIAN_HOME_PRICE } = require('./data/markets');

/**
 * Score a market based on rental investment criteria.
 * Each factor is normalized to a 0-100 scale, then weighted.
 *
 * Factors:
 *   1. Unemployment rate (lower = better)           - weight: 20%
 *   2. Job diversity index (higher = better)        - weight: 20%
 *   3. Education (bachelor's pct, higher = better)  - weight: 15%
 *   4. Home affordability vs national median        - weight: 25%
 *   5. Rent-to-price ratio (higher = better yield)  - weight: 20%
 */
function scoreMarket(market, weights = null) {
  const w = weights || {
    unemployment: 20,
    jobDiversity: 20,
    education: 15,
    affordability: 25,
    rentToPrice: 20,
  };

  // Normalize each factor to 0–100

  // 1. Unemployment: 0% = 100, 10% = 0 (linear)
  const unemploymentScore = Math.max(0, Math.min(100, (10 - market.unemployment) / 10 * 100));

  // 2. Job diversity: index 0–1 mapped to 0–100
  const jobDiversityScore = market.jobDiversityIndex * 100;

  // 3. Education: bachelor's pct mapped 10%–55% → 0–100
  const educationScore = Math.max(0, Math.min(100, (market.bachelorsPct - 10) / 45 * 100));

  // 4. Affordability: how far below the US median home price
  //    At or below median → higher score. Way above → lower score.
  //    Ratio = national median / local median (>1 means cheaper than national)
  const affordabilityRatio = US_MEDIAN_HOME_PRICE / market.medianHome;
  // Clamp between 0.5 (very expensive) and 3.0 (very cheap)
  const clampedRatio = Math.max(0.5, Math.min(3.0, affordabilityRatio));
  // Map 0.5–3.0 → 0–100
  const affordabilityScore = (clampedRatio - 0.5) / 2.5 * 100;

  // 5. Rent-to-price ratio: higher ratio = better cash flow potential
  //    Typical range 3%–8% annual gross rent / price
  const rtpScore = Math.max(0, Math.min(100, (market.rentToPrice - 2) / 6 * 100));

  // Weighted composite score
  const totalWeight = w.unemployment + w.jobDiversity + w.education + w.affordability + w.rentToPrice;
  const compositeScore = (
    unemploymentScore * w.unemployment +
    jobDiversityScore * w.jobDiversity +
    educationScore * w.education +
    affordabilityScore * w.affordability +
    rtpScore * w.rentToPrice
  ) / totalWeight;

  return {
    overall: Math.round(compositeScore * 10) / 10,
    breakdown: {
      unemployment: Math.round(unemploymentScore * 10) / 10,
      jobDiversity: Math.round(jobDiversityScore * 10) / 10,
      education: Math.round(educationScore * 10) / 10,
      affordability: Math.round(affordabilityScore * 10) / 10,
      rentToPrice: Math.round(rtpScore * 10) / 10,
    },
    grade: getGrade(compositeScore),
  };
}

function getGrade(score) {
  if (score >= 85) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 75) return 'A-';
  if (score >= 70) return 'B+';
  if (score >= 65) return 'B';
  if (score >= 60) return 'B-';
  if (score >= 55) return 'C+';
  if (score >= 50) return 'C';
  if (score >= 45) return 'C-';
  if (score >= 40) return 'D+';
  if (score >= 35) return 'D';
  return 'F';
}

function getGradeColor(grade) {
  const colors = {
    'A+': '#00c853', 'A': '#00e676', 'A-': '#69f0ae',
    'B+': '#76ff03', 'B': '#aeea00', 'B-': '#c6ff00',
    'C+': '#ffd600', 'C': '#ffab00', 'C-': '#ff9100',
    'D+': '#ff6d00', 'D': '#ff3d00',
    'F': '#dd2c00',
  };
  return colors[grade] || '#999';
}

module.exports = { scoreMarket, getGrade, getGradeColor };
