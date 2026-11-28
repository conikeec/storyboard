# Storyboard spec

A storyboard is one JSON file. The skill keeps it as you talk, the checker reads it, the renderer draws it.
See `examples/auth-migration.storyboard.json` for a complete one.

```jsonc
{
  "title": "The auth migration",
  "product": "A coding agent that migrates every service to a new auth client",
  "premise": "One or two sentences: the situation the whole board lives in.",

  // 01 The table: every primitive, before any screen.
  "primitives": [
    { "id": "status", "name": "Status", "kind": "signal", "what": "Working, blocked, done or error, with a short message." }
  ],   // kind: noun (a thing), verb (a move), signal (what the system says about itself), gate (where a person decides)

  // 02 The cast: people carry four wants, the agent carries one.
  "characters": [
    { "id": "eng", "name": "Engineer", "role": "engineer",          // role: engineer | leader | executive | agent | other
      "wants": { "win": "", "right": "", "interesting": "", "account": "" },
      "fears": "What they are afraid of finding out too late.",
      "stops_checking_when": "The signal that lets them stop watching." }
  ],

  // 03 Situations: moments that hold a choice.
  "situations": [
    { "id": "block", "name": "The block", "when": "Tuesday, mid-meeting", "on_the_table": "A pinned dependency.", "choice": "Upgrade, or skip and flag?" }
  ],

  // 04 Meeting points: where characters look for each other without being told.
  "schelling_points": [
    { "id": "pr", "name": "The pull request", "characters": ["eng", "lead", "agent"],
      "why_there": "Why both would look there.", "must_show": ["what changed", "what was skipped, and why"] }
  ],

  // 05 Beats: the drawn panels, in order.
  "beats": [
    { "scene": 3, "situation": "block", "slug": "INSERT. THE TAB.",
      "shot": "insert",                     // wide | close | insert | over | two
      "characters": ["agent"], "primitives": ["status", "question"],
      "prop": { "kind": "screen", "title": "auth-migration", "status": "blocked", "lines": ["payments pins v1.", "Upgrade, or skip and flag?"] },
      "action": "What happens, in one sentence.",
      "line": "What someone says, if anyone speaks.",
      "wants": { "agent": "What each character in frame wants right now." },
      "meets_at": "tab",
      "ask": "The question this beat puts to the design.",
      "risk": "What goes wrong if the design gets it wrong.",
      "decision": "What the board decided because of this beat." }
  ]
}
```

## Props

`prop.kind` picks what is drawn in the panel:

| kind | draws | fields |
| --- | --- | --- |
| `screen` | a window with a status mark | `title`, `status` (working, blocked, done, error), `lines` |
| `laptop` | a laptop screen | same as screen |
| `phone` | a phone | same as screen |
| `board` | columns of cards | `title`, `cols: [{ name, cards, flag: [indexes] }]` |
| `doc` | a page with checked lines | `title`, `lines` |
| `card` | a decision with options | `title` (the question), `options` |
| `trail` | linked documents | `lines` (one label per document) |
| `clock` | a clock | none |

`sfx` sets the sound effect lettered into the panel, in katakana with an English gloss: `{ "jp": "ゴゴゴ", "en": "rumble" }`. Leave it out and the shot picks one (a ping for a blocked status, a buzz for a phone, a rumble for a decision card). Set it to `false` for a quiet panel.

## Shots are altitudes

| shot | frames | whose view |
| --- | --- | --- |
| `wide` | the whole situation, everyone in it | a leader: where is everything, who is stuck |
| `close` | one person, one choice | an engineer: this diff, this question |
| `insert` | one artifact fills the frame | an executive: the card, the number |
| `over` | over the shoulder of someone watching the agent | the wait |
| `two` | two characters and what passes between them | a handoff |
