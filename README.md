# Deadweight Loss Visualization Tool

An interactive React application built with D3.js to visualize the economic concepts of deadweight loss (DWL), equivalent variation (EV), and welfare effects of taxation.

## Features

### Triple Visualization Approach

1. **Goods Space (x₁, x₂)**: Shows budget constraints, indifference curves, and optimal consumption bundles
   - Pre-tax budget line (black)
   - Post-tax budget line (red)
   - EV budget line (blue)
   - Indifference curves at different utility levels
   - Visual decomposition of substitution and income effects

2. **Price-Quantity Space**: Displays demand curves, supply curve, and welfare areas
   - Marshallian (uncompensated) demand curve (black)
   - Hicksian (compensated) demand curve (blue)
   - Supply curve (brown)
   - Tax revenue area (green)
   - Deadweight loss triangle (red)

3. **Harberger Formula Visualization**: Shows DWL as a function of tax rate
   - Red curve: DWL(t₁) - demonstrates quadratic relationship
   - Green curve: Tax revenue R(t₁) - shows Laffer curve effect
   - Orange dashed: Quadratic approximation (k·t₁²)
   - Purple marker: Current tax rate and DWL
   - Illustrates that doubling the tax quadruples the DWL!

### Interactive Controls

- **Utility Functions**: Toggle between Cobb-Douglas and CES utility functions
- **Tax Rate**: Adjust the tax on good 1 from 0 to 2
- **Income**: Modify consumer income (50-500)
- **Preference Parameter (α)**: Control preference for good 1 vs good 2 (0.1-0.9)
- **Substitution Parameter (ρ)**: For CES, adjust elasticity of substitution (-2 to 0.9)
- **Supply Elasticity (εˢ)**: Control producer responsiveness (0-5)
  - 0 = perfectly inelastic supply → producers bear all the tax (fixed producer prices)
  - High values → more elastic supply → consumers bear more tax
- **Demand Elasticity (εᵈ)**: Control consumer responsiveness (-5 to -0.1)
  - Near 0 = inelastic demand → consumers bear all the tax (fixed consumer prices)
  - More negative = elastic demand → producers bear more tax
- **Show Harberger Formula**: Toggle the DWL vs tax rate visualization on/off

### Real-time Calculations

The tool displays:
- Equivalent Variation (EV)
- Tax Revenue (R)
- Deadweight Loss (DWL) - shown in both goods space and price-quantity space
- Substitution Effect (Δx₁)
- Income Effect (Δx₁)
- **Compensated Elasticity (ε¹¹ᶜ)** - the key driver of DWL!
- Uncompensated Elasticity (ε¹¹)
- Harberger Formula breakdown showing DWL ∝ t₁² × |ε¹¹ᶜ|
- **Tax Incidence Split**: Percentage of tax burden borne by consumers vs producers
- Consumer price increase and producer price decrease from the tax

## Theory

Based on microeconomic theory from second-best taxation:

### Tax Incidence - Who Bears the Burden?

The incidence of a tax (who actually bears the economic burden) depends on the **relative elasticities** of supply and demand, not on who legally pays the tax!

**Incidence Formula:**
- Consumer burden share: εˢ / (εˢ + |εᵈ|)
- Producer burden share: |εᵈ| / (εˢ + |εᵈ|)

**Special Cases:**

1. **Fixed Producer Prices** (εˢ = 0, perfectly inelastic supply):
   - Producers bear 100% of the tax burden
   - Consumer price: q₁ = p₁ (no change)
   - Producer receives: p₁ - t₁

2. **Fixed Consumer Prices** (εᵈ → 0, perfectly inelastic demand):
   - Consumers bear 100% of the tax burden
   - Consumer price: q₁ = p₁ + t₁ (full tax passed through)
   - Producer receives: p₁ (no change)

3. **Shared Incidence** (both elastic):
   - Tax burden split based on relative elasticities
   - More inelastic side bears more of the burden
   - This is the realistic case!

### DWL Calculations

Regardless of incidence, DWL is calculated from the consumer perspective:
- DWL = EV(t₁) - R(t₁)
- Where consumer faces price q₁ determined by tax incidence

### Harberger Formula - The Heart of DWL Analysis

For small taxes with compensated demand elasticity ε¹¹ᶜ:

**DWL(t₁) ≈ -½ t₁² |ε¹¹ᶜ| (x₁ᶜ/q₁)**

This formula reveals:

1. **Quadratic in Tax Rate**: DWL ∝ t₁²
   - Double the tax → 4× the DWL
   - Triple the tax → 9× the DWL
   - This is why low taxes on many goods beat high taxes on few goods!

