"use client"

import { useEffect, useRef, useState } from "react"
import { useLenis } from "@/components/SmoothScrollProvider"
import { publicUrl } from "@/lib/public-url"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "../icons"
import { projects } from "../Work"
import { Rollback } from "../Rollback"
import { ProjectDiagram } from "../ProjectDiagram"
import { aerial, last, stops, smooth, square } from "./route"
import { artwork } from "./art"
import styles from "./TimesSquare.module.css"

type Profile = {
  resumeHref: string
  email: string | null
  github: string | null
  linkedin: string | null
}
type Walk = ReturnType<typeof import("./city").createWalk>

function Clock() {
  const [time, setTime] = useState("")
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/New_York",
    })
    const tick = () => setTime(clock.format(new Date()))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])
  return <span>{time} ET</span>
}

function Detail({ index, profile, close }: { index: number; profile: Profile; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const lenis = useLenis()
  useEffect(() => {
    const panel = ref.current!
    const root = document.documentElement
    const before = root.style.overflow
    panel.showModal()
    lenis?.stop()
    root.style.overflow = "hidden"
    return () => {
      panel.close()
      root.style.overflow = before
      lenis?.start()
    }
  }, [lenis])

  const project = index === 3 ? projects[0] : index === 4 ? projects[1] : null
  const links =
    project?.links ??
    (index === 5
      ? [{ label: "Open manuscript", href: publicUrl("/papers/SemBind.pdf") }]
      : index === 6
        ? [
            {
              label: "Merged pull request #6997",
              href: "https://github.com/apache/camel-k/pull/6997",
            },
          ]
        : [
            { label: "Email me", href: profile.email && "mailto:" + profile.email },
            { label: "LinkedIn", href: profile.linkedin },
            { label: "GitHub", href: profile.github },
            { label: "Résumé", href: profile.resumeHref },
          ])
  return (
    <dialog
      className={styles.dialog}
      ref={ref}
      data-lenis-prevent
      aria-labelledby="screen-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className={styles.byline}>
          <span>
            {index === -1
              ? "Production notes"
              : index === 5
                ? "First-author manuscript · Submitted"
                : index === 6
                  ? "Open source"
                  : (project?.status ?? "Software engineer")}
          </span>
          <button type="button" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        <h2 id="screen-title">
          {index === -1 ? "City credits" : index === 7 ? "Let’s talk." : stops[index].title}
        </h2>
        {index === -1 ? (
          <div className={styles.credits}>
            <p>
              The walk is a 3D interpretation of Times Square. I’m based in Amaravati, India. New
              York is where I’d love to work next.
            </p>
            <p>
              Opening view from the Empire State Building ·{" "}
              <a
                href="https://commons.wikimedia.org/wiki/File:New_York_City,_night.jpg"
                target="_blank"
                rel="noreferrer"
              >
                New York City, night
              </a>{" "}
              by chsyang, public domain.
            </p>
            <p>
              Street photograph ·{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href="https://commons.wikimedia.org/wiki/File:Times_Square,_NYC_at_night_-_August_2025.jpg"
              >
                Times Square, NYC at night
              </a>{" "}
              by Nielsoncaetanosalmeron,{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href="https://creativecommons.org/licenses/by/4.0/"
              >
                CC BY 4.0
              </a>
              . Framed within the scene.
            </p>
            <p>
              The buildings, street and signs are modeled. The storefront textures and offline
              backdrop use generated imagery.
            </p>
          </div>
        ) : (
          <>
            {index === 2 && (
              <div className={styles.profile}>
                <img
                  src={publicUrl("/images/sanjeev-portrait.webp")}
                  width="92"
                  height="108"
                  alt="Sanjeev Kumar"
                />
                <p>
                  I study computer science in Amaravati. I build developer tools and work on backend
                  systems. In Apache Camel K, I wrote the code that rolls back a failed Kubernetes
                  deployment.
                </p>
              </div>
            )}
            {index === 7 && (
              <p>
                I’m looking for a software engineering internship. I’d love to work on developer
                tools, distributed systems or cloud infrastructure.
              </p>
            )}
            {project && <p>{project.summary}</p>}
            {index === 5 && (
              <p>
                On 2,620 LibriSpeech utterances, I compared five ways to place a watermark. At five
                of six strengths, using the spectrum alone changed fewer Whisper tiny.en transcripts
                than combining spectrum and HuBERT signals.
              </p>
            )}
            {index === 6 && (
              <p>
                What if Kubernetes saves a change and then reports an error? Step through the
                failure I worked on in Camel K.
              </p>
            )}
            <div className={styles.links}>
              {links.map(
                ({ href, label }) =>
                  href && (
                    <a
                      key={href}
                      href={href}
                      target={href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noreferrer"
                    >
                      {label} <ArrowUpRight />
                    </a>
                  ),
              )}
            </div>
            {project && <ProjectDiagram project={project} />}
            {index === 6 && <Rollback />}
          </>
        )}
      </div>
    </dialog>
  )
}

export function TimesSquare(profile: Profile) {
  const lenis = useLenis()
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const walk = useRef<Walk | null>(null)
  const [current, setCurrent] = useState(0)
  const [detail, setDetail] = useState<number | null>(null)
  const [flat, setFlat] = useState(false)
  const [ready, setReady] = useState(false)
  const [look, setLook] = useState(0)

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      if (motion.matches) setReady(false)
      setFlat(motion.matches)
    }
    sync()
    motion.addEventListener("change", sync)
    return () => motion.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    const el = section.current!,
      screen = stage.current!,
      surface = canvas.current!
    let alive = true,
      frame = 0,
      t = 0,
      pan = 0,
      tilt = 0,
      targetX = 0,
      targetY = 0
    const simple = flat || matchMedia("(prefers-reduced-motion: reduce)").matches
    const fallback = () => {
      if (alive) {
        setReady(false)
        setFlat(true)
      }
    }
    const resize = () => walk.current?.resize(screen.clientWidth, screen.clientHeight)
    if (!simple) {
      import("./city")
        .then(({ createWalk }) => {
          if (!alive) return
          walk.current = createWalk(surface, () => {
            if (alive) setReady(true)
          })
          resize()
          walk.current.move(t, pan, tilt)
        })
        .catch(fallback)
    }
    function draw() {
      frame = 0
      const rect = el.getBoundingClientRect()
      const distance = Math.max(1, rect.height - screen.clientHeight)
      const offset = Math.max(0, Math.min(last, (-rect.top / distance) * last))
      t = simple ? Math.round(offset) : offset
      setCurrent(Math.round(t))
      if (el.dataset.inside !== String(rect.bottom > 82))
        el.dataset.inside = String(rect.bottom > 82)
      const opacity = 1 - smooth((t - 0.035) / 0.43)
      screen.style.setProperty("--opening", String(opacity))
      screen.style.setProperty("--travel", String(t / last))
      if (rect.bottom < 0) return
      pan += (targetX - pan) * 0.14
      tilt += (targetY - tilt) * 0.14
      walk.current?.move(t, pan, tilt)
      if (Math.abs(targetX - pan) + Math.abs(targetY - tilt) > 0.02) request()
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function pointer(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !walk.current || t < 0.6) return
      const rect = surface.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y = 1 - ((e.clientY - rect.top) / rect.height) * 2
      targetX = -x * 3.5
      targetY = y * 2
      const hit = walk.current.pick(x, y)
      setLook(hit)
      walk.current.highlight(hit)
      request()
    }
    function clear() {
      targetX = targetY = 0
      walk.current?.highlight(0)
      setLook(0)
      request()
    }
    function scroll() {
      if (el.getBoundingClientRect().bottom < 0 && el.dataset.inside === "false") return
      clear()
    }
    const observer = new ResizeObserver(() => {
      resize()
      request()
    })
    observer.observe(screen)
    window.addEventListener("scroll", scroll, { passive: true })
    surface.addEventListener("webglcontextlost", fallback)
    surface.addEventListener("pointermove", pointer)
    surface.addEventListener("pointerleave", clear)
    draw()
    return () => {
      alive = false
      observer.disconnect()
      window.removeEventListener("scroll", scroll)
      surface.removeEventListener("webglcontextlost", fallback)
      surface.removeEventListener("pointermove", pointer)
      surface.removeEventListener("pointerleave", clear)
      cancelAnimationFrame(frame)
      walk.current?.dispose()
      walk.current = null
    }
  }, [flat])

  function go(index: number) {
    const root = section.current!,
      height = stage.current!.clientHeight
    const skip = index > last
    const start = root.getBoundingClientRect().top + window.scrollY
    const destination =
      start + (skip ? root.offsetHeight : ((root.offsetHeight - height) * index) / last)
    if (skip) document.getElementById("main-content")?.focus({ preventScroll: true })
    const immediate = flat || skip || Math.abs(index - current) > 1
    if (lenis)
      lenis.scrollTo(destination, {
        immediate,
        duration: index === 1 && current === 0 ? 2.3 : 1.15,
        force: true,
      })
    else window.scrollTo({ top: destination, behavior: immediate ? "instant" : "smooth" })
  }
  const stop = stops[current]
  return (
    <section
      id="times-square"
      className={styles.walk}
      data-inside="true"
      data-flat={flat}
      ref={section}
      aria-label="Sanjeev Kumar’s New York portfolio walk"
      onKeyDown={(e) => {
        if (detail !== null || e.altKey || e.metaKey || e.ctrlKey) return
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault()
          go(Math.max(0, current + (e.key === "ArrowRight" ? 1 : -1)))
        }
      }}
    >
      <div className={styles.stage} ref={stage}>
        <img
          className={styles.fallback}
          src={publicUrl("/images/avenue.webp")}
          alt=""
          fetchPriority="high"
        />
        <canvas
          ref={canvas}
          className={styles.city}
          aria-hidden="true"
          data-ready={ready}
          data-hit={!!look}
          onClick={(e) => {
            if (!current) return
            const rect = e.currentTarget.getBoundingClientRect()
            const hit = walk.current?.pick(
              ((e.clientX - rect.left) * 2) / rect.width - 1,
              1 - ((e.clientY - rect.top) * 2) / rect.height,
            )
            if (hit) setDetail(hit)
          }}
        />
        {!ready && current > 1 && current < last && (
          <button
            type="button"
            className={styles.poster}
            onClick={() => setDetail(current)}
            aria-label={stop.action}
          >
            <img alt="" src={artwork(current)} />
          </button>
        )}
        <div
          className={styles.aerial}
          aria-hidden="true"
          style={{ backgroundImage: "url(" + aerial + ")" }}
        />
        {!ready && current === last && (
          <div
            className={styles.square}
            aria-hidden="true"
            style={{ backgroundImage: "url(" + square + ")" }}
          />
        )}
        <div className={styles.shade} />
        <div className={styles.top}>
          <div className={styles.location}>
            <span className={styles.roundel}>NYC</span>
            <div>
              {current === 0 ? "New York City" : "Times Square"}
              <Clock />
            </div>
          </div>
          <div className={styles.actions}>
            <button type="button" onClick={() => go(last + 1)}>
              Skip to portfolio
            </button>
            <a href={profile.resumeHref} target="_blank" rel="noreferrer">
              Résumé <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className={styles.title} aria-hidden={current !== 0}>
          <p>Software Engineer</p>
          <div>
            Sanjeev <em>Kumar</em>
          </div>
        </div>
        <div className={styles.bottom}>
          {current === 0 ? (
            <span>Midtown Manhattan</span>
          ) : (
            <span>
              {look
                ? stops[look].title + " ↗"
                : current === last
                  ? "Broadway & Seventh Avenue"
                  : flat || !ready
                    ? "Explore the signs"
                    : "Select a billboard"}
            </span>
          )}
          <div className={styles.dock}>
            {current !== 0 && (
              <button aria-label="Previous view" type="button" onClick={() => go(current - 1)}>
                <ArrowLeft />
              </button>
            )}
            <button
              className={styles.open}
              type="button"
              aria-live="polite"
              onClick={() =>
                current < 2 || current === last ? go(current + 1) : setDetail(current)
              }
            >
              {current !== 0 && <strong>{stop.title}</strong>}
              <span>
                {current === 0 ? "Scroll to walk" : stop.action}{" "}
                {current >= 2 && current !== last ? (
                  <ArrowUpRight />
                ) : current === 0 ? (
                  <ArrowRight />
                ) : null}
              </span>
            </button>
            {current !== 0 && (
              <button
                aria-label={current === last ? "Replay the walk" : "Next view"}
                type="button"
                onClick={() => go(current === last ? 0 : current + 1)}
              >
                {current === last ? "↻" : <ArrowRight />}
              </button>
            )}
          </div>
          <button
            type="button"
            className={styles.info}
            onClick={() => setDetail(-1)}
            aria-label="City credits"
          >
            i
          </button>
        </div>
        <div className={styles.progress} />
      </div>
      {detail !== null && <Detail index={detail} profile={profile} close={() => setDetail(null)} />}
    </section>
  )
}
