
import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import type { TrafficData } from "../../types/chart.types";
import { useResizeObserver } from "../../types/hooks/useResizeObserver";
import ChartState from "../common/ChartState";

interface DonutChartProps {
  data: TrafficData[];
}

interface DonutTooltip {
  category: string;
  value: number;
  percentage: number;
  x: number;
  y: number;
}

function DonutChart({ data }: DonutChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { containerRef, width, height } =
    useResizeObserver<HTMLDivElement>();

  const [tooltip, setTooltip] = useState<DonutTooltip | null>(null);

  const total = useMemo(
    () => d3.sum(data, d => d.value),
    [data]
  );

  const colorScale = useMemo(
  () =>
    d3.scaleOrdinal<string>()
      .domain(data.map(item => item.category))
      .range(d3.schemeTableau10),
  [data]
);

const hasValidData = useMemo(
  () =>
    data.length > 0 &&
    data.every(
      item =>
        item.category.trim().length > 0 &&
        Number.isFinite(item.value) &&
        item.value >= 0
    ) &&
    total > 0,
  [data, total]
);

  useEffect(() => {
    if (!svgRef.current || width <= 0 || data.length === 0) return;

    const size = Math.min(width, height);
    const radius = size / 2 - 12;

    const innerRadius = radius * 0.58;

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

    const chart = svg.selectAll<SVGGElement, null>(".donut-root")
      .data([null])
      .join("g")
      .attr("class", "donut-root")
      .attr("transform", `translate(${width / 2},${height / 2})`);

    const pieGenerator = d3.pie<TrafficData>()
      .sort(null)
      .value(d => d.value);

    const arcGenerator = d3.arc<d3.PieArcDatum<TrafficData>>()
      .innerRadius(innerRadius)
      .outerRadius(radius)
      .padAngle(0.015)
      .cornerRadius(3);

    const arcs = pieGenerator(data);

   chart.selectAll<SVGPathElement, d3.PieArcDatum<TrafficData>>(".donut-segment")
      .data(arcs, d => d.data.category)
      .join("path")
      .attr("class", "donut-segment")
      .attr("d", arcGenerator)
      .attr("fill", d => colorScale(d.data.category))
      .attr("stroke", "white")
      .attr("stroke-width", 2)
      .attr("tabindex", 0)
      .attr("role", "button")
      .style("outline", "none")
      .attr("aria-label", d =>
        `${d.data.category}: ${d.data.value}, ${((d.data.value / total) * 100).toFixed(1)} percent`
      )
      .on("pointerenter.chart focus.chart", (event, d) => {
        const [arcX, arcY] = arcGenerator.centroid(d);

const x = width / 2 + arcX;
const y = height / 2 + arcY;

        setTooltip({
          category: d.data.category,
          value: d.data.value,
          percentage: (d.data.value / total) * 100,
          x,
          y
        });

        d3.select(event.currentTarget as SVGPathElement)
          .attr("stroke", "#334155")
          .attr("stroke-width", 3);
      })
      .on("pointerleave.chart blur.chart", event => {
        setTooltip(null);

        d3.select(event.currentTarget as SVGPathElement)
          .attr("stroke", "white")
          .attr("stroke-width", 2);
      });

    // Percentage labels on segments
    chart.selectAll<SVGTextElement, d3.PieArcDatum<TrafficData>>(
      ".donut-label"
    )
      .data(arcs, d => d.data.category)
      .join("text")
      .attr("class", "donut-label")
      .attr("transform", d => `translate(${arcGenerator.centroid(d)})`)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "600")
      .attr("fill", "#1e293b")
      .text(d => `${((d.data.value / total) * 100).toFixed(0)}%`);

    // Center text
    chart.selectAll<SVGTextElement, null>(".center-title")
      .data([null])
      .join("text")
      .attr("class", "center-title")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("font-size", "15px")
      .attr("font-weight", "600")
      .attr("fill", "#334155")
      .text("Traffic");

    return () => {
      chart.selectAll("*").on(".chart", null);
      chart.interrupt();
    };

  }, [data, total, width, height]);

  return (
    <div className="w-full">
      <div ref={containerRef} className="relative w-full">
        <ChartState
  hasData={hasValidData}
  emptyMessage="No traffic data available"
>
        {tooltip && (
          <div
            className="absolute z-10 pointer-events-none rounded-lg border bg-white px-3 py-2 shadow-lg"
            style={{
              left: tooltip.x,
              top: tooltip.y - 65,
              transform: "translateX(-50%)"
            }}
          >
            <p className="text-xs text-slate-500">
              {tooltip.category}
            </p>
            <p className="text-sm font-bold text-slate-800">
              {tooltip.value} ({tooltip.percentage.toFixed(1)}%)
            </p>
          </div>
        )}

        <svg
          ref={svgRef}
          className="mx-auto block overflow-visible"
          role="img"
          aria-label="Website traffic sources donut chart"
        />
        </ChartState>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2">
        {data.map(item => (
  <div key={item.category} className="flex items-center gap-2">
    <span
      className="h-3 w-3 rounded-sm"
      style={{ backgroundColor: colorScale(item.category) }}
    />
    {item.category}
  </div>
))}
      </div>
    
    </div>
    
  );
}

export default DonutChart;
