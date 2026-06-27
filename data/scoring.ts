import type { ArchetypeId } from "@/types/survey";

export const archetypeIds: ArchetypeId[] = [
  "strategist",
  "navigator",
  "crisis_player",
  "human_system",
  "explorer"
];

export const scoringMatrix: Record<string, Record<string, ArchetypeId>> = {
  q4: {
    q4_a1: "navigator",
    q4_a2: "human_system",
    q4_a3: "crisis_player",
    q4_a4: "human_system"
  },
  q5: {
    q5_a1: "crisis_player",
    q5_a2: "strategist",
    q5_a3: "navigator",
    q5_a4: "explorer"
  },
  q6: {
    q6_a1: "strategist",
    q6_a2: "human_system",
    q6_a3: "navigator",
    q6_a4: "strategist"
  },
  q7: {
    q7_a1: "human_system",
    q7_a2: "explorer",
    q7_a3: "strategist",
    q7_a4: "strategist"
  },
  q8: {
    q8_a1: "strategist",
    q8_a2: "navigator",
    q8_a3: "crisis_player",
    q8_a4: "human_system"
  },
  q9: {
    q9_a1: "strategist",
    q9_a2: "navigator",
    q9_a3: "human_system",
    q9_a4: "navigator"
  },
  q10: {
    q10_a1: "strategist",
    q10_a2: "human_system",
    q10_a3: "human_system",
    q10_a4: "crisis_player"
  },
  q11: {
    q11_a1: "strategist",
    q11_a2: "human_system",
    q11_a3: "navigator",
    q11_a4: "human_system"
  },
  q12: {
    q12_a1: "navigator",
    q12_a2: "strategist",
    q12_a3: "strategist",
    q12_a4: "strategist"
  },
  q13: {
    q13_a1: "strategist",
    q13_a2: "human_system",
    q13_a3: "human_system",
    q13_a4: "human_system"
  },
  q14: {
    q14_a1: "strategist",
    q14_a2: "navigator",
    q14_a3: "crisis_player",
    q14_a4: "strategist"
  },
  q15: {
    q15_a1: "crisis_player",
    q15_a2: "strategist",
    q15_a3: "human_system",
    q15_a4: "navigator"
  },
  q16: {
    q16_a1: "explorer",
    q16_a2: "human_system",
    q16_a3: "crisis_player",
    q16_a4: "human_system"
  },
  q17: {
    q17_a1: "strategist",
    q17_a2: "explorer",
    q17_a3: "strategist",
    q17_a4: "navigator"
  },
  q18: {
    q18_a1: "crisis_player",
    q18_a2: "human_system",
    q18_a3: "human_system",
    q18_a4: "strategist"
  },
  q19: {
    q19_a1: "navigator",
    q19_a2: "human_system",
    q19_a3: "crisis_player",
    q19_a4: "human_system"
  },
  q20: {
    q20_a1: "strategist",
    q20_a2: "strategist",
    q20_a3: "navigator",
    q20_a4: "navigator"
  },
  q21: {
    q21_a1: "navigator",
    q21_a2: "human_system",
    q21_a3: "human_system",
    q21_a4: "explorer"
  },
  q22: {
    q22_a1: "strategist",
    q22_a2: "navigator",
    q22_a3: "explorer",
    q22_a4: "strategist"
  },
  q23: {
    q23_a1: "explorer",
    q23_a2: "explorer",
    q23_a3: "strategist",
    q23_a4: "strategist"
  },
  q24: {
    q24_a1: "human_system",
    q24_a2: "explorer",
    q24_a3: "explorer",
    q24_a4: "strategist"
  },
  q25: {
    q25_a1: "crisis_player",
    q25_a2: "strategist",
    q25_a3: "strategist",
    q25_a4: "explorer"
  },
  q26: {
    q26_a1: "navigator",
    q26_a2: "human_system",
    q26_a3: "explorer",
    q26_a4: "strategist"
  },
  q27: {
    q27_a1: "strategist",
    q27_a2: "human_system",
    q27_a3: "strategist",
    q27_a4: "human_system"
  }
};
