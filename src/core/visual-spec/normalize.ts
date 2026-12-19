import type { VisualSpec } from '@shared/types/visualSpec';

export function normalizeVisualSpec(spec: VisualSpec): VisualSpec {
  return {
    ...spec,
    palette: spec.palette.map(c => c.toUpperCase()),
    subjects: spec.subjects.map(s => ({ ...s, color: s.color.toUpperCase() })),
    constraints: spec.constraints ?? []
  };
}