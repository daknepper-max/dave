// Comprehensive US metro area market data
// Sources: BLS (unemployment), Census (education, job diversity), Zillow/Redfin (home values)
// This module provides baseline data and is designed to be augmented with live API calls

const US_MEDIAN_HOME_PRICE = 412000;

const markets = [
  // Alabama
  { metro: "Birmingham-Hoover", state: "AL", stateFullName: "Alabama", unemployment: 3.1, jobDiversityIndex: 0.78, bachelorsPct: 31.2, medianHome: 225000, medianRent: 1150, population: 1115000, topEmployers: ["UAB Health System", "Regions Financial", "Honda Manufacturing"], topSectors: ["Healthcare", "Finance", "Manufacturing", "Education"], rentToPrice: 6.1 },
  { metro: "Huntsville", state: "AL", stateFullName: "Alabama", unemployment: 2.5, jobDiversityIndex: 0.82, bachelorsPct: 40.1, medianHome: 295000, medianRent: 1300, population: 502000, topEmployers: ["Redstone Arsenal", "NASA Marshall", "Boeing"], topSectors: ["Aerospace/Defense", "Technology", "Engineering", "Manufacturing"], rentToPrice: 5.3 },
  { metro: "Montgomery", state: "AL", stateFullName: "Alabama", unemployment: 3.8, jobDiversityIndex: 0.71, bachelorsPct: 27.5, medianHome: 175000, medianRent: 950, population: 387000, topEmployers: ["Maxwell AFB", "Hyundai", "Baptist Health"], topSectors: ["Government", "Manufacturing", "Healthcare"], rentToPrice: 6.5 },
  { metro: "Mobile", state: "AL", stateFullName: "Alabama", unemployment: 4.0, jobDiversityIndex: 0.69, bachelorsPct: 24.8, medianHome: 165000, medianRent: 920, population: 414000, topEmployers: ["Austal USA", "AM/NS Calvert", "Infirmary Health"], topSectors: ["Shipbuilding", "Steel", "Healthcare", "Port/Logistics"], rentToPrice: 6.7 },

  // Arizona
  { metro: "Phoenix-Mesa-Chandler", state: "AZ", stateFullName: "Arizona", unemployment: 3.5, jobDiversityIndex: 0.88, bachelorsPct: 33.1, medianHome: 420000, medianRent: 1650, population: 4946000, topEmployers: ["Banner Health", "Intel", "Amazon"], topSectors: ["Technology", "Healthcare", "Finance", "Semiconductors"], rentToPrice: 4.7 },
  { metro: "Tucson", state: "AZ", stateFullName: "Arizona", unemployment: 4.1, jobDiversityIndex: 0.76, bachelorsPct: 31.5, medianHome: 310000, medianRent: 1250, population: 1043000, topEmployers: ["Raytheon", "University of Arizona", "Davis-Monthan AFB"], topSectors: ["Aerospace/Defense", "Education", "Healthcare", "Mining"], rentToPrice: 4.8 },

  // Arkansas
  { metro: "Little Rock-North Little Rock", state: "AR", stateFullName: "Arkansas", unemployment: 3.3, jobDiversityIndex: 0.74, bachelorsPct: 29.8, medianHome: 195000, medianRent: 1020, population: 742000, topEmployers: ["Baptist Health", "Dillard's", "Windstream"], topSectors: ["Healthcare", "Retail", "Government", "Logistics"], rentToPrice: 6.3 },
  { metro: "Fayetteville-Springdale-Rogers", state: "AR", stateFullName: "Arkansas", unemployment: 2.4, jobDiversityIndex: 0.77, bachelorsPct: 33.6, medianHome: 285000, medianRent: 1200, population: 556000, topEmployers: ["Walmart HQ", "Tyson Foods", "J.B. Hunt"], topSectors: ["Retail/Corporate", "Food Processing", "Logistics", "Technology"], rentToPrice: 5.1 },

  // California
  { metro: "Los Angeles-Long Beach", state: "CA", stateFullName: "California", unemployment: 5.2, jobDiversityIndex: 0.93, bachelorsPct: 34.2, medianHome: 850000, medianRent: 2500, population: 13201000, topEmployers: ["Kaiser Permanente", "Cedars-Sinai", "Disney"], topSectors: ["Entertainment", "Technology", "Healthcare", "Trade/Logistics"], rentToPrice: 3.5 },
  { metro: "San Francisco-Oakland", state: "CA", stateFullName: "California", unemployment: 4.0, jobDiversityIndex: 0.91, bachelorsPct: 50.1, medianHome: 1150000, medianRent: 3100, population: 4749000, topEmployers: ["Salesforce", "Meta", "UCSF"], topSectors: ["Technology", "Finance", "Healthcare", "Biotech"], rentToPrice: 3.2 },
  { metro: "San Diego-Chula Vista", state: "CA", stateFullName: "California", unemployment: 3.8, jobDiversityIndex: 0.87, bachelorsPct: 39.5, medianHome: 825000, medianRent: 2400, population: 3298000, topEmployers: ["UC San Diego", "Qualcomm", "Navy Region SW"], topSectors: ["Defense", "Biotech", "Technology", "Tourism"], rentToPrice: 3.5 },
  { metro: "Sacramento-Roseville", state: "CA", stateFullName: "California", unemployment: 4.3, jobDiversityIndex: 0.82, bachelorsPct: 33.8, medianHome: 530000, medianRent: 1850, population: 2364000, topEmployers: ["State of California", "Kaiser", "Sutter Health"], topSectors: ["Government", "Healthcare", "Agriculture", "Technology"], rentToPrice: 4.2 },
  { metro: "Fresno", state: "CA", stateFullName: "California", unemployment: 6.8, jobDiversityIndex: 0.65, bachelorsPct: 21.3, medianHome: 360000, medianRent: 1350, population: 1008000, topEmployers: ["Community Medical Centers", "Fresno USD", "Pelco"], topSectors: ["Agriculture", "Healthcare", "Education", "Food Processing"], rentToPrice: 4.5 },
  { metro: "Riverside-San Bernardino", state: "CA", stateFullName: "California", unemployment: 5.0, jobDiversityIndex: 0.78, bachelorsPct: 22.1, medianHome: 520000, medianRent: 1900, population: 4600000, topEmployers: ["March ARB", "Amazon", "Stater Bros"], topSectors: ["Logistics", "Manufacturing", "Retail", "Healthcare"], rentToPrice: 4.4 },

  // Colorado
  { metro: "Denver-Aurora-Lakewood", state: "CO", stateFullName: "Colorado", unemployment: 3.2, jobDiversityIndex: 0.90, bachelorsPct: 44.7, medianHome: 560000, medianRent: 1850, population: 2963000, topEmployers: ["UCHealth", "Lockheed Martin", "Comcast"], topSectors: ["Technology", "Aerospace", "Healthcare", "Energy"], rentToPrice: 4.0 },
  { metro: "Colorado Springs", state: "CO", stateFullName: "Colorado", unemployment: 3.5, jobDiversityIndex: 0.81, bachelorsPct: 38.2, medianHome: 420000, medianRent: 1550, population: 755000, topEmployers: ["Fort Carson", "USAFA", "Lockheed Martin"], topSectors: ["Military", "Aerospace/Defense", "Technology", "Tourism"], rentToPrice: 4.4 },

  // Connecticut
  { metro: "Hartford-East Hartford", state: "CT", stateFullName: "Connecticut", unemployment: 4.2, jobDiversityIndex: 0.84, bachelorsPct: 37.9, medianHome: 310000, medianRent: 1400, population: 1206000, topEmployers: ["Hartford Healthcare", "United Technologies", "Aetna"], topSectors: ["Insurance", "Aerospace", "Healthcare", "Finance"], rentToPrice: 5.4 },
  { metro: "New Haven-Milford", state: "CT", stateFullName: "Connecticut", unemployment: 4.5, jobDiversityIndex: 0.81, bachelorsPct: 35.6, medianHome: 295000, medianRent: 1350, population: 862000, topEmployers: ["Yale University", "Yale-New Haven Hospital", "Alexion"], topSectors: ["Education", "Healthcare", "Biotech", "Manufacturing"], rentToPrice: 5.5 },

  // Florida
  { metro: "Tampa-St. Petersburg", state: "FL", stateFullName: "Florida", unemployment: 3.2, jobDiversityIndex: 0.86, bachelorsPct: 32.1, medianHome: 365000, medianRent: 1650, population: 3219000, topEmployers: ["BayCare Health", "Publix", "USAA"], topSectors: ["Healthcare", "Finance", "Tourism", "Technology"], rentToPrice: 5.4 },
  { metro: "Orlando-Kissimmee", state: "FL", stateFullName: "Florida", unemployment: 3.5, jobDiversityIndex: 0.84, bachelorsPct: 32.8, medianHome: 375000, medianRent: 1700, population: 2674000, topEmployers: ["Walt Disney World", "AdventHealth", "Lockheed Martin"], topSectors: ["Tourism", "Healthcare", "Aerospace", "Technology"], rentToPrice: 5.4 },
  { metro: "Jacksonville", state: "FL", stateFullName: "Florida", unemployment: 3.3, jobDiversityIndex: 0.83, bachelorsPct: 31.2, medianHome: 340000, medianRent: 1500, population: 1605000, topEmployers: ["Naval Station Mayport", "Baptist Health", "FIS"], topSectors: ["Military", "Finance", "Healthcare", "Logistics"], rentToPrice: 5.3 },
  { metro: "Miami-Fort Lauderdale", state: "FL", stateFullName: "Florida", unemployment: 3.6, jobDiversityIndex: 0.88, bachelorsPct: 33.5, medianHome: 520000, medianRent: 2200, population: 6138000, topEmployers: ["Baptist Health South", "American Airlines", "Carnival"], topSectors: ["Tourism", "Trade/Logistics", "Healthcare", "Finance"], rentToPrice: 5.1 },

  // Georgia
  { metro: "Atlanta-Sandy Springs", state: "GA", stateFullName: "Georgia", unemployment: 3.3, jobDiversityIndex: 0.91, bachelorsPct: 38.5, medianHome: 370000, medianRent: 1650, population: 6144000, topEmployers: ["Delta Air Lines", "Home Depot", "UPS"], topSectors: ["Logistics", "Technology", "Finance", "Healthcare"], rentToPrice: 5.4 },
  { metro: "Savannah", state: "GA", stateFullName: "Georgia", unemployment: 3.5, jobDiversityIndex: 0.74, bachelorsPct: 29.7, medianHome: 295000, medianRent: 1350, population: 404000, topEmployers: ["Gulfstream", "Memorial Health", "Port of Savannah"], topSectors: ["Manufacturing", "Port/Logistics", "Tourism", "Healthcare"], rentToPrice: 5.5 },
  { metro: "Augusta-Richmond County", state: "GA", stateFullName: "Georgia", unemployment: 4.1, jobDiversityIndex: 0.72, bachelorsPct: 26.3, medianHome: 195000, medianRent: 1050, population: 611000, topEmployers: ["Fort Eisenhower", "AU Health", "Textron"], topSectors: ["Military", "Healthcare", "Manufacturing", "Cybersecurity"], rentToPrice: 6.5 },

  // Idaho
  { metro: "Boise City", state: "ID", stateFullName: "Idaho", unemployment: 2.8, jobDiversityIndex: 0.80, bachelorsPct: 35.2, medianHome: 430000, medianRent: 1500, population: 780000, topEmployers: ["Micron Technology", "St. Luke's", "HP Inc."], topSectors: ["Technology", "Healthcare", "Manufacturing", "Agriculture"], rentToPrice: 4.2 },

  // Illinois
  { metro: "Chicago-Naperville-Elgin", state: "IL", stateFullName: "Illinois", unemployment: 4.4, jobDiversityIndex: 0.93, bachelorsPct: 37.8, medianHome: 320000, medianRent: 1550, population: 9459000, topEmployers: ["Advocate Aurora", "Abbott", "Boeing HQ"], topSectors: ["Finance", "Manufacturing", "Healthcare", "Technology"], rentToPrice: 5.8 },
  { metro: "Peoria", state: "IL", stateFullName: "Illinois", unemployment: 5.0, jobDiversityIndex: 0.70, bachelorsPct: 28.4, medianHome: 135000, medianRent: 850, population: 402000, topEmployers: ["Caterpillar", "OSF HealthCare", "UnityPoint Health"], topSectors: ["Manufacturing", "Healthcare", "Education"], rentToPrice: 7.6 },

  // Indiana
  { metro: "Indianapolis-Carmel", state: "IN", stateFullName: "Indiana", unemployment: 3.1, jobDiversityIndex: 0.85, bachelorsPct: 32.6, medianHome: 265000, medianRent: 1200, population: 2111000, topEmployers: ["IU Health", "Eli Lilly", "Salesforce"], topSectors: ["Healthcare", "Pharmaceuticals", "Technology", "Logistics"], rentToPrice: 5.4 },
  { metro: "Fort Wayne", state: "IN", stateFullName: "Indiana", unemployment: 3.3, jobDiversityIndex: 0.76, bachelorsPct: 27.1, medianHome: 195000, medianRent: 950, population: 409000, topEmployers: ["Parkview Health", "General Motors", "BAE Systems"], topSectors: ["Healthcare", "Manufacturing", "Defense", "Insurance"], rentToPrice: 5.8 },

  // Iowa
  { metro: "Des Moines-West Des Moines", state: "IA", stateFullName: "Iowa", unemployment: 2.6, jobDiversityIndex: 0.83, bachelorsPct: 35.8, medianHome: 265000, medianRent: 1150, population: 699000, topEmployers: ["Principal Financial", "Wells Fargo", "UnityPoint"], topSectors: ["Insurance/Finance", "Healthcare", "Technology", "Agriculture"], rentToPrice: 5.2 },

  // Kansas
  { metro: "Kansas City (KS portion)", state: "KS", stateFullName: "Kansas", unemployment: 3.1, jobDiversityIndex: 0.85, bachelorsPct: 35.4, medianHome: 255000, medianRent: 1150, population: 870000, topEmployers: ["Cerner", "Sprint/T-Mobile", "General Motors"], topSectors: ["Technology", "Telecommunications", "Manufacturing", "Healthcare"], rentToPrice: 5.4 },
  { metro: "Wichita", state: "KS", stateFullName: "Kansas", unemployment: 3.7, jobDiversityIndex: 0.77, bachelorsPct: 30.1, medianHome: 195000, medianRent: 950, population: 647000, topEmployers: ["Spirit AeroSystems", "Textron Aviation", "Koch Industries"], topSectors: ["Aerospace", "Manufacturing", "Energy", "Healthcare"], rentToPrice: 5.8 },

  // Kentucky
  { metro: "Louisville/Jefferson County", state: "KY", stateFullName: "Kentucky", unemployment: 3.5, jobDiversityIndex: 0.81, bachelorsPct: 29.8, medianHome: 235000, medianRent: 1100, population: 1286000, topEmployers: ["UPS Worldport", "Humana", "Norton Healthcare"], topSectors: ["Logistics", "Healthcare", "Insurance", "Manufacturing"], rentToPrice: 5.6 },
  { metro: "Lexington-Fayette", state: "KY", stateFullName: "Kentucky", unemployment: 3.2, jobDiversityIndex: 0.79, bachelorsPct: 36.4, medianHome: 260000, medianRent: 1150, population: 516000, topEmployers: ["UK HealthCare", "Lexmark", "Toyota Georgetown"], topSectors: ["Healthcare", "Education", "Manufacturing", "Equine Industry"], rentToPrice: 5.3 },

  // Louisiana
  { metro: "Baton Rouge", state: "LA", stateFullName: "Louisiana", unemployment: 4.2, jobDiversityIndex: 0.76, bachelorsPct: 28.9, medianHome: 215000, medianRent: 1050, population: 870000, topEmployers: ["Our Lady of the Lake", "Turner Industries", "ExxonMobil"], topSectors: ["Petrochemical", "Healthcare", "Education", "Government"], rentToPrice: 5.9 },
  { metro: "New Orleans-Metairie", state: "LA", stateFullName: "Louisiana", unemployment: 4.8, jobDiversityIndex: 0.79, bachelorsPct: 30.5, medianHome: 250000, medianRent: 1200, population: 1271000, topEmployers: ["Ochsner Health", "Entergy", "NASA Michoud"], topSectors: ["Healthcare", "Energy", "Tourism", "Port/Logistics"], rentToPrice: 5.8 },

  // Maryland
  { metro: "Baltimore-Columbia-Towson", state: "MD", stateFullName: "Maryland", unemployment: 3.8, jobDiversityIndex: 0.88, bachelorsPct: 38.2, medianHome: 360000, medianRent: 1550, population: 2838000, topEmployers: ["Johns Hopkins", "Under Armour", "T. Rowe Price"], topSectors: ["Healthcare", "Education", "Defense", "Biotech"], rentToPrice: 5.2 },

  // Massachusetts
  { metro: "Boston-Cambridge-Newton", state: "MA", stateFullName: "Massachusetts", unemployment: 3.5, jobDiversityIndex: 0.92, bachelorsPct: 49.2, medianHome: 650000, medianRent: 2600, population: 4941000, topEmployers: ["Mass General Brigham", "MIT", "Raytheon"], topSectors: ["Biotech", "Technology", "Healthcare", "Education"], rentToPrice: 4.8 },
  { metro: "Worcester", state: "MA", stateFullName: "Massachusetts", unemployment: 4.0, jobDiversityIndex: 0.79, bachelorsPct: 34.1, medianHome: 380000, medianRent: 1500, population: 950000, topEmployers: ["UMass Memorial", "AbbVie", "Hanover Insurance"], topSectors: ["Healthcare", "Biotech", "Manufacturing", "Education"], rentToPrice: 4.7 },

  // Michigan
  { metro: "Detroit-Warren-Dearborn", state: "MI", stateFullName: "Michigan", unemployment: 4.8, jobDiversityIndex: 0.86, bachelorsPct: 30.5, medianHome: 235000, medianRent: 1150, population: 4393000, topEmployers: ["Ford", "General Motors", "Stellantis"], topSectors: ["Automotive", "Manufacturing", "Healthcare", "Technology"], rentToPrice: 5.9 },
  { metro: "Grand Rapids-Kentwood", state: "MI", stateFullName: "Michigan", unemployment: 3.1, jobDiversityIndex: 0.82, bachelorsPct: 32.4, medianHome: 280000, medianRent: 1250, population: 1087000, topEmployers: ["Spectrum Health", "Amway", "Steelcase"], topSectors: ["Healthcare", "Manufacturing", "Furniture", "Food Processing"], rentToPrice: 5.4 },

  // Minnesota
  { metro: "Minneapolis-St. Paul", state: "MN", stateFullName: "Minnesota", unemployment: 2.8, jobDiversityIndex: 0.92, bachelorsPct: 41.2, medianHome: 365000, medianRent: 1450, population: 3690000, topEmployers: ["UnitedHealth Group", "Target", "3M"], topSectors: ["Healthcare", "Retail/Corporate", "Finance", "Manufacturing"], rentToPrice: 4.8 },

  // Missouri
  { metro: "Kansas City (MO portion)", state: "MO", stateFullName: "Missouri", unemployment: 3.2, jobDiversityIndex: 0.87, bachelorsPct: 35.8, medianHome: 275000, medianRent: 1200, population: 1550000, topEmployers: ["Cerner", "Hallmark", "Burns & McDonnell"], topSectors: ["Technology", "Healthcare", "Finance", "Logistics"], rentToPrice: 5.2 },
  { metro: "St. Louis", state: "MO", stateFullName: "Missouri", unemployment: 3.5, jobDiversityIndex: 0.87, bachelorsPct: 34.6, medianHome: 225000, medianRent: 1100, population: 2810000, topEmployers: ["BJC HealthCare", "Boeing Defense", "Emerson Electric"], topSectors: ["Healthcare", "Aerospace/Defense", "Manufacturing", "Finance"], rentToPrice: 5.9 },

  // Nebraska
  { metro: "Omaha-Council Bluffs", state: "NE", stateFullName: "Nebraska", unemployment: 2.5, jobDiversityIndex: 0.84, bachelorsPct: 35.5, medianHome: 265000, medianRent: 1150, population: 949000, topEmployers: ["Berkshire Hathaway", "Mutual of Omaha", "Union Pacific"], topSectors: ["Finance/Insurance", "Transportation", "Healthcare", "Technology"], rentToPrice: 5.2 },

  // Nevada
  { metro: "Las Vegas-Henderson", state: "NV", stateFullName: "Nevada", unemployment: 5.5, jobDiversityIndex: 0.72, bachelorsPct: 24.7, medianHome: 410000, medianRent: 1550, population: 2266000, topEmployers: ["MGM Resorts", "Wynn Resorts", "Caesars"], topSectors: ["Hospitality/Gaming", "Tourism", "Construction", "Healthcare"], rentToPrice: 4.5 },
  { metro: "Reno-Sparks", state: "NV", stateFullName: "Nevada", unemployment: 4.0, jobDiversityIndex: 0.77, bachelorsPct: 30.2, medianHome: 480000, medianRent: 1650, population: 490000, topEmployers: ["Tesla Gigafactory", "IGT", "Renown Health"], topSectors: ["Manufacturing", "Technology", "Gaming", "Logistics"], rentToPrice: 4.1 },

  // New Jersey
  { metro: "Newark-Jersey City", state: "NJ", stateFullName: "New Jersey", unemployment: 4.3, jobDiversityIndex: 0.90, bachelorsPct: 40.2, medianHome: 520000, medianRent: 2100, population: 2050000, topEmployers: ["Johnson & Johnson", "Prudential", "Hackensack Meridian"], topSectors: ["Pharmaceuticals", "Finance", "Healthcare", "Technology"], rentToPrice: 4.8 },
  { metro: "Trenton-Princeton", state: "NJ", stateFullName: "New Jersey", unemployment: 3.9, jobDiversityIndex: 0.82, bachelorsPct: 41.5, medianHome: 370000, medianRent: 1600, population: 368000, topEmployers: ["Princeton University", "NJ State Government", "Bristol-Myers Squibb"], topSectors: ["Education", "Government", "Pharma", "Healthcare"], rentToPrice: 5.2 },

  // New York
  { metro: "New York-Newark-Jersey City", state: "NY", stateFullName: "New York", unemployment: 4.8, jobDiversityIndex: 0.95, bachelorsPct: 39.8, medianHome: 620000, medianRent: 2500, population: 19979000, topEmployers: ["NYC Health + Hospitals", "JPMorgan Chase", "Citigroup"], topSectors: ["Finance", "Healthcare", "Technology", "Media"], rentToPrice: 4.8 },
  { metro: "Buffalo-Cheektowaga", state: "NY", stateFullName: "New York", unemployment: 4.2, jobDiversityIndex: 0.79, bachelorsPct: 31.4, medianHome: 215000, medianRent: 1050, population: 1167000, topEmployers: ["Kaleida Health", "M&T Bank", "Moog Inc."], topSectors: ["Healthcare", "Finance", "Manufacturing", "Education"], rentToPrice: 5.9 },
  { metro: "Rochester", state: "NY", stateFullName: "New York", unemployment: 4.0, jobDiversityIndex: 0.81, bachelorsPct: 33.8, medianHome: 195000, medianRent: 1100, population: 1090000, topEmployers: ["University of Rochester", "Wegmans", "Paychex"], topSectors: ["Healthcare", "Education", "Optics/Imaging", "Technology"], rentToPrice: 6.8 },

  // North Carolina
  { metro: "Charlotte-Concord", state: "NC", stateFullName: "North Carolina", unemployment: 3.3, jobDiversityIndex: 0.88, bachelorsPct: 37.2, medianHome: 370000, medianRent: 1550, population: 2660000, topEmployers: ["Atrium Health", "Bank of America", "Lowe's"], topSectors: ["Finance", "Healthcare", "Technology", "Energy"], rentToPrice: 5.0 },
  { metro: "Raleigh-Cary", state: "NC", stateFullName: "North Carolina", unemployment: 2.9, jobDiversityIndex: 0.87, bachelorsPct: 47.2, medianHome: 420000, medianRent: 1650, population: 1413000, topEmployers: ["WakeMed", "Cisco", "Red Hat/IBM"], topSectors: ["Technology", "Healthcare", "Biotech", "Education"], rentToPrice: 4.7 },
  { metro: "Durham-Chapel Hill", state: "NC", stateFullName: "North Carolina", unemployment: 3.1, jobDiversityIndex: 0.84, bachelorsPct: 48.9, medianHome: 385000, medianRent: 1500, population: 644000, topEmployers: ["Duke University", "IBM", "Fidelity Investments"], topSectors: ["Education", "Technology", "Biotech/Pharma", "Healthcare"], rentToPrice: 4.7 },
  { metro: "Winston-Salem", state: "NC", stateFullName: "North Carolina", unemployment: 3.6, jobDiversityIndex: 0.77, bachelorsPct: 30.1, medianHome: 235000, medianRent: 1100, population: 676000, topEmployers: ["Wake Forest Baptist", "Hanesbrands", "Reynolds American"], topSectors: ["Healthcare", "Manufacturing", "Education", "Biotech"], rentToPrice: 5.6 },

  // Ohio
  { metro: "Columbus", state: "OH", stateFullName: "Ohio", unemployment: 3.2, jobDiversityIndex: 0.88, bachelorsPct: 36.1, medianHome: 280000, medianRent: 1300, population: 2138000, topEmployers: ["Ohio State University", "OhioHealth", "JPMorgan Chase"], topSectors: ["Education", "Healthcare", "Finance", "Technology"], rentToPrice: 5.6 },
  { metro: "Cincinnati", state: "OH", stateFullName: "Ohio", unemployment: 3.4, jobDiversityIndex: 0.86, bachelorsPct: 33.5, medianHome: 255000, medianRent: 1200, population: 2256000, topEmployers: ["Kroger", "Procter & Gamble", "TriHealth"], topSectors: ["Consumer Goods", "Healthcare", "Finance", "Manufacturing"], rentToPrice: 5.6 },
  { metro: "Cleveland-Elyria", state: "OH", stateFullName: "Ohio", unemployment: 4.5, jobDiversityIndex: 0.83, bachelorsPct: 30.8, medianHome: 195000, medianRent: 1050, population: 2088000, topEmployers: ["Cleveland Clinic", "University Hospitals", "KeyCorp"], topSectors: ["Healthcare", "Manufacturing", "Finance", "Polymers"], rentToPrice: 6.5 },

  // Oklahoma
  { metro: "Oklahoma City", state: "OK", stateFullName: "Oklahoma", unemployment: 3.0, jobDiversityIndex: 0.82, bachelorsPct: 31.4, medianHome: 215000, medianRent: 1050, population: 1425000, topEmployers: ["Tinker AFB", "OU Health", "Paycom"], topSectors: ["Military/Defense", "Energy", "Healthcare", "Technology"], rentToPrice: 5.9 },
  { metro: "Tulsa", state: "OK", stateFullName: "Oklahoma", unemployment: 3.3, jobDiversityIndex: 0.79, bachelorsPct: 30.2, medianHome: 205000, medianRent: 1000, population: 1015000, topEmployers: ["Saint Francis", "American Airlines (maintenance)", "ONEOK"], topSectors: ["Energy", "Healthcare", "Aerospace", "Manufacturing"], rentToPrice: 5.9 },

  // Oregon
  { metro: "Portland-Vancouver-Hillsboro", state: "OR", stateFullName: "Oregon", unemployment: 3.8, jobDiversityIndex: 0.87, bachelorsPct: 39.1, medianHome: 520000, medianRent: 1700, population: 2510000, topEmployers: ["Intel", "Nike", "OHSU"], topSectors: ["Technology", "Sportswear/Retail", "Healthcare", "Manufacturing"], rentToPrice: 3.9 },

  // Pennsylvania
  { metro: "Philadelphia-Camden-Wilmington", state: "PA", stateFullName: "Pennsylvania", unemployment: 4.2, jobDiversityIndex: 0.91, bachelorsPct: 36.4, medianHome: 320000, medianRent: 1450, population: 6245000, topEmployers: ["Penn Medicine", "Comcast", "Children's Hospital"], topSectors: ["Healthcare", "Education", "Finance", "Pharma"], rentToPrice: 5.4 },
  { metro: "Pittsburgh", state: "PA", stateFullName: "Pennsylvania", unemployment: 4.0, jobDiversityIndex: 0.85, bachelorsPct: 35.1, medianHome: 215000, medianRent: 1100, population: 2370000, topEmployers: ["UPMC", "Carnegie Mellon", "PNC Financial"], topSectors: ["Healthcare", "Education", "Technology", "Finance"], rentToPrice: 6.1 },

  // South Carolina
  { metro: "Charleston-North Charleston", state: "SC", stateFullName: "South Carolina", unemployment: 3.0, jobDiversityIndex: 0.81, bachelorsPct: 37.2, medianHome: 390000, medianRent: 1600, population: 802000, topEmployers: ["MUSC", "Boeing", "Joint Base Charleston"], topSectors: ["Healthcare", "Aerospace", "Military", "Tourism"], rentToPrice: 4.9 },
  { metro: "Greenville-Anderson", state: "SC", stateFullName: "South Carolina", unemployment: 3.1, jobDiversityIndex: 0.80, bachelorsPct: 31.8, medianHome: 275000, medianRent: 1250, population: 920000, topEmployers: ["Prisma Health", "BMW", "Michelin"], topSectors: ["Healthcare", "Automotive", "Manufacturing", "Technology"], rentToPrice: 5.5 },
  { metro: "Columbia", state: "SC", stateFullName: "South Carolina", unemployment: 3.5, jobDiversityIndex: 0.78, bachelorsPct: 33.5, medianHome: 230000, medianRent: 1100, population: 838000, topEmployers: ["Fort Jackson", "Prisma Health", "USC"], topSectors: ["Military", "Healthcare", "Education", "Government"], rentToPrice: 5.7 },

  // Tennessee
  { metro: "Nashville-Davidson", state: "TN", stateFullName: "Tennessee", unemployment: 2.8, jobDiversityIndex: 0.89, bachelorsPct: 38.9, medianHome: 415000, medianRent: 1650, population: 1989000, topEmployers: ["HCA Healthcare", "Vanderbilt", "Nissan NA"], topSectors: ["Healthcare", "Music/Entertainment", "Technology", "Automotive"], rentToPrice: 4.8 },
  { metro: "Memphis", state: "TN", stateFullName: "Tennessee", unemployment: 4.2, jobDiversityIndex: 0.80, bachelorsPct: 27.6, medianHome: 195000, medianRent: 1050, population: 1344000, topEmployers: ["FedEx", "St. Jude", "AutoZone"], topSectors: ["Logistics", "Healthcare", "Retail/Corporate", "Manufacturing"], rentToPrice: 6.5 },
  { metro: "Knoxville", state: "TN", stateFullName: "Tennessee", unemployment: 3.3, jobDiversityIndex: 0.77, bachelorsPct: 30.8, medianHome: 295000, medianRent: 1250, population: 886000, topEmployers: ["UT Medical Center", "ORNL", "Pilot Flying J"], topSectors: ["Healthcare", "Energy Research", "Retail", "Education"], rentToPrice: 5.1 },
  { metro: "Chattanooga", state: "TN", stateFullName: "Tennessee", unemployment: 3.4, jobDiversityIndex: 0.76, bachelorsPct: 29.5, medianHome: 275000, medianRent: 1200, population: 565000, topEmployers: ["Erlanger Health", "Volkswagen", "Unum Group"], topSectors: ["Healthcare", "Automotive", "Insurance", "Technology"], rentToPrice: 5.2 },

  // Texas
  { metro: "Dallas-Fort Worth-Arlington", state: "TX", stateFullName: "Texas", unemployment: 3.4, jobDiversityIndex: 0.92, bachelorsPct: 35.8, medianHome: 365000, medianRent: 1600, population: 7637000, topEmployers: ["Baylor Scott & White", "American Airlines", "AT&T"], topSectors: ["Technology", "Finance", "Healthcare", "Telecommunications"], rentToPrice: 5.3 },
  { metro: "Houston-The Woodlands", state: "TX", stateFullName: "Texas", unemployment: 4.2, jobDiversityIndex: 0.90, bachelorsPct: 33.2, medianHome: 310000, medianRent: 1400, population: 7122000, topEmployers: ["MD Anderson", "ExxonMobil", "Memorial Hermann"], topSectors: ["Energy", "Healthcare", "Aerospace", "Manufacturing"], rentToPrice: 5.4 },
  { metro: "Austin-Round Rock", state: "TX", stateFullName: "Texas", unemployment: 2.8, jobDiversityIndex: 0.88, bachelorsPct: 45.8, medianHome: 450000, medianRent: 1700, population: 2283000, topEmployers: ["UT Austin", "Tesla", "Apple"], topSectors: ["Technology", "Education", "Government", "Healthcare"], rentToPrice: 4.5 },
  { metro: "San Antonio-New Braunfels", state: "TX", stateFullName: "Texas", unemployment: 3.5, jobDiversityIndex: 0.84, bachelorsPct: 28.6, medianHome: 275000, medianRent: 1300, population: 2558000, topEmployers: ["USAA", "Joint Base San Antonio", "HEB"], topSectors: ["Military", "Finance", "Healthcare", "Tourism"], rentToPrice: 5.7 },
  { metro: "El Paso", state: "TX", stateFullName: "Texas", unemployment: 4.5, jobDiversityIndex: 0.71, bachelorsPct: 23.8, medianHome: 195000, medianRent: 950, population: 868000, topEmployers: ["Fort Bliss", "El Paso ISD", "William Beaumont AMC"], topSectors: ["Military", "Government", "Healthcare", "Manufacturing"], rentToPrice: 5.8 },

  // Utah
  { metro: "Salt Lake City", state: "UT", stateFullName: "Utah", unemployment: 2.4, jobDiversityIndex: 0.86, bachelorsPct: 35.8, medianHome: 480000, medianRent: 1550, population: 1232000, topEmployers: ["Intermountain Health", "University of Utah", "Goldman Sachs"], topSectors: ["Technology", "Healthcare", "Finance", "Outdoor Recreation"], rentToPrice: 3.9 },
  { metro: "Provo-Orem", state: "UT", stateFullName: "Utah", unemployment: 2.0, jobDiversityIndex: 0.80, bachelorsPct: 38.5, medianHome: 460000, medianRent: 1450, population: 649000, topEmployers: ["BYU", "Vivint", "Qualtrics"], topSectors: ["Education", "Technology", "Healthcare", "Manufacturing"], rentToPrice: 3.8 },

  // Virginia
  { metro: "Virginia Beach-Norfolk-Newport News", state: "VA", stateFullName: "Virginia", unemployment: 3.5, jobDiversityIndex: 0.83, bachelorsPct: 31.2, medianHome: 310000, medianRent: 1400, population: 1799000, topEmployers: ["Naval Station Norfolk", "Huntington Ingalls", "Sentara"], topSectors: ["Military", "Shipbuilding", "Healthcare", "Tourism"], rentToPrice: 5.4 },
  { metro: "Richmond", state: "VA", stateFullName: "Virginia", unemployment: 3.1, jobDiversityIndex: 0.86, bachelorsPct: 38.4, medianHome: 340000, medianRent: 1400, population: 1314000, topEmployers: ["VCU Health", "Capital One", "Dominion Energy"], topSectors: ["Finance", "Healthcare", "Government", "Energy"], rentToPrice: 4.9 },
  { metro: "Washington-Arlington-Alexandria (VA portion)", state: "VA", stateFullName: "Virginia", unemployment: 2.8, jobDiversityIndex: 0.91, bachelorsPct: 52.1, medianHome: 580000, medianRent: 2200, population: 3100000, topEmployers: ["Federal Government", "Amazon HQ2", "Booz Allen Hamilton"], topSectors: ["Government", "Technology", "Defense Contractors", "Consulting"], rentToPrice: 4.6 },

  // Washington
  { metro: "Seattle-Tacoma-Bellevue", state: "WA", stateFullName: "Washington", unemployment: 3.5, jobDiversityIndex: 0.90, bachelorsPct: 44.5, medianHome: 720000, medianRent: 2200, population: 4018000, topEmployers: ["Amazon", "Microsoft", "Boeing"], topSectors: ["Technology", "Aerospace", "Healthcare", "Retail/E-commerce"], rentToPrice: 3.7 },
  { metro: "Spokane-Spokane Valley", state: "WA", stateFullName: "Washington", unemployment: 4.2, jobDiversityIndex: 0.76, bachelorsPct: 30.1, medianHome: 365000, medianRent: 1350, population: 573000, topEmployers: ["Providence Health", "Fairchild AFB", "STCU"], topSectors: ["Healthcare", "Military", "Education", "Retail"], rentToPrice: 4.4 },

  // Wisconsin
  { metro: "Milwaukee-Waukesha", state: "WI", stateFullName: "Wisconsin", unemployment: 3.5, jobDiversityIndex: 0.85, bachelorsPct: 33.1, medianHome: 275000, medianRent: 1200, population: 1574000, topEmployers: ["Aurora Health", "Northwestern Mutual", "Harley-Davidson"], topSectors: ["Healthcare", "Finance/Insurance", "Manufacturing", "Brewing"], rentToPrice: 5.2 },
  { metro: "Madison", state: "WI", stateFullName: "Wisconsin", unemployment: 2.3, jobDiversityIndex: 0.84, bachelorsPct: 46.5, medianHome: 380000, medianRent: 1450, population: 680000, topEmployers: ["UW-Madison", "Epic Systems", "Exact Sciences"], topSectors: ["Education", "Technology/Health IT", "Government", "Biotech"], rentToPrice: 4.6 },

  // Additional markets for broader coverage
  { metro: "Albuquerque", state: "NM", stateFullName: "New Mexico", unemployment: 4.5, jobDiversityIndex: 0.77, bachelorsPct: 31.2, medianHome: 295000, medianRent: 1200, population: 917000, topEmployers: ["Sandia National Labs", "Kirtland AFB", "Presbyterian"], topSectors: ["Defense/Labs", "Healthcare", "Government", "Technology"], rentToPrice: 4.9 },
  { metro: "Boise City", state: "ID", stateFullName: "Idaho", unemployment: 2.8, jobDiversityIndex: 0.80, bachelorsPct: 35.2, medianHome: 430000, medianRent: 1500, population: 780000, topEmployers: ["Micron Technology", "St. Luke's", "HP Inc."], topSectors: ["Technology", "Healthcare", "Manufacturing", "Agriculture"], rentToPrice: 4.2 },
  { metro: "Sioux Falls", state: "SD", stateFullName: "South Dakota", unemployment: 2.0, jobDiversityIndex: 0.78, bachelorsPct: 33.4, medianHome: 285000, medianRent: 1100, population: 280000, topEmployers: ["Sanford Health", "Citibank", "Wells Fargo"], topSectors: ["Healthcare", "Finance", "Food Processing", "Retail"], rentToPrice: 4.6 },
  { metro: "Fargo", state: "ND", stateFullName: "North Dakota", unemployment: 1.9, jobDiversityIndex: 0.79, bachelorsPct: 37.8, medianHome: 270000, medianRent: 1050, population: 260000, topEmployers: ["Sanford Health", "Microsoft Campus", "Bobcat"], topSectors: ["Healthcare", "Technology", "Manufacturing", "Agriculture"], rentToPrice: 4.7 },
  { metro: "Burlington-South Burlington", state: "VT", stateFullName: "Vermont", unemployment: 2.5, jobDiversityIndex: 0.76, bachelorsPct: 42.1, medianHome: 395000, medianRent: 1550, population: 225000, topEmployers: ["UVM Medical Center", "GlobalFoundries", "UVM"], topSectors: ["Healthcare", "Semiconductors", "Education", "Tourism"], rentToPrice: 4.7 },
  { metro: "Portland-South Portland", state: "ME", stateFullName: "Maine", unemployment: 3.0, jobDiversityIndex: 0.77, bachelorsPct: 38.5, medianHome: 420000, medianRent: 1600, population: 536000, topEmployers: ["MaineHealth", "WEX", "IDEXX"], topSectors: ["Healthcare", "Technology", "Tourism", "Marine"], rentToPrice: 4.6 },
  { metro: "Providence-Warwick", state: "RI", stateFullName: "Rhode Island", unemployment: 3.8, jobDiversityIndex: 0.80, bachelorsPct: 34.6, medianHome: 385000, medianRent: 1500, population: 1624000, topEmployers: ["Lifespan", "CVS Health HQ", "Brown University"], topSectors: ["Healthcare", "Retail/Corporate", "Education", "Defense"], rentToPrice: 4.7 },
  { metro: "Manchester-Nashua", state: "NH", stateFullName: "New Hampshire", unemployment: 2.5, jobDiversityIndex: 0.80, bachelorsPct: 37.8, medianHome: 420000, medianRent: 1600, population: 415000, topEmployers: ["Dartmouth-Hitchcock", "BAE Systems", "Fidelity"], topSectors: ["Healthcare", "Defense", "Finance", "Technology"], rentToPrice: 4.6 },
  { metro: "Wilmington", state: "DE", stateFullName: "Delaware", unemployment: 4.0, jobDiversityIndex: 0.82, bachelorsPct: 33.9, medianHome: 310000, medianRent: 1350, population: 580000, topEmployers: ["ChristianaCare", "JPMorgan Chase", "AstraZeneca"], topSectors: ["Finance/Banking", "Healthcare", "Pharma", "Chemical"], rentToPrice: 5.2 },
  { metro: "Charleston", state: "WV", stateFullName: "West Virginia", unemployment: 4.8, jobDiversityIndex: 0.68, bachelorsPct: 25.1, medianHome: 135000, medianRent: 800, population: 304000, topEmployers: ["CAMC Health", "WV State Government", "Dow Chemical"], topSectors: ["Healthcare", "Government", "Chemical", "Energy"], rentToPrice: 7.1 },
  { metro: "Billings", state: "MT", stateFullName: "Montana", unemployment: 2.6, jobDiversityIndex: 0.74, bachelorsPct: 31.5, medianHome: 345000, medianRent: 1200, population: 181000, topEmployers: ["Billings Clinic", "St. Vincent Healthcare", "ExxonMobil Refinery"], topSectors: ["Healthcare", "Energy", "Agriculture", "Tourism"], rentToPrice: 4.2 },
  { metro: "Cheyenne", state: "WY", stateFullName: "Wyoming", unemployment: 3.2, jobDiversityIndex: 0.69, bachelorsPct: 28.5, medianHome: 310000, medianRent: 1100, population: 100000, topEmployers: ["F.E. Warren AFB", "WY State Government", "Cheyenne Regional MC"], topSectors: ["Military", "Government", "Healthcare", "Energy"], rentToPrice: 4.3 },
  { metro: "Anchorage", state: "AK", stateFullName: "Alaska", unemployment: 4.5, jobDiversityIndex: 0.75, bachelorsPct: 30.8, medianHome: 365000, medianRent: 1400, population: 399000, topEmployers: ["Providence Alaska", "Joint Base Elmendorf-Richardson", "ConocoPhillips"], topSectors: ["Oil & Gas", "Military", "Healthcare", "Fishing"], rentToPrice: 4.6 },
  { metro: "Honolulu", state: "HI", stateFullName: "Hawaii", unemployment: 3.5, jobDiversityIndex: 0.76, bachelorsPct: 33.5, medianHome: 820000, medianRent: 2300, population: 1016000, topEmployers: ["Joint Base Pearl Harbor-Hickam", "Queen's Medical", "Hawaiian Airlines"], topSectors: ["Military", "Tourism", "Healthcare", "Government"], rentToPrice: 3.4 },

  // Additional mid-market cities
  { metro: "Roanoke", state: "VA", stateFullName: "Virginia", unemployment: 3.3, jobDiversityIndex: 0.75, bachelorsPct: 30.5, medianHome: 210000, medianRent: 1050, population: 314000, topEmployers: ["Carilion Clinic", "Virginia Tech Carilion", "Norfolk Southern"], topSectors: ["Healthcare", "Transportation", "Education", "Manufacturing"], rentToPrice: 6.0 },
  { metro: "Greensboro-High Point", state: "NC", stateFullName: "North Carolina", unemployment: 3.8, jobDiversityIndex: 0.78, bachelorsPct: 29.8, medianHome: 235000, medianRent: 1100, population: 771000, topEmployers: ["Cone Health", "Ralph Lauren", "Honda Aircraft"], topSectors: ["Healthcare", "Manufacturing", "Logistics", "Aviation"], rentToPrice: 5.6 },
  { metro: "Dayton-Kettering", state: "OH", stateFullName: "Ohio", unemployment: 4.0, jobDiversityIndex: 0.79, bachelorsPct: 29.5, medianHome: 185000, medianRent: 1000, population: 814000, topEmployers: ["Wright-Patterson AFB", "Premier Health", "CareSource"], topSectors: ["Military/Defense", "Healthcare", "Manufacturing", "Research"], rentToPrice: 6.5 },
  { metro: "Akron", state: "OH", stateFullName: "Ohio", unemployment: 4.2, jobDiversityIndex: 0.77, bachelorsPct: 28.9, medianHome: 175000, medianRent: 950, population: 703000, topEmployers: ["Summa Health", "Goodyear", "FirstEnergy"], topSectors: ["Healthcare", "Polymers/Rubber", "Energy", "Manufacturing"], rentToPrice: 6.5 },
  { metro: "Toledo", state: "OH", stateFullName: "Ohio", unemployment: 4.8, jobDiversityIndex: 0.74, bachelorsPct: 25.8, medianHome: 155000, medianRent: 850, population: 643000, topEmployers: ["ProMedica", "Mercy Health", "Dana Incorporated"], topSectors: ["Healthcare", "Manufacturing", "Automotive", "Glass/Materials"], rentToPrice: 6.6 },
  { metro: "Spokane-Spokane Valley", state: "WA", stateFullName: "Washington", unemployment: 4.2, jobDiversityIndex: 0.76, bachelorsPct: 30.1, medianHome: 365000, medianRent: 1350, population: 573000, topEmployers: ["Providence Health", "Fairchild AFB", "STCU"], topSectors: ["Healthcare", "Military", "Education", "Retail"], rentToPrice: 4.4 },
  { metro: "Little Rock-North Little Rock", state: "AR", stateFullName: "Arkansas", unemployment: 3.3, jobDiversityIndex: 0.74, bachelorsPct: 29.8, medianHome: 195000, medianRent: 1020, population: 742000, topEmployers: ["Baptist Health", "Dillard's", "Windstream"], topSectors: ["Healthcare", "Retail", "Government", "Logistics"], rentToPrice: 6.3 },
  { metro: "Jackson", state: "MS", stateFullName: "Mississippi", unemployment: 4.5, jobDiversityIndex: 0.72, bachelorsPct: 28.2, medianHome: 165000, medianRent: 900, population: 580000, topEmployers: ["UMMC", "Nissan Canton", "Entergy"], topSectors: ["Healthcare", "Manufacturing", "Government", "Energy"], rentToPrice: 6.5 },
  { metro: "Shreveport-Bossier City", state: "LA", stateFullName: "Louisiana", unemployment: 5.2, jobDiversityIndex: 0.70, bachelorsPct: 24.5, medianHome: 155000, medianRent: 850, population: 397000, topEmployers: ["Barksdale AFB", "Willis-Knighton", "AT&T"], topSectors: ["Military", "Healthcare", "Energy", "Gaming"], rentToPrice: 6.6 },
  { metro: "Columbia", state: "MO", stateFullName: "Missouri", unemployment: 2.5, jobDiversityIndex: 0.78, bachelorsPct: 47.2, medianHome: 245000, medianRent: 1050, population: 210000, topEmployers: ["University of Missouri", "MU Health Care", "Veterans United"], topSectors: ["Education", "Healthcare", "Insurance/Finance", "Technology"], rentToPrice: 5.1 },
  { metro: "Springfield", state: "MO", stateFullName: "Missouri", unemployment: 2.8, jobDiversityIndex: 0.76, bachelorsPct: 30.5, medianHome: 205000, medianRent: 950, population: 464000, topEmployers: ["CoxHealth", "Mercy Hospital", "Bass Pro Shops"], topSectors: ["Healthcare", "Retail", "Education", "Manufacturing"], rentToPrice: 5.6 },
];

// De-duplicate by metro name (keep first occurrence)
const seen = new Set();
const uniqueMarkets = markets.filter(m => {
  if (seen.has(m.metro)) return false;
  seen.add(m.metro);
  return true;
});

module.exports = { markets: uniqueMarkets, US_MEDIAN_HOME_PRICE };
