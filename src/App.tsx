// Main App component integrating all visualizations

import { useState } from 'react';
import GoodsSpaceViz from './components/GoodsSpaceViz';
import PriceQuantityViz from './components/PriceQuantityViz';
import HarbergerViz from './components/HarbergerViz';
import ControlPanel from './components/ControlPanel';
import Legend from './components/Legend';
import WelfareSummary from './components/WelfareSummary';
import type { EconomicParams, DisplayOptions } from './types';
import { defaultDisplayOptions } from './types';
import {
  calculateOptimalBundles,
  calculateBudgetLines,
  calculateWelfare,
  generateMarshallianDemandCurve,
  generateHicksianDemandCurve,
  generateSupplyCurve,
} from './utils/economics';
import { getPricesWithTax } from './utils/taxIncidence';
import './App.css';

function App() {
  // Initialize parameters
  const [params, setParams] = useState<EconomicParams>({
    t1: 0.5,              // Tax on good 1
    p1: 1,                // Producer price of good 1
    p2: 1,                // Price of good 2 (normalized)
    alpha: 0.5,           // Preference parameter
    rho: -0.5,            // CES substitution parameter
    utilityType: 'cobb-douglas',
    income: 100,          // Consumer income
    supplyElasticity: 100,  // High elasticity = perfectly elastic supply = "fixed producer prices" = consumers bear tax
    demandElasticity: -1, // Demand elasticity (negative, represents consumer responsiveness)
    showHarberger: false, // Toggle Harberger visualization
  });

  const [display, setDisplay] = useState<DisplayOptions>(defaultDisplayOptions);

  // Update parameters
  const handleParamsChange = (newParams: Partial<EconomicParams>) => {
    setParams(prev => ({ ...prev, ...newParams }));
  };

  const handleDisplayChange = (path: keyof DisplayOptions, key: string, value: boolean) => {
    setDisplay(prev => ({
      ...prev,
      [path]: { ...prev[path], [key]: value },
    }));
  };

  // Calculate all economic quantities - DON'T memoize, let them recalculate on every render
  // This is simpler and ensures visualizations always have latest data
  const bundles = calculateOptimalBundles(params);
  const budgetLines = calculateBudgetLines(params, bundles);
  const welfare = calculateWelfare(params);

  // Calculate consumer price using tax incidence
  const { p1, t1, supplyElasticity, demandElasticity } = params;
  const prices = getPricesWithTax(p1, t1, supplyElasticity, demandElasticity);
  const q1 = prices.consumerPrice;
  
  // Generate demand and supply curves
  const maxPrice = Math.max(q1 * 1.5, 3);
  const minPrice = Math.max(p1 * 0.3, 0.1);

  const marshallianDemand = generateMarshallianDemandCurve(params, minPrice, maxPrice);
  const hicksianDemand = generateHicksianDemandCurve(params, welfare.postTaxUtility, minPrice, maxPrice);
  const hicksianDemandPre = generateHicksianDemandCurve(params, welfare.preTaxUtility, minPrice, maxPrice);
  const supplyCurve = generateSupplyCurve(params, bundles.preTax.x1, minPrice, maxPrice);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Deadweight Loss Visualization</h1>
        <p className="subtitle">
          Interactive visualization of taxation, demand elasticities, and welfare effects
        </p>
      </header>

      <div className="main-content">
        <div className="visualizations">
          <WelfareSummary welfare={welfare} taxRate={params.t1} />
          <div className="viz-row">
            <GoodsSpaceViz
              params={params}
              bundles={bundles}
              budgetLines={budgetLines}
              preTaxUtility={welfare.preTaxUtility}
              postTaxUtility={welfare.postTaxUtility}
              welfare={welfare}
              display={display.goods}
            />
            <PriceQuantityViz
              params={params}
              bundles={bundles}
              welfare={welfare}
              marshallianDemand={marshallianDemand}
              hicksianDemand={hicksianDemand}
              hicksianDemandPre={hicksianDemandPre}
              supplyCurve={supplyCurve}
              display={display.pq}
            />
          </div>
          <Legend showTaxItems={params.t1 > 0} />
          {params.showHarberger && (
            <div className="viz-harberger">
              <HarbergerViz
                params={params}
                currentDWL={welfare.DWL}
                currentTax={params.t1}
              />
            </div>
          )}
        </div>

        <aside className="control-sidebar">
          <ControlPanel
            params={params}
            welfare={welfare}
            onParamsChange={handleParamsChange}
            display={display}
            onDisplayChange={handleDisplayChange}
          />
        </aside>
      </div>

      <footer className="app-footer">
        <p>
          Based on microeconomic theory of deadweight loss, equivalent variation, and the
          Harberger formula. Visualizes both goods space (x₁, x₂) and price-quantity space.
        </p>
      </footer>
    </div>
  );
}

export default App;
