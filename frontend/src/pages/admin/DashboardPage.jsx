import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FiCalendar, FiUsers, FiDollarSign, FiImage,
  FiPlus, FiDroplet, FiArrowRight, FiTrendingUp
} from 'react-icons/fi'
import api from '../../lib/api'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

const statCards = [
  { key: 'events', label: 'Total Events', icon: FiCalendar, color: 'bg-blue-500', lightColor: 'bg-blue-50 text-blue-600' },
  { key: 'speakers', label: 'Speakers', icon: FiUsers, color: 'bg-purple-500', lightColor: 'bg-purple-50 text-purple-600' },
  { key: 'sponsors', label: 'Sponsors', icon: FiDollarSign, color: 'bg-amber-500', lightColor: 'bg-amber-50 text-amber-600' },
  { key: 'media', label: 'Media Files', icon: FiImage, color: 'bg-emerald-500', lightColor: 'bg-emerald-50 text-emerald-600' },
]

export default function DashboardPage() {
  const [stats, setStats] = useState({ events: 0, speakers: 0, sponsors: 0, media: 0 })
  const [recentEvents, setRecentEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)
    try {
      const eventId = await getOrInitAdminEventId()
      const [eventsRes, speakersRes, sponsorsRes, mediaRes] = await Promise.allSettled([
        api.get('/events', { params: { all: true } }),
        eventId ? api.get(`/speakers/event/${eventId}`) : Promise.resolve({ data: [] }),
        eventId ? api.get(`/sponsors/event/${eventId}`) : Promise.resolve({ data: [] }),
        eventId ? api.get(`/media/event/${eventId}`) : Promise.resolve({ data: [] }),
      ])

      const events = eventsRes.status === 'fulfilled' ? eventsRes.value.data : []
      const speakers = speakersRes.status === 'fulfilled' ? speakersRes.value.data : []
      const sponsors = sponsorsRes.status === 'fulfilled' ? sponsorsRes.value.data : []
      const media = mediaRes.status === 'fulfilled' ? mediaRes.value.data : []

      const eventList = Array.isArray(events) ? events : events.events || events.data || []
      const speakerList = Array.isArray(speakers) ? speakers : speakers.speakers || speakers.data || []
      const sponsorList = Array.isArray(sponsors) ? sponsors : sponsors.sponsors || sponsors.data || []
      const mediaList = Array.isArray(media) ? media : media.media || media.data || []

      setStats({
        events: eventList.length,
        speakers: speakerList.length,
        sponsors: sponsorList.length,
        media: mediaList.length,
      })

      setRecentEvents(eventList.slice(0, 5))
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    { label: 'Create Event', icon: FiPlus, path: '/admin/events', color: 'bg-blue-500 hover:bg-blue-600' },
    { label: 'Customize Theme', icon: FiDroplet, path: '/admin/themes', color: 'bg-purple-500 hover:bg-purple-600' },
    { label: 'Add Speaker', icon: FiUsers, path: '/admin/speakers', color: 'bg-emerald-500 hover:bg-emerald-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your event management platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl p-5 border border-gray-200 hover:border-gray-300 transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.lightColor}`}>
                <card.icon size={18} />
              </div>
              <FiTrendingUp size={14} className="text-green-500 mt-1" />
            </div>
            <div>
              {loading ? (
                <div className="h-8 w-16 bg-gray-100 rounded animate-pulse" />
              ) : (
                <span className="text-2xl font-bold text-gray-900">{stats[card.key]}</span>
              )}
              <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Events */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Events</h2>
            <Link
              to="/admin/events"
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View all <FiArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 bg-gray-100 rounded animate-pulse" />
                    <div className="h-3 w-24 bg-gray-50 rounded animate-pulse" />
                  </div>
                </div>
              ))
            ) : recentEvents.length === 0 ? (
              <div className="px-5 py-10 text-center text-gray-400 text-sm">
                No events yet. Create your first event to get started.
              </div>
            ) : (
              recentEvents.map((event) => (
                <div key={event._id || event.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <FiCalendar size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{event.title || event.name}</p>
                    <p className="text-xs text-gray-500">
                      {event.date ? new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No date set'}
                    </p>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    event.published || event.isPublished
                      ? 'bg-green-50 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {event.published || event.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2.5">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                to={action.path}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg text-white text-sm font-medium
                  transition-all duration-150 ${action.color}
                `}
              >
                <action.icon size={16} />
                {action.label}
              </Link>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Platform Info</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Version</dt>
                <dd className="text-gray-900 font-medium">1.0.0</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Status</dt>
                <dd className="text-green-600 font-medium">Active</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}
