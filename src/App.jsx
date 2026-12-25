import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ComparePlansPage from './pages/ComparePlansPage'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import { PAGES } from './pages/pagesConfig'

function renderPage(page) {
  if (page.path === '/') return <HomePage />
  if (page.path === '/compare-plans') return <ComparePlansPage />
  return <PlaceholderPage title={page.title} description={page.description} />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {PAGES.map((page) => (
          <Route key={page.path} path={page.path} element={renderPage(page)} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
