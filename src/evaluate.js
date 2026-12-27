// Scores Funda on questions with known answers, including ones it should refuse.
export function evaluate(funda, questions, threshold) {
  const result = { right: 0, wrong: 0, missed: 0, refused: 0, invented: 0, mistakes: [] };
  for (const { question, note } of questions) {
    const answer = funda.ask(question, threshold);
    const got = answer.note?.id ?? null;
    let kind;
    if (note === null) kind = got === null ? 'refused' : 'invented';
    else if (got === null) kind = 'missed';
    else kind = got === note ? 'right' : 'wrong';
    result[kind] += 1;
    if (kind !== 'right' && kind !== 'refused') result.mistakes.push({ kind, question, expected: note, got });
  }
  return result;
}
