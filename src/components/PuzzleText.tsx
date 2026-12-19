import { motion, useReducedMotion } from 'framer-motion'

export default function PuzzleText({ text, active = true, baseDelay = 0.12, stagger = 0.08 }) {
  const reduceMotion = useReducedMotion()

  return (
    <span
      aria-label={text}
      style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
    >
      {[...text].map((char, index) => {
        const direction = index % 2 === 0 ? -1 : 1
        const distance = 28 + (index * 11) % 38
        const delay = baseDelay + index * stagger

        return (
          <motion.span
            key={`${char}-${index}`}
            aria-hidden="true"
            initial={reduceMotion ? false : {
              opacity: 0,
              x: direction * distance,
              y: ((index * 19) % 42) - 21,
              rotate: direction * (5 + (index * 5) % 12),
              scale: 0.82,
              filter: 'blur(4px)',
            }}
            animate={active ? {
              opacity: 1,
              x: 0,
              y: 0,
              rotate: 0,
              scale: 1,
              filter: 'blur(0px)',
            } : reduceMotion ? {} : {
              opacity: 0,
              x: direction * distance,
              y: ((index * 19) % 42) - 21,
              rotate: direction * (5 + (index * 5) % 12),
              scale: 0.82,
              filter: 'blur(4px)',
            }}
            transition={{
              duration: reduceMotion ? 0 : 1.15,
              delay: reduceMotion ? 0 : delay,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              display: 'inline-block',
              willChange: 'transform, opacity, filter',
            }}
          >
            {char === ' ' ? '\u00a0' : char}
          </motion.span>
        )
      })}
    </span>
  )
}
