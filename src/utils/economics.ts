// Core economic calculations for DWL visualization

import type { EconomicParams, OptimalBundle, BudgetLine, WelfareResults, DemandPoint } from '../types';
import {
  marshallianDemand,
  hicksianDemand,
  indirectUtility,
  expenditureFunction,
  supplyFunction,
} from './demandFunctions';
import { utility } from './utilityFunctions';
import { getPricesWithTax } from './taxIncidence';

/**
 * Calculate optimal consumption bundles (pre-tax, post-tax, and Hicksian)
 */
export function calculateOptimalBundles(params: EconomicParams): OptimalBundle {
  const { t1, p1, p2, alpha, income, utilityType, rho, supplyElasticity, demandElasticity } = params;
  
  // Pre-tax optimal bundle (Point A)
  const preTax = marshallianDemand(p1, p2, income, alpha, utilityType, rho);
  
  // Calculate tax incidence to get consumer price
  const prices = getPricesWithTax(p1, t1, supplyElasticity, demandElasticity);
  const q1 = prices.consumerPrice;  // Price paid by consumers
  
  // Post-tax optimal bundle (Point Ã)
  const postTax = marshallianDemand(q1, p2, income, alpha, utilityType, rho);
  
  // Post-tax utility level
  const postTaxUtility = indirectUtility(q1, p2, income, alpha, utilityType, rho);
  
  // Hicksian bundle (Point H) - achieves post-tax utility at pre-tax prices   → EV side
  const hicksian = hicksianDemand(p1, p2, postTaxUtility, alpha, utilityType, rho);

  // Pre-tax utility
  const preTaxUtility = indirectUtility(p1, p2, income, alpha, utilityType, rho);

  // Hicksian bundle for CV (Point H') - achieves pre-tax utility at post-tax prices → CV side
  const hicksianCV = hicksianDemand(q1, p2, preTaxUtility, alpha, utilityType, rho);

  return { preTax, postTax, hicksian, hicksianCV };
}

/**
 * Calculate budget lines
 */
export function calculateBudgetLines(params: EconomicParams, _bundles: OptimalBundle): {
  preTax: BudgetLine;
  postTax: BudgetLine;
  ev: BudgetLine;
  cv: BudgetLine;
} {
  const { t1, p1, p2, income, alpha, utilityType, rho, supplyElasticity, demandElasticity } = params;

  const prices = getPricesWithTax(p1, t1, supplyElasticity, demandElasticity);
  const q1 = prices.consumerPrice;

  const preTax: BudgetLine = { slope: -p1 / p2, intercept: income / p2 };
  const postTax: BudgetLine = { slope: -q1 / p2, intercept: income / p2 };

  const postTaxUtility = indirectUtility(q1, p2, income, alpha, utilityType, rho);
  const preTaxUtility = indirectUtility(p1, p2, income, alpha, utilityType, rho);

  // EV budget: old slope (p1), tangent to POST-tax IC. Expenditure = e(p1, u_post).
  const evExpenditure = expenditureFunction(p1, p2, postTaxUtility, alpha, utilityType, rho);
  const ev: BudgetLine = { slope: -p1 / p2, intercept: evExpenditure / p2 };

  // CV budget: new slope (q1), tangent to PRE-tax IC. Expenditure = e(q1, u_pre).
  const cvExpenditure = expenditureFunction(q1, p2, preTaxUtility, alpha, utilityType, rho);
  const cv: BudgetLine = { slope: -q1 / p2, intercept: cvExpenditure / p2 };

  return { preTax, postTax, ev, cv };
}

/**
 * Calculate welfare measures: EV, Revenue, DWL
 */
