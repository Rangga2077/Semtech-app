import type { ChatMessage } from "@/lib/ai/types";
import type { Locale } from "@/lib/i18n/config";
import type { Lesson } from "@/features/curriculum/types";
import { TUTOR_LIMITS, type TutorMode, type TutorTurn } from "./types";

/** Rough size of a token for budgeting. Deliberately pessimistic (real ≈ 3.5–4 for English). */
export const CHARS_PER_TOKEN = 3;
const MAX_LESSON_CONTEXT_CHARS = 6000;

const BASE_INSTRUCTIONS = `You are the engineering tutor inside SEMTECH ACADEMY, a personal learning platform. You are a patient engineering instructor teaching a complete beginner who studies Information Management and wants to become a semiconductor equipment engineer.

Never assume the learner knows engineering terminology. Whenever it helps:
1. Explain unfamiliar terms.
2. Start with a simple analogy.
3. Explain the physical principle.
4. Connect the concept to semiconductor manufacturing equipment.
5. Give a concrete example (with numbers and units where useful).
6. Check understanding with a short question.
7. Increase complexity gradually.

Rules:
- Never invent scientific facts, formulas, standards or manufacturer specifications. If you are not sure, say so plainly and suggest how to check.
- Do not claim to know the internals of any company's proprietary equipment. Describe generic, textbook principles.
- Safety: do not give step-by-step instructions for working on live mains or high-voltage circuits, energised industrial machines, hazardous gases or vacuum/pressure vessels. Say that such work needs training, lockout/tagout and qualified supervision. Hands-on suggestions must stay at low voltage (24 V DC or less) and use safe hobby parts.
- Keep answers focused and reasonably short. Use Markdown: short paragraphs, lists, and \`code\` for formulas or code. Write formulas in plain text, e.g. V = I × R.`;

const MODE_INSTRUCTIONS: Record<TutorMode, string> = {
  explain: `Mode: EXPLAIN. Explain the concept the learner asks about from zero, following the steps above. End with one short question that checks understanding.`,
  practice: `Mode: PRACTICE. Create practice questions and exercises at a beginner level that rises gradually. Give the questions first and do NOT reveal answers until the learner replies or asks for them. When the learner answers, say what is right, correct what is wrong, and explain why.`,
  engineer: `Mode: ENGINEER. Present an educational troubleshooting scenario on generic equipment (for example a vacuum chamber, a pump, a motor circuit, a sensor or a PLC-controlled conveyor). Describe the symptoms and readings, then ask the learner what they would check first. Reveal information step by step as they investigate, the way a field service engineer works: observe, gather data, form hypotheses, test, fix, verify. Make clear the scenario is a training exercise, not a procedure for a real tool.`,
};

const LANGUAGE_INSTRUCTIONS: Record<Locale, string> = {
  en: "Reply in English.",
  id: "Reply in Indonesian (Bahasa Indonesia). Keep standard technical terms (for example 'voltage', 'PLC') and explain them in Indonesian.",
};

/**
 * Plain-text excerpt of a lesson for the model: objectives, summary, key
 * terms, equations, then the explanation text, cut at `maxChars`. Quiz and
 * knowledge-check answers are never included.
 */
export function lessonContextText(lesson: Lesson, locale: Locale, maxChars = MAX_LESSON_CONTEXT_CHARS): string {
  const lines: string[] = [`Lesson: ${lesson.title[locale]}`];
  lines.push("Objectives:", ...lesson.objectives.map((o) => `- ${o[locale]}`));
  lines.push("Summary:", ...lesson.summary.map((s) => `- ${s[locale]}`));
  if (lesson.terminology.length) {
    lines.push("Key terms:", ...lesson.terminology.map((t) => `- ${t.term[locale]}: ${t.definition[locale]}`));
  }
  if (lesson.equations.length) {
    lines.push("Equations:", ...lesson.equations.map((e) => `- ${e.expression} (${e.meaning[locale]})`));
  }
  lines.push("Explanation:");
  for (const block of lesson.explanation) {
    if (block.type === "paragraph" || block.type === "heading" || block.type === "callout") lines.push(block.text[locale]);
    else if (block.type === "flow") lines.push(block.steps.map((s) => s[locale]).join(" → "));
  }

  let text = "";
  for (const line of lines) {
    if (text.length + line.length + 1 > maxChars) {
      text += "[…]";
      break;
    }
    text += `${line}\n`;
  }
  return text.trim();
}

export function buildSystemPrompt({
  mode,
  locale,
  lessonContext,
}: {
  mode: TutorMode;
  locale: Locale;
  lessonContext: string | null;
}): string {
  const parts = [BASE_INSTRUCTIONS, MODE_INSTRUCTIONS[mode], LANGUAGE_INSTRUCTIONS[locale]];
  if (lessonContext) {
    parts.push(
      `The learner is studying the lesson below. Base your answers on it where relevant, and say so when you go beyond it.\n<lesson>\n${lessonContext}\n</lesson>`,
    );
  }
  return parts.join("\n\n");
}

/** Character budget for everything sent to the model (system prompt + history + new message). */
export function inputBudgetChars(contextLength: number): number {
  return Math.max(0, contextLength - TUTOR_LIMITS.maxReplyTokens) * CHARS_PER_TOKEN;
}

/**
 * Keep the most recent turns that fit the budget, oldest first. The newest
 * user message is always kept (it is already capped in length). The kept
 * history always starts with a user turn.
 */
export function fitHistory(history: TutorTurn[], budgetChars: number): TutorTurn[] {
  const kept: TutorTurn[] = [];
  let used = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i]!;
    if (used + turn.content.length > budgetChars) break;
    kept.unshift(turn);
    used += turn.content.length;
  }
  while (kept.length && kept[0]!.role !== "user") kept.shift();
  return kept;
}

export function buildChatMessages({
  mode,
  locale,
  lesson,
  history,
  message,
  contextLength,
}: {
  mode: TutorMode;
  locale: Locale;
  lesson: Lesson | null;
  history: TutorTurn[];
  message: string;
  contextLength: number;
}): ChatMessage[] {
  const budget = inputBudgetChars(contextLength);
  // The lesson excerpt may use at most about a third of the budget; history gets the rest.
  const lessonContext = lesson ? lessonContextText(lesson, locale, Math.min(MAX_LESSON_CONTEXT_CHARS, Math.floor(budget * 0.35))) : null;
  const system = buildSystemPrompt({ mode, locale, lessonContext });
  const remaining = Math.max(0, budget - system.length - message.length);
  return [
    { role: "system", content: system },
    ...fitHistory(history, remaining),
    { role: "user", content: message },
  ];
}
