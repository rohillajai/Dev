import api from './api'

export const ADMIN_EVENT_ID_KEY = 'admin_event_id'

export function setAdminEventId(eventId) {
  if (!eventId) return
  localStorage.setItem(ADMIN_EVENT_ID_KEY, eventId)
}

export async function listAdminEvents() {
  const { data } = await api.get('/events', {
    params: { all: true, limit: 100, page: 1 },
  })
  return Array.isArray(data) ? data : data.events || data.data || []
}

export async function getOrInitAdminEventId() {
  const storedId = localStorage.getItem(ADMIN_EVENT_ID_KEY)
  const events = await listAdminEvents()
  if (events.length === 0) return null

  if (storedId && events.some((event) => (event.id || event._id) === storedId)) {
    return storedId
  }

  const nextId = events[0].id || events[0]._id
  localStorage.setItem(ADMIN_EVENT_ID_KEY, nextId)
  return nextId
}
