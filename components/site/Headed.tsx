import { LocalTime } from "./LocalTime"
import { Reveal } from "./Reveal"

/**
 * Where I'm headed. A short, personal moment before Contact: the city I want to build software in, drawn as a thin
 * line skyline (own drawing, two colours) with the current time in both places.
 */
export function Headed() {
  return (
    <section className="sk-section gl-headed" id="headed" aria-labelledby="headed-title">
      <div className="sk-wrap">
        <Reveal>
          <p className="sk-eyebrow">Where I&apos;m headed</p>
          <h2 className="sk-h2" id="headed-title">New York.</h2>
          <p className="gl-headed__text">
            It&apos;s the city I picture when I think about where I want my work to go. I want to build software there,
            and I&apos;m working toward it one merged pull request at a time.
          </p>
        </Reveal>
        <Reveal delay={0.05}>
      <svg className="gl-skyline" viewBox="0 0 1200 210" role="img" aria-label="A line drawing of a city skyline" preserveAspectRatio="xMidYMax meet">
        <path d="M20 200 V130 H80 V200 Z M90 200 V90 H140 V200 Z M150 200 V110 H220 V200 Z M230 200 V60 H275 V200 Z M252.5 60 V46 M285 200 V49 H293 V35 H337 V49 H345 V200 Z M355 200 V100 H405 V200 Z M415 200 V70 H485 V200 Z M450.0 70 V56 M495 200 V120 H555 V200 Z M565 200 V80 H579 V50 H651 V80 H665 V200 Z M597.0 50 V24 H633.0 V50 M607.0 24 V8 H623.0 V24 M615.0 8 V-4 M675 200 V80 H730 V200 Z M702.5 80 V66 M740 200 V105 H810 V200 Z M752 105 v-10 h14 v10 M759 95 v-8 M820 200 V64 H828 V50 H862 V64 H870 V200 Z M880 200 V95 H945 V200 Z M955 200 V75 H1035 V200 Z M995.0 75 V61 M1045 200 V115 H1095 V200 Z M1105 200 V90 H1175 V200 Z M100 108 H130 M100 126 H130 M100 144 H130 M425 88 H475 M425 106 H475 M425 124 H475 M830 68 H860 M830 86 H860 M830 104 H860 M965 93 H1025 M965 111 H1025 M965 129 H1025 M0 200 H1200" pathLength="1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d="M0 206 H1200" pathLength="1" fill="none" stroke="#4a86ff" strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="gl-skyline__water" />
      </svg>
          <div className="gl-headed__clocks">
            <LocalTime />
            <LocalTime zone="America/New_York" place="New York" label="ET" />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
