import type { ComponentType } from 'react';
import type { DiagramId } from '../../content/projects';
import DbDiagram from './DbDiagram';
import EngineDiagram from './EngineDiagram';
import HomelabDiagram from './HomelabDiagram';
import KvDiagram from './KvDiagram';

export const DIAGRAMS: Record<DiagramId, ComponentType> = {
  engine: EngineDiagram,
  kv: KvDiagram,
  db: DbDiagram,
  homelab: HomelabDiagram,
};
