import { archetypeIds, scoringMatrix } from "@/data/scoring";
import type { ArchetypeId, ArchetypeResult, ArchetypeScores, SurveyAnswers } from "@/types/survey";

const archetypeOccurrenceCounts = archetypeIds.reduce((acc, id) => {
  acc[id] = 0;
  return acc;
}, {} as ArchetypeScores);

Object.values(scoringMatrix).forEach((questionScores) => {
  Object.values(questionScores).forEach((archetype) => {
    archetypeOccurrenceCounts[archetype] += 1;
  });
});

const averageOccurrenceCount =
  Object.values(archetypeOccurrenceCounts).reduce((sum, count) => sum + count, 0) /
  archetypeIds.length;

const archetypeWeights = archetypeIds.reduce((acc, id) => {
  acc[id] = archetypeOccurrenceCounts[id]
    ? averageOccurrenceCount / archetypeOccurrenceCounts[id]
    : 0;
  return acc;
}, {} as ArchetypeScores);

export function calculateArchetype(answers: SurveyAnswers): ArchetypeResult {
  const scores = archetypeIds.reduce((acc, id) => {
    acc[id] = 0;
    return acc;
  }, {} as ArchetypeScores);

  Object.entries(answers).forEach(([questionId, answerValue]) => {
    const archetype = scoringMatrix[questionId]?.[answerValue];
    if (archetype) {
      scores[archetype] += archetypeWeights[archetype];
    }
  });

  archetypeIds.forEach((id) => {
    scores[id] = Number(scores[id].toFixed(2));
  });

  const ranked = [...archetypeIds].sort((a, b) => {
    const scoreDiff = scores[b] - scores[a];
    return scoreDiff === 0 ? archetypeIds.indexOf(a) - archetypeIds.indexOf(b) : scoreDiff;
  });

  const primary = ranked[0] as ArchetypeId;
  const secondary = ranked[1] as ArchetypeId;
  const gap = scores[primary] - scores[secondary];
  const isHybrid = gap <= 1;

  return {
    scores,
    primary_archetype: primary,
    secondary_archetype: isHybrid ? secondary : null,
    is_hybrid: isHybrid,
    result_slug: primary
  };
}
