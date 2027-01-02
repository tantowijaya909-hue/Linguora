import type { Passage } from "./passages";

export function grade(passage: Passage, answers: number[]) {
  const results = passage.questions.map((question, i) => ({
    correct: answers[i] === question.answer,
    correctOption: question.options[question.answer],
    explanation: question.explanation,
  }));
  return { results, score: results.filter((r) => r.correct).length, total: results.length };
}
