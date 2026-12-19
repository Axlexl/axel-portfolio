import { useEffect, useRef, useState } from 'react'
import type { UIEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useScrollReveal } from '../hooks/useScrollReveal'
import PuzzleText from '../components/PuzzleText'
import { FiAward, FiBook, FiCalendar, FiChevronLeft, FiChevronRight, FiImage, FiMapPin, FiX } from 'react-icons/fi'
import { education } from '../data/portfolioData'
import certificateImage from '../assets/tour/certi.jpg'

type TourPhoto = {
  company: string
  location: string
  stopNumber: number
  fileName: string
  number: number
  src: string
}

type TourGroup = {
  name: string
  photos: TourPhoto[]
}

const tourStops = [
  { name: 'MARIOSOFT', location: 'S. Osmena Street, Lapu-Lapu City', aliases: ['MARIOSOFT'] },
  { name: 'CUBEWORKS', location: "Door 7, Ellen's Building, 0775 Jasmin Street, Cebu City", aliases: ['CUBEWORKS'] },
  { name: 'MATA TECHNOLOGIES', location: 'General Maxilom Avenue, Cebu City', aliases: ['MATA'] },
  { name: 'RIVAN IT CEBU', location: 'V Rama Avenue, Cebu City', aliases: ['RIVAN'] },
  { name: 'SANSAN', location: 'Archbishop Reyes Avenue, Lahug, Cebu City', aliases: ['SANSAN'] },
  { name: 'PAGASA', location: 'Mactan Airport Road, Lapu-Lapu City', aliases: ['PAGASA'] },
]

const findTourStop = (companyName: string) => {
  const normalizedName = companyName.toUpperCase()
  const stopIndex = tourStops.findIndex(stop =>
    stop.aliases.some(alias => normalizedName.includes(alias))
  )
  return stopIndex >= 0 ? { ...tourStops[stopIndex], number: stopIndex + 1 } : null
}

const tourPhotoModules = import.meta.glob(
  '../assets/tour/*.{jpg,jpeg,png,webp,avif,gif}',
  { eager: true, import: 'default', query: '?url' },
) as Record<string, string>

const tourPhotos: TourPhoto[] = Object.entries(tourPhotoModules).flatMap(([path, src]) => {
    const fileName = path.split('/').pop() ?? ''
    const name = fileName.replace(/\.[^.]+$/, '')
    if (/^certi$/i.test(name)) return []

    const numberedPhoto = name.match(/^(.*?)\s*[-_ ]tour\s*(?:\((\d*)\)|(\d+))?$/i)
    const generalPhoto = name.match(/^tour\s*(?:\((\d*)\)|(\d+))?$/i)
    if (generalPhoto) return []

    const company = (numberedPhoto?.[1] ?? name).replace(/[_-]+/g, ' ').trim()
    const stop = findTourStop(company)
    if (!stop) return []

    const number = Number(numberedPhoto?.[2] || numberedPhoto?.[3] || generalPhoto?.[1] || generalPhoto?.[2])

    return [{
      company: stop.name,
      location: stop.location,
      stopNumber: stop.number,
      fileName,
      number: Number.isNaN(number) ? 0 : number,
      src,
    }]
  })
  .sort((a, b) => a.stopNumber - b.stopNumber || a.number - b.number || a.fileName.localeCompare(b.fileName))

const tourGroups: TourGroup[] = Object.values(tourPhotos.reduce<Record<string, TourGroup>>((groups, photo) => {
  if (!groups[photo.company]) groups[photo.company] = { name: photo.company, photos: [] }
  groups[photo.company].photos.push(photo)
  return groups
}, {}))
  .sort((a, b) => {
    return (a.photos[0]?.stopNumber ?? 99) - (b.photos[0]?.stopNumber ?? 99)
  })

const featuredTourGroups = tourGroups.filter(group => group.name !== 'Cebu Tour Moments')

