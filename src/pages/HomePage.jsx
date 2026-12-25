import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const STORAGE_KEY = 'insuranceiq_vehicle_details'

const INITIAL_FORM = {
  vehicleType: 'Car',
  fuelType: 'Petrol',
  city: '',
  vehicleAge: '',
  claimHistory: 'No claims',
}

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Enter vehicle details',
    description:
      'Share your vehicle type, fuel, city, age, and recent claim history in under a minute.',
  },
  {
    step: '02',
    title: 'Compare plans',
    description:
      'Review premiums alongside claim settlement ratios, cashless garages, and included add-ons.',
  },
  {
    step: '03',
    title: 'Choose with confidence',
    description:
      'Pick a policy that fits your budget and protection needs without confusing jargon.',
  },
]

const WHY_COMPARE_ITEMS = [
  {
    title: 'Claim Settlement Ratio',
    description:
      'Shows the percentage of claims an insurer settles. A higher ratio means smoother payouts when you actually need help.',
  },
  {
    title: 'Garage Network',
    description:
      'A wider cashless garage network lets you get your vehicle repaired nearby without paying the full bill upfront.',
  },
  {
    title: 'Add-ons',
    description:
      'Riders like Zero Depreciation and Engine Protection cut out-of-pocket repair costs that basic plans do not cover.',
  },
]

const FEATURE_LINKS = [
  {
    title: 'Compare Plans',
    path: '/compare-plans',
    description: 'Compare premiums, IDV, claim ratios, and add-ons side by side.',
  },
  {
    title: 'Add-ons',
    path: '/add-ons',
    description: 'Understand optional riders and see which ones matter for your vehicle.',
  },
  {
    title: 'Glossary',
    path: '/glossary',
    description: 'Plain-language explanations for terms like IDV, NCB, and deductibles.',
  },
  {
    title: 'Garages',
    path: '/garages',
    description: 'Find authorised cashless repair workshops by city and insurer.',
  },
  {
    title: 'Claims',
    path: '/claims',
    description: 'Follow a clear step-by-step checklist when filing a motor claim.',
  },
  {
    title: 'Renewals',
    path: '/renewals',
    description: 'Keep track of expiry dates and protect your No-Claim Bonus.',
  },
]

function loadSavedForm() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_FORM
    const parsed = JSON.parse(raw)
    return {
      vehicleType: parsed.vehicleType || INITIAL_FORM.vehicleType,
      fuelType: parsed.fuelType || INITIAL_FORM.fuelType,
      city: parsed.city || '',
      vehicleAge: parsed.vehicleAge !== undefined ? String(parsed.vehicleAge) : '',
      claimHistory: parsed.claimHistory || INITIAL_FORM.claimHistory,
    }
  } catch {
    return INITIAL_FORM
  }
}

