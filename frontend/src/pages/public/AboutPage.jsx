import { motion } from 'framer-motion'
import { FiUsers, FiMic, FiCalendar, FiGlobe, FiHeart, FiTarget } from 'react-icons/fi'
import SectionWrapper from '../../components/ui/SectionWrapper'

const stats = [
  { icon: FiUsers, value: '2,500+', label: 'Attendees' },
  { icon: FiMic, value: '50+', label: 'Speakers' },
  { icon: FiCalendar, value: '40+', label: 'Sessions' },
  { icon: FiGlobe, value: '40+', label: 'Countries' },
]

const values = [
  { icon: FiTarget, title: 'Innovation First', description: 'We bring together the brightest minds to explore ideas that push boundaries and redefine industries.' },
  { icon: FiHeart, title: 'Community Driven', description: 'Our event is built by and for the community. Every decision reflects the values of inclusion and collaboration.' },
  { icon: FiGlobe, title: 'Global Impact', description: 'With attendees from 40+ countries, we foster conversations that transcend borders and create lasting change.' },
]

const organizers = [
  { name: 'Jessica Park', role: 'Event Director', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face' },
  { name: 'Alex Thompson', role: 'Program Lead', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face' },
  { name: 'Mira Patel', role: 'Operations Manager', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face' },
]

export default function AboutPage() {
  return (
    <>
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20">
        <div className="section-container text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl sm:text-5xl font-bold text-text-primary font-heading mb-4">
              About the Event
            </h1>
            <p className="section-subtitle">
              Three days of inspiration, learning, and connection that will transform how you think about technology and innovation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <SectionWrapper>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="section-title">Our Mission</h2>
          <p className="text-text-secondary text-lg leading-relaxed mb-6">
            Innovation Summit 2026 is more than a conference -- it's a movement. We believe that the most meaningful breakthroughs happen when diverse perspectives collide. Our mission is to create a space where technologists, entrepreneurs, designers, and dreamers can share ideas, challenge assumptions, and build the future together.
          </p>
          <p className="text-text-secondary leading-relaxed">
            Founded in 2020, the Innovation Summit has grown from a small gathering of 200 people into a global event attracting thousands of attendees from around the world. Each year, we curate an experience that balances cutting-edge content with genuine human connection.
          </p>
        </div>
      </SectionWrapper>

      {/* Stats */}
      <SectionWrapper bg="bg-surface">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center bg-background rounded-2xl p-8 border border-gray-100"
            >
              <stat.icon className="mx-auto text-primary mb-3" size={28} />
              <div className="text-3xl font-bold text-text-primary font-heading">{stat.value}</div>
              <div className="text-sm text-text-secondary mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>

      {/* Values */}
      <SectionWrapper>
        <div className="text-center mb-14">
          <h2 className="section-title">What We Stand For</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
                <item.icon size={24} />
              </div>
              <h3 className="text-xl font-semibold text-text-primary mb-2 font-heading">{item.title}</h3>
              <p className="text-text-secondary leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>

      {/* Organizers */}
      <SectionWrapper bg="bg-surface">
        <div className="text-center mb-14">
          <h2 className="section-title">Meet the Team</h2>
          <p className="section-subtitle">The people making it all happen.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
          {organizers.map((person, i) => (
            <motion.div
              key={person.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <img
                src={person.image}
                alt={person.name}
                className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-background"
              />
              <h3 className="font-semibold text-text-primary font-heading">{person.name}</h3>
              <p className="text-sm text-text-secondary">{person.role}</p>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>
    </>
  )
}
