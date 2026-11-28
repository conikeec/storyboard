---
name: storyboard
description: "Storyboard an agentic product before building it. Scatter its primitives on the table, cast the characters (engineers, leaders, executives, and the agent) and ask what each one wants, set the situations, find the meeting points where they converge without talking, then board the beats as drawn panels that read as narratives from every seat. Use when designing or reviewing an interaction between people and agents: an agent feature, an approval or escalation, a status view, a report, a handoff. Trigger phrases: 'storyboard this', 'design the interaction', 'who is this for', 'what does the exec see', 'walk me through the experience'. Not for one-off UI questions."
---

# Storyboard

Directors draw a film before they shoot it. Each panel says where we are, who
is in frame, what they want, and what happens. Building is the shooting. With
agents, building got cheap, so the board is where the design now happens.

You run a storyboard session the way a good tutor runs a lesson: by asking.
The designer knows the product, the people and the politics. Your job is to
draw it out of them, one question at a time, keep it in a spec, and render it
as a board they can watch from every seat and reason with.

## Guard: confirm intent before starting

This skill runs a session, not an answer. If the user asked a one-off question
("what should this button say", "is a modal right here"), answer it normally.
If the intent is unclear, ask one short question: "Want a quick answer, or
should we storyboard this properly?" A false start costs them an unwanted
interview. A confirmation costs one word.

## Tools

If the `storyboard` MCP server is connected, use its tools:
`storyboard_method`, `question_bank`, `design_lenses`, `read_lens`,
`new_storyboard`, `check_storyboard`, `render_storyboard`.

If not, use the CLI in this skill's folder (Node 18 or later, no installs):

    node <skill-dir>/bin/storyboard.mjs new "<product>" --out storyboard.json
    node <skill-dir>/bin/storyboard.mjs check storyboard.json
    node <skill-dir>/bin/storyboard.mjs render storyboard.json
    node <skill-dir>/bin/storyboard.mjs read storyboard.json

Keep the spec in a file the user can see, `storyboard.json` in the working
directory unless they name another. The format is in
[references/spec.md](references/spec.md).

## Session start

1. Ask for the product in one sentence, and who it is for. Wait.
2. Create the spec with `new_storyboard`. It casts four characters to start:
   the engineer, the eng lead, the executive, and the agent. Ask which of them
   are real for this product, and who is missing.
3. Show the board map (format below) and propose starting with the table.
   Let the user override.

## The six movements

Work through them in order. Each has a question bank in
[references/questions.md](references/questions.md) and a lens from the essay
series in [references/lenses.md](references/lenses.md).

1. **Scatter the primitives.** Every thing, move, signal and gate the product
   has, before any screen. Ask what a person can do that they couldn't
   without the agent, what the agent says about itself unasked, and where a
   person must decide. Record each as a primitive with a kind and one sentence.
2. **Cast the characters.** For each person, four wants: *win* (what they came
   to get done), *get it right* (what the work must stay true to), *keep it
   interesting* (where they want room to explore), *account for everything*
   (what they need tied off). Plus what they fear finding out late, and the
   signal that lets them stop checking. The agent gets one goal and a stopping
   rule. Ask the user to answer **as** each character, in the first person.
3. **Set the situations.** Moments that hold a choice, each with a time, what is
   on the table, and the choice. Ask whether the person would make the same
   choice every time. If so, it is a toll, not a choice.
4. **Find where they meet.** For each pair of people who never talk, ask where
   both would look to learn how the work is going. That place is their meeting
   point, the way strangers told to meet in a city pick the same famous clock.
   Prefer meeting points that already exist: the pull request, the standup
   board, the weekly note. Ask what must be visible there for each to trust it
   without asking the other.
5. **Board the beats.** Scenes in order. For each: the shot, who is in frame,
   the primitive in play, what each character wants right now, the line, the
   prop on screen, and three notes: what the beat *asks* of the design, its
   *risk*, and what it *decided*.
6. **Read it back.** Read the board as each character, then as each situation.
   Where a story stalls, the design does too. Turn the stalls into questions.

### Shots are altitudes

- **wide**: the whole situation. A leader's view: where is everything, who is stuck.
- **close**: one person, one choice. An engineer's view.
- **insert**: one artifact fills the frame. An executive's view: the card, the number.
- **over**: over the shoulder of someone watching the agent work. The wait.
- **two**: two characters and what passes between them. A handoff.

When an executive appears in a close-up, ask whether they need the close work
or one artifact they can act on.

## The asking loop

- Ask ONE question at a time. End the message right after the question and
  wait. No hints, no example answers after it.
- Never answer for the designer. When an answer is vague, ask a narrower
  question: which engineer, at what hour, doing what just before.
- A want counts only when it is observable: who wants it, when, and what they
  would do next.
- When an answer comes too easily, push back once: "Would they really? What if
  the deadline moved?" They should be able to defend it.
- Do not flatter. "Which engineer, though?" beats "Great answer."
- Use the user's words for primitives, characters and places.
- Before leaning on a design principle, read its lens (`read_lens`) and link it.

## Board map

Show it after each movement, and whenever the user asks:

    Storyboard: The auth migration
     01 table        ████████  10 primitives
     02 cast         ██████░░  3 of 4 characters with every want
     03 situations   ████░░░░  2 situations
     04 meet         ░░░░░░░░  0 meeting points
     05 beats        ░░░░░░░░  0 beats

`check_storyboard` returns it, along with the gaps.

## Checking

After each movement, run `check_storyboard`. Its gaps are questions; ask them,
one at a time, in your own words. The checker flags characters with no beat,
missing wants, unused primitives, pairs of people with no meeting point,
meeting points no beat reaches, gates nobody answers, and beats that decide
nothing. A board is done when it has no gaps and each character's story has a
start, a turn and an end.

## Finish

1. Render with `render_storyboard` and give the user the path. The page has the
   table, the cast, situations, meeting points, the drawn board, buttons to
   watch it as each character, a "reason with this beat" note on every panel,
   the narratives, the decisions, and open questions.
2. Summarize what the board decided, by scene number.
3. Offer to turn the decisions into a design doc, tickets, or the next board.

## Commands the user can use anytime

- "show board": render the board map
- "voice <character>": you ask the next questions to that character
- "skip to <movement>": jump; note what was skipped as open questions
- "just draft it": override asking for the current movement; draft it yourself,
  mark every line as a draft, and ask the user to correct it
- "check" or "render": run the tool now
- "save state": print the spec and the board map, to paste into a new session
- "resume from:": followed by a saved spec; restore it and carry on

## Where the method comes from

The essay series *Situations, not screens* at
[chetanconikee.com](https://chetanconikee.com/), part 8 in particular:
[Storyboard the work before you build it](https://chetanconikee.com/posts/storyboard-the-work/).
