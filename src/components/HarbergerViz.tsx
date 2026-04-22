// Harberger Formula Visualization - DWL vs Tax Rate

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { EconomicParams } from '../types';
import { calculateWelfare } from '../utils/economics';
import { palette, typography } from '../theme';

interface HarbergerVizProps {
  params: EconomicParams;
  currentDWL: number;
  currentTax: number;
}

const HarbergerViz: React.FC<HarbergerVizProps> = ({ params, currentDWL, currentTax }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  
  useEffect(() => {
    if (!svgRef.current) return;
    
    const margin = { top: 40, right: 60, bottom: 60, left: 70 };
    const width = 600 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
    
    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();
    
    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);
    
    // Generate DWL curve by varying tax rate
    const taxRates: number[] = [];
    const dwlValues: number[] = [];
    const revenueValues: number[] = [];
    
    const numPoints = 100;
    const maxTax = 3;
    
    for (let i = 0; i <= numPoints; i++) {
      const t = (i / numPoints) * maxTax;
      const testParams = { ...params, t1: t };
      const welfare = calculateWelfare(testParams);
      
      taxRates.push(t);
      dwlValues.push(welfare.DWL);
      revenueValues.push(welfare.R);
    }
    
    // Calculate scales
    const maxDWL = Math.max(...dwlValues, currentDWL * 1.2);
    const maxRevenue = Math.max(...revenueValues);
    
    const xScale = d3.scaleLinear()
      .domain([0, maxTax])
      .range([0, width]);
    
    const yScale = d3.scaleLinear()
      .domain([0, Math.max(maxDWL, maxRevenue)])
      .range([height, 0]);
    
    // Add axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(10);
    
    const yAxis = d3.axisLeft(yScale)
      .ticks(8);
    
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis)
      .append('text')
      .attr('x', width / 2)
      .attr('y', 45)
      .attr('fill', 'black')
      .style('font-size', '14px')
      .text('Tax Rate (t₁)');
    
    svg.append('g')
      .call(yAxis)
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -50)
      .attr('fill', 'black')
      .style('font-size', '14px')
      .text('Welfare Loss / Revenue');
    
    // Create line generators
    const dwlLine = d3.line<number>()
      .x((_d, i) => xScale(taxRates[i]))
      .y(d => yScale(d))
      .curve(d3.curveNatural);
    
    const revenueLine = d3.line<number>()
      .x((_d, i) => xScale(taxRates[i]))
      .y(d => yScale(d))
      .curve(d3.curveNatural);
    
    // Revenue curve
    svg.append('path')
      .datum(revenueValues)
      .attr('d', revenueLine)
      .attr('fill', 'none')
      .attr('stroke', palette.revenue)
      .attr('stroke-width', 2.5);

    svg.append('text')
      .attr('x', xScale(maxTax) - 60)
      .attr('y', yScale(revenueValues[revenueValues.length - 1]) - 10)
      .style('font-size', typography.annotation.fontSize)
      .attr('fill', palette.revenue)
      .style('font-weight', typography.annotation.fontWeight as number)
      .text('Revenue R(t₁)');

    // DWL curve
    svg.append('path')
      .datum(dwlValues)
      .attr('d', dwlLine)
      .attr('fill', 'none')
      .attr('stroke', palette.dwl)
      .attr('stroke-width', 3);

    svg.append('text')
      .attr('x', xScale(maxTax) - 80)
      .attr('y', yScale(dwlValues[dwlValues.length - 1]) + 20)
      .style('font-size', typography.annotation.fontSize)
      .attr('fill', palette.dwl)
      .style('font-weight', typography.annotation.fontWeight as number)
      .text('DWL(t₁)');

    // Current position marker
    svg.append('line')
      .attr('x1', xScale(currentTax))
      .attr('y1', 0)
      .attr('x2', xScale(currentTax))
      .attr('y2', height)
      .attr('stroke', palette.postTax)
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,5');

    svg.append('circle')
      .attr('cx', xScale(currentTax))
      .attr('cy', yScale(currentDWL))
      .attr('r', 6)
      .attr('fill', palette.postTax)
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    svg.append('text')
      .attr('x', xScale(currentTax) + 10)
      .attr('y', yScale(currentDWL) - 10)
      .style('font-size', typography.annotation.fontSize)
      .attr('fill', palette.postTax)
      .style('font-weight', typography.annotation.fontWeight as number)
      .text(`Current: t=${currentTax.toFixed(2)}`);
    
    // Add reference line showing quadratic relationship
    // DWL ≈ k·t² where k is determined by elasticity
    if (currentTax > 0.1) {
      const k = currentDWL / (currentTax * currentTax);
      const quadraticValues = taxRates.map(t => k * t * t);
      
      svg.append('path')
        .datum(quadraticValues)
        .attr('d', dwlLine)
        .attr('fill', 'none')
        .attr('stroke', palette.income)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '8,4')
        .attr('opacity', 0.6);

      svg.append('text')
        .attr('x', xScale(maxTax * 0.6))
        .attr('y', yScale(k * (maxTax * 0.6) * (maxTax * 0.6)) - 10)
        .style('font-size', typography.tickLabel.fontSize)
        .attr('fill', palette.income)
        .style('font-style', 'italic')
        .text('≈ k·t₁² (quadratic)');
    }
    
    // Title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', -20)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .text('Harberger Formula: DWL(t₁) = -½t₁²|ε¹¹ᶜ|(x₁ᶜ/q₁)');
    
    // Add grid lines
    svg.append('g')
      .attr('class', 'grid')
      .attr('opacity', 0.1)
      .call(d3.axisLeft(yScale)
        .tickSize(-width)
        .tickFormat(() => '')
      );
    
  }, [params, currentDWL, currentTax]);
  
  return (
    <div style={{ padding: '20px' }}>
      <svg ref={svgRef}></svg>
      <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '6px' }}>
        <p style={{ fontSize: '13px', lineHeight: '1.6', margin: '5px 0', color: '#333' }}>
          <strong>Key Insight:</strong> DWL grows <strong>quadratically</strong> with the tax rate (red curve).
          Doubling the tax <strong>quadruples</strong> the deadweight loss!
        </p>
        <p style={{ fontSize: '13px', lineHeight: '1.6', margin: '5px 0', color: '#333' }}>
          <strong>Implication:</strong> Low taxes on many goods create less DWL than high taxes on few goods.
        </p>
      </div>
    </div>
  );
};

export default HarbergerViz;

