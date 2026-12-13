import BentoCard from '../bento/BentoCard';
import { EDUCATION, EXPERIENCE, INTRO, OUTSIDE_WORK } from '../../content/about';

const HEADING = 'col-span-full m-0 mt-4 text-xs font-normal uppercase tracking-[0.12em] text-[#4b5563]';

export default function AboutPage() {
  return (
    <>
      <p className="col-span-full m-0 max-w-[60ch] text-pretty text-lg leading-8 text-[#1f3c5c]">{INTRO}</p>
      <h3 className={HEADING}>Experience</h3>
      {EXPERIENCE.map(r => (
        <BentoCard key={r.title} headingLevel="h4" title={r.title} index={r.dates} meta={r.sector} metrics={r.metrics}>
          <ul className="m-0 grid list-disc gap-1 pl-4">
            {r.points.map(p => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </BentoCard>
      ))}
      <h3 className={HEADING}>Education and outside work</h3>
      <BentoCard title={EDUCATION.school} headingLevel="h4" index={EDUCATION.dates} lead={EDUCATION.course} span="half" />
      <BentoCard title="Outside work" headingLevel="h4" span="half">
        {OUTSIDE_WORK}
      </BentoCard>
    </>
  );
}
