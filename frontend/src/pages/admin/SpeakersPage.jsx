import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiEdit2, FiTrash2, FiX, FiSearch,
  FiUser, FiChevronUp, FiChevronDown, FiTwitter, FiLinkedin, FiGlobe
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

const emptySpeaker = {
  name: '',
  title: '',
  bio: '',
  photo: '',
  order: 0,
  twitter: '',
  linkedin: '',
  website: '',
}

export default function SpeakersPage() {
  const [speakers, setSpeakers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ ...emptySpeaker })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [eventId, setEventId] = useState(null)

  const loadSpeakers = useCallback(async () => {
    setLoading(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      setEventId(activeEventId)
      if (!activeEventId) {
        setSpeakers([])
        return
      }
      const { data } = await api.get(`/speakers/event/${activeEventId}`)
      const list = Array.isArray(data) ? data : data.speakers || data.data || []
      setSpeakers(list.sort((a, b) => (a.order || 0) - (b.order || 0)))
    } catch (err) {
      toast.error('Failed to load speakers')
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    loadSpeakers()
  }, [loadSpeakers])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptySpeaker, order: speakers.length })
    setShowModal(true)
  }

  function openEdit(speaker) {
    setEditing(speaker)
    setForm({
      name: speaker.name || '',
      title: speaker.title || '',
      bio: speaker.bio || '',
      photo: speaker.photo || speaker.photoUrl || '',
      order: speaker.order || 0,
      twitter: speaker.twitter || speaker.socialLinks?.twitter || '',
      linkedin: speaker.linkedin || speaker.socialLinks?.linkedin || '',
      website: speaker.website || speaker.socialLinks?.website || '',
    })
    setShowModal(true)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: name === 'order' ? parseInt(value) || 0 : value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!eventId) {
      toast.error('Create an event before adding speakers')
      return
    }
    if (!form.name.trim()) {
      toast.error('Speaker name is required')
      return
    }
    setSaving(true)
    const payload = {
      eventId,
      ...form,
      socialLinks: { twitter: form.twitter, linkedin: form.linkedin, website: form.website },
    }
    try {
      if (editing) {
        await api.put(`/speakers/${editing._id || editing.id}`, payload)
        toast.success('Speaker updated')
      } else {
        await api.post('/speakers', payload)
        toast.success('Speaker added')
      }
      setShowModal(false)
      loadSpeakers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save speaker')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await api.delete(`/speakers/${deleteTarget._id || deleteTarget.id}`)
      toast.success('Speaker deleted')
      setDeleteTarget(null)
      loadSpeakers()
    } catch (err) {
      toast.error('Failed to delete speaker')
    }
  }

  async function moveOrder(speaker, direction) {
    const idx = speakers.findIndex((s) => (s._id || s.id) === (speaker._id || speaker.id))
    const swapIdx = idx + direction
    if (swapIdx < 0 || swapIdx >= speakers.length) return

    const updated = [...speakers]
    ;[updated[idx], updated[swapIdx]] = [updated[swapIdx], updated[idx]]

    setSpeakers(updated)

    try {
      await Promise.all([
        api.put(`/speakers/${updated[idx]._id || updated[idx].id}`, { order: idx }),
        api.put(`/speakers/${updated[swapIdx]._id || updated[swapIdx].id}`, { order: swapIdx }),
      ])
    } catch (err) {
      toast.error('Failed to reorder')
      loadSpeakers()
    }
  }

  const filtered = speakers.filter((s) =>
    (s.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (s.title || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Speakers</h1>
          <p className="text-sm text-gray-500 mt-1">Manage event speakers</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiPlus size={16} /> Add Speaker
        </button>
      </div>

      <div className="relative">
        <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search speakers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-gray-100 rounded-full" />
                <div className="space-y-2">
                  <div className="h-4 w-28 bg-gray-100 rounded" />
                  <div className="h-3 w-20 bg-gray-50 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <FiUser size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">
            {search ? 'No speakers match your search.' : 'No speakers yet. Add your first speaker!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((speaker, idx) => (
            <motion.div
              key={speaker._id || speaker.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:border-gray-300 transition-colors group"
            >
              <div className="flex items-start gap-3 mb-3">
                {speaker.photo || speaker.photoUrl ? (
                  <img
                    src={speaker.photo || speaker.photoUrl}
                    alt={speaker.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-gray-100"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-semibold text-sm">
                    {speaker.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{speaker.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{speaker.title || 'Speaker'}</p>
                </div>
              </div>

              {speaker.bio && (
                <p className="text-xs text-gray-500 line-clamp-2 mb-3">{speaker.bio}</p>
              )}

              {/* Social links */}
              <div className="flex items-center gap-2 mb-3">
                {(speaker.twitter || speaker.socialLinks?.twitter) && (
                  <span className="text-gray-400"><FiTwitter size={13} /></span>
                )}
                {(speaker.linkedin || speaker.socialLinks?.linkedin) && (
                  <span className="text-gray-400"><FiLinkedin size={13} /></span>
                )}
                {(speaker.website || speaker.socialLinks?.website) && (
                  <span className="text-gray-400"><FiGlobe size={13} /></span>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <div className="flex items-center gap-0.5">
                  <button
                    onClick={() => moveOrder(speaker, -1)}
                    disabled={idx === 0}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors disabled:opacity-30"
                  >
                    <FiChevronUp size={14} />
                  </button>
                  <button
                    onClick={() => moveOrder(speaker, 1)}
                    disabled={idx === filtered.length - 1}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors disabled:opacity-30"
                  >
                    <FiChevronDown size={14} />
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(speaker)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <FiEdit2 size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(speaker)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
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
                  {editing ? 'Edit Speaker' : 'Add Speaker'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Name *</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="CEO, Acme Inc."
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
                  <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Brief bio..."
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Photo URL</label>
                  <input
                    name="photo"
                    value={form.photo}
                    onChange={handleChange}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Display Order</label>
                  <input
                    type="number"
                    name="order"
                    value={form.order}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Social Links</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <FiTwitter size={15} className="text-gray-400 shrink-0" />
                      <input
                        name="twitter"
                        value={form.twitter}
                        onChange={handleChange}
                        placeholder="https://twitter.com/username"
                        className="flex-1 px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <FiLinkedin size={15} className="text-gray-400 shrink-0" />
                      <input
                        name="linkedin"
                        value={form.linkedin}
                        onChange={handleChange}
                        placeholder="https://linkedin.com/in/username"
                        className="flex-1 px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <FiGlobe size={15} className="text-gray-400 shrink-0" />
                      <input
                        name="website"
                        value={form.website}
                        onChange={handleChange}
                        placeholder="https://example.com"
                        className="flex-1 px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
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
                    {saving ? 'Saving...' : editing ? 'Update Speaker' : 'Add Speaker'}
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
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Delete Speaker</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete "{deleteTarget.name}"?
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
