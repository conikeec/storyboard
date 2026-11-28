// The storyboard method, its questions, and the essays it comes from.
// One source for the skill, the MCP server and the CLI.

export const SITE = 'https://chetanconikee.com';

export const MOVEMENTS = [
  { id: 'table', n: 1, name: 'Scatter the primitives', aim: 'Put every primitive on the table before any screen exists: the things, the moves, the signals the system gives about itself, and the gates where a person decides.', done: 'Each primitive has a name, a kind (noun, verb, signal or gate) and one sentence of what it does.' },
  { id: 'cast', n: 2, name: 'Cast the characters', aim: 'Name the people who touch the product, and the agent. Ask each what they want under four goals: win, get it right, keep it interesting, account for everything. The agent wants one thing and has a stopping rule.', done: 'Each person has four wants, a fear, and the signal that lets them stop checking.' },
  { id: 'situations', n: 3, name: 'Set the situations', aim: 'Find the moments that hold a choice. Give each a time, what is on the table, and the choice.', done: 'Each situation names a real choice, not a toll someone pays every time.' },
  { id: 'schelling', n: 4, name: 'Find where they meet', aim: 'For each pair of characters who never talk, find the place both would look to learn how the work is going. That is their meeting point. Design what must be visible there.', done: 'Every pair of people shares a meeting point, and each point lists what it must show.' },
  { id: 'beats', n: 5, name: 'Board the beats', aim: 'Draw the work as scenes. Each beat has a shot, the characters in frame, the primitive in play, what each wants right now, a line, and what it asks of the design.', done: 'Every character appears, every primitive is used, every meeting point is reached, and every beat decides something.' },
  { id: 'read', n: 6, name: 'Read it back', aim: 'Read the board as each character and as each situation. Where a story stalls, the design does too. Turn the stalls into questions and go back.', done: 'The checker finds no gaps, and each character\'s story has a beginning, a turn and an end.' },
];

export const SHOT_GRAMMAR = [
  ['wide', 'The whole situation, everyone in it. A leader\'s view: where is everything, who is stuck.'],
  ['close', 'One person, one choice. An engineer\'s view: this diff, this question, this answer.'],
  ['insert', 'One artifact fills the frame. An executive\'s view: the card, the number, the decision.'],
  ['over', 'Over the shoulder of someone watching the agent work. The wait.'],
  ['two', 'Two characters and what passes between them. A handoff.'],
];

export const RULES = [
  'Ask one question at a time. End the message with the question and wait. No hints after it.',
  'Never answer for the designer. When an answer is vague, ask a narrower question: which person, at what hour, doing what just before.',
  'Voice every character. Ask the designer to answer in the first person: "As the executive, finish this: I stop checking when..."',
  'A want counts only when it is observable: who wants it, when, and what they would do next.',
  'When an answer comes too easily, push back once: "Would they really? What if the deadline moved?"',
  'Do not flatter. "Which engineer, though?" beats "Great answer."',
  'Treat the agent as a character with one goal and a stopping rule. It never wants anything else.',
  'Name primitives, characters and meeting points in the user\'s words. Do not import jargon.',
  'After each movement, show the board map, then propose the next movement. Let the user overrule.',
  'Prefer meeting points that already exist (the pull request, the standup board, the weekly note) before inventing new ones.',
  'Ground claims about design in the lenses: call the lens for the movement you are in and quote it when it helps.',
];

