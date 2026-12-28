import { motion, useReducedMotion } from 'motion/react'

export function Container({ className = '', ...props }) {
  return <div className={'wrapper ' + className} {...props} />
}

export function Card(props) {
  return <div className="rounded-panel border border-line bg-pale p-6 shadow-soft" {...props} />
}

export function SectionHeading({ eyebrow, children, as: Heading = 'h2' }) {
  return <>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <Heading className="editorial">{children}</Heading>
  </>
}

export function PageTransition({ children }) {
  const reduced = useReducedMotion()
  return <motion.div initial={reduced ? false : { opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
    {children}
  </motion.div>
}
