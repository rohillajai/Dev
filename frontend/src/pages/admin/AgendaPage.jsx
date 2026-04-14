import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiEdit2, FiTrash2, FiX, FiSearch,
  FiClock, FiUser, FiTag
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

const emptyItem = {
  title: '',
  description: '',
  startTime: '',
  endTime: '',
  speaker: '',
  track: '',
}

const TRACKS = ['Main Stage', 'Workshop', 'Breakout', 'Lightning Talk', 'Networking', 'Panel']

export default function AgendaPage() {
  const [items, setItems] = useState([])
  const [speakers, setSpeakers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ ...emptyItem })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [eventId, setEventId] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      setEventId(activeEventId)
      if (!activeEventId) {
        setItems([])
        setSpeakers([])
        return
      }
      const [agendaRes, speakersRes] = await Promise.allSettled([
        api.get(`/agenda/event/${activeEventId}`),
        api.get(`/speakers/event/${activeEventId}`),
      ])

      if (agendaRes.status === 'fulfilled') {
        const data = agendaRes.value.data
        const list = Array.isArray(data) ? data : data.agenda || data.items || data.data || []
        setItems(list.sort((a, b) => new Date(a.startTime || 0) - new Date(b.startTime || 0)))
      }

      if (speakersRes.status === 'fulfilled') {
        const data = speakersRes.value.data
        const list = Array.isArray(data) ? data : data.speakers || data.data || []
        setSpeakers(list)
      }
    } catch (err) {
      toast.error('Failed to load agenda')
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    loadData()
  }, [loadData])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyItem })
    setShowModal(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      title: item.title || '',
      description: item.description || '',
      startTime: item.startTime ? formatDatetimeLocal(item.startTime) : '',
      endTime: item.endTime ? formatDatetimeLocal(item.endTime) : '',
      speaker: item.speaker?._id || item.speaker?.id || item.speaker || '',
      track: item.track || '',
    })
    setShowModal(true)
  }

  function formatDatetimeLocal(dt) {
    const d = new Date(dt)
    if (isNaN(d)) return ''
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  function formatTime(dt) {
    if (!dt) return ''
    const d = new Date(dt)
    if (isNaN(d)) return dt
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
  }

  function formatDate(dt) {
    if (!dt) return ''
    const d = new Date(dt)
    if (isNaN(d)) return ''
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!eventId) {
      toast.error('Create an event before adding agenda items')
      return
    }
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    if (!form.startTime) {
      toast.error('Start time is required')
      return
    }
    setSaving(true)
    try {
      const payload = {
        eventId,
        ...form,
        speaker: form.speaker || undefined,
      }
      if (editing) {
        await api.put(`/agenda/${editing._id || editing.id}`, payload)
        toast.success('Agenda item updated')
      } else {
        await api.post('/agenda', payload)
        toast.success('Agenda item added')
      }
      setShowModal(false)
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save agenda item')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await api.delete(`/agenda/${deleteTarget._id || deleteTarget.id}`)
      toast.success('Agenda item deleted')
      setDeleteTarget(null)
      loadData()
    } catch (err) {
      toast.error('Failed to delete')
    }
  }

  const filtered = items.filter((item) =>
    (item.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (item.track || '').toLowerCase().includes(search.toLowerCase())
  )

  // Group by date
  const grouped = filtered.reduce((acc, item) => {
    const dateKey = item.startTime ? formatDate(item.startTime) : 'Unscheduled'
    if (!acc[dateKey]) acc[dateKey] = []
    acc[dateKey].push(item)
    return acc
  }, {})

  function getSpeakerName(speakerId) {
    if (!speakerId) return null
    if (typeof speakerId === 'object') return speakerId.name
    const s = speakers.find((sp) => (sp._id || sp.id) === speakerId)
    return s?.name || null
  }

  const trackColors = {
    'Main Stage': 'bg-blue-50 text-blue-700',
    'Workshop': 'bg-purple-50 text-purple-700',
    'Breakout': 'bg-green-50 text-green-700',
    'Lightning Talk': 'bg-amber-50 text-amber-700',
    'Networking': 'bg-pink-50 text-pink-700',
    'Panel': 'bg-indigo-50 text-indigo-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
          <p className="text-sm text-gray-500 mt-1">Manage event schedule and sessions</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiPlus size={16} /> Add Session
        </button>
      </div>

      <div className="relative">
        <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search sessions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="h-4 w-48 bg-gray-100 rounded mb-2" />
              <div className="h-3 w-32 bg-gray-50 rounded" />
            </div>
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <FiClock size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">
            {search ? 'No sessions match your search.' : 'No agenda items yet. Add your first session!'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([date, dateItems]) => (
            <div key={date}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{date}</h3>
              <div className="space-y-2">
                {dateItems.map((item, idx) => (
                  <motion.div
                    key={item._id || item.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition-colors flex items-start gap-4"
                  >
                    {/* Time column */}
                    <div className="shrink-0 w-20 text-right">
                      <p className="text-sm font-semibold text-gray-900">{formatTime(item.startTime)}</p>
                      {item.endTime && (
                        <p className="text-xs text-gray-400">{formatTime(item.endTime)}</p>
                      )}
                    </div>

                    {/* Vertical line */}
                    <div className="shrink-0 w-px bg-gray-200 self-stretch min-h-[40px] relative">
                      <div className="absolute top-1 -left-[3px] w-[7px] h-[7px] rounded-full bg-blue-500" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900">{item.title}</h4>
                          {item.description && (
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{item.description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            {item.track && (
                              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${trackColors[item.track] || 'bg-gray-50 text-gray-600'}`}>
                                {item.track}
                              </span>
                            )}
                            {getSpeakerName(item.speaker) && (
                              <span className="text-[11px] text-gray-500 flex items-center gap-1">
                                <FiUser size={10} /> {getSpeakerName(item.speaker)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEdit(item)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(item)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editing ? 'Edit Session' : 'Add Session'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Opening Keynote"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Session details..."
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Time *</label>
                    <input
                      type="datetime-local"
                      name="startTime"
                      value={form.startTime}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">End Time</label>
                    <input
                      type="datetime-local"
                      name="endTime"
                      value={form.endTime}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Speaker</label>
                  <select
                    name="speaker"
                    value={form.speaker}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                  >
                    <option value="">No speaker assigned</option>
                    {speakers.map((s) => (
                      <option key={s._id || s.id} value={s._id || s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Track</label>
                  <div className="flex flex-wrap gap-2">
                    {TRACKS.map((track) => (
                      <button
                        key={track}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, track: prev.track === track ? '' : track }))}
                        className={`
                          px-3 py-1.5 rounded-lg text-xs font-medium transition-all border
                          ${form.track === track
                            ? `${trackColors[track] || 'bg-blue-50 text-blue-700'} ring-2 ring-blue-500/30 border-transparent`
                            : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        {track}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : editing ? 'Update Session' : 'Add Session'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
            onClick={() => setDeleteTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <FiTrash2 size={20} className="text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Delete Session</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{deleteTarget.title}"?
              </p>
              <div className="flex gap-2.5 justify-center">
                <button
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-5 py-2.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
