import drillData from '../../seed/drills.json' with { type: 'json' };
import patternData from '../../seed/detector-patterns.json' with { type: 'json' };
import promptData from '../../seed/prompts.json' with { type: 'json' };

export const audioDrills = drillData.drills.filter(drill => drill.mode === 'audio');
export const GENERAL_ASSESSMENT_ID = 'general-assessment';
export type AudioDrill = (typeof audioDrills)[number];
export const promptCategories = promptData.categories;
export const detectorGroups = patternData.groups;

export function audioDrill(id: string): AudioDrill | undefined {
  return audioDrills.find(drill => drill.id === id);
}

export function relevantPatterns(drill: AudioDrill) {
  const ids = new Set(drill.tags);
  if (drill.id === 'first-three-words') ids.add('warm-up-reflex');
  if (drill.id === 'two-second-stop') ids.add('connective-run-ons');
  if (drill.id === 'silent-word-search') ids.add('audible-bridges');
  if (drill.id === 'qualifier-rewrite') ids.add('qualifiers');
  if (drill.id === 'land-the-plane') ids.add('validation-seeking-closers');
  return detectorGroups.filter(group => ids.has(group.id));
}
