// Shared visual theme for all visualizations.
// Colors map to economic concepts, not to arbitrary chart elements.

export const palette = {
  // Economic states
  preTax: '#111827',       // bundle A, pre-tax budget, pre-tax indifference curve
  postTax: '#ef4444',      // bundle Ã, post-tax budget, p₁+t₁ line
  compensated: '#2563eb',  // bundle H, EV budget, Hicksian demand curve

  // Welfare areas
  revenue: '#10b981',      // tax revenue R
  dwl: '#8b5cf6',          // deadweight loss

  // Decomposition arrows
  substitution: '#0d9488', // teal
  income: '#f59e0b',       // amber

  // Supply / neutral
  supply: '#92400e',
  grid: '#e5e7eb',
  axis: '#9ca3af',
  text: '#111827',
  textMuted: '#6b7280',
} as const;

export const typography = {
  title: { fontSize: '16px', fontWeight: 600 },
  axisLabel: { fontSize: '13px', fontWeight: 500 },
  tickLabel: { fontSize: '11px', fontWeight: 400 },
  annotation: { fontSize: '12px', fontWeight: 500 },
  bundleLabel: { fontSize: '14px', fontWeight: 700 },
} as const;

// Fill versions of the welfare colors (for shaded areas).
export const fills = {
  revenue: 'rgba(16, 185, 129, 0.22)',
  dwl: 'rgba(139, 92, 246, 0.22)',
} as const;
