import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import useThemeStore from './stores/themeStore'
import Layout from './components/layout/Layout'
import LoadingSpinner from './components/ui/LoadingSpinner'

import HomePage from './pages/public/HomePage'
import AboutPage from './pages/public/AboutPage'
import AgendaPage from './pages/public/AgendaPage'
import SpeakersPage from './pages/public/SpeakersPage'
import SponsorsPage from './pages/public/SponsorsPage'
import GalleryPage from './pages/public/GalleryPage'
import ContactPage from './pages/public/ContactPage'
import LoginPage from './pages/auth/LoginPage'

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))

function PublicRoute({ children }) {
  return <Layout eventName="EventHub">{children}</Layout>
}

export default function App() {
  const setTheme = useThemeStore((s) => s.setTheme)

  useEffect(() => {
    // Apply default theme on mount
    setTheme({})
  }, [setTheme])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            borderRadius: '12px',
            border: '1px solid #e5e7eb',
          },
        }}
      />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
        <Route path="/about" element={<PublicRoute><AboutPage /></PublicRoute>} />
        <Route path="/agenda" element={<PublicRoute><AgendaPage /></PublicRoute>} />
        <Route path="/speakers" element={<PublicRoute><SpeakersPage /></PublicRoute>} />
        <Route path="/sponsors" element={<PublicRoute><SponsorsPage /></PublicRoute>} />
        <Route path="/gallery" element={<PublicRoute><GalleryPage /></PublicRoute>} />
        <Route path="/contact" element={<PublicRoute><ContactPage /></PublicRoute>} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Admin (lazy loaded) */}
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<LoadingSpinner size="lg" />}>
              <AdminLayout />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
