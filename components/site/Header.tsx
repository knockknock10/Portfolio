"use client"

import { useEffect, useRef, useState, type MouseEvent } from "react"
import { useLenis } from "@/components/SmoothScrollProvider"
import { publicUrl } from "@/lib/public-url"
import { projects } from "./Work"
import { BarLens } from "./BarLens"
import styles from "./Header.module.css"

export type NavLink = { id: string; label: string }
type Props = {
  name: string
  links: NavLink[]
  resumeHref: string
  email: string | null
  github: string | null
  linkedin: string | null
}

const mainLinks = ["work", "research", "open-source", "about", "contact"]
const topics: Record<string, string> = {
  top: "home sanjeev kumar",
  work: "projects",
  research: "sembind audio paper speech watermarking",
  "open-source": "apache camel k jenkins kestra pull requests rollback deployment kubernetes",
  profiles: "leetcode codeforces hackerrank",
  experience: "internships ccc digital",
  gallery: "photos campus",
  certificates: "credentials credly",
  skills: "languages databases cloud",
  about: "education",
  contact: "email internship",
  headed: "new york amaravati",
  tools: "terminal ask",
}

function CampusTime() {
  const [time, setTime] = useState("")
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    })
    const sync = () => setTime(clock.format(new Date()))
    sync()
    const timer = window.setInterval(sync, 15000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <span className={styles.city}>
      Amaravati<small>{time} IST</small>
    </span>
  )
}

