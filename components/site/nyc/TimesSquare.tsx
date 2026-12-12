"use client"
import { useEffect, useRef, useState } from "react"
import { publicUrl } from "@/lib/public-url"
import { useLenis } from "@/components/SmoothScrollProvider"
import { ArrowRight, ArrowUpRight } from "../icons"
import { Billboards } from "./Billboards"
import { Details, type Profile, type Panel } from "./Details"
import { locations, numberOf, routeLinks, type Stop } from "./locations"
import { clamp } from "./camera"
import styles from "./TimesSquare.module.css"

function Time() {
  const [time, setTime] = useState("")
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/New_York",
    })
    const tick = () => setTime(clock.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <span>
      New York City <b>·</b> {time} ET
    </span>
  )
}

function Taxi() {
  return (
    <svg viewBox="0 0 62 31" width="56" height="28" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M2 23v-8l10-3 9-9h21l9 10 9 3 2 7-2 2h-4a8 8 0 0 0-16 0H22a8 8 0 0 0-16 0H3Zm16-11h12V6h-7Zm16 0h12l-6-6h-6ZM27 0h9v3h-9ZM23 15h4v4h-4Zm4 4h4v4h-4Zm4-4h4v4h-4Zm4 4h4v4h-4Z"
      />
      <circle cx="14" cy="25" r="5" />
      <circle cx="48" cy="25" r="5" />
    </svg>
  )
}

function Backdrop({ index }: { index: number }) {
  const view = locations[index]
  return (
    <div className={styles.photo}>
      <img
        alt=""
        loading={index === 0 ? "eager" : "lazy"}
        fetchPriority={index === 0 ? "high" : "auto"}
        src={view.src}
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget
          if (target.dataset.backup) return
          target.dataset.backup = "true"
          target.src = publicUrl(index % 2 ? "/images/duffy-square.webp" : "/images/avenue.webp")
        }}
      />
    </div>
  )
}

