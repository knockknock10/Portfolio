"use client"

import { useEffect, useRef, useState } from "react"
import type { Photo } from "@/lib/gallery"
import type { Internship } from "@/lib/internships"
import type { ResearchItem } from "@/lib/research"
import type { UpstreamSummary } from "@/lib/upstream-group"
import type { CertificateView } from "../Certificates"
import { projects } from "../Work"
import { groups } from "../SkillsGlass"
import { useLiveGithub } from "../useLiveGithub"
import { useLenis } from "@/components/SmoothScrollProvider"
import { publicUrl } from "@/lib/public-url"
import { Ask } from "../Ask"
import { Terminal } from "../Terminal"
import { ProjectDiagram } from "../ProjectDiagram"
import { ContributionGraph } from "../ContributionGraph"
import { Rollback } from "../Rollback"
import { ArrowUpRight } from "../icons"
import { locations, licenses, numberOf, Stop } from "./locations"
import styles from "./TimesSquare.module.css"

export type Profile = {
  photos: Photo[]
  email: string | null
  resumeHref: string
  github: string
  linkedin: string | null
  upstream: UpstreamSummary
  repos: number | null
  internships: Internship[]
  certificates: CertificateView[]
  credly: string
  paper: ResearchItem | null
}
export type Panel =
  Stop | "index" | "photos" | "certificates" | "tools" | "profiles" | "credits" | "ask"
const titles: Record<Panel, string> = {
  top: "Home",
  work: "Projects",
  "open-source": "Open source",
  research: "SemBind",
  experience: "Experience",
  skills: "Skills",
  about: "About me",
  contact: "Contact",
  index: "City index",
  photos: "Photo album",
  certificates: "Credentials",
  tools: "Terminal",
  profiles: "Coding profiles",
  credits: "Photography",
  ask: "Ask me anything",
}

function Job({ job }: { job: Internship }) {
  return (
    <article>
      <p className={styles.tag}>
        {[job.startDate, job.endDate, job.duration].filter((x) => x !== "MISSING").join(" · ")}
      </p>
      <h3>{job.role === "MISSING" ? job.company : job.role}</h3>
      <p>
        <strong>{job.company}</strong>
      </p>
      {job.summary !== "MISSING" && <p>{job.summary}</p>}
      {Array.isArray(job.responsibilities) &&
        job.responsibilities.map((entry) => <p key={entry}>{entry}</p>)}
      {Array.isArray(job.stack) && <small>{job.stack.join(" · ")}</small>}
    </article>
  )
}

function Contributions({ profile }: { profile: Profile }) {
  const upstream = useLiveGithub()?.upstream ?? profile.upstream
  return (
    <>
      <article>
        <p className={styles.tag}>Apache Camel K · Kubernetes</p>
        <h3>What if a failed write already went through?</h3>
        <p>
          I added a rollback path to restore existing resources and remove new ones in reverse
          order. My regression test checks that a failed deployment also stops garbage collection.
        </p>
        <a href="https://github.com/apache/camel-k/pull/6997" target="_blank" rel="noreferrer">
          Review the patch #6997 ↗
        </a>
        <Rollback />
      </article>
      <div className={styles.rows}>
        <a
          href="https://github.com/kestra-io/plugin-jdbc/pull/1147"
          target="_blank"
          rel="noreferrer"
        >
          Kestra · Progress OpenEdge support <span>#1147 ↗</span>
        </a>
        <a
          href="https://github.com/jenkinsci/coverage-plugin/pull/891"
          target="_blank"
          rel="noreferrer"
        >
          Jenkins · Quieter coverage reports <span>#891 ↗</span>
        </a>
        {upstream.available && (
          <>
            <p>
              {upstream.mergedCount} merged · {upstream.openCount} open across{" "}
              {upstream.projectCount} projects
            </p>
            {upstream.projects.map((p) => (
              <details key={p.owner}>
                <summary>
                  {p.name} · {p.mergedCount} merged
                </summary>
                {p.pullRequests.map((pr) => (
                  <a key={pr.id} href={pr.url} target="_blank" rel="noreferrer">
                    {pr.title}
                    <span>#{pr.number} ↗</span>
                  </a>
                ))}
              </details>
            ))}
          </>
        )}
        <a href={profile.github} target="_blank" rel="noreferrer">
          GitHub · knockknock10 <ArrowUpRight />
        </a>
      </div>
    </>
  )
}

