// Each spot is a self-contained vector print. The same art works without WebGL.
const line = (text: string, x: number, y: number, size: number, width: number, weight = 800) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" textLength="${width}" lengthAdjust="spacingAndGlyphs">${text}</text>`

function repeat(n: number, render: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => render(i)).join("")
}

const arrow = (x: number, y: number, scale: number) =>
  `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 0h100v100H76V41L14 104 -3 87 59 24H0Z"/>`

const prints: Record<number, [number, number, string, string, string]> = {
  2: [
    1100,
    490,
    "#ffda09",
    "#121119",
    `
    ${line("SANJEEV", 36, 202, 223, 1006, 1000)}
    ${line("KUMAR", 35, 395, 226, 839, 1000)}${arrow(908, 249, 1.34)}
    ${line("SOFTWARE ENGINEER", 47, 461, 42, 491)}
    ${line("AMARAVATI, INDIA", 713, 457, 28, 320, 600)}`,
  ],
  3: [
    510,
    1020,
    "#142cff",
    "#f6ffff",
    `
    ${line("01    /    DEVELOPER TOOLS", 37, 60, 22, 345, 600)}${arrow(435, 33, 0.36)}
    ${repeat(12, (i) => `<path transform="translate(0 ${183 + i * 32})" d="M-20 166 255 0 530 166V187L255 21 -20 187Z" opacity="${1 - i * 0.072}"/>`)}
    ${line("Aevor", 21, 858, 173, 453)}
    ${line("From issue to", 34, 926, 43, 278, 500)}
    ${line("pull request.", 34, 973, 43, 265, 500)}`,
  ],
  4: [
    1280,
    500,
    "#ed1736",
    "#fff6e5",
    `
    <g transform="translate(55 74)" stroke="#fff6e5" stroke-width="36" fill="none">
      <path d="M54 66v220m0 0c0-130 180-62 180-202"/>
      <circle cy="45" cx="54" r="40" fill="#ed1736"/>
      <circle cy="45" cx="234" r="40" fill="#ed1736"/>
      <circle cy="292" cx="54" r="40" fill="#ed1736"/>
    </g>
    ${line("CommitHub", 394, 298, 158, 832)}
    ${line("VERSION CONTROL     /     LIVE DEMO", 408, 395, 33, 704, 600)}${arrow(1171, 349, 0.46)}`,
  ],
  5: [
    510,
    1020,
    "#29f4ee",
    "#051838",
    `
    ${line("SemBind", 21, 141, 120, 457)}
    ${line("Speech watermarking", 30, 196, 40, 362, 500)}
    ${repeat(76, (i) => {
      const a = Math.round(
        15 + 207 * Math.sin(0.069 * i) ** 2 * (0.35 + 0.65 * Math.cos(i * 0.41) ** 2),
      )
      return `<rect x="${255 - a}" y="${304 + i * 7}" width="${2 * a}" height="4"/>`
    })}
    ${line("2,620 utterances", 30, 917, 43, 347)}
    ${line("Read the paper", 30, 973, 38, 263, 500)}${arrow(423, 914, 0.56)}`,
  ],
  6: [
    510,
    1020,
    "#0d19bf",
    "#fff9de",
    `
    ${line("OPEN SOURCE", 33, 68, 37, 273)}${arrow(430, 31, 0.41)}
    ${line("Apache", 26, 228, 137, 450)}
    ${line("Camel K", 22, 352, 132, 455)}
    <g fill="#ffac27">${repeat(3, (i) => `<path transform="translate(${490 - i * 153} 452)" d="M0 0 -148 135 0 270V173L-40 135 0 97Z"/>`)}</g>
    ${line("Roll back a", 29, 851, 69, 358)}
    ${line("deployment.", 29, 922, 69, 416)}
    ${line("MERGED    /    #6997", 32, 988, 25, 234, 600)}`,
  ],
  7: [
    1280,
    500,
    "#ff3a31",
    "#180e1a",
    `
    ${line("Let's talk.", 36, 344, 256, 1015, 1000)}${arrow(1080, 100, 1.41)}
    ${line("SANJEEV KUMAR", 54, 453, 49, 407)}
    ${line("EMAIL    /    LINKEDIN    /    RÉSUMÉ", 660, 447, 29, 555, 600)}`,
  ],
}

// Second placements across the avenue emphasize the engineering detail.
const reverse: Record<number, string> = {
  2: line("BACKEND", 32, 217, 225, 1035, 1000) + line("ENGINEERING", 37, 417, 181, 1025, 1000),
  3:
    line("Issue", 30, 163, 139, 334) +
    line("Diff", 30, 361, 140, 236) +
    line("Checks", 30, 554, 137, 446) +
    line("Review", 30, 743, 141, 448) +
    line("Aevor", 30, 966, 90, 248) +
    arrow(383, 891, 0.75),
  4:
    line("Branch.", 40, 221, 229, 849) +
    line("Review. Merge.", 42, 436, 189, 1185) +
    arrow(1071, 59, 1.61),
  5:
    line("How does", 22, 156, 95, 468) +
    line("a machine", 22, 267, 99, 464) +
    line("hear?", 22, 387, 115, 303) +
    repeat(38, (i) => {
      const a = Math.round(34 + 117 * Math.sin(i * 0.27) ** 2)
      return `<rect x="${26 + 12 * i}" y="${664 - a}" height="${a * 2}" width="7"/>`
    }) +
    line("SemBind", 24, 963, 72, 307) +
    arrow(410, 896, 0.65),
  6:
    line("Undo", 25, 185, 174, 445) +
    line("the last", 25, 340, 138, 453) +
    line("write.", 26, 520, 161, 409) +
    line("Camel K", 27, 920, 107, 414) +
    line("KUBERNETES", 30, 983, 36, 243),
  7:
    line("Open to internships", 42, 285, 156, 1190) +
    line("SOFTWARE ENGINEERING", 48, 424, 59, 788) +
    arrow(1120, 326, 1),
}

export function artwork(stop: number, alternate = false) {
  const [w, h, bg, ink, art] = prints[stop]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <pattern id="led" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height=".65" opacity=".2"/></pattern>
      <linearGradient id="shine" x2=".2" y2="1"><stop stop-color="white" stop-opacity=".14"/><stop offset=".55" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="black" stop-opacity=".1"/></linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="${bg}"/>
    <g fill="${ink}" font-family="Arial, Helvetica, sans-serif" letter-spacing="-.046em">${alternate ? reverse[stop] : art}</g>
    <rect width="100%" height="100%" fill="url(#led)"/><rect width="100%" height="100%" fill="url(#shine)"/>
  </svg>`
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)
}
