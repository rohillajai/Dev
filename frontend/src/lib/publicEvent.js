import api from './api'

export async function getActivePublicEvent() {
  const { data } = await api.get('/events', {
    params: { page: 1, limit: 1 },
  })
  const events = Array.isArray(data) ? data : data.events || data.data || []
  const first = events[0]
  if (!first?.slug) return null
  const detail = await api.get(`/events/${first.slug}`)
  return detail.data
}
