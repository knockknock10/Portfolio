"use client"

import { useState } from "react"
import { publicUrl } from "@/lib/public-url"
import { useLiveGithub } from "./useLiveGithub"
import { ArrowRight, ArrowUpRight, Download, GitHub, LinkedIn, Code } from "./icons"

export type Fact = { value: string; label: string; live?: "merged" | "projects" }

type HeroProps = {
  email: string | null
  resumeHref: string
  github: string | null
  linkedin: string | null
  leetcode: string | null
  facts: Fact[]
  moments: string[]
}

const focusAreas = [
  {
    id: "systems",
    label: "Backend & systems",
    title: "Designing the parts beneath the interface",
    note: "Service boundaries, APIs, databases and dependable backend workflows.",
    href: "#work",
  },
  {
    id: "open-source",
    label: "Open source",
    title: "Learning in codebases shared by everyone",
    note: "Issue investigation, focused fixes, tests and collaboration with maintainers.",
    href: "#open-source",
  },
  {
    id: "research",
    label: "Audio intelligence",
    title: "Teaching software to remember a sound scene",
    note: "Speech watermarking and temporal audio knowledge graphs.",
    href: "#research",
  },
]

export function Hero({
  email,
  resumeHref,
  github,
  linkedin,
  leetcode,
  facts: builtFacts,
  moments,
}: HeroProps) {
  const live = useLiveGithub()
  const facts = builtFacts.map((fact) =>
    live && fact.live === "merged"
      ? { ...fact, value: String(live.upstream.mergedCount) }
      : live && fact.live === "projects"
        ? { ...fact, value: String(live.upstream.projectCount) }
        : fact,
  )
  const [activeFocus, setActiveFocus] = useState("research")
  const selected = focusAreas.find((item) => item.id === activeFocus) ?? focusAreas[2]

  return (
    <section className="sk-hero" id="top" aria-labelledby="hero-title">
      <div className="sk-wrap">
        <div className="sk-hero__grid">
          <div className="sk-hero__intro">
            <p className="sk-hero__kicker">
              Computer science <span>·</span> Year 3 <span>·</span> SRM University AP
            </p>
            <h1 id="hero-title" aria-label="Sanjeev Kumar">
              {["Sanjeev", "Kumar"].map((word, line) => (
                <span key={word} aria-hidden="true" className="gl-letters">
                  {[...word].map((letter, index) => (
                    <i key={index} style={{ "--i": index + line * 7 } as React.CSSProperties}>
                      {letter}
                    </i>
                  ))}
                </span>
              ))}
            </h1>
          </div>
          <div className="sk-hero__bio">
            <p className="sk-hero__lede">
              I build backend systems, contribute fixes to open source and research how to protect
              speech with audio watermarks.
            </p>
            <p className="sk-hero__status">
              Seeking a software engineering internship, especially in New York.
            </p>

            <div className="sk-hero__actions">
              <a className="sk-btn sk-btn--solid" href="#work" data-magnetic>
                See my work <ArrowRight />
              </a>
              <a
                className="sk-btn"
                href={resumeHref}
                target="_blank"
                rel="noreferrer"
                data-magnetic
              >
                Résumé <Download />
              </a>
              {email ? (
                <a className="sk-btn" href={`mailto:${email}`} data-magnetic>
                  Email me
                </a>
              ) : null}
            </div>

            <div className="sk-hero__links">
              {github ? (
                <a href={github} target="_blank" rel="noreferrer">
                  <GitHub /> GitHub
                </a>
              ) : null}
              {linkedin ? (
                <a href={linkedin} target="_blank" rel="noreferrer">
                  <LinkedIn /> LinkedIn
                </a>
              ) : null}
              {leetcode ? (
                <a href={leetcode} target="_blank" rel="noreferrer">
                  <Code /> LeetCode
                </a>
              ) : null}
            </div>
          </div>

          <div className="sk-portrait">
            <div className="portrait-lens">
              <img
                className="lens-ring lens-ring--back"
                src={publicUrl("/images/orbit.webp")}
                alt=""
              />
              <div className="lens-photo">
                <img
                  src={publicUrl("/images/sanjeev-portrait.webp")}
                  width={960}
                  height={1280}
                  alt="Sanjeev Kumar on campus in a blue shirt"
                  fetchPriority="high"
                />
              </div>
              <img
                className="lens-ring lens-ring--front"
                src={publicUrl("/images/orbit.webp")}
                alt=""
              />
              <img className="lens-drop" src={publicUrl("/images/bead.webp")} alt="" />
              <img
                className="lens-drop lens-drop--near"
                src={publicUrl("/images/bead.webp")}
                alt=""
              />
            </div>
            {moments.length > 0 && (
              <a className="lens-moments" href="#gallery">
                <span aria-hidden="true">
                  {moments.map((src) => (
                    <img key={src} src={src} alt="" loading="lazy" width="32" height="32" />
                  ))}
                </span>
                Moments <ArrowUpRight />
              </a>
            )}
          </div>
        </div>

        <div className="sk-hero__explorer">
          <div className="sk-hero__explorer-head">
            <span>Explore my work</span>
            <span>01 — 03</span>
          </div>
          <nav className="sk-hero__focus" aria-label="Explore my focus areas">
            {focusAreas.map((item, index) => (
              <a
                className="sk-hero__focus-chip"
                key={item.id}
                href={item.href}
                data-active={activeFocus === item.id}
                onMouseEnter={() => setActiveFocus(item.id)}
                onFocus={() => setActiveFocus(item.id)}
                onClick={() => setActiveFocus(item.id)}
              >
                <span className="sk-hero__focus-index">{String(index + 1).padStart(2, "0")}</span>
                <span>{item.label}</span>
                <ArrowUpRight />
              </a>
            ))}
          </nav>
          <div className="sk-hero__focus-preview" aria-live="polite" key={selected.id}>
            <span className="sk-hero__focus-preview-label">{selected.label}</span>
            <strong>{selected.title}</strong>
            <p>{selected.note}</p>
            <a href={selected.href}>
              View {selected.label.toLowerCase()} <ArrowRight />
            </a>
          </div>
        </div>

        {facts.length ? (
          <dl className="sk-facts">
            {facts.map((fact) => (
              <div className="sk-fact" key={fact.label} data-tilt>
                <dt style={{ display: "none" }}>{fact.label}</dt>
                <dd>
                  <strong>{fact.value}</strong>
                  <span>{fact.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  )
}