function Credentials({ profile }: { profile: Profile }) {
  const [query, setQuery] = useState("")
  const results = profile.certificates.filter((c) =>
    [c.title, c.issuer, ...c.skills].join(" ").toLowerCase().includes(query.toLowerCase().trim()),
  )
  return (
    <>
      <input
        className={styles.filter}
        aria-label="Filter credentials"
        placeholder="Search by issuer, skill or title"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className={styles.rows}>
        {results.map((c, i) => {
          const href = c.file ? publicUrl(c.file) : c.credentialUrl || c.badge
          const info = (
            <span>
              {c.title}
              <small>{[c.issuer, c.date, c.credentialId].filter(Boolean).join(" · ")}</small>
            </span>
          )
          return href ? (
            <a key={i} href={href} rel="noreferrer" target="_blank">
              {info}
              <ArrowUpRight />
            </a>
          ) : (
            <p key={i}>{info}</p>
          )
        })}
        {results.length === 0 && <p>No matching credentials.</p>}
        <a href={profile.credly} target="_blank" rel="noreferrer">
          Credly profile <ArrowUpRight />
        </a>
      </div>
    </>
  )
}

function Album({ photos }: { photos: Photo[] }) {
  const [at, set] = useState(0)
  const start = useRef(0)
  if (!photos.length) return null
  const photo = photos[at]
  const move = (dir: number) => set((i) => (i + dir + photos.length) % photos.length)
  return (
    <div
      className={styles.album}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1)
        if (e.key === "ArrowRight") move(1)
      }}
    >
      <img
        key={photo.src}
        src={photo.src}
        alt={photo.caption || "Sanjeev’s photo " + (at + 1)}
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current
          if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1)
        }}
      />
      <p>{photo.caption}</p>
      <div>
        <button onClick={() => move(-1)} aria-label="Previous photo">
          ←
        </button>
        <span aria-live="polite">
          {at + 1} / {photos.length}
        </span>
        <button onClick={() => move(1)} aria-label="Next photo">
          →
        </button>
      </div>
    </div>
  )
}

