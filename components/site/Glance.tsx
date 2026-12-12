"use client"

import { useLiveGithub } from "./useLiveGithub"

type Props = { merged: number | null; orgs: number | null; projectCount: number }

export function Glance({ merged: builtMerged, orgs: builtOrgs, projectCount }: Props) {
  const live = useLiveGithub()
  const merged = live ? live.upstream.mergedCount : builtMerged
  const orgs = live ? live.upstream.projectCount : builtOrgs
  const tiles = [
    { n: String(projectCount), label: "Projects", hint: "Source & demos", href: "#work" },
    { n: "1", label: "First-author paper", hint: "SemBind · submitted", href: "#research" },
    {
      n: merged === null ? "↗" : String(merged),
      label: "Merged PRs",
      hint: orgs === null ? "Open source" : `Across ${orgs} projects`,
      href: "#open-source",
    },
    { n: "3", label: "Coding profiles", hint: "Contests & ratings", href: "#profiles" },
  ]
  return (
    <nav className="highlights" aria-label="Portfolio highlights">
      {tiles.map((tile) => (
        <a key={tile.href} href={tile.href}>
          <strong>{tile.n}</strong>
          <span>
            {tile.label}
            <small>{tile.hint}</small>
          </span>
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
  )
}
