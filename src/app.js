import { Funda } from './funda.js';
import { makeQuestion } from './quiz.js';

const $ = (id) => document.getElementById(id);
const load = async (name) => {
  const response = await fetch(`data/${name}.json`);
  if (!response.ok) throw new Error(`Could not load ${name}`);
  return response.json();
};

// textContent only: a typed question can never run as code.
function make(tag, text, className = '') {
  return Object.assign(document.createElement(tag), { textContent: text, className });
}

function showAnswer(funda, question) {
  const { known, note, matched, related, confidence } = funda.ask(question);
  const box = $('answer');
  box.replaceChildren();
  if (known) {
    box.append(make('h2', note.topic), make('p', note.text, 'text'));
    box.append(make('p', `Source: ${note.subject} notes, "${note.topic}"`, 'source'));
  } else {
    box.append(make('h2', "I don't know that one"));
    box.append(make('p', 'My notes do not cover this well enough, so I would rather not guess. Ask your teacher or check your textbook.', 'text'));
  }
  const why = matched.map(({ word, english }) => (english ? `${word} (${english})` : word)).join(', ');
  box.append(make('p', `Words I recognised: ${why || 'none'}. Share of the question understood: ${Math.round(confidence * 100)}%.`, 'why'));
  if (related.length) {
    const list = make('p', known ? 'See also: ' : 'Topics I do have that may be close: ', 'related');
    related.forEach((r) => {
      const link = make('button', r.topic);
      link.addEventListener('click', () => ask(funda, r.topic));
      list.append(link);
    });
    box.append(list);
  }
}

function ask(funda, question) {
  if (!question.trim()) return;
  $('question').value = question;
  showAnswer(funda, question);
}

const score = { right: 0, total: 0 };
function showQuiz(notes) {
  const q = makeQuestion(notes);
  $('sentence').replaceChildren(q.before, make('span', '\u2003\u2003\u2003', 'blank'), q.after);
  $('result').textContent = '';
  $('options').replaceChildren(...q.options.map((option) => {
    const b = make('button', option);
    b.addEventListener('click', () => {
      const right = option === q.answer;
      score.right += right;
      score.total += 1;
      for (const each of $('options').children) {
        each.disabled = true;
        if (each.textContent === q.answer) each.className = 'right';
      }
      if (!right) b.className = 'wrong';
      $('sentence').querySelector('.blank').textContent = q.answer;
      $('result').textContent = `${right ? 'Correct.' : `Not quite. The answer is ${q.answer}.`} Score: ${score.right} of ${score.total}.`;
    });
    return b;
  }));
}

try {
  const [notes, isizulu] = await Promise.all([load('notes'), load('isizulu')]);
  const funda = new Funda(notes, isizulu);
  $('form').addEventListener('submit', (event) => { event.preventDefault(); ask(funda, $('question').value); });
  document.querySelectorAll('#examples button').forEach((b) => b.addEventListener('click', () => ask(funda, b.textContent)));
  $('another').addEventListener('click', () => showQuiz(notes));
  $('topics').append(...notes.map((n) => make('li', n.topic)));
  showQuiz(notes);
} catch (error) {
  $('answer').textContent = `Something went wrong: ${error.message}. Try reloading the page.`;
}
