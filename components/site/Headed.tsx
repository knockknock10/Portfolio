import { Skyline } from "./Skyline"
import { LocalTime } from "./LocalTime"
import { Reveal } from "./Reveal"

export function Headed() {
  return (
    <section className="sk-section gl-headed" id="headed" aria-labelledby="headed-title">
      <div className="sk-wrap">
        <Reveal>
          <p className="sk-eyebrow">Where I&apos;m headed</p>
          <h2 className="sk-h2" id="headed-title">New York.</h2>
          <p className="gl-headed__text">
            I’m studying in Amaravati. I’d like to spend my next internship in New York, working on tools other engineers use every day.
          </p>
        </Reveal>
        <Reveal delay={0.05}>
          <Skyline />
          <div className="gl-headed__clocks">
            <LocalTime />
            <LocalTime zone="America/New_York" place="New York" label="ET" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
