import { FaqSection } from '../components/sections/FaqSection';
import { HowItWorks } from '../components/sections/HowItWorks';
import { RoadmapPreview } from '../components/sections/RoadmapPreview';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function HowItWorksPage() {
  useDocumentTitle('How it works — Doba Music');
  return (
    <>
      <HowItWorks standalone />
      <RoadmapPreview />
      <FaqSection />
      <section className="mx-auto w-full max-w-5xl px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold">Ready to put your music in motion?</h2>
        <p className="muted mt-3">Create your artist space and manage your music submissions from DOBA Studio.</p>
        <a href="/studio" className="mt-6 inline-flex rounded-full border border-emerald-400/40 px-6 py-3 font-medium transition hover:border-emerald-300 hover:bg-emerald-400/10">Open Artist Studio</a>
      </section>
    </>
  );
}
