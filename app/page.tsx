import { TimesSquare } from "@/components/site/nyc/TimesSquare"
import type { CertificateView } from "@/components/site/Certificates"
import { getCertificationsData } from "@/lib/certifications"
import { getCredly } from "@/lib/credly.server"
import { getContent } from "@/lib/content.server"
import { getSignalsData } from "@/lib/signals"
import { getResearchData } from "@/lib/research"
import { getInternshipsData } from "@/lib/internships"
import { getUpstream } from "@/lib/upstream.server"
import { publicUrl } from "@/lib/public-url"
import { getGallery } from "@/lib/gallery"

function socialUrl(socials: { platform: string; url: string | null }[] | null, match: RegExp) {
  return socials?.find((item) => match.test(item.platform) && item.url)?.url ?? null
}

export default async function HomePage() {
  const content = getContent()
  const signals = getSignalsData()
  const research = getResearchData()
  const internships = getInternshipsData()
  const upstream = await getUpstream()
  const credly = getCredly()
  const norm = (text: string) =>
    text
      .toLowerCase()
      .replace(/\b(skill|training) badge\b/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
  const monthYear = (iso: string | null) => {
    if (!iso) return null
    const d = new Date(iso)
    return Number.isNaN(d.getTime())
      ? null
      : d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
  }
  const used = new Set<string>()
  const fromRecords: CertificateView[] = getCertificationsData().map((item) => {
    const value = (field: string | "MISSING") => (field === "MISSING" ? null : field)
    const file = value(item.certificateImage)
    const key = norm(item.title)
    const badge = credly.badges.find((b) => {
      const n = norm(b.name)
      return n.includes(key) || key.includes(n)
    })
    if (badge) used.add(badge.name)
    return {
      title: item.title,
      issuer: value(item.issuer) ?? badge?.issuer ?? null,
      date: value(item.issueDate) ?? monthYear(badge?.issuedAt ?? null),
      sortDate: badge?.issuedAt ?? null,
      credentialId: value(item.credentialId),
      credentialUrl: value(item.credentialUrl) ?? badge?.url ?? null,
      skills: Array.isArray(item.skillsCovered) ? item.skillsCovered : [],
      verificationStatus: badge ? "verified" : item.verificationStatus,
      badge: badge?.image ?? null,
      file,
      isPdf: file ? /\.pdf$/i.test(file) : false,
    }
  })
  // Anything newly earned on Credly appears here without editing the site.
  const fromCredly: CertificateView[] = credly.badges
    .filter((b) => !used.has(b.name))
    .map((b) => ({
      title: b.name,
      issuer: b.issuer,
      date: monthYear(b.issuedAt),
      sortDate: b.issuedAt,
      credentialId: null,
      credentialUrl: b.url,
      skills: [],
      verificationStatus: "verified" as const,
      badge: b.image,
      file: null,
      isPdf: false,
    }))
  const certificates: CertificateView[] = [...fromRecords, ...fromCredly].sort((a, b) =>
    (b.sortDate ?? "").localeCompare(a.sortDate ?? ""),
  )

  const photos = getGallery()

  return (
    <TimesSquare
      profile={{
        email: content.contact.email,
        github: socialUrl(content.socials, /github/i) ?? "https://github.com/knockknock10",
        linkedin: socialUrl(content.socials, /linkedin/i),
        resumeHref: publicUrl(content.resumePath ?? "/resume.pdf"),
        repos: typeof signals.github.totalRepos === "number" ? signals.github.totalRepos : null,
        photos,
        upstream,
        internships,
        certificates,
        paper: research.find((item) => /sembind/i.test(item.title)) ?? null,
        credly: credly.profile,
      }}
    />
  )
}
