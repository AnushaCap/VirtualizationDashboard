
import { Suspense, type ReactNode } from "react";

interface ChartLoaderProps {
  children: ReactNode;
}

function ChartLoader({ children }: ChartLoaderProps) {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-[320px] items-center justify-center"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-col items-center gap-3">
            <div
              className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"
              aria-hidden="true"
            />
            <p className="text-sm text-slate-500">
              Loading chart...
            </p>
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export default ChartLoader;
