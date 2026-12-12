"use client"

import { useState } from "react"
import { publicUrl } from "@/lib/public-url"
import { useLiveGithub } from "./useLiveGithub"
import type { Photo } from "@/lib/gallery"
import { PortraitBook } from "./PortraitBook"
import { ArrowRight, ArrowUpRight, Download, GitHub, LinkedIn, Code } from "./icons"

export type Fact = { value: string; label: string; live?: "merged" | "projects" }

type HeroProps = {
  photos: Photo[]
  email: string | null
  resumeHref: string
  github: string | null
  linkedin: string | null
  leetcode: string | null
  facts: Fact[]
}

const focusAreas = [
  {
    id: "systems",
    label: "Backend",
    title: "Aevor",
    note: "Turning a GitHub issue into a patch that someone can review before it ships.",
    href: "#work",
  },
  {
    id: "open-source",
    label: "Open source",
    title: "Apache Camel K",
    note: "Restoring Kubernetes resources after a deployment fails halfway through.",
    href: "#open-source",
  },
  {
    id: "research",
    label: "Research",
    title: "SemBind",
    note: "Finding places to hide a watermark where it barely changes a speech transcript.",
    href: "#research",
  },
]

export function Hero({
  photos,
  email,
  resumeHref,
  github,
  linkedin,
  leetcode,
  facts: builtFacts,
}: HeroProps) {
  const live = useLiveGithub()
  const facts = builtFacts.map((fact) =>
    live && fact.live === "merged"
      ? { ...fact, value: String(live.upstream.mergedCount) }
      : live && fact.live === "projects"
        ? { ...fact, value: String(live.upstream.projectCount) }
        : fact,
  )
  const [activeFocus, setActiveFocus] = useState("open-source")
  const selected = focusAreas.find((item) => item.id === activeFocus) ?? focusAreas[2]

  return (
    <section className="sk-hero" id="top" aria-labelledby="hero-title">
      <div className="sk-wrap">
        <div className="sk-hero__grid">
          <div>
            <p className="sk-hero__kicker">Software engineer &nbsp; / &nbsp; Amaravati, India</p>
            {/* Previous heading: <h1 id="hero-title"><span>Sanjeev</span><span>Kumar</span></h1>
                Letters now rise one after another; the label keeps it readable for screen readers. */}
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
            <p className="sk-hero__lede">
              I build backend systems and developer tools. Recently I added deployment rollback to{" "}
              <a href="https://github.com/apache/camel-k/pull/6997">Apache Camel K ↗</a>.
            </p>
            <p className="sk-hero__status">Open to software engineering internships.</p>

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

          <PortraitBook photos={photos} portrait={publicUrl("/images/sanjeev-portrait.webp")} />
        </div>
        <div className="sk-hero__explorer">
          <div className="sk-hero__explorer-head">
            <span>Explore my work</span>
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
            <strong>{selected.title}</strong>
            <p>{selected.note}</p>
            <a href={selected.href}>
              View work <ArrowRight />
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
