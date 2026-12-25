/* Technical Writing track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'procedures': {
    quiz: [
      { q: 'Where do <b>prerequisites</b> belong in a procedure?', o: ['After the last step', 'Before step 1', 'In a footnote', 'Inside the step where they are needed'], a: 1,
        why: 'Readers gather everything first, so they do not stop halfway.' },
      { q: 'Which step is written best?', o: [
          'Click Delete if you are sure you want to remove the project.',
          'The project can be removed with the Delete button.',
          'If you are sure, click Delete.',
          'Deleting the project, which is done with the Delete button, is permanent.'], a: 2,
        why: 'Condition first, then one action starting with a verb.' },
      { q: 'Why add a line like “→ You see “Signed in”” after a step?', o: [
          'So the reader can check they are on track',
          'To make the page longer',
          'Because every step needs a picture',
          'To show the writer tested it'], a: 0,
        why: 'Step results let readers confirm success and notice early when something went wrong.' },
      { q: 'In the hallway test, 4 of 8 finished with the paragraph and 7 of 8 with the steps. What was the success rate with the steps?', o: ['70%', '78%', '88%', '50%'], a: 2,
        why: '7 ÷ 8 = 0.875, about 88%, up from 4 ÷ 8 = 50%.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Turn this into a procedure: “To share a report, open it and press Share, but you must be the owner, then type the person’s email and choose View or Edit and press Send.”',
      hint: 'Pull the prerequisite out, one action per step, verb first, and add a result line at the end.',
      solution: 'Before you start: you must be the owner of the report.\n1. Open the report.\n2. Click Share.\n3. Type the person’s email address.\n4. Choose View or Edit.\n5. Click Send.\n→ The person appears in the “Shared with” list.',
      lang: 'notes'
    }
  },
  'scannable-pages': {
    quiz: [
      { q: 'Which heading helps a scanning reader most?', o: ['Overview', 'Miscellaneous', 'More information', 'Upload limits by plan'], a: 3,
        why: 'A descriptive heading says what is below, so readers know whether to stop there.' },
      { q: 'You need to compare three plans by price, storage and users. What do you use?', o: ['A table', 'A numbered list', 'Three paragraphs', 'Bold text'], a: 0,
        why: 'Tables let readers compare items on the same attributes, row by row.' },
      { q: 'What does “front-loading” mean?', o: [
          'Putting all images at the top of the page',
          'Putting the key words at the start of headings and lines',
          'Writing the summary last',
          'Loading the page faster'], a: 1,
        why: 'Scanning eyes catch the first words of a line; put the important ones there.' },
      { q: 'Why use bold rarely?', o: [
          'Bold is hard to translate',
          'Bold does not work in Markdown',
          'If many things are bold, nothing stands out',
          'Screen readers cannot read bold text'], a: 2,
        why: 'Emphasis only works when it is rare.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A help page answers: How do I change my password? What if I forgot it? How long must it be? It is one long paragraph. Plan the new structure: headings and what goes under each.',
      hint: 'Use headings that say what is below (often as tasks or questions), a list for steps, and front-load the key words.',
      solution: '## Change your password\n1. Open Settings → Security.\n2. Click Change password and follow the prompts.\n\n## Forgot your password?\n- Click “Forgot password” on the sign-in page; we email you a link.\n\n## Password rules\n- At least 12 characters\n- Not one of your last 5 passwords',
      lang: 'notes'
    }
  },
  'code-examples': {
    quiz: [
      { q: 'What is the most common reason a pasted sample fails?', o: [
          'The font is wrong',
          'A missing import or setup step',
          'The sample is too short',
          'Comments in the code'], a: 1,
        why: 'Writers often copy only the interesting lines and forget the setup their own file had.' },
      { q: 'Where should a sample get its API key?', o: [
          'From a real key pasted into the page',
          'From the writer’s personal account',
          'From an environment variable or an obvious placeholder',
          'It should not need one'], a: 2,
        why: 'Real keys in docs leak. Use an environment variable or a clear placeholder like YOUR_API_KEY.' },
      { q: 'Why show the expected output?', o: [
          'So the reader knows it worked and can spot a difference',
          'To fill space',
          'Because the code may not run',
          'To prove the writer ran it once'], a: 0,
        why: 'Output is the success signal; it also helps readers debug when theirs differs.' },
      { q: 'How do you keep 42 samples working as the library changes?', o: [
          'Re-read them before each release',
          'Ask users to report broken ones',
          'Remove samples after a year',
          'Run them in CI against a pinned version'], a: 3,
        why: 'Treat samples like code: automated tests catch breakage before readers do.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Review this docs sample and list what to fix: <code>client = Client("sk_live_93ab…")</code> / <code>client.retries = 9</code> / <code>orders = client.list()</code> (no imports, no output shown).',
      hint: 'Check four things: complete, minimal, safe, expected output.',
      solution: '1. Complete: add the import (and any setup) so it runs as pasted.\n2. Safe: remove the real-looking key; read it from an environment variable or use YOUR_API_KEY.\n3. Minimal: drop client.retries = 9 unless the page is about retries.\n4. Output: print something and show what the reader should see, e.g. “3 orders”.\n5. Add it to the CI sample tests.',
      lang: 'notes'
    }
  },
  'release-notes': {
    quiz: [
      { q: 'Which line belongs in user-facing release notes?', o: [
          'refactor: split db module',
          'test: rename helpers',
          'Opening an empty project no longer crashes the app.',
          'chore: tidy imports'], a: 2,
        why: 'Release notes describe effects users notice; internal work stays out.' },
      { q: 'Which is <b>not</b> one of the Keep a Changelog headings?', o: ['Added', 'Improved', 'Deprecated', 'Security'], a: 1,
        why: 'The six are Added, Changed, Deprecated, Removed, Fixed and Security.' },
      { q: 'Under Semantic Versioning, version 2.4.1 gets a breaking change. What is next?', o: ['2.5.0', '2.4.2', '3.0.0', '3.4.1'], a: 2,
        why: 'Breaking change: MAJOR goes up and MINOR and PATCH reset to 0.' },
      { q: 'Where should a breaking change appear in the notes?', o: [
          'At the top, with what users must do',
          'At the bottom, so it does not scare people',
          'Only in the commit log',
          'In a separate blog post a month later'], a: 0,
        why: 'Breaking changes need action; put them first with the migration steps.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write release notes for version 1.8.0 → ? from these commits: “feat: dark mode”, “fix: date picker shows wrong week in Safari”, “ci: cache dependencies”, “feat: deprecate legacy PDF export”.',
      hint: 'Drop internal work, group by type, write the user’s view, then pick the version: no breaking change, but new features.',
      solution: '## [1.9.0]\nAdded\n- Dark mode: switch it on in Settings → Appearance.\nDeprecated\n- Legacy PDF export will be removed in a future major version. Use the new export instead.\nFixed\n- The date picker now shows the right week in Safari.\n(ci: cache dependencies is internal, so it is left out. New features, no breaking change → 1.9.0.)',
      lang: 'notes'
    }
  }
});
