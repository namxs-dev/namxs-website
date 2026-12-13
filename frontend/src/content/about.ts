import type { Metric } from '../components/bento/BentoCard';

const NB = '\u00a0'; // keeps number-unit pairs on one line

export const INTRO =
  'I am a computer science student. I build low-level systems from scratch to understand how they work.';

export interface Role {
  title: string;
  /** Sector; the employer is deliberately unnamed. */
  sector: string;
  dates: string;
  points: string[];
  metrics?: Metric[];
}

export const EXPERIENCE: Role[] = [
  {
    title: 'Embedded Software Engineering Intern',
    sector: 'Automotive',
    dates: 'Jul–Sep 2026',
    points: [
      `3 modular C++ components for a control subsystem's real-time diagnostics.`,
      `28 unit and integration tests.`,
      `12 defects resolved before system validation.`,
    ],
    metrics: [{ label: 'Diagnostic response latency', value: `55${NB}ms to 48${NB}ms`, note: 'Bench testing, 13% lower.' }],
  },
  {
    title: 'Systems Support Intern',
    sector: 'IT infrastructure',
    dates: 'Jun–Aug 2025',
    points: [
      `Maintained 6 physical servers and 8 virtualised instances on Linux and Windows, supporting 5 internal services.`,
      `Diagnosed 18 hardware incidents (RAM, disk, RAID, CPU, GPU).`,
      `Set up RAID-backed storage and VMs for 2 server deployments.`,
    ],
  },
];

export const EDUCATION = { school: 'UCL', course: 'MEng Computer Science', dates: '2024–2028' };

export const OUTSIDE_WORK = 'Speedcubing (3x3 best 11.7\u00a0s), chess, football, volleyball.';
