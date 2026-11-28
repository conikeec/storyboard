// Read a storyboard and return its gaps as questions, plus the narratives it tells.
// The checker never answers for the designer. It asks.

export const GOALS = [
  ['win', 'Win', 'What they came to get done'],
  ['right', 'Get it right', 'What the work must stay true to'],
  ['interesting', 'Keep it interesting', 'Where they want possibilities to open'],
  ['account', 'Account for everything', 'What they need tied off and visible'],
];
export const SHOTS = {
  wide: 'Wide: the whole situation, everyone in it. The view a leader starts from.',
  close: 'Close: one person, one choice. The view an engineer acts from.',
  insert: 'Insert: one artifact fills the frame. The view an executive decides from.',
  over: 'Over the shoulder: a person watching the agent work. The wait.',
  two: 'Two shot: two characters and what passes between them.',
};

const list = (xs) => (xs || []).filter(Boolean);

export function index(spec) {
  const byId = (xs) => Object.fromEntries(list(xs).map((x) => [x.id, x]));
  return { prim: byId(spec.primitives), cast: byId(spec.characters), sit: byId(spec.situations), meet: byId(spec.schelling_points) };
}

export function check(spec) {
  const I = index(spec), beats = list(spec.beats), gaps = [];
  const ask = (where, q, why) => gaps.push({ where, question: q, why });
  if (!list(spec.primitives).length) ask('table', 'What can a person or an agent actually do with this product? Name the nouns, the moves, the signals and the gates.', 'The table is empty.');
  if (!list(spec.characters).length) ask('cast', 'Who opens this product, and what were they doing just before?', 'No characters yet.');
  for (const c of list(spec.characters)) {
    const inBeats = beats.filter((b) => list(b.characters).includes(c.id));
    if (!inBeats.length) ask('cast:' + c.id, 'We never see ' + c.name + ' on the board. When do they open the product, and what do they want at that moment?', 'A character with no beat has no experience to design.');
    for (const [k, label] of GOALS) {
      if (c.role === 'agent' && k === 'interesting') continue;
      if (!c.wants || !c.wants[k]) ask('cast:' + c.id, 'What does ' + c.name + ' want under "' + label + '"? If the answer is nothing, say why.', 'Agents chase one goal. People carry four.');
    }
    if (!c.stops_checking_when && c.role !== 'agent') ask('cast:' + c.id, 'What would let ' + c.name + ' stop checking?', 'If nothing does, they will babysit, and the product becomes a chore.');
    if (!c.fears && c.role !== 'agent') ask('cast:' + c.id, 'What is ' + c.name + ' afraid of finding out too late?', 'Fear tells you which beat must never be skipped.');
    const wantBeats = inBeats.filter((b) => b.wants && b.wants[c.id]);
    if (inBeats.length && !wantBeats.length) ask('cast:' + c.id, c.name + ' appears but never wants anything on screen. What are they after in Sc. ' + inBeats[0].scene + '?', 'A character without a want is set dressing.');
  }
  for (const p of list(spec.primitives)) {
    if (!beats.some((b) => list(b.primitives).includes(p.id))) ask('table:' + p.id, 'Nothing on the board uses "' + p.name + '". Who needs it, and in which situation? Or should it leave the table?', 'A primitive no character reaches for is a cost with no story.');
  }
  for (const m of list(spec.schelling_points)) {
    if (list(m.characters).length < 2) ask('meet:' + m.id, '"' + m.name + '" names fewer than two characters. Who else would look for the others there?', 'A meeting point needs at least two people who can\'t coordinate.');
    if (!beats.some((b) => b.meets_at === m.id)) ask('meet:' + m.id, 'Where on the board do ' + list(m.characters).map((id) => (I.cast[id] || {}).name || id).join(' and ') + ' actually meet at "' + m.name + '"?', 'A meeting point that never appears in a beat is a hope, not a design.');
    if (!list(m.must_show).length) ask('meet:' + m.id, 'What must be visible at "' + m.name + '" for each character to trust it without asking the others?', 'The meeting only works if everyone finds what they came for.');
  }
  const cast = list(spec.characters);
  for (let i = 0; i < cast.length; i++) for (let j = i + 1; j < cast.length; j++) {
    const a = cast[i], b = cast[j];
    if (a.role === 'agent' || b.role === 'agent') continue;
    const met = list(spec.schelling_points).some((m) => list(m.characters).includes(a.id) && list(m.characters).includes(b.id));
    if (!met) ask('meet', 'If ' + a.name + ' and ' + b.name + ' never talk, where would both look to learn how the work is going?', 'Two characters with no meeting point will meet in a status meeting instead.');
  }
  beats.forEach((b, i) => {
    const at = 'Sc. ' + (b.scene ?? i + 1);
    if (!list(b.characters).length) ask(at, 'Who is in frame in ' + at + '?', 'Every beat happens to someone.');
    if (!list(b.primitives).length) ask(at, 'Which primitive is in play in ' + at + '?', 'If no primitive moves, the beat is a cutaway.');
    if (!b.ask) ask(at, 'What question does ' + at + ' put to the design?', 'The board is for reasoning, not decoration.');
    if (!b.decision) ask(at, 'What did ' + at + ' decide about the product?', 'A beat that decides nothing can be cut.');
    if (b.shot && !SHOTS[b.shot]) ask(at, 'What kind of shot is "' + b.shot + '"? Use wide, close, insert, over or two.', 'Shot size sets the altitude of the view.');
    const isGate = list(b.primitives).some((p) => (I.prim[p] || {}).kind === 'gate');
    if (isGate) {
      const personSpeaks = b.line && list(b.characters).some((c) => (I.cast[c] || {}).role !== 'agent');
      const answered = personSpeaks || beats.slice(i + 1).some((n) => list(n.primitives).some((p) => (I.prim[p] || {}).kind === 'verb' || /answer|approve|decide|decision/i.test(p)));
      if (!answered) ask(at, 'Who answers the gate in ' + at + ', and where are they when it arrives?', 'A gate with no answer on the board is where real products stall.');
    }
    for (const c of list(b.characters)) {
      const ch = I.cast[c];
      if (ch && ch.role === 'executive' && b.shot === 'close') ask(at, 'Does ' + ch.name + ' need a close-up here, or one artifact they can act on?', 'Executives decide from inserts, not from close work.');
    }
  });
  return { gaps, stats: { primitives: list(spec.primitives).length, characters: cast.length, situations: list(spec.situations).length, schelling_points: list(spec.schelling_points).length, beats: beats.length, gaps: gaps.length } };
}

