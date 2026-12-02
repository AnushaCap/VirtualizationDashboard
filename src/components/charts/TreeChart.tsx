
import { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import type { CompanyNode } from "../../types/chart.types";
import { useResizeObserver } from "../../types/hooks/useResizeObserver";

interface TreeChartProps {
  data: CompanyNode;
}

function TreeChart({ data }: TreeChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  const { containerRef, width, height } =
    useResizeObserver<HTMLDivElement>();

  const [collapsedNodes, setCollapsedNodes] =
    useState<Set<string>>(() => new Set());

  useEffect(() => {
    if (!svgRef.current || width <= 0) return;

    const margin = {
      top: 35,
      right: 100,
      bottom: 35,
      left: 50
    };

    const innerWidth = Math.max(100, width - margin.left - margin.right);
    const innerHeight = Math.max(150, height - margin.top - margin.bottom);

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

    const chart = svg.selectAll<SVGGElement, null>(".tree-root")
      .data([null])
      .join("g")
      .attr("class", "tree-root")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Build hierarchy
    const root = d3.hierarchy<CompanyNode>(
      data,
      d => collapsedNodes.has(d.name) ? undefined : d.children
    );

    // Calculate node positions
    const treeLayout = d3.tree<CompanyNode>()
      .size([innerHeight, innerWidth]);

    treeLayout(root);

    // Generate links between nodes
    const links = root.links();

    const linkGenerator = d3.linkHorizontal<
      d3.HierarchyPointLink<CompanyNode>,
      d3.HierarchyPointNode<CompanyNode>
    >()
      .x(d => d.y)
      .y(d => d.x);

    // Render links
    chart.selectAll<
      SVGPathElement,
      d3.HierarchyPointLink<CompanyNode>
    >(".tree-link")
      .data(links, d => `${d.source.data.name}-${d.target.data.name}`)
      .join("path")
      .attr("class", "tree-link")
      .attr("d", d =>
  linkGenerator(
    d as d3.HierarchyPointLink<CompanyNode>
  ) ?? ""
)
      .attr("fill", "none")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 2);

    // Render nodes
    const nodes = chart.selectAll<
      SVGGElement,
      d3.HierarchyPointNode<CompanyNode>
    >(".tree-node")
      .data(root.descendants(), d => d.data.name)
      .join("g")
      .attr("class", "tree-node")
      .attr("transform", d => `translate(${d.y},${d.x})`)
      .attr("tabindex", 0)
      .attr("role", "button")
    .attr("aria-expanded", d =>
  d.data.children
    ? String(!collapsedNodes.has(d.data.name))
    : null
)
      .attr("aria-label", d =>
        `${d.data.name}${d.data.children ? ", expandable branch" : ", leaf node"}`
      )
      .style("cursor", d =>
        d.data.children ? "pointer" : "default"
      );

    // Node circles
    nodes.selectAll<SVGCircleElement, d3.HierarchyPointNode<CompanyNode>>(
      "circle"
    )
      .data(d => [d])
      .join("circle")
      .attr("r", d => d.depth === 0 ? 8 : 6)
      .attr("fill", d =>
        d.data.children
          ? collapsedNodes.has(d.data.name)
            ? "#f59e0b"
            : "#2563eb"
          : "#16a34a"
      )
      .attr("stroke", "white")
      .attr("stroke-width", 2);

    // Node labels
    nodes.selectAll<SVGTextElement, d3.HierarchyPointNode<CompanyNode>>(
      "text"
    )
      .data(d => [d])
      .join("text")
      .attr("dy", "0.35em")
      .attr("x", d => d.children || collapsedNodes.has(d.data.name) ? -12 : 12)
      .attr("text-anchor", d =>
        d.children || collapsedNodes.has(d.data.name) ? "end" : "start"
      )
      .attr("font-size", "12px")
      .attr("font-weight", d => d.depth === 0 ? "700" : "500")
      .attr("fill", "#334155")
      .text(d => d.data.name);

    // Collapse / expand
    nodes
      .on("click.chart", (_event, d) => {
        if (!d.data.children) return;

        setCollapsedNodes(previous => {
          const next = new Set(previous);

          if (next.has(d.data.name)) {
            next.delete(d.data.name);
          } else {
            next.add(d.data.name);
          }

          return next;
        });
      })
      .on("keydown.chart", (event: KeyboardEvent, d) => {
        if (
          (event.key === "Enter" || event.key === " ") &&
          d.data.children
        ) {
          event.preventDefault();

          setCollapsedNodes(previous => {
            const next = new Set(previous);

            if (next.has(d.data.name)) {
              next.delete(d.data.name);
            } else {
              next.add(d.data.name);
            }

            return next;
          });
        }
      });

    return () => {
      chart.selectAll("*").on(".chart", null);
      chart.interrupt();
    };

  }, [data, width, height, collapsedNodes]);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto">
      <svg
        ref={svgRef}
        className="block min-w-full"
        role="img"
        aria-label="Expandable company organizational tree"
      />
    </div>
  );
}

export default TreeChart;
