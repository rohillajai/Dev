import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HexColorPicker, HexColorInput } from 'react-colorful'
import {
  FiDroplet, FiType, FiSquare, FiSun, FiMoon,
  FiRotateCcw, FiSave, FiCheck, FiChevronDown, FiMonitor
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import useThemeStore from '../../stores/themeStore'
import { getOrInitAdminEventId } from '../../lib/adminEvent'

// --- Preset Themes ---
const FALLBACK_PRESETS = [
  {
    id: 'modern-blue',
    name: 'Modern Blue',
    colors: {
      primaryColor: '#2563eb',
      secondaryColor: '#7c3aed',
      accentColor: '#f59e0b',
      backgroundColor: '#ffffff',
      surfaceColor: '#f8fafc',
      textPrimaryColor: '#0f172a',
      textSecondaryColor: '#475569',
      primaryHoverColor: '#1d4ed8',
    },
    headingFont: "'Inter', sans-serif",
    bodyFont: "'Inter', sans-serif",
    btnRadius: '8px',
  },
  {
    id: 'dark-elegance',
    name: 'Dark Elegance',
    colors: {
      primaryColor: '#a78bfa',
      secondaryColor: '#ec4899',
      accentColor: '#fbbf24',
      backgroundColor: '#0f172a',
      surfaceColor: '#1e293b',
      textPrimaryColor: '#f1f5f9',
      textSecondaryColor: '#94a3b8',
      primaryHoverColor: '#8b5cf6',
    },
    headingFont: "'Playfair Display', serif",
    bodyFont: "'Inter', sans-serif",
    btnRadius: '8px',
  },
  {
    id: 'warm-sunset',
    name: 'Warm Sunset',
    colors: {
      primaryColor: '#ea580c',
      secondaryColor: '#dc2626',
      accentColor: '#fbbf24',
      backgroundColor: '#fffbeb',
      surfaceColor: '#fff7ed',
      textPrimaryColor: '#1c1917',
      textSecondaryColor: '#78716c',
      primaryHoverColor: '#c2410c',
    },
    headingFont: "'Poppins', sans-serif",
    bodyFont: "'Open Sans', sans-serif",
    btnRadius: '24px',
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    colors: {
      primaryColor: '#059669',
      secondaryColor: '#0d9488',
      accentColor: '#d97706',
      backgroundColor: '#ffffff',
      surfaceColor: '#f0fdf4',
      textPrimaryColor: '#022c22',
      textSecondaryColor: '#4b5563',
      primaryHoverColor: '#047857',
    },
    headingFont: "'Merriweather', serif",
    bodyFont: "'Source Sans Pro', sans-serif",
    btnRadius: '6px',
  },
  {
    id: 'minimal-mono',
    name: 'Minimal Mono',
    colors: {
      primaryColor: '#171717',
      secondaryColor: '#525252',
      accentColor: '#f97316',
      backgroundColor: '#fafafa',
      surfaceColor: '#f5f5f5',
      textPrimaryColor: '#0a0a0a',
      textSecondaryColor: '#737373',
      primaryHoverColor: '#262626',
    },
    headingFont: "'DM Sans', sans-serif",
    bodyFont: "'DM Sans', sans-serif",
    btnRadius: '0px',
  },
]

const GOOGLE_FONTS = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat',
  'Poppins', 'Raleway', 'Playfair Display', 'Merriweather',
  'Source Sans Pro', 'Nunito', 'Ubuntu', 'PT Sans',
  'Work Sans', 'DM Sans', 'Space Grotesk', 'Outfit',
  'Plus Jakarta Sans', 'Manrope', 'Quicksand', 'Oswald',
]

const BTN_STYLES = [
  { id: 'rounded', label: 'Rounded', radius: '8px' },
  { id: 'sharp', label: 'Sharp', radius: '0px' },
  { id: 'pill', label: 'Pill', radius: '9999px' },
  { id: 'subtle', label: 'Subtle', radius: '4px' },
]

