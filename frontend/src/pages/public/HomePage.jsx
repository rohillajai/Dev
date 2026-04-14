import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiCalendar, FiMapPin, FiUsers, FiMic, FiZap, FiGlobe,
  FiArrowRight, FiClock, FiStar
} from 'react-icons/fi'
import SectionWrapper from '../../components/ui/SectionWrapper'
import Button from '../../components/ui/Button'
import { getActivePublicEvent } from '../../lib/publicEvent'

/* ──────────── Mock Data ──────────── */
const defaultEventInfo = {
  title: 'Innovation Summit 2026',
  tagline: 'Where Ideas Shape the Future',
  date: 'June 15-17, 2026',
  venue: 'San Francisco Convention Center',
  attendees: '2,500+',
}

const highlights = [
  { icon: FiMic, title: 'World-Class Speakers', description: '50+ industry leaders sharing insights on technology, design, and business innovation.' },
  { icon: FiUsers, title: 'Networking', description: 'Connect with 2,500+ professionals, founders, and creators from around the globe.' },
  { icon: FiZap, title: 'Hands-on Workshops', description: 'Participate in interactive sessions covering AI, Web3, product design, and more.' },
  { icon: FiGlobe, title: 'Global Community', description: 'Attendees from 40+ countries making this a truly international experience.' },
]