export function TimesSquare({ profile }: { profile: Profile }) {
  const [current, setCurrent] = useState(0)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [project, setProject] = useState(0)
  const root = useRef<HTMLElement>(null)
  const lenis = useLenis()
  function open(id: Panel, index = 0) {
    setProject(index)
    setPanel(id)
  }
  function go(id: string) {
    const destination = routeLinks[id] ?? id
    const target = document.getElementById(destination)
    if (!target) return
    setPanel(null)
    requestAnimationFrame(() => {
      const immediate =
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        Math.abs(target.getBoundingClientRect().top) > innerHeight * 2.5
      if (lenis) lenis.scrollTo(target, { immediate, duration: 1.15, force: true })
      else
        window.scrollTo({
          top: target.getBoundingClientRect().top + scrollY,
          behavior: immediate ? "instant" : "smooth",
        })
      history.replaceState(history.state, "", "#" + id)
      target.focus({ preventScroll: true })
      if (id === "certificates" || id === "profiles" || id === "tools") open(id)
      if (id === "gallery" && profile.photos.length) open("photos")
    })
  }

  useEffect(() => {
    const el = root.current!
    const sections = Array.from(el.querySelectorAll<HTMLElement>("[data-chapter]"))
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let raf = 0
    function draw() {
      raf = 0
      let closest = 0
      const h = innerHeight
      for (const [i, section] of sections.entries()) {
        const rect = section.getBoundingClientRect()
        if (rect.top <= h * 0.5) closest = i
        if (rect.top > h || rect.bottom < 0) continue
        const progress = clamp((h - rect.top) / (h + rect.height))
        const amount = i === 0 ? clamp(-rect.top / h) : progress
        section.style.setProperty("--depth", motion.matches ? "0" : amount.toFixed(4))
      }
      setCurrent(closest)
    }
    function request() {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    function keys(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]") || e.altKey) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPanel("index")
      }
    }
    function shortcut() {
      const id = location.hash.slice(1)
      if (Object.hasOwn(routeLinks, id)) {
        document.getElementById(routeLinks[id])?.scrollIntoView({ behavior: "instant" })
        if (id === "certificates" || id === "profiles" || id === "tools") setPanel(id)
        if (id === "gallery" && profile.photos.length) setPanel("photos")
      }
    }
    shortcut()
    draw()
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)
    window.addEventListener("keydown", keys)
    window.addEventListener("hashchange", shortcut)
    motion.addEventListener("change", request)
    return () => {
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
      window.removeEventListener("keydown", keys)
      window.removeEventListener("hashchange", shortcut)
      motion.removeEventListener("change", request)
      cancelAnimationFrame(raf)
    }
  }, [profile.photos.length])

  function button(label: string, action: () => void) {
    return (
      <button className={styles.cta} type="button" onClick={action}>
        {label}
        <ArrowRight />
      </button>
    )
  }
  const views: Record<Stop, React.ReactNode> = {
    top: (
      <>
        <div className={styles.occupation}>Software Engineer</div>
        <h1>
          Sanjeev
          <br />
          Kumar<span>.</span>
        </h1>
        <p>I build backend systems and developer tools. I also study how machines hear speech.</p>
        {button("Explore my work", () => go("work"))}
      </>
    ),
    work: (
      <>
        <h2>Selected work</h2>
        <p>Choose a billboard to explore a project.</p>
        {button("All five projects", () => open("work"))}
      </>
    ),
    "open-source": (
      <>
        <h2>Open source</h2>
        <p>
          Kubernetes saved the change. The client saw an error. I wrote the rollback for Apache
          Camel K.
        </p>
        <div className={styles.actions}>
          {button("Try the rollback", () => open("open-source"))}
          <a href="https://github.com/apache/camel-k/pull/6997" target="_blank" rel="noreferrer">
            Patch #6997 <ArrowUpRight />
          </a>
        </div>
      </>
    ),
    research: (
      <>
        <div className={styles.wave} aria-hidden="true">
          {Array.from({ length: 74 }, (_, i) => (
            <i
              key={i}
              style={{
                height: Math.round(5 + 43 * Math.sin(i * 0.079) ** 2 * Math.cos(i * 0.75) ** 2),
                animationDelay: -i * 0.16 + "s",
              }}
            />
          ))}
        </div>
        <h2>SemBind</h2>
        <p>
          Can a watermark change what a machine hears? I tested five placement rules across 2,620
          speech samples.
        </p>
        <div className={styles.actions}>
          {button("Explore the research", () => open("research"))}
          <a target="_blank" rel="noreferrer" href={publicUrl("/papers/SemBind.pdf")}>
            Paper <ArrowUpRight />
          </a>
        </div>
      </>
    ),
    experience: (
      <>
        <h2>Experience</h2>
        <div className={styles.departures}>
          {profile.internships.map((job, i) => (
            <button key={job.company + job.role} onClick={() => open("experience", i)}>
              <b>{numberOf(i)}</b>
              <span>{job.company}</span>
              <small>{job.role !== "MISSING" ? job.role : ""}</small>
              <ArrowUpRight />
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          {button("View experience", () => open("experience"))}
          <button onClick={() => open("certificates")}>
            Credentials <ArrowUpRight />
          </button>
        </div>
      </>
    ),
    skills: (
      <>
        <h2>Tools &amp; skills</h2>
        <div className={styles.routes}>
          <button onClick={() => open("skills")}>
            <i>B</i>Backend &amp; cloud <ArrowRight />
          </button>
          <button onClick={() => open("profiles")}>
            <i>P</i>Coding profiles <ArrowRight />
          </button>
          <button onClick={() => open("tools")}>
            <i>T</i>Interactive terminal <ArrowRight />
          </button>
        </div>
        <div className={styles.actions}>
          {button("Browse skills", () => open("skills"))}
          <button onClick={() => open("ask")}>
            Ask a question <ArrowUpRight />
          </button>
        </div>
      </>
    ),
    about: (
      <>
        <h2>About me</h2>
        <p>
          I’m Sanjeev, a computer science student in Amaravati, India. New York is where I’d love to
          work next.
        </p>
        <div className={styles.actions}>
          {button("My story", () => open("about"))}
          <button onClick={() => open("ask")}>
            Ask me anything <ArrowUpRight />
          </button>
        </div>
      </>
    ),
    contact: (
      <>
        <h2>
          Let’s talk<span>.</span>
        </h2>
        <p>
          I’m looking for a software engineering internship in backend systems or cloud
          infrastructure.
        </p>
        {profile.email && (
          <a className={styles.address} href={"mailto:" + profile.email}>
            {profile.email}
            <ArrowUpRight />
          </a>
        )}
        <div className={styles.actions}>
          <a target="_blank" href={profile.github} rel="noreferrer">
            GitHub <ArrowUpRight />
          </a>
          {profile.linkedin && (
            <a target="_blank" href={profile.linkedin} rel="noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
          )}
          <button onClick={() => go("top")}>Back to the skyline ↑</button>
        </div>
      </>
    ),
  }
  return (
    <main ref={root} id="main-content" tabIndex={-1} className={styles.city}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.home}
          onClick={() => go("top")}
          aria-label="Sanjeev Kumar, home"
        >
          <Taxi />
          <span>Sanjeev Kumar</span>
        </button>
        <Time />
        <div>
          <a href={profile.resumeHref} target="_blank" rel="noreferrer">
            Résumé <ArrowUpRight />
          </a>
          <button aria-haspopup="dialog" onClick={() => open("index")} className={styles.menu}>
            City index <i />
          </button>
        </div>
      </header>
      <div className={styles.track}>
        {locations.map((stop, i) => (
          <section
            key={stop.id}
            id={stop.id}
            tabIndex={-1}
            data-chapter={stop.id}
            aria-label={stop.label}
          >
            <div className={styles.viewport}>
              {stop.id === "work" ? (
                <Billboards open={(i) => open("work", i)} />
              ) : (
                <Backdrop index={i} />
              )}
              <div className={styles.shade} />
              {stop.id === "about" && (
                <button
                  className={styles.picture}
                  onClick={() => open(profile.photos.length ? "photos" : "about")}
                >
                  <img alt="Sanjeev Kumar" src={publicUrl("/images/sanjeev-portrait.webp")} />
                  <span>{profile.photos.length ? "Open album" : "My story"} ↗</span>
                </button>
              )}
              <div className={styles.copy}>
                {i > 0 && (
                  <div className={styles.occupation}>
                    {numberOf(i)} · {stop.place}
                  </div>
                )}
                {views[stop.id]}
              </div>
            </div>
          </section>
        ))}
      </div>
      <nav className={styles.rail} aria-label="Portfolio stops">
        <button className={styles.location} onClick={() => open("index")}>
          <b>{numberOf(current)}</b>
          <span>{locations[current].place}</span>
        </button>
        <div className={styles.line}>
          {locations.map((s, i) => (
            <button
              key={s.id}
              aria-current={current === i ? "step" : undefined}
              onClick={() => go(s.id)}
              aria-label={s.label}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>
        <div className={styles.steps}>
          <button
            type="button"
            aria-label="Previous stop"
            disabled={!current}
            onClick={() => go(locations[current - 1].id)}
          >
            ↑
          </button>
          <button
            type="button"
            aria-label={current === locations.length - 1 ? "Return to top" : "Next stop"}
            onClick={() => go(locations[(current + 1) % locations.length].id)}
          >
            {current === locations.length - 1 ? "↺" : "↓"}
          </button>
        </div>
      </nav>
      {panel && (
        <Details
          key={panel}
          panel={panel}
          profile={profile}
          index={project}
          close={() => setPanel(null)}
          open={open}
          navigate={go}
        />
      )}
    </main>
  )
}
