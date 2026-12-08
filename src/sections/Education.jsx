import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { FiBook, FiCalendar, FiChevronLeft, FiChevronRight, FiImage, FiX } from 'react-icons/fi'
import { education } from '../data/portfolioData'

const tourPhotos = Object.entries(import.meta.glob(
  '../assets/tour/tour*.{jpg,jpeg,png,webp,avif,gif}',
  { eager: true, import: 'default', query: '?url' },
))
  .flatMap(([path, src]) => {
    const number = Number(path.match(/tour(\d+)\./i)?.[1])
    return Number.isNaN(number) ? [] : [{ number, src }]
  })
  .sort((a, b) => a.number - b.number)

export default function Education({ darkMode }) {
  const [ref, inView] = useScrollReveal(0.05)
  const [activeTourIndex, setActiveTourIndex] = useState(0)
  const [selectedTourIndex, setSelectedTourIndex] = useState(null)
  const industryVisitsDialog = useRef(null)
  const tourPhotoDialog = useRef(null)
  const tourCarousel = useRef(null)

  const strong  = darkMode ? '#f1f5f9' : '#0f172a'
  const muted   = darkMode ? '#94a3b8' : '#64748b'
  const accent  = darkMode ? '#a78bfa' : '#5b4acb'
  const cardBg  = darkMode ? '#0b1628' : '#ffffff'
  const cardBdr = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(108,99,255,0.15)'

  const openIndustryVisits = () => {
    if (tourCarousel.current) tourCarousel.current.scrollLeft = 0
    setActiveTourIndex(0)
    if (industryVisitsDialog.current) industryVisitsDialog.current.scrollTop = 0
    industryVisitsDialog.current?.showModal()
  }

  const updateActiveTour = event => {
    const carousel = event.currentTarget
    const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2
    let closestIndex = 0
    let closestDistance = Infinity

    Array.from(carousel.children).forEach((slide, index) => {
      const bounds = slide.getBoundingClientRect()
      const distance = Math.abs(bounds.left + bounds.width / 2 - center)
      if (distance < closestDistance) {
        closestIndex = index
        closestDistance = distance
      }
    })

    setActiveTourIndex(closestIndex)
  }

  const moveTourTo = index => {
    const nextIndex = Math.max(0, Math.min(tourPhotos.length - 1, index))
    const carousel = tourCarousel.current
    const slide = carousel?.children[nextIndex]
    if (!carousel || !slide) return

    const carouselBounds = carousel.getBoundingClientRect()
    const slideBounds = slide.getBoundingClientRect()
    const centerOffset = slideBounds.left + slideBounds.width / 2
      - (carouselBounds.left + carousel.clientWidth / 2)

    carousel.scrollTo({ left: carousel.scrollLeft + centerOffset, behavior: 'smooth' })
  }

  const moveTour = direction => moveTourTo(activeTourIndex + direction)

  const handleTourPhotoClick = index => {
    if (index === activeTourIndex) {
      setSelectedTourIndex(index)
      tourPhotoDialog.current?.showModal()
      return
    }

    moveTourTo(index)
  }

  return (
    <section id="education" style={{ padding: '80px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }} ref={ref}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}
        >
          <div style={{
            width: 44, height: 44, borderRadius: 12, flexShrink: 0,
            background: 'rgba(108,99,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FiBook size={20} style={{ color: '#6c63ff' }} />
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6c63ff', marginBottom: 2 }}>
              Academic Background
            </p>
            <h2 style={{ fontSize: 32, fontWeight: 900, color: strong, lineHeight: 1 }}>Education</h2>
          </div>
        </motion.div>

        {/* Cards grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {education.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ delay: i * 0.16, duration: 0.7, ease: 'easeOut' }}
              whileHover={{ y: -8 }}
              className={`glow-card${!darkMode ? ' glow-light' : ''}`}
              style={{
                borderRadius: 20,
                padding: '24px',
                background: cardBg,
                border: `1px solid ${cardBdr}`,
                boxShadow: darkMode
                  ? '0 4px 24px rgba(0,0,0,0.5)'
                  : '0 4px 24px rgba(108,99,255,0.10)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              {/* Icon + badge row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                  background: 'linear-gradient(135deg,#6c63ff,#a78bfa)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 20px rgba(108,99,255,0.5)',
                }}>
                  <FiBook size={22} color="#fff" />
                </div>

                {item.badge && (
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 99,
                    background: 'rgba(14,165,233,0.15)',
                    border: '1px solid rgba(14,165,233,0.35)',
                    color: '#0ea5e9',
                    letterSpacing: '0.05em',
                  }}>
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Degree */}
              <div>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: strong, lineHeight: 1.4, marginBottom: 4 }}>
                  {item.degree}
                </h3>
                <p style={{ fontSize: 13, fontWeight: 600, color: accent }}>{item.school}</p>
              </div>

              {/* Period badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
                padding: '4px 12px', borderRadius: 99,
                background: 'rgba(108,99,255,0.12)',
                border: '1px solid rgba(108,99,255,0.25)',
                fontSize: 11, fontWeight: 600, color: '#6c63ff',
              }}>
                <FiCalendar size={11} /> {item.period}
              </div>

              {item.badge === 'Current' && (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-controls="industry-visits-dialog"
                  onClick={openIndustryVisits}
                  className={`glow-card industry-visits-trigger${!darkMode ? ' glow-light' : ''}`}
                  style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    alignSelf: 'flex-start', padding: '9px 13px', borderRadius: 10,
                    background: 'rgba(108,99,255,0.12)', border: '1px solid rgba(108,99,255,0.3)',
                    color: darkMode ? '#c4b5fd' : '#6c63ff', fontSize: 12, fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <FiImage size={14} /> Industry Visits
                </button>
              )}

              {/* Description - removed */}
            </motion.div>
          ))}
        </div>

        <dialog
          ref={industryVisitsDialog}
          id="industry-visits-dialog"
          aria-labelledby="industry-visits-title"
          className="industry-visits-dialog"
          style={{
            width: 'min(720px, calc(100% - 32px))', maxHeight: '85vh', overflowY: 'auto',
            padding: 24, borderRadius: 18, margin: 'auto',
            background: cardBg, color: strong, border: `1px solid ${cardBdr}`,
            boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
          }}
        >
          <h3 id="industry-visits-title" style={{ fontSize: 18, fontWeight: 800, marginBottom: 10 }}>
            Industry Visits
          </h3>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: muted, marginBottom: 20 }}>
            Academic tours connected to my BSIT studies.
            {tourPhotos.length === 0 && ' Add photos to src/assets/tour using names like tour1.jpg, tour2.png, and so on.'}
          </p>
          {tourPhotos.length > 0 && (
            <div
              ref={tourCarousel}
              className="tour-carousel"
              onScroll={updateActiveTour}
              aria-label="Swipe through industry tour photos"
            >
              {tourPhotos.map(({ number, src }, index) => (
                <button
                  key={`${number}-${src}`}
                  type="button"
                  onClick={() => handleTourPhotoClick(index)}
                  aria-label={`Show industry tour photo ${number}`}
                  className={`tour-carousel-slide${activeTourIndex === index ? ' is-active' : ''}`}
                  style={{
                    display: 'block', overflow: 'hidden', borderRadius: 14, padding: 0,
                    cursor: 'pointer',
                    background: darkMode ? 'rgba(255,255,255,0.05)' : '#f1f3f9',
                    border: `1px solid ${cardBdr}`,
                  }}
                >
                  <img
                    src={src}
                    alt={`Industry tour ${number}`}
                    loading="lazy"
                    style={{
                      display: 'block', width: '100%', height: 'clamp(220px, 42vh, 360px)',
                      objectFit: 'cover',
                    }}
                  />
                </button>
              ))}
            </div>
          )}
          {tourPhotos.length > 1 && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
              marginBottom: 20,
            }}>
              <button
                type="button"
                aria-label="Previous tour photo"
                disabled={activeTourIndex === 0}
                onClick={() => moveTour(-1)}
                style={{
                  width: 36, height: 36, borderRadius: 10, border: `1px solid ${cardBdr}`,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff',
                  color: accent, cursor: activeTourIndex === 0 ? 'default' : 'pointer',
                  opacity: activeTourIndex === 0 ? 0.45 : 1,
                }}
              >
                <FiChevronLeft size={18} />
              </button>
              <span aria-live="polite" style={{ minWidth: 42, textAlign: 'center', color: muted, fontSize: 12 }}>
                {activeTourIndex + 1} / {tourPhotos.length}
              </span>
              <button
                type="button"
                aria-label="Next tour photo"
                disabled={activeTourIndex === tourPhotos.length - 1}
                onClick={() => moveTour(1)}
                style={{
                  width: 36, height: 36, borderRadius: 10, border: `1px solid ${cardBdr}`,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff',
                  color: accent, cursor: activeTourIndex === tourPhotos.length - 1 ? 'default' : 'pointer',
                  opacity: activeTourIndex === tourPhotos.length - 1 ? 0.45 : 1,
                }}
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => industryVisitsDialog.current?.close()}
            className={`glow-card${!darkMode ? ' glow-light' : ''}`}
            style={{
              padding: '9px 14px', borderRadius: 10, background: 'linear-gradient(135deg,#6c63ff,#a78bfa)',
              border: 0, color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer',
            }}
          >
            Close
          </button>
        </dialog>

        <dialog
          ref={tourPhotoDialog}
          aria-label="Tour photo"
          className="tour-photo-dialog"
          onKeyDown={event => {
            if (event.key === 'Escape') tourPhotoDialog.current?.close()
          }}
          onCancel={event => {
            event.preventDefault()
            tourPhotoDialog.current?.close()
          }}
          onClose={() => setSelectedTourIndex(null)}
          onClick={event => {
            if (event.target === tourPhotoDialog.current) tourPhotoDialog.current.close()
          }}
        >
          {selectedTourIndex !== null && tourPhotos[selectedTourIndex] && (
            <>
              <button
                type="button"
                aria-label="Close photo"
                className={`glow-card${!darkMode ? ' glow-light' : ''}`}
                onClick={() => tourPhotoDialog.current?.close()}
                style={{
                  position: 'absolute', top: 16, right: 16, zIndex: 1,
                  width: 40, height: 40, display: 'grid', placeItems: 'center',
                  border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12,
                  background: 'rgba(2,8,24,0.72)', color: '#fff', cursor: 'pointer',
                }}
              >
                <FiX size={20} />
              </button>
              <img
                src={tourPhotos[selectedTourIndex].src}
                alt={`Industry tour ${tourPhotos[selectedTourIndex].number}`}
              />
            </>
          )}
        </dialog>
      </div>
    </section>
  )
}

