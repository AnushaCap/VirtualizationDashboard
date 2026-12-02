
import type { ReactNode } from "react";

interface ChartPanelProps {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}

function ChartPanel({
  title,
  description,
  children,
  className = ""
}: ChartPanelProps) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${className}`}
      aria-label={title}
    >
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-800">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="min-w-0 w-full">
        {children}
      </div>
    </section>
  );
}

export default ChartPanel;
