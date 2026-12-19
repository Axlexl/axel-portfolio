import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import PuzzleText from './PuzzleText'

const LOADING_DURATION = 1500

export default function LoadingScreen({ onComplete }) {
  const [exiting, setExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const startedAt = performance.now()
    let frame
    let exitTimer

    const updateProgress = now => {
      const nextProgress = Math.max(0, Math.min(((now - startedAt) / LOADING_DURATION) * 100, 100))
      setProgress(nextProgress)

      if (nextProgress < 100) {
        frame = requestAnimationFrame(updateProgress)
      } else {
        exitTimer = setTimeout(() => setExiting(true), 120)
      }
    }

    frame = requestAnimationFrame(updateProgress)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(exitTimer)
    }
  }, [])

  return (
    <motion.div
      role="status"
      aria-label="Loading portfolio"
      initial={{ opacity: 1, scale: 1 }}
      animate={exiting ? { opacity: 0, scale: 1.015 } : { opacity: 1, scale: 1 }}
      transition={{ duration: exiting ? 0.55 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => {
        if (exiting) onComplete()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#050816',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 'min(70vw, 560px)',
          aspectRatio: '1',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(108,99,255,0.18), transparent 68%)',
          filter: 'blur(12px)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative',
          width: 'min(280px, calc(100vw - 48px))',
          textAlign: 'center',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '50%',
            top: 18,
            width: 138,
            height: 138,
            transform: 'translate(-50%, -68%)',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'repeat(3, 1fr)',
            gap: 3,
            opacity: 0.28,
            filter: 'blur(0.2px)',
          }}
        >
          {Array.from({ length: 9 }).map((_, index) => (
            <motion.span
              key={index}
              initial={reduceMotion ? false : {
                opacity: 0,
                x: ((index % 3) - 1) * (24 + index * 2),
                y: (Math.floor(index / 3) - 1) * (24 + index),
                rotate: (index % 2 ? 1 : -1) * (12 + index * 2),
                scale: 0.72,
              }}
              animate={{
                opacity: [0.28, 0.72, 0.28],
                x: 0,
                y: 0,
                rotate: 0,
                scale: 1,
              }}
              transition={{
                opacity: reduceMotion ? { duration: 0 } : { duration: 1.8, repeat: Infinity, delay: index * 0.08 },
                x: { duration: 0.8, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] },
                y: { duration: 0.8, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] },
                rotate: { duration: 0.8, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] },
                scale: { duration: 0.8, delay: index * 0.055, ease: [0.16, 1, 0.3, 1] },
              }}
              style={{
                border: '1px solid rgba(167,139,250,0.72)',
                borderRadius: index % 2 ? '16px 7px 16px 7px' : '7px 16px 7px 16px',
                background: 'linear-gradient(135deg, rgba(108,99,255,0.24), rgba(167,139,250,0.08))',
                boxShadow: 'inset 0 0 12px rgba(167,139,250,0.12)',
              }}
            />
          ))}
        </div>

        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            marginBottom: 15,
            color: '#c4b5fd',
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: '-0.06em',
          }}
        >
          <PuzzleText text="axs.dv" active={!exiting} baseDelay={0.08} stagger={0.07} />
        </motion.div>

        <p style={{
          marginBottom: 24,
          color: 'rgba(203,213,225,0.62)',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
        }}>
          Portfolio
        </p>

        <div
          role="progressbar"
          aria-label="Portfolio loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          style={{
          height: 3,
          overflow: 'hidden',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.1)',
        }}>
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              borderRadius: 'inherit',
              background: 'linear-gradient(90deg, #6c63ff, #a78bfa)',
              boxShadow: '0 0 16px rgba(108,99,255,0.65)',
              transition: 'width 80ms linear',
            }}
          />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 10,
          color: 'rgba(203,213,225,0.55)',
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.12em',
          fontVariantNumeric: 'tabular-nums',
        }}>
          <span>LOADING</span>
          <span aria-hidden="true" style={{ color: '#c4b5fd' }}>
            {Math.round(progress)}%
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
