import React from 'react';
import { palette } from '../theme';

interface LegendProps {
  showTaxItems: boolean;
}

const swatchLine = (color: string, dashed = false): React.CSSProperties => ({
  display: 'inline-block',
  width: 22,
  height: 0,
  borderTop: `3px ${dashed ? 'dashed' : 'solid'} ${color}`,
  marginRight: 8,
  verticalAlign: 'middle',
});

const swatchDot = (color: string): React.CSSProperties => ({
  display: 'inline-block',
  width: 10,
  height: 10,
  borderRadius: '50%',
  backgroundColor: color,
  marginRight: 8,
  verticalAlign: 'middle',
});

const swatchFill = (color: string, border: string): React.CSSProperties => ({
  display: 'inline-block',
  width: 18,
  height: 12,
  backgroundColor: color,
  border: `1px solid ${border}`,
  marginRight: 8,
  verticalAlign: 'middle',
});

const itemStyle: React.CSSProperties = {
  fontSize: 12,
  color: palette.text,
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  lineHeight: 1.4,
};

const groupStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '6px 20px',
};

const Legend: React.FC<LegendProps> = ({ showTaxItems }) => {
  return (
    <div
      style={{
        padding: '14px 18px',
        backgroundColor: '#ffffff',
        border: `1px solid ${palette.grid}`,
        borderRadius: 8,
        marginTop: 12,
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: palette.textMuted,
          textTransform: 'uppercase',
          letterSpacing: 0.4,
          marginBottom: 10,
        }}
      >
        Legend
      </div>
      <div style={groupStyle}>
        <span style={itemStyle}>
          <span style={swatchDot(palette.preTax)} />Bundle A &mdash; pre-tax choice
        </span>
        <span style={itemStyle}>
          <span style={swatchDot(palette.postTax)} />Bundles Ã (post-tax) &amp; H′ (Hicksian at U₀)
        </span>
        <span style={itemStyle}>
          <span style={swatchDot(palette.compensated)} />Bundle H &mdash; Hicksian at U₁
        </span>

        <span style={itemStyle}>
          <span style={swatchLine(palette.preTax)} />Pre-tax budget / Marshallian demand x₁(q₁,m)
        </span>
        <span style={itemStyle}>
          <span style={swatchLine(palette.postTax)} />Post-tax budget / p₁+t₁ / H(p,U₀) dashed
        </span>
        <span style={itemStyle}>
          <span style={swatchLine(palette.compensated)} />EV budget / Hicksian demand H(p,U₁)
        </span>

        <span style={itemStyle}>
          <span style={swatchLine(palette.preTax, true)} />Pre-tax indifference curve U₀
        </span>
        <span style={itemStyle}>
          <span style={swatchLine(palette.postTax, true)} />Post-tax IC U₁ / CV budget / H(p,U₀)
        </span>
        <span style={itemStyle}>
          <span style={swatchLine(palette.supply)} />Supply S(p₁)
        </span>

        {showTaxItems && (
          <>
            <span style={itemStyle}>
              <span style={swatchFill('rgba(16,185,129,0.22)', palette.revenue)} />
              Tax revenue R(t₁)
            </span>
            <span style={itemStyle}>
              <span style={swatchFill('rgba(139,92,246,0.22)', palette.dwl)} />
              EV area (R + DWL_EV)
            </span>
            <span style={itemStyle}>
              <span style={swatchFill('rgba(239,68,68,0.18)', palette.postTax)} />
              CV area (excess over EV shaded red)
            </span>
            <span style={itemStyle}>
              <span style={swatchLine(palette.substitution)} />Substitution effect
            </span>
            <span style={itemStyle}>
              <span style={swatchLine(palette.income)} />Income effect
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export default Legend;
