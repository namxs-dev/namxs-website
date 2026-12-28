import BentoCard from '../bento/BentoCard';
import { DIAGRAMS } from '../diagrams';
import type { Project } from '../../content/projects';

const LABEL = 'text-xs uppercase tracking-[0.12em] text-[#4b5563]';

export default function ProjectCard({ project: p, index }: { project: Project; index: string }) {
  const Diagram = DIAGRAMS[p.diagram];
  // Full-width cards put the diagram beside the specs from md up.
  const body = p.span === 'full' ? 'md:grid-cols-[13.25rem_minmax(0,1fr)] md:gap-8' : '';
  return (
    <BentoCard
      title={p.title}
      index={index}
      meta={p.tech}
      status={p.status}
      span={p.span}
      lead={p.purpose}
      metrics={p.metrics}
      footer={p.availability}
    >
      <div className={`grid gap-5 ${body}`}>
        {/* Facts first on phones, where the two stack */}
        <div className="order-last md:order-none">
          <Diagram />
        </div>
        <div className="grid content-start gap-5">
          <dl className="m-0 grid gap-4">
            {p.specs.map(s => (
              <div key={s.label} className="grid gap-1">
                <dt className={LABEL}>{s.label}</dt>
                <dd className="m-0 grid gap-1">
                  {(Array.isArray(s.value) ? s.value : [s.value]).map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          {p.note && <p className="m-0 border-l border-[#1f3c5c]/25 pl-3">{p.note}</p>}
        </div>
      </div>
    </BentoCard>
  );
}
