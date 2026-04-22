// Marshallian and Hicksian demand functions

import type { UtilityType } from '../types';
import { utility } from './utilityFunctions';

/**
 * Marshallian (uncompensated) demand for good 1 - Cobb-Douglas
 * From utility maximization: max U(x1, x2) s.t. p1·x1 + p2·x2 = m
 * Solution: x1 = α·m / p1
 */
export function marshallianDemandCobbDouglas(
  p1: number,
  _p2: number,
  income: number,
  alpha: number
): number {
  return (alpha * income) / p1;
}

/**
 * Marshallian demand for good 2 - Cobb-Douglas
 * Solution: x2 = (1-α)·m / p2
 */
export function marshallianDemandX2CobbDouglas(
  _p1: number,
  p2: number,
  income: number,
  alpha: number
): number {
  return ((1 - alpha) * income) / p2;
}

/**
 * Marshallian demand for good 1 - CES
 * x1 = m / (p1 + p2·((1-α)/α)^(1/(1-ρ))·(p1/p2)^(ρ/(1-ρ)))
 */
export function marshallianDemandCES(
  p1: number,
  p2: number,
  income: number,
  alpha: number,
  rho: number
): number {
  if (Math.abs(rho) < 0.001) {
    return marshallianDemandCobbDouglas(p1, p2, income, alpha);
  }
  
  const sigma = 1 / (1 - rho);  // Elasticity of substitution
  const priceRatio = p1 / p2;
  const prefRatio = (1 - alpha) / alpha;
  
  const denominator = p1 + p2 * Math.pow(prefRatio, sigma) * Math.pow(priceRatio, rho * sigma);
  return income / denominator;
}

/**
 * Marshallian demand for good 2 - CES
 */
export function marshallianDemandX2CES(
  p1: number,
  p2: number,
  income: number,
  alpha: number,
  rho: number
): number {
  if (Math.abs(rho) < 0.001) {
    return marshallianDemandX2CobbDouglas(p1, p2, income, alpha);
  }
  
  const sigma = 1 / (1 - rho);
  const priceRatio = p2 / p1;
  const prefRatio = alpha / (1 - alpha);
  
  const denominator = p2 + p1 * Math.pow(prefRatio, sigma) * Math.pow(priceRatio, rho * sigma);
  return income / denominator;
}

/**
 * General Marshallian demand function
 */
export function marshallianDemand(
  p1: number,
  p2: number,
  income: number,
  alpha: number,
  type: UtilityType,
  rho: number = -0.5
): { x1: number; x2: number } {
  let x1: number, x2: number;
  
  if (type === 'cobb-douglas') {
    x1 = marshallianDemandCobbDouglas(p1, p2, income, alpha);
    x2 = marshallianDemandX2CobbDouglas(p1, p2, income, alpha);
  } else {
    x1 = marshallianDemandCES(p1, p2, income, alpha, rho);
    x2 = marshallianDemandX2CES(p1, p2, income, alpha, rho);
  }
  
  return { x1, x2 };
}

/**
 * Indirect utility function V(p, m) = max U(x1, x2) s.t. budget constraint
 * For Cobb-Douglas: V = α^α · (1-α)^(1-α) · m / (p1^α · p2^(1-α))
 */
export function indirectUtilityCobbDouglas(
  p1: number,
  p2: number,
  income: number,
  alpha: number
): number {
  const { x1, x2 } = marshallianDemand(p1, p2, income, alpha, 'cobb-douglas');
  return utility(x1, x2, alpha, 'cobb-douglas');
}

/**
 * Indirect utility function for CES
 */
export function indirectUtilityCES(
  p1: number,
  p2: number,
  income: number,
  alpha: number,
  rho: number
): number {
  const { x1, x2 } = marshallianDemand(p1, p2, income, alpha, 'ces', rho);
  return utility(x1, x2, alpha, 'ces', rho);
}

/**
 * General indirect utility function
 */
export function indirectUtility(
  p1: number,
  p2: number,
  income: number,
  alpha: number,
  type: UtilityType,
  rho: number = -0.5
): number {
  if (type === 'cobb-douglas') {
    return indirectUtilityCobbDouglas(p1, p2, income, alpha);
  } else {
    return indirectUtilityCES(p1, p2, income, alpha, rho);
  }
}

/**
 * Expenditure function e(p, U) - minimum expenditure to achieve utility U
 * For Cobb-Douglas: e = U · p1^α · p2^(1-α) / (α^α · (1-α)^(1-α))
 */
