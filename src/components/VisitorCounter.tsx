export default function VisitorCounter({ darkMode }) {
  const counterUrl =
    'https://hits.sh/axel-portfolio-fawn.vercel.app.svg' +
    '?label=visitors&style=flat-square&labelColor=' +
    (darkMode ? '020818' : 'f7f8fc') +
    '&color=6c63ff'

  return (
    <footer
      aria-label="Website visitor count"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
        marginTop: 56,
        paddingTop: 24,
        borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.07)' : 'rgba(108,99,255,0.1)'}`,
      }}
    >
      <p style={{
        color: darkMode ? '#94a3b8' : '#64748b',
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.08em',
      }}>
        © 2026 AXEL SOCOBOS
      </p>
      <img
        src={counterUrl}
        alt="Website visitors"
        style={{ height: 20, width: 'auto' }}
        referrerPolicy="no-referrer"
      />
    </footer>
  )
}
