"use client"

import { useEffect, useId, useState } from "react"

const series = (length: number) => Array.from({ length }, (_, i) => i)
// Each layer is a single path so the drawing stays light even with hundreds of windows.
function blocks(count: number, depth: number) {
  const width = 1200 / count
  let outline = "",
    windows = ""
  for (const i of series(count)) {
    const x = Math.round(i * width)
    const w = Math.round(width) - 2
    const h = 22 + ((i * 79 + depth * 23) % 97) * depth
    const y = Math.round(292 - h)
    outline += "M" + x + " 292v-" + Math.round(h) + "h" + w + "V292Z"
    for (let v = y + 6; v < 286; v += 8) {
      for (let u = x + 4; u < x + w - 3; u += 6) {
        if ((u * 13 + v * 23 + i) % 17 < 6) windows += "M" + u + " " + v + "h2"
      }
    }
  }
  return { outline, windows }
}
const background = blocks(52, 1.35),
  waterfront = blocks(37, 0.56)

function Bridge() {
  return (
    <g className="ny-bridge" stroke="currentColor" fill="none">
      <path strokeWidth="3" d="M600 274Q787 218 1200 235M602 279Q787 223 1200 240" />
      <path strokeWidth="2" d="M596 275Q721 249 795 124Q916 294 1056 92Q1122 183 1220 203" />
      <path d="M608 274Q739 245 816 124Q943 289 1085 92Q1130 158 1200 184" />
      {series(27).map((i) => {
        const t = i / 26
        const x = 795 + 261 * t
        const y = 124 * (1 - t) ** 2 + 2 * 294 * t * (1 - t) + 92 * t * t
        return <path key={i} d={`M${x} ${y}V${236 - 4 * t}`} />
      })}
      {[795, 1056].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i ? 92 : 124}) scale(${i ? 1 : 0.83})`}>
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M-9 202L-6 19H-9V0H40V19H37L41 202H29V46Q29 37 22 32Q16 37 16 46V202H11V46Q11 37 5 32Q-1 37-1 46V202Z"
          />
          <path d="M-9 6H40 M-9 14H40" stroke="var(--sky)" strokeWidth="2" />
          <path d="M1 0V-18L18 -14L1 -10Z" fill="var(--sun)" />
        </g>
      ))}
    </g>
  )
}

export function Skyline({ opening = false }: { opening?: boolean }) {
  const uid = useId().replace(/:/g, "")
  const [hour, setHour] = useState(17)
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/New_York",
      hour: "2-digit",
      hourCycle: "h23",
    })
    const update = () => setHour(Number(clock.format(new Date())))
    update()
    const timer = setInterval(update, 60000)
    return () => clearInterval(timer)
  }, [])
  const night = hour < 6 || hour >= 20
  const phase = night ? "night" : hour < 9 || hour >= 17 ? "dusk" : "day"
  return (
    <div
      className={opening ? "ny-view ny-opening" : "ny-view"}
      data-light={phase}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1200 350" fill="none" focusable="false">
        <defs>
          <pattern id={uid + "glass"} width="6" height="9" patternUnits="userSpaceOnUse">
            <rect x="1" y="1" width="1.6" height="5" fill="var(--sky)" opacity=".53" />
          </pattern>
          <linearGradient id={uid + "river"} x2="0" y2="1">
            <stop stopColor="var(--water)" />
            <stop offset="1" stopColor="var(--sky)" />
          </linearGradient>
          <clipPath id={uid + "shore"}>
            <rect width="1200" height="292" />
          </clipPath>
        </defs>
        <circle cx="679" cy="105" r={night ? 36 : 57} fill="var(--sun)" />
        {night && (
          <>
            {series(55).map((i) => (
              <circle
                key={i}
                cx={(i * 151) % 1200}
                cy={14 + ((i * i) % 145)}
                r={i % 4 === 0 ? 1.5 : 0.8}
                fill="#fff"
              />
            ))}
            <circle cx="694" cy="94" r="32" fill="var(--sky)" />
          </>
        )}
        <g stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <path d="M80 97q6-2 10 4q2-6 10-7M109 80q7-1 10 4q3-6 11-6M601 60q7 0 10 4q3-6 10-7M637 79q5-2 9 2q2-6 9-7" />
        </g>
        <g clipPath={`url(#${uid}shore)`}>
          <path d={background.outline} fill="currentColor" opacity=".28" />
          <path d={background.windows} stroke="var(--lit)" strokeWidth="3" />
          <g fill="currentColor">
            <path d="M41 292V134H96V292M114 292V164H132V119H155V164H171V292M194 292L208 76H252L265 292M228 76V12H232V76M292 292V139H341V292M352 292V118H373V86H390V118H407V292M425 292V174H462V292M482 292V142H490V92H499V70H507V49H516V15H519V49H528V70H536V92H545V142H553V292M572 292V165H601V292M620 292V190H667V292M683 292V172H697V146L707 132L717 146V172H731V292" />
          </g>
          <path
            fill={`url(#${uid}glass)`}
            d="M45 144H92V274H45ZM199 275L211 83H249L261 275ZM297 146H337V284H297ZM357 124H403V271H357ZM487 269V151H496V99H539V151H548V269ZM624 196H664V284H624Z"
          />
          <path d="M208 76L249 285M252 76L210 285M517 58V265" stroke="var(--sky)" strokeWidth="2" />
          <path d={waterfront.outline} fill="var(--shore)" />
          <path d={waterfront.windows} stroke="var(--lit)" strokeWidth="3" />
          <Bridge />
        </g>
        <rect y="292" width="1200" height="58" fill={`url(#${uid}river)`} />
        <path
          d={series(144)
            .map((i) => `M${(i * 131) % 1200} ${294 + ((i * 23) % 53)}h${8 + (i % 36)}`)
            .join("")}
          stroke="currentColor"
          opacity=".32"
        />
        <g className="ny-ferry" fill="currentColor">
          <path d="M0 312H93L81 321H12ZM11 309V301H76V309ZM23 298V291H59V298ZM31 288V282H39V288Z" />
          <path
            d="M17 305H72M26 295H55"
            stroke="var(--lit)"
            strokeWidth="3"
            strokeDasharray="5 3"
          />
          <path d="M-30 324H99M-51 327H42" stroke="currentColor" opacity=".6" />
        </g>
      </svg>
    </div>
  )
}
