// Finds the study note that answers a question, or says it does not know.
// Classic BM25 search, small enough to read in one sitting. No model, no server.

const STOPWORDS = new Set(`a an and are as at be by can cant do does for from get give happen happens has have how i in is it
its me my not of on or our that the their them then these they this to us was we what whats when where which who why will with
you your take place each other tell explain state describe define called name mean between part people one
yini iyini ini kanjani kungani chaza ngicela usizo uma nge nga ne na ngo le lo la zenzani kwenzekani umsebenzi yenzani
ungichazele kwenza zikwenza`.split(/\s+/));

const K1 = 1.2;
const B = 0.6;
const TOPIC_WEIGHT = 2; // a word in the topic says more than the same word in the text

/** Below this share of the question understood, Funda says it does not know. See scripts/evaluate.js. */
export const THRESHOLD = 0.5;

/** Light stemming, so "plants" matches "plant" and "absorbed" matches "absorb". */
export function stem(word) {
  if (word.length <= 4) return word.replace(/([^s])s$/, '$1');
  return word
    .replace(/ies$/, 'y')
    .replace(/(ation|ing|ed|es|e|s)$/, '')
    .replace(/([^aeiouls])\1$/, '$1');
}

const words = (text) => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').match(/[a-z0-9]+(?:-[a-z]+)*/g) ?? [];

export class Funda {
  constructor(notes, isizulu) {
    this.notes = notes;
    this.isizulu = new Map(Object.entries(isizulu));
    this.documents = notes.map((note) => {
      const counts = new Map();
      const add = (text, weight) => words(text).filter((w) => !STOPWORDS.has(w))
        .forEach((w) => counts.set(stem(w), (counts.get(stem(w)) ?? 0) + weight));
      add(note.topic, TOPIC_WEIGHT);
      add(note.text, 1);
      return { note, counts, length: [...counts.values()].reduce((a, b) => a + b, 0) };
    });
    this.averageLength = this.documents.reduce((sum, d) => sum + d.length, 0) / this.documents.length;
  }

  /** The search terms in a question, with isiZulu science words turned into English. */
  terms(question) {
    const found = new Map();
    for (const word of words(question)) {
      const bare = word.replace(/^(i|ama|u|e|o)-/, ''); // "i-osmosis" -> "osmosis"
      const english = this.isizulu.get(word) ?? this.#insideWord(word);
      const term = english ?? bare;
      if (!english && (STOPWORDS.has(word) || STOPWORDS.has(bare))) continue;
      found.set(stem(term), { word, english: english ?? null });
    }
    return found;
  }

  // isiZulu joins small words onto nouns: "wenhliziyo" is "of the heart". Match on the noun's ending.
  #insideWord(word) {
    if (word.length < 6) return undefined;
    for (const [zulu, english] of this.isizulu) {
      const root = zulu.replace(/^[aiueo]/, '');
      if (root.length >= 5 && word.endsWith(root)) return english;
    }
    return undefined;
  }

  // Rare words matter more. A word in no note at all matters most: it is a sign the topic is not covered.
  #rarity(term) {
    const n = this.documents.filter((d) => d.counts.has(term)).length;
    return Math.log(1 + (this.documents.length - n + 0.5) / (n + 0.5));
  }

  search(question) {
    const terms = this.terms(question);
    const weights = new Map([...terms.keys()].map((t) => [t, this.#rarity(t)]));
    const total = [...weights.values()].reduce((a, b) => a + b, 0);
    return this.documents.map(({ note, counts, length }) => {
      let score = 0;
      let understood = 0;
      const matched = [];
      for (const [term, weight] of weights) {
        const count = counts.get(term);
        if (!count) continue;
        score += weight * (count * (K1 + 1)) / (count + K1 * (1 - B + B * length / this.averageLength));
        understood += weight;
        matched.push(terms.get(term));
      }
      return { note, score, confidence: total ? understood / total : 0, matched };
    }).sort((a, b) => b.score - a.score);
  }

  /** { known, note, confidence, matched, related }. `note` is null when Funda does not know. */
  ask(question, threshold = THRESHOLD) {
    const [best, ...rest] = this.search(question);
    const known = best.score > 0 && best.confidence >= threshold;
    return {
      known,
      note: known ? best.note : null,
      confidence: best.confidence,
      matched: best.matched,
      related: [best, ...rest].filter((r) => r.score > 0 && !(known && r === best)).slice(0, 3).map((r) => r.note),
    };
  }
}
