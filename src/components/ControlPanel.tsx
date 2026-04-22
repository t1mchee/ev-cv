// Control Panel with interactive sliders

import React from 'react';
import type { EconomicParams, UtilityType, WelfareResults, DisplayOptions } from '../types';
import { calculateTaxIncidence } from '../utils/taxIncidence';

interface ControlPanelProps {
  params: EconomicParams;
  welfare: WelfareResults;
  onParamsChange: (newParams: Partial<EconomicParams>) => void;
  display: DisplayOptions;
  onDisplayChange: (path: keyof DisplayOptions, key: string, value: boolean) => void;
}

type ToggleMeta = { key: string; label: string };

const goodsToggles: ToggleMeta[] = [
  { key: 'preTaxBudget', label: 'Pre-tax budget + bundle A' },
  { key: 'postTaxBudget', label: 'Post-tax budget + bundle Ã' },
  { key: 'evBudget', label: 'EV budget + bundle H + EV bracket' },
  { key: 'cvBudget', label: 'CV budget + bundle H′ + CV bracket' },
  { key: 'indifferenceCurves', label: 'Indifference curves U₀, U₁' },
  { key: 'welfareBrackets', label: 'R and DWL brackets at x̃₁' },
  { key: 'slutskyArrows', label: 'Substitution / income arrows' },
];

const goodsChromeToggles: ToggleMeta[] = [
  { key: 'labels', label: 'Labels (letters, brackets, axis titles)' },
  { key: 'axisNumbers', label: 'Axis numbers' },
  { key: 'gridlines', label: 'Gridlines' },
];

const pqToggles: ToggleMeta[] = [
  { key: 'marshallian', label: 'Marshallian demand x(p,m)' },
  { key: 'hicksianPre', label: 'Hicksian at U₀ (CV curve)' },
  { key: 'hicksianPost', label: 'Hicksian at U₁ (EV curve)' },
  { key: 'supply', label: 'Supply S(p₁)' },
  { key: 'priceLines', label: 'Price lines + quantity markers' },
  { key: 'revenueArea', label: 'Tax revenue R area' },
  { key: 'dwlArea', label: 'DWL (EV) area' },
  { key: 'cvExcessArea', label: 'CV excess area (CV − EV)' },
];

const pqChromeToggles: ToggleMeta[] = [
  { key: 'labels', label: 'Labels (letters, brackets, axis titles)' },
  { key: 'axisNumbers', label: 'Axis numbers' },
  { key: 'gridlines', label: 'Gridlines' },
];

