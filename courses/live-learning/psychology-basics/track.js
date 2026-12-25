/* Psychology Basics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 12 lessons. People, companies and figures are fictional examples. General education only. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Perception, attention and memory',
      rows: [
        ['Perception', 'Sensing plus interpreting: the brain builds a best guess, not a recording'],
        ['Bottom-up / top-down', 'Raw signals in; expectations and context shape what you see'],
        ['Gestalt grouping', 'Close (proximity) and alike (similarity) things are seen as one group'],
        ['Selective attention', 'A narrow spotlight; your own name can still break through'],
        ['Inattentional blindness', 'Busy with a task, people miss clearly visible surprises'],
        ['Working memory', 'About 4 chunks, for seconds; chunking packs more in'],
        ['Spaced retrieval', 'Recall from memory at growing gaps; beats re-reading']
      ]
    },
    {
      h: 'Motivation, habits and emotion',
      rows: [
        ['Intrinsic / extrinsic', 'For its own sake / for a reward or to avoid a cost'],
        ['Self-determination theory', 'Autonomy, competence and relatedness keep motivation going'],
        ['Overjustification', 'An expected reward for a liked task can lower interest'],
        ['Inverted U', 'Moderate pressure works best; lower still for complex tasks'],
        ['Classical / operant', 'Learning links between cues / learning from consequences'],
        ['Habit loop', 'Cue → routine → reward; keep the cue, swap the routine'],
        ['Appraisal', 'How you read an event shapes the feeling: threat or challenge'],
        ['Reappraisal vs suppression', 'Rethink the event (helps) vs hide the feeling (costly over time)']
      ]
    },
    {
      h: 'Judgement and biases',
      rows: [
        ['System 1 / System 2', 'Fast, automatic, effortless / slow, deliberate, lazy by default'],
        ['Anchoring', 'The first number pulls estimates: write your own first'],
        ['Availability', 'Vivid, recent examples feel more common than they are'],
        ['Confirmation bias', 'We notice what agrees with us: look for what would prove you wrong'],
        ['Loss aversion', 'Losses feel larger than equal gains, often about twice'],
        ['Framing', 'Same facts, different wording, different choice: show both frames']
      ]
    },
    {
      h: 'People and groups',
      rows: [
        ['Conformity', 'Groups pull answers toward agreement; one ally breaks the pull'],
        ['Social proof', 'When unsure, we copy others'],
        ['Bystander effect', 'In a crowd each waits; name one person and one task'],
        ['Attribution error', 'Others’ character vs our situation: ask before judging'],
        ['Psychological safety', 'Speaking up without fear; with high standards = learning zone'],
        ['Halo effect', 'One strong trait colours the whole judgement']
      ]
    },
    {
      h: 'At work: a quick checklist',
      rows: [
        ['Forms and screens', 'Few fields per step, few choices, honest defaults, A/B test'],
        ['Meetings', 'Written views first, juniors speak first, senior last'],
        ['Decisions', 'Criteria first, independent estimates, a pre-mortem'],
        ['Hiring', 'Same questions, a rubric, score alone, then discuss'],
        ['Messages', 'Give context, so requests are not read as threats'],
        ['Wellbeing', 'Protect recovery; lasting distress → a doctor or counsellor']
      ]
    }
  ],
  project: {
    title: 'Run a Bias Audit on One Team Process',
    intro: 'Pick one real process you know, such as a weekly planning meeting, a sign-up form or an interview loop, and audit it for the psychology in this track. You will hand in a one-page audit and a small, testable redesign.',
    steps: [
      '<b>Choose and map the process.</b> Write its steps in order, who is involved and what decision or action comes out of it.',
      '<b>Spot the load.</b> Mark where people must hold many items in mind, choose among many options, or switch tasks.',
      '<b>Spot the biases.</b> For each step, note any anchoring, conformity, halo, confirmation or framing risk, with one concrete example.',
      '<b>Check motivation and safety.</b> Ask: do people have a say, see progress, feel connected, and feel safe to raise problems?',
      '<b>Redesign three things.</b> Pick the three biggest risks and write one change for each, using a countermeasure from the lessons.',
      '<b>Plan a test.</b> Say what you will measure before and after (for example completion rate, issues raised, estimate accuracy) and for how long.'
    ],
    starter: [
      '# Bias audit: <process name>',
      '',
      '## Process map',
      '1. ',
      '',
      '## Load and choice points',
      '- ',
      '',
      '## Bias risks (bias → where → example)',
      '- ',
      '',
      '## Motivation and safety',
      '- Autonomy: ',
      '- Competence: ',
      '- Relatedness: ',
      '- Safe to speak up? ',
      '',
      '## Three changes',
      '1. ',
      '',
      '## Test plan (metric, before, after, duration)',
      '- '
    ].join('\n'),
    done: [
      'The process map has every step in order, with who is involved',
      'At least four bias or load risks are named, each with a concrete example',
      'Each of the three changes uses a named countermeasure from the track',
      'The test plan names a metric, a baseline and a time frame',
      'No real names or private data are used'
    ],
    stretch: [
      'Run the test for two weeks and report the result honestly, even if nothing changed.',
      'Add a pre-mortem: “It is six months later and the change failed. Why?”',
      'Present the audit to the team, collecting written feedback before discussion.'
    ]
  }
};
