"use client"

import { publicUrl } from "@/lib/public-url"

import type { Photo } from "@/lib/gallery"
import { PortraitBook } from "./PortraitBook"
import { ArrowRight, Download, GitHub, LinkedIn, Code } from "./icons"

type HeroProps = {
  photos: Photo[]
  email: string | null
  resumeHref: string
  github: string | null
  linkedin: string | null
  leetcode: string | null
}

export function Hero({ photos, email, resumeHref, github, linkedin, leetcode }: HeroProps) {
  return (
    <section className="sk-hero" id="top" aria-labelledby="hero-title">
      <svg
        className="itinerary"
        viewBox="0 0 1440 720"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-80 670C95 608 457 676 670 365S973 19 1027 109C1094 229 768 192 895 64C1032-71 1322 87 1511 413"
          strokeDasharray="4 9"
        />
        <path d="M656 372l38-26-9 44-11-15-18-3zM674 375l20-29" className="plane" />
      </svg>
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
              I build backend systems and developer tools. I added deployment rollback to{" "}
              <a href="https://github.com/apache/camel-k/pull/6997">Apache Camel K</a>.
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
      </div>
    </section>
  )
}
