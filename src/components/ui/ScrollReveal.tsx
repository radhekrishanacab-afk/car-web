'use client'

import { useEffect } from 'react'

/**
 * ScrollReveal
 * ------------
 * Scroll-triggered entrance animations. Only elements that explicitly
 * declare data-reveal / data-reveal-stagger animate.
 *
 * Key design decisions:
 * 1. Adds `js-ready` to <html> FIRST — the CSS only hides elements once
 *    this class is present, so a slow or failed JS load never leaves
 *    content permanently invisible (the blank-white-page bug).
 * 2. Uses IntersectionObserver with a generous rootMargin so elements
 *    reveal slightly before they scroll into view — feels instant.
 * 3. Skips entirely on prefers-reduced-motion.
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (typeof window === 'undefined') return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Always mark JS as ready so the CSS guard fires, even when animations
    // are skipped — this unblocks the opacity: 0 fallback path.
    document.documentElement.classList.add('js-ready')

    if (prefersReduced) {
      // Make everything visible immediately.
      document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-stagger]')
        .forEach((el) => el.classList.add('reveal-visible'))
      return
    }

    const targets = document.querySelectorAll<HTMLElement>(
      '[data-reveal], [data-reveal-stagger]'
    )

    if (!('IntersectionObserver' in window) || targets.length === 0) {
      targets.forEach((el) => el.classList.add('reveal-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      // Trigger 100 px before the element reaches the viewport bottom —
      // content appears before the user sees the edge, feeling instant.
      { threshold: 0.05, rootMargin: '0px 0px 100px 0px' }
    )

    targets.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return null
}
