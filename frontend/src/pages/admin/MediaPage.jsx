import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import {
  FiUploadCloud, FiTrash2, FiCopy, FiImage, FiCheck,
  FiX, FiSearch, FiGrid, FiList, FiDownload
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

export default function MediaPage() {
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const [viewMode, setViewMode] = useState('grid')
  const [eventId, setEventId] = useState(null)

  const loadMedia = useCallback(async () => {
    setLoading(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      setEventId(activeEventId)
      if (!activeEventId) {
        setMedia([])
        return
      }
      const { data } = await api.get(`/media/event/${activeEventId}`)
      const list = Array.isArray(data) ? data : data.media || data.files || data.data || []
      setMedia(list)
    } catch (err) {
      toast.error('Failed to load media')
    } finally {
      setLoading(false)
    }
  }, [eventId])

  useEffect(() => {
    loadMedia()
  }, [loadMedia])

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!eventId) {
      toast.error('Create an event before uploading media')
      return
    }
    if (acceptedFiles.length === 0) return
    setUploading(true)
    let successCount = 0
    let failCount = 0

    for (const file of acceptedFiles) {
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('eventId', eventId)
        await api.post('/media/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
        successCount++
      } catch (err) {
        failCount++
        console.error('Upload failed for:', file.name, err)
      }
    }

    if (successCount > 0) toast.success(`${successCount} file${successCount > 1 ? 's' : ''} uploaded`)
    if (failCount > 0) toast.error(`${failCount} file${failCount > 1 ? 's' : ''} failed to upload`)

    setUploading(false)
    loadMedia()
  }, [eventId, loadMedia])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
    },
    multiple: true,
  })

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await api.delete(`/media/${deleteTarget._id || deleteTarget.id}`)
      toast.success('File deleted')
      setDeleteTarget(null)
      loadMedia()
    } catch (err) {
      toast.error('Failed to delete file')
    }
  }

  function copyUrl(item) {
    const url = item.url || item.fileUrl || item.path || ''
    if (!url) {
      toast.error('No URL available')
      return
    }
    const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`
    navigator.clipboard.writeText(fullUrl).then(() => {
      setCopiedId(item._id || item.id)
      toast.success('URL copied to clipboard')
      setTimeout(() => setCopiedId(null), 2000)
    }).catch(() => {
      toast.error('Failed to copy URL')
    })
  }

  function getImageUrl(item) {
    const url = item.url || item.fileUrl || item.path || item.thumbnail || ''
    if (!url) return null
    return url.startsWith('http') ? url : `${api.defaults.baseURL.replace('/api', '')}${url}`
  }

  const filtered = media.filter((item) => {
    const name = item.filename || item.originalName || item.name || ''
    return name.toLowerCase().includes(search.toLowerCase())
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
          <p className="text-sm text-gray-500 mt-1">{media.length} file{media.length !== 1 ? 's' : ''} uploaded</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="p-2.5 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-gray-700 hover:border-gray-300 transition-colors"
          >
            {viewMode === 'grid' ? <FiList size={16} /> : <FiGrid size={16} />}
          </button>
        </div>
      </div>

      {/* Upload zone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
          ${isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
          }
          ${uploading ? 'pointer-events-none opacity-60' : ''}
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isDragActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
            <FiUploadCloud size={22} />
          </div>
          {uploading ? (
            <div>
              <p className="text-sm font-medium text-gray-700">Uploading...</p>
              <div className="mt-2 h-1.5 w-40 bg-gray-200 rounded-full overflow-hidden mx-auto">
                <div className="h-full bg-blue-500 rounded-full animate-pulse w-2/3" />
              </div>
            </div>
          ) : isDragActive ? (
            <p className="text-sm font-medium text-blue-600">Drop files here to upload</p>
          ) : (
            <div>
              <p className="text-sm font-medium text-gray-700">
                Drag & drop images here, or <span className="text-blue-600">browse</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF, WebP, SVG up to 10MB</p>
            </div>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <FiSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Media grid/list */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square bg-white rounded-xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <FiImage size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm">
            {search ? 'No files match your search.' : 'No media files yet. Upload your first image!'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((item, idx) => {
            const url = getImageUrl(item)
            const name = item.filename || item.originalName || item.name || 'Untitled'
            const isCopied = copiedId === (item._id || item.id)
            return (
              <motion.div
                key={item._id || item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.02 }}
                className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors"
              >
                <div className="aspect-square bg-gray-50 flex items-center justify-center">
                  {url ? (
                    <img src={url} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <FiImage size={24} className="text-gray-300" />
                  )}
                </div>
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); copyUrl(item) }}
                    className="p-2 bg-white rounded-lg text-gray-700 hover:bg-gray-100 transition-colors shadow-sm"
                    title="Copy URL"
                  >
                    {isCopied ? <FiCheck size={14} className="text-green-600" /> : <FiCopy size={14} />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteTarget(item) }}
                    className="p-2 bg-white rounded-lg text-red-600 hover:bg-red-50 transition-colors shadow-sm"
                    title="Delete"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
                <div className="px-3 py-2 border-t border-gray-100">
                  <p className="text-xs text-gray-700 font-medium truncate">{name}</p>
                  {item.size && (
                    <p className="text-[10px] text-gray-400">{(item.size / 1024).toFixed(0)} KB</p>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {filtered.map((item, idx) => {
            const url = getImageUrl(item)
            const name = item.filename || item.originalName || item.name || 'Untitled'
            const isCopied = copiedId === (item._id || item.id)
            return (
              <motion.div
                key={item._id || item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.02 }}
                className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                  {url ? (
                    <img src={url} alt={name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiImage size={16} className="text-gray-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
                  <p className="text-xs text-gray-400">
                    {item.size ? `${(item.size / 1024).toFixed(0)} KB` : ''}
                    {item.mimetype ? ` - ${item.mimetype}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => copyUrl(item)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Copy URL"
                  >
                    {isCopied ? <FiCheck size={14} className="text-green-600" /> : <FiCopy size={14} />}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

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
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Delete File</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete this file? This action cannot be undone.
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
