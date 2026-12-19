import { validateVisualSpec } from '@core/visual-spec/validator';
import type { VisualSpec } from '@shared/types/visualSpec';

export function parseVisualSpec(raw: string): VisualSpec {
  // Strip markdown code blocks if the AI included them
  let clean = raw.trim();
  if (clean.startsWith('\`\`\`json')) clean = clean.slice(7);
  else if (clean.startsWith('\`\`\`')) clean = clean.slice(3);
  if (clean.endsWith('\`\`\`')) clean = clean.slice(0, -3);
  clean = clean.trim();

  let parsed;
  try {
    parsed = JSON.parse(clean);
  } catch (e: any) {
    throw new Error(`Failed to parse AI JSON: ${e.message}`);
  }

  const validation = validateVisualSpec(parsed);
  if (!validation.valid) {
    const errorList = validation.issues.map(i => `${i.path}: ${i.message}`).join('\n');
    throw new Error(`AI returned an invalid Visual Spec:\n${errorList}`);
  }

  return validation.spec as VisualSpec;
}