export function Details({
  panel,
  profile,
  index,
  close,
  navigate,
  open,
}: {
  panel: Panel
  profile: Profile
  index: number
  close: () => void
  navigate: (id: string) => void
  open: (id: Panel) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(index)
  const lenis = useLenis()
  const project = projects[selected]
  const orderedJobs = [...profile.internships.slice(index), ...profile.internships.slice(0, index)]
  const { paper, upstream } = profile
  useEffect(() => {
    const dialog = ref.current!
    const prev = document.documentElement.style.overflow
    dialog.showModal()
    lenis?.stop()
    document.documentElement.style.overflow = "hidden"
    return () => {
      dialog.close()
      document.documentElement.style.overflow = prev
      lenis?.start()
    }
  }, [lenis])
  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      data-lenis-prevent
      aria-labelledby="city-panel-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <header>
          <h2 id="city-panel-title">{titles[panel]}</h2>
          <button aria-label="Close" onClick={close}>
            ×
          </button>
        </header>
        {panel === "index" && (
          <>
            <nav className={styles.rows} aria-label="Locations">
              {locations.map((l, i) => (
                <button key={l.id} onClick={() => navigate(l.id)}>
                  <i>{numberOf(i)}</i>
                  {l.label}
                  <small>{l.place}</small>
                </button>
              ))}
            </nav>
            <div className={styles.list}>
              {(["profiles", "certificates", "tools", "ask", "credits"] as Panel[]).map((id) => (
                <button key={id} onClick={() => open(id)}>
                  {titles[id]}
                </button>
              ))}
            </div>
          </>
        )}
        {panel === "work" && (
          <>
            <div className={styles.list}>
              {projects.map((p, i) => (
                <button key={p.title} onClick={() => setSelected(i)} aria-pressed={selected === i}>
                  {p.title}
                </button>
              ))}
            </div>
            <article key={project.title} aria-live="polite">
              <p className={styles.tag}>{project.status}</p>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <small>{project.tags.join(" · ")}</small>
              <div className={styles.list}>
                {project.links.map((l) => (
                  <a target="_blank" rel="noreferrer" key={l.href} href={l.href}>
                    {l.label} ↗
                  </a>
                ))}
              </div>
              {project.image && (
                <img
                  alt={project.image.alt}
                  src={publicUrl(project.image.src)}
                  width={project.image.width}
                  height={project.image.height}
                />
              )}
              <ProjectDiagram project={project} />
            </article>
          </>
        )}
        {panel === "experience" && (
          <>
            {orderedJobs.map((j) => (
              <Job key={j.company + j.role} job={j} />
            ))}
            <div className={styles.list}>
              <button onClick={() => open("certificates")}>Browse credentials</button>
            </div>
          </>
        )}
        {panel === "certificates" && <Credentials profile={profile} />}
        {panel === "open-source" && <Contributions profile={profile} />}
        {panel === "research" && (
          <>
            <article>
              <p className={styles.tag}>First author · Submitted manuscript</p>
              <h3>{paper?.title ?? "Speech watermarking"}</h3>
              <p>
                I compared five watermark placement rules on 2,620 LibriSpeech utterances. At five
                of six strengths, using the spectrum alone changed fewer Whisper tiny.en transcripts
                than combining the spectrum with HuBERT signals.
              </p>
              <a target="_blank" rel="noreferrer" href={publicUrl("/papers/SemBind.pdf")}>
                Read the manuscript ↗
              </a>
              {paper?.link && paper.link !== "MISSING" && (
                <a href={paper.link} target="_blank" rel="noreferrer">
                  Source code ↗
                </a>
              )}
              {paper?.abstract && paper.abstract !== "MISSING" && (
                <details>
                  <summary>Full abstract</summary>
                  <p>{paper.abstract}</p>
                </details>
              )}
            </article>
            <article>
              <p className={styles.tag}>In progress</p>
              <h3>Audio knowledge graphs</h3>
              <p>
                When a sound arrives late, how can a system distinguish what it knows now from what
                it knew at the time?
              </p>
            </article>
          </>
        )}
        {panel === "skills" && (
          <>
            <div className={styles.rows}>
              {groups.map((g) => (
                <details key={g.id} open={g.id === "languages"}>
                  <summary>{g.label}</summary>
                  <p>
                    {g.items.join(" · ")} {g.learning && " · Learning " + g.learning.join(", ")}
                  </p>
                </details>
              ))}
            </div>
            <div className={styles.list}>
              <button onClick={() => open("profiles")}>Coding profiles</button>
              <button onClick={() => open("tools")}>Terminal</button>
            </div>
          </>
        )}
        {panel === "profiles" && (
          <div className={styles.rows}>
            <div className={styles.graph}>
              <ContributionGraph profileUrl={profile.github} />
            </div>
            <article>
              <h3>LeetCode Knight</h3>
              <p>1,997 contest rating · 434 problems solved</p>
              <small>134 easy · 224 medium · 76 hard</small>
              <p>Codeforces · 950 contest rating</p>
              <small>Profile figures recorded 12 November 2026</small>
            </article>
            {[
              ["GitHub", profile.github],
              ["LeetCode", "https://leetcode.com/u/knockknock10/"],
              ["Codeforces", "https://codeforces.com/profile/knockknock10"],
              ["HackerRank", "https://www.hackerrank.com/profile/knockknock10"],
            ].map(([label, url]) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {label} <span>knockknock10 ↗</span>
              </a>
            ))}
          </div>
        )}
        {panel === "ask" && <Ask navigate={navigate} />}
        {panel === "tools" && (
          <Terminal
            navigate={navigate}
            email={profile.email}
            github={profile.github}
            resumeHref={profile.resumeHref}
            snapshot={
              upstream.available
                ? {
                    merged: upstream.mergedCount,
                    open: upstream.openCount,
                    orgs: upstream.projectCount,
                    repos: profile.repos,
                  }
                : null
            }
          />
        )}
        {panel === "about" && (
          <>
            <article>
              <h3>Amaravati, India</h3>
              <p>
                I’m in my third year of computer science at SRM University AP. I started CommitHub
                because I wanted to know what happens when two people review the same branch at
                once.
              </p>
              <p>
                These days I’m interested in the awkward moments when systems disagree. A Kubernetes
                write can succeed even when the client sees an error. That became my rollback patch
                for Apache Camel K.
              </p>
              <small>B.Tech · Class of 2028 · CGPA 8.61 / 10</small>
            </article>
            <div className={styles.list}>
              {profile.photos.length > 0 && (
                <button onClick={() => open("photos")}>Open my album</button>
              )}
              <button onClick={() => open("ask")}>Ask me anything</button>
            </div>
          </>
        )}
        {panel === "photos" && <Album photos={profile.photos} />}
        {panel === "credits" && (
          <>
            <p>
              These New York views are stops in a portfolio. I live and study in Amaravati.
              Photographs are framed for the viewport, with camera movement, shading and project
              artwork added. The photos retain the licenses shown below.
            </p>
            {locations.map((l) => (
              <article key={l.id}>
                <strong>{l.place}</strong>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.author} · Wikimedia Commons ↗
                </a>
                {licenses[l.license] ? (
                  <a href={licenses[l.license]} target="_blank" rel="noreferrer">
                    {l.license} ↗
                  </a>
                ) : (
                  l.license
                )}
              </article>
            ))}
            <p>The offline street illustration is generated.</p>
          </>
        )}
      </div>
    </dialog>
  )
}