export function calculateWelfare(params: EconomicParams): WelfareResults {
  const { t1, p1, p2, alpha, income, utilityType, rho, supplyElasticity, demandElasticity } = params;
  
  // Calculate tax incidence to get consumer price
  const prices = getPricesWithTax(p1, t1, supplyElasticity, demandElasticity);
  const q1 = prices.consumerPrice;
  
  // Get optimal bundles
  const bundles = calculateOptimalBundles(params);
  
  // Utility levels
  const preTaxUtility = utility(bundles.preTax.x1, bundles.preTax.x2, alpha, utilityType, rho);
  const postTaxUtility = utility(bundles.postTax.x1, bundles.postTax.x2, alpha, utilityType, rho);
  
  // Equivalent Variation: EV = m − e(p1, u_post). Income we'd HAND BACK at OLD prices
  // to match post-tax utility. Equivalently: at old prices, the shortfall to reach u_post.
  const expenditureAtPreTaxPrices = expenditureFunction(
    p1, p2, postTaxUtility, alpha, utilityType, rho
  );
  const EV = income - expenditureAtPreTaxPrices;

  // Compensating Variation: CV = e(q1, u_pre) − m. Income we'd have to ADD at NEW prices
  // to restore pre-tax utility. For a price increase, CV > 0.
  const expenditureAtPostTaxPrices = expenditureFunction(
    q1, p2, preTaxUtility, alpha, utilityType, rho
  );
  const CV = expenditureAtPostTaxPrices - income;

  // Marshallian consumer-surplus loss: ∫ from p1 to q1 of Marshallian demand dp.
  // For a price increase the integral is positive and equals the CS *loss*.
  let CS = 0;
  const csSteps = 200;
  for (let i = 0; i < csSteps; i++) {
    const pa = p1 + (q1 - p1) * (i / csSteps);
    const pb = p1 + (q1 - p1) * ((i + 1) / csSteps);
    const xa = marshallianDemand(pa, p2, income, alpha, utilityType, rho).x1;
    const xb = marshallianDemand(pb, p2, income, alpha, utilityType, rho).x1;
    CS += ((xa + xb) / 2) * (pb - pa);
  }

  // Tax Revenue: R = t1 · x1(q1, m)
  const R = t1 * bundles.postTax.x1;

  const DWL_EV = EV - R;
  const DWL_CV = CV - R;
  const DWL = DWL_EV; // legacy alias
  
  // Substitution and Income Effects
  const substitutionEffect = bundles.hicksian.x1 - bundles.postTax.x1;
  const incomeEffect = bundles.preTax.x1 - bundles.hicksian.x1;
  
  // Elasticities (numerical approximation)
  const deltaP = 0.01;
  
  // Uncompensated elasticity
  const x1_base = marshallianDemand(q1, p2, income, alpha, utilityType, rho).x1;
  const x1_plus = marshallianDemand(q1 + deltaP, p2, income, alpha, utilityType, rho).x1;
  const uncompensatedElasticity = ((x1_plus - x1_base) / x1_base) / (deltaP / q1);
  
  // Compensated elasticity
  const x1c_base = hicksianDemand(q1, p2, postTaxUtility, alpha, utilityType, rho).x1;
  const x1c_plus = hicksianDemand(q1 + deltaP, p2, postTaxUtility, alpha, utilityType, rho).x1;
  const compensatedElasticity = ((x1c_plus - x1c_base) / x1c_base) / (deltaP / q1);
  
  return {
    EV,
    CV,
    CS,
    R,
    DWL,
    DWL_EV,
    DWL_CV,
    substitutionEffect,
    incomeEffect,
    preTaxUtility,
    postTaxUtility,
    compensatedElasticity,
    uncompensatedElasticity,
  };
}

/**
 * Generate Marshallian demand curve
 */
export function generateMarshallianDemandCurve(
  params: EconomicParams,
  minPrice: number,
  maxPrice: number,
  numPoints: number = 50
): DemandPoint[] {
  const { p2, alpha, income, utilityType, rho } = params;
  const points: DemandPoint[] = [];
  
  for (let i = 0; i < numPoints; i++) {
    const price = minPrice + (maxPrice - minPrice) * (i / (numPoints - 1));
    const { x1 } = marshallianDemand(price, p2, income, alpha, utilityType, rho);
    points.push({ price, quantity: x1 });
  }
  
  return points;
}

/**
 * Generate Hicksian (compensated) demand curve at post-tax utility level
 */
export function generateHicksianDemandCurve(
  params: EconomicParams,
  targetUtility: number,
  minPrice: number,
  maxPrice: number,
  numPoints: number = 50
): DemandPoint[] {
  const { p2, alpha, utilityType, rho } = params;
  const points: DemandPoint[] = [];
  
  for (let i = 0; i < numPoints; i++) {
    const price = minPrice + (maxPrice - minPrice) * (i / (numPoints - 1));
    const { x1 } = hicksianDemand(price, p2, targetUtility, alpha, utilityType, rho);
    points.push({ price, quantity: x1 });
  }
  
  return points;
}

/**
 * Generate supply curve
 */
export function generateSupplyCurve(
  params: EconomicParams,
  baseQuantity: number,
  minPrice: number,
  maxPrice: number,
  numPoints: number = 50
): DemandPoint[] {
  const { p1, supplyElasticity } = params;
  const points: DemandPoint[] = [];
  
  for (let i = 0; i < numPoints; i++) {
    const price = minPrice + (maxPrice - minPrice) * (i / (numPoints - 1));
    const quantity = supplyFunction(price, p1, baseQuantity, supplyElasticity);
    points.push({ price, quantity });
  }
  
  return points;
}

/**
 * Calculate the area under a curve using trapezoidal rule
 */
export function areaUnderCurve(points: DemandPoint[], minPrice: number, maxPrice: number): number {
  const filteredPoints = points.filter(p => p.price >= minPrice && p.price <= maxPrice);
  if (filteredPoints.length < 2) return 0;
  
  let area = 0;
  for (let i = 0; i < filteredPoints.length - 1; i++) {
    const width = filteredPoints[i + 1].price - filteredPoints[i].price;
    const avgHeight = (filteredPoints[i].quantity + filteredPoints[i + 1].quantity) / 2;
    area += width * avgHeight;
  }
  
  return area;
}

