import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiTwitter, FiLinkedin, FiGlobe } from 'react-icons/fi'
import SectionWrapper from '../../components/ui/SectionWrapper'
import { getActivePublicEvent } from '../../lib/publicEvent'

const fallbackSpeakers = [
  {
    name: 'Sarah Chen',
    title: 'CTO',
    company: 'FutureTech',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face',
    bio: 'Sarah is a visionary technology leader with 15+ years of experience building products used by millions. She previously led engineering at three successful startups and is a frequent keynote speaker on AI, distributed systems, and engineering leadership.',
    topics: ['AI', 'Leadership', 'Engineering'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'Marcus Johnson',
    title: 'CEO',
    company: 'InnovateCo',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    bio: 'Marcus is a serial entrepreneur who has founded three companies and raised over $200M in venture funding. His passion lies in building products that scale globally and creating inclusive workplaces.',
    topics: ['Startups', 'Scale', 'Product'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'Elena Rodriguez',
    title: 'VP of Design',
    company: 'Pixel Studios',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
    bio: 'Elena leads a global design team of 80+ designers. She is a pioneer in design systems, AI-assisted design tools, and accessible digital experiences, and has been recognized as one of the top 50 designers in tech.',
    topics: ['Design Systems', 'AI in Design', 'Accessibility'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'David Kim',
    title: 'Founder',
    company: 'CloudBase',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    bio: 'David is a cloud infrastructure expert and the founder of CloudBase, a platform used by over 10,000 companies. He holds multiple patents in distributed computing and is an active open-source contributor.',
    topics: ['Cloud', 'Infrastructure', 'Open Source'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'Anna Lee',
    title: 'Head of UX',
    company: 'DesignLab',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
    bio: 'Anna is an award-winning UX designer focused on accessibility and inclusive design. She has consulted for Fortune 500 companies and teaches design thinking at Stanford.',
    topics: ['UX', 'Accessibility', 'Design Thinking'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'James Park',
    title: 'Director of Engineering',
    company: 'EdgeNet',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
    bio: 'James specializes in edge computing and IoT platforms. He leads the engineering team at EdgeNet where they are building the next generation of distributed edge infrastructure.',
    topics: ['Edge Computing', 'IoT', 'Distributed Systems'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'Lisa Wang',
    title: 'Creative Director',
    company: 'BrandCraft',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=face',
    bio: 'Lisa is a brand strategist and creative director who has shaped the identity of some of the most recognizable tech brands. She believes in the power of storytelling to drive meaningful connections.',
    topics: ['Branding', 'Storytelling', 'Creative Direction'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
  {
    name: 'Tom Harris',
    title: 'Staff Engineer',
    company: 'ReactCore',
    image: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop&crop=face',
    bio: 'Tom is a React core team contributor and educator. He has authored multiple popular open-source libraries and teaches advanced frontend patterns to thousands of developers each year.',
    topics: ['React', 'Frontend', 'Performance'],
    social: { twitter: '#', linkedin: '#', website: '#' },
  },
]

export default function SpeakersPage() {
  const [speakers, setSpeakers] = useState(fallbackSpeakers)
  const [eventTitle, setEventTitle] = useState('Innovation Summit 2026')
  const [selectedSpeaker, setSelectedSpeaker] = useState(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const event = await getActivePublicEvent()
        if (!active || !event) return
        setEventTitle(event.title || 'Innovation Summit 2026')
        if (Array.isArray(event.speakers) && event.speakers.length > 0) {
          setSpeakers(
            event.speakers.map((speaker) => ({
              name: speaker.name,
              title: speaker.title || 'Speaker',
              company: '',
              image:
                speaker.photo ||
                'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
              bio: speaker.bio || 'Speaker bio coming soon.',
              topics: [speaker.title || 'Speaker'],
              social: {
                twitter: speaker.socialLinks?.twitter || '',
                linkedin: speaker.socialLinks?.linkedin || '',
                website: speaker.socialLinks?.website || '',
              },
            }))
          )
        }
      } catch {
        // use fallback data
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
            <h1 className="text-4xl sm:text-5xl font-bold text-text-primary font-heading mb-4">Our Speakers</h1>
            <p className="section-subtitle">Meet the incredible minds sharing their expertise at {eventTitle}.</p>
          </motion.div>
        </div>
      </section>

      <SectionWrapper>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {speakers.map((speaker, i) => (
            <motion.div
              key={speaker.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedSpeaker(speaker)}
              className="text-center group cursor-pointer"
            >
              <div className="relative w-36 h-36 mx-auto mb-4">
                <img
                  src={speaker.image}
                  alt={speaker.name}
                  className="w-full h-full rounded-full object-cover border-4 border-surface group-hover:border-primary transition-all duration-300 group-hover:scale-105"
                />
              </div>
              <h3 className="text-lg font-semibold text-text-primary font-heading">{speaker.name}</h3>
              <p className="text-sm text-text-secondary">{speaker.title}, {speaker.company}</p>
              <div className="flex flex-wrap gap-1.5 justify-center mt-3">
                {speaker.topics.map((topic) => (
                  <span key={topic} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
                    {topic}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>

      {/* Modal */}
      <AnimatePresence>
        {selectedSpeaker && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedSpeaker(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-background rounded-2xl max-w-lg w-full p-8 relative shadow-2xl"
              >
                <button
                  onClick={() => setSelectedSpeaker(null)}
                  className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 text-text-secondary"
                >
                  <FiX size={20} />
                </button>
                <div className="flex flex-col items-center text-center">
                  <img
                    src={selectedSpeaker.image}
                    alt={selectedSpeaker.name}
                    className="w-28 h-28 rounded-full object-cover border-4 border-primary/20 mb-4"
                  />
                  <h3 className="text-2xl font-bold text-text-primary font-heading">{selectedSpeaker.name}</h3>
                  <p className="text-text-secondary mb-4">{selectedSpeaker.title}, {selectedSpeaker.company}</p>
                  <div className="flex gap-1.5 mb-6">
                    {selectedSpeaker.topics.map((topic) => (
                      <span key={topic} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
                        {topic}
                      </span>
                    ))}
                  </div>
                  <p className="text-text-secondary text-sm leading-relaxed mb-6">{selectedSpeaker.bio}</p>
                  <div className="flex gap-3">
                    {selectedSpeaker.social.twitter && (
                      <a href={selectedSpeaker.social.twitter} className="w-9 h-9 rounded-lg bg-surface flex items-center justify-center text-text-secondary hover:text-primary hover:bg-primary/10 transition-colors">
                        <FiTwitter size={16} />
                      </a>
                    )}
                    {selectedSpeaker.social.linkedin && (
                      <a href={selectedSpeaker.social.linkedin} className="w-9 h-9 rounded-lg bg-surface flex items-center justify-center text-text-secondary hover:text-primary hover:bg-primary/10 transition-colors">
                        <FiLinkedin size={16} />
                      </a>
                    )}
                    {selectedSpeaker.social.website && (
                      <a href={selectedSpeaker.social.website} className="w-9 h-9 rounded-lg bg-surface flex items-center justify-center text-text-secondary hover:text-primary hover:bg-primary/10 transition-colors">
                        <FiGlobe size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
