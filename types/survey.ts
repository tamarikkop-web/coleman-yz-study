export type ArchetypeId =
  | "strategist"
  | "navigator"
  | "crisis_player"
  | "human_system"
  | "explorer";

export type SurveyAnswerValue =
  | "gen_y"
  | "gen_z"
  | "gen_other"
  | "junior"
  | "middle"
  | "senior"
  | "lead"
  | "office"
  | "hybrid"
  | "remote"
  | string;

export type QuestionOption = {
  id: string;
  label: string;
  value: SurveyAnswerValue;
  archetype?: ArchetypeId;
};

export type SurveyQuestion = {
  id: string;
  text: string;
  hint?: string;
  required: boolean;
  inputType?: "radio" | "textarea";
  options: QuestionOption[];
  analyticsField?: "generation" | "position_level" | "work_format";
};

export type SurveyBlock = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  questions: SurveyQuestion[];
};

export type SurveyAnswers = Record<string, string>;

export type Archetype = {
  id: ArchetypeId;
  slug: ArchetypeId;
  title: string;
  shortTitle: string;
  description: string;
  phrase: string;
  shareText: string;
  visualLabel: string;
};

export type ArchetypeScores = Record<ArchetypeId, number>;

export type ArchetypeResult = {
  scores: ArchetypeScores;
  primary_archetype: ArchetypeId;
  secondary_archetype: ArchetypeId | null;
  is_hybrid: boolean;
  result_slug: ArchetypeId;
};

export type SubmitResponse = {
  responseId: string;
  result: ArchetypeResult;
  preview?: boolean;
};

export type UTMParams = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
};