export const QUESTIONS = {
  table: [
    'What can a person do with this product that they could not do without the agent?',
    'What does the agent say about itself without being asked? Those are your signals.',
    'Where must a person decide? Of those gates, which would they approve every time without reading?',
    'What does the work leave behind when it is done?',
    'Which primitive exists only because the builders needed it? Who else will ever touch it?',
    'If you removed this primitive, which character would notice first?',
  ],
  cast: [
    'Who opens this product first, and what were they doing a minute before?',
    'Answer as them: "I opened this because..."',
    'What do they want to get done? What must the work stay true to? Where do they want room to explore? What do they need tied off?',
    'What are they afraid of finding out too late?',
    'What would let them stop checking?',
    'What does the agent want, and what makes it stop?',
  ],
  situations: [
    'When does this happen: what hour, where, and what else is going on?',
    'What is on the table at that moment?',
    'What choice does someone face here? Would they make the same choice every time? If so, it is a toll, not a choice.',
    'Which rules are active right now, and which live only in the docs?',
    'What does the person believe the agent will do here? Is it true?',
  ],
  schelling: [
    'If these two never talk, where would both look to learn how the work is going?',
    'Why there? What makes that place obvious to both of them?',
    'What must be visible there for each to trust it without asking the other?',
    'Does a meeting point already exist that you could use: the pull request, the standup board, the weekly note?',
    'What changes hands at the meeting? Who leaves with what?',
  ],
  beats: [
    'What is the first frame, and who is in it?',
    'What shot is it: wide, close, insert, over the shoulder, or two? Why that view for this character?',
    'Which primitive moves in this beat?',
    'What does each character in frame want right now?',
    'What is said or shown? Write the line.',
    'What does this beat ask of the design, what could go wrong, and what did it decide?',
    'If you cut this beat, who would miss it? If no one, cut it.',
  ],
  read: [
    'Read the engineer\'s story alone. Does it have a start, a block, and an end they can walk away from?',
    'Read the leader\'s story. Do they learn about trouble before someone tells them?',
    'Read the executive\'s story. Is there one decision, and does it arrive in time?',
    'Which situation has no choice in it?',
    'Which decision does no beat support?',
    'What habit would this product train into each person after a hundred runs?',
  ],
};

export const AUDIENCE = {
  engineer: [
    'Which decision would you never hand to the agent?',
    'When the agent says done, what do you check first?',
    'What would you need on your phone to answer a question without opening your laptop?',
    'What did the agent skip, and how would you know?',
  ],
  leader: [
    'Where do you need to know someone, or some agent, is stuck?',
    'What surprise would cost you the most this quarter?',
    'What would you stop asking in standup if the board answered it?',
    'Which call is yours, and which belongs to the engineer?',
  ],
  executive: [
    'Which decision is yours alone?',
    'How long will you read before you act? A minute? Less?',
    'What number do you trust, and who do you trust to compute it?',
    'What would you rather hear late than not at all?',
  ],
  agent: [
    'What is its goal, in one sentence?',
    'What check tells it that it is done?',
    'Which rules outrank winning?',
    'When must it stop and ask, and whom?',
  ],
};

export const LENSES = [
  { part: 1, slug: 'agent-sees-one-goal', title: 'The agent sees one goal. You carry four.', movement: 'cast', principle: 'Agents chase one goal. People also want to get it right, keep it interesting, and account for everything. Interfaces need room for all four.', questions: ['What does each person want under each of the four goals?', 'Which rule outranks winning?'] },
  { part: 2, slug: 'situation-not-screen', title: 'Design the situation, not the screen', movement: 'situations', principle: 'Working with an agent is a chain of moments that hold a choice. Design those moments, the rules active in them, and the gap between what the agent does and what people think it does.', questions: ['Is this a choice or a toll?', 'Which rules are active here?', 'What does the person believe the agent will do?'] },
  { part: 3, slug: 'every-turn-worth-taking', title: 'Make every turn worth taking', movement: 'beats', principle: 'Six tests for each turn: real options, not a reflex, visible consequence, predictable with a little doubt, something still open, some moves better than others.', questions: ['Does the person have a few real options?', 'Can they see what their last move changed?', 'Is anything still open, so the choice is worth making?'] },
  { part: 4, slug: 'the-wait-is-thinking', title: 'The wait is where the thinking happens', movement: 'beats', principle: 'Keep progress at the edge of attention. Say how long the wait is. Mark the way in and warn before the way out. Keep the surprises that teach.', questions: ['What is the person thinking about while the agent works?', 'What change in state should make them look?'] },
  { part: 5, slug: 'every-report-is-a-story', title: 'Every report is a story', movement: 'schelling', principle: 'Readers fill in what you leave out. Mention only what matters, say what changed when the story turns, and tell it where the reader is already looking.', questions: ['What does each reader assume from what is shown?', 'Where is the reader already looking?'] },
  { part: 6, slug: 'design-backwards', title: 'Design backwards from the person', movement: 'table', principle: 'Start from the experience, then the moves, then the situations and rules, then the system. People use the agent they believe in.', questions: ['What should each person feel and understand at the end?', 'Which moves express it?'] },
  { part: 7, slug: 'what-the-work-leaves', title: 'What the work leaves behind', movement: 'read', principle: 'Every interface trains the people who use it. Decide what yours trains.', questions: ['What habit does this train after a hundred runs?', 'What will someone need to reconstruct this in six months?'] },
  { part: 8, slug: 'storyboard-the-work', title: 'Storyboard the work before you build it', movement: 'all', principle: 'Scatter the primitives, cast the characters, set the situations, find where they meet, board the beats, and read the board back from every seat.', questions: ['Who is in frame, what do they want, and where do they meet?'] },
].map((l) => ({ ...l, url: SITE + '/posts/' + l.slug + '/' }));

