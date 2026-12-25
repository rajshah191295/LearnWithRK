/* Technical Writing track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all 14 lessons: reader, plain sentences, doc types, READMEs, procedures, scannable pages, code samples,
 * release notes, design docs, ADRs, docs as code, postmortems, migration guides, docs for Japanese clients. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Before you write',
      rows: [
        ['Three questions', 'Who reads it? What do they already know? What must they do after reading?'],
        ['Curse of knowledge', 'What is obvious to you is not obvious to them: define terms, fill gaps'],
        ['One fact, many notes', 'Developer: what to change · support: what to say · manager: impact and decision'],
        ['Reader test', 'Give the draft to one real reader; can they say their next step without asking?']
      ]
    },
    {
      h: 'Plain style',
      rows: [
        ['Cut wordy phrases', '“in the event that” → if · “prior to” → before · “utilize” → use'],
        ['Active voice', '“Click the link”, not “the link must be clicked”; talk to the reader as “you”'],
        ['One idea per sentence', 'Goal first, then action; split long sentences at “and” or “which”'],
        ['One term per thing', 'Pick “link” and keep it; a new word suggests a new thing'],
        ['Dates and times', 'Unambiguous: 2027/04/05 or 2027-04-05, 24-hour time, time zone (JST)']
      ]
    },
    {
      h: 'Structure',
      rows: [
        ['Diátaxis', 'Tutorial (learn by doing) · how-to (goal at work) · reference (facts) · explanation (why)'],
        ['Procedures', 'Prerequisites first · one action per step, verb first · “If…, …” · say what they should see'],
        ['Scannable', 'Descriptive headings · key words first · lists for steps · tables to compare · bold rarely'],
        ['README', 'Name + one line → install → quick start (with output) → usage → help, contributing, license']
      ]
    },
    {
      h: 'Developer docs',
      rows: [
        ['Code samples', 'Complete (runs as pasted) · minimal · safe placeholders, never real keys · show the output'],
        ['Release notes', 'Keep a Changelog: Added, Changed, Deprecated, Removed, Fixed, Security; breaking first'],
        ['SemVer', 'MAJOR.MINOR.PATCH: breaking → major, new feature → minor, fix → patch'],
        ['Docs as code', 'Markdown in the repo · same pull request as the code · lint, link check, preview, publish on merge']
      ]
    },
    {
      h: 'Design and decisions',
      rows: [
        ['Design doc', 'Context · goals and non-goals · proposal · alternatives with numbers · risks · decision'],
        ['Non-goals', 'What you will not do, written down: the answer to scope creep'],
        ['ADR', 'Title, Status, Context, Decision, Consequences (Nygard); one decision per file'],
        ['Superseding', 'Never rewrite an accepted ADR; write a new one and mark the old “Superseded by”']
      ]
    },
    {
      h: 'Real-world documents',
      rows: [
        ['Postmortem', 'Timeline (one time zone) · impact in numbers · blameless causes · owned, dated actions'],
        ['Trigger vs root cause', 'The event that set it off vs the weakness that let it do harm'],
        ['Migration guide', 'Who and by when · before/after · steps · how to check · many channels, Sunset header'],
        ['Japanese client docs', '要件定義書 → 基本設計書 → 詳細設計書 · 改訂履歴 · 指摘事項 tracked to closure · 用語集']
      ]
    }
  ],
  project: {
    title: 'A Doc Kit for a Small Tool',
    intro: 'Write the core documents for a small, made-up command-line tool, as if it were about to be released to your team. You practise five document types and check each with a real reader.',
    steps: [
      '<b>Pick the tool.</b> Invent a small CLI (for example <code>tidy-csv</code>, which cleans CSV files) and write one line on what it does and for whom.',
      '<b>Write the README.</b> Name and one line, install, a quick start with the output to expect, usage of the three most useful options, help and license.',
      '<b>Write one how-to guide.</b> A real goal (for example “Clean a file before importing it into the CRM”) with prerequisites, numbered steps and result lines.',
      '<b>Write one ADR.</b> Record a decision you made while designing the tool (for example “Write output to a new file, never in place”), with good and bad consequences.',
      '<b>Write the release notes for 1.1.0.</b> Invent five commits, drop the internal ones, group the rest under Keep a Changelog headings, and check the version number.',
      '<b>Test with a reader.</b> Ask one person to follow the README and the how-to without help. Note where they stop, and fix those places.'
    ],
    starter: 'Hand in: README.md, how-to-clean-before-import.md, adr/0001-output-to-new-file.md, CHANGELOG.md (1.1.0 entry), and a short note on what the reader test changed.',
    done: [
      'The README’s first line says what the tool does and for whom.',
      'The quick start is one or two commands and shows the expected output.',
      'Every how-to step has one action starting with a verb; prerequisites come before step 1.',
      'The ADR has Title, Status, Context, Decision and Consequences, including at least one downside.',
      'The release notes contain no internal-only commits and the version follows SemVer.',
      'At least one change came from the reader test.'
    ],
    stretch: [
      'Add an explanation page: why the tool never edits files in place.',
      'Put the docs in a Git repo with a link checker and a prose linter in CI.',
      'Write a Japanese-friendly version of the README: short sentences, a small glossary, and year-first dates.'
    ]
  }
};
