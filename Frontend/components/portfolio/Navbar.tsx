"use client"

import { useEffect, useState } from "react"
import Image from 'next/image'
import { useI18n } from "./i18n"

const NAV_ITEMS = [
  { id: "services", key: "services" },
  { id: "projects", key: "projects" },
  { id: "skills", key: "skills" },
  { id: "about", key: "about" },
  { id: "testimonials", key: "testimonials" },
  { id: "contact", key: "contact" },
] as const

type SectionId = (typeof NAV_ITEMS)[number]["id"]

export default function Navbar() {
  const { locale, setLocale, t } = useI18n()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<SectionId | null>(null)
  const [headerCompact, setHeaderCompact] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    let lastY = window.scrollY

    if (menuOpen) setHeaderCompact(false)

    const update = () => {
      frame = 0
      const y = window.scrollY
      setScrolled(y > 10)

      const delta = y - lastY
      if (delta > 4) {
        if (y > 180 && !menuOpen) setHeaderCompact(true)
        lastY = y
      } else if (delta < -4 || y <= 180) {
        setHeaderCompact(false)
        lastY = y
      }

      const maxScroll = root.scrollHeight - window.innerHeight
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0
      root.style.setProperty("--scroll-progress", progress.toFixed(4))

      const probe = window.innerHeight * 0.38
      let current: SectionId | null = null
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= probe && rect.bottom > probe) {
          current = item.id
          break
        }
      }
      setActiveSection(current)
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) window.cancelAnimationFrame(frame)
      root.style.removeProperty("--scroll-progress")
    }
  }, [menuOpen])

  useEffect(() => {
    const root = document.documentElement
    const compact = headerCompact && !menuOpen
    root.classList.toggle("header-compact", compact)
    return () => root.classList.remove("header-compact")
  }, [headerCompact, menuOpen])

  return (
    <nav
      className={`portfolio-nav${scrolled ? " scrolled" : ""}`}
      role="navigation"
      aria-label={t.langSwitch.navAriaLabel[locale]}
    >
      <div className="nav-container">
        <a href="/" className="nav-logo">
          <Image
            src="/assets/myLogotype.jpg"
            alt="NODEX — логотип портфолио"
            width={48}
            height={48}
            unoptimized
            priority
          />
        </a>
        <ul className={`nav-links${menuOpen ? " open" : ""}`}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={isActive ? "is-active" : undefined}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {t.nav[item.key][locale]}
                </a>
              </li>
            )
          })}
        </ul>
        <div className="nav-right">
          <a href="#contact" className="nav-cta" onClick={() => setMenuOpen(false)}>
            {t.nav.discuss[locale]}
          </a>
          <div className="lang-switch" role="radiogroup" aria-label="Language">
            <button
              className={`lang-btn${locale === "ru" ? " active" : ""}`}
              onClick={() => setLocale("ru")}
              aria-checked={locale === "ru"}
              role="radio"
            >
              RU
            </button>
            <button
              className={`lang-btn${locale === "en" ? " active" : ""}`}
              onClick={() => setLocale("en")}
              aria-checked={locale === "en"}
              role="radio"
            >
              EN
            </button>
          </div>
          <button
            className="nav-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={t.langSwitch.menuAriaLabel[locale]}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
      <span className="scroll-progress" aria-hidden="true" />
    </nav>
  )
}
