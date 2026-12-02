
import { Suspense, lazy } from "react";
import DashboardHeader from "./components/DashboardLayout/DashboardHeader";
import ChartPanel from "./components/DashboardLayout/ChartPanel";
import revenueData from "./mockData/revenue.json";
import salesData from "./mockData/sales.json";
import trafficData from "./mockData/traffic.json";
import campaignData from "./mockData/campaigns.json";
import treeData from "./mockData/company.json";
import ErrorBoundary from "./components/common/ErrorBoundary";
import ChartLoader from "./components/common/ChartLoader";
import LoadingFallBack from "./components/common/LoadingFallBack";

const LineChart = lazy(
  () => import("./components/charts/LineChart")
);

const BarChart = lazy(
  () => import("./components/charts/BarChart")
);

const DonutChart = lazy(
  () => import("./components/charts/DonutChar")
);

const ScatterPlot = lazy(
  () => import("./components/charts/ScatterPlot")
);

const TreeChart = lazy(
  () => import("./components/charts/TreeChart")
);

function App() {
  return (
    <div className="min-h-screen bg-slate-50">

      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          <ErrorBoundary>
            <Suspense fallback={<LoadingFallBack />}>
              <ChartPanel
                title="Monthly Revenue Trend"
                description="Monthly revenue performance for 2025"
              >
                <ChartLoader>
                  <LineChart data={revenueData} />
                </ChartLoader>

              </ChartPanel>
            </Suspense>

          </ErrorBoundary>

          <ErrorBoundary>
            <Suspense fallback={<LoadingFallBack />}>
              <ChartPanel
                title="Monthly Revenue Trend When no Data Avalable"
                description="Monthly revenue performance with No Data"
              >
                <ChartLoader>
                  <LineChart data={[]} />
                </ChartLoader>
              </ChartPanel>
            </Suspense>

          </ErrorBoundary>
          <ErrorBoundary>
            <Suspense fallback={<LoadingFallBack />}>
              <ChartPanel
                title="Sales by Product Category"
                description="Sales distribution across product categories"
              >
                <BarChart data={salesData} />
              </ChartPanel>
            </Suspense>
          </ErrorBoundary>
          {/* <ErrorBoundary>
            <Suspense fallback={<LoadingFallBack />}>
              <ChartPanel
                title="Sales by Product Category"
                description="Sales distribution Error across product categories"
              >
                <ChartLoader>
                  <BarChart />
                </ChartLoader>

              </ChartPanel>
            </Suspense>
          </ErrorBoundary> */}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

          <ChartPanel
            title="Website Traffic Sources"
            description="Traffic contribution by acquisition channel"
          >
            <ChartLoader>
              <DonutChart data={trafficData} />
            </ChartLoader>

          </ChartPanel>

          <ChartPanel
            title="Advertising Spend vs Revenue"
            description="Campaign performance across acquisition channels"
          >
            <ChartLoader>
              <ScatterPlot data={campaignData} />
            </ChartLoader>

          </ChartPanel>

        </div>
        <div className="grid grid-cols-1 gap-6">

          <ChartPanel
            title="Company Structure"
            description="Interactive organizational hierarchy"
          >
            <ChartLoader>
              <TreeChart data={treeData} />
            </ChartLoader>

          </ChartPanel>

        </div>

      </main>
    </div>
  );
}

export default App;
