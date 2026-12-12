import { publicUrl } from "@/lib/public-url"
import type { Photo } from "@/lib/gallery"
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
  return (
    <section className={`sk-hero ${styles.hero}`} id="top" aria-labelledby="hero-title">
      <div className={styles.identity}>
        <p className={styles.role}>Software engineer</p>
        <h1 id="hero-title">
          Sanjeev <em>Kumar</em>
        </h1>
      </div>
      <PortraitBook photos={photos} portrait={publicUrl("/images/sanjeev-portrait.webp")} />
      <div className={styles.copy}>
        <p className={styles.intro}>
          I build backend systems and developer tools. In <a href="#open-source">Apache Camel K</a>,
          I wrote the code that rolls back a failed Kubernetes deployment.
        </p>
        <p className={styles.status}>Open to software engineering internships</p>
        <div className={styles.actions}>
          <a href="#work" data-magnetic>
            Explore my work <ArrowRight />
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
              <GitHub /> GitHub
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noreferrer">
              <LinkedIn /> LinkedIn
            </a>
          )}
          {leetcode && (
            <a href={leetcode} target="_blank" rel="noreferrer">
              <Code /> LeetCode
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