export function expenditureFunctionCobbDouglas(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number
): number {
  const constant = Math.pow(alpha, alpha) * Math.pow(1 - alpha, 1 - alpha);
  return (targetUtility * Math.pow(p1, alpha) * Math.pow(p2, 1 - alpha)) / constant;
}

/**
 * Expenditure function for CES
 */
export function expenditureFunctionCES(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number,
  rho: number
): number {
  if (Math.abs(rho) < 0.001) {
    return expenditureFunctionCobbDouglas(p1, p2, targetUtility, alpha);
  }
  
  const sigma = 1 / (1 - rho);
  const term1 = Math.pow(p1 / alpha, 1 - sigma);
  const term2 = Math.pow(p2 / (1 - alpha), 1 - sigma);
  const priceIndex = Math.pow(term1 + term2, 1 / (1 - sigma));
  
  return targetUtility * priceIndex;
}

/**
 * General expenditure function
 */
export function expenditureFunction(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number,
  type: UtilityType,
  rho: number = -0.5
): number {
  if (type === 'cobb-douglas') {
    return expenditureFunctionCobbDouglas(p1, p2, targetUtility, alpha);
  } else {
    return expenditureFunctionCES(p1, p2, targetUtility, alpha, rho);
  }
}

/**
 * Hicksian (compensated) demand for good 1
 * From expenditure minimization: min p1·x1 + p2·x2 s.t. U(x1, x2) = U
 * Uses Shephard's lemma: h1(p, U) = ∂e(p, U)/∂p1
 */
export function hicksianDemandCobbDouglas(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number
): number {
  const expenditure = expenditureFunctionCobbDouglas(p1, p2, targetUtility, alpha);
  return (alpha * expenditure) / p1;
}

/**
 * Hicksian demand for good 2 - Cobb-Douglas
 */
export function hicksianDemandX2CobbDouglas(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number
): number {
  const expenditure = expenditureFunctionCobbDouglas(p1, p2, targetUtility, alpha);
  return ((1 - alpha) * expenditure) / p2;
}

/**
 * Hicksian demand for good 1 - CES
 */
export function hicksianDemandCES(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number,
  rho: number
): number {
  if (Math.abs(rho) < 0.001) {
    return hicksianDemandCobbDouglas(p1, p2, targetUtility, alpha);
  }
  
  const expenditure = expenditureFunctionCES(p1, p2, targetUtility, alpha, rho);
  const sigma = 1 / (1 - rho);
  const priceRatio = p1 / p2;
  const prefRatio = (1 - alpha) / alpha;
  
  return expenditure / (p1 + p2 * Math.pow(prefRatio, sigma) * Math.pow(priceRatio, rho * sigma));
}

/**
 * Hicksian demand for good 2 - CES
 */
export function hicksianDemandX2CES(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number,
  rho: number
): number {
  if (Math.abs(rho) < 0.001) {
    return hicksianDemandX2CobbDouglas(p1, p2, targetUtility, alpha);
  }
  
  const expenditure = expenditureFunctionCES(p1, p2, targetUtility, alpha, rho);
  const sigma = 1 / (1 - rho);
  const priceRatio = p2 / p1;
  const prefRatio = alpha / (1 - alpha);
  
  return expenditure / (p2 + p1 * Math.pow(prefRatio, sigma) * Math.pow(priceRatio, rho * sigma));
}

/**
 * General Hicksian demand function
 */
export function hicksianDemand(
  p1: number,
  p2: number,
  targetUtility: number,
  alpha: number,
  type: UtilityType,
  rho: number = -0.5
): { x1: number; x2: number } {
  let x1: number, x2: number;
  
  if (type === 'cobb-douglas') {
    x1 = hicksianDemandCobbDouglas(p1, p2, targetUtility, alpha);
    x2 = hicksianDemandX2CobbDouglas(p1, p2, targetUtility, alpha);
  } else {
    x1 = hicksianDemandCES(p1, p2, targetUtility, alpha, rho);
    x2 = hicksianDemandX2CES(p1, p2, targetUtility, alpha, rho);
  }
  
  return { x1, x2 };
}

/**
 * Supply function with constant elasticity
 * S(p) = A · p^ε where ε is supply elasticity
 * We calibrate A so that at base price p1=1, supply equals demand
 */
export function supplyFunction(
  price: number,
  basePrice: number,
  baseQuantity: number,
  elasticity: number
): number {
  if (elasticity === 0) return baseQuantity;
  const A = baseQuantity / Math.pow(basePrice, elasticity);
  return A * Math.pow(price, elasticity);
}

