"use client"

import { useState } from "react"
import styles from "./Rollback.module.css"

// A small illustrative trace of the failure-after-persistence case from
// apache/camel-k#6997. No cluster access or live deployment is involved.
const trace = [
  {
    title: "Before deployment",
    message:
      "The integration already has a Deployment. Camel K saves its current state before writing anything.",
    deployment: "Version 1",
    service: "Absent",
    next: "Apply changes",
  },
  {
    title: "Write saved, error returned",
    message:
      "The new Service exists even though the write reported an error. Stopping here would leave both changes in the cluster.",
    deployment: "Version 2",
    service: "Created",
    next: "Start rollback",
  },
  {
    title: "Undo the last write",
    message:
      "The Service had no previous version. Rollback removes it first, then works backwards to the Deployment.",
    deployment: "Version 2",
    service: "Removed",
    next: "Restore deployment",
  },
  {
    title: "Previous state restored",
    message:
      "The Deployment is back at version 1. The failed deploy stops later actions, including garbage collection.",
    deployment: "Version 1",
    service: "Absent",
    next: "Replay example",
  },
]

export function Rollback() {
  const [index, setIndex] = useState(0)
  const step = trace[index]
  return (
    <div className={styles.trace} role="group" aria-label="Interactive rollback example">
      <div className={styles.label}>
        <span>Failure simulation</span> <span>0{index + 1} / 04</span>
      </div>
      <div className={styles.track} aria-hidden="true">
        {trace.map((item, i) => (
          <span key={item.title} data-active={i <= index} />
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true" className={styles.content}>
        <strong>{step.title}</strong>
        <dl>
          <div>
            <dt>Deployment</dt>
            <dd>{step.deployment}</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>{step.service}</dd>
          </div>
        </dl>
        <div className={styles.message}>{step.message}</div>
      </div>
      <div className={styles.buttons}>
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          aria-label="Previous step"
        >
          ←
        </button>
        <button type="button" onClick={() => setIndex((index + 1) % trace.length)}>
          {step.next}
          <span aria-hidden="true">{index === 3 ? "↻" : "→"}</span>
        </button>
      </div>
    </div>
  )
}
