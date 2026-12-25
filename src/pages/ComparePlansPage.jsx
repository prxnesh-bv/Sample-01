import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import CompareModal from '../components/CompareModal'
import { addonOptions, plans } from '../data/plans'

const STORAGE_KEY = 'insuranceiq_vehicle_details'
const ADDON_NAME_MAP = Object.fromEntries(addonOptions.map((item) => [item.key, item.name]))
const inrFormatter = new Intl.NumberFormat('en-IN')

const MIN_PREMIUM = Math.min(...plans.map((p) => p.annualPremium))
const MAX_PREMIUM = Math.max(...plans.map((p) => p.annualPremium))
const MIN_CSR = 80
const MAX_CSR = 100
const PLAN_TYPES = ['All', 'Comprehensive', 'Third-Party']
const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'premium-asc', label: 'Premium: Low to High' },
  { value: 'premium-desc', label: 'Premium: High to Low' },
  { value: 'csr-desc', label: 'Claim Settlement Ratio: High to Low' },
  { value: 'garages-desc', label: 'Cashless Garages: High to Low' },
]

function formatRupees(amount) {
  return `₹${inrFormatter.format(amount)}`
}

function formatIdvRange(min, max) {
  if (!min && !max) return 'Not applicable (Third-Party)'
  return `${formatRupees(min)} – ${formatRupees(max)}`
}

function getSavedVehicleDetails(locationState) {
  if (locationState?.vehicleDetails) {
    return locationState.vehicleDetails
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.vehicleType || !parsed.city) return null
    return parsed
  } catch {
    return null
  }
}