const COLOR_FIELDS = [
  { key: 'primaryColor', label: 'Primary' },
  { key: 'secondaryColor', label: 'Secondary' },
  { key: 'accentColor', label: 'Accent' },
  { key: 'backgroundColor', label: 'Background' },
  { key: 'textPrimaryColor', label: 'Text' },
]

// --- Color Picker Component ---
function ColorField({ label, color, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 w-full px-3 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
      >
        <div
          className="w-6 h-6 rounded-md border border-gray-200 shrink-0"
          style={{ backgroundColor: color }}
        />
        <span className="text-xs font-mono text-gray-600 uppercase">{color}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className="absolute z-50 mt-2 left-0 bg-white rounded-xl shadow-xl border border-gray-200 p-3"
          >
            <HexColorPicker color={color} onChange={onChange} style={{ width: 200, height: 160 }} />
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] text-gray-400">#</span>
              <HexColorInput
                color={color}
                onChange={onChange}
                className="flex-1 text-xs font-mono px-2 py-1.5 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// --- Font Selector ---
function FontSelector({ label, value, onChange }) {
  const cleanValue = (value || 'Inter').replace(/'/g, '').split(',')[0].trim()
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <div className="relative">
        <select
          value={cleanValue}
          onChange={(e) => onChange(`'${e.target.value}', sans-serif`)}
          className="w-full appearance-none px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all pr-8"
          style={{ fontFamily: cleanValue }}
        >
          {GOOGLE_FONTS.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </option>
          ))}
        </select>
        <FiChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  )
}

