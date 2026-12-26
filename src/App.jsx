import { Component, lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import LoadingSkeleton from './components/LoadingSkeleton'
import MessagePage from './components/MessagePage'
import RestaurantMenuPage from './pages/RestaurantMenuPage'

// Guests only ever need the menu, so the other pages are separate downloads.
const LandingPage = lazy(() => import('./pages/LandingPage'))
const QuickMenuPage = lazy(() => import('./pages/QuickMenuPage'))
const QRGeneratorPage = lazy(() => import('./pages/QRGeneratorPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <MessagePage
        title="Something went wrong"
        message="Reload the page to try again."
        actionLabel="Reload"
        onAction={() => window.location.reload()}
      />
    )
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSkeleton />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/menu/:slug" element={<RestaurantMenuPage />} />
          <Route path="/quick-menu" element={<QuickMenuPage />} />
          <Route path="/qr-generator" element={<QRGeneratorPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
