import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import SectionWrapper from '../../components/ui/SectionWrapper'

const galleryImages = [
  { src: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop', alt: 'Main stage keynote presentation', caption: 'Opening Keynote' },
  { src: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=600&fit=crop', alt: 'Speaker on stage', caption: 'Featured Talk' },
  { src: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&h=600&fit=crop', alt: 'Networking event', caption: 'Networking Reception' },
  { src: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=600&fit=crop', alt: 'Workshop session', caption: 'Hands-on Workshop' },
  { src: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?w=800&h=600&fit=crop', alt: 'Panel discussion', caption: 'Panel Discussion' },
  { src: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=800&h=600&fit=crop', alt: 'Conference attendees', caption: 'Community Gathering' },
  { src: 'https://images.unsplash.com/photo-1587825140708-dfaf18c4c3f1?w=800&h=600&fit=crop', alt: 'Exhibition area', caption: 'Exhibition Hall' },
  { src: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop', alt: 'Event celebration', caption: 'Closing Celebration' },
  { src: 'https://images.unsplash.com/photo-1559223607-180d0c16c333?w=800&h=600&fit=crop', alt: 'Team collaboration', caption: 'Hackathon' },
  { src: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&h=600&fit=crop', alt: 'Conference stage setup', caption: 'Venue Setup' },
  { src: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&h=600&fit=crop', alt: 'Group discussion', caption: 'Breakout Session' },
  { src: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=800&h=600&fit=crop', alt: 'Team dinner', caption: 'Community Dinner' },
]

export default function GalleryPage() {
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const openLightbox = (i) => setLightboxIndex(i)
  const closeLightbox = () => setLightboxIndex(null)
  const goNext = () => setLightboxIndex((prev) => (prev + 1) % galleryImages.length)
  const goPrev = () => setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 py-20">
        <div className="section-container text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl sm:text-5xl font-bold text-text-primary font-heading mb-4">Gallery</h1>
            <p className="section-subtitle">Relive the best moments from our past events.</p>
          </motion.div>
        </div>
      </section>

      <SectionWrapper>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {galleryImages.map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 6) * 0.05 }}
              onClick={() => openLightbox(i)}
              className="relative group cursor-pointer overflow-hidden rounded-xl aspect-[4/3]"
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-4 left-4">
                  <p className="text-white font-medium text-sm">{img.caption}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </SectionWrapper>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
            onClick={closeLightbox}
          >
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white z-10"
            >
              <FiX size={28} />
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); goPrev() }}
              className="absolute left-4 p-3 text-white/80 hover:text-white z-10"
            >
              <FiChevronLeft size={32} />
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); goNext() }}
              className="absolute right-4 p-3 text-white/80 hover:text-white z-10"
            >
              <FiChevronRight size={32} />
            </button>

            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-5xl max-h-[85vh] mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={galleryImages[lightboxIndex].src}
                alt={galleryImages[lightboxIndex].alt}
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
              <p className="text-white text-center mt-4 text-sm">
                {galleryImages[lightboxIndex].caption}
                <span className="text-white/50 ml-2">{lightboxIndex + 1} / {galleryImages.length}</span>
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