export default function HomePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(loadSavedForm)
  const [errors, setErrors] = useState({})

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  function validate() {
    const nextErrors = {}

    if (!form.vehicleType) {
      nextErrors.vehicleType = 'Please select a vehicle type.'
    }
    if (!form.fuelType) {
      nextErrors.fuelType = 'Please select a fuel type.'
    }
    if (!form.city.trim()) {
      nextErrors.city = 'Please enter your city (for example, Bengaluru or Pune).'
    }

    if (form.vehicleAge === '' || form.vehicleAge === null) {
      nextErrors.vehicleAge = 'Please enter your vehicle age in years.'
    } else {
      const ageNum = Number(form.vehicleAge)
      if (!Number.isFinite(ageNum) || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 30) {
        nextErrors.vehicleAge = 'Enter a whole number between 0 and 30 years.'
      }
    }

    if (!form.claimHistory) {
      nextErrors.claimHistory = 'Please select your previous claim history.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      vehicleType: form.vehicleType,
      fuelType: form.fuelType,
      city: form.city.trim(),
      vehicleAge: Number(form.vehicleAge),
      claimHistory: form.claimHistory,
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota errors and still pass via router state
    }

    navigate('/compare-plans', { state: { vehicleDetails: payload } })
  }

  const inputBase =
    'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-colors focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20'

  return (
    <div className="space-y-12">
      {/* Hero + Vehicle Details Form */}
      <section className="grid gap-8 rounded-2xl bg-gradient-to-br from-[#0f2942] via-[#144272] to-[#0d5c63] p-6 text-white shadow-md sm:p-10 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-6">
          <span className="inline-flex items-center rounded-full bg-teal-400/15 px-3 py-1 text-xs font-semibold text-teal-200 ring-1 ring-teal-300/30">
            College Project Demo &bull; Sample Data
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Compare motor insurance with clarity, not guesswork.
          </h1>
          <p className="text-base leading-relaxed text-slate-200">
            InsuranceIQ Motor helps vehicle owners compare motor insurance plans by premium,
            add-ons, claim settlement ratio and garage network, understand insurance terms simply,
            track renewals and file claims with a checklist.
          </p>
          <div className="rounded-xl border border-teal-300/25 bg-white/10 p-4 text-xs leading-relaxed text-teal-100">
            <strong className="font-semibold text-white">Demo Notice:</strong> All plans,
            insurers, and figures shown on this site are fictional sample/demo data created for a
            college project.
          </div>
        </div>

        {/* Vehicle Details Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl bg-white p-6 text-slate-900 shadow-lg lg:col-span-6"
        >
          <h2 className="text-lg font-bold text-slate-900">Enter Your Vehicle Details</h2>
          <p className="mt-1 text-xs text-slate-500">
            Tell us about your vehicle to tailor your plan comparison.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vehicleType" className="block text-sm font-medium text-slate-700">
                Vehicle Type
              </label>
              <select
                id="vehicleType"
                value={form.vehicleType}
                onChange={(e) => handleChange('vehicleType', e.target.value)}
                className={inputBase}
              >
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
              </select>
              {errors.vehicleType && (
                <p className="mt-1 text-xs text-rose-600">{errors.vehicleType}</p>
              )}
            </div>

            <div>
              <label htmlFor="fuelType" className="block text-sm font-medium text-slate-700">
                Fuel Type
              </label>
              <select
                id="fuelType"
                value={form.fuelType}
                onChange={(e) => handleChange('fuelType', e.target.value)}
                className={inputBase}
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
              </select>
              {errors.fuelType && (
                <p className="mt-1 text-xs text-rose-600">{errors.fuelType}</p>
              )}
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-slate-700">
                City
              </label>
              <input
                id="city"
                type="text"
                placeholder="e.g. Bengaluru"
                value={form.city}
                onChange={(e) => handleChange('city', e.target.value)}
                className={inputBase}
              />
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="vehicleAge" className="block text-sm font-medium text-slate-700">
                Vehicle Age (years)
              </label>
              <input
                id="vehicleAge"
                type="number"
                min="0"
                max="30"
                step="1"
                placeholder="e.g. 3"
                value={form.vehicleAge}
                onChange={(e) => handleChange('vehicleAge', e.target.value)}
                className={inputBase}
              />
              {errors.vehicleAge && (
                <p className="mt-1 text-xs text-rose-600">{errors.vehicleAge}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="claimHistory" className="block text-sm font-medium text-slate-700">
                Previous Claim History
              </label>
              <select
                id="claimHistory"
                value={form.claimHistory}
                onChange={(e) => handleChange('claimHistory', e.target.value)}
                className={inputBase}
              >
                <option value="No claims">No claims</option>
                <option value="1 claim">1 claim</option>
                <option value="2 or more claims">2 or more claims</option>
              </select>
              {errors.claimHistory && (
                <p className="mt-1 text-xs text-rose-600">{errors.claimHistory}</p>
              )}
            </div>
          </div>

          <button type="submit" className="btn-primary mt-6 w-full">
            Compare Plans
          </button>
        </form>
      </section>

      {/* How It Works */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">How it works</h2>
          <p className="mt-1 text-sm text-slate-600">
            Three simple steps to evaluate motor insurance without the clutter.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="card">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-sm font-bold text-teal-700 ring-1 ring-teal-600/20">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Compare More Than Premium */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Why compare more than premium?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            The cheapest premium can cost more later if claims or repairs are difficult.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {WHY_COMPARE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5"
            >
              <h3 className="text-base font-semibold text-[#0f2942]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Explore Tools</h2>
          <p className="mt-1 text-sm text-slate-600">
            Jump directly to any tool in InsuranceIQ Motor.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_LINKS.map((feature) => (
            <Link
              key={feature.path}
              to={feature.path}
              className="card group flex flex-col justify-between hover:border-teal-500/60"
            >
              <div>
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-teal-700">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center text-sm font-semibold text-teal-700">
                Open {feature.title} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
