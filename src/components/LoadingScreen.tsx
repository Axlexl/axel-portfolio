import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const LOADING_DURATION = 1800

type LoadingScreenProps = {
  onComplete: () => void
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [exiting, setExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const startedAt = performance.now()
    let frame = 0
    let exitTimer = 0

    const updateProgress = (now: number) => {
      const nextProgress = Math.min(((now - startedAt) / LOADING_DURATION) * 100, 100)
      setProgress(nextProgress)

      if (nextProgress < 100) {
        frame = requestAnimationFrame(updateProgress)
      } else {
        exitTimer = window.setTimeout(() => setExiting(true), 180)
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
      initial={{ opacity: 1 }}
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: exiting ? 0.6 : 0.25, ease: [0.22, 1, 0.36, 1] }}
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
        background: 'linear-gradient(145deg, #03051a 0%, #080721 52%, #02030d 100%)',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(167,139,250,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.035) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(circle at center, black 0%, transparent 68%)',
        }}
      />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'relative',
          width: 'min(360px, calc(100vw - 40px))',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'relative',
            width: 210,
            height: 210,
            marginBottom: 30,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {[0, 1, 2].map((ring) => (
            <motion.div
              key={ring}
              animate={reduceMotion ? {} : {
                rotate: ring === 1 ? -360 : 360,
                scale: [1, 1.025, 1],
              }}
              transition={{
                rotate: { duration: 7 + ring * 3, repeat: Infinity, ease: 'linear' },
                scale: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
              }}
              style={{
                position: 'absolute',
                width: 210 - ring * 48,
                height: 210 - ring * 48,
                borderRadius: '50%',
                border: `1px solid rgba(${ring === 0 ? '167,139,250' : '108,99,255'},${0.12 + ring * 0.08})`,
                borderTopColor: ring === 1 ? 'rgba(196,181,253,0.9)' : 'rgba(167,139,250,0.75)',
                borderRightColor: ring === 0 ? 'transparent' : 'rgba(108,99,255,0.45)',
                boxShadow: ring === 0 ? '0 0 40px rgba(108,99,255,0.08)' : 'none',
              }}
            >
              {!reduceMotion && (
                <span
                  style={{
                    position: 'absolute',
                    top: ring % 2 ? '16%' : '-3px',
                    right: ring % 2 ? '12%' : '50%',
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: '#c4b5fd',
                    boxShadow: '0 0 10px #a78bfa, 0 0 22px rgba(167,139,250,0.8)',
                  }}
                />
              )}
            </motion.div>
          ))}

          <motion.div
            animate={reduceMotion ? {} : {
              boxShadow: [
                '0 0 28px rgba(108,99,255,0.24)',
                '0 0 58px rgba(167,139,250,0.42)',
                '0 0 28px rgba(108,99,255,0.24)',
              ],
            }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'relative',
              zIndex: 2,
              width: 82,
              height: 82,
              borderRadius: 24,
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(145deg, rgba(108,99,255,0.34), rgba(167,139,250,0.12))',
              border: '1px solid rgba(196,181,253,0.28)',
              backdropFilter: 'blur(10px)',
              transform: 'rotate(45deg)',
            }}
          >
            <motion.div
              animate={reduceMotion ? {} : { rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              style={{
                transform: 'rotate(-45deg)',
                color: '#f1efff',
                fontSize: 25,
                fontWeight: 900,
                letterSpacing: '-0.08em',
                textShadow: '0 0 18px rgba(167,139,250,0.9)',
              }}
            >
              axs
            </motion.div>
          </motion.div>

          {Array.from({ length: 8 }).map((_, index) => (
            <motion.span
              key={index}
              aria-hidden="true"
              animate={reduceMotion ? {} : {
                opacity: [0.15, 0.9, 0.15],
                scale: [0.7, 1.25, 0.7],
              }}
              transition={{ duration: 1.8 + (index % 3) * 0.5, repeat: Infinity, delay: index * 0.16 }}
              style={{
                position: 'absolute',
                left: 105 + Math.cos(index * Math.PI / 4) * 96,
                top: 105 + Math.sin(index * Math.PI / 4) * 96,
                width: index % 3 === 0 ? 3 : 2,
                height: index % 3 === 0 ? 3 : 2,
                borderRadius: '50%',
                background: '#d8d4ff',
                boxShadow: '0 0 8px rgba(196,181,253,0.95)',
              }}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduceMotion ? 0 : 0.35, duration: 0.5 }}
          style={{ textAlign: 'center' }}
        >
          <div
            style={{
              color: '#f1efff',
              fontSize: 24,
              fontWeight: 850,
              letterSpacing: '-0.04em',
              marginBottom: 6,
            }}
          >
            axs<span style={{ color: '#a78bfa' }}>.</span>dv
          </div>
          <div
            style={{
              color: 'rgba(203,213,225,0.48)',
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
            }}
          >
            Building the experience
          </div>
        </motion.div>

        <div
          role="progressbar"
          aria-label="Portfolio loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          style={{
            position: 'relative',
            width: '100%',
            height: 3,
            marginTop: 28,
            borderRadius: 999,
            overflow: 'hidden',
            background: 'rgba(255,255,255,0.07)',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              borderRadius: 'inherit',
              background: 'linear-gradient(90deg, #5b4acb 0%, #8177ff 50%, #c4b5fd 100%)',
              boxShadow: '0 0 18px rgba(167,139,250,0.85)',
            }}
          />
        </div>

        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 11,
            color: 'rgba(203,213,225,0.52)',
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: '0.16em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <span>INITIALIZING</span>
          <span style={{ color: '#c4b5fd' }}>{Math.round(progress).toString().padStart(2, '0')}%</span>
        </div>
      </motion.div>
    </motion.div>
  )
}
