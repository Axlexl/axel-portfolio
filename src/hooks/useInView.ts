import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

export function useInView(options: IntersectionObserverInit = {}) {
  const ref = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.unobserve(el) // trigger once
        }
      },
      { threshold: 0.15, ...options }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [options])

  return [ref, inView] as [RefObject<HTMLElement>, boolean]
}