export function Header({ name, links, resumeHref, email, github, linkedin }: Props) {
  const lenis = useLenis()
  const [active, setActive] = useState("top")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const [shortcut, setShortcut] = useState("⌘K")
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLElement>(null)
  const primary = useRef<HTMLElement>(null)
  const all = [{ id: "top", label: "Home" }, ...links]
  const search = query.trim().toLowerCase()
  const matches = search
    ? projects.filter((project) => project.title.toLowerCase().includes(search))
    : []
  const results = all
    .filter(({ id, label }) => (label + " " + (topics[id] ?? "")).toLowerCase().includes(search))
    .concat(matches.map((project) => ({ id: "project-" + project.title, label: project.title })))
  const highlighted = mainLinks.includes(active) ? active : "index"

  useEffect(() => {
    const targets = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => !!el)
    let frame = 0
    const sync = () => {
      frame = 0
      const threshold = Math.max(112, innerHeight * 0.32)
      const match = targets.filter((el) => el.getBoundingClientRect().top <= threshold).pop()
      setActive(match?.id ?? "top")
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      cancelAnimationFrame(frame)
    }
  }, [links])

  useEffect(() => {
    setShortcut(/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K")
    const toggle = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (!open && document.querySelector('[role="dialog"], dialog[open]')) return
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", toggle)
    return () => window.removeEventListener("keydown", toggle)
  }, [open])
  useEffect(() => {
    const panel = dialog.current!
    if (!open) return
    const previous = document.documentElement.style.overflow
    setCopied(false)
    panel.showModal()
    lenis?.stop()
    document.documentElement.style.overflow = "hidden"
    if (matchMedia("(pointer:fine)").matches) input.current?.focus({ preventScroll: true })
    else panel.querySelector("button")?.focus({ preventScroll: true })
    return () => {
      panel.close()
      document.documentElement.style.overflow = previous
      lenis?.start()
      setQuery("")
      setSelected(0)
    }
  }, [open, lenis])

  function illuminate(link: HTMLElement | null) {
    const nav = primary.current
    if (!nav) return
    const item = link ?? nav.querySelector<HTMLElement>("[aria-current]")
    nav.style.setProperty("--lit", item ? "1" : "0")
    if (!item) return
    nav.style.setProperty("--left", item.offsetLeft + "px")
    nav.style.setProperty("--width", item.offsetWidth + "px")
  }
  useEffect(() => {
    const observer = new ResizeObserver(() => illuminate(null))
    observer.observe(primary.current!)
    illuminate(null)
    return () => observer.disconnect()
  }, [active])

  function go(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const keyboard = event.detail === 0 || event.currentTarget.closest("dialog") !== null
    const project = projects.findIndex((p) => "project-" + p.title === id)
    const destination = project < 0 ? id : "work"
    const target = document.getElementById(destination)
    if (!target) return
    event.preventDefault()
    setOpen(false)
    requestAnimationFrame(() => {
      if (project >= 0) document.getElementById("pj-tab-" + project)?.click()
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
      const offset = id === "top" || id === "times-square" ? 0 : -82
      if (lenis) lenis.scrollTo(target, { offset, immediate: reduce || destination === "times-square", duration: 0.85, force: true })
      else target.scrollIntoView({ behavior: reduce ? "instant" : "smooth" })
      history.replaceState(history.state, "", "#" + destination)
      if (keyboard) {
        target.tabIndex = -1
        target.focus({ preventScroll: true })
      }
    })
  }

  return (
    <>
      <header className={`sk-header ${styles.header}`}>
        <div
          className={styles.bar}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return
            const rect = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty("--glint", e.clientX - rect.left + "px")
          }}
        >
          <BarLens />
          <a
            className={styles.home}
            href="#top"
            aria-label={name + ", home"}
            onClick={(event) => go(event, "top")}
          >
            <img width="38" height="38" alt="" src={publicUrl("/favicon.svg")} />
            {active === "top" ? <CampusTime /> : <span className={styles.name}>{name}</span>}
          </a>
          <nav
            ref={primary}
            className={styles.primary}
            aria-label="Main"
            onMouseLeave={() => illuminate(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) illuminate(null)
            }}
          >
            {links
              .filter((l) => mainLinks.includes(l.id))
              .map((l) => (
                <a
                  key={l.id}
                  onMouseEnter={(e) => illuminate(e.currentTarget)}
                  onFocus={(e) => illuminate(e.currentTarget)}
                  href={"#" + l.id}
                  onClick={(e) => go(e, l.id)}
                  aria-current={active === l.id ? "location" : undefined}
                >
                  {l.label}
                </a>
              ))}
          </nav>
          <div className={styles.actions}>
            <button
              className={styles.trigger}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="site-index"
              aria-keyshortcuts="Control+k Meta+k"
              data-current={active !== "top" && highlighted === "index"}
              onClick={() => setOpen(true)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                {[0, 1, 2, 3].map((i) => (
                  <rect
                    key={i}
                    x={(i % 2) * 9 + 1}
                    y={Math.floor(i / 2) * 9 + 1}
                    width="5"
                    height="5"
                    rx="1.6"
                  />
                ))}
              </svg>
              Menu <kbd>{shortcut}</kbd>
            </button>
            <a className={styles.resume} href={resumeHref} target="_blank" rel="noreferrer">
              Résumé <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </header>

      <dialog
        id="site-index"
        ref={dialog}
        aria-label="Portfolio menu"
        className={styles.panel}
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault()
          setOpen(false)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false)
        }}
      >
        <div className={styles.sheet}>
          <div className={styles.search}>
            <svg
              aria-hidden="true"
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="M15 15L22 22" />
            </svg>
            <input
              type="text"
              inputMode="search"
              ref={input}
              aria-label="Find a section"
              placeholder="Find a section or project"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setSelected(0)
                list.current?.scrollTo(0, 0)
              }}
              onKeyDown={(e) => {
                if (!results.length) return
                if (e.key === "Enter") {
                  e.preventDefault()
                  list.current?.querySelectorAll("a")[selected]?.click()
                }
                const steps: Record<string, number> = {
                  ArrowDown: 2,
                  ArrowUp: -2,
                  ArrowRight: 1,
                  ArrowLeft: -1,
                }
                const step = steps[e.key]
                if (step && (!query || Math.abs(step) === 2)) {
                  e.preventDefault()
                  const next =
                    (selected +
                      (query || results.length <= 2 ? Math.sign(step) : step) +
                      results.length) %
                    results.length
                  setSelected(next)
                  list.current?.querySelectorAll("a")[next]?.scrollIntoView({ block: "nearest" })
                }
              }}
            />
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>
          <nav className={styles.directory} ref={list} aria-label="All sections">
            {results.map(({ id, label }, i) => (
              <a
                key={id}
                href={"#" + (id.startsWith("project-") ? "work" : id)}
                aria-current={active === id ? "location" : undefined}
                data-selected={selected === i}
                onFocus={() => setSelected(i)}
                onMouseEnter={() => setSelected(i)}
                onClick={(e) => go(e, id)}
              >
                <small>
                  {id.startsWith("project-")
                    ? "↳"
                    : String(all.findIndex((item) => item.id === id)).padStart(2, "0")}
                </small>
                {label}
                <span aria-hidden="true">↗</span>
              </a>
            ))}
            {!results.length && <p role="status">No matches. Try “Apache” or “SemBind”.</p>}
          </nav>
          <div className={styles.shortcuts}>
            {email && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(email)
                    setCopied(true)
                  } catch {
                    window.location.href = "mailto:" + email
                  }
                }}
              >
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            )}
            {github && (
              <a href={github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            )}
            {linkedin && (
              <a href={linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            )}
            <a href={resumeHref} target="_blank" rel="noreferrer">
              Résumé ↗
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}
