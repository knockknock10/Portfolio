"use client"
import { useState } from "react"

const stages = [
  [
    "Before deployment",
    "The deployment and service already exist. Save their state before applying changes.",
    "v1",
    "v1",
    "Absent",
  ],
  [
    "Apply changes",
    "Update the deployment and create a new config map. The service is still on its original version.",
    "v2",
    "v1",
    "Created",
  ],
  [
    "Apply fails",
    "The service write fails. Stopping here would leave the cluster with a mix of old and new resources.",
    "v2",
    "Failed",
    "Created",
  ],
  [
    "Roll back",
    "Undo writes in reverse order. Delete the new config map and restore the previous deployment.",
    "v1",
    "v1",
    "Removed",
  ],
]

export function Rollback() {
  const [step, setStep] = useState(2)
  const [title, body, ...values] = stages[step]
  return (
    <div className="simulation">
      <div className="legend">Camel K &nbsp; / &nbsp; Deployment example</div>
      <div className="resources">
        {["Deployment", "Service", "ConfigMap"].map((label, i) => (
          <div key={label}>
            <span>{label}</span>
            <strong data-failed={values[i] === "Failed"}>{values[i]}</strong>
          </div>
        ))}
      </div>
      <div aria-live="polite">
        <h4>{title}</h4>
        <p>{body}</p>
      </div>
      <div className="steps">
        {stages.map(([label], i) => (
          <button key={label} aria-pressed={i === step} onClick={() => setStep(i)}>
            0{i + 1} <span>{["Start", "Apply", "Fail", "Restore"][i]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
