import { memo, useEffect, useRef } from 'react'

type Star = {
  x: number
  y: number
  vx: number
  vy: number
  z: number
  size: number
  alpha: number
  phase: number
  speed: number
  hue: number
  spike: boolean
}

type ShootingStar = {
  x: number
  y: number
  length: number
  speed: number
  angle: number
  life: number
  maxLife: number
  hue: number
  width: number
}

type StarSpark = {
  x: number
  y: number
  life: number
  maxLife: number
  size: number
  hue: number
  rotation: number
}

export default memo(function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true })
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = window.innerWidth
    let height = window.innerHeight
    let animationFrame = 0
    let stars: Star[] = []
    const shootingStars: ShootingStar[] = []
    const sparks: StarSpark[] = []
    let shootingStarFrame = 0
    let sparkFrame = 0
    let lastFrame = 0
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }

    const random = (min: number, max: number) => min + Math.random() * (max - min)

    const setup = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      stars = Array.from({ length: Math.min(150, Math.round((width * height) / 10500)) }, () => ({
        x: random(0, width),
        y: random(0, height),
        vx: random(-0.018, 0.018),
        vy: random(0.008, 0.038),
        z: random(0.12, 0.95),
        size: random(0.45, 1.25),
        alpha: random(0.28, 0.82),
        phase: random(0, Math.PI * 2),
        speed: random(0.004, 0.012),
        hue: random(210, 225),
        spike: Math.random() > 0.94,
      }))
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / width - 0.5) * 12
      pointer.targetY = (event.clientY / height - 0.5) * 12
    }

    const onPointerLeave = () => {
      pointer.targetX = 0
      pointer.targetY = 0
    }

    const drawStarSpike = (x: number, y: number, size: number, alpha: number, hue: number) => {
      const length = size * 7
      ctx.save()
      ctx.translate(x, y)
      ctx.globalCompositeOperation = 'screen'
      ctx.lineWidth = Math.max(0.45, size * 0.24)

      for (const angle of [0, Math.PI / 2]) {
        const gradient = ctx.createLinearGradient(
          -Math.cos(angle) * length,
          -Math.sin(angle) * length,
          Math.cos(angle) * length,
          Math.sin(angle) * length,
        )
        gradient.addColorStop(0, 'transparent')
        gradient.addColorStop(0.5, `hsla(${hue}, 85%, 82%, ${alpha * 0.7})`)
        gradient.addColorStop(1, 'transparent')
        ctx.strokeStyle = gradient
        ctx.beginPath()
        ctx.moveTo(-Math.cos(angle) * length, -Math.sin(angle) * length)
        ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length)
        ctx.stroke()
      }
      ctx.restore()
    }

    const drawSpark = (spark: StarSpark) => {
      const progress = spark.life / spark.maxLife
      const fadeIn = Math.min(progress / 0.28, 1)
      const fadeOut = 1 - Math.max(progress - 0.62, 0) / 0.38
      const alpha = Math.max(0, Math.min(fadeIn, fadeOut))
      const pulse = Math.sin(progress * Math.PI)
      const length = spark.size * (0.55 + pulse * 1.25)

      ctx.save()
      ctx.translate(spark.x, spark.y)
      ctx.rotate(spark.rotation)
      ctx.globalCompositeOperation = 'screen'

      const vertical = ctx.createLinearGradient(0, -length, 0, length)
      vertical.addColorStop(0, 'transparent')
      vertical.addColorStop(0.5, `hsla(${spark.hue}, 100%, 96%, ${alpha})`)
      vertical.addColorStop(1, 'transparent')
      ctx.strokeStyle = vertical
      ctx.lineWidth = 0.65
      ctx.beginPath()
      ctx.moveTo(0, -length)
      ctx.lineTo(0, length)
      ctx.stroke()

      const horizontal = ctx.createLinearGradient(-length, 0, length, 0)
      horizontal.addColorStop(0, 'transparent')
      horizontal.addColorStop(0.5, `hsla(${spark.hue}, 100%, 96%, ${alpha * 0.82})`)
      horizontal.addColorStop(1, 'transparent')
      ctx.strokeStyle = horizontal
      ctx.beginPath()
      ctx.moveTo(-length, 0)
      ctx.lineTo(length, 0)
      ctx.stroke()

      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, spark.size * 1.8)
      core.addColorStop(0, `rgba(255,255,255,${alpha})`)
      core.addColorStop(0.25, `hsla(${spark.hue},100%,88%,${alpha * 0.85})`)
      core.addColorStop(1, 'transparent')
      ctx.fillStyle = core
      ctx.beginPath()
      ctx.arc(0, 0, spark.size * 1.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    const draw = (time: number) => {
      animationFrame = requestAnimationFrame(draw)
      if (reducedMotion || time - lastFrame < 1000 / 60) return
      lastFrame = time

      ctx.clearRect(0, 0, width, height)
      pointer.x += (pointer.targetX - pointer.x) * 0.035
      pointer.y += (pointer.targetY - pointer.y) * 0.035

      stars.forEach(star => {
        star.phase += star.speed
        star.x += star.vx * (0.55 + star.z)
        star.y += star.vy * (0.55 + star.z)

        if (star.x < -30) star.x = width + 30
        if (star.x > width + 30) star.x = -30
        if (star.y > height + 30) {
          star.y = -30
          star.x = random(0, width)
        }

        const depth = 0.55 + star.z * 0.85
        const parallaxX = pointer.x * (1.2 + star.z * 2.2)
        const parallaxY = pointer.y * (1.2 + star.z * 2.2)
        const x = star.x + parallaxX
        const y = star.y + parallaxY

        if (x < -30 || x > width + 30 || y < -30 || y > height + 30) return

        const twinkle = 0.72 + 0.28 * Math.sin(star.phase)
        const alpha = star.alpha * twinkle
        const size = star.size * depth

        if (star.spike) drawStarSpike(x, y, size, alpha, star.hue)

        const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 5)
        glow.addColorStop(0, `rgba(255,255,255,${alpha})`)
        glow.addColorStop(0.18, `hsla(${star.hue},90%,82%,${alpha * 0.92})`)
        glow.addColorStop(0.48, `hsla(${star.hue},80%,62%,${alpha * 0.28})`)
        glow.addColorStop(1, 'transparent')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, y, size * 5, 0, Math.PI * 2)
        ctx.fill()
      })

      sparkFrame++
      if (sparkFrame > 24 + Math.floor(Math.random() * 48) && sparks.length < 5) {
        const star = stars[Math.floor(Math.random() * stars.length)]
        if (star) {
          const parallaxX = pointer.x * (1.2 + star.z * 2.2)
          const parallaxY = pointer.y * (1.2 + star.z * 2.2)
          sparks.push({
            x: star.x + parallaxX,
            y: star.y + parallaxY,
            life: 0,
            maxLife: Math.round(random(34, 58)),
            size: random(5, 10),
            hue: random(210, 225),
            rotation: random(0, Math.PI / 4),
          })
        }
        sparkFrame = 0
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i]
        spark.life++
        spark.y += 0.08
        if (spark.y > height + 20) spark.y = -20
        drawSpark(spark)
        if (spark.life >= spark.maxLife) sparks.splice(i, 1)
      }

      shootingStarFrame++
      if (shootingStarFrame > 90 + Math.floor(Math.random() * 180)) {
        if (shootingStars.length < 2) {
          shootingStars.push({
            x: random(width * 0.05, width * 0.82),
            y: random(-20, height * 0.46),
            length: random(70, 150),
            speed: random(4.2, 7.2),
            angle: random(0.18, 0.28),
            life: 0,
            maxLife: random(42, 64),
            hue: random(210, 225),
            width: random(0.6, 1),
          })
        }
        shootingStarFrame = 0
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i]
        star.x += Math.cos(star.angle) * star.speed
        star.y += Math.sin(star.angle) * star.speed
        star.life++

        const progress = star.life / star.maxLife
        const alpha = progress < 0.16
          ? progress / 0.16
          : Math.max(0, 1 - (progress - 0.16) / 0.84)
        const tailX = star.x - Math.cos(star.angle) * star.length
        const tailY = star.y - Math.sin(star.angle) * star.length
        const trail = ctx.createLinearGradient(tailX, tailY, star.x, star.y)
        trail.addColorStop(0, 'transparent')
        trail.addColorStop(0.62, `hsla(${star.hue},80%,68%,${alpha * 0.18})`)
        trail.addColorStop(1, `hsla(${star.hue},95%,92%,${alpha * 0.92})`)

        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.strokeStyle = trail
        ctx.lineWidth = star.width
        ctx.shadowColor = `hsl(${star.hue},90%,78%)`
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(star.x, star.y)
        ctx.stroke()

        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, 1.15, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        if (star.life >= star.maxLife) shootingStars.splice(i, 1)
      }
    }

    setup()
    window.addEventListener('resize', setup)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)
    animationFrame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('resize', setup)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', onPointerLeave)
    }
  }, [])

  return (
    <>
      <div className="starfield-base" aria-hidden="true" />
      <div className="starfield-nebula" aria-hidden="true" />
      <canvas ref={canvasRef} className="starfield-canvas" aria-hidden="true" />
    </>
  )
})
