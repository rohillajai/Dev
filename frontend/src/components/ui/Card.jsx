import { motion } from 'framer-motion'

export default function Card({ image, title, description, children, className = '', onClick }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`card cursor-pointer ${className}`}
      onClick={onClick}
    >
      {image && (
        <div className="overflow-hidden">
          <img
            src={image}
            alt={title || ''}
            className="w-full h-48 object-cover hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
      <div className="p-6">
        {title && <h3 className="text-lg font-semibold text-text-primary mb-2 font-heading">{title}</h3>}
        {description && <p className="text-text-secondary text-sm leading-relaxed">{description}</p>}
        {children}
      </div>
    </motion.div>
  )
}
