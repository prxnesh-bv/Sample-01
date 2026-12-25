export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-semibold text-slate-800">InsuranceIQ Motor</p>
          <p className="mt-0.5 text-slate-500">
            Smart motor insurance comparison, add-on planning, and policy management companion.
          </p>
        </div>
        <p className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-900">
          Note: Plan data shown is sample/demo data for a college project.
        </p>
      </div>
    </footer>
  )
}
