import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiClock, FiMapPin, FiChevronDown, FiChevronUp, FiUser } from 'react-icons/fi'
import SectionWrapper from '../../components/ui/SectionWrapper'
import { getActivePublicEvent } from '../../lib/publicEvent'

const defaultDays = ['Day 1 - June 15', 'Day 2 - June 16', 'Day 3 - June 17']
const defaultTracks = ['All', 'Main Stage', 'Technology', 'Design', 'Business', 'Workshop']

const fallbackAgendaData = {
  0: [
    { time: '8:00 AM', duration: '1h', title: 'Registration & Breakfast', speaker: '', track: 'Main Stage', description: 'Pick up your badge, grab a coffee, and start networking with fellow attendees.', room: 'Lobby' },
    { time: '9:00 AM', duration: '1h', title: 'Opening Keynote: The Next Decade', speaker: 'Sarah Chen', track: 'Main Stage', description: 'A visionary talk about the technological shifts that will define the next ten years of innovation, from AI to quantum computing and beyond.', room: 'Hall A' },
    { time: '10:30 AM', duration: '45min', title: 'The State of AI in 2026', speaker: 'Marcus Johnson', track: 'Technology', description: 'An in-depth look at how artificial intelligence has evolved and where it is heading. We explore practical applications, ethical considerations, and emerging research.', room: 'Room 201' },
    { time: '10:30 AM', duration: '45min', title: 'Designing for Accessibility', speaker: 'Anna Lee', track: 'Design', description: 'How to create inclusive digital products that work for everyone, covering WCAG guidelines, assistive technologies, and real-world testing strategies.', room: 'Room 302' },
    { time: '11:30 AM', duration: '45min', title: 'Scaling Engineering Teams', speaker: 'David Kim', track: 'Business', description: 'Strategies for growing your engineering organization while maintaining velocity and culture through structured hiring, onboarding, and mentorship programs.', room: 'Room 201' },
    { time: '1:00 PM', duration: '2h', title: 'Workshop: Building with LLMs', speaker: 'Elena Rodriguez', track: 'Workshop', description: 'Hands-on workshop where you will build a production-ready LLM application from scratch, covering prompt engineering, RAG, fine-tuning, and deployment.', room: 'Workshop Lab' },
    { time: '3:30 PM', duration: '45min', title: 'Panel: Future of Remote Work', speaker: 'Multiple Speakers', track: 'Business', description: 'Industry leaders discuss the evolution of distributed teams, hybrid work models, and the tools shaping modern collaboration.', room: 'Hall A' },
    { time: '5:00 PM', duration: '2h', title: 'Welcome Reception & Networking', speaker: '', track: 'Main Stage', description: 'Mix and mingle with speakers and fellow attendees over drinks and appetizers.', room: 'Rooftop Terrace' },
  ],
  1: [
    { time: '9:00 AM', duration: '1h', title: 'Keynote: Design in the Age of AI', speaker: 'Elena Rodriguez', track: 'Main Stage', description: 'How AI is transforming the design process and what it means for creative professionals, with live demos and practical takeaways.', room: 'Hall A' },
    { time: '10:30 AM', duration: '45min', title: 'Microservices at Scale', speaker: 'David Kim', track: 'Technology', description: 'Lessons learned from running thousands of microservices in production, including observability, resilience patterns, and service mesh architectures.', room: 'Room 201' },
    { time: '10:30 AM', duration: '45min', title: 'Brand Identity Workshop', speaker: 'Lisa Wang', track: 'Design', description: 'An interactive session on crafting compelling brand identities, from strategy and storytelling to visual systems and voice.', room: 'Room 302' },
    { time: '1:00 PM', duration: '2h', title: 'Workshop: Advanced React Patterns', speaker: 'Tom Harris', track: 'Workshop', description: 'Deep dive into advanced React patterns including compound components, render props, custom hooks, and performance optimization techniques.', room: 'Workshop Lab' },
    { time: '3:30 PM', duration: '1h', title: 'Fireside Chat: Founder Stories', speaker: 'Sarah Chen & Marcus Johnson', track: 'Business', description: 'Two successful founders share the real stories behind their companies, including the failures, pivots, and breakthroughs.', room: 'Hall A' },
    { time: '5:00 PM', duration: '3h', title: 'Community Dinner', speaker: '', track: 'Main Stage', description: 'An unforgettable dinner experience with entertainment and surprise guests.', room: 'Grand Ballroom' },
  ],
  2: [
    { time: '9:00 AM', duration: '1h', title: 'Keynote: Building for Billions', speaker: 'Marcus Johnson', track: 'Main Stage', description: 'How to build products that scale to serve billions of users across diverse markets and infrastructure constraints.', room: 'Hall A' },
    { time: '10:30 AM', duration: '45min', title: 'Edge Computing & IoT', speaker: 'James Park', track: 'Technology', description: 'The convergence of edge computing and IoT, and how it is enabling new classes of real-time applications.', room: 'Room 201' },
    { time: '10:30 AM', duration: '45min', title: 'Motion Design Principles', speaker: 'Anna Lee', track: 'Design', description: 'Creating meaningful animations that enhance user experience, covering timing, easing, choreography, and performance.', room: 'Room 302' },
    { time: '1:00 PM', duration: '2h', title: 'Workshop: Cloud Architecture', speaker: 'David Kim', track: 'Workshop', description: 'Design and deploy a production-grade cloud infrastructure using modern tools and best practices.', room: 'Workshop Lab' },
    { time: '3:30 PM', duration: '1h', title: 'Closing Keynote & Awards', speaker: 'Sarah Chen', track: 'Main Stage', description: 'Reflecting on three incredible days and looking ahead to what comes next. Plus, community awards ceremony.', room: 'Hall A' },
    { time: '5:00 PM', duration: '1h', title: 'Farewell Mixer', speaker: '', track: 'Main Stage', description: 'One last chance to connect and say goodbye.', room: 'Rooftop Terrace' },
  ],
}

