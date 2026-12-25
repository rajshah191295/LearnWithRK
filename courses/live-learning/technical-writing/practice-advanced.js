/* Technical Writing track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'design-docs': {
    quiz: [
      { q: 'Why does a design doc list <b>non-goals</b>?', o: [
          'To show what the team is bad at',
          'To set the edge of the project and stop scope creep',
          'Because templates require it',
          'To list features for the next release'], a: 1,
        why: 'When someone asks for more, the agreed answer is already written down.' },
      { q: 'What makes the “alternatives considered” section convincing?', o: [
          'Many alternatives, even silly ones',
          'Only the chosen option, described well',
          'Comparing the options on the same measures, with numbers',
          'Quotes from senior engineers'], a: 2,
        why: 'Numbers on shared measures (cost, effort, user impact) show the choice was not just taste.' },
      { q: 'In the lesson, which option was both cheapest and fastest?', o: ['B · queue + workers', 'A · bigger servers', 'C · image service', 'None of them'], a: 0,
        why: 'B cost ¥120k a month with a 0.8 s wait, beating A (¥480k, 6.0 s) and C (¥300k, 1.2 s).' },
      { q: 'When is the best time to write a design doc?', o: [
          'After launch, for the record',
          'During code review',
          'Only when a manager asks',
          'Before building, while the plan can still change'], a: 3,
        why: 'Review is cheapest on paper; once code exists, changes cost far more.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team wants to add search to an internal wiki. Write the Context, Goals and Non-goals sections of a design doc in a few lines each.',
      hint: 'Context: the problem in numbers and why now. Goals: measurable success. Non-goals: tempting extras you will not do.',
      solution: 'Context: 4,000 pages, no search. Staff spend time asking in chat; the wiki team gets about 30 “where is…?” questions a week.\nGoals: find a page by title or body text; results in under 1 second; launch this quarter.\nNon-goals: searching attachments (PDF, slides); personalised ranking; search across other tools.',
      lang: 'notes'
    }
  },
  'adrs': {
    quiz: [
      { q: 'Which set of sections matches the classic ADR format?', o: [
          'Summary, Budget, Timeline',
          'Problem, Solution, Demo',
          'Title, Status, Context, Decision, Consequences',
          'Who, What, When, Where'], a: 2,
        why: 'The format described by Michael Nygard: Title, Status, Context, Decision, Consequences.' },
      { q: 'The team changes a decision recorded in ADR-002. What should they do?', o: [
          'Write a new ADR that supersedes ADR-002 and update ADR-002’s status',
          'Edit ADR-002 to match the new decision',
          'Delete ADR-002',
          'Add a comment in the code'], a: 0,
        why: 'The log only grows: the old record stays as history, marked “Superseded by”.' },
      { q: 'Why include <b>bad</b> consequences in an ADR?', o: [
          'To blame whoever made the decision',
          'Templates require at least one',
          'To make the decision look less certain',
          'So future readers know the costs that were accepted on purpose'], a: 3,
        why: 'Known trade-offs stop people from “fixing” something that was a deliberate choice.' },
      { q: 'Where do teams usually keep ADRs?', o: ['In a chat channel', 'In the repo, next to the code', 'In email threads', 'In a slide deck'], a: 1,
        why: 'In the repo they are versioned, reviewed and found by people reading the code.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a short ADR for this decision: your team will use feature flags for all risky releases, because two bad releases last quarter needed a full rollback.',
      hint: 'Title with a number, status, context (the forces), decision, consequences (good and bad).',
      solution: 'ADR-007: Use feature flags for risky releases\nStatus: Accepted · 2027-01-20\nContext: Two releases last quarter needed a full rollback; rollbacks take about an hour and affect everyone.\nDecision: Every risky change ships behind a feature flag, off by default, turned on step by step.\nConsequences: + we can switch a feature off in seconds; + gradual rollout. − old flags must be cleaned up; − more code paths to test.',
      lang: 'notes'
    }
  },
  'docs-as-code': {
    quiz: [
      { q: 'What is the core idea of docs as code?', o: [
          'Docs are written only by developers',
          'Docs are generated from code comments only',
          'Docs live in version control and go through the same review and CI as code',
          'Docs are written in a programming language'], a: 2,
        why: 'Same repo, same pull request, same automated checks.' },
      { q: 'Which problem does a link checker catch?', o: [
          'A link to a heading that no longer exists',
          'Spelling mistakes',
          'Passive voice',
          'Slow page loads'], a: 0,
        why: 'Link checks find broken internal and external links before readers hit them.' },
      { q: 'Why build a <b>preview</b> site for each pull request?', o: [
          'To save hosting costs',
          'Because Markdown cannot be reviewed',
          'So search engines index it early',
          'So reviewers see the real page, with layout, links and images'], a: 3,
        why: 'Some problems only show on the rendered page.' },
      { q: 'Behavior-changing PRs that updated docs went from 14 of 40 to 36 of 40. What are the percentages?', o: ['14% → 36%', '35% → 90%', '40% → 90%', '35% → 80%'], a: 1,
        why: '14 ÷ 40 = 0.35 and 36 ÷ 40 = 0.90.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team’s API docs live in a separate wiki and are often wrong. Write a short plan (4–5 points) to move to docs as code.',
      hint: 'Think: where files live, how changes are reviewed, what CI checks, how it is published, how you track drift.',
      solution: '1. Move pages to Markdown in the API repo under docs/.\n2. Add a “docs updated?” checkbox to the PR template; behavior changes need docs in the same PR.\n3. CI: prose lint with a few agreed rules, link check, site build.\n4. Preview site per PR; a writer and an engineer review.\n5. Merge publishes; track the share of PRs that update docs each month.',
      lang: 'notes'
    }
  }
});
