
interface DashboardHeaderProps {
  title?: string;
  description?: string;
}

function DashboardHeader({
    title = "Analytics Dashboard",description =  "Data visualizations Dashboard."
}: DashboardHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-1 py-1 sm:flex-row sm:justify-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
