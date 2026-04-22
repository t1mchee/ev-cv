// TypeScript interfaces for the DWL visualization tool

export type UtilityType = 'cobb-douglas' | 'ces';

export interface EconomicParams {
  // Tax and prices
  t1: number;           // Tax on good 1
  p1: number;           // Producer price of good 1 (received by producers)
  p2: number;           // Price of good 2 (normalized to 1)
  
  // Consumer preferences
  alpha: number;        // Preference parameter (0-1)
  rho: number;          // CES substitution parameter
  utilityType: UtilityType;
  
  // Income and elasticities
  income: number;       // Consumer income
  supplyElasticity: number;    // Producer supply elasticity
  demandElasticity: number;    // Consumer demand elasticity (for incidence)
  
  // Display options
  showHarberger: boolean;      // Toggle Harberger visualization
}

export interface Point {
  x1: number;
  x2: number;
}

export interface OptimalBundle {
  preTax: Point;            // Point A — Marshallian at old prices
  postTax: Point;           // Point Ã — Marshallian at new prices
  hicksian: Point;          // Point H — Hicksian at OLD prices, POST-tax utility  (used for EV)
  hicksianCV: Point;        // Point H' — Hicksian at NEW prices, PRE-tax utility   (used for CV)
}

export interface BudgetLine {
  intercept: number;    // x2-intercept
  slope: number;        // -p1/p2
}

export interface WelfareResults {
  EV: number;           // Equivalent Variation — income added at OLD prices to reach new utility
  CV: number;           // Compensating Variation — income added at NEW prices to restore old utility
  CS: number;           // Marshallian consumer-surplus loss from the price increase
  R: number;            // Tax Revenue
  DWL_EV: number;       // EV − R
  DWL_CV: number;       // CV − R
  DWL: number;          // alias for DWL_EV (legacy callers)
  substitutionEffect: number;  // x1^H - x1_tilde
  incomeEffect: number;        // x1 - x1^H
  preTaxUtility: number;
  postTaxUtility: number;
  compensatedElasticity: number;
  uncompensatedElasticity: number;
}

export interface DemandPoint {
  price: number;
  quantity: number;
}

export interface DisplayOptions {
  goods: {
    preTaxBudget: boolean;     // black budget line + bundle A
    postTaxBudget: boolean;    // red budget line + bundle Ã
    evBudget: boolean;         // blue EV budget + bundle H + EV bracket
    cvBudget: boolean;         // dashed red CV budget + bundle H' + CV bracket
    indifferenceCurves: boolean;
    welfareBrackets: boolean;  // R + DWL brackets at x̃₁
    slutskyArrows: boolean;    // substitution + income arrows
    labels: boolean;           // axis titles + bracket letters + bundle letters
    axisNumbers: boolean;      // numeric ticks on axes
    gridlines: boolean;
  };
  pq: {
    marshallian: boolean;
    hicksianPre: boolean;      // H(p, U₀) dashed red
    hicksianPost: boolean;     // H(p, U₁) blue
    supply: boolean;
    priceLines: boolean;       // p₁ and p₁+t₁ dashed lines + quantity markers
    revenueArea: boolean;
    dwlArea: boolean;          // EV-triangle
    cvExcessArea: boolean;     // CV − EV sliver
    labels: boolean;
    axisNumbers: boolean;
    gridlines: boolean;
  };
}

export const defaultDisplayOptions: DisplayOptions = {
  goods: {
    preTaxBudget: true,
    postTaxBudget: true,
    evBudget: true,
    cvBudget: true,
    indifferenceCurves: true,
    welfareBrackets: true,
    slutskyArrows: true,
    labels: true,
    axisNumbers: true,
    gridlines: true,
  },
  pq: {
    marshallian: true,
    hicksianPre: true,
    hicksianPost: true,
    supply: true,
    priceLines: true,
    revenueArea: true,
    dwlArea: true,
    cvExcessArea: true,
    labels: true,
    axisNumbers: true,
    gridlines: true,
  },
};

