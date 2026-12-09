import { PageHeader } from "@/components/layout/page-header";
import { routeMetadata, routes } from "@/config/navigation";
import {
  CoreRuleSection,
  GlossarySection,
  LimitationsSection,
  MethodologyContents,
  MethodologySources,
  ReproducibleSection,
  TimingRulesSection,
} from "@/features/methodology/methodology-sections";

export const metadata = routeMetadata(routes.methodology);

/** The methodology page (S9.7): the timing rules, reproducibility, limits, and glossary. */
export default function MethodologyPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={routes.methodology.title} description={routes.methodology.description} />
      <MethodologyContents />
      <CoreRuleSection />
      <TimingRulesSection />
      <ReproducibleSection />
      <LimitationsSection />
      <GlossarySection />
      <MethodologySources />
    </div>
  );
}
