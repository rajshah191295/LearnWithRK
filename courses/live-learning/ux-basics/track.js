/* UX Design Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['UX vs UI', 'UX = the whole journey to a goal; UI = the screens and controls on the way'],
        ['Good UX', 'useful, usable and accessible'],
        ['Five planes', 'strategy → scope → structure → skeleton → surface (Garrett)'],
        ['Persona', 'one user group summed up as a person, built from research'],
        ['Top tasks', 'the few tasks that get most votes; make them fast'],
        ['Job story', 'When …, I want to …, so I can …']
      ]
    },
    {
      h: 'Flows and layout',
      rows: [
        ['User flow', 'entry → steps (boxes) → decisions (diamonds) → goal'],
        ['Dead end', 'a state with no way forward or back: remove it'],
        ['Inline validation', 'check input as people type, before they submit'],
        ['Wireframe', 'layout in grey boxes with real content, no styling'],
        ['Proximity', 'things close together are seen as a group'],
        ['Primary action', 'one solid main button per screen; the rest quieter'],
        ['Squint test', 'blur the screen: the main action must still stand out']
      ]
    },
    {
      h: 'Review and testing',
      rows: [
        ['Heuristic review', '3–5 reviewers check a screen against Nielsen’s 10 heuristics'],
        ['Severity 0–4', 'none, cosmetic, minor, major, blocker'],
        ['Usability test', 'real people, realistic tasks, think aloud, do not lead'],
        ['Task card', 'a situation and goal, never the button name'],
        ['Five users', 'about 85% of problems in one group (model: 1 − 0.69⁵ ≈ 84%)'],
        ['Rounds', 'test 5 → fix → test 5 again']
      ]
    },
    {
      h: 'Measuring',
      rows: [
        ['Success rate', 'finished without help ÷ attempts'],
        ['Time on task', 'report the median; slow sessions distort the mean'],
        ['SUS', 'odd: answer − 1; even: 5 − answer; sum × 2.5 (0–100)'],
        ['SUS average', 'about 68; a score, not a percentage'],
        ['Funnel', 'count people at each step; start at the biggest drop'],
        ['Small samples', 'show direction, not proof']
      ]
    },
    {
      h: 'Accessibility and ethics',
      rows: [
        ['WCAG 2.2', 'W3C guidelines; AA is the usual target'],
        ['POUR', 'perceivable, operable, understandable, robust'],
        ['Contrast', '4.5:1 normal text, 3:1 large text (AA)'],
        ['Labels and names', 'visible field labels; text names for icon buttons'],
        ['Colour alone', 'never the only signal: add icon and words'],
        ['Deceptive patterns', 'hard cancel, pre-ticked boxes, confirmshaming, hidden fees']
      ]
    },
    {
      h: 'Japan market',
      rows: [
        ['Names', '姓 then 名, plus furigana (セイ · メイ)'],
        ['Addresses', '〒 postal code first; it fills prefecture and city'],
        ['Input', 'accept full-width and half-width, hyphens, hiragana; convert quietly'],
        ['Payment', 'cards plus convenience store, bank transfer, QR code, carrier billing'],
        ['Tone', 'polite です/ます; errors apologise and guide'],
        ['Rules', 'JIS X 8341-3; reasonable accommodation required since April 2024 (check the official source)']
      ]
    }
  ],
  project: {
    title: 'Run a Mini UX Study on a Real Flow',
    lang: 'notes',
    intro: 'Pick one real flow, such as booking a table, renewing a library book or signing up for a gym, and improve it with a small, complete UX cycle. You will map the flow, review it, test it with five people, fix the worst problems and measure again.',
    steps: [
      '<b>Pick the flow and the user.</b> Write the user group and their goal in one sentence, plus a job story.',
      '<b>Map today’s flow.</b> Draw the steps, decisions and dead ends from entry to goal, and count them.',
      '<b>Heuristic review.</b> Check each screen against the ten heuristics; note problem, heuristic and severity (0–4).',
      '<b>Plan the test.</b> Write three task cards as real situations, plus two closing questions.',
      '<b>Test with five people.</b> Ask them to think aloud; record success, time and quotes in a grid; do not lead.',
      '<b>Prioritise.</b> Score each finding as users affected × severity, add effort, and place it on an impact/effort matrix.',
      '<b>Redesign.</b> Wireframe the fixes for the quick wins: fewer steps, one primary action, inline checks, accessible labels and contrast.',
      '<b>Test again and report.</b> Run the same tasks with five new people and write a one-page report: before/after success, median time and SUS.'
    ],
    starter: [
      '# Mini UX study: <flow name>',
      'User and goal: …',
      'Job story: When …, I want to …, so I can …',
      '',
      '# Flow today',
      '- Steps: …   Decisions: …   Dead ends: …',
      '',
      '# Findings (problem · heuristic · severity · users of 5 · effort)',
      '- …',
      '',
      '# Test results (tasks × 5 people)',
      '- Task 1: ✓ ✓ ✗ ✓ ✓  · median time … s',
      '',
      '# Fixes this round',
      '- …',
      '',
      '# Before → after',
      '- Success … → …   Median time … → …   SUS … → …'
    ].join('\n'),
    done: [
      'The flow map shows steps, decisions and dead ends, before and after.',
      'At least six findings, each with a heuristic number and a severity.',
      'Three task cards that never name a button or menu.',
      'A results grid for five people, with success rate and median time.',
      'A prioritised list using users affected × severity and effort.',
      'Wireframes of the fixes, with one primary action per screen and contrast of at least 4.5:1.',
      'A one-page report comparing the same tasks before and after.'
    ],
    stretch: [
      'Add SUS to both rounds and compare the averages, noting the sample size.',
      'Check the redesign with only a keyboard and with a screen reader.',
      'Make a Japan version of the flow: name order, furigana, postal code lookup, full-/half-width input and local payment options.',
      'Make a 60-second highlight clip of users struggling, to share with stakeholders.'
    ]
  }
};
