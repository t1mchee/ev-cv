import React from 'react';
import type { WelfareResults } from '../types';
import { palette } from '../theme';

interface WelfareSummaryProps {
  welfare: WelfareResults;
  taxRate: number;
}

const card: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  padding: '12px 14px',
  borderRadius: 8,
  border: `1px solid ${palette.grid}`,
  backgroundColor: '#ffffff',
};

const label: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: palette.textMuted,
  textTransform: 'uppercase',
  letterSpacing: 0.4,
};

const value: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  marginTop: 4,
  fontVariantNumeric: 'tabular-nums',
};

const sub: React.CSSProperties = {
  fontSize: 11,
  color: palette.textMuted,
  marginTop: 2,
  lineHeight: 1.35,
};

const sectionHeader: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: palette.textMuted,
  textTransform: 'uppercase',
  letterSpacing: 0.4,
  marginBottom: 6,
};

const WelfareSummary: React.FC<WelfareSummaryProps> = ({ welfare, taxRate }) => {
  const on = taxRate > 0;
  const fmt = (x: number) => (on ? x.toFixed(2) : '—');

  return (
    <div style={{ padding: '0 10px', marginTop: 4 }}>
      {/* Three welfare measures */}
      <div style={sectionHeader}>Welfare measures (loss from the tax, in units of good 2)</div>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={card}>
          <div style={label}>Compensating variation · CV</div>
          <div style={{ ...value, color: palette.postTax }}>{fmt(welfare.CV)}</div>
          <div style={sub}>
            income to <b>add at new prices</b> to restore U₀
            <br />∫ h(p, U₀) dp
          </div>
        </div>
        <div style={card}>
          <div style={label}>Consumer surplus loss · ΔCS</div>
          <div style={{ ...value, color: palette.text }}>{fmt(welfare.CS)}</div>
          <div style={sub}>
            area under Marshallian between p₁ and p₁+t₁
            <br />∫ x(p, m) dp
          </div>
        </div>
        <div style={card}>
          <div style={label}>Equivalent variation · EV</div>
          <div style={{ ...value, color: palette.compensated }}>{fmt(welfare.EV)}</div>
          <div style={sub}>
            income to <b>remove at old prices</b> to match U₁
            <br />∫ h(p, U₁) dp
          </div>
        </div>
      </div>

      {/* Tax revenue and two DWL conventions */}
      <div style={{ ...sectionHeader, marginTop: 14 }}>Tax revenue and deadweight loss</div>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={card}>
          <div style={label}>Tax revenue R</div>
          <div style={{ ...value, color: palette.revenue }}>{fmt(welfare.R)}</div>
          <div style={sub}>t₁ · x̃₁</div>
        </div>
        <div style={card}>
          <div style={label}>DWL (EV convention)</div>
          <div style={{ ...value, color: palette.dwl }}>{fmt(welfare.DWL_EV)}</div>
          <div style={sub}>EV − R · triangle under H(p, U₁)</div>
        </div>
        <div style={card}>
          <div style={label}>DWL (CV convention)</div>
          <div style={{ ...value, color: palette.dwl }}>{fmt(welfare.DWL_CV)}</div>
          <div style={sub}>CV − R · triangle under H(p, U₀)</div>
        </div>
      </div>

      {on && (
        <div
          style={{
            fontSize: 11,
            color: palette.textMuted,
            marginTop: 8,
            fontStyle: 'italic',
          }}
        >
          Ordering for a price increase (normal good): EV ≤ ΔCS ≤ CV.
        </div>
      )}
    </div>
  );
};

export default WelfareSummary;
