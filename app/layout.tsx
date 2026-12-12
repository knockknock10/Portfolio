import type { Metadata } from "next"
import localFont from "next/font/local"
import { getContent } from "@/lib/content.server"
import { publicUrl } from "@/lib/public-url"
import "./site.css"

const interTight = localFont({
  src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
  variable: "--font-ui",
  display: "swap",
})

const content = getContent()
const brandName = content.identity.professionalName ?? content.identity.fullName ?? "Sanjeev Kumar"
const description =
  "Sanjeev Kumar is a computer science student who builds backend systems, contributes to open-source projects and researches speech watermarking."

export const metadata: Metadata = {
  metadataBase: new URL("https://knockknock10.github.io/Portfolio/"),
  title: {
    default: brandName + " | Software engineer",
    template: "%s | " + brandName,
  },
  description,
  applicationName: brandName,
  openGraph: {
    type: "website",
    title: brandName + " | Software engineer",
    description,
    images: [
      { url: "/images/og.png", width: 1200, height: 630, alt: brandName + ", software engineer" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: brandName + " | Software engineer",
    description,
    images: ["/images/og.png"],
  },
  icons: { icon: publicUrl("/favicon.svg") },
}

// Structured data so search engines and link previews know who this page is about.
const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sanjeev Kumar",
  jobTitle: "Software engineer (student)",
  affiliation: { "@type": "CollegeOrUniversity", name: "SRM University AP" },
  url: "https://knockknock10.github.io/Portfolio/",
  sameAs: [
    "https://github.com/knockknock10",
    "https://www.linkedin.com/in/sanjeev-kumar-ba567133a/",
  ],
  knowsAbout: ["Backend engineering", "Open source", "Speech watermarking", "Go", "Java", "Python"],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={interTight.variable} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <a className="sk-skip" href="#main-content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
