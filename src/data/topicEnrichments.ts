import { ENG_ENRICHMENTS } from './topicEnrichmentsEng.ts';
import { EXPANDED_ENRICHMENTS } from './topicEnrichmentsExpanded.ts';
import { EXPANDED2_ENRICHMENTS } from './topicEnrichmentsExpanded2.ts';
import { MATH_ENRICHMENTS, type TopicEnrichment, type TopicVariable } from './topicEnrichmentsMath.ts';
import { MATH_ADV_ENRICHMENTS } from './topicEnrichmentsMathAdv.ts';
import { MECH_DESIGN_ENRICHMENTS } from './topicEnrichmentsMechDesign.ts';
import { PHYSICS_CHEM_ENRICHMENTS } from './topicEnrichmentsPhysicsChem.ts';

export type { TopicEnrichment, TopicVariable };

export const TOPIC_ENRICHMENTS: Record<string, TopicEnrichment> = {
  ...MATH_ENRICHMENTS,
  ...MATH_ADV_ENRICHMENTS,
  ...PHYSICS_CHEM_ENRICHMENTS,
  ...ENG_ENRICHMENTS,
  ...EXPANDED_ENRICHMENTS,
  ...EXPANDED2_ENRICHMENTS,
  ...MECH_DESIGN_ENRICHMENTS,
};
