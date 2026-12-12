"use client"

import { useState, useRef } from "react"
import { publicUrl } from "@/lib/public-url"
import type { Photo } from "@/lib/gallery"
import { Tide } from "./LiquidField"
import { PortraitBook } from "./PortraitBook"
import { ArrowRight, GitHub, LinkedIn, Code } from "./icons"
import styles from "./Hero.module.css"

type HeroProps = {
  photos: Photo[]
  email: string | null
  github: string | null
  linkedin: string | null
  leetcode: string | null
}

export function Hero({ photos, email, github, linkedin, leetcode }: HeroProps) {
  const [album, setAlbum] = useState(false)
  const [paused, setPaused] = useState(false)
  const photoSwitch = useRef<HTMLButtonElement>(null)
  const portrait = publicUrl("/images/sanjeev-portrait.webp")
  return (
    <section
      className={`sk-hero ${styles.hero}`}
      id="top"
      aria-labelledby="hero-title"
      data-album={album}
    >
      <div
        className={styles.scene}
        onKeyDown={(event) => {
          if (album && event.key === "Escape") {
            setAlbum(false)
            photoSwitch.current?.focus({ preventScroll: true })
          }
        }}
      >
        <Tide paused={paused || album} />
        <div className={styles.controls}>
          <button
            type="button"
            ref={photoSwitch}
            aria-controls="photo-book"
            aria-expanded={album}
            onClick={() => setAlbum(!album)}
          >
            {album ? (
              <>
                <span aria-hidden="true">✕</span> Close photos
              </>
            ) : (
              <>
                <span className={styles.avatar}>
                  <img alt="" src={portrait} />
                </span>{" "}
                My photos
              </>
            )}
          </button>
          {!album && (
            <button
              className={styles.pause}
              type="button"
              aria-label={paused ? "Play water motion" : "Pause water motion"}
              onClick={() => setPaused(!paused)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d={paused ? "M5 3L17 10 5 17Z" : "M5 4H8V16H5ZM12 4H15V16H12Z"} />
              </svg>
            </button>
          )}
        </div>
        <div className={styles.book} id="photo-book" hidden={!album}>
          <PortraitBook photos={photos} portrait={portrait} />
        </div>
      </div>
      <div className={`sk-wrap ${styles.copy}`}>
        <p className={styles.kicker}>
          Software engineer <span /> Amaravati, India
        </p>
        <h1 id="hero-title">
          Sanjeev <em>Kumar</em>
        </h1>
        <p className={styles.intro}>
          I build backend systems and developer tools. I added deployment rollback to{" "}
          <a href="#open-source">Apache Camel K&nbsp;↘</a>
        </p>
        <p className={styles.availability}>Open to software engineering internships</p>
        <div className={styles.actions}>
          <a href="#work" data-magnetic>
            Explore work <ArrowRight />
          </a>
          {email && (
            <a href={`mailto:${email}`} data-magnetic>
              Email me <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        <div className={styles.socials}>
          {github && (
            <a href={github} target="_blank" rel="noreferrer">
              <GitHub />
              GitHub
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noreferrer">
              <LinkedIn />
              LinkedIn
            </a>
          )}
          {leetcode && (
            <a href={leetcode} target="_blank" rel="noreferrer">
              <Code />
              LeetCode
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