export default function Education({ darkMode }) {
  const [ref, inView] = useScrollReveal(0.05)
  const [activeTourIndex, setActiveTourIndex] = useState(0)
  const [selectedTourIndex, setSelectedTourIndex] = useState<number | null>(null)
  const [selectedTourGroup, setSelectedTourGroup] = useState<TourGroup | null>(null)
  const [featuredTourIndex, setFeaturedTourIndex] = useState(0)
  const [featuredTourPaused, setFeaturedTourPaused] = useState(false)
  const industryVisitsDialog = useRef<HTMLDialogElement>(null)
  const tourPhotoDialog = useRef<HTMLDialogElement>(null)
  const tourCarousel = useRef<HTMLDivElement>(null)
  const displayedTourPhotos = selectedTourGroup?.photos ?? tourPhotos
  const featurePhoto = featuredTourGroups[featuredTourIndex]?.photos[0] ?? tourPhotos[0]
  const companyTourStops = featuredTourGroups.length

  const strong  = darkMode ? '#f1f5f9' : '#0f172a'
  const muted   = darkMode ? '#94a3b8' : '#64748b'
  const accent  = darkMode ? '#a78bfa' : '#5b4acb'
  const cardBg  = darkMode ? '#0b1628' : '#ffffff'
  const cardBdr = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(108,99,255,0.15)'

  const openIndustryVisits = (group: TourGroup | null = null) => {
    setSelectedTourGroup(group)
    setActiveTourIndex(0)
    if (industryVisitsDialog.current && !industryVisitsDialog.current.open) {
      industryVisitsDialog.current.showModal()
    }
  }

  useEffect(() => {
    if (!industryVisitsDialog.current?.open) return
    if (tourCarousel.current) tourCarousel.current.scrollLeft = 0
    industryVisitsDialog.current.scrollTop = 0
  }, [selectedTourGroup])

  useEffect(() => {
    if (featuredTourPaused || featuredTourGroups.length < 2) return
    const timer = window.setInterval(() => {
      setFeaturedTourIndex(index => (index + 1) % featuredTourGroups.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [featuredTourPaused])

  const updateActiveTour = (event: UIEvent<HTMLDivElement>) => {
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
    const nextIndex = Math.max(0, Math.min(displayedTourPhotos.length - 1, index))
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
            <h2 style={{ fontSize: 32, fontWeight: 900, color: strong, lineHeight: 1 }}>
              <PuzzleText text="Education" active={inView} />
            </h2>
          </div>
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.08, duration: 0.65 }}
          className="education-certificate"
          style={{
            background: darkMode
              ? 'linear-gradient(120deg, rgba(13,25,48,0.98), rgba(20,25,54,0.94))'
              : 'linear-gradient(120deg, #fff, #f3f4ff)',
            border: `1px solid ${cardBdr}`,
          }}
        >
          <div className="education-certificate-copy">
            <p className="cebu-tour-eyebrow"><FiAward size={14} /> Certificate</p>
            <h3 style={{ color: strong }}>Certificate of Completion</h3>
            <p style={{ color: muted }}>
              Recognized for completing the educational tour in Cebu, visiting companies and learning from industry professionals.
            </p>
            <span style={{ color: accent }}>Cebu Educational Tour · November 2026</span>
          </div>
          <a
            className="education-certificate-image"
            href={certificateImage}
            target="_blank"
            rel="noreferrer"
            aria-label="Open certificate of completion in a new tab"
          >
            <img src={certificateImage} alt="Certificate of completion for Axelroy Socobos's Cebu educational tour" />
            <span>View full-size certificate</span>
          </a>
        </motion.article>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.12, duration: 0.65 }}
          className="cebu-tour-feature"
          style={{
            background: darkMode
              ? 'linear-gradient(120deg, rgba(13,25,48,0.98), rgba(20,25,54,0.94))'
              : 'linear-gradient(120deg, #fff, #f3f4ff)',
            border: `1px solid ${cardBdr}`,
          }}
        >
          <div className="cebu-tour-copy">
            <p className="cebu-tour-eyebrow"><FiMapPin size={13} /> Cebu Educational Tour</p>
            <h3 style={{ color: strong }}>Learning beyond the classroom</h3>
            <p className="cebu-tour-description" style={{ color: muted }}>
              A look back at my BSIT educational tour—visiting companies, seeing technology in action, and learning from the people behind it.
            </p>
            <div className="cebu-tour-stats" style={{ color: muted }}>
              <span><strong style={{ color: strong }}>{companyTourStops}</strong> company visits</span>
              <span><strong style={{ color: strong }}>{tourPhotos.length}</strong> photos</span>
            </div>
            <button
              type="button"
              onClick={() => openIndustryVisits()}
              className={`glow-card${!darkMode ? ' glow-light' : ''}`}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
                padding: '10px 15px', borderRadius: 10, border: 0,
                background: 'linear-gradient(135deg,#6c63ff,#a78bfa)', color: '#fff',
                fontSize: 12, fontWeight: 700, cursor: 'pointer',
              }}
            >
              <FiImage size={14} /> Explore the tour
            </button>
          </div>
          {featurePhoto && (
            <div
              className="cebu-tour-featured-visit"
              onMouseEnter={() => setFeaturedTourPaused(true)}
              onMouseLeave={() => setFeaturedTourPaused(false)}
              onFocus={() => setFeaturedTourPaused(true)}
              onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFeaturedTourPaused(false)
              }}
            >
              <button
                type="button"
                onClick={() => openIndustryVisits(featuredTourGroups[featuredTourIndex])}
                className="cebu-tour-cover"
                aria-label={`View photos from ${featurePhoto.company}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={featurePhoto.fileName}
                    className="cebu-tour-cover-slide"
                    initial={{ opacity: 0, scale: 1.025 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  >
                    <img src={featurePhoto.src} alt={`Educational tour visit to ${featurePhoto.company}`} />
                    <span className="cebu-tour-cover-caption">
                      <span>Featured visit</span>
                      <strong>{featurePhoto.company}</strong>
                    </span>
                  </motion.div>
                </AnimatePresence>
              </button>
              {featuredTourGroups.length > 1 && (
                <div className="cebu-tour-featured-controls" role="group" aria-label="Choose a featured company visit">
                  {featuredTourGroups.map((group, index) => (
                    <button
                      key={group.name}
                      type="button"
                      className={`cebu-tour-featured-dot${featuredTourIndex === index ? ' is-active' : ''}`}
                      aria-label={`Feature ${group.name}`}
                      aria-pressed={featuredTourIndex === index}
                      onClick={() => setFeaturedTourIndex(index)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>

        {tourGroups.length > 0 && (
          <div className="cebu-tour-stops">
            {tourGroups.map((group, index) => (
              <motion.button
                key={group.name}
                type="button"
                whileHover={{ y: -4 }}
                whileFocus={{ y: -4 }}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.18 + index * 0.08, duration: 0.45 }}
                onClick={() => openIndustryVisits(group)}
                className={`cebu-tour-stop glow-card${!darkMode ? ' glow-light' : ''}`}
                style={{
                  background: cardBg,
                  border: `1px solid ${cardBdr}`,
                  color: strong,
                }}
                aria-label={`View ${group.photos.length} ${group.photos.length === 1 ? 'photo' : 'photos'} from ${group.name}`}
              >
                <img src={group.photos[0].src} alt="" loading="lazy" />
                <span className="cebu-tour-stop-details">
                  <strong>{group.name}</strong>
                  <span style={{ color: muted }}>
                    Stop {group.photos[0].stopNumber} - {group.photos[0].location}
                  </span>
                </span>
              </motion.button>
            ))}
          </div>
        )}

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
            {selectedTourGroup?.name ?? 'Cebu Educational Tour'}
          </h3>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: muted, marginBottom: 20 }}>
            {selectedTourGroup
              ? `Stop ${selectedTourGroup.photos[0].stopNumber} - ${selectedTourGroup.photos[0].location}`
              : 'Academic tour memories and company visits connected to my BSIT studies.'}
            {displayedTourPhotos.length === 0 && ' Add photos to src/assets/tour to feature your Cebu tour.'}
          </p>
          {displayedTourPhotos.length > 0 && (
            <div
              ref={tourCarousel}
              className="tour-carousel"
              onScroll={updateActiveTour}
              aria-label={`Swipe through ${selectedTourGroup?.name ?? 'Cebu educational tour'} photos`}
            >
              {displayedTourPhotos.map(({ company, fileName, src }, index) => (
                <button
                  key={`${fileName}-${src}`}
                  type="button"
                  onClick={() => handleTourPhotoClick(index)}
                  aria-label={`View photo ${index + 1} from ${company}`}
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
                    alt={`${company} educational tour`}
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
          {displayedTourPhotos.length > 1 && (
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
                {activeTourIndex + 1} / {displayedTourPhotos.length}
              </span>
              <button
                type="button"
                aria-label="Next tour photo"
                disabled={activeTourIndex === displayedTourPhotos.length - 1}
                onClick={() => moveTour(1)}
                style={{
                  width: 36, height: 36, borderRadius: 10, border: `1px solid ${cardBdr}`,
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff',
                  color: accent, cursor: activeTourIndex === displayedTourPhotos.length - 1 ? 'default' : 'pointer',
                  opacity: activeTourIndex === displayedTourPhotos.length - 1 ? 0.45 : 1,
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
          {selectedTourIndex !== null && displayedTourPhotos[selectedTourIndex] && (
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
                src={displayedTourPhotos[selectedTourIndex].src}
                alt={`${displayedTourPhotos[selectedTourIndex].company} educational tour`}
              />
            </>
          )}
        </dialog>
      </div>
    </section>
  )
}

