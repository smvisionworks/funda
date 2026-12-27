// Usage: npm run eval
// The threshold was picked on the "tune" questions. The "test" questions only measure it.
import { readFileSync } from 'node:fs';
import { evaluate } from '../src/evaluate.js';
import { Funda, THRESHOLD } from '../src/funda.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const funda = new Funda(read('notes'), read('isizulu'));
const { tune, test } = read('questions');

const table = (questions, thresholds) => console.table(Object.fromEntries(thresholds.map((t) => {
  const { mistakes, ...counts } = evaluate(funda, questions, t);
  return [t, counts];
})));

console.log(`Tune set (${tune.length} questions)`);
table(tune, [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]);
console.log(`Test set (${test.length} questions) at the chosen threshold`);
table(test, [THRESHOLD]);
for (const language of ['en', 'zu', 'mixed']) {
  const { right, wrong, missed, refused, invented } = evaluate(funda, test.filter((q) => q.language === language), THRESHOLD);
  console.log(`${language}: right ${right}, wrong ${wrong}, missed ${missed}, refused ${refused}, invented ${invented}`);
}
console.table(evaluate(funda, test, THRESHOLD).mistakes);
