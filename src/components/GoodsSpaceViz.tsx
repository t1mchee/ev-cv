// Goods Space Visualization (x1-x2 space)

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { EconomicParams, OptimalBundle, BudgetLine, WelfareResults, DisplayOptions } from '../types';
import { generateIndifferenceCurve } from '../utils/utilityFunctions';
import { palette, typography } from '../theme';

interface GoodsSpaceVizProps {
  params: EconomicParams;
  bundles: OptimalBundle;
  budgetLines: {
    preTax: BudgetLine;
    postTax: BudgetLine;
    ev: BudgetLine;
    cv: BudgetLine;
  };
  preTaxUtility: number;
  postTaxUtility: number;
  welfare: WelfareResults;
  display: DisplayOptions['goods'];
}

const GoodsSpaceViz: React.FC<GoodsSpaceVizProps> = ({
  params,
  bundles,
  budgetLines,
  preTaxUtility,
  postTaxUtility,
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

    const maxX1 = Math.max(
      bundles.preTax.x1,
      bundles.hicksian.x1,
      params.income / params.p1,
    ) * 1.3;
    const maxX2 = Math.max(
      bundles.preTax.x2,
      budgetLines.preTax.intercept,
      budgetLines.cv.intercept,
    ) * 1.15;

    const xScale = d3.scaleLinear().domain([0, maxX1]).range([0, width]);
    const yScale = d3.scaleLinear().domain([0, maxX2]).range([height, 0]);

    if (display.gridlines) {
      svg.append('g')
        .attr('class', 'grid')
        .attr('transform', `translate(0,${height})`)
        .call(
          d3.axisBottom(xScale)
            .tickSize(-height)
            .tickFormat(() => ''),
        )
        .call(g => g.select('.domain').remove())
        .call(g => g.selectAll('line').attr('stroke', palette.grid));

      svg.append('g')
        .attr('class', 'grid')
        .call(
          d3.axisLeft(yScale)
            .tickSize(-width)
            .tickFormat(() => ''),
        )
        .call(g => g.select('.domain').remove())
        .call(g => g.selectAll('line').attr('stroke', palette.grid));
    }

    // Axes — domain line always drawn; tick numbers + axis titles are toggle-guarded.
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
        .attr('y', 45)
        .attr('fill', palette.text)
        .style('font-size', typography.axisLabel.fontSize)
        .style('font-weight', typography.axisLabel.fontWeight as number)
        .text('x₁');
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
        .text('x₂');
    }

    // Indifference curves
    const preTaxIC = generateIndifferenceCurve(
      preTaxUtility, params.alpha, params.utilityType, params.rho, maxX1,
    );
    const postTaxIC = generateIndifferenceCurve(
      postTaxUtility, params.alpha, params.utilityType, params.rho, maxX1,
    );

    const lineGenerator = d3.line<{ x1: number; x2: number }>()
      .x(d => xScale(d.x1))
      .y(d => yScale(d.x2))
      .curve(d3.curveNatural);

    if (display.indifferenceCurves) {
      svg.append('path')
        .datum(preTaxIC)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', palette.preTax)
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '5,4')
        .attr('opacity', 0.8);

      svg.append('path')
        .datum(postTaxIC)
        .attr('d', lineGenerator)
        .attr('fill', 'none')
        .attr('stroke', palette.postTax)
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '5,4')
        .attr('opacity', 0.8);
    }

    // Budget lines
    const createBudgetLinePath = (budget: BudgetLine): string => {
      const x1_end = budget.intercept / (-budget.slope);
      const x2_start = budget.intercept;

      const lineGen = d3.line<{ x1: number; x2: number }>()
        .x(d => xScale(d.x1))
        .y(d => yScale(d.x2));

      return lineGen([
        { x1: 0, x2: x2_start },
        { x1: x1_end, x2: 0 },
      ]) || '';
    };

    if (display.preTaxBudget) {
      svg.append('path')
        .attr('d', createBudgetLinePath(budgetLines.preTax))
        .attr('fill', 'none')
        .attr('stroke', palette.preTax)
        .attr('stroke-width', 2);
    }

    if (display.postTaxBudget) {
      svg.append('path')
        .attr('d', createBudgetLinePath(budgetLines.postTax))
        .attr('fill', 'none')
        .attr('stroke', palette.postTax)
        .attr('stroke-width', 2);
    }

    if (display.evBudget) {
      svg.append('path')
        .attr('d', createBudgetLinePath(budgetLines.ev))
        .attr('fill', 'none')
        .attr('stroke', palette.compensated)
        .attr('stroke-width', 2);
    }

    if (display.cvBudget) {
      svg.append('path')
        .attr('d', createBudgetLinePath(budgetLines.cv))
        .attr('fill', 'none')
        .attr('stroke', palette.postTax)
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '6,4')
        .attr('opacity', 0.85);
    }

    // Welfare annotations at x̃₁
    if (params.t1 > 0) {
      const x1_tilde = bundles.postTax.x1;
      const x2_onBlackLine = budgetLines.preTax.intercept + budgetLines.preTax.slope * x1_tilde;
      const x2_onRedLine = budgetLines.postTax.intercept + budgetLines.postTax.slope * x1_tilde;
      const x2_onBlueLine = budgetLines.ev.intercept + budgetLines.ev.slope * x1_tilde;

      if (display.welfareBrackets) {
        // Revenue bracket
        svg.append('line')
          .attr('x1', xScale(x1_tilde))
          .attr('y1', yScale(x2_onBlackLine))
          .attr('x2', xScale(x1_tilde))
          .attr('y2', yScale(x2_onRedLine))
          .attr('stroke', palette.revenue)
          .attr('stroke-width', 5)
          .attr('opacity', 0.85)
          .attr('stroke-linecap', 'round');

        if (display.labels) {
          svg.append('text')
            .attr('x', xScale(x1_tilde) + 10)
            .attr('y', (yScale(x2_onBlackLine) + yScale(x2_onRedLine)) / 2 + 4)
            .style('font-size', typography.annotation.fontSize)
            .style('font-weight', typography.annotation.fontWeight as number)
            .attr('fill', palette.revenue)
            .text('R');
        }

        // DWL bracket (EV convention)
        svg.append('line')
          .attr('x1', xScale(x1_tilde))
          .attr('y1', yScale(x2_onBlueLine))
          .attr('x2', xScale(x1_tilde))
          .attr('y2', yScale(x2_onRedLine))
          .attr('stroke', palette.dwl)
          .attr('stroke-width', 5)
          .attr('opacity', 0.85)
          .attr('stroke-linecap', 'round');

        if (display.labels) {
          svg.append('text')
            .attr('x', xScale(x1_tilde) + 10)
            .attr('y', (yScale(x2_onBlueLine) + yScale(x2_onRedLine)) / 2 + 4)
            .style('font-size', typography.annotation.fontSize)
            .style('font-weight', typography.annotation.fontWeight as number)
            .attr('fill', palette.dwl)
            .text('DWL');
        }
      }

      // Y-axis brackets — one per welfare concept. Driven by the corresponding budget toggle.
      const bracketX = -24;
      const drawBracket = (
        x: number, yTop: number, yBottom: number, color: string, text: string,
      ) => {
        svg.append('line')
          .attr('x1', x).attr('y1', yScale(yTop))
          .attr('x2', x).attr('y2', yScale(yBottom))
          .attr('stroke', color).attr('stroke-width', 2);
        [yTop, yBottom].forEach(y => {
          svg.append('line')
            .attr('x1', x - 4).attr('y1', yScale(y))
            .attr('x2', x + 4).attr('y2', yScale(y))
            .attr('stroke', color).attr('stroke-width', 2);
        });
        if (display.labels) {
          svg.append('text')
            .attr('x', x - 8)
            .attr('y', (yScale(yTop) + yScale(yBottom)) / 2 + 4)
            .attr('text-anchor', 'end')
            .style('font-size', typography.annotation.fontSize)
            .style('font-weight', typography.annotation.fontWeight as number)
            .attr('fill', color)
            .text(text);
        }
      };

      if (display.evBudget) {
        drawBracket(
          bracketX,
          budgetLines.preTax.intercept,
          budgetLines.ev.intercept,
          palette.compensated,
          'EV',
        );

        // Bundle H — tangent between EV budget line and post-tax IC.
        svg.append('circle')
          .attr('cx', xScale(bundles.hicksian.x1))
          .attr('cy', yScale(bundles.hicksian.x2))
          .attr('r', 5)
          .attr('fill', palette.compensated)
          .attr('stroke', 'white')
          .attr('stroke-width', 1.5);
        if (display.labels) {
          svg.append('text')
            .attr('x', xScale(bundles.hicksian.x1) - 18)
            .attr('y', yScale(bundles.hicksian.x2) - 8)
            .style('font-size', typography.bundleLabel.fontSize)
            .style('font-weight', typography.bundleLabel.fontWeight as number)
            .attr('fill', palette.compensated)
            .text('H');
        }
      }

      if (display.cvBudget) {
        drawBracket(
          bracketX,
          budgetLines.cv.intercept,
          budgetLines.preTax.intercept,
          palette.postTax,
          'CV',
        );

        // H' bundle — tangent between CV budget line and pre-tax indifference curve
        svg.append('circle')
          .attr('cx', xScale(bundles.hicksianCV.x1))
          .attr('cy', yScale(bundles.hicksianCV.x2))
          .attr('r', 5)
          .attr('fill', palette.postTax)
          .attr('stroke', 'white')
          .attr('stroke-width', 1.5);
        if (display.labels) {
          svg.append('text')
            .attr('x', xScale(bundles.hicksianCV.x1) + 10)
            .attr('y', yScale(bundles.hicksianCV.x2) - 8)
            .style('font-size', typography.bundleLabel.fontSize)
            .style('font-weight', typography.bundleLabel.fontWeight as number)
            .attr('fill', palette.postTax)
            .text('H′');
        }
      }
    }

    // Dotted leader lines from Ã and H to axes
    const dottedLeader = (x1: number, x2: number, color: string) => {
      svg.append('line')
        .attr('x1', xScale(x1)).attr('y1', yScale(x2))
        .attr('x2', xScale(x1)).attr('y2', height)
        .attr('stroke', color).attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,3').attr('opacity', 0.6);
      svg.append('line')
        .attr('x1', 0).attr('y1', yScale(x2))
        .attr('x2', xScale(x1)).attr('y2', yScale(x2))
        .attr('stroke', color).attr('stroke-width', 1)
        .attr('stroke-dasharray', '2,3').attr('opacity', 0.6);
    };

    if (display.postTaxBudget) {
      dottedLeader(bundles.postTax.x1, bundles.postTax.x2, palette.postTax);
    }
    if (params.t1 > 0 && display.evBudget) {
      dottedLeader(bundles.hicksian.x1, bundles.hicksian.x2, palette.compensated);
    }

    const drawBundle = (x1: number, x2: number, color: string, label: string, dx = 10, dy = -10) => {
      svg.append('circle')
        .attr('cx', xScale(x1))
        .attr('cy', yScale(x2))
        .attr('r', 5)
        .attr('fill', color)
        .attr('stroke', 'white')
        .attr('stroke-width', 1.5);
      if (display.labels) {
        svg.append('text')
          .attr('x', xScale(x1) + dx)
          .attr('y', yScale(x2) + dy)
          .style('font-size', typography.bundleLabel.fontSize)
          .style('font-weight', typography.bundleLabel.fontWeight as number)
          .attr('fill', color)
          .text(label);
      }
    };

    if (display.preTaxBudget) {
      drawBundle(bundles.preTax.x1, bundles.preTax.x2, palette.preTax, 'A', 10, -8);
    }
    if (params.t1 > 0 && display.postTaxBudget) {
      drawBundle(bundles.postTax.x1, bundles.postTax.x2, palette.postTax, 'Ã', -18, -8);
    }

    // Substitution / income effect arrows
    if (params.t1 > 0 && display.slutskyArrows) {
      const arrowY = height - 18;

      svg.append('defs').append('marker')
        .attr('id', 'arrow-sub')
        .attr('markerWidth', 10).attr('markerHeight', 10)
        .attr('refX', 9).attr('refY', 3)
        .attr('orient', 'auto')
        .append('polygon')
        .attr('points', '0 0, 10 3, 0 6')
        .attr('fill', palette.substitution);

      svg.append('defs').append('marker')
        .attr('id', 'arrow-inc')
        .attr('markerWidth', 10).attr('markerHeight', 10)
        .attr('refX', 9).attr('refY', 3)
        .attr('orient', 'auto')
        .append('polygon')
        .attr('points', '0 0, 10 3, 0 6')
        .attr('fill', palette.income);

      svg.append('line')
        .attr('x1', xScale(bundles.postTax.x1))
        .attr('y1', arrowY)
        .attr('x2', xScale(bundles.hicksian.x1))
        .attr('y2', arrowY)
        .attr('stroke', palette.substitution)
        .attr('stroke-width', 2)
        .attr('marker-end', 'url(#arrow-sub)');

      svg.append('line')
        .attr('x1', xScale(bundles.hicksian.x1))
        .attr('y1', arrowY - 14)
        .attr('x2', xScale(bundles.preTax.x1))
        .attr('y2', arrowY - 14)
        .attr('stroke', palette.income)
        .attr('stroke-width', 2)
        .attr('marker-end', 'url(#arrow-inc)');
    }
  }, [params, bundles, budgetLines, preTaxUtility, postTaxUtility, display]);

  return (
    <div style={{ padding: '4px 10px 0 10px' }}>
      <h3 style={{
        fontSize: typography.title.fontSize,
        fontWeight: typography.title.fontWeight as number,
        color: palette.text,
        margin: '6px 0 8px 0',
        textAlign: 'center',
      }}>
        Goods space (x₁, x₂)
      </h3>
      <svg ref={svgRef} style={{ display: 'block', margin: '0 auto' }}></svg>
    </div>
  );
};

export default GoodsSpaceViz;
