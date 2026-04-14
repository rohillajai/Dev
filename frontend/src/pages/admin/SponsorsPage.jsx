import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiEdit2, FiTrash2, FiX, FiSearch,
  FiDollarSign, FiExternalLink
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

const TIERS = ['PLATINUM', 'GOLD', 'SILVER', 'BRONZE']
const TIER_COLORS = {
  PLATINUM: 'bg-gray-100 text-gray-800 border-gray-300',
  GOLD: 'bg-amber-50 text-amber-800 border-amber-300',
  SILVER: 'bg-slate-50 text-slate-700 border-slate-300',
  BRONZE: 'bg-orange-50 text-orange-800 border-orange-300',
}

const emptySponsor = {
  name: '',
  logo: '',
  website: '',
  tier: 'GOLD',
}

export default function SponsorsPage() {
  const [sponsors, setSponsors] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ ...emptySponsor })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [eventId, setEventId] = useState(null)

  const loadSponsors = useCallback(async () => {
    setLoading(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      setEventId(activeEventId)
      if (!activeEventId) {
        setSponsors([])
        return
      }
      const { data } = await api.get(`/sponsors/event/${activeEventId}`)
      const list = Array.isArray(data) ? data : data.sponsors || data.data || []
      setSponsors(list)
    } catch (err) {
      toast.error('Failed to load sponsors')
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    loadSponsors()
  }, [loadSponsors])

  function openCreate() {
    setEditing(null)
    setForm({ ...emptySponsor })
    setShowModal(true)
  }

  function openEdit(sponsor) {
    setEditing(sponsor)
    setForm({
      name: sponsor.name || '',
      logo: sponsor.logo || sponsor.logoUrl || '',
      website: sponsor.website || '',
      tier: sponsor.tier || 'GOLD',
    })
    setShowModal(true)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!eventId) {
      toast.error('Create an event before adding sponsors')
      return
    }
    if (!form.name.trim()) {
      toast.error('Sponsor name is required')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, eventId }
      if (editing) {
        await api.put(`/sponsors/${editing._id || editing.id}`, payload)
        toast.success('Sponsor updated')
      } else {
        await api.post('/sponsors', payload)
        toast.success('Sponsor added')
      }
      setShowModal(false)
      loadSponsors()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save sponsor')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await api.delete(`/sponsors/${deleteTarget._id || deleteTarget.id}`)
      toast.success('Sponsor deleted')
      setDeleteTarget(null)
      loadSponsors()
    } catch (err) {
      toast.error('Failed to delete sponsor')
    }
  }

  const filtered = sponsors.filter((s) =>
    (s.name || '').toLowerCase().includes(search.toLowerCase())
  )

  // Group by tier
  const grouped = TIERS.reduce((acc, tier) => {
    const items = filtered.filter((s) => (s.tier || 'GOLD') === tier)
    if (items.length > 0) acc[tier] = items
    return acc
  }, {})

  // Ungrouped (sponsors with unknown tiers)
  const ungroupedTiers = filtered.filter((s) => !TIERS.includes(s.tier || ''))
  if (ungroupedTiers.length > 0) grouped['other'] = ungroupedTiers

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sponsors</h1>
          <p className="text-sm text-gray-500 mt-1">Manage event sponsors by tier</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiPlus size={16} /> Add Sponsor
        </button>
      </div>

      <div className="relative">
        <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search sponsors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="h-5 w-24 bg-gray-100 rounded animate-pulse" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
                    <div className="h-12 w-24 bg-gray-100 rounded mb-3" />
                    <div className="h-4 w-32 bg-gray-50 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <FiDollarSign size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">
            {search ? 'No sponsors match your search.' : 'No sponsors yet. Add your first sponsor!'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([tier, items]) => (
            <div key={tier}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${TIER_COLORS[tier] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                  {tier.toLowerCase()}
                </span>
                <span className="text-xs text-gray-400">{items.length} sponsor{items.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((sponsor, idx) => (
                  <motion.div
                    key={sponsor._id || sponsor.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="bg-white rounded-xl border border-gray-200 p-5 hover:border-gray-300 transition-colors group"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      {sponsor.logo || sponsor.logoUrl ? (
                        <img
                          src={sponsor.logo || sponsor.logoUrl}
                          alt={sponsor.name}
                          className="w-14 h-14 object-contain rounded-lg bg-gray-50 p-1 border border-gray-100"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 text-xs font-bold">
                          {sponsor.name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">{sponsor.name}</h3>
                        {sponsor.website && (
                          <a
                            href={sponsor.website}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-0.5"
                          >
                            <FiExternalLink size={10} /> Website
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-1 border-t border-gray-100 pt-3">
                      <button
                        onClick={() => openEdit(sponsor)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(sponsor)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 size={14} />
                      </button>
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
              className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editing ? 'Edit Sponsor' : 'Add Sponsor'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Acme Corporation"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Logo URL</label>
                  <input
                    name="logo"
                    value={form.logo}
                    onChange={handleChange}
                    placeholder="https://example.com/logo.png"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  {form.logo && (
                    <div className="mt-2 h-16 w-28 rounded-lg bg-gray-50 border border-gray-100 p-2 inline-flex">
                      <img src={form.logo} alt="" className="h-full w-full object-contain" onError={(e) => e.target.style.display = 'none'} />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Website</label>
                  <input
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://example.com"
                    className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tier *</label>
                  <div className="grid grid-cols-5 gap-2">
                    {TIERS.map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, tier }))}
                        className={`
                          px-2 py-2 rounded-lg text-xs font-medium capitalize border transition-all
                          ${form.tier === tier
                            ? `${TIER_COLORS[tier]} ring-2 ring-blue-500/30`
                            : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        {tier}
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
                    {saving ? 'Saving...' : editing ? 'Update Sponsor' : 'Add Sponsor'}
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
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Delete Sponsor</h3>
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