export default function AgendaPage() {
  const [activeDay, setActiveDay] = useState(0)
  const [activeTrack, setActiveTrack] = useState('All')
  const [expandedItem, setExpandedItem] = useState(null)
  const [days, setDays] = useState(defaultDays)
  const [tracks, setTracks] = useState(defaultTracks)
  const [agendaData, setAgendaData] = useState(fallbackAgendaData)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const event = await getActivePublicEvent()
        if (!active || !event || !Array.isArray(event.agendaItems) || event.agendaItems.length === 0) return

        const grouped = event.agendaItems.reduce((acc, item) => {
          const dateKey = item.startTime
            ? new Date(item.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : 'Unscheduled'
          if (!acc[dateKey]) acc[dateKey] = []
          acc[dateKey].push({
            time: item.startTime
              ? new Date(item.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
              : '',
            duration:
              item.startTime && item.endTime
                ? `${Math.max(15, Math.round((new Date(item.endTime) - new Date(item.startTime)) / 60000))}min`
                : '45min',
            title: item.title,
            speaker: item.speaker || '',
            track: item.track || 'Main Stage',
            description: item.description || '',
            room: 'Main Hall',
          })
          return acc
        }, {})

        const dayLabels = Object.keys(grouped)
        const mappedAgenda = dayLabels.reduce((acc, label, index) => {
          acc[index] = grouped[label]
          return acc
        }, {})

        const uniqueTracks = Array.from(
          new Set(event.agendaItems.map((item) => item.track || 'Main Stage'))
        )

        setDays(dayLabels.length ? dayLabels.map((label, idx) => `Day ${idx + 1} - ${label}`) : defaultDays)
        setAgendaData(dayLabels.length ? mappedAgenda : fallbackAgendaData)
        setTracks(['All', ...uniqueTracks])
        setActiveDay(0)
        setActiveTrack('All')
      } catch {
        // keep fallback agenda
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const dayItems = useMemo(() => agendaData[activeDay] || [], [agendaData, activeDay])
  const filteredItems = dayItems.filter(
    (item) => activeTrack === 'All' || item.track === activeTrack
  )

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20">
        <div className="section-container text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl sm:text-5xl font-bold text-text-primary font-heading mb-4">Event Agenda</h1>
            <p className="section-subtitle">Three days packed with inspiring talks, hands-on workshops, and networking.</p>
          </motion.div>
        </div>
      </section>

      <SectionWrapper>
        {/* Day Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {days.map((day, i) => (
            <button
              key={day}
              onClick={() => { setActiveDay(i); setExpandedItem(null) }}
              className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-colors ${
                activeDay === i
                  ? 'bg-primary text-white'
                  : 'bg-surface text-text-secondary hover:bg-gray-100'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Track Filters */}
        <div className="flex flex-wrap gap-2 mb-10 justify-center">
          {tracks.map((track) => (
            <button
              key={track}
              onClick={() => { setActiveTrack(track); setExpandedItem(null) }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTrack === track
                  ? 'bg-secondary text-white'
                  : 'bg-surface text-text-secondary hover:text-text-primary border border-gray-200'
              }`}
            >
              {track}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeDay}-${activeTrack}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {filteredItems.map((item, i) => {
                const isExpanded = expandedItem === `${activeDay}-${i}`
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="relative"
                  >
                    {/* Timeline line */}
                    {i < filteredItems.length - 1 && (
                      <div className="absolute left-[39px] top-14 bottom-0 w-px bg-gray-200 hidden sm:block" />
                    )}

                    <div
                      onClick={() => setExpandedItem(isExpanded ? null : `${activeDay}-${i}`)}
                      className={`flex gap-4 bg-background rounded-xl p-5 border cursor-pointer transition-all ${
                        isExpanded ? 'border-primary/30 shadow-md' : 'border-gray-100 hover:shadow-sm'
                      }`}
                    >
                      {/* Time */}
                      <div className="flex-shrink-0 w-20 pt-0.5">
                        <div className="flex items-center gap-1.5 text-primary font-semibold text-sm">
                          <FiClock size={13} />
                          {item.time}
                        </div>
                        <div className="text-xs text-text-secondary mt-0.5">{item.duration}</div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-text-primary font-heading">{item.title}</h3>
                            {item.speaker && (
                              <p className="text-sm text-text-secondary flex items-center gap-1 mt-1">
                                <FiUser size={12} /> {item.speaker}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-xs bg-secondary/10 text-secondary px-2.5 py-1 rounded-full font-medium hidden sm:inline-block">
                              {item.track}
                            </span>
                            {isExpanded ? <FiChevronUp size={16} className="text-text-secondary" /> : <FiChevronDown size={16} className="text-text-secondary" />}
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <p className="text-sm text-text-secondary mt-3 leading-relaxed">{item.description}</p>
                              <div className="flex items-center gap-4 mt-3 text-xs text-text-secondary">
                                <span className="flex items-center gap-1"><FiMapPin size={12} /> {item.room}</span>
                                <span className="sm:hidden flex items-center gap-1 bg-secondary/10 text-secondary px-2 py-0.5 rounded-full">{item.track}</span>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          </AnimatePresence>

          {filteredItems.length === 0 && (
            <div className="text-center py-12 text-text-secondary">
              No sessions found for this track.
            </div>
          )}
        </div>
      </SectionWrapper>
    </>
  )
}
