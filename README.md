# Funda

[![tests](https://github.com/smvisionworks/funda/actions/workflows/test.yml/badge.svg)](https://github.com/smvisionworks/funda/actions/workflows/test.yml)

A high school science study helper that takes questions in English, isiZulu or a mix of both. *Funda* means "learn"
or "read". It shows where each answer came from, and **says "I don't know" instead of making something up**.

**[Try the live demo](https://smvisionworks.github.io/funda/)**. Ask "izitshalo zikwenza kanjani ukudla", then ask
who won the world cup.

## Results

50 test questions, none of them used to choose settings:

| | Right | Wrong note | Said "I don't know" |
|---|---|---|---|
| English, covered by the notes (28) | 26 | 1 | 1 |
| isiZulu, covered (5) | 2 | 0 | 3 |
| Mixed, covered (3) | 3 | 0 | 0 |
| Not covered, should refuse (14) | 14 | 0 made up | |

Run `npm run eval` to repeat this and see every mistake.

**isiZulu is the weak spot.** It fails safely, by saying it does not know. Verbs change shape too much for a word
list: it knows *igazi* (blood) but not *lithwala* (it carries).

## How it works

1. Science words in isiZulu are turned into English. Joined words are handled too, so *wenhliziyo* ("of the heart")
   matches *inhliziyo* (heart).
2. BM25 search ranks 34 short notes. Rare words count for more.
3. Funda works out how much of the question it understood. Below 50%, it does not answer. That number came from a
   separate set of 24 questions: at 0% it wrongly answered 4 of the 8 questions it should refuse, and at 50% none.

There is no AI model and no server, so it is free to run and needs very little data. The quiz makes its blanks from
the same notes.

## Run it

You need Node 20 or later. There is nothing to install.

```
npm test
npm run eval
npx serve .
```

## Limits

- The notes and the questions came from the same source, so these scores are optimistic. Real learners will ask in
  ways the test set does not cover.
- My first isiZulu score was higher because words from the test questions had got into the ignore list. I removed
  them, and the score fell from 5 of 5 to 2 of 5.
- A fluent isiZulu speaker still needs to review the word list, and a teacher needs to review the notes.
- It finds the right note. It does not solve calculations.

Built by Siyabonga Mthethwa with Claude Code as a coding agent. MIT licence.