const defaultFeaturedSpeakers = [
  { name: 'Sarah Chen', title: 'CTO, FutureTech', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop&crop=face', topic: 'The Future of AI' },
  { name: 'Marcus Johnson', title: 'CEO, InnovateCo', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face', topic: 'Building at Scale' },
  { name: 'Elena Rodriguez', title: 'VP Design, Pixel', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300&h=300&fit=crop&crop=face', topic: 'Design Systems' },
  { name: 'David Kim', title: 'Founder, CloudBase', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face', topic: 'Cloud Architecture' },
]

const defaultAgendaPreview = [
  { time: '9:00 AM', title: 'Opening Keynote', speaker: 'Sarah Chen', track: 'Main Stage' },
  { time: '10:30 AM', title: 'The State of AI in 2026', speaker: 'Marcus Johnson', track: 'Technology' },
  { time: '1:00 PM', title: 'Design Workshop', speaker: 'Elena Rodriguez', track: 'Workshop' },
  { time: '3:00 PM', title: 'Fireside Chat: Scaling Startups', speaker: 'David Kim', track: 'Business' },
]

const defaultSponsors = [
  { name: 'TechCorp', tier: 'platinum' },
  { name: 'InnovateLabs', tier: 'platinum' },
  { name: 'FutureStack', tier: 'gold' },
  { name: 'CloudNine', tier: 'gold' },
  { name: 'DevHub', tier: 'gold' },
  { name: 'DataFlow', tier: 'silver' },
]

/* ──────────── Hero Section ──────────── */
function HeroSection({ eventInfo, stats }) {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

      <div className="section-container relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-6">
            <FiCalendar size={14} />
            <span>{eventInfo.date}</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-bold text-text-primary font-heading leading-tight mb-6"
        >
          {eventInfo.title}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-xl sm:text-2xl text-text-secondary max-w-2xl mx-auto mb-4"
        >
          {eventInfo.tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex items-center justify-center gap-4 text-text-secondary mb-10"
        >
          <span className="flex items-center gap-1.5 text-sm">
            <FiMapPin size={14} />
            {eventInfo.venue}
          </span>
          <span className="text-gray-300">|</span>
          <span className="flex items-center gap-1.5 text-sm">
            <FiUsers size={14} />
            {eventInfo.attendees} Attendees
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link to="/contact">
            <Button variant="primary" size="lg">
              Register Now
              <FiArrowRight className="ml-2" />
            </Button>
          </Link>
          <Link to="/agenda">
            <Button variant="outline" size="lg">
              View Agenda
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-8 mt-20 max-w-3xl mx-auto"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-primary font-heading">{stat.num}</div>
              <div className="text-sm text-text-secondary mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ──────────── Highlights Section ──────────── */
function HighlightsSection() {
  return (
    <SectionWrapper bg="bg-surface">
      <div className="text-center mb-14">
        <h2 className="section-title">Why Attend?</h2>
        <p className="section-subtitle">
          Everything you need for an unforgettable event experience.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {highlights.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-background rounded-2xl p-6 border border-gray-100 hover:shadow-lg transition-shadow group"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors text-primary">
              <item.icon size={22} />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-2 font-heading">{item.title}</h3>
            <p className="text-sm text-text-secondary leading-relaxed">{item.description}</p>
          </motion.div>
        ))}
      </div>
    </SectionWrapper>
  )
}

/* ──────────── Featured Speakers ──────────── */
function FeaturedSpeakers({ featuredSpeakers }) {
  return (
    <SectionWrapper>
      <div className="text-center mb-14">
        <h2 className="section-title">Featured Speakers</h2>
        <p className="section-subtitle">
          Learn from the best minds in technology and business.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {featuredSpeakers.map((speaker, i) => (
          <motion.div
            key={speaker.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center group"
          >
            <div className="relative w-32 h-32 mx-auto mb-4">
              <img
                src={speaker.image}
                alt={speaker.name}
                className="w-full h-full rounded-full object-cover border-4 border-surface group-hover:border-primary transition-colors"
              />
            </div>
            <h3 className="text-lg font-semibold text-text-primary font-heading">{speaker.name}</h3>
            <p className="text-sm text-text-secondary mb-1">{speaker.title}</p>
            <span className="inline-block text-xs bg-primary/10 text-primary px-3 py-1 rounded-full font-medium">
              {speaker.topic}
            </span>
          </motion.div>
        ))}
      </div>
      <div className="text-center mt-10">
        <Link to="/speakers">
          <Button variant="outline">
            View All Speakers <FiArrowRight className="ml-2" />
          </Button>
        </Link>
      </div>
    </SectionWrapper>
  )
}

/* ──────────── Agenda Preview ──────────── */
function AgendaPreview({ agendaPreview }) {
  return (
    <SectionWrapper bg="bg-surface">
      <div className="text-center mb-14">
        <h2 className="section-title">Event Schedule</h2>
        <p className="section-subtitle">
          A sneak peek at what's in store for Day 1.
        </p>
      </div>
      <div className="max-w-2xl mx-auto space-y-4">
        {agendaPreview.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="flex items-start gap-4 bg-background rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex-shrink-0 w-20 text-center">
              <div className="flex items-center gap-1.5 text-primary font-semibold text-sm">
                <FiClock size={14} />
                {item.time}
              </div>
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-text-primary font-heading">{item.title}</h4>
              <p className="text-sm text-text-secondary">{item.speaker}</p>
            </div>
            <span className="text-xs bg-secondary/10 text-secondary px-3 py-1 rounded-full font-medium flex-shrink-0 hidden sm:inline-block">
              {item.track}
            </span>
          </motion.div>
        ))}
      </div>
      <div className="text-center mt-10">
        <Link to="/agenda">
          <Button variant="outline">
            Full Agenda <FiArrowRight className="ml-2" />
          </Button>
        </Link>
      </div>
    </SectionWrapper>
  )
}

/* ──────────── Sponsors Bar ──────────── */
function SponsorsBar({ sponsors }) {
  return (
    <SectionWrapper>
      <div className="text-center mb-14">
        <h2 className="section-title">Our Sponsors</h2>
        <p className="section-subtitle">
          Proudly supported by industry leaders.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-10">
        {sponsors.map((sponsor) => (
          <motion.div
            key={sponsor.name}
            whileHover={{ scale: 1.05 }}
            className="bg-surface border border-gray-100 rounded-xl px-8 py-4 text-text-secondary font-semibold text-lg hover:text-primary hover:border-primary/30 transition-colors cursor-pointer"
          >
            {sponsor.name}
          </motion.div>
        ))}
      </div>
      <div className="text-center mt-10">
        <Link to="/sponsors">
          <Button variant="ghost" size="sm">
            View All Sponsors <FiArrowRight className="ml-2" />
          </Button>
        </Link>
      </div>
    </SectionWrapper>
  )
}

/* ──────────── CTA Section ──────────── */
function CTASection() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIxLjUiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvc3ZnPg==')] opacity-50" />
      <SectionWrapper className="relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <FiStar className="mx-auto text-white/80 mb-4" size={32} />
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 font-heading">
            Ready to Join Us?
          </h2>
          <p className="text-lg text-white/80 max-w-xl mx-auto mb-8">
            Secure your spot at the most anticipated event of 2026.
            Early bird tickets are selling fast!
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contact">
              <Button className="!bg-white !text-primary hover:!bg-gray-100" size="lg">
                Get Your Ticket
              </Button>
            </Link>
            <Link to="/about">
              <Button className="!border-white !text-white hover:!bg-white/10 !bg-transparent border-2" size="lg">
                Learn More
              </Button>
            </Link>
          </div>
        </motion.div>
      </SectionWrapper>
    </section>
  )
}

/* ──────────── Main Page ──────────── */
export default function HomePage() {
  const [eventInfo, setEventInfo] = useState(defaultEventInfo)
  const [featuredSpeakers, setFeaturedSpeakers] = useState(defaultFeaturedSpeakers)
  const [agendaPreview, setAgendaPreview] = useState(defaultAgendaPreview)
  const [sponsors, setSponsors] = useState(defaultSponsors)

  const stats = useMemo(
    () => [
      { num: `${featuredSpeakers.length || 0}+`, label: 'Speakers' },
      { num: eventInfo.attendees || '2,500+', label: 'Attendees' },
      { num: '3', label: 'Days' },
      { num: `${agendaPreview.length || 0}+`, label: 'Sessions' },
    ],
    [featuredSpeakers.length, eventInfo.attendees, agendaPreview.length]
  )

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const event = await getActivePublicEvent()
        if (!active || !event) return

        const dateValue = event.date
          ? new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : defaultEventInfo.date

        setEventInfo({
          title: event.title || defaultEventInfo.title,
          tagline: event.description || defaultEventInfo.tagline,
          date: dateValue,
          venue: event.venue || defaultEventInfo.venue,
          attendees: defaultEventInfo.attendees,
        })

        if (Array.isArray(event.speakers) && event.speakers.length > 0) {
          setFeaturedSpeakers(
            event.speakers.slice(0, 4).map((speaker) => ({
              name: speaker.name,
              title: speaker.title || 'Speaker',
              image:
                speaker.photo ||
                'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face',
              topic: speaker.title || 'Featured Session',
            }))
          )
        }

        if (Array.isArray(event.agendaItems) && event.agendaItems.length > 0) {
          setAgendaPreview(
            event.agendaItems.slice(0, 4).map((item) => ({
              time: item.startTime
                ? new Date(item.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                : '',
              title: item.title,
              speaker: item.speaker || 'TBA',
              track: item.track || 'Main Stage',
            }))
          )
        }

        if (Array.isArray(event.sponsors) && event.sponsors.length > 0) {
          setSponsors(
            event.sponsors.map((sponsor) => ({
              name: sponsor.name,
              tier: (sponsor.tier || 'SILVER').toLowerCase(),
            }))
          )
        }
      } catch {
        // keep defaults if API is unavailable
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <HeroSection eventInfo={eventInfo} stats={stats} />
      <HighlightsSection />
      <FeaturedSpeakers featuredSpeakers={featuredSpeakers} />
      <AgendaPreview agendaPreview={agendaPreview} />
      <SponsorsBar sponsors={sponsors} />
      <CTASection />
    </>
  )
}
