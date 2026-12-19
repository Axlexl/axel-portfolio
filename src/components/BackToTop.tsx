import { useEffect, useState } from 'react'
import { FiArrowUp } from 'react-icons/fi'

export default function BackToTop({ darkMode }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        zIndex: 80,
        width: 48,
        height: 48,
        borderRadius: 14,
        border: `1px solid ${darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(108,99,255,0.18)'}`,
        background: 'linear-gradient(135deg,#6c63ff,#a78bfa)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 8px 24px rgba(108,99,255,0.38)',
      }}
    >
      <FiArrowUp size={20} />
    </button>
  )
}
