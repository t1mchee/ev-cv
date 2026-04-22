// Utility functions: Cobb-Douglas and CES

import type { UtilityType } from '../types';

/**
 * Cobb-Douglas utility function: U = x1^α · x2^(1-α)
 */
export function cobbDouglasUtility(x1: number, x2: number, alpha: number): number {
  if (x1 <= 0 || x2 <= 0) return 0;
  return Math.pow(x1, alpha) * Math.pow(x2, 1 - alpha);
}

/**
 * CES utility function: U = (α·x1^ρ + (1-α)·x2^ρ)^(1/ρ)
 * When ρ → 0, converges to Cobb-Douglas
 * When ρ → 1, converges to linear (perfect substitutes)
 * When ρ → -∞, converges to Leontief (perfect complements)
 */
export function cesUtility(x1: number, x2: number, alpha: number, rho: number): number {
  if (x1 <= 0 || x2 <= 0) return 0;
  if (Math.abs(rho) < 0.001) {
    // Close to Cobb-Douglas case
    return cobbDouglasUtility(x1, x2, alpha);
  }
  return Math.pow(alpha * Math.pow(x1, rho) + (1 - alpha) * Math.pow(x2, rho), 1 / rho);
}

/**
 * General utility function dispatcher
 */
export function utility(
  x1: number,
  x2: number,
  alpha: number,
  type: UtilityType,
  rho: number = -0.5
): number {
  if (type === 'cobb-douglas') {
    return cobbDouglasUtility(x1, x2, alpha);
  } else {
    return cesUtility(x1, x2, alpha, rho);
  }
}

/**
 * Compute x2 given x1 and target utility level for an indifference curve
 * For Cobb-Douglas: x2 = (U / x1^α)^(1/(1-α))
 */
export function indifferenceCurveCobbDouglas(
  x1: number,
  targetUtility: number,
  alpha: number
): number {
  if (x1 <= 0 || targetUtility <= 0) return 0;
  return Math.pow(targetUtility / Math.pow(x1, alpha), 1 / (1 - alpha));
}

/**
 * Compute x2 given x1 and target utility level for CES indifference curve
 * For CES: x2 = ((U^ρ - α·x1^ρ) / (1-α))^(1/ρ)
 */
export function indifferenceCurveCES(
  x1: number,
  targetUtility: number,
  alpha: number,
  rho: number
): number {
  if (x1 <= 0 || targetUtility <= 0) return 0;
  if (Math.abs(rho) < 0.001) {
    return indifferenceCurveCobbDouglas(x1, targetUtility, alpha);
  }
  const numerator = Math.pow(targetUtility, rho) - alpha * Math.pow(x1, rho);
  if (numerator <= 0) return 0;
  return Math.pow(numerator / (1 - alpha), 1 / rho);
}

/**
 * General indifference curve function
 */
export function indifferenceCurve(
  x1: number,
  targetUtility: number,
  alpha: number,
  type: UtilityType,
  rho: number = -0.5
): number {
  if (type === 'cobb-douglas') {
    return indifferenceCurveCobbDouglas(x1, targetUtility, alpha);
  } else {
    return indifferenceCurveCES(x1, targetUtility, alpha, rho);
  }
}

/**
 * Generate points for an indifference curve
 */
export function generateIndifferenceCurve(
  targetUtility: number,
  alpha: number,
  type: UtilityType,
  rho: number,
  maxX1: number,
  numPoints: number = 100
): Array<{ x1: number; x2: number }> {
  const points: Array<{ x1: number; x2: number }> = [];
  const minX1 = maxX1 * 0.01;
  
  for (let i = 0; i < numPoints; i++) {
    const x1 = minX1 + (maxX1 - minX1) * (i / (numPoints - 1));
    const x2 = indifferenceCurve(x1, targetUtility, alpha, type, rho);
    if (x2 > 0 && x2 < maxX1 * 3) {  // Reasonable bounds
      points.push({ x1, x2 });
    }
  }
  
  return points;
}