// --- Live Preview Component ---
function LivePreview({ theme }) {
  const {
    primaryColor, secondaryColor, accentColor, backgroundColor,
    surfaceColor, textPrimaryColor, textSecondaryColor,
    headingFont, bodyFont, btnRadius,
  } = theme

  const cleanHeadingFont = (headingFont || 'Inter').replace(/'/g, '').split(',')[0].trim()
  const cleanBodyFont = (bodyFont || 'Inter').replace(/'/g, '').split(',')[0].trim()

  return (
    <div
      className="rounded-xl border border-gray-200 overflow-hidden shadow-sm"
      style={{ backgroundColor, fontFamily: cleanBodyFont, color: textPrimaryColor }}
    >
      {/* Mini hero */}
      <div
        className="relative px-6 py-10 text-center"
        style={{
          background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
        }}
      >
        <p className="text-[10px] uppercase tracking-widest mb-2 text-white/70" style={{ fontFamily: cleanBodyFont }}>
          Preview Event
        </p>
        <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: cleanHeadingFont }}>
          Tech Conference 2026
        </h2>
        <p className="text-xs text-white/80 mb-4" style={{ fontFamily: cleanBodyFont }}>
          April 15-17, 2026 - San Francisco, CA
        </p>
        <button
          className="px-5 py-2 text-xs font-semibold text-white transition-colors"
          style={{
            backgroundColor: accentColor,
            borderRadius: btnRadius,
          }}
        >
          Register Now
        </button>
      </div>

      {/* Content area */}
      <div className="p-5" style={{ backgroundColor }}>
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: 'Speakers', value: '48' },
            { label: 'Sessions', value: '36' },
            { label: 'Attendees', value: '2K+' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="text-center p-3 rounded-lg"
              style={{ backgroundColor: surfaceColor }}
            >
              <div className="text-lg font-bold" style={{ fontFamily: cleanHeadingFont, color: primaryColor }}>
                {stat.value}
              </div>
              <div className="text-[10px]" style={{ color: textSecondaryColor }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Sample card */}
        <div
          className="rounded-lg p-4 mb-4"
          style={{ backgroundColor: surfaceColor, border: `1px solid ${primaryColor}15` }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: secondaryColor }}
            >
              SK
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ fontFamily: cleanHeadingFont, color: textPrimaryColor }}>
                Sarah Kim
              </p>
              <p className="text-[10px]" style={{ color: textSecondaryColor }}>
                VP of Engineering, TechCorp
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: textSecondaryColor }}>
            "The future of technology lies in the intersection of AI and human creativity."
          </p>
        </div>

        {/* Buttons row */}
        <div className="flex gap-2">
          <button
            className="flex-1 px-3 py-2 text-xs font-semibold text-white transition-colors"
            style={{ backgroundColor: primaryColor, borderRadius: btnRadius }}
          >
            Primary
          </button>
          <button
            className="flex-1 px-3 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'transparent',
              borderRadius: btnRadius,
              border: `2px solid ${primaryColor}`,
              color: primaryColor,
            }}
          >
            Outline
          </button>
          <button
            className="flex-1 px-3 py-2 text-xs font-semibold text-white transition-colors"
            style={{ backgroundColor: accentColor, borderRadius: btnRadius }}
          >
            Accent
          </button>
        </div>

        {/* Typography preview */}
        <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${textSecondaryColor}20` }}>
          <p className="text-[10px] uppercase tracking-wider mb-2" style={{ color: textSecondaryColor }}>
            Typography Preview
          </p>
          <h3 className="text-base font-bold mb-1" style={{ fontFamily: cleanHeadingFont, color: textPrimaryColor }}>
            Heading Font: {cleanHeadingFont}
          </h3>
          <p className="text-xs leading-relaxed" style={{ fontFamily: cleanBodyFont, color: textSecondaryColor }}>
            Body Font: {cleanBodyFont}. This is sample body text demonstrating how your chosen fonts
            look together in the event website.
          </p>
        </div>
      </div>
    </div>
  )
}

// --- Main Component ---
export default function ThemeCustomizer() {
  const globalTheme = useThemeStore((s) => s.theme)
  const loadGoogleFont = useThemeStore((s) => s.loadGoogleFont)

  const [theme, setTheme] = useState({ ...globalTheme })
  const [presets, setPresets] = useState(FALLBACK_PRESETS)
  const [activePreset, setActivePreset] = useState(null)
  const [saving, setSaving] = useState(false)
  const [applying, setApplying] = useState(false)
  const [themeId, setThemeId] = useState(null)
  const [eventId, setEventId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('presets')
  const [headerStyle, setHeaderStyle] = useState('dark')

  // Load current theme and presets
  useEffect(() => {
    loadThemeData()
  }, [])

  async function loadThemeData() {
    setLoading(true)
    try {
      const activeEventId = await getOrInitAdminEventId()
      setEventId(activeEventId)

      const [themeRes, presetsRes] = await Promise.allSettled([
        activeEventId ? api.get(`/themes/event/${activeEventId}`) : Promise.reject(new Error('No event selected')),
        api.get('/themes/presets'),
      ])

      if (themeRes.status === 'fulfilled' && themeRes.value.data) {
        const data = themeRes.value.data
        const loadedConfig = data.config || data.theme?.config || null
        if (loadedConfig && loadedConfig.primaryColor) {
          setTheme((prev) => ({ ...prev, ...loadedConfig }))
        }
        setThemeId(data.id || data._id || null)
      }

      if (presetsRes.status === 'fulfilled') {
        const data = presetsRes.value.data
        const list = Array.isArray(data) ? data : data.presets || data.data || []
        if (list.length > 0) setPresets(list)
      }
    } catch (err) {
      // Use defaults
    } finally {
      setLoading(false)
    }
  }

  const updateTheme = useCallback((updates) => {
    setTheme((prev) => {
      const newTheme = { ...prev, ...updates }
      // Load fonts dynamically
      if (updates.headingFont) loadGoogleFont(updates.headingFont)
      if (updates.bodyFont) loadGoogleFont(updates.bodyFont)
      return newTheme
    })
    setActivePreset(null)
  }, [loadGoogleFont])

  function applyPreset(preset) {
    const newTheme = {
      ...theme,
      ...(preset.colors || {}),
      primaryColor: preset.colors?.primaryColor || preset.primaryColor || theme.primaryColor,
      secondaryColor: preset.colors?.secondaryColor || preset.secondaryColor || theme.secondaryColor,
      accentColor: preset.colors?.accentColor || preset.accentColor || theme.accentColor,
      backgroundColor: preset.colors?.backgroundColor || preset.backgroundColor || theme.backgroundColor,
      surfaceColor: preset.colors?.surfaceColor || preset.surfaceColor || theme.surfaceColor,
      textPrimaryColor: preset.colors?.textPrimaryColor || preset.textPrimaryColor || theme.textPrimaryColor,
      textSecondaryColor: preset.colors?.textSecondaryColor || preset.textSecondaryColor || theme.textSecondaryColor,
      primaryHoverColor: preset.colors?.primaryHoverColor || preset.primaryHoverColor || theme.primaryHoverColor,
      headingFont: preset.headingFont || theme.headingFont,
      bodyFont: preset.bodyFont || theme.bodyFont,
      btnRadius: preset.btnRadius || theme.btnRadius,
    }
    setTheme(newTheme)
    setActivePreset(preset.id || preset._id)
    if (newTheme.headingFont) loadGoogleFont(newTheme.headingFont)
    if (newTheme.bodyFont) loadGoogleFont(newTheme.bodyFont)
    toast.success(`Applied "${preset.name}" preset`)
  }

  function resetToDefault() {
    setTheme({
      primaryColor: '#2563eb',
      primaryHoverColor: '#1d4ed8',
      secondaryColor: '#7c3aed',
      accentColor: '#f59e0b',
      backgroundColor: '#ffffff',
      surfaceColor: '#f8fafc',
      textPrimaryColor: '#0f172a',
      textSecondaryColor: '#475569',
      headingFont: "'Inter', sans-serif",
      bodyFont: "'Inter', sans-serif",
      btnRadius: '8px',
    })
    setActivePreset(null)
    toast.success('Reset to default theme')
  }

  async function saveTheme() {
    setSaving(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      if (!activeEventId) {
        toast.error('Create an event before saving a theme')
        return
      }

      const payload = {
        name: 'Custom Theme',
        config: theme,
        eventId: activeEventId,
      }

      if (themeId) {
        await api.put(`/themes/${themeId}`, {
          name: payload.name,
          config: payload.config,
        })
      } else {
        const { data } = await api.post('/themes', payload)
        setThemeId(data.id || data._id || null)
      }
      toast.success('Theme saved successfully')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save theme')
    } finally {
      setSaving(false)
    }
  }

  async function applyThemeToEvent() {
    setApplying(true)
    try {
      const activeEventId = eventId || await getOrInitAdminEventId()
      if (!activeEventId) {
        toast.error('Create an event before applying a theme')
        return
      }

      let idToApply = themeId
      if (idToApply) {
        await api.put(`/themes/${idToApply}`, {
          name: 'Custom Theme',
          config: theme,
        })
      } else {
        const { data } = await api.post('/themes', {
          name: 'Custom Theme',
          config: theme,
          eventId: activeEventId,
        })
        idToApply = data.id || data._id
        setThemeId(idToApply)
      }

      if (idToApply) {
        await api.post(`/themes/${idToApply}/apply`, { eventId: activeEventId })
      }

      // Apply to the live site too
      const setGlobalTheme = useThemeStore.getState().setTheme
      setGlobalTheme(theme)
      toast.success('Theme applied to event')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply theme')
    } finally {
      setApplying(false)
    }
  }

  // Load all preset fonts on mount
  useEffect(() => {
    GOOGLE_FONTS.forEach((font) => loadGoogleFont(`'${font}', sans-serif`))
  }, [loadGoogleFont])

  const sections = [
    { id: 'presets', label: 'Presets', icon: FiMonitor },
    { id: 'colors', label: 'Colors', icon: FiDroplet },
    { id: 'typography', label: 'Typography', icon: FiType },
    { id: 'buttons', label: 'Buttons', icon: FiSquare },
    { id: 'header', label: 'Header Style', icon: FiSun },
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse" />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Theme Customizer</h1>
        <p className="text-sm text-gray-500 mt-1">Design and customize the look of your event website</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left Panel - Controls */}
        <div className="xl:col-span-3 space-y-4">
          {/* Section tabs */}
          <div className="flex flex-wrap gap-1.5 bg-white rounded-xl border border-gray-200 p-1.5">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`
                  flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all
                  ${activeSection === s.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }
                `}
              >
                <s.icon size={13} />
                {s.label}
              </button>
            ))}
          </div>

          {/* Preset Themes */}
          <AnimatePresence mode="wait">
            {activeSection === 'presets' && (
              <motion.div
                key="presets"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.12 }}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Preset Themes</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {presets.map((preset) => {
                    const isActive = activePreset === (preset.id || preset._id)
                    const colors = preset.colors || preset
                    return (
                      <button
                        key={preset.id || preset._id || preset.name}
                        onClick={() => applyPreset(preset)}
                        className={`
                          relative text-left rounded-xl border-2 overflow-hidden transition-all
                          ${isActive
                            ? 'border-blue-500 ring-2 ring-blue-500/20'
                            : 'border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        {/* Preset thumbnail */}
                        <div className="h-16 relative" style={{
                          background: `linear-gradient(135deg, ${colors.primaryColor || '#2563eb'} 0%, ${colors.secondaryColor || '#7c3aed'} 100%)`,
                        }}>
                          <div className="absolute inset-x-3 bottom-2 flex gap-1">
                            {[colors.accentColor, colors.backgroundColor, colors.textPrimaryColor].filter(Boolean).map((c, i) => (
                              <div key={i} className="w-4 h-4 rounded-full border-2 border-white/50" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                          {isActive && (
                            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white flex items-center justify-center">
                              <FiCheck size={12} className="text-blue-600" />
                            </div>
                          )}
                        </div>
                        <div className="px-3 py-2.5 bg-white">
                          <p className="text-xs font-medium text-gray-900">{preset.name}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* Colors */}
            {activeSection === 'colors' && (
              <motion.div
                key="colors"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.12 }}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Color Customization</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {COLOR_FIELDS.map((field) => (
                    <ColorField
                      key={field.key}
                      label={field.label}
                      color={theme[field.key] || '#000000'}
                      onChange={(color) => updateTheme({ [field.key]: color })}
                    />
                  ))}
                </div>

                {/* Color swatches preview */}
                <div className="mt-5 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-2">Active Palette</p>
                  <div className="flex gap-1.5">
                    {COLOR_FIELDS.map((field) => (
                      <div
                        key={field.key}
                        className="flex-1 h-8 rounded-lg first:rounded-l-xl last:rounded-r-xl border border-white shadow-sm"
                        style={{ backgroundColor: theme[field.key] }}
                        title={`${field.label}: ${theme[field.key]}`}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Typography */}
            {activeSection === 'typography' && (
              <motion.div
                key="typography"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.12 }}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Typography</h3>
                <div className="space-y-4">
                  <FontSelector
                    label="Heading Font"
                    value={theme.headingFont}
                    onChange={(v) => updateTheme({ headingFont: v })}
                  />
                  <FontSelector
                    label="Body Font"
                    value={theme.bodyFont}
                    onChange={(v) => updateTheme({ bodyFont: v })}
                  />

                  {/* Font preview */}
                  <div className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                    <p className="text-xs text-gray-400 mb-2">Preview</p>
                    <h4
                      className="text-lg font-bold text-gray-900 mb-1"
                      style={{ fontFamily: (theme.headingFont || 'Inter').replace(/'/g, '') }}
                    >
                      The quick brown fox jumps
                    </h4>
                    <p
                      className="text-sm text-gray-600"
                      style={{ fontFamily: (theme.bodyFont || 'Inter').replace(/'/g, '') }}
                    >
                      Over the lazy dog. This is how your body text will appear across the event website with the selected font family.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Button Styles */}
            {activeSection === 'buttons' && (
              <motion.div
                key="buttons"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.12 }}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Button Style</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {BTN_STYLES.map((style) => {
                    const isActive = theme.btnRadius === style.radius
                    return (
                      <button
                        key={style.id}
                        onClick={() => updateTheme({ btnRadius: style.radius })}
                        className={`
                          p-4 rounded-xl border-2 transition-all text-center
                          ${isActive
                            ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/50'
                            : 'border-gray-200 hover:border-gray-300'
                          }
                        `}
                      >
                        {/* Button preview */}
                        <div
                          className="mx-auto w-full h-9 mb-2 flex items-center justify-center text-white text-xs font-medium"
                          style={{
                            backgroundColor: theme.primaryColor,
                            borderRadius: style.radius,
                          }}
                        >
                          Button
                        </div>
                        <p className="text-xs font-medium text-gray-700">{style.label}</p>
                        <p className="text-[10px] text-gray-400">{style.radius}</p>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* Header Style */}
            {activeSection === 'header' && (
              <motion.div
                key="header"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.12 }}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Header & Footer Style</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setHeaderStyle('light')}
                    className={`
                      p-4 rounded-xl border-2 transition-all
                      ${headerStyle === 'light'
                        ? 'border-blue-500 ring-2 ring-blue-500/20'
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="h-20 rounded-lg overflow-hidden border border-gray-200 mb-2">
                      <div className="h-5 bg-white border-b border-gray-200 flex items-center px-2 gap-1">
                        <div className="w-1 h-1 rounded-full bg-gray-400" />
                        <div className="w-1 h-1 rounded-full bg-gray-400" />
                        <div className="w-1 h-1 rounded-full bg-gray-400" />
                      </div>
                      <div className="h-full bg-gray-50" />
                    </div>
                    <div className="flex items-center justify-center gap-1.5">
                      <FiSun size={13} className="text-amber-500" />
                      <span className="text-xs font-medium text-gray-700">Light</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setHeaderStyle('dark')}
                    className={`
                      p-4 rounded-xl border-2 transition-all
                      ${headerStyle === 'dark'
                        ? 'border-blue-500 ring-2 ring-blue-500/20'
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="h-20 rounded-lg overflow-hidden border border-gray-200 mb-2">
                      <div className="h-5 bg-gray-900 flex items-center px-2 gap-1">
                        <div className="w-1 h-1 rounded-full bg-gray-500" />
                        <div className="w-1 h-1 rounded-full bg-gray-500" />
                        <div className="w-1 h-1 rounded-full bg-gray-500" />
                      </div>
                      <div className="h-full bg-gray-50" />
                    </div>
                    <div className="flex items-center justify-center gap-1.5">
                      <FiMoon size={13} className="text-indigo-500" />
                      <span className="text-xs font-medium text-gray-700">Dark</span>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action bar */}
          <div className="bg-white rounded-xl border border-gray-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={resetToDefault}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <FiRotateCcw size={13} /> Reset to Default
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={saveTheme}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                <FiSave size={13} /> {saving ? 'Saving...' : 'Save Theme'}
              </button>
              <button
                onClick={applyThemeToEvent}
                disabled={applying}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <FiCheck size={13} /> {applying ? 'Applying...' : 'Apply to Event'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel - Live Preview */}
        <div className="xl:col-span-2">
          <div className="sticky top-20">
            <div className="flex items-center gap-2 mb-3">
              <FiMonitor size={14} className="text-gray-400" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Live Preview</span>
            </div>
            <LivePreview theme={theme} />
          </div>
        </div>
      </div>
    </div>
  )
}