const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  welfare,
  onParamsChange,
  display,
  onDisplayChange,
}) => {
  // Calculate tax incidence
  const incidence = calculateTaxIncidence(
    params.t1,
    params.supplyElasticity,
    params.demandElasticity
  );
  
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Control Panel</h2>

      {/* Display Toggles */}
      <details style={styles.section} open>
        <summary style={{ ...styles.sectionTitle, cursor: 'pointer', marginBottom: 8 }}>
          Chart elements
        </summary>

        <div style={{ fontSize: 12, fontWeight: 600, color: '#666', margin: '8px 0 4px' }}>
          Goods space (x₁, x₂)
        </div>
        {goodsToggles.map(t => (
          <label key={t.key} style={styles.toggleLabel}>
            <input
              type="checkbox"
              checked={(display.goods as Record<string, boolean>)[t.key]}
              onChange={e => onDisplayChange('goods', t.key, e.target.checked)}
            />
            <span style={{ marginLeft: 8 }}>{t.label}</span>
          </label>
        ))}
        <div style={{ fontSize: 11, fontWeight: 500, color: '#888', margin: '8px 0 2px' }}>
          Chart chrome
        </div>
        {goodsChromeToggles.map(t => (
          <label key={t.key} style={styles.toggleLabel}>
            <input
              type="checkbox"
              checked={(display.goods as Record<string, boolean>)[t.key]}
              onChange={e => onDisplayChange('goods', t.key, e.target.checked)}
            />
            <span style={{ marginLeft: 8 }}>{t.label}</span>
          </label>
        ))}

        <div style={{ fontSize: 12, fontWeight: 600, color: '#666', margin: '12px 0 4px' }}>
          Price-quantity space
        </div>
        {pqToggles.map(t => (
          <label key={t.key} style={styles.toggleLabel}>
            <input
              type="checkbox"
              checked={(display.pq as Record<string, boolean>)[t.key]}
              onChange={e => onDisplayChange('pq', t.key, e.target.checked)}
            />
            <span style={{ marginLeft: 8 }}>{t.label}</span>
          </label>
        ))}
        <div style={{ fontSize: 11, fontWeight: 500, color: '#888', margin: '8px 0 2px' }}>
          Chart chrome
        </div>
        {pqChromeToggles.map(t => (
          <label key={t.key} style={styles.toggleLabel}>
            <input
              type="checkbox"
              checked={(display.pq as Record<string, boolean>)[t.key]}
              onChange={e => onDisplayChange('pq', t.key, e.target.checked)}
            />
            <span style={{ marginLeft: 8 }}>{t.label}</span>
          </label>
        ))}
      </details>

      {/* Utility Function Selector */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Utility Function</h3>
        <div style={styles.radioGroup}>
          <label style={styles.radioLabel}>
            <input
              type="radio"
              value="cobb-douglas"
              checked={params.utilityType === 'cobb-douglas'}
              onChange={(e) => onParamsChange({ utilityType: e.target.value as UtilityType })}
            />
            Cobb-Douglas: U = x₁^α · x₂^(1-α)
          </label>
          <label style={styles.radioLabel}>
            <input
              type="radio"
              value="ces"
              checked={params.utilityType === 'ces'}
              onChange={(e) => onParamsChange({ utilityType: e.target.value as UtilityType })}
            />
            CES: U = (α·x₁^ρ + (1-α)·x₂^ρ)^(1/ρ)
          </label>
        </div>
      </div>
      
      {/* Tax Rate Slider */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Tax Parameters</h3>
        <div style={styles.sliderGroup}>
          <label style={styles.label}>
            Tax Rate (t₁): {params.t1.toFixed(2)}
          </label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.05"
            value={params.t1}
            onChange={(e) => onParamsChange({ t1: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <div style={styles.sliderRange}>0.00 → 2.00</div>
        </div>
      </div>
      
      {/* Income Slider */}
      <div style={styles.section}>
        <div style={styles.sliderGroup}>
          <label style={styles.label}>
            Consumer Income (m): {params.income.toFixed(0)}
          </label>
          <input
            type="range"
            min="50"
            max="500"
            step="10"
            value={params.income}
            onChange={(e) => onParamsChange({ income: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <div style={styles.sliderRange}>50 → 500</div>
        </div>
      </div>
      
      {/* Preference Parameters */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Preferences</h3>
        <div style={styles.sliderGroup}>
          <label style={styles.label}>
            Preference Parameter (α): {params.alpha.toFixed(2)}
          </label>
          <input
            type="range"
            min="0.1"
            max="0.9"
            step="0.05"
            value={params.alpha}
            onChange={(e) => onParamsChange({ alpha: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <div style={styles.sliderRange}>0.10 → 0.90</div>
          <div style={styles.hint}>Higher α = stronger preference for good 1</div>
        </div>
        
        {params.utilityType === 'ces' && (
          <div style={styles.sliderGroup}>
            <label style={styles.label}>
              Substitution Parameter (ρ): {params.rho.toFixed(2)}
            </label>
            <input
              type="range"
              min="-2"
              max="0.9"
              step="0.1"
              value={params.rho}
              onChange={(e) => onParamsChange({ rho: parseFloat(e.target.value) })}
              style={styles.slider}
            />
            <div style={styles.sliderRange}>-2.00 → 0.90</div>
            <div style={styles.hint}>
              ρ → 0: Cobb-Douglas | ρ → 1: Perfect substitutes | ρ → -∞: Perfect complements
            </div>
          </div>
        )}
      </div>
      
      {/* Elasticities & Tax Incidence */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Market Elasticities & Tax Incidence</h3>
        
        <div style={styles.sliderGroup}>
          <label style={styles.label}>
            Supply Elasticity (εˢ): {params.supplyElasticity.toFixed(2)}
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={params.supplyElasticity}
            onChange={(e) => onParamsChange({ supplyElasticity: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <div style={styles.sliderRange}>0.00 (inelastic) → 100.00 (perfectly elastic)</div>
          <div style={styles.hint}>High = "fixed producer prices" (consumers bear tax) | Low = producers bear tax</div>
        </div>
        
        <div style={styles.sliderGroup}>
          <label style={styles.label}>
            Demand Elasticity (εᵈ): {params.demandElasticity.toFixed(2)}
          </label>
          <input
            type="range"
            min="-5"
            max="-0.1"
            step="0.1"
            value={params.demandElasticity}
            onChange={(e) => onParamsChange({ demandElasticity: parseFloat(e.target.value) })}
            style={styles.slider}
          />
          <div style={styles.sliderRange}>-5.00 (elastic) → -0.10 (inelastic)</div>
          <div style={styles.hint}>More negative = fixed consumer prices (consumers bear tax)</div>
        </div>
        
        {/* Tax Incidence Results */}
        <div style={styles.incidenceBox}>
          <div style={styles.incidenceTitle}>Tax Incidence Split</div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Consumer burden:</span>
            <span style={{...styles.resultValue, color: '#1976d2'}}>
              {(incidence.consumerShare * 100).toFixed(1)}%
            </span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Producer burden:</span>
            <span style={{...styles.resultValue, color: '#f57c00'}}>
              {(incidence.producerShare * 100).toFixed(1)}%
            </span>
          </div>
          <div style={styles.separator}></div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Consumer price increase:</span>
            <span style={styles.resultValue}>
              +{incidence.consumerPriceIncrease.toFixed(3)}
            </span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Producer price decrease:</span>
            <span style={styles.resultValue}>
              -{incidence.producerPriceDecrease.toFixed(3)}
            </span>
          </div>
          <div style={styles.hint}>
            <strong>Relative elasticities</strong> determine who bears the tax burden. 
            The more inelastic side of the market bears more of the burden!
          </div>
        </div>
      </div>
      
      {/* Welfare Results Display */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Welfare Results</h3>
        <div style={styles.results}>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Equivalent Variation (EV):</span>
            <span style={styles.resultValue}>{welfare.EV.toFixed(2)}</span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Tax Revenue (R):</span>
            <span style={styles.resultValue}>{welfare.R.toFixed(2)}</span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Deadweight Loss (DWL):</span>
            <span style={{...styles.resultValue, color: '#d32f2f', fontWeight: 'bold'}}>
              {welfare.DWL.toFixed(2)}
            </span>
          </div>
          <div style={styles.separator}></div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Substitution Effect (Δx₁):</span>
            <span style={styles.resultValue}>{welfare.substitutionEffect.toFixed(3)}</span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Income Effect (Δx₁):</span>
            <span style={styles.resultValue}>{welfare.incomeEffect.toFixed(3)}</span>
          </div>
          <div style={styles.separator}></div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Compensated Elasticity (ε¹¹ᶜ):</span>
            <span style={{...styles.resultValue, color: '#1976d2', fontWeight: '600'}}>
              {welfare.compensatedElasticity.toFixed(3)}
            </span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>Uncompensated Elasticity (ε¹¹):</span>
            <span style={styles.resultValue}>{welfare.uncompensatedElasticity.toFixed(3)}</span>
          </div>
        </div>
      </div>
      
      {/* Harberger Formula Display */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Harberger Formula</h3>
        <div style={styles.formula}>
          <p style={styles.formulaText}>
            DWL ≈ -½ t₁² |ε¹¹ᶜ| (x₁ᶜ/q₁)
          </p>
          <div style={styles.separator}></div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>-½ × t₁²:</span>
            <span style={styles.resultValue}>
              {(-0.5 * params.t1 * params.t1).toFixed(3)}
            </span>
          </div>
          <div style={styles.resultRow}>
            <span style={styles.resultLabel}>|ε¹¹ᶜ|:</span>
            <span style={styles.resultValue}>
              {Math.abs(welfare.compensatedElasticity).toFixed(3)}
            </span>
          </div>
          <div style={styles.hint}>
            DWL is proportional to the <strong>square</strong> of the tax rate and the 
            <strong> compensated elasticity</strong>. More elastic demand → larger DWL!
          </div>
        </div>
      </div>
      
      {/* Display Options */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Display Options</h3>
        <label style={styles.checkboxLabel}>
          <input
            type="checkbox"
            checked={params.showHarberger}
            onChange={(e) => onParamsChange({ showHarberger: e.target.checked })}
          />
          <span style={{marginLeft: '8px'}}>Show Harberger Formula Graph</span>
        </label>
        <div style={styles.hint}>
          Displays DWL(t₁) curve showing quadratic relationship with tax rate
        </div>
      </div>
      
      {/* Key Insights */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Key Insights</h3>
        <div style={styles.insights}>
          <p style={styles.insightText}>
            • DWL increases with the <strong>square</strong> of the tax rate (Harberger formula)
          </p>
          <p style={styles.insightText}>
            • Larger substitution effects → larger DWL
          </p>
          <p style={styles.insightText}>
            • More elastic compensated demand → larger DWL
          </p>
          <p style={styles.insightText}>
            • The <strong>more inelastic</strong> side of the market bears more tax burden
          </p>
          <p style={styles.insightText}>
            • DWL = 0 when indifference curves are L-shaped (no substitution)
          </p>
        </div>
      </div>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '20px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    maxWidth: '400px',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '20px',
    color: '#333',
  },
  section: {
    marginBottom: '25px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '6px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#555',
  },
  radioGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  radioLabel: {
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sliderGroup: {
    marginBottom: '15px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '8px',
    color: '#333',
  },
  slider: {
    width: '100%',
    cursor: 'pointer',
  },
  sliderRange: {
    fontSize: '11px',
    color: '#888',
    marginTop: '4px',
  },
  hint: {
    fontSize: '11px',
    color: '#666',
    fontStyle: 'italic',
    marginTop: '6px',
  },
  results: {
    fontSize: '13px',
  },
  resultRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 0',
  },
  resultLabel: {
    color: '#555',
  },
  resultValue: {
    fontWeight: '600',
    color: '#333',
  },
  separator: {
    height: '1px',
    backgroundColor: '#e0e0e0',
    margin: '8px 0',
  },
  insights: {
    fontSize: '12px',
    lineHeight: '1.6',
  },
  insightText: {
    margin: '8px 0',
    color: '#555',
  },
  formula: {
    fontSize: '13px',
  },
  formulaText: {
    fontSize: '15px',
    fontWeight: '600',
    textAlign: 'center',
    padding: '10px',
    backgroundColor: '#f0f4ff',
    borderRadius: '4px',
    fontFamily: 'monospace',
    color: '#1976d2',
  },
  incidenceBox: {
    marginTop: '15px',
    padding: '12px',
    backgroundColor: '#fff8e1',
    borderRadius: '4px',
    border: '1px solid #ffb300',
  },
  incidenceTitle: {
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '8px',
    color: '#f57c00',
    textAlign: 'center',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '14px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  toggleLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '12px',
    cursor: 'pointer',
    userSelect: 'none',
    padding: '3px 0',
    color: '#333',
  },
};

export default ControlPanel;

