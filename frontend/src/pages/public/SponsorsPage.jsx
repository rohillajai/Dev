import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiExternalLink } from 'react-icons/fi'
import SectionWrapper from '../../components/ui/SectionWrapper'
import { getActivePublicEvent } from '../../lib/publicEvent'

const fallbackTiers = [
  {
    name: 'Platinum',
    color: 'from-gray-100 to-gray-200',
    borderColor: 'border-gray-300',
    badge: 'bg-gradient-to-r from-gray-600 to-gray-800 text-white',
    sponsors: [
      { name: 'TechCorp', description: 'Global leader in enterprise software solutions, powering the world\'s largest organizations.', url: '#' },
      { name: 'InnovateLabs', description: 'Cutting-edge research and development in AI, machine learning, and quantum computing.', url: '#' },
    ],
  },
  {
    name: 'Gold',
    color: 'from-amber-50 to-amber-100',
    borderColor: 'border-amber-200',
    badge: 'bg-gradient-to-r from-amber-500 to-amber-600 text-white',
    sponsors: [
      { name: 'FutureStack', description: 'Modern developer tools and cloud infrastructure for fast-growing companies.', url: '#' },
      { name: 'CloudNine', description: 'Cloud-native platform helping teams deploy and scale applications effortlessly.', url: '#' },
      { name: 'DevHub', description: 'The largest developer community platform with 5M+ active developers.', url: '#' },
    ],
  },
  {
    name: 'Silver',
    color: 'from-gray-50 to-gray-100',
    borderColor: 'border-gray-200',
    badge: 'bg-gradient-to-r from-gray-400 to-gray-500 text-white',
    sponsors: [
      { name: 'DataFlow', description: 'Real-time data streaming and analytics platform.', url: '#' },
      { name: 'SecureNet', description: 'Cybersecurity solutions for the modern enterprise.', url: '#' },
      { name: 'PixelPerfect', description: 'Design tools loved by creative professionals worldwide.', url: '#' },
      { name: 'CodeForge', description: 'Open-source development platform and tools.', url: '#' },
    ],
  },
  {
    name: 'Bronze',
    color: 'from-orange-50 to-orange-100',
    borderColor: 'border-orange-200',
    badge: 'bg-gradient-to-r from-orange-600 to-orange-700 text-white',
    sponsors: [
      { name: 'StartupKit', description: 'All-in-one toolkit for early-stage startups.', url: '#' },
      { name: 'LearnCode', description: 'Interactive coding education platform.', url: '#' },
      { name: 'AppWorks', description: 'Low-code application development platform.', url: '#' },
      { name: 'MetricsPro', description: 'Business analytics and reporting tools.', url: '#' },
      { name: 'HostFast', description: 'Reliable web hosting and domain services.', url: '#' },
    ],
  },
]

export default function SponsorsPage() {
  const [tiers, setTiers] = useState(fallbackTiers)
  const [eventTitle, setEventTitle] = useState('Innovation Summit 2026')

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const event = await getActivePublicEvent()
        if (!active || !event) return
        setEventTitle(event.title || 'Innovation Summit 2026')
        if (!Array.isArray(event.sponsors) || event.sponsors.length === 0) return

        const styleMap = {
          PLATINUM: { name: 'Platinum', color: 'from-gray-100 to-gray-200', borderColor: 'border-gray-300', badge: 'bg-gradient-to-r from-gray-600 to-gray-800 text-white' },
          GOLD: { name: 'Gold', color: 'from-amber-50 to-amber-100', borderColor: 'border-amber-200', badge: 'bg-gradient-to-r from-amber-500 to-amber-600 text-white' },
          SILVER: { name: 'Silver', color: 'from-gray-50 to-gray-100', borderColor: 'border-gray-200', badge: 'bg-gradient-to-r from-gray-400 to-gray-500 text-white' },
          BRONZE: { name: 'Bronze', color: 'from-orange-50 to-orange-100', borderColor: 'border-orange-200', badge: 'bg-gradient-to-r from-orange-600 to-orange-700 text-white' },
        }

        const grouped = event.sponsors.reduce((acc, sponsor) => {
          const tierKey = sponsor.tier || 'SILVER'
          if (!acc[tierKey]) acc[tierKey] = []
          acc[tierKey].push({
            name: sponsor.name,
            description: sponsor.website || 'Sponsor',
            url: sponsor.website || '#',
          })
          return acc
        }, {})

        const ordered = ['PLATINUM', 'GOLD', 'SILVER', 'BRONZE']
          .filter((tierKey) => grouped[tierKey]?.length)
          .map((tierKey) => ({
            ...styleMap[tierKey],
            sponsors: grouped[tierKey],
          }))

        if (ordered.length > 0) setTiers(ordered)
      } catch {
        // keep fallback data
      }
    })()
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20">
        <div className="section-container text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl sm:text-5xl font-bold text-text-primary font-heading mb-4">Our Sponsors</h1>
            <p className="section-subtitle">{eventTitle} is made possible by the generous support of our sponsors.</p>
          </motion.div>
        </div>
      </section>

      {tiers.map((tier, tierIdx) => (
        <SectionWrapper key={tier.name} bg={tierIdx % 2 === 0 ? '' : 'bg-surface'}>
          <div className="text-center mb-10">
            <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-3 ${tier.badge}`}>
              {tier.name} Sponsors
            </span>
          </div>
          <div className={`grid gap-6 ${
            tier.name === 'Platinum' ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto' :
            tier.name === 'Gold' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
            'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}>
            {tier.sponsors.map((sponsor, i) => (
              <motion.a
                key={sponsor.name}
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }}
                className={`block bg-gradient-to-br ${tier.color} rounded-2xl p-6 border ${tier.borderColor} hover:shadow-lg transition-shadow group`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <span className="font-bold text-lg text-text-primary">{sponsor.name[0]}</span>
                  </div>
                  <FiExternalLink className="text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity" size={16} />
                </div>
                <h3 className="font-semibold text-text-primary text-lg font-heading mb-1">{sponsor.name}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{sponsor.description}</p>
              </motion.a>
            ))}
          </div>
        </SectionWrapper>
      ))}

      {/* Become a Sponsor CTA */}
      <section className="bg-gradient-to-r from-primary to-secondary">
        <SectionWrapper className="text-center">
          <h2 className="text-3xl font-bold text-white font-heading mb-4">Become a Sponsor</h2>
          <p className="text-white/80 max-w-xl mx-auto mb-8">
            Put your brand in front of 2,500+ innovators and industry leaders. Various sponsorship packages are available.
          </p>
          <a
            href="mailto:sponsors@eventhub.com"
            className="inline-block bg-white text-primary font-semibold px-8 py-3 rounded-btn hover:bg-gray-100 transition-colors"
          >
            Contact Us
          </a>
        </SectionWrapper>
      </section>
    </>
  )
}
