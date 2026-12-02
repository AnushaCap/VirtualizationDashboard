
import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import type { CampaignData } from "../../types/chart.types";
import { useResizeObserver } from "../../types/hooks/useResizeObserver";

interface ScatterPlotProps {
  data: CampaignData[];
}

interface ScatterTooltip {
  id: string;
  adSpend: number;
  revenue: number;
  channel: string;
  x: number;
  y: number;
}

function ScatterPlot({ data }: ScatterPlotProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { containerRef, width, height } =
    useResizeObserver<HTMLDivElement>();

  const [tooltip, setTooltip] =
    useState<ScatterTooltip | null>(null);

  const channels = useMemo(
    () => Array.from(new Set(data.map(d => d.channel))),
    [data]
  );

  const colorScale = useMemo(
    () => d3.scaleOrdinal<string>()
      .domain(channels)
      .range(d3.schemeTableau10),
    [channels]
  );

  useEffect(() => {
    if (!svgRef.current || width <= 0 || data.length === 0) return;

    const margin = { top: 20, right: 25, bottom: 55, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

    const chart = svg.selectAll<SVGGElement, null>(".scatter-root")
      .data([null])
      .join("g")
      .attr("class", "scatter-root")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const xMax = d3.max(data, d => d.adSpend) ?? 0;
    const yMax = d3.max(data, d => d.revenue) ?? 0;

    const xScale = d3.scaleLinear()
      .domain([0, xMax * 1.1])
      .nice()
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([0, yMax * 1.1])
      .nice()
      .range([innerHeight, 0]);

    // Gridlines
    chart.selectAll<SVGGElement, null>(".gridlines")
      .data([null])
      .join("g")
      .attr("class", "gridlines")
      .call(
        d3.axisLeft(yScale)
          .ticks(5)
          .tickSize(-innerWidth)
          .tickFormat(() => "")
      )
      .call(g => {
        g.select(".domain").remove();
        g.selectAll("line")
          .attr("stroke", "#e2e8f0")
          .attr("stroke-dasharray", "3,3");
      });

    // X-axis
    chart.selectAll<SVGGElement, null>(".x-axis")
      .data([null])
      .join("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale));

    // Y-axis
    chart.selectAll<SVGGElement, null>(".y-axis")
      .data([null])
      .join("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(yScale));

    // X-axis label
    chart.selectAll<SVGTextElement, null>(".x-label")
      .data([null])
      .join("text")
      .attr("class", "x-label")
      .attr("x", innerWidth / 2)
      .attr("y", innerHeight + 43)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("fill", "#64748b")
      .text("Advertising Spend (USD thousands)");

    // Y-axis label
    chart.selectAll<SVGTextElement, null>(".y-label")
      .data([null])
      .join("text")
      .attr("class", "y-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerHeight / 2)
      .attr("y", -45)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("fill", "#64748b")
      .text("Revenue (USD thousands)");

    // Campaign points
    chart.selectAll<SVGCircleElement, CampaignData>(".campaign-point")
      .data(data, d => d.id)
      .join("circle")
      .attr("class", "campaign-point")
      .attr("cx", d => xScale(d.adSpend))
      .attr("cy", d => yScale(d.revenue))
      .attr("r", 5)
      .attr("fill", d => colorScale(d.channel))
      .attr("stroke", "white")
      .attr("stroke-width", 1.5)
      .attr("tabindex", 0)
      .attr("role", "img")
      .attr("aria-label", d =>
        `Campaign ${d.id}, advertising spend ${d.adSpend}, revenue ${d.revenue}, channel ${d.channel}`
      )
      .on("pointerenter.chart focus.chart", (event, d) => {
        const x = margin.left + xScale(d.adSpend);
const y = margin.top + yScale(d.revenue);

       setTooltip({
  id: d.id,
  adSpend: d.adSpend,
  revenue: d.revenue,
  channel: d.channel,
  x,
  y
});
        d3.select(event.currentTarget as SVGPathElement).attr("r", 8);
      })
      .on("pointerleave.chart blur.chart", event => {
        setTooltip(null);
        d3.select(event.currentTarget as SVGPathElement).attr("r", 5);
      });

    return () => {
      chart.selectAll("*").on(".chart", null);
      chart.interrupt();
    };

  }, [data, width, height, colorScale]);

  return (
    <div ref={containerRef} className="relative w-full">
      {tooltip && (
        <div
          className="absolute z-10 pointer-events-none rounded-lg border bg-white px-3 py-2 shadow-lg"
          style={{
            left: tooltip.x,
            top: tooltip.y - 85,
            transform: "translateX(-50%)"
          }}
        >
          <p className="text-xs font-semibold text-slate-500">
            {tooltip.id}
          </p>
          <p className="text-sm text-slate-700">
            Ad Spend: ${tooltip.adSpend}K
          </p>
          <p className="text-sm text-slate-700">
            Revenue: ${tooltip.revenue}K
          </p>
          <p className="text-xs text-slate-500">
            Channel: {tooltip.channel}
          </p>
        </div>
      )}

      <svg
        ref={svgRef}
        className="block w-full overflow-visible"
        role="img"
        aria-label="Advertising spend versus revenue scatter plot"
      />

      <div className="mt-3 flex flex-wrap justify-center gap-4">
        {channels.map(channel => (
          <div key={channel} className="flex items-center gap-2 text-xs text-slate-600">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: colorScale(channel) }}
            />
            {channel}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ScatterPlot;
