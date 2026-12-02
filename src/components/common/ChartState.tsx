
import type { ReactNode } from "react";

interface ChartStateProps {
  hasData: boolean;
  isLoading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  children: ReactNode;
}

function ChartState({
  hasData,
  isLoading = false,
  error = null,
  emptyMessage = "No data available",
  children
}: ChartStateProps) {

  if (isLoading) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm text-slate-500">
          Loading chart data...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex min-h-[320px] flex-col items-center justify-center gap-2"
        role="alert"
      >
        <p className="font-medium text-red-600">
          Unable to load chart
        </p>
        <p className="text-sm text-slate-500">
          {error}
        </p>
      </div>
    );
  }

  if (!hasData) {
    return (
      <div
        className="flex min-h-[320px] flex-col items-center justify-center gap-2"
        role="status"
        aria-live="polite"
      >
        <span className="text-3xl text-slate-300" aria-hidden="true">
          ∅
        </span>
        <p className="text-sm font-medium text-slate-500">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

export default ChartState;
