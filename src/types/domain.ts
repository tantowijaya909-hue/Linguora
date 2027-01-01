export type LanguageCode = "en" | "id";
export type Skill = "reading" | "listening" | "writing" | "speaking";
export type LinguisticDimension =
  | "lexical"
  | "morphological"
  | "syntactic"
  | "semantic"
  | "pragmatic"
  | "phonological"
  | "discourse";

export type AnalysisMethod = "rule-based" | "local-nlp" | "server-nlp";
export type SupportLevel = "full" | "partial" | "experimental" | "unavailable";

export interface LinguisticInput {
  text: string;
  language: LanguageCode;
  skillContext?: Skill;
  activityId?: string;
}

export interface LinguisticObservation {
  id: string;
  dimension: LinguisticDimension;
  label: string;
  explanation: string;
  method: AnalysisMethod;
  confidence: number;
  startOffset?: number;
  endOffset?: number;
}

export interface AnalysisResult {
  input: LinguisticInput;
  observations: LinguisticObservation[];
  limitations: string[];
  analyzedAt: string;
}

export interface CapabilityDescriptor {
  language: LanguageCode;
  dimension: LinguisticDimension;
  level: SupportLevel;
  methods: AnalysisMethod[];
  notes?: string;
}

export type SessionStatus =
  | "planned"
  | "active"
  | "paused"
  | "recovering"
  | "completed"
  | "abandoned";