export function boardMap(spec = {}) {
  const n = (xs) => (xs || []).length;
  const bar = (k, max) => { const f = Math.max(0, Math.min(8, Math.round((k / Math.max(max, 1)) * 8))); return '█'.repeat(f) + '░'.repeat(8 - f); };
  const cast = spec.characters || [];
  const full = cast.filter((c) => c.role === 'agent' || (c.wants && ['win', 'right', 'interesting', 'account'].every((k) => c.wants[k]))).length;
  return [
    'Storyboard: ' + (spec.title || 'untitled'),
    ' 01 table        ' + bar(n(spec.primitives), 8) + '  ' + n(spec.primitives) + ' primitives',
    ' 02 cast         ' + bar(full, Math.max(cast.length, 3)) + '  ' + full + ' of ' + cast.length + ' characters with every want',
    ' 03 situations   ' + bar(n(spec.situations), 4) + '  ' + n(spec.situations) + ' situations',
    ' 04 meet         ' + bar(n(spec.schelling_points), 3) + '  ' + n(spec.schelling_points) + ' meeting points',
    ' 05 beats        ' + bar(n(spec.beats), 8) + '  ' + n(spec.beats) + ' beats',
  ].join('\n');
}

export function skeleton(product) {
  const blank = { win: '', right: '', interesting: '', account: '' };
  return {
    title: '', product, premise: '',
    primitives: [],
    characters: [
      { id: 'eng', name: 'Engineer', role: 'engineer', wants: { ...blank }, fears: '', stops_checking_when: '' },
      { id: 'lead', name: 'Eng lead', role: 'leader', wants: { ...blank }, fears: '', stops_checking_when: '' },
      { id: 'exec', name: 'Executive', role: 'executive', wants: { ...blank }, fears: '', stops_checking_when: '' },
      { id: 'agent', name: 'Agent', role: 'agent', wants: { win: '', right: '', account: '' }, fears: '', stops_checking_when: '' },
    ],
    situations: [], schelling_points: [], beats: [],
  };
}

export function methodText() {
  return [
    '# The storyboard method',
    '',
    'Storyboard an agentic product before you build it. Six movements, one question at a time.',
    '',
    ...MOVEMENTS.map((m) => '## ' + m.n + '. ' + m.name + '\n\n' + m.aim + '\n\nDone when: ' + m.done),
    '',
    '## Shots are altitudes',
    '',
    ...SHOT_GRAMMAR.map(([k, v]) => '- **' + k + '**: ' + v),
    '',
    '## Rules for the facilitator',
    '',
    ...RULES.map((r) => '- ' + r),
    '',
    '## Lenses',
    '',
    ...LENSES.map((l) => '- Part ' + l.part + ', [' + l.title + '](' + l.url + '), for ' + l.movement + ': ' + l.principle),
  ].join('\n');
}
