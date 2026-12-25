import { Link } from 'react-router-dom'

export default function PlaceholderPage({ title, description }) {
  return (
    <section className="card">
      <div className="page-header">
        <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-600/20">
          InsuranceIQ Motor
        </span>
        <h1 className="page-title mt-3">{title}</h1>
        <p className="page-subtitle">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Link to="/compare-plans" className="btn-primary">
          Compare Plans
        </Link>
        <Link to="/dashboard" className="btn-secondary">
          Go to Dashboard
        </Link>
      </div>
    </section>
  )
}
