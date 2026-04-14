import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom'
import {
  FiHome, FiCalendar, FiUsers, FiImage, FiSettings, FiLogOut,
  FiMenu, FiX, FiDollarSign, FiClock, FiDroplet, FiLayers,
  FiExternalLink, FiChevronRight
} from 'react-icons/fi'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useAuthStore from '../../stores/authStore'
import { getOrInitAdminEventId, listAdminEvents, setAdminEventId } from '../../lib/adminEvent'

import DashboardPage from './DashboardPage'
import EventsPage from './EventsPage'
import SpeakersPage from './SpeakersPage'
import SponsorsPage from './SponsorsPage'
import AgendaPage from './AgendaPage'
import MediaPage from './MediaPage'
import ThemeCustomizer from './ThemeCustomizer'
import SectionsPage from './SectionsPage'

const sidebarLinks = [
  { label: 'Dashboard', path: '/admin', icon: FiHome },
  { label: 'Events', path: '/admin/events', icon: FiCalendar },
  { label: 'Speakers', path: '/admin/speakers', icon: FiUsers },
  { label: 'Sponsors', path: '/admin/sponsors', icon: FiDollarSign },
  { label: 'Agenda', path: '/admin/agenda', icon: FiClock },
  { label: 'Media', path: '/admin/media', icon: FiImage },
  { label: 'Theme Customizer', path: '/admin/themes', icon: FiDroplet },
  { label: 'Sections', path: '/admin/sections', icon: FiLayers },
  { label: 'Settings', path: '/admin/settings', icon: FiSettings },
]

function AdminSidebar({ open, onClose }) {
  const location = useLocation()
  const logout = useAuthStore((s) => s.logout)
  const user = useAuthStore((s) => s.user)

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin'
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white
        transform transition-transform duration-200 ease-in-out
        lg:translate-x-0 lg:static lg:shrink-0
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="flex flex-col h-full">
        {/* Logo area */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-sm font-bold">
              E
            </div>
            <span className="text-lg font-semibold tracking-tight">EventHub</span>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {sidebarLinks.map((link) => {
            const active = isActive(link.path)
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium
                  transition-all duration-150 group relative
                  ${active
                    ? 'bg-blue-500/15 text-blue-400'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }
                `}
              >
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-blue-400 rounded-r" />
                )}
                <link.icon size={17} className={active ? 'text-blue-400' : 'text-gray-500 group-hover:text-gray-300'} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Bottom section */}
        <div className="px-3 pb-4 space-y-1 border-t border-white/10 pt-3">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <FiExternalLink size={17} className="text-gray-500" />
            View Live Site
          </Link>

          {/* User info */}
          <div className="flex items-center gap-3 px-3 py-2.5">
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-semibold text-gray-300 uppercase">
              {user?.name?.[0] || user?.email?.[0] || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-300 truncate">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-gray-500 truncate">{user?.email || ''}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors"
              title="Sign out"
            >
              <FiLogOut size={15} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}

function SettingsPlaceholder() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <div className="bg-white rounded-xl p-12 border border-gray-200 text-center text-gray-500">
        <FiSettings size={40} className="mx-auto mb-4 text-gray-300" />
        <p className="text-lg font-medium text-gray-700 mb-1">Settings</p>
        <p className="text-sm">Platform settings will be available soon.</p>
      </div>
    </div>
  )
}

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [events, setEvents] = useState([])
  const [activeEventId, setActiveEventId] = useState('')
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        const loadedEvents = await listAdminEvents()
        if (!isMounted) return
        setEvents(loadedEvents)
        const selectedId = await getOrInitAdminEventId()
        if (!isMounted) return
        setActiveEventId(selectedId || '')
      } catch {
        if (!isMounted) return
        setEvents([])
        setActiveEventId('')
      }
    })()
    return () => {
      isMounted = false
    }
  }, [])

  function handleEventChange(nextEventId) {
    setAdminEventId(nextEventId)
    setActiveEventId(nextEventId)
    window.location.reload()
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Generate breadcrumb from path
  const pathParts = location.pathname.split('/').filter(Boolean)
  const breadcrumbs = pathParts.map((part, i) => ({
    label: part.charAt(0).toUpperCase() + part.slice(1),
    path: '/' + pathParts.slice(0, i + 1).join('/'),
  }))

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-gray-200/80 px-4 lg:px-8 h-14 flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
          >
            <FiMenu size={20} />
          </button>

          {/* Breadcrumbs */}
          <nav className="flex items-center gap-1 text-sm text-gray-500">
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.path} className="flex items-center gap-1">
                {i > 0 && <FiChevronRight size={12} className="text-gray-300" />}
                {i === breadcrumbs.length - 1 ? (
                  <span className="text-gray-900 font-medium">{crumb.label}</span>
                ) : (
                  <Link to={crumb.path} className="hover:text-gray-700 transition-colors">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          <div className="ml-auto">
            <select
              value={activeEventId}
              onChange={(e) => handleEventChange(e.target.value)}
              className="h-9 min-w-44 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {events.length === 0 ? (
                <option value="">No events</option>
              ) : (
                events.map((event) => (
                  <option key={event.id || event._id} value={event.id || event._id}>
                    {event.title}
                  </option>
                ))
              )}
            </select>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.15 }}
            >
              <Routes>
                <Route index element={<DashboardPage />} />
                <Route path="events" element={<EventsPage />} />
                <Route path="speakers" element={<SpeakersPage />} />
                <Route path="sponsors" element={<SponsorsPage />} />
                <Route path="agenda" element={<AgendaPage />} />
                <Route path="media" element={<MediaPage />} />
                <Route path="themes" element={<ThemeCustomizer />} />
                <Route path="sections" element={<SectionsPage />} />
                <Route path="settings" element={<SettingsPlaceholder />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
