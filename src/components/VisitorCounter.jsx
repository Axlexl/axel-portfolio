export default function VisitorCounter({ darkMode }) {
  const counterUrl =
    'https://hits.sh/axlexl.github.io/axel-portfolio.svg' +
    '?label=visitors&style=flat-square&labelColor=' +
    (darkMode ? '020818' : 'f7f8fc') +
    '&color=6c63ff'

  return (
    <div
      aria-label="Website visitor count"
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: 56,
        paddingTop: 24,
        borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.07)' : 'rgba(108,99,255,0.1)'}`,
      }}
    >
      <img
        src={counterUrl}
        alt="Website visitors"
        style={{ height: 20, width: 'auto' }}
        referrerPolicy="no-referrer"
      />
    </div>
  )
}
