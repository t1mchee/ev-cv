// Price-Quantity Space Visualization

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { EconomicParams, OptimalBundle, WelfareResults, DemandPoint, DisplayOptions } from '../types';
import { palette, typography, fills } from '../theme';

interface PriceQuantityVizProps {
  params: EconomicParams;
  bundles: OptimalBundle;
  welfare: WelfareResults;
  marshallianDemand: DemandPoint[];
  hicksianDemand: DemandPoint[];       // Hicksian at POST-tax utility U₁
  hicksianDemandPre: DemandPoint[];    // Hicksian at PRE-tax utility U₀
  supplyCurve: DemandPoint[];
  display: DisplayOptions['pq'];
}

const PriceQuantityViz: React.FC<PriceQuantityVizProps> = ({
  params,
  bundles,
  marshallianDemand,
  hicksianDemand,
  hicksianDemandPre,
  supplyCurve,
  display,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const margin = { top: 30, right: 30, bottom: 70, left: 55 };
    const width = 560 - margin.left - margin.right;
    const height = 495 - margin.top - margin.bottom;

    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const maxQ = Math.max(
      bundles.preTax.x1,
      bundles.hicksian.x1,
      ...marshallianDemand.map(d => d.quantity),
      ...hicksianDemandPre.map(d => d.quantity),
    ) * 1.25;

    const maxP = Math.max(
      params.p1 + params.t1,
      ...marshallianDemand.map(d => d.price),
    ) * 1.2;

    const xScale = d3.scaleLinear().domain([0, maxQ]).range([0, width]);
    const yScale = d3.scaleLinear().domain([0, maxP]).range([height, 0]);

    if (display.gridlines) {
      svg.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickSize(-height).tickFormat(() => ''))
        .call(g => g.select('.domain').remove())
        .call(g => g.selectAll('line').attr('stroke', palette.grid));

      svg.append('g')
        .call(d3.axisLeft(yScale).tickSize(-width).tickFormat(() => ''))
        .call(g => g.select('.domain').remove())
        .call(g => g.selectAll('line').attr('stroke', palette.grid));
    }

    const xAxis = svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale));
    if (display.axisNumbers) {
      xAxis.selectAll('text')
        .style('font-size', typography.tickLabel.fontSize)
        .attr('fill', palette.textMuted);
    } else {
      xAxis.selectAll('text').remove();
    }
    xAxis.selectAll('path, line').attr('stroke', palette.axis);
    if (display.labels) {
      xAxis.append('text')
        .attr('x', width / 2)
        .attr('y', 50)
        .attr('fill', palette.text)
        .style('font-size', typography.axisLabel.fontSize)
        .style('font-weight', typography.axisLabel.fontWeight as number)
        .text('Quantity (x₁)');
    }

    const yAxis = svg.append('g').call(d3.axisLeft(yScale));
    if (display.axisNumbers) {
      yAxis.selectAll('text')
        .style('font-size', typography.tickLabel.fontSize)
        .attr('fill', palette.textMuted);
    } else {
      yAxis.selectAll('text').remove();
    }
    yAxis.selectAll('path, line').attr('stroke', palette.axis);
    if (display.labels) {
      yAxis.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', -40)
        .attr('fill', palette.text)
        .style('font-size', typography.axisLabel.fontSize)
        .style('font-weight', typography.axisLabel.fontWeight as number)
        .attr('text-anchor', 'middle')
        .text('Price (p₁, q₁)');
    }

    const lineGenerator = d3.line<DemandPoint>()
      .x(d => xScale(d.quantity))
      .y(d => yScale(d.price))
      .curve(d3.curveMonotoneX);

    const p1 = params.p1;
    const q1 = p1 + params.t1;
    const x1_tilde = bundles.postTax.x1;
    const x1_H = bundles.hicksian.x1;
    const x1_Hpre = bundles.hicksianCV.x1;

    // Helper: build a closed path from a curve segment plus horizontal closers.
    // "curve" is filtered to prices in [pLo, pHi]; fills the area between the curve
    // and the y-axis, capped at both price levels.
    const areaUnderCurveBetween = (
      curve: DemandPoint[], pLo: number, pHi: number,
    ): string => {
      const inside = curve
        .filter(d => d.price >= pLo - 1e-9 && d.price <= pHi + 1e-9)
        .sort((a, b) => a.price - b.price);
      if (inside.length < 2) return '';
      const path = d3.path();
      path.moveTo(xScale(0), yScale(pLo));
      inside.forEach(d => path.lineTo(xScale(d.quantity), yScale(d.price)));
      path.lineTo(xScale(0), yScale(pHi));
      path.closePath();
      return path.toString();
    };

    // Shaded regions (drawn first so curves land on top)
    if (params.t1 > 0) {
      if (display.dwlArea) {
        const evPath = areaUnderCurveBetween(hicksianDemand, p1, q1);
        if (evPath) {
          svg.append('path')
            .attr('d', evPath)
            .attr('fill', fills.dwl)
            .attr('opacity', 0.55);
        }
      }

      if (display.cvExcessArea) {
        const cvPath = areaUnderCurveBetween(hicksianDemandPre, p1, q1);
        if (cvPath) {
          svg.append('path')
            .attr('d', cvPath)
            .attr('fill', 'rgba(239, 68, 68, 0.18)');
        }
      }

      if (display.revenueArea) {
        svg.append('rect')
          .attr('x', 0)
          .attr('y', yScale(q1))
          .attr('width', xScale(x1_tilde))
          .attr('height', yScale(p1) - yScale(q1))
          .attr('fill', fills.revenue)
          .attr('stroke', palette.revenue)
          .attr('stroke-width', 1);

        if (display.labels) {
          svg.append('text')
            .attr('x', xScale(x1_tilde / 2))
            .attr('y', (yScale(p1) + yScale(q1)) / 2 + 4)
            .attr('text-anchor', 'middle')
            .style('font-size', typography.annotation.fontSize)
            .style('font-weight', typography.annotation.fontWeight as number)
            .attr('fill', palette.revenue)
            .text('R');
        }
      }

      if (display.dwlArea && display.labels) {
        svg.append('text')
          .attr('x', xScale((x1_tilde + x1_H) / 2))
          .attr('y', (yScale(p1) + yScale(q1)) / 2 + 4)
          .attr('text-anchor', 'middle')
          .style('font-size', typography.annotation.fontSize)
          .style('font-weight', typography.annotation.fontWeight as number)
          .attr('fill', palette.dwl)
          .text('DWL (EV)');
      }

      if (display.cvExcessArea && display.labels) {
        svg.append('text')
          .attr('x', xScale((x1_H + x1_Hpre) / 2))
          .attr('y', (yScale(p1) + yScale(q1)) / 2 + 4)
          .attr('text-anchor', 'middle')
          .style('font-size', typography.annotation.fontSize)
          .style('font-weight', typography.annotation.fontWeight as number)
          .attr('fill', palette.postTax)
          .text('CV−EV');
      }
    }

    // Supply curve
    if (display.supply && params.supplyElasticity > 0 && supplyCurve.length > 0) {
      svg.append('path')
        .datum(supplyCurve)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', palette.supply)
        .attr('stroke-width', 2);
    }

    if (display.hicksianPre && params.t1 > 0) {
      svg.append('path')
        .datum(hicksianDemandPre)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', palette.postTax)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '6,4');
    }

    if (display.marshallian) {
      svg.append('path')
        .datum(marshallianDemand)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', palette.preTax)
        .attr('stroke-width', 2.5);
    }

    if (display.hicksianPost) {
      svg.append('path')
        .datum(hicksianDemand)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', palette.compensated)
        .attr('stroke-width', 2.5);
    }

    // Price-level lines
    if (display.priceLines) {
      svg.append('line')
        .attr('x1', 0).attr('y1', yScale(p1))
        .attr('x2', width).attr('y2', yScale(p1))
        .attr('stroke', palette.textMuted)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4');
      if (display.labels) {
        svg.append('text')
          .attr('x', -8).attr('y', yScale(p1) + 4)
          .attr('text-anchor', 'end')
          .style('font-size', typography.tickLabel.fontSize)
          .attr('fill', palette.textMuted)
          .text('p₁');
      }
    }

    if (params.t1 > 0 && display.priceLines) {
      svg.append('line')
        .attr('x1', 0).attr('y1', yScale(q1))
        .attr('x2', width).attr('y2', yScale(q1))
        .attr('stroke', palette.postTax)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '4,4');
      if (display.labels) {
        svg.append('text')
          .attr('x', -8).attr('y', yScale(q1) + 4)
          .attr('text-anchor', 'end')
          .style('font-size', typography.tickLabel.fontSize)
          .attr('fill', palette.postTax)
          .text('p₁+t₁');
      }

      svg.append('line')
        .attr('x1', xScale(x1_tilde)).attr('y1', yScale(q1))
        .attr('x2', xScale(x1_tilde)).attr('y2', height)
        .attr('stroke', palette.postTax)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '3,3');
      if (display.labels) {
        svg.append('text')
          .attr('x', xScale(x1_tilde))
          .attr('y', height + 18)
          .attr('text-anchor', 'middle')
          .style('font-size', typography.tickLabel.fontSize)
          .style('font-weight', 600)
          .attr('fill', palette.postTax)
          .text('x̃₁');
      }

      // x₁ᴴ (Hicksian at U₁)
      svg.append('line')
        .attr('x1', xScale(x1_H)).attr('y1', yScale(p1))
        .attr('x2', xScale(x1_H)).attr('y2', height)
        .attr('stroke', palette.compensated)
        .attr('stroke-width', 1)
        .attr('stroke-dasharray', '3,3');
      if (display.labels) {
        svg.append('text')
          .attr('x', xScale(x1_H))
          .attr('y', height + 32)
          .attr('text-anchor', 'middle')
          .style('font-size', typography.tickLabel.fontSize)
          .style('font-weight', 600)
          .attr('fill', palette.compensated)
          .text('x₁ᴴ');
      }
    }

    // Bundle markers (quantity dots on each curve at its equilibrium price)
    if (display.marshallian) {
      svg.append('circle')
        .attr('cx', xScale(bundles.preTax.x1))
        .attr('cy', yScale(p1))
        .attr('r', 4)
        .attr('fill', palette.preTax)
        .attr('stroke', 'white').attr('stroke-width', 1.5);
    }

    if (params.t1 > 0) {
      if (display.marshallian) {
        svg.append('circle')
          .attr('cx', xScale(x1_tilde))
          .attr('cy', yScale(q1))
          .attr('r', 4)
          .attr('fill', palette.postTax)
          .attr('stroke', 'white').attr('stroke-width', 1.5);
      }

      if (display.hicksianPost) {
        svg.append('circle')
          .attr('cx', xScale(x1_H))
          .attr('cy', yScale(p1))
          .attr('r', 4)
          .attr('fill', palette.compensated)
          .attr('stroke', 'white').attr('stroke-width', 1.5);
      }

      if (display.hicksianPre) {
        svg.append('circle')
          .attr('cx', xScale(x1_Hpre))
          .attr('cy', yScale(q1))
          .attr('r', 4)
          .attr('fill', palette.postTax)
          .attr('stroke', 'white').attr('stroke-width', 1.5);
      }
    }
  }, [params, bundles, marshallianDemand, hicksianDemand, hicksianDemandPre, supplyCurve, display]);

  return (
    <div style={{ padding: '4px 10px 0 10px' }}>
      <h3 style={{
        fontSize: typography.title.fontSize,
        fontWeight: typography.title.fontWeight as number,
        color: palette.text,
        margin: '6px 0 8px 0',
        textAlign: 'center',
      }}>
        Price-quantity space
      </h3>
      <svg ref={svgRef} style={{ display: 'block', margin: '0 auto' }}></svg>
    </div>
  );
};

export default PriceQuantityViz;
