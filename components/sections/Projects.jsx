import { Reveal } from '@/components/site/Reveal';
import ProjectsShowcase from '@/components/site/ProjectsShowcase';

export default function Projects({ projects }) {
  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="eyebrow">Selected work</p>
            <h2 className="section-title mt-5">Systems that <span className="gradient-text">ship and scale.</span></h2>
          </div>
          <p className="max-w-sm text-muted">Click any project for the full case study — the challenge, the solution and the results.</p>
        </Reveal>
        <div className="mt-10"><ProjectsShowcase projects={projects} /></div>
      </div>
    </section>
  );
}
