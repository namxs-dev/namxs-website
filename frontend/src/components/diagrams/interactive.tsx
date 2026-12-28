import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Arrow, Box, BOX_RX, Diagram, FRAME_RX } from './parts';
import {
  arrowTouches,
  keyTarget,
  stageAccessibleName,
  stageHeading,
  stageOrFirst,
  type Stage,
  type StageArrow,
} from './stages';

const LABEL = 'text-xs uppercase tracking-[0.12em]';
const RING = 5; // focus ring offset in viewBox units, clear of the 2px selected stroke

interface Props {
  w: number;
  h: number;
  /** Accessible name of the whole diagram. */
  label: string;
  stages: readonly Stage[];
  arrows: readonly StageArrow[];
  /** Stage selected before any interaction, so the detail panel is never empty. */
  initial: string;
  /** Static decorations (captions, legends), hidden from assistive tech. */
  children?: ReactNode;
}

/**
 * A diagram whose boxes form a single-select radio group: click/tap, or arrow keys / Home / End with
 * a roving tab stop, select a stage and the panel below describes it. One stage is always selected.
 */
export function ExplorableDiagram({ w, h, label, stages, arrows, initial, children }: Props) {
  const [selectedId, setSelectedId] = useState(initial);
  const selected = stageOrFirst(stages, selectedId);
  const refs = useRef<(SVGGElement | null)[]>([]);
  const uid = useId();
  const detailId = (id: string) => `${uid}-${id}`;

  const onKey = (index: number) => (e: KeyboardEvent) => {
    const next = e.key === ' ' || e.key === 'Enter' ? index : keyTarget(e.key, index, stages.length);
    if (next === null) return;
    e.preventDefault(); // arrows and Space would otherwise scroll the page
    setSelectedId(stages[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className="grid gap-3">
      <Diagram w={w} h={h} label={label} interactive>
        <g aria-hidden="true">
          {children}
          {arrows.map(a => (
            <Arrow key={a.stages.join('>')} from={a.from} to={a.to} dashed={a.dashed} strong={arrowTouches(a, selected.id)} />
          ))}
        </g>
        {stages.map((s, i) => {
          const on = s.id === selected.id;
          return (
            <g
              key={s.id}
              ref={el => { refs.current[i] = el; }}
              role="radio"
              aria-checked={on}
              aria-label={stageAccessibleName(s)}
              aria-describedby={detailId(s.id)}
              tabIndex={on ? 0 : -1}
              className="group cursor-pointer outline-none"
              onClick={() => setSelectedId(s.id)}
              onKeyDown={onKey(i)}
            >
              <Box x={s.x} y={s.y} w={s.w} h={s.h} text={s.text} dashed={s.dashed} frame={s.frame} selected={on} />
              <rect
                x={s.x - RING}
                y={s.y - RING}
                width={s.w + 2 * RING}
                height={s.h + 2 * RING}
                rx={(s.frame ? FRAME_RX : BOX_RX) + RING}
                strokeDasharray="2 3"
                className="pointer-events-none opacity-0 group-focus-visible:opacity-100"
              />
            </g>
          );
        })}
      </Diagram>
      <div className="grid gap-1 border-t border-[#1f3c5c]/15 pt-3 tabular-nums">
        <p className={`m-0 leading-5 text-[#4b5563] ${LABEL}`}>Select a stage</p>
        {/* Every detail shares one cell, so the panel is as tall as the longest at this width. */}
        <div className="grid">
          {stages.map(s => {
            const on = s.id === selected.id;
            return (
              <div key={s.id} className={`col-start-1 row-start-1 grid content-start gap-1 ${on ? '' : 'invisible'}`} aria-hidden={!on}>
                <p className={`m-0 leading-5 text-[#1f3c5c] ${LABEL}`}>{stageHeading(s)}</p>
                <p id={detailId(s.id)} className="m-0 text-[13px] leading-5 text-[#1f3c5c] sm:text-xs">
                  {s.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
