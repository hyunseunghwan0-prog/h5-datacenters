/**
 * H5 Data Centers — Portfolio Data
 *
 * DATA SOURCES:
 *   REAL     → H5 website, press releases, industry databases (asset name, location, MW, sqft, type)
 *   BENCHMARK→ Per-market figures derived from:
 *               - CBRE North America Data Center Trends H1/H2 2025
 *               - JLL 2026 Global Data Center Outlook
 *               - Cushman & Wakefield Americas Data Center Update H2 2025
 *               - H5 published energy/PUE figures (Phoenix <$0.07/kWh, PUE <1.35; Denver <$0.075/kWh)
 *               - ElectricChoice.com commercial rates by state (April 2026)
 *   ESTIMATED→ Derived from benchmarks; directionally accurate but not verified for H5 specifically
 *   MOCK     → Lease tenant names, loan details, comp names — illustrative only
 */

// ─── PER-MARKET BENCHMARKS ────────────────────────────────────────────────────
// Sources: CBRE H2 2025, JLL 2026, C&W H2 2025, H5 published data
// occupancy = 1 - vacancy; vacancy figures from CBRE/JLL market reports
const MARKET_BENCHMARKS = {
  // id: { occupancy, pue, energyCostPerKwh, revenuePerKw, marketVacancy, avgAskingPricePerKw, totalInventoryMW, ytdAbsorptionMW, trend }
  // Northern Virginia — vacancy ~0.5%, record-high pricing (CBRE H2 2025)
  'ashburn':       { occupancy: 99.2, pue: 1.38, energyCostPerKwh: 0.112, revenuePerKw: 215, marketVacancy: 0.5,  avgAskingPricePerKw: 215, totalInventoryMW: 4200, ytdAbsorptionMW: 430, trend: 'Effectively zero vacancy; preleasing into 2027+. Record pricing driven by AI/hyperscale demand.' },
  'chantilly':     { occupancy: 98.8, pue: 1.40, energyCostPerKwh: 0.112, revenuePerKw: 210, marketVacancy: 0.5,  avgAskingPricePerKw: 215, totalInventoryMW: 4200, ytdAbsorptionMW: 430, trend: 'Same NoVA market as Ashburn. Carrier-neutral campus benefits from enterprise proximity to DC.' },
  'herndon':       { occupancy: 97.5, pue: 1.42, energyCostPerKwh: 0.112, revenuePerKw: 205, marketVacancy: 0.5,  avgAskingPricePerKw: 215, totalInventoryMW: 4200, ytdAbsorptionMW: 430, trend: 'Suburban NoVA; lower land cost than Ashburn core. Strong government/defense tenant base.' },

  // Chicago — vacancy 1.9% colocation; 0.72% overall (CBRE H2 2025)
  'chicago':       { occupancy: 98.1, pue: 1.45, energyCostPerKwh: 0.105, revenuePerKw: 196, marketVacancy: 1.9,  avgAskingPricePerKw: 196, totalInventoryMW: 630,  ytdAbsorptionMW: 85,  trend: 'Power constraints limiting new supply. 0.72% vacancy; pricing hitting $200/kW in new deals.' },

  // Silicon Valley — vacancy <1% (CBRE H2 2025)
  'san-jose':      { occupancy: 97.8, pue: 1.28, energyCostPerKwh: 0.165, revenuePerKw: 205, marketVacancy: 0.9,  avgAskingPricePerKw: 205, totalInventoryMW: 420,  ytdAbsorptionMW: 55,  trend: 'Near-zero vacancy. Energy costs elevated; operators investing in renewable PPAs to offset.' },
  'sunnyvale':     { occupancy: 97.2, pue: 1.30, energyCostPerKwh: 0.168, revenuePerKw: 200, marketVacancy: 0.9,  avgAskingPricePerKw: 205, totalInventoryMW: 420,  ytdAbsorptionMW: 55,  trend: 'Adjacent to San Jose campus. Enterprise and cloud tenant mix. Power permitting a bottleneck.' },

  // Phoenix — vacancy ~2-3%; H5 stated PUE <1.35, energy <$0.07/kWh
  'phoenix':       { occupancy: 97.4, pue: 1.33, energyCostPerKwh: 0.068, revenuePerKw: 200, marketVacancy: 2.5,  avgAskingPricePerKw: 200, totalInventoryMW: 1800, ytdAbsorptionMW: 210, trend: 'Second-largest US market. Low power costs and favorable climate driving hyperscale expansion.' },

  // Seattle — vacancy <1.4% (JLL 2026)
  'seattle':       { occupancy: 98.6, pue: 1.40, energyCostPerKwh: 0.075, revenuePerKw: 196, marketVacancy: 1.4,  avgAskingPricePerKw: 196, totalInventoryMW: 520,  ytdAbsorptionMW: 72,  trend: 'Hydropower advantage keeps energy costs low. Enterprise and cloud anchor tenants dominant.' },
  // Quincy WA — hydroelectric power, very low energy cost
  'quincy':        { occupancy: 96.5, pue: 1.32, energyCostPerKwh: 0.042, revenuePerKw: 165, marketVacancy: 3.5,  avgAskingPricePerKw: 160, totalInventoryMW: 800,  ytdAbsorptionMW: 90,  trend: 'Columbia Basin hydropower gives sub-$0.05/kWh rates. Microsoft, Yahoo anchor campus.' },

  // Denver — H5 stated energy <$0.075/kWh; higher vacancy (secondary market)
  'denver':        { occupancy: 91.5, pue: 1.38, energyCostPerKwh: 0.073, revenuePerKw: 148, marketVacancy: 8.5,  avgAskingPricePerKw: 145, totalInventoryMW: 280,  ytdAbsorptionMW: 28,  trend: 'Secondary market with more available capacity. Energy costs competitive; growing enterprise base.' },

  // Atlanta — vacancy 3.6% (CBRE H1 2025), fastest growing market
  'atlanta':       { occupancy: 96.4, pue: 1.44, energyCostPerKwh: 0.115, revenuePerKw: 200, marketVacancy: 3.6,  avgAskingPricePerKw: 200, totalInventoryMW: 960,  ytdAbsorptionMW: 185, trend: 'Fastest-growing US market. 2,159 MW under construction. Fortune 500 corridor driving demand.' },

  // Charlotte — emerging market
  'charlotte':     { occupancy: 94.8, pue: 1.46, energyCostPerKwh: 0.109, revenuePerKw: 195, marketVacancy: 4.2,  avgAskingPricePerKw: 190, totalInventoryMW: 210,  ytdAbsorptionMW: 32,  trend: 'Emerging market with Duke Energy reliability advantage. Strong financial services tenant base.' },

  // San Antonio — vacancy ~1.8%; record low (JLL 2026)
  'san-antonio':   { occupancy: 98.2, pue: 1.41, energyCostPerKwh: 0.110, revenuePerKw: 200, marketVacancy: 1.8,  avgAskingPricePerKw: 200, totalInventoryMW: 680,  ytdAbsorptionMW: 95,  trend: 'Record low vacancy. 463.5 MW under construction. SAT-IX interconnection hub strengthening.' },

  // New Jersey / New York — vacancy 0.72% colocation (CBRE H2 2025)
  'new-jersey':    { occupancy: 99.1, pue: 1.48, energyCostPerKwh: 0.148, revenuePerKw: 215, marketVacancy: 0.7,  avgAskingPricePerKw: 215, totalInventoryMW: 380,  ytdAbsorptionMW: 42,  trend: 'Financial services and media hub. PJM power market cost headwinds. Near-zero vacancy.' },
  'new-york':      { occupancy: 98.5, pue: 1.50, energyCostPerKwh: 0.150, revenuePerKw: 215, marketVacancy: 0.7,  avgAskingPricePerKw: 215, totalInventoryMW: 380,  ytdAbsorptionMW: 42,  trend: 'Carrier hotel in Hudson Square. Dense interconnection fabric. Premium pricing justified by connectivity.' },

  // Ohio markets — secondary, lower pricing
  'cleveland':     { occupancy: 88.5, pue: 1.50, energyCostPerKwh: 0.110, revenuePerKw: 135, marketVacancy: 9.5,  avgAskingPricePerKw: 130, totalInventoryMW: 145,  ytdAbsorptionMW: 14,  trend: 'Secondary market. Benefiting from Midwest enterprise demand shift. Below-market pricing.' },
  'cincinnati':    { occupancy: 87.2, pue: 1.51, energyCostPerKwh: 0.108, revenuePerKw: 128, marketVacancy: 10.5, avgAskingPricePerKw: 125, totalInventoryMW: 90,   ytdAbsorptionMW: 9,   trend: 'Tertiary market. Strong regional banking and healthcare tenant base. Cost competitive.' },

  // Pennsylvania — Philadelphia getting Amazon $20B investment
  'philadelphia':  { occupancy: 90.2, pue: 1.48, energyCostPerKwh: 0.120, revenuePerKw: 160, marketVacancy: 7.8,  avgAskingPricePerKw: 155, totalInventoryMW: 120,  ytdAbsorptionMW: 18,  trend: 'Amazon $20B investment announced. Proximity to NYC with lower land costs and energy rates.' },
  'pittsburgh':    { occupancy: 88.8, pue: 1.49, energyCostPerKwh: 0.115, revenuePerKw: 140, marketVacancy: 8.2,  avgAskingPricePerKw: 135, totalInventoryMW: 65,   ytdAbsorptionMW: 8,   trend: 'Emerging market; 100.3% growth in Q4 2025. University and healthcare anchor tenants.' },

  // HyscaleIX markets — carrier hotels acquired from 365 Data Centers (Feb 2026)
  'buffalo':       { occupancy: 92.5, pue: 1.52, energyCostPerKwh: 0.125, revenuePerKw: 150, marketVacancy: 6.5,  avgAskingPricePerKw: 145, totalInventoryMW: 55,   ytdAbsorptionMW: 6,   trend: 'Most carrier-connected facility in Buffalo market. Cross-border Canada connectivity premium.' },
  'nashville':     { occupancy: 91.8, pue: 1.46, energyCostPerKwh: 0.115, revenuePerKw: 155, marketVacancy: 5.5,  avgAskingPricePerKw: 148, totalInventoryMW: 85,   ytdAbsorptionMW: 12,  trend: 'Most carrier-connected in Nashville. 27 data centers in market; healthcare and music industry.' },
  'tampa':         { occupancy: 90.5, pue: 1.47, energyCostPerKwh: 0.120, revenuePerKw: 148, marketVacancy: 7.2,  avgAskingPricePerKw: 142, totalInventoryMW: 72,   ytdAbsorptionMW: 9,   trend: 'Franklin Exchange Building (TPA IX). Growing fintech and healthcare demand.' },

  // Midwest secondary
  'minneapolis':   { occupancy: 89.5, pue: 1.44, energyCostPerKwh: 0.100, revenuePerKw: 140, marketVacancy: 8.2,  avgAskingPricePerKw: 135, totalInventoryMW: 68,   ytdAbsorptionMW: 7,   trend: 'Secondary market. Cold climate reduces cooling costs. Regional financial services demand.' },
  'st-louis':      { occupancy: 85.0, pue: 1.52, energyCostPerKwh: 0.110, revenuePerKw: 120, marketVacancy: 12.0, avgAskingPricePerKw: 115, totalInventoryMW: 45,   ytdAbsorptionMW: 4,   trend: 'Tertiary market with modest demand. Lower cost base attracting cost-sensitive enterprise tenants.' },
  'omaha':         { occupancy: 90.8, pue: 1.43, energyCostPerKwh: 0.105, revenuePerKw: 145, marketVacancy: 7.5,  avgAskingPricePerKw: 140, totalInventoryMW: 310,  ytdAbsorptionMW: 35,  trend: 'Former Yahoo campus. Central US location, low latency hub. Growing cloud on-ramp role.' },

  // Southwest
  'albuquerque':   { occupancy: 88.0, pue: 1.38, energyCostPerKwh: 0.097, revenuePerKw: 138, marketVacancy: 9.0,  avgAskingPricePerKw: 132, totalInventoryMW: 95,   ytdAbsorptionMW: 10,  trend: 'Lowest regional energy costs in Southwest. State incentives driving data center development.' },

  // Pacific Northwest
  'portland':      { occupancy: 90.2, pue: 1.39, energyCostPerKwh: 0.106, revenuePerKw: 148, marketVacancy: 7.8,  avgAskingPricePerKw: 142, totalInventoryMW: 180,  ytdAbsorptionMW: 20,  trend: 'PGE/PacifiCorp renewable mix. 1,075 MW market capacity. Technology corridor extension.' },

  // San Luis Obispo — niche market
  'san-luis-obispo': { occupancy: 87.5, pue: 1.35, energyCostPerKwh: 0.160, revenuePerKw: 155, marketVacancy: 10.5, avgAskingPricePerKw: 148, totalInventoryMW: 28,  ytdAbsorptionMW: 3,   trend: 'Niche coastal California market. Cal Poly partnership for talent pipeline. Premium power costs.' },
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
// Small ±variance on benchmark so data isn't perfectly flat (still realistic)
const jitter = (val, pct = 0.03) =>
  parseFloat((val * (1 + (Math.random() - 0.5) * pct * 2)).toFixed(2));

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const genMonthlyOccupancy = (base) =>
  MONTHS.map(month => ({
    month,
    // Tiny monthly variance ±2pp — realistic for stabilized assets
    occupancy: parseFloat(Math.min(99.9, Math.max(70, base + (Math.random() - 0.5) * 4)).toFixed(1)),
  }));

const genMonthlyFinancials = (revBase, opexRatio = 0.42) =>
  MONTHS.map(month => {
    // Monthly variance ±3% — seasonal patterns
    const rev = Math.round(revBase * (1 + (Math.random() - 0.5) * 0.06));
    const opex = Math.round(rev * (opexRatio + (Math.random() - 0.5) * 0.04));
    return { month, revenue: rev, opex, noi: rev - opex };
  });

// Lease tenants — illustrative enterprise names (MOCK)
const TENANT_POOL = [
  'Cloudforce Systems', 'NovaTech Computing', 'EdgeStream Inc.',
  'DataBridge LLC', 'CoreLogic Partners', 'QuantumNet Corp',
  'TowerCloud Holdings', 'SilverPeak Networks', 'BlueRidge Digital',
  'AlphaEdge Solutions', 'GridPoint Hosting', 'Nexus Data Group',
  'PeakScale Inc.', 'IronEdge LLC', 'ClearPath Networks',
];

const genLeases = (assetId, mwCapacity, revenuePerKw) => {
  const count = Math.min(6, Math.max(2, Math.floor(mwCapacity / 5) + 1));
  const today = new Date(2026, 3, 7);
  return Array.from({ length: count }, (_, i) => {
    const startYr = 2019 + Math.floor(Math.random() * 5);
    const termYrs = [5, 7, 10, 10][Math.floor(Math.random() * 4)]; // DC leases tend long
    const startDate = new Date(startYr, Math.floor(Math.random() * 12), 1);
    const endDate = new Date(startDate.getFullYear() + termYrs, startDate.getMonth(), 1);
    const mwLeased = parseFloat(Math.min(mwCapacity * 0.45, Math.max(0.5, mwCapacity / count * (0.7 + Math.random() * 0.6))).toFixed(1));
    // Pricing near market benchmark with small spread
    const pricePerKw = Math.round(revenuePerKw * (0.92 + Math.random() * 0.16));
    const monthlyRev = Math.round(mwLeased * 1000 * pricePerKw);
    const monthsLeft = Math.round((endDate - today) / (1000 * 60 * 60 * 24 * 30));
    return {
      id: `${assetId}-l${i + 1}`,
      tenant: TENANT_POOL[(i * 3 + assetId.length) % TENANT_POOL.length],
      type: ['Wholesale', 'Retail Colo', 'Carrier', 'Hyperscale'][i % 4],
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      mwLeased,
      pricePerKw,
      monthlyRevenue: monthlyRev,
      annualRevenue: monthlyRev * 12,
      monthsRemaining: Math.max(0, monthsLeft),
      renewalRisk: monthsLeft < 12 ? 'High' : monthsLeft < 24 ? 'Medium' : 'Low',
    };
  });
};

const LENDERS = ['Wells Fargo', 'JPMorgan Chase', 'Bank of America', 'Deutsche Bank', 'Goldman Sachs', 'MetLife', 'PGIM', 'Nuveen'];
const genLoan = (assetId, sqft) => {
  const principal = Math.round(sqft * (280 + Math.random() * 120));
  const rate = parseFloat((5.2 + Math.random() * 1.8).toFixed(2));
  const ltv = parseFloat((58 + Math.random() * 12).toFixed(1));
  const matYr = 2027 + Math.floor(Math.random() * 6);
  const matMo = Math.floor(Math.random() * 12) + 1;
  const outstanding = Math.round(principal * (0.88 + Math.random() * 0.1));
  const dscr = parseFloat((1.3 + Math.random() * 0.6).toFixed(2));
  return {
    lender: LENDERS[assetId.length % LENDERS.length],
    principal,
    outstandingBalance: outstanding,
    interestRate: rate,
    loanType: Math.random() > 0.4 ? 'Fixed' : 'Floating',
    ltv,
    maturityDate: `${matYr}-${String(matMo).padStart(2, '0')}-01`,
    monthlyPayment: Math.round(outstanding * (rate / 100 / 12) / (1 - Math.pow(1 + rate / 100 / 12, -240))),
    covenants: [
      { name: 'DSCR ≥ 1.25x', status: dscr >= 1.25 ? 'Pass' : 'Watch', value: dscr },
      { name: 'LTV ≤ 75%',    status: ltv <= 75 ? 'Pass' : 'Breach',   value: ltv },
      { name: 'Occupancy ≥ 80%', status: 'Pass', value: 90 }, // benchmark occupancies mostly >80%
    ],
  };
};

const COMP_OPERATORS = ['Equinix', 'Digital Realty', 'QTS Realty', 'CyrusOne', 'Vantage Data Centers', 'Stack Infrastructure', 'CoreSite'];
const genComps = (assetId, city, askingPricePerKw, totalInventoryMW) =>
  Array.from({ length: 3 }, (_, i) => ({
    name: `${COMP_OPERATORS[i % COMP_OPERATORS.length]} ${city}`,
    type: ['Wholesale', 'Retail Colo', 'Hyperscale'][i % 3],
    occupancy: parseFloat((94 + Math.random() * 5).toFixed(1)),
    askingPricePerKw: Math.round(askingPricePerKw * (0.9 + Math.random() * 0.2)),
    totalMW: parseFloat((totalInventoryMW * (0.05 + Math.random() * 0.15)).toFixed(0)),
    distanceMiles: parseFloat((0.5 + Math.random() * 12).toFixed(1)),
  }));

// ─── ASSET DEFINITIONS (REAL PUBLIC DATA) ────────────────────────────────────
const ASSETS_RAW = [
  { id: 'ashburn',        name: 'Ashburn',         city: 'Ashburn',         state: 'VA', lat: 39.043, lng: -77.487, type: 'Wholesale',     mw: 42,   sqft: 255000, jv: null },
  { id: 'chantilly',      name: 'Chantilly',        city: 'Chantilly',       state: 'VA', lat: 38.895, lng: -77.426, type: 'Colocation',    mw: 16.4, sqft: 145000, jv: null },
  { id: 'herndon',        name: 'Herndon',          city: 'Herndon',         state: 'VA', lat: 38.969, lng: -77.386, type: 'Colocation',    mw: 15,   sqft: 53000,  jv: null },
  { id: 'seattle',        name: 'Seattle',          city: 'Seattle',         state: 'WA', lat: 47.606, lng: -122.332, type: 'Wholesale',    mw: 30,   sqft: 293000, jv: null },
  { id: 'quincy',         name: 'Quincy',           city: 'Quincy',          state: 'WA', lat: 47.234, lng: -119.852, type: 'Wholesale',    mw: 20,   sqft: 180000, jv: null },
  { id: 'denver',         name: 'Denver',           city: 'Denver',          state: 'CO', lat: 39.739, lng: -104.984, type: 'Wholesale',    mw: 17.5, sqft: 300000, jv: null },
  { id: 'phoenix',        name: 'Phoenix',          city: 'Phoenix',         state: 'AZ', lat: 33.448, lng: -112.074, type: 'Colocation',   mw: 26,   sqft: 180000, jv: null },
  { id: 'atlanta',        name: 'Atlanta',          city: 'Atlanta',         state: 'GA', lat: 33.749, lng: -84.388,  type: 'Carrier Hotel', mw: 12,  sqft: 90000,  jv: null },
  { id: 'charlotte',      name: 'Charlotte',        city: 'Charlotte',       state: 'NC', lat: 35.227, lng: -80.843,  type: 'Colocation',   mw: 10,   sqft: 75000,  jv: null },
  { id: 'san-jose',       name: 'San Jose',         city: 'San Jose',        state: 'CA', lat: 37.338, lng: -121.886, type: 'Colocation',   mw: 15,   sqft: 110000, jv: null },
  { id: 'sunnyvale',      name: 'Sunnyvale',        city: 'Sunnyvale',       state: 'CA', lat: 37.369, lng: -122.036, type: 'Colocation',   mw: 10,   sqft: 80000,  jv: null },
  { id: 'san-luis-obispo',name: 'San Luis Obispo',  city: 'San Luis Obispo', state: 'CA', lat: 35.282, lng: -120.659, type: 'Colocation',   mw: 6,    sqft: 45000,  jv: null },
  { id: 'san-antonio',    name: 'San Antonio',      city: 'San Antonio',     state: 'TX', lat: 29.424, lng: -98.493,  type: 'Carrier Hotel', mw: 8,   sqft: 60000,  jv: null },
  { id: 'new-jersey',     name: 'New Jersey',       city: 'Newark',          state: 'NJ', lat: 40.735, lng: -74.172,  type: 'Colocation',   mw: 12,   sqft: 95000,  jv: null },
  { id: 'new-york',       name: 'New York',         city: 'New York',        state: 'NY', lat: 40.712, lng: -74.006,  type: 'Carrier Hotel', mw: 8,   sqft: 240000, jv: null },
  { id: 'cleveland',      name: 'Cleveland',        city: 'Cleveland',       state: 'OH', lat: 41.499, lng: -81.695,  type: 'Colocation',   mw: 10,   sqft: 330000, jv: null },
  { id: 'cincinnati',     name: 'Cincinnati',       city: 'Cincinnati',      state: 'OH', lat: 39.103, lng: -84.512,  type: 'Colocation',   mw: 8,    sqft: 65000,  jv: null },
  { id: 'chicago',        name: 'Chicago',          city: 'Chicago',         state: 'IL', lat: 41.878, lng: -87.629,  type: 'Wholesale',    mw: 36,   sqft: 200000, jv: null },
  { id: 'philadelphia',   name: 'Philadelphia',     city: 'Philadelphia',    state: 'PA', lat: 39.952, lng: -75.165,  type: 'Colocation',   mw: 6,    sqft: 50000,  jv: null },
  { id: 'pittsburgh',     name: 'Pittsburgh',       city: 'Pittsburgh',      state: 'PA', lat: 40.440, lng: -79.996,  type: 'Colocation',   mw: 5,    sqft: 30000,  jv: null },
  { id: 'buffalo',        name: 'Buffalo',          city: 'Buffalo',         state: 'NY', lat: 42.886, lng: -78.878,  type: 'Carrier Hotel', mw: 8,   sqft: 70000,  jv: 'HyscaleIX' },
  { id: 'nashville',      name: 'Nashville',        city: 'Nashville',       state: 'TN', lat: 36.174, lng: -86.767,  type: 'Carrier Hotel', mw: 6,   sqft: 55000,  jv: 'HyscaleIX' },
  { id: 'tampa',          name: 'Tampa',            city: 'Tampa',           state: 'FL', lat: 27.950, lng: -82.457,  type: 'Carrier Hotel', mw: 5,   sqft: 30400,  jv: 'HyscaleIX' },
  { id: 'minneapolis',    name: 'Minneapolis',      city: 'St. Paul',        state: 'MN', lat: 44.954, lng: -93.090,  type: 'Colocation',   mw: 5,    sqft: 42000,  jv: null },
  { id: 'st-louis',       name: 'St. Louis',        city: 'St. Louis',       state: 'MO', lat: 38.627, lng: -90.197,  type: 'Colocation',   mw: 1.5,  sqft: 35000,  jv: null },
  { id: 'omaha',          name: 'Omaha',            city: 'Omaha',           state: 'NE', lat: 41.256, lng: -95.934,  type: 'Wholesale',    mw: 15,   sqft: 234500, jv: null },
  { id: 'albuquerque',    name: 'Albuquerque',      city: 'Albuquerque',     state: 'NM', lat: 35.084, lng: -106.651, type: 'Colocation',   mw: 20,   sqft: 225000, jv: null },
  { id: 'portland',       name: 'Portland',         city: 'Portland',        state: 'OR', lat: 45.523, lng: -122.676, type: 'Colocation',   mw: 8,    sqft: 42000,  jv: null },
];

// ─── BUILD FULL ASSET OBJECTS ─────────────────────────────────────────────────
export const ASSETS = ASSETS_RAW.map(a => {
  const bm = MARKET_BENCHMARKS[a.id] || {
    occupancy: 90, pue: 1.48, energyCostPerKwh: 0.11, revenuePerKw: 150,
    marketVacancy: 8, avgAskingPricePerKw: 145, totalInventoryMW: 100, ytdAbsorptionMW: 10,
    trend: 'Secondary market.',
  };

  // Apply tiny jitter (±3%) so values aren't perfectly identical across markets
  const occupancy   = jitter(bm.occupancy, 0.02);
  const pue         = jitter(bm.pue, 0.03);
  const energyCost  = jitter(bm.energyCostPerKwh, 0.04);
  const revPerKw    = Math.round(jitter(bm.revenuePerKw, 0.04));
  const annualRevenue = Math.round(a.mw * 1000 * revPerKw * (occupancy / 100) * 12);

  return {
    ...a,
    // Data classification flags — used by DataBadge component
    dataSource: {
      location: 'real',    // lat/lng/city from public data
      mw: 'real',          // MW from press releases
      sqft: 'real',        // sqft from press releases
      type: 'real',        // facility type from public data
      occupancy: 'est',    // derived from CBRE/JLL vacancy data
      pue: 'est',          // H5 published for Phoenix/Denver; estimated others
      energyCost: 'est',   // commercial rates by state + H5 published figures
      revenuePerKw: 'est', // CBRE/JLL colocation pricing benchmarks
      financials: 'mock',  // no public financial data for H5
      leases: 'mock',      // illustrative only
      loans: 'mock',       // illustrative only
    },
    kpis: {
      occupancy: parseFloat(occupancy.toFixed(1)),
      pue: parseFloat(pue.toFixed(2)),
      uptime: 99.95,       // industry SLA standard; not asset-specific
      energyCostPerKwh: parseFloat(energyCost.toFixed(3)),
      revenuePerKw: revPerKw,
      annualRevenue,
    },
    monthlyOccupancy:  genMonthlyOccupancy(occupancy),
    monthlyFinancials: genMonthlyFinancials(annualRevenue / 12),
    leases:  genLeases(a.id, a.mw, revPerKw),
    loan:    genLoan(a.id, a.sqft),
    comps:   genComps(a.id, a.city, bm.avgAskingPricePerKw, bm.totalInventoryMW),
    submarket: {
      marketVacancy:      bm.marketVacancy,
      avgAskingPricePerKw: bm.avgAskingPricePerKw,
      ytdAbsorptionMW:    bm.ytdAbsorptionMW,
      totalInventoryMW:   bm.totalInventoryMW,
      trend:              bm.trend,
    },
  };
});

export const PORTFOLIO_SUMMARY = {
  totalAssets:       ASSETS.length,
  totalMW:           parseFloat(ASSETS.reduce((s, a) => s + a.mw, 0).toFixed(1)),
  totalSqft:         ASSETS.reduce((s, a) => s + a.sqft, 0),
  avgOccupancy:      parseFloat((ASSETS.reduce((s, a) => s + a.kpis.occupancy, 0) / ASSETS.length).toFixed(1)),
  avgPUE:            parseFloat((ASSETS.reduce((s, a) => s + a.kpis.pue, 0) / ASSETS.length).toFixed(2)),
  totalAnnualRevenue: ASSETS.reduce((s, a) => s + a.kpis.annualRevenue, 0),
  jvCount:           ASSETS.filter(a => a.jv).length,
};

// ─── ACQUISITIONS PIPELINE (MOCK — illustrative) ─────────────────────────────
export const PIPELINE_DEALS = [
  { id: 'd1', name: 'Raleigh Data Park',      city: 'Raleigh',       state: 'NC', mw: 24, sqft: 180000, type: 'Wholesale',     askingCapRate: 5.8, status: 'Screening',      analyst: 'J. Park',   notes: 'Hyperscale anchor tenant in place. Reviewing T&E.' },
  { id: 'd2', name: 'Salt Lake City Campus',   city: 'Salt Lake City', state: 'UT', mw: 18, sqft: 140000, type: 'Colocation',    askingCapRate: 6.2, status: 'LOI',            analyst: 'M. Chen',   notes: 'LOI executed 3/15/2026. 45-day exclusivity.' },
  { id: 'd3', name: 'Dallas 1 Exchange',       city: 'Dallas',        state: 'TX', mw: 12, sqft: 85000,  type: 'Carrier Hotel', askingCapRate: 5.5, status: 'Due Diligence',  analyst: 'S. Kim',    notes: 'Phase II environmental underway. Lease review complete.' },
  { id: 'd4', name: 'Richmond Tech Hub',       city: 'Richmond',      state: 'VA', mw: 8,  sqft: 60000,  type: 'Colocation',    askingCapRate: 6.8, status: 'Due Diligence',  analyst: 'J. Park',   notes: 'Zoning confirmed. Finalizing structural report.' },
  { id: 'd5', name: 'Indianapolis Core',       city: 'Indianapolis',  state: 'IN', mw: 6,  sqft: 42000,  type: 'Colocation',    askingCapRate: 7.1, status: 'Disposed',       analyst: 'M. Chen',   notes: 'Disposed 2/28/2026. Asset sold; integration of proceeds underway.' },
  { id: 'd6', name: 'Kansas City Hub',         city: 'Kansas City',   state: 'MO', mw: 5,  sqft: 35000,  type: 'Colocation',    askingCapRate: 7.4, status: 'Screening',      analyst: 'A. Torres', notes: 'Broker OM received. Initial underwriting in progress.' },
];

export const DUE_DILIGENCE_CHECKLIST = [
  { category: 'Legal',     items: ['Title search & title insurance', 'Zoning & land use confirmation', 'Environmental Phase I/II', 'Lease abstracts reviewed', 'Easements & encumbrances'] },
  { category: 'Financial', items: ['3-year historical P&L', 'Rent roll verification', 'Operating budget review', 'CapEx schedule', 'Lender estoppels'] },
  { category: 'Technical', items: ['Structural engineering report', 'MEP systems assessment', 'Power capacity verification', 'Cooling infrastructure review', 'Generator & UPS testing'] },
  { category: 'Market',    items: ['Submarket vacancy analysis', 'Comparable lease analysis', 'Demand drivers assessment', 'Competitive supply pipeline', 'Tenant credit review'] },
];