export default function ComparePlansPage() {
  const location = useLocation()
  const vehicleDetails = getSavedVehicleDetails(location.state)

  const [maxPremium, setMaxPremium] = useState(MAX_PREMIUM)
  const [minCsr, setMinCsr] = useState(MIN_CSR)
  const [selectedAddons, setSelectedAddons] = useState([])
  const [planType, setPlanType] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('recommended')
  const [selectedCompareIds, setSelectedCompareIds] = useState([])
  const [compareLimitWarning, setCompareLimitWarning] = useState(false)
  const [isCompareOpen, setIsCompareOpen] = useState(false)

  const filteredPlans = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = plans.filter((plan) => {
      if (query) {
        const matchesInsurer = plan.insurer.toLowerCase().includes(query)
        const matchesPlan = plan.planName.toLowerCase().includes(query)
        if (!matchesInsurer && !matchesPlan) return false
      }
      if (plan.annualPremium > maxPremium) return false
      if (plan.claimSettlementRatio < minCsr) return false
      if (planType !== 'All' && plan.planType !== planType) return false
      if (
        selectedAddons.length > 0 &&
        !selectedAddons.every((addonKey) => plan.addons.includes(addonKey))
      ) {
        return false
      }
      return true
    })

    if (sortBy === 'recommended') return filtered

    const sorted = [...filtered]
    if (sortBy === 'premium-asc') {
      sorted.sort((a, b) => a.annualPremium - b.annualPremium)
    } else if (sortBy === 'premium-desc') {
      sorted.sort((a, b) => b.annualPremium - a.annualPremium)
    } else if (sortBy === 'csr-desc') {
      sorted.sort((a, b) => b.claimSettlementRatio - a.claimSettlementRatio)
    } else if (sortBy === 'garages-desc') {
      sorted.sort((a, b) => b.cashlessGarages - a.cashlessGarages)
    }
    return sorted
  }, [maxPremium, minCsr, selectedAddons, planType, searchQuery, sortBy])

  const hasActiveFilters =
    maxPremium !== MAX_PREMIUM ||
    minCsr !== MIN_CSR ||
    selectedAddons.length > 0 ||
    planType !== 'All' ||
    searchQuery.trim() !== '' ||
    sortBy !== 'recommended'

  function handleToggleAddon(addonKey) {
    setSelectedAddons((prev) =>
      prev.includes(addonKey) ? prev.filter((item) => item !== addonKey) : [...prev, addonKey]
    )
  }

  function handleClearFilters() {
    setMaxPremium(MAX_PREMIUM)
    setMinCsr(MIN_CSR)
    setSelectedAddons([])
    setPlanType('All')
    setSearchQuery('')
    setSortBy('recommended')
  }

  const selectedComparePlans = useMemo(
    () => plans.filter((p) => selectedCompareIds.includes(p.id)),
    [selectedCompareIds]
  )

  function handleToggleCompare(planId) {
    setSelectedCompareIds((prev) => {
      if (prev.includes(planId)) {
        setCompareLimitWarning(false)
        return prev.filter((id) => id !== planId)
      }
      if (prev.length >= 3) {
        setCompareLimitWarning(true)
        return prev
      }
      setCompareLimitWarning(false)
      return [...prev, planId]
    })
  }

  function handleRemoveFromCompare(planId) {
    setSelectedCompareIds((prev) => {
      const next = prev.filter((id) => id !== planId)
      if (next.length === 0) {
        setIsCompareOpen(false)
      }
      return next
    })
    setCompareLimitWarning(false)
  }

  function handleClearCompare() {
    setSelectedCompareIds([])
    setCompareLimitWarning(false)
    setIsCompareOpen(false)
  }

  return (
    <div className={`space-y-6 ${selectedCompareIds.length > 0 ? 'pb-24' : ''}`}>
      {/* Page Header */}
      <section className="card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="page-title">Compare Plans</h1>
            <p className="page-subtitle">
              Compare annual premiums, claim settlement ratios, cashless garages, and included
              add-ons across each plan.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0f2942] ring-1 ring-[#0f2942]/15">
              Showing {filteredPlans.length} of {plans.length} plans
            </span>
            <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-900 ring-1 ring-teal-600/20">
              Sample/demo data for a college project
            </span>
          </div>
        </div>

        {vehicleDetails && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
            <p>
              <span className="font-medium text-slate-900">Showing plans for:</span>{' '}
              {vehicleDetails.vehicleType}, {vehicleDetails.fuelType}, {vehicleDetails.city},{' '}
              {vehicleDetails.vehicleAge}{' '}
              {Number(vehicleDetails.vehicleAge) === 1 ? 'year' : 'years'} old
            </p>
            <Link
              to="/"
              className="text-xs font-semibold text-teal-700 underline-offset-2 hover:text-teal-800 hover:underline"
            >
              Change vehicle details
            </Link>
          </div>
        )}
      </section>

      {/* Filter Panel + Plans Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Filter Sidebar */}
        <aside aria-label="Filter plans" className="card p-5 sm:p-6 lg:sticky lg:top-20 lg:col-span-4 xl:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-bold text-slate-900">Filter Plans</h2>
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="text-xs font-semibold text-teal-700 transition-colors hover:text-teal-800 disabled:cursor-not-allowed disabled:text-slate-400"
            >
              Clear all filters
            </button>
          </div>

          <div className="mt-5 space-y-6">
            {/* Maximum Premium Slider */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="max-premium-slider" className="text-sm font-medium text-slate-800">
                  Max Annual Premium
                </label>
                <span className="text-sm font-bold text-[#0f2942]">
                  {formatRupees(maxPremium)}
                </span>
              </div>
              <input
                id="max-premium-slider"
                type="range"
                min={MIN_PREMIUM}
                max={MAX_PREMIUM}
                step={100}
                value={maxPremium}
                onChange={(e) => setMaxPremium(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-teal-600"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-500">
                <span>{formatRupees(MIN_PREMIUM)}</span>
                <span>{formatRupees(MAX_PREMIUM)}</span>
              </div>
            </div>

            {/* Minimum Claim Settlement Ratio Slider */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="min-csr-slider" className="text-sm font-medium text-slate-800">
                  Min Claim Settlement
                </label>
                <span className="text-sm font-bold text-teal-700">{minCsr}%</span>
              </div>
              <input
                id="min-csr-slider"
                type="range"
                min={MIN_CSR}
                max={MAX_CSR}
                step={1}
                value={minCsr}
                onChange={(e) => setMinCsr(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer accent-teal-600"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-500">
                <span>{MIN_CSR}%</span>
                <span>{MAX_CSR}%</span>
              </div>
            </div>

            {/* Plan Type Filter */}
            <fieldset>
              <legend className="text-sm font-medium text-slate-800">Plan Type</legend>
              <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
                {PLAN_TYPES.map((type) => {
                  const active = planType === type
                  return (
                    <label
                      key={type}
                      className={`cursor-pointer rounded-md px-2 py-1.5 text-center text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-white text-[#0f2942] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <input
                        type="radio"
                        name="planType"
                        value={type}
                        checked={active}
                        onChange={() => setPlanType(type)}
                        className="sr-only"
                      />
                      {type}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {/* Add-ons Checkboxes */}
            <fieldset>
              <legend className="text-sm font-medium text-slate-800">Required Add-ons</legend>
              <div className="mt-2.5 space-y-2">
                {addonOptions.map((addon) => {
                  const checkboxId = `addon-${addon.key}`
                  const checked = selectedAddons.includes(addon.key)
                  return (
                    <label
                      key={addon.key}
                      htmlFor={checkboxId}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 hover:text-slate-900"
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleAddon(addon.key)}
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 accent-teal-600 focus:ring-teal-500"
                      />
                      <span>{addon.name}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="btn-secondary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear all filters
            </button>
          </div>
        </aside>

        {/* Plans Grid or Empty State */}
        <section aria-label="Motor insurance plans" className="space-y-5 lg:col-span-8 xl:col-span-9">
          {/* Search and Sort Bar */}
          <div className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
            <div className="flex-1">
              <label htmlFor="plan-search" className="block text-xs font-semibold tracking-wide text-slate-600 uppercase">
                Search plans
              </label>
              <input
                id="plan-search"
                type="search"
                placeholder="Search by insurer or plan name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="w-full sm:w-64">
              <label htmlFor="plan-sort" className="block text-xs font-semibold tracking-wide text-slate-600 uppercase">
                Sort by
              </label>
              <select
                id="plan-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {compareLimitWarning && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
            >
              <span>Only 3 plans can be compared at a time. Remove one before adding another.</span>
              <button
                type="button"
                onClick={() => setCompareLimitWarning(false)}
                className="shrink-0 text-xs font-semibold text-amber-800 hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {filteredPlans.length === 0 ? (
            <div className="card flex flex-col items-center justify-center py-12 text-center">
              <h2 className="text-lg font-bold text-slate-900">No plans match your filters</h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Your current filter combination is too strict. Try increasing the maximum premium,
                lowering the minimum claim settlement ratio, or unchecking some add-ons.
              </p>
              <button type="button" onClick={handleClearFilters} className="btn-primary mt-5">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredPlans.map((plan) => {
                const isComprehensive = plan.planType === 'Comprehensive'

                return (
                  <article key={plan.id} className="card flex flex-col justify-between p-6">
                    <div>
                      {/* Insurer & Plan Type Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                            {plan.insurer}
                          </p>
                          <h2 className="mt-1 text-lg font-bold leading-snug text-slate-900">
                            {plan.planName}
                          </h2>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
                            isComprehensive
                              ? 'bg-teal-50 text-teal-800 ring-teal-600/25'
                              : 'bg-slate-100 text-slate-700 ring-slate-300'
                          }`}
                        >
                          {plan.planType}
                        </span>
                      </div>

                      {/* Prominent Metrics: Annual Premium & Claim Settlement Ratio */}
                      <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                        <div>
                          <p className="text-xs font-medium text-slate-500">Annual Premium</p>
                          <p className="mt-1 text-2xl font-extrabold tracking-tight text-[#0f2942]">
                            {formatRupees(plan.annualPremium)}
                            <span className="text-xs font-medium text-slate-500">/year</span>
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-medium text-slate-500">Claim Settlement</p>
                          <p className="mt-1 text-2xl font-extrabold tracking-tight text-teal-700">
                            {plan.claimSettlementRatio}%
                          </p>
                          <div
                            className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                            aria-label={`Claim settlement ratio ${plan.claimSettlementRatio}%`}
                          >
                            <div
                              className="h-full rounded-full bg-teal-600"
                              style={{ width: `${plan.claimSettlementRatio}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* IDV Range & Cashless Garages */}
                      <dl className="mt-5 space-y-2.5 text-sm">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">IDV Range</dt>
                          <dd className="font-semibold text-slate-900">
                            {formatIdvRange(plan.idvMin, plan.idvMax)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <dt className="text-slate-500">Cashless Garages</dt>
                          <dd className="font-semibold text-slate-900">
                            {inrFormatter.format(plan.cashlessGarages)}
                          </dd>
                        </div>
                      </dl>

                      {/* Included Add-ons */}
                      <div className="mt-5">
                        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                          Included Add-ons
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {plan.addons.map((addonKey) => (
                            <span
                              key={addonKey}
                              className="inline-flex items-center rounded-md bg-blue-50/80 px-2.5 py-1 text-xs font-medium text-[#144272] ring-1 ring-blue-900/10"
                            >
                              {ADDON_NAME_MAP[addonKey] ?? addonKey}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Best For & Compare Toggle */}
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-sm leading-relaxed text-slate-600">
                        <span className="font-semibold text-slate-800">Best for:</span>{' '}
                        {plan.bestFor}
                      </p>

                      <label
                        htmlFor={`compare-${plan.id}`}
                        className={`mt-4 flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                          selectedCompareIds.includes(plan.id)
                            ? 'border-teal-600 bg-teal-50 text-teal-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-500/60 hover:bg-white'
                        }`}
                      >
                        <span>
                          {selectedCompareIds.includes(plan.id)
                            ? 'Added to compare'
                            : 'Add to compare'}
                        </span>
                        <input
                          id={`compare-${plan.id}`}
                          type="checkbox"
                          checked={selectedCompareIds.includes(plan.id)}
                          onChange={() => handleToggleCompare(plan.id)}
                          className="h-4 w-4 rounded border-slate-300 text-teal-600 accent-teal-600"
                        />
                      </label>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Sticky Bottom Comparison Bar */}
      {selectedComparePlans.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-700/60 bg-[#0f2942]/95 text-white shadow-2xl backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-wide text-teal-300 uppercase">
                Compare ({selectedComparePlans.length}/3):
              </span>
              {selectedComparePlans.map((plan) => (
                <span
                  key={plan.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/20"
                >
                  {plan.planName}
                  <button
                    type="button"
                    onClick={() => handleRemoveFromCompare(plan.id)}
                    aria-label={`Remove ${plan.planName}`}
                    className="ml-0.5 text-slate-300 hover:text-white"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {selectedComparePlans.length < 2 && (
                <span className="text-xs text-teal-200">
                  Select at least 2 plans to compare
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsCompareOpen(true)}
                disabled={selectedComparePlans.length < 2}
                className="btn-primary px-4 py-2 text-xs sm:text-sm"
              >
                Compare now
              </button>
              <button
                type="button"
                onClick={handleClearCompare}
                className="rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:text-sm"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {isCompareOpen && (
        <CompareModal
          plans={selectedComparePlans}
          onRemovePlan={handleRemoveFromCompare}
          onClose={() => setIsCompareOpen(false)}
        />
      )}
    </div>
  )
}
