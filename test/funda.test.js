import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { evaluate } from '../src/evaluate.js';
import { Funda, THRESHOLD, stem } from '../src/funda.js';
import { allBlanks, makeQuestion } from '../src/quiz.js';

const read = (name) => JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const notes = read('notes');
const funda = new Funda(notes, read('isizulu'));
const { tune, test: testSet } = read('questions');

test('answers in English, isiZulu and a mix', () => {
  assert.equal(funda.ask('How do plants make food?').note.id, 'photosynthesis');
  assert.equal(funda.ask('Izitshalo zikwenza kanjani ukudla?').note.id, 'photosynthesis');
  assert.equal(funda.ask('chaza i-osmosis').note.id, 'osmosis');
});

test('understands isiZulu nouns with small words joined on', () => {
  assert.equal(funda.ask('umsebenzi wenhliziyo').note.id, 'heart'); // "work of the heart"
});

test('says it does not know, instead of guessing', () => {
  for (const question of ['who won the world cup', 'how do i bake bread', '', '???', 'the of and', '<script>']) {
    const answer = funda.ask(question);
    assert.equal(answer.known, false, question);
    assert.equal(answer.note, null, question);
  }
});

test('stemming joins word forms', () => {
  assert.equal(stem('plants'), stem('plant'));
  assert.equal(stem('absorbed'), stem('absorb'));
  assert.equal(stem('gas'), 'gas'.replace(/([^s])s$/, '$1'));
});

test('quality does not drop: at most 2 wrong or invented answers in the test set', () => {
  const { right, wrong, invented } = evaluate(funda, testSet, THRESHOLD);
  assert.ok(right >= 31, `only ${right} right`);
  assert.ok(wrong + invented <= 2, `${wrong} wrong, ${invented} invented`);
});

test('tune and test questions do not overlap', () => {
  const seen = new Set(tune.map((q) => q.question));
  assert.deepEqual(testSet.filter((q) => seen.has(q.question)), []);
});

test('quiz questions are fair', () => {
  assert.ok(allBlanks(notes).length >= 50);
  for (let i = 0; i < 300; i += 1) {
    const q = makeQuestion(notes, () => (i * 0.61803 + 0.137) % 1);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.answer));
    assert.ok(!`${q.before} ${q.after}`.toLowerCase().includes(` ${q.answer} `));
  }
});
