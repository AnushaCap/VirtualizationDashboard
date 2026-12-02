
import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import type { RevenueData } from "../../types/chart.types";
import { useResizeObserver } from "../../types/hooks/useResizeObserver";
import ChartState from "../common/ChartState";

interface LineChartProps {
  data: RevenueData[];
}

interface ParsedRevenueData {
  date: Date;
  revenue: number;
}

interface TooltipPosition {
  x: number;
  y: number;
}

function LineChart({ data }: LineChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { containerRef, width, height } = useResizeObserver<HTMLDivElement>();
  const [activePoint, setActivePoint] = useState<ParsedRevenueData | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition | null>(null);

  const parsedData = useMemo(() => {
    return data.flatMap((item) => {
      const date = d3.isoParse(item.date);
      if (!date || !Number.isFinite(item.revenue)) {
        return [];
      }

      return [{
        date,
        revenue: item.revenue
      }];
    });
  }, [data]);

   const hasValidData = parsedData.length > 0;

  useEffect(() => {
    console.log("Active point changed:", activePoint);
  if (!svgRef.current) return;

  d3.select(svgRef.current)
    .selectAll<SVGCircleElement, ParsedRevenueData>(
      "circle.data-point"
    )
    .attr("r", d =>
      activePoint?.date.getTime() === d.date.getTime()
        ? 6
        : 4
    );
}, [activePoint]);

  useEffect(() => {
    if (!svgRef.current || width <= 0 || parsedData.length === 0) {
      return;
    }

    const margin = {
      top: 20,
      right: 25,
      bottom: 45,
      left: 55
    };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

    const chart = svg.selectAll<SVGGElement, null>(".chart-root")
      .data([null])
      .join("g")
      .attr("class", "chart-root")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top})`
      );

    const dateExtent = d3.extent(parsedData, d => d.date);

    if (!dateExtent[0] || !dateExtent[1]) return;

    const xScale = d3.scaleTime()
      .domain(dateExtent)
      .range([0, innerWidth]);

    const maxRevenue = d3.max(
      parsedData,
      d => d.revenue
    ) ?? 0;

    const yScale = d3.scaleLinear()
      .domain([0, maxRevenue])
      .nice()
      .range([innerHeight, 0]);

    const gridlines = d3.axisLeft(yScale)
      .ticks(5)
      .tickSize(-innerWidth)
      .tickFormat(() => "");

    chart.selectAll<SVGGElement, null>(".gridlines")
      .data([null])
      .join("g")
      .attr("class", "gridlines")
      .call(gridlines)
      .call(g => {
        g.select(".domain").remove();

        g.selectAll("line")
          .attr("stroke", "#e2e8f0")
          .attr("stroke-dasharray", "3,3");
      });

    // 6. X-axis
    const xAxis = d3.axisBottom(xScale)
      .ticks(d3.timeMonth.every(1) ?? 5)
      .tickFormat(d3.timeFormat("%b") as (date: Date | d3.NumberValue) => string);

    chart.selectAll<SVGGElement, null>(".x-axis")
      .data([null])
      .join("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(xAxis);

    // 7. Y-axis
    const yAxis = d3.axisLeft(yScale)
      .ticks(5);

    chart.selectAll<SVGGElement, null>(".y-axis")
      .data([null])
      .join("g")
      .attr("class", "y-axis")
      .call(yAxis);

    // 8. Generate line path
    const lineGenerator = d3.line<ParsedRevenueData>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.revenue))

    chart.selectAll<SVGPathElement, ParsedRevenueData[]>(".revenue-line")
      .data([parsedData])
      .join("path")
      .attr("class", "revenue-line")
      .attr("d", lineGenerator)
      .attr("fill", "none")
      .attr("stroke", "#2563eb")
      .attr("stroke-width", 2.5);

    // 9. Create data point markers
    chart.selectAll<SVGCircleElement, ParsedRevenueData>("circle.data-point")
      .data(parsedData, d => d.date.toISOString())
      .join("circle")
      .attr("class", "data-point")
      .attr("cx", d => xScale(d.date))
      .attr("cy", d => yScale(d.revenue))
      .attr("r", d => activePoint?.date.getTime() === d.date.getTime() ? 6 : 4)
      .attr("fill", "#2563eb")
      .attr("stroke", "white")
      .attr("stroke-width", 1.5)
      .attr("tabindex", 0)
      .attr("role", "button")
      .attr("aria-label", d =>
        `${d3.timeFormat("%B %Y")(d.date)}, revenue ${d.revenue} thousand US dollars`
      )
      .on("pointerenter.chart focus.chart", (_event, d) => {
  setActivePoint(d);

  setTooltipPosition({
    x: margin.left + xScale(d.date),
    y: margin.top + yScale(d.revenue)
  });
})
.on("pointerleave.chart", () => {
  setActivePoint(null);
  setTooltipPosition(null);
});

    // 10. Add axis labels
    chart.selectAll<SVGTextElement, null>(".x-label")
      .data([null])
      .join("text")
      .attr("class", "x-label")
      .attr("x", innerWidth / 2)
      .attr("y", innerHeight + 38)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("fill", "#64748b")
      .text("Month");

    chart.selectAll<SVGTextElement, null>(".y-label")
      .data([null])
      .join("text")
      .attr("class", "y-label")
      .attr("transform", "rotate(-90)")
      .attr("x", -innerHeight / 2)
      .attr("y", -42)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .attr("fill", "#64748b")
      .text("Revenue (USD thousands)");

    return () => {
      chart.selectAll("*").on(".chart", null);
    };

  }, [parsedData, width, height]);

  return (
    <div
      ref={containerRef}
      className="relative w-full"
    >
       <ChartState
      error={null}
      hasData={hasValidData}
      emptyMessage="No revenue data available"
    >
{activePoint && tooltipPosition && (
  <div
    className="absolute z-10 pointer-events-none
      -translate-x-1/2 -translate-y-full
      rounded-lg border border-slate-200
      bg-white px-3 py-2 shadow-lg"
    style={{
      left: tooltipPosition.x,
      top: tooltipPosition.y - 12
    }}
    role="status"
    aria-live="polite"
  >
    <p className="text-xs font-medium text-slate-500">
      {d3.timeFormat("%B %Y")(activePoint.date)}
    </p>

    <p className="text-sm font-bold text-slate-800">
      ${activePoint.revenue}K
    </p>
  </div>
)}

      <svg
        ref={svgRef}
        className="block w-full overflow-visible"
        aria-label="Monthly revenue line chart for 2025"
      />
      </ChartState>
    </div>
    
  );
}

export default LineChart;
