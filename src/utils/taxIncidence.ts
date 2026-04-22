// Tax incidence calculations based on relative elasticities

/**
 * Calculate tax incidence - how the tax burden is split between consumers and producers
 * 
 * @param tax - The per-unit tax
 * @param supplyElasticity - Producer supply elasticity (εˢ)
 * @param demandElasticity - Consumer demand elasticity (εᵈ, should be negative)
 * @returns Object with consumer price change, producer price change, and incidence shares
 */
export function calculateTaxIncidence(
  tax: number,
  supplyElasticity: number,
  demandElasticity: number
): {
  consumerPriceIncrease: number;  // How much consumer price rises
  producerPriceDecrease: number;  // How much producer receives falls
  consumerShare: number;          // Share of tax borne by consumers (0-1)
  producerShare: number;          // Share of tax borne by producers (0-1)
} {
  // Demand elasticity should be negative, take absolute value
  const absDemandElasticity = Math.abs(demandElasticity);
  
  // Special cases
  if (supplyElasticity === Infinity) {
    // Perfectly elastic supply → consumers bear all the tax
    return {
      consumerPriceIncrease: tax,
      producerPriceDecrease: 0,
      consumerShare: 1,
      producerShare: 0,
    };
  }
  
  if (supplyElasticity === 0) {
    // Perfectly inelastic supply → producers bear all the tax
    return {
      consumerPriceIncrease: 0,
      producerPriceDecrease: tax,
      consumerShare: 0,
      producerShare: 1,
    };
  }
  
  if (absDemandElasticity === Infinity) {
    // Perfectly elastic demand → producers bear all the tax
    return {
      consumerPriceIncrease: 0,
      producerPriceDecrease: tax,
      consumerShare: 0,
      producerShare: 1,
    };
  }
  
  if (absDemandElasticity === 0) {
    // Perfectly inelastic demand → consumers bear all the tax
    return {
      consumerPriceIncrease: tax,
      producerPriceDecrease: 0,
      consumerShare: 1,
      producerShare: 0,
    };
  }
  
  // General case: tax burden split by relative elasticities
  // Consumer share = εˢ / (εˢ + |εᵈ|)
  // Producer share = |εᵈ| / (εˢ + |εᵈ|)
  
  const elasticitySum = supplyElasticity + absDemandElasticity;
  const consumerShare = supplyElasticity / elasticitySum;
  const producerShare = absDemandElasticity / elasticitySum;
  
  return {
    consumerPriceIncrease: consumerShare * tax,
    producerPriceDecrease: producerShare * tax,
    consumerShare,
    producerShare,
  };
}

/**
 * Get the consumer price (q1) and producer net price (p1_net) given base price and tax
 * 
 * @param basePrice - The equilibrium price without tax (p1)
 * @param tax - The per-unit tax
 * @param supplyElasticity - Producer supply elasticity
 * @param demandElasticity - Consumer demand elasticity
 */
export function getPricesWithTax(
  basePrice: number,
  tax: number,
  supplyElasticity: number,
  demandElasticity: number
): {
  consumerPrice: number;      // q1 = price paid by consumers
  producerPrice: number;      // p1_net = price received by producers
  preTaxPrice: number;        // p1 = equilibrium price without tax
} {
  const incidence = calculateTaxIncidence(tax, supplyElasticity, demandElasticity);
  
  return {
    consumerPrice: basePrice + incidence.consumerPriceIncrease,
    producerPrice: basePrice - incidence.producerPriceDecrease,
    preTaxPrice: basePrice,
  };
}

