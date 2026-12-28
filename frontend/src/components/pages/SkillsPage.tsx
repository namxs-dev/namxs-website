import BentoCard from '../bento/BentoCard';
import { SKILLS } from '../../content/skills';

export default function SkillsPage() {
  return (
    <>
      {SKILLS.map((g, i) => (
        <BentoCard key={g.group} title={g.group} index={String(i + 1).padStart(2, '0')} span={i === SKILLS.length - 1 ? 'full' : 'half'}>
          {g.items.length > 0 && (
            <dl className="@container m-0">
              {g.items.map(s => (
                <div
                  key={s.name}
                  className="grid items-baseline gap-x-4 border-t border-[#1f3c5c]/15 py-1.5 first:border-t-0 @sm:grid-cols-[minmax(0,10rem)_1fr]"
                >
                  <dt className="text-[#1f3c5c]">{s.name}</dt>
                  <dd className="m-0 text-xs text-[#4b5563]">{s.use}</dd>
                </div>
              ))}
            </dl>
          )}
          {g.also && (
            <p className={`m-0 text-[#1f3c5c] ${g.items.length > 0 ? 'border-t border-[#1f3c5c]/15 pt-2' : ''}`}>
              {g.items.length > 0 && <span className="text-[#4b5563]">Also: </span>}
              {g.also.join(', ')}
            </p>
          )}
        </BentoCard>
      ))}
    </>
  );
}
