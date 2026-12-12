"use client"

import { useEffect, useRef, useState } from "react"
import type { ResearchItem } from "@/lib/research"
import { publicUrl } from "@/lib/public-url"
import { CountUp } from "./CountUp"

const isText = (v: string | string[] | undefined | null): v is string => typeof v === "string" && v !== "MISSING"
const STAGES: Array<[string, string]> = [
  ["Audio", "Multichannel input"],
  ["Detection", "Acoustic observations"],
  ["Source track", "Continuity hypotheses"],
  ["Late-arrival tests", "Knowledge-time question"],
]

/** Research as two glass sheets: the paper with its numbers, and the work in progress as a flow that lights up as it enters. */
export function ResearchShowcase({ paper }: { paper: ResearchItem | null; other: ResearchItem[] }) {
  const flow = useRef<HTMLOListElement>(null)
  const [reading, setReading] = useState(false)
  const pdf = paper && isText(paper.pdf) ? publicUrl("/" + paper.pdf.replace(/^\/+/, "")) : null
  const code = paper && isText(paper.link) ? paper.link : null
  const hasStats = !!paper && isText(paper.abstract) && paper.abstract.includes("2,620")

  useEffect(() => {
    if (!reading) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setReading(false) }
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.style.overflow = prev }
  }, [reading])

  useEffect(() => {
    const el = flow.current
    if (!el || !("IntersectionObserver" in window)) { el?.setAttribute("data-in", "true"); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.setAttribute("data-in", "true"); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section className="gl-rs" id="research" aria-labelledby="research-title">
      <div className="sk-wrap gl-rs__grid">
        <header className="gl-rs__head fx-left">
          <p className="sk-eyebrow">Research &amp; exploration</p>
          <h2 id="research-title">What does a machine <em>hear?</em></h2>
          <svg className="speech-lines" viewBox="0 0 400 110" aria-hidden="true">
            {Array.from({length:100},(_,i)=>{
              const height = Math.round(3 + 45*Math.sin(i*.083)**2*(.45+.55*Math.cos(i*1.3)**2))
              return <path key={i} d={`M${2+i*4} ${55-height}v${2*height}`} stroke={i>45&&i<65?"#ffac77":"#a8d1ff"} strokeWidth="2.4" strokeLinecap="round"/>
            })}
          </svg>
          <p>I study which details in a recording can change without altering a transcript, and which details a system needs to remember.</p>
        </header>

        <div className="gl-rs__stack">
          {paper ? (
            <article className="gl-rs__paper gl-pane fx-tilt">
              <p className="gl-rs__kicker">
                <span>First-author manuscript</span>
                <span>Submitted, not yet published</span>
                {isText(paper.year) ? <span>{paper.year}</span> : null}
              </p>
              <h3>{paper.title}</h3>
              {hasStats ? (
                <dl className="gl-rs__stats">
                  <div><dt>LibriSpeech utterances</dt><dd><CountUp value={2620} /></dd></div>
                  <div><dt>placement rules compared</dt><dd><CountUp value={5} /></dd></div>
                  <div><dt>target SNRs tested</dt><dd><CountUp value={6} /></dd></div>
                </dl>
              ) : null}
              {/* Plain-words summary for non-specialist readers; the full abstract follows. */}
              <p className="gl-rs__plain">At <b>five of six</b> watermark strengths, choosing placement by spectrum alone changed fewer Whisper tiny.en transcripts than combining spectral and HuBERT signals.</p>
              {isText(paper.abstract) ? <details className="paper-abstract"><summary>Full abstract</summary><p className="gl-rs__abstract">{paper.abstract}</p></details> : null}
              <ul className="gl-rs__tags">{(paper.tags ?? []).slice(0, 6).map((t) => <li key={t}>{t}</li>)}</ul>
              <div className="gl-rs__actions">
                {pdf ? (
                  <span className="gl-rs__read">
                    <button type="button" className="gl-btn gl-btn--solid" onClick={() => setReading(true)} aria-haspopup="dialog">Read the paper</button>
                    <span className="gl-rs__peek" aria-hidden="true">
                      <img src={publicUrl("/papers/SemBind-p1.jpg")} alt="" width={935} height={1210} loading="lazy" />
                      <em>Page 1 · click to read</em>
                    </span>
                  </span>
                ) : null}
                {pdf ? <a className="gl-btn" href={pdf} target="_blank" rel="noreferrer">PDF ↗</a> : null}
                {code ? <a className="gl-btn" href={code} target="_blank" rel="noreferrer">Code ↗</a> : null}
              </div>
            </article>
          ) : null}

          <article className="gl-rs__graph gl-pane fx-right">
            <p className="gl-rs__kicker"><span>Active research</span><span>2026</span></p>
            <h3>Causal-temporal audio knowledge graphs</h3>
            <p className="gl-rs__abstract">
              I am working on tracking sound-source observations across a recording and keeping the relationships between them over time.
              The main audio pipeline and the late-arrival timing tests are being evaluated separately for now.
            </p>
            <ol className="gl-rs__flow" ref={flow} data-in="false">
              {STAGES.map(([name, note], i) => (
                <li key={name} style={{ ["--i" as string]: i }}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <b>{name}</b>
                  <small>{note}</small>
                </li>
              ))}
            </ol>
            <p className="gl-rs__fine">Conceptual flow, not a claim of end-to-end validation.</p>
          </article>
        </div>
      </div>

      {reading && pdf ? (
        <div className="gl-reader" role="dialog" aria-modal="true" aria-label={paper?.title ?? "Paper"} onClick={() => setReading(false)}>
          <div className="gl-reader__sheet" onClick={(e) => e.stopPropagation()}>
            <div className="gl-reader__bar">
              <b>{paper?.title}</b>
              <a href={pdf} target="_blank" rel="noreferrer">Open in new tab ↗</a>
              <a href={pdf} download>Download</a>
              <button type="button" onClick={() => setReading(false)} aria-label="Close paper">Close ✕</button>
            </div>
            <iframe title={paper?.title ?? "Paper"} src={`${pdf}#view=FitH`} />
          </div>
        </div>
      ) : null}
    </section>
  )
}
