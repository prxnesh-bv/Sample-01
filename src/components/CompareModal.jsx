import { useEffect } from 'react'
import { addonOptions } from '../data/plans'

const inrFormatter = new Intl.NumberFormat('en-IN')

function formatRupees(amount) {
  return `₹${inrFormatter.format(amount)}`
}

function formatIdvRange(min, max) {
  if (!min && !max) return 'Not applicable (Third-Party)'
  return `${formatRupees(min)} – ${formatRupees(max)}`
}

function BestBadge() {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-900 ring-1 ring-teal-600/25">
      Best
    </span>
  )
}

export default function CompareModal({ plans, onRemovePlan, onClose }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!plans || plans.length === 0) return null

  const lowestPremium = Math.min(...plans.map((p) => p.annualPremium))
  const highestCsr = Math.max(...plans.map((p) => p.claimSettlementRatio))
  const highestGarages = Math.max(...plans.map((p) => p.cashlessGarages))

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#0f2942] px-5 py-4 text-white sm:px-6">
          <div>
            <h2 id="compare-modal-title" className="text-lg font-bold sm:text-xl">
              Side-by-Side Plan Comparison
            </h2>
            <p className="mt-0.5 text-xs text-teal-200">
              Sample/demo data for a college project &bull; Comparing {plans.length}{' '}
              {plans.length === 1 ? 'plan' : 'plans'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            Close &times;
          </button>
        </div>

        {/* Scrollable Table Container */}
        <div className="overflow-auto p-4 sm:p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="w-48 p-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    Feature / Metric
                  </th>
                  {plans.map((plan) => (
                    <th key={plan.id} className="min-w-[200px] p-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase">
                            {plan.insurer}
                          </p>
                          <p className="mt-0.5 text-base font-bold text-slate-900">
                            {plan.planName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemovePlan(plan.id)}
                          aria-label={`Remove ${plan.planName} from comparison`}
                          className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                    Insurer
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="p-4 font-semibold text-slate-900">
                      {plan.insurer}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                    Plan Type
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="p-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                          plan.planType === 'Comprehensive'
                            ? 'bg-teal-50 text-teal-800 ring-teal-600/25'
                            : 'bg-slate-100 text-slate-700 ring-slate-300'
                        }`}
                      >
                        {plan.planType}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                    Annual Premium
                  </th>
                  {plans.map((plan) => {
                    const isBest = plan.annualPremium === lowestPremium
                    return (
                      <td
                        key={plan.id}
                        className={`p-4 font-bold ${isBest ? 'bg-teal-50/40 text-[#0f2942]' : 'text-slate-900'}`}
                      >
                        {formatRupees(plan.annualPremium)}/year
                        {isBest && <BestBadge />}
                      </td>
                    )
                  })}
                </tr>

                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                    IDV Range
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="p-4 text-slate-800">
                      {formatIdvRange(plan.idvMin, plan.idvMax)}
                    </td>
                  ))}
                </tr>

                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                    Claim Settlement Ratio
                  </th>
                  {plans.map((plan) => {
                    const isBest = plan.claimSettlementRatio === highestCsr
                    return (
                      <td
                        key={plan.id}
                        className={`p-4 font-bold ${isBest ? 'bg-teal-50/40 text-teal-800' : 'text-slate-900'}`}
                      >
                        {plan.claimSettlementRatio}%{isBest && <BestBadge />}
                      </td>
                    )
                  })}
                </tr>

                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                    Cashless Garages
                  </th>
                  {plans.map((plan) => {
                    const isBest = plan.cashlessGarages === highestGarages
                    return (
                      <td
                        key={plan.id}
                        className={`p-4 font-bold ${isBest ? 'bg-teal-50/40 text-teal-800' : 'text-slate-900'}`}
                      >
                        {inrFormatter.format(plan.cashlessGarages)}
                        {isBest && <BestBadge />}
                      </td>
                    )
                  })}
                </tr>

                {/* Add-ons */}
                {addonOptions.map((addon) => (
                  <tr key={addon.key}>
                    <th scope="row" className="bg-slate-50/60 p-4 font-medium text-slate-700">
                      {addon.name}
                    </th>
                    {plans.map((plan) => {
                      const included = plan.addons.includes(addon.key)
                      return (
                        <td key={plan.id} className="p-4">
                          {included ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700">
                              <span aria-hidden="true">&#10003;</span> Included
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-slate-400">
                              <span aria-hidden="true">&#10005;</span> Not included
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}

                {/* Key Features */}
                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 align-top font-medium text-slate-700">
                    Key Features
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="p-4 align-top">
                      <ul className="list-inside list-disc space-y-1 text-xs leading-relaxed text-slate-700">
                        {plan.features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>

                {/* Best For */}
                <tr>
                  <th scope="row" className="bg-slate-50/60 p-4 align-top font-medium text-slate-700">
                    Best For
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="p-4 align-top text-xs leading-relaxed text-slate-700">
                      {plan.bestFor}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          <p className="text-xs text-slate-500">
            Note: All figures are sample/demo data for a college project.
          </p>
          <button type="button" onClick={onClose} className="btn-secondary">
            Back to Plans
          </button>
        </div>
      </div>
    </div>
  )
}
