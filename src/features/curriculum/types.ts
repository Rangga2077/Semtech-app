import type { LocalizedText } from "@/types/content";

export type Difficulty = "beginner" | "intermediate" | "advanced";

/** Diagrams are React SVG components registered in components/learning/diagrams. */
export type DiagramId =
  | "si-prefix-scale"
  | "accuracy-precision"
  | "simple-circuit"
  | "meter-connections"
  | "ohms-law-graph"
  | "wire-resistance"
  | "torque-lever"
  | "gear-pair"
  | "pneumatic-cylinder"
  | "gas-density"
  | "vacuum-ranges"
  | "rotary-vane-pump"
  | "silicon-lattice"
  | "mosfet-cross-section"
  | "relay-schematic"
  | "analog-digital"
  | "bathtub-curve"
  | "fishbone"
  | "uptime-timeline"
  | "dataframe-grid"
  | "sql-join"
  | "vacuum-system-zh";

/** Traditional Chinese term with Pinyin and its meaning. */
export interface VocabularyEntry {
  hanzi: string;
  pinyin: string;
  meaning: LocalizedText;
}

export type ExplanationBlock =
  | { type: "paragraph"; text: LocalizedText }
  | { type: "heading"; text: LocalizedText }
  | { type: "callout"; tone: "analogy" | "note" | "safety"; text: LocalizedText }
  | { type: "diagram"; diagram: DiagramId; caption: LocalizedText }
  /** A step-by-step process diagram (rendered as connected boxes). */
  | { type: "flow"; steps: LocalizedText[]; caption: LocalizedText }
  /** Source code is language-neutral; only the caption is translated. */
  | { type: "code"; language: "python" | "sql" | "text"; code: string; caption: LocalizedText }
  | { type: "vocabulary"; entries: VocabularyEntry[] };

export interface Term {
  term: LocalizedText;
  definition: LocalizedText;
}

export interface EquationVariable {
  symbol: string;
  name: LocalizedText;
  unit: string;
}

export interface Equation {
  /** Plain-text form, e.g. "V = I × R". */
  expression: string;
  meaning: LocalizedText;
  variables: EquationVariable[];
}

export interface WorkedExample {
  title: LocalizedText;
  problem: LocalizedText;
  steps: LocalizedText[];
  answer: LocalizedText;
}

export interface CommonMistake {
  mistake: LocalizedText;
  correction: LocalizedText;
}

export interface Exercise {
  prompt: LocalizedText;
  hint?: LocalizedText;
  solution: LocalizedText;
}

export interface CheckQuestion {
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface Reference {
  title: string;
  publisher: string;
  url: string;
  /** Date the URL was last confirmed to load (YYYY-MM-DD). */
  verifiedOn: string;
}

/**
 * A complete lesson. Every field is required: no empty or placeholder lessons.
 * `equations` may be empty where none are relevant (e.g. career topics);
 * the viewer then omits that section.
 */
export interface Lesson {
  slug: string;
  title: LocalizedText;
  difficulty: Difficulty;
  estimatedMinutes: number;
  /** Syllabus topics (from the track outline, English form) this lesson covers. */
  topics: string[];
  introduction: LocalizedText[];
  objectives: LocalizedText[];
  explanation: ExplanationBlock[];
  terminology: Term[];
  equations: Equation[];
  workedExamples: WorkedExample[];
  applications: LocalizedText[];
  commonMistakes: CommonMistake[];
  exercises: Exercise[];
  knowledgeCheck: CheckQuestion[];
  summary: LocalizedText[];
  references: Reference[];
}

export interface ModuleDefinition {
  slug: string;
  title: LocalizedText;
  lessons: Lesson[];
}

/** Section ids, in reading order. Also used as anchors and as `last_position`. */
export const lessonSections = [
  "introduction",
  "objectives",
  "explanation",
  "terminology",
  "equations",
  "examples",
  "applications",
  "mistakes",
  "exercises",
  "check",
  "summary",
  "references",
] as const;
export type LessonSection = (typeof lessonSections)[number];

/** The sections a given lesson actually has, in reading order. */
export function sectionsOf(lesson: Pick<Lesson, "equations">): LessonSection[] {
  return lessonSections.filter((section) => section !== "equations" || lesson.equations.length > 0);
}

/** DOM id of a lesson section, used for anchors and the reading tracker. */
export function sectionAnchor(section: LessonSection): string {
  return `section-${section}`;
}
