"use client"

import { useEffect, useRef } from "react"
import { useI18n } from "./i18n"

export default function Hero() {
  const { locale, t } = useI18n()
  const photoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = photoRef.current
    if (!el) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reducedMotion.matches) return

    let frame = 0
    const target = { x: 0, y: 0 }

    const apply = () => {
      frame = 0
      el.style.setProperty("--tilt-x", `${(-target.y * 2.2).toFixed(2)}deg`)
      el.style.setProperty("--tilt-y", `${(target.x * 2.6).toFixed(2)}deg`)
      el.style.setProperty("--shift-x", `${(target.x * 4).toFixed(2)}px`)
      el.style.setProperty("--shift-y", `${(target.y * 3).toFixed(2)}px`)
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(apply)
    }

    const onMove = (event: PointerEvent) => {
      if (reducedMotion.matches || (event.pointerType && event.pointerType !== "mouse")) return
      const rect = el.getBoundingClientRect()
      target.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1))
      target.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1))
      schedule()
    }

    const onLeave = () => {
      target.x = 0
      target.y = 0
      schedule()
    }

    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerleave", onLeave)
    el.addEventListener("pointercancel", onLeave)
    return () => {
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerleave", onLeave)
      el.removeEventListener("pointercancel", onLeave)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="hero section">
      <div className="section-container">
        <div className="hero-grid">
          <div className="hero-content">
            <div className="hero-chips hero-enter" aria-label={t.hero.chipsAria[locale]}>
              {t.hero.chips[locale].map((chip) => (
                <span key={chip} className="hero-chip">
                  {chip}
                </span>
              ))}
            </div>
            <h1>
              <span className="hero-title hero-enter">{t.hero.namePrimary[locale]}</span>
              <span className="hero-outcome hero-enter">{t.hero.outcome[locale]}</span>
            </h1>
            <p className="hero-subtitle hero-enter">{t.hero.subtitle[locale]}</p>
            <ul className="hero-list hero-enter">
              {t.hero.benefits[locale].map((item) => (
                <li key={item}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <div className="hero-buttons hero-enter">
              <a href="#contact" className="btn btn-primary">
                {t.hero.cta.primary[locale]}
              </a>
              <a href="#projects" className="btn btn-outline">
                {t.hero.cta.secondary[locale]}
              </a>
            </div>
          </div>
          <div className="hero-photo-wrapper hero-enter">
            <div className="hero-photo-tilt" ref={photoRef}>
              <img
                className="hero-photo"
                src="/assets/profile.jpg"
                alt={t.hero.photoAlt[locale]}
                width={340}
                height={340}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
