// Makes fill-in-the-blank questions from the study notes.
const KEY_TERMS = `nucleus,cell wall,mitochondria,chlorophyll,carbon dioxide,oxygen,glucose,lactic acid,osmosis,diffusion,
mitosis,meiosis,gametes,thymine,uracil,alleles,atria,ventricles,haemoglobin,platelets,plasma,alveoli,diaphragm,nephron,urea,
villi,substrate,cerebrum,cerebellum,medulla oblongata,producers,decomposers,inertia,acceleration,newtons,kilograms,velocity,
current,voltage,ohms,frequency,wavelength,hertz,reflection,refraction,protons,neutrons,electrons,covalent,ionic,metallic,
neutralisation,catalyst,oxidation,reduction,anode,cathode`.split(/,\s*/);

const pattern = (term) => new RegExp(`\\b${term}\\b`, 'i');

export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Every blank that can be made. The answer appears once, so the sentence does not give it away. */
export function allBlanks(notes) {
  return notes.flatMap((note) => note.text.split(/(?<=\.)\s+(?=[A-Z])/).flatMap((sentence) => KEY_TERMS
    .filter((term) => sentence.split(pattern(term)).length === 2)
    .map((answer) => ({ note, answer, sentence, before: sentence.split(pattern(answer))[0], after: sentence.split(pattern(answer))[1] }))));
}

export function makeQuestion(notes, random = Math.random) {
  const blanks = allBlanks(notes);
  const blank = blanks[Math.floor(random() * blanks.length)];
  const subject = blanks.filter((b) => b.note.subject === blank.note.subject).map((b) => b.answer);
  // A wrong option already visible in the sentence would be too easy to rule out.
  const wrong = [...new Set(subject)].filter((t) => t !== blank.answer && !pattern(t).test(blank.sentence));
  return { ...blank, options: shuffle([blank.answer, ...shuffle(wrong, random).slice(0, 3)], random) };
}
