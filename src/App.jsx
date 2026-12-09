import { useState, useEffect, useCallback } from 'react'
import { HashRouter as Router } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import LoadingScreen from './components/LoadingScreen'
import StarField from './components/StarField'
import Navbar from './components/Navbar'
import MobileDrawer from './components/MobileDrawer'
import Hero from './sections/Hero'
import AboutMe from './sections/AboutMe'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Experience from './sections/Experience'
import Education from './sections/Education'
import Contact from './sections/Contact'
import BackToTop from './components/BackToTop'

function App() {
  const [loading,      setLoading]      = useState(true)
  const [showContent,  setShowContent]  = useState(false)
  const [darkMode,     setDarkMode]     = useState(true)
  const [activeSection,setActiveSection]= useState('home')
  const [drawerOpen,   setDrawerOpen]   = useState(false)
  const [scrolled,     setScrolled]     = useState(false)

  const handleLoadComplete = useCallback(() => {
    setLoading(false)
    setTimeout(() => setShowContent(true), 100)
  }, [])

  /* Body background */
  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? '#020818' : '#f7f8fc'
    document.body.style.color           = darkMode ? '#e2e8f0' : '#0f172a'
  }, [darkMode])

  /* Active section tracker */
  useEffect(() => {
    if (!showContent) return
    const ids = ['home','about','skills','projects','experience','education','contact']
    const updateActiveSection = () => {
      const marker = window.innerHeight * 0.35
      const current = ids.reduce((active, id) => {
        const section = document.getElementById(id)
        return section && section.getBoundingClientRect().top <= marker ? id : active
      }, ids[0])
      setActiveSection(current)
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [showContent])

  /* Navbar scroll shrink */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* Close drawer on desktop resize */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setDrawerOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <Router>
      {/* ── Loading screen ── */}
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={handleLoadComplete} />}
      </AnimatePresence>

      {/* ── Main site — smooth staggered reveal after loader ── */}
      <AnimatePresence>
        {showContent && (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{
              minHeight: '100vh',
              background: darkMode
                ? '#020818'
                : 'linear-gradient(180deg, #f8f9ff 0%, #f5f7fc 55%, #f9f8ff 100%)',
              color: darkMode ? '#e2e8f0' : '#0f172a',
              transition: 'background-color 0.3s, color 0.3s',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* ── Star field — delayed 0.5s so transition is clean first ── */}
            {darkMode && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 1.0, ease: 'easeOut' }}
              >
                <StarField />
              </motion.div>
            )}

            {/* ── Site-wide ambient glows (dark mode only) ── */}
            {darkMode && (
              <>
                <div style={{ position:'fixed', top:'-10%', left:'15%', width:700, height:700, borderRadius:'50%', pointerEvents:'none', zIndex:0,
                  background:'radial-gradient(circle, rgba(14,165,233,0.055) 0%, transparent 65%)', filter:'blur(30px)' }} />
                <div style={{ position:'fixed', top:'30%', right:'5%', width:550, height:550, borderRadius:'50%', pointerEvents:'none', zIndex:0,
                  background:'radial-gradient(circle, rgba(108,99,255,0.07) 0%, transparent 65%)', filter:'blur(30px)' }} />
                <div style={{ position:'fixed', bottom:'10%', left:'10%', width:500, height:500, borderRadius:'50%', pointerEvents:'none', zIndex:0,
                  background:'radial-gradient(circle, rgba(14,165,233,0.045) 0%, transparent 65%)', filter:'blur(30px)' }} />
              </>
            )}
            {!darkMode && <div className="light-mode-effects" aria-hidden="true" />}
            <div style={{ position: 'relative', zIndex: 50 }}>
              <Navbar
                darkMode={darkMode}
                setDarkMode={setDarkMode}
                activeSection={activeSection}
                scrolled={scrolled}
                drawerOpen={drawerOpen}
                setDrawerOpen={setDrawerOpen}
              />

              <MobileDrawer
                darkMode={darkMode}
                setDarkMode={setDarkMode}
                activeSection={activeSection}
                drawerOpen={drawerOpen}
                setDrawerOpen={setDrawerOpen}
              />
            </div>

            {drawerOpen && (
              <div
                onClick={() => setDrawerOpen(false)}
                style={{
                  position: 'fixed', inset: 0, zIndex: 40,
                  background: 'rgba(0,0,0,0.6)',
                  backdropFilter: 'blur(4px)',
                }}
              />
            )}

            <main style={{ paddingTop: 64, position: 'relative', zIndex: 1 }}>
              <Hero       darkMode={darkMode} />
              <AboutMe    darkMode={darkMode} />
              <Skills     darkMode={darkMode} />
              <Projects   darkMode={darkMode} />
              <Experience darkMode={darkMode} />
              <Education  darkMode={darkMode} />
              <Contact    darkMode={darkMode} />
            </main>
            <BackToTop darkMode={darkMode} />
          </motion.div>
        )}
      </AnimatePresence>
    </Router>
  )
}

export default App
