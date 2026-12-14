import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const LOADING_DURATION = 1500

export default function LoadingScreen({ onComplete }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setExiting(true), LOADING_DURATION)
    return () => clearTimeout(timer)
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
          axs<span style={{ color: '#818cf8' }}>.</span>dv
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

        <div style={{
          height: 3,
          overflow: 'hidden',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.1)',
        }}>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: LOADING_DURATION / 1000, ease: 'easeInOut' }}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 'inherit',
              background: 'linear-gradient(90deg, #6c63ff, #a78bfa)',
              boxShadow: '0 0 16px rgba(108,99,255,0.65)',
              transformOrigin: 'left',
            }}
          />
        </div>
      </motion.div>
    </motion.div>
  )
}