// Stitch beats into prose from each character's point of view, and from each situation's.
export function narratives(spec) {
  const I = index(spec), beats = list(spec.beats);
  const byCharacter = list(spec.characters).map((c) => {
    const mine = beats.filter((b) => list(b.characters).includes(c.id));
    const lines = mine.map((b) => {
      const want = b.wants && b.wants[c.id];
      const meet = b.meets_at && I.meet[b.meets_at] ? ' They meet the others at ' + I.meet[b.meets_at].name.replace(/^The /, 'the ') + '.' : '';
      return 'Sc. ' + b.scene + ' (' + ((I.sit[b.situation] || {}).name || b.situation || 'unplaced') + '). ' + (b.action || '') + (want ? ' ' + c.name + ' wants: ' + want.replace(/\.$/, '') + '.' : '') + meet;
    });
    return { id: c.id, name: c.name, role: c.role, lines };
  });
  const bySituation = list(spec.situations).map((s) => {
    const mine = beats.filter((b) => b.situation === s.id);
    return { id: s.id, name: s.name, when: s.when, choice: s.choice, on_the_table: s.on_the_table,
      lines: mine.map((b) => 'Sc. ' + b.scene + '. ' + list(b.characters).map((c) => (I.cast[c] || {}).name || c).join(', ') + ': ' + (b.action || '')) };
  });
  const decisions = beats.filter((b) => b.decision).map((b) => ({ scene: b.scene, decision: b.decision, risk: b.risk || '' }));
  return { byCharacter, bySituation, decisions };
}