2. **Linear in Compensated Elasticity**: DWL ∝ |ε¹¹ᶜ|
   - More elastic compensated demand → larger DWL
   - The compensated elasticity measures the **substitution effect**
   - Zero substitution (L-shaped indifference curves) → zero DWL

3. **Why Compensated Elasticity?**
   - Compensated (Hicksian) demand holds utility constant
   - Isolates the pure substitution effect from income effects
   - The substitution effect is the **source** of deadweight loss
   - Consumers substitute away from the taxed good, creating inefficiency

### Key Insights

1. **Source of DWL**: The substitution effect is the fundamental source of deadweight loss. Consumers substitute away from the taxed good, reducing welfare beyond the tax revenue collected.

2. **Elasticity Matters**: More elastic demand (flatter demand curves) leads to larger DWL because consumers can more easily substitute away.

3. **Convexity**: DWL increases quadratically with the tax rate, so marginal deadweight loss increases with the tax level.

4. **No Substitution = No DWL**: If indifference curves are L-shaped (Leontief preferences, ρ → -∞), there's no substitution effect and no DWL.

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open your browser to the URL shown in the terminal (typically http://localhost:5173)

## Build

```bash
npm run build
```

## Technology Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **D3.js** for data visualization
- Custom economic calculations for utility functions, demand curves, and welfare measures

## File Structure

```
src/
├── components/
│   ├── GoodsSpaceViz.tsx       # x₁-x₂ space visualization
│   ├── PriceQuantityViz.tsx    # p-q space visualization
│   └── ControlPanel.tsx        # Interactive controls
├── utils/
│   ├── utilityFunctions.ts     # Cobb-Douglas & CES utilities
│   ├── demandFunctions.ts      # Marshallian & Hicksian demand
│   └── economics.ts            # DWL calculations
├── types/
│   └── index.ts                # TypeScript interfaces
├── App.tsx                     # Main app with state management
└── main.tsx                    # Entry point
```

## Usage Tips

### Tutorial: Exploring Tax Incidence & DWL

#### 1. Explore Tax Incidence (The Nesting of Cases)

**Fixed Producer Prices (Classic Case):**
- Set Supply Elasticity (εˢ) = 0
- Set Demand Elasticity (εᵈ) = -1 
- Observe: Producer burden = 100%, Consumer burden = 0%
- Consumer price doesn't change; producers receive p₁ - t₁
- This is the case in your lecture notes!

**Fixed Consumer Prices:**
- Set Supply Elasticity (εˢ) = 2
- Set Demand Elasticity (εᵈ) = -0.1 (very inelastic)
- Observe: Consumer burden ≈ 95%, Producer burden ≈ 5%
- Consumers face nearly the full tax increase

**Shared Incidence (Realistic Case):**
- Set Supply Elasticity (εˢ) = 1
- Set Demand Elasticity (εᵈ) = -1
- Observe: 50-50 split of tax burden
- Both prices adjust
- Watch how the visualizations change!

**Key Insight**: Slide the elasticity sliders and watch the "Tax Incidence Split" box update in real-time. The more inelastic side always bears more of the burden!

#### 2. Demonstrate the Harberger Formula

1. **Start Simple**: Begin with Cobb-Douglas utility and tax = 0.5
   - Enable "Show Harberger Formula Graph"
   - Note the compensated elasticity (ε¹¹ᶜ) in the control panel
   - Observe the DWL value

2. **Demonstrate Quadratic Relationship**: 
   - Double the tax from 0.5 to 1.0
   - Watch the red DWL curve in the Harberger graph
   - DWL should roughly quadruple (4×)!
   - The orange dashed line shows the pure quadratic approximation

#### 3. Explore Substitution Elasticity Effects

- Switch to CES utility
- **More Substitutable** (ρ → 0.9):
  - Indifference curves become flatter
  - Compensated elasticity |ε¹¹ᶜ| increases (more negative)
  - DWL increases for the same tax rate!
- **More Complementary** (ρ → -2):
  - Indifference curves become more L-shaped
  - Compensated elasticity |ε¹¹ᶜ| decreases
  - DWL decreases for the same tax rate!

#### 4. Understand DWL in Both Spaces

**Goods Space:**
- EV(t₁): Purple bracket on left (vertical distance between red and blue budget lines)
- R(t₁): Green shaded area (tax revenue)
- DWL: Red shaded area (EV - R)

**Price-Quantity Space:**
- Green area: Tax revenue
- Red triangle: Deadweight loss
- Area under blue (Hicksian) curve from p₁ to q₁: EV(t₁)

Both visualizations show the same DWL, just from different perspectives!

## References

- Microeconomic Theory (Second-Best Taxation)
- Harberger, A. C. (1964). "The Measurement of Waste"
- Mas-Colell, Whinston, and Green. "Microeconomic Theory"
