import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiEye, FiEyeOff, FiChevronUp, FiChevronDown,
  FiEdit2, FiX, FiSave, FiLayers, FiCheck
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

const DEFAULT_SECTIONS = [
  { id: 'hero', name: 'Hero Banner', type: 'hero', visible: true, order: 0, content: { title: 'Welcome to Our Event', subtitle: 'Join us for an amazing experience', ctaText: 'Register Now', ctaLink: '#register' } },
  { id: 'about', name: 'About', type: 'about', visible: true, order: 1, content: { heading: 'About the Event', description: 'A brief description of the event goes here.' } },
  { id: 'speakers', name: 'Speakers', type: 'speakers', visible: true, order: 2, content: { heading: 'Our Speakers', subheading: 'Meet the industry experts' } },
  { id: 'agenda', name: 'Agenda', type: 'agenda', visible: true, order: 3, content: { heading: 'Event Schedule', subheading: 'Plan your day' } },
  { id: 'sponsors', name: 'Sponsors', type: 'sponsors', visible: true, order: 4, content: { heading: 'Our Sponsors', subheading: 'Thanks to our partners' } },
  { id: 'gallery', name: 'Gallery', type: 'gallery', visible: true, order: 5, content: { heading: 'Gallery', subheading: 'Moments from previous events' } },
  { id: 'contact', name: 'Contact', type: 'contact', visible: true, order: 6, content: { heading: 'Get in Touch', email: 'info@event.com', phone: '' } },
]

