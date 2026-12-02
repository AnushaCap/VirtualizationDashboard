
import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import type { SalesData } from "../../types/chart.types";
import { useResizeObserver } from "../../types/hooks/useResizeObserver";

interface BarChartProps {
  data: SalesData[];
}

interface BarTooltip {
  category: string;
  sales: number;
  x: number;
  y: number;
}

function BarChart({ data }: BarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { containerRef, width, height } =
    useResizeObserver<HTMLDivElement>();

  const [tooltip, setTooltip] = useState<BarTooltip | null>(null);

  const chartData = useMemo(() => data, [data]);

  useEffect(() => {
    if (!svgRef.current || width <= 0 || chartData.length === 0) return;

    const margin = { top: 25, right: 20, bottom: 65, left: 45 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

    const chart = svg.selectAll<SVGGElement, null>(".bar-root")
      .data([null])
      .join("g")
      .attr("class", "bar-root")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleBand<string>()
      .domain(chartData.map(d => d.category))
      .range([0, innerWidth])
      .padding(0.2);

    const maxSales = d3.max(chartData, d => d.sales) ?? 0;

    const yScale = d3.scaleLinear()
      .domain([0, maxSales])
      .nice()
      .range([innerHeight, 0]);

    // Horizontal gridlines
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
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .attr("transform", "rotate(-35)")
      .attr("text-anchor", "end")
      .attr("font-size", "10px");

    chart.selectAll<SVGGElement, null>(".y-axis")
      .data([null])
      .join("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(yScale).ticks(5));

    chart.selectAll<SVGRectElement, SalesData>(".bar")
      .data(chartData, d => d.category)
      .join(
        enter => enter.append("rect")
          .attr("class", "bar")
          .attr("x", d => xScale(d.category) ?? 0)
          .attr("y", innerHeight)
          .attr("width", xScale.bandwidth())
          .attr("height", 0)
          .attr("fill", "#3984c6")
          .call(enter => enter.transition()
            .duration(700)
            .attr("y", d => yScale(d.sales))
            .attr("height", d => innerHeight - yScale(d.sales))
          ),
        update => update,
        exit => exit.transition().duration(200).remove()
      )
      .attr("x", d => xScale(d.category) ?? 0)
      .attr("width", xScale.bandwidth())
      .attr("tabindex", 0)
      .attr("role", "img")
      .attr("aria-label", d => `${d.category}: ${d.sales} units`)
      .on("pointerenter.chart focus.chart click.chart", (_event, d) => {
  const tooltipX =
    margin.left +
    (xScale(d.category) ?? 0) +
    xScale.bandwidth() / 2;

  const tooltipY =
    margin.top +
    yScale(d.sales);

  setTooltip({
    category: d.category,
    sales: d.sales,
    x: tooltipX,
    y: tooltipY
  });

  d3.select(_event.currentTarget as SVGRectElement)
    .attr("fill", "#1d4ed8");
})
      .on("pointerleave.chart blur.chart", event => {
        setTooltip(null);

        d3.select(event.currentTarget as SVGRectElement)
          .attr("fill", "#3984c6");
      });

    // Value labels
    chart.selectAll<SVGTextElement, SalesData>(".bar-label")
      .data(chartData, d => d.category)
      .join("text")
      .attr("class", "bar-label")
      .attr("x", d => (xScale(d.category) ?? 0) + xScale.bandwidth() / 2)
      .attr("y", d => yScale(d.sales) - 7)
      .attr("text-anchor", "middle")
      .attr("font-size", "10px")
      .attr("fill", "#475569")
      .text(d => d.sales);

    return () => {
      chart.selectAll("*").on(".chart", null);
      chart.interrupt();
      chart.selectAll("*").interrupt();
    };

  }, [chartData, width, height]);

  return (
    <div ref={containerRef} className="relative w-full">
      {tooltip && (
        <div
          className="absolute z-10 pointer-events-none rounded-lg border bg-white px-3 py-2 shadow-lg"
          style={{
            left: tooltip.x,
            top: tooltip.y - 45,
            transform: "translateX(-50%)"
          }}
        >
          <p className="text-xs text-slate-500">{tooltip.category}</p>
          <p className="text-sm font-bold text-slate-800">
            {tooltip.sales} units
          </p>
        </div>
      )}

      <svg
        ref={svgRef}
        className="block w-full overflow-visible"
        role="img"
        aria-label="Sales by product category bar chart"
      />
    </div>
  );
}

export default BarChart;
