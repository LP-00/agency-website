import { MotionDirector } from "@/components/MotionDirector";
import { AgencyProvider } from "@/components/AgencyProvider";
import { Hero } from "@/components/Hero";
import { SelectedWork } from "@/components/SelectedWork";
import { Guide } from "@/components/Pip";
import { Services } from "@/components/Services";
import { Process } from "@/components/Process";
import { Pricing } from "@/components/Pricing";
import { FAQ } from "@/components/FAQ";
import { FinalCTA } from "@/components/FinalCTA";
export default function Home() {
  return (
    <AgencyProvider>
      <main id="contenuto">
        <Hero />
        <SelectedWork />
        <Services />
        <Process />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <MotionDirector />
      <Guide />
    </AgencyProvider>
  );
}
