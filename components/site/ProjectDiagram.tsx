"use client"

import { useState } from "react"
import type { Project } from "./Work"

const diagrams: Record<string, { labels: string[]; points: number[][]; path: string }> = {
  Aevor: {
    labels: ["Issue", "Diff", "Checks", "Review"],
    points: [
      [36, 100],
      [127, 52],
      [223, 100],
      [314, 52],
    ],
    path: "M36 100C84 100 79 52 127 52S175 100 223 100S266 52 314 52",
  },
  CommitHub: {
    labels: ["Branch", "Access", "Updates"],
    points: [
      [50, 60],
      [174, 104],
      [300, 60],
    ],
    path: "M50 60H300M50 60C120 60 98 104 174 104S222 60 300 60",
  },
  ConvergenceGuard: {
    labels: ["Inventory", "Orders", "Payments"],
    points: [
      [55, 99],
      [175, 48],
      [295, 99],
    ],
    path: "M55 99L175 48L295 99",
  },
}
export function ProjectDiagram({ project }: { project: Project }) {
  const [selected, setSelected] = useState(0)
  const diagram = diagrams[project.title]
  if (!project.steps || !diagram) return null
  return (
    <div className="blueprint">
      <span>{project.steps.title}</span>
      <svg viewBox="0 0 350 162" aria-hidden="true">
        <path
          d={diagram.path}
          stroke="#e2b880"
          strokeWidth="2"
          strokeDasharray={project.title === "ConvergenceGuard" ? "5 5" : undefined}
          fill="none"
        />
        {diagram.points.map(([x, y], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle
              r={i === selected ? 22 : 14}
              fill={i === selected ? "#b57a36" : "#36312d"}
              stroke="#fed497"
            />
            <circle r="5" fill="white" />
            <text y="43" textAnchor="middle" fill="white" fontSize="15">
              {diagram.labels[i]}
            </text>
          </g>
        ))}
      </svg>
      <p aria-live="polite" key={selected}>
        {project.steps.items[selected]}
      </p>
      <div role="group" aria-label={project.steps.title}>
        {diagram.labels.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
          >
            0{i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
