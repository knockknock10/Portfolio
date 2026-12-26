"use client"

import { LayoutGroup, motion, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { useLenis } from "@/components/SmoothScrollProvider"
import { ArrowUpRight, Download } from "./icons"

export type NavLink = { id: string; label: string }

type HeaderProps = {
  name: string
  links: NavLink[]
  resumeHref: string
  email: string | null
}

const primary = new Set(["work", "research", "open-source", "experience", "about"])

export function Header({ name, links, resumeHref, email }: HeaderProps) {
  const lenis = useLenis()
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = links.find((link) => link.id === active)
  const secondary = current && !primary.has(current.id)

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.id))
      .filter((section): section is HTMLElement => section !== null)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
    if (!sections.length) return

    // IntersectionObserver percentage margins are relative to width, even on the vertical axis.
    let observer: IntersectionObserver
    const sync = () => {
      let id = null
      for (const section of sections) {
        if (section.getBoundingClientRect().top > Math.floor(window.innerHeight * 0.4) + 2) break
        id = section.id
      }
      setActive(id)
    }
    const observe = () => {
      observer?.disconnect()
      const top = Math.floor(window.innerHeight * 0.4)
      observer = new IntersectionObserver(sync, {
        rootMargin: `-${top}px 0px -${window.innerHeight - top - 2}px 0px`,
      })
      sections.forEach((section) => observer.observe(section))
      sync()
    }
    observe()
    window.addEventListener("resize", observe)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", observe)
    }
  }, [links])

  useEffect(() => {
    if (!menuOpen) return
    lenis?.stop()
    return () => {
      lenis?.start()
    }
  }, [menuOpen, lenis])

  function goTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    if (dialog.current?.open) {
      dialog.current.close()
      lenis?.start()
    }
    setHovered(null)
    if (lenis)
      lenis.scrollTo(target, { offset: -84, duration: 1, immediate: !!reduceMotion, force: true })
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" })
    window.history.replaceState(window.history.state, "", `#${id}`)
    if (event.detail === 0) {
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }

  const pillTarget = hovered ?? active
  return (
    <header className="sk-header">
      <div className="sk-header__inner">
        <a className="sk-mark" href="#top" onClick={(event) => goTo(event, "top")}>
          <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
            <path
              d="M2 12v4m5-9v14M12 3v22m5-16v10m5-13v16m5-10v4"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </svg>
          {name}
        </a>
        <nav className="sk-nav" aria-label="Sections" onMouseLeave={() => setHovered(null)}>
          <LayoutGroup id="sk-nav">
            {links
              .filter((link) => primary.has(link.id))
              .map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  data-pill={pillTarget === link.id}
                  aria-current={active === link.id ? "location" : undefined}
                  onClick={(event) => goTo(event, link.id)}
                  onMouseEnter={() => setHovered(link.id)}
                  onFocus={() => setHovered(link.id)}
                  onBlur={() => setHovered(null)}
                >
                  {pillTarget === link.id && (
                    <motion.span
                      layoutId="sk-nav-pill"
                      className="sk-nav__pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 390, damping: 30, mass: 0.86 }
                      }
                    />
                  )}
                  <span>{link.label}</span>
                </a>
              ))}
          </LayoutGroup>
        </nav>
        <div className="sk-header__actions">
          <a className="sk-resume-link" href={resumeHref} target="_blank" rel="noreferrer">
            Résumé <Download />
          </a>
          <button
            type="button"
            className="sk-menu-button"
            aria-expanded={menuOpen}
            aria-controls="sk-sheet"
            aria-haspopup="dialog"
            data-secondary={!!secondary}
            onClick={() => {
              dialog.current?.showModal()
              setMenuOpen(true)
            }}
          >
            Menu{" "}
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <path d="M1 6h16M6 12h11" />
            </svg>
          </button>
        </div>
      </div>
      <dialog
        id="sk-sheet"
        ref={dialog}
        className="section-menu"
        aria-label="Site menu"
        data-lenis-prevent=""
        onClose={() => setMenuOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="section-menu__body">
          <div className="section-menu__top">
            <a href="#top" onClick={(event) => goTo(event, "top")}>
              {name}
            </a>
            <button
              type="button"
              className="sk-menu-button"
              onClick={() => dialog.current?.close()}
            >
              Close{" "}
              <svg viewBox="0 0 18 18" aria-hidden="true">
                <path d="M3 3l12 12M3 15L15 3" />
              </svg>
            </button>
          </div>
          <nav aria-label="All sections">
            {links.map((link, i) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                onClick={(event) => goTo(event, link.id)}
              >
                <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
                {link.label} <ArrowUpRight />
              </a>
            ))}
          </nav>
          <div className="section-menu__foot">
            <a href={resumeHref} target="_blank" rel="noreferrer">
              Résumé <Download />
            </a>
            {email && (
              <a href={`mailto:${email}`}>
                Email me <ArrowUpRight />
              </a>
            )}
          </div>
        </div>
      </dialog>
    </header>
  )
}