export default function SectionsPage() {
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingSection, setEditingSection] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [hasChanges, setHasChanges] = useState(false)
  const [eventId, setEventId] = useState(null)

  const loadSections = useCallback(async () => {
    setLoading(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      setEventId(activeEventId)
      if (!activeEventId) {
        setSections(DEFAULT_SECTIONS)
        return
      }
      const { data } = await api.get(`/sections/event/${activeEventId}`)
      const list = Array.isArray(data) ? data : data.sections || data.data || []
      if (list.length > 0) {
        setSections(list.sort((a, b) => (a.order || 0) - (b.order || 0)).map((section) => ({
          ...section,
          name: section.title || section.type,
          visible: section.visible ?? section.isVisible,
          type: (section.type || '').toLowerCase(),
        })))
      } else {
        setSections(DEFAULT_SECTIONS)
      }
    } catch (err) {
      // Use defaults if API not ready
      setSections(DEFAULT_SECTIONS)
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    loadSections()
  }, [loadSections])

  function toggleVisibility(index) {
    setSections((prev) => {
      const updated = [...prev]
      updated[index] = { ...updated[index], visible: !updated[index].visible }
      return updated
    })
    setHasChanges(true)
  }

  function moveSection(index, direction) {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= sections.length) return

    setSections((prev) => {
      const updated = [...prev]
      ;[updated[index], updated[newIndex]] = [updated[newIndex], updated[index]]
      return updated.map((s, i) => ({ ...s, order: i }))
    })
    setHasChanges(true)
  }

  function openEditor(section) {
    setEditingSection(section)
    setEditForm(section.content || {})
  }

  function closeEditor() {
    setEditingSection(null)
    setEditForm({})
  }

  function handleFieldChange(key, value) {
    setEditForm((prev) => ({ ...prev, [key]: value }))
  }

  function saveContentEdits() {
    if (!editingSection) return
    setSections((prev) =>
      prev.map((s) =>
        (s.id || s._id) === (editingSection.id || editingSection._id)
          ? { ...s, content: { ...editForm } }
          : s
      )
    )
    setHasChanges(true)
    closeEditor()
    toast.success('Section content updated')
  }

  async function saveAllSections() {
    if (!eventId) {
      toast.error('Create an event before saving sections')
      return
    }
    setSaving(true)
    try {
      const persisted = []
      for (const [index, section] of sections.entries()) {
        const payload = {
          eventId,
          type: String(section.type || '').toUpperCase(),
          title: section.name || section.title || String(section.type || ''),
          content: section.content || {},
          order: index,
          isVisible: section.visible ?? section.isVisible ?? true,
        }
        const id = section.id || section._id
        if (id && /^[0-9a-f-]{36}$/i.test(id)) {
          const { data } = await api.put(`/sections/${id}`, payload)
          persisted.push(data)
        } else {
          const { data } = await api.post('/sections', payload)
          persisted.push(data)
        }
      }
      await api.put('/sections/reorder', {
        sections: persisted.map((section, index) => ({ id: section.id, order: index })),
      })
      setSections(persisted.map((section) => ({
        ...section,
        name: section.title || section.type,
        visible: section.visible ?? section.isVisible,
        type: (section.type || '').toLowerCase(),
      })))
      setHasChanges(false)
      toast.success('Sections saved successfully')
    } catch (err) {
      toast.error('Failed to save sections')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sections</h1>
          <p className="text-sm text-gray-500 mt-1">Manage visibility and order of event page sections</p>
        </div>
        {hasChanges && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={saveAllSections}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <FiSave size={16} />
            {saving ? 'Saving...' : 'Save Changes'}
          </motion.button>
        )}
      </div>

      {/* Sections list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-gray-100 rounded" />
                  <div className="h-3 w-20 bg-gray-50 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {sections.map((section, index) => (
            <motion.div
              key={section.id || section._id || index}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`
                bg-white rounded-xl border p-4 transition-all
                ${section.visible ? 'border-gray-200' : 'border-gray-100 opacity-60'}
              `}
            >
              <div className="flex items-center gap-4">
                {/* Order number */}
                <div className={`
                  w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0
                  ${section.visible ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-400'}
                `}>
                  {index + 1}
                </div>

                {/* Section info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">{section.name || section.title}</h3>
                    <span className="text-[10px] font-mono text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                      {section.type}
                    </span>
                  </div>
                  {section.content?.heading && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {section.content.heading || section.content.title}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* Reorder */}
                  <div className="flex flex-col">
                    <button
                      onClick={() => moveSection(index, -1)}
                      disabled={index === 0}
                      className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <FiChevronUp size={14} />
                    </button>
                    <button
                      onClick={() => moveSection(index, 1)}
                      disabled={index === sections.length - 1}
                      className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <FiChevronDown size={14} />
                    </button>
                  </div>

                  {/* Toggle visibility */}
                  <button
                    onClick={() => toggleVisibility(index)}
                    className={`
                      p-2 rounded-lg transition-colors
                      ${section.visible
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-gray-400 hover:bg-gray-50'
                      }
                    `}
                    title={section.visible ? 'Hide section' : 'Show section'}
                  >
                    {section.visible ? <FiEye size={15} /> : <FiEyeOff size={15} />}
                  </button>

                  {/* Edit content */}
                  <button
                    onClick={() => openEditor(section)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit content"
                  >
                    <FiEdit2 size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Info note */}
      {!loading && (
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-start gap-3">
            <FiLayers size={16} className="text-blue-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-blue-800">Tip</p>
              <p className="text-xs text-blue-600 mt-0.5">
                Drag sections up or down to reorder them on your event page. Toggle visibility to show or hide sections without deleting them.
                Click the edit icon to modify section content.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Content Editor Modal */}
      <AnimatePresence>
        {editingSection && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
            onClick={closeEditor}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Edit: {editingSection.name}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Modify the content fields for this section</p>
                </div>
                <button onClick={closeEditor} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400">
                  <FiX size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {Object.entries(editForm).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                    {typeof value === 'string' && value.length > 100 ? (
                      <textarea
                        value={value}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                        rows={4}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                      />
                    ) : typeof value === 'boolean' ? (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={value}
                          onChange={(e) => handleFieldChange(key, e.target.checked)}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-600">{value ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    ) : typeof value === 'number' ? (
                      <input
                        type="number"
                        value={value}
                        onChange={(e) => handleFieldChange(key, parseInt(e.target.value) || 0)}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    ) : typeof value === 'object' && value !== null ? (
                      <textarea
                        value={JSON.stringify(value, null, 2)}
                        onChange={(e) => {
                          try {
                            handleFieldChange(key, JSON.parse(e.target.value))
                          } catch {
                            // Invalid JSON, keep raw string temporarily
                          }
                        }}
                        rows={4}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                        placeholder="JSON content"
                      />
                    ) : (
                      <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    )}
                  </div>
                ))}

                {Object.keys(editForm).length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <FiLayers size={24} className="mx-auto mb-2" />
                    <p className="text-sm">No editable content fields for this section.</p>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2.5 shrink-0">
                <button
                  onClick={closeEditor}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={saveContentEdits}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FiCheck size={14} /> Save Content
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
