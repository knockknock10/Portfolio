import { SmoothScrollProvider } from "@/components/SmoothScrollProvider"
import "../glass.css"
import "../portfolio-polish.css"
import "../portfolio-interactions.css"
import "../portfolio-experience.css"

export const metadata = { title: "Extended portfolio", robots: { index: false } }

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return <SmoothScrollProvider>{children}</SmoothScrollProvider>
}
