import { FeaturesSection } from "@/components/landing/FeaturesSection"
import { FinalCtaSection } from "@/components/landing/FinalCtaSection"
import { HeroSection } from "@/components/landing/HeroSection"
import { LandingFooter } from "@/components/landing/LandingFooter"
import { LandingHeader } from "@/components/landing/LandingHeader"
import { WorkflowSection } from "@/components/landing/WorkflowSection"

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:ring-2 focus:ring-ring"
      >
        Lewati ke konten utama
      </a>

      <LandingHeader />

      <main id="konten-utama">
        <HeroSection />
        <FeaturesSection />
        <WorkflowSection />
        <FinalCtaSection />
      </main>

      <LandingFooter />
    </div>
  )
}
