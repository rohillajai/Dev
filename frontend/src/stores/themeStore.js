import { create } from 'zustand'
import api from '../lib/api'

const defaultTheme = {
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
}

const googleFonts = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins',
  'Raleway',
  'Playfair Display',
  'Merriweather',
  'Nunito',
  'Source Sans Pro',
  'Ubuntu',
  'Oswald',
  'Quicksand',
  'Work Sans',
  'DM Sans',
  'Space Grotesk',
  'Outfit',
  'Plus Jakarta Sans',
  'Manrope',
]

function applyTheme(config) {
  const root = document.documentElement
  root.style.setProperty('--color-primary', config.primaryColor)
  root.style.setProperty('--color-primary-hover', config.primaryHoverColor)
  root.style.setProperty('--color-secondary', config.secondaryColor)
  root.style.setProperty('--color-accent', config.accentColor)
  root.style.setProperty('--color-background', config.backgroundColor)
  root.style.setProperty('--color-surface', config.surfaceColor)
  root.style.setProperty('--color-text-primary', config.textPrimaryColor)
  root.style.setProperty('--color-text-secondary', config.textSecondaryColor)
  root.style.setProperty('--font-heading', config.headingFont)
  root.style.setProperty('--font-body', config.bodyFont)
  root.style.setProperty('--btn-radius', config.btnRadius)
}

function loadGoogleFont(fontFamily) {
  const cleanName = fontFamily.replace(/'/g, '').split(',')[0].trim()
  const id = `google-font-${cleanName.replace(/\s+/g, '-').toLowerCase()}`
  if (document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(cleanName)}:wght@300;400;500;600;700&display=swap`
  document.head.appendChild(link)
}

const useThemeStore = create((set) => ({
  theme: { ...defaultTheme },
  googleFonts,
  isLoading: false,

  setTheme: (config) => {
    const merged = { ...defaultTheme, ...config }
    applyTheme(merged)
    if (merged.headingFont) loadGoogleFont(merged.headingFont)
    if (merged.bodyFont) loadGoogleFont(merged.bodyFont)
    set({ theme: merged })
  },

  loadTheme: async (eventSlug) => {
    set({ isLoading: true })
    try {
      const { data } = await api.get(`/events/${eventSlug}/theme`)
      const config = { ...defaultTheme, ...data.theme }
      applyTheme(config)
      if (config.headingFont) loadGoogleFont(config.headingFont)
      if (config.bodyFont) loadGoogleFont(config.bodyFont)
      set({ theme: config, isLoading: false })
    } catch {
      applyTheme(defaultTheme)
      set({ theme: { ...defaultTheme }, isLoading: false })
    }
  },

  loadGoogleFont,
}))

export default useThemeStore
