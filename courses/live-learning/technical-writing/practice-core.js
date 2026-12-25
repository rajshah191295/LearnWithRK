/* Technical Writing track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'know-your-reader': {
    quiz: [
      { q: 'Which three questions should you answer <b>before</b> you write?', o: [
          'How long should it be, which template, which font?',
          'Who reads it, what do they already know, what must they do after reading?',
          'What did I do, when did I do it, who helped me?',
          'Which tool, which channel, which time of day?'], a: 1,
        why: 'Reader, prior knowledge and next action decide what goes in and what stays out.' },
      { q: 'Yui’s first draft said “&gt;50MB → 413 from 6/1. Use chunked PUT.” What went wrong?', o: [
          'It was too long',
          'It used the passive voice',
          'It assumed every reader knew what she knew',
          'It had no date'], a: 2,
        why: 'The curse of knowledge: the codes and jargon felt obvious to her, but not to support or a manager.' },
      { q: 'What does a manager usually need most from a change notice?', o: [
          'The exact endpoint and error code',
          'Impact, cost and the decision they must make',
          'Steps to update the app',
          'A history of how the team found the problem'], a: 1,
        why: 'Managers act on impact and decisions; developers need the technical detail.' },
      { q: 'What is the best way to check that a note works for its reader?', o: [
          'Run a spell checker',
          'Ask a colleague who wrote the feature',
          'Count the words',
          'Give it to a real reader and see if they can say their next step'], a: 3,
        why: 'A reader test shows the gaps you cannot see yourself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> From next Monday the office Wi-Fi password changes every month, and the new one appears on the intranet home page. Write one short note for <b>employees</b> and one for the <b>IT help desk</b>.',
      hint: 'Employees need what changes for them and where to look. The help desk needs what people will ask and how to answer.',
      solution: 'Employees: “From Monday, the office Wi-Fi password changes on the 1st of each month. Find the current password on the intranet home page.”\nHelp desk: “From Monday the Wi-Fi password rotates monthly. Expect calls on the 1st. Send people to the intranet home page; if they cannot log in to the intranet, read the password to them after checking their staff ID.”',
      lang: 'notes'
    }
  },
  'plain-sentences': {
    quiz: [
      { q: 'Which is the plainest version?', o: [
          'In the event that the file is not found, an error will be displayed.',
          'If the file is missing, you see an error.',
          'Should the file be found to be absent, the display of an error will occur.',
          'An error is displayed when non-existence of the file is detected.'], a: 1,
        why: 'Short words, active voice and “you”. Same meaning, far fewer words.' },
      { q: 'Why is “The link must be clicked within 24 hours” weak for instructions?', o: [
          'It has a number in it',
          'It is too short',
          'The passive voice hides who has to act',
          'It uses the word “link”'], a: 2,
        why: 'Instructions should name the actor: “Click the link within 24 hours.”' },
      { q: 'A page says “link”, then “URL”, then “hyperlink” for the same thing. What is the risk?', o: [
          'Readers may think they are three different things',
          'Search engines will rank it lower',
          'It breaks the links',
          'There is no risk; variety is good style'], a: 0,
        why: 'In technical writing, a new word signals a new thing. Pick one term and keep it.' },
      { q: 'The lesson cut 38 words to 16. What percentage is that?', o: ['42% fewer', '22% fewer', '16% fewer', '58% fewer'], a: 3,
        why: '(38 − 16) ÷ 38 ≈ 0.58, so 58% fewer words for the same facts.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite this in plain English: “It is recommended that the utilization of the backup function be performed by users prior to the commencement of the upgrade process.”',
      hint: 'Find the actor (users), turn the nouns back into verbs (utilization → use, commencement → start), and make it an instruction.',
      solution: 'Back up your data before you start the upgrade.\n(Or, if it is advice: “We recommend you back up your data before you upgrade.”)',
      lang: 'notes'
    }
  },
  'doc-types': {
    quiz: [
      { q: 'A reader asks “What values does the <code>timeout</code> option accept?” Which page type answers it?', o: ['Tutorial', 'Explanation', 'Reference', 'How-to guide'], a: 2,
        why: 'One exact fact, looked up while working: that is reference.' },
      { q: 'What is the main job of a <b>tutorial</b>?', o: [
          'Teach a beginner by guiding them through a path that works',
          'List every option and default',
          'Explain the history of the design',
          'Solve one specific problem for an expert'], a: 0,
        why: 'Tutorials are learning-oriented: the writer chooses the steps and the learner succeeds.' },
      { q: '“How do I rotate an API key?” is best answered by…', o: ['a tutorial', 'a how-to guide', 'an explanation', 'a glossary'], a: 1,
        why: 'A working reader with a concrete goal needs goal-oriented steps.' },
      { q: 'A “Getting started” page mixes a lesson, option tables and design theory. What is the fix?', o: [
          'Add more headings to it',
          'Make the font smaller so it fits',
          'Move it to the end of the docs',
          'Split it into the right page types and link them'], a: 3,
        why: 'Each need gets its own page; links connect them so readers can move between them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Sort these four planned pages into tutorial, how-to guide, reference or explanation: (1) “Why we use event sourcing”, (2) “Build your first dashboard in 15 minutes”, (3) “CLI flags”, (4) “Restore a deleted project”.',
      hint: 'Ask two questions for each: is it about doing or knowing? Is the reader learning or working?',
      solution: '(1) Explanation: understanding why.\n(2) Tutorial: a beginner learns by doing.\n(3) Reference: exact facts to look up.\n(4) How-to guide: steps to reach a real goal at work.',
      lang: 'notes'
    }
  },
  'readme-anatomy': {
    quiz: [
      { q: 'What should come first in a README?', o: [
          'The license',
          'The name and one line on what it does and for whom',
          'A full list of configuration options',
          'The list of contributors'], a: 1,
        why: 'Readers decide in seconds whether the project is for them.' },
      { q: 'What makes a good quick start?', o: [
          'It explains the architecture first',
          'It covers every feature',
          'It is the smallest example that works, with the output to expect',
          'It links to the wiki'], a: 2,
        why: 'The goal is one success as fast as possible; details come later.' },
      { q: 'In the lesson, the time to a first run fell from 45 to 5 minutes. Which section saved the most time?', o: ['Install (20 min)', 'Quick start (17 min)', 'Help (3 min)', 'Usage (0 min)'], a: 0,
        why: 'Exact install commands saved 20 minutes, the quick start 17, help 3: 45 − 20 − 17 − 3 = 5.' },
      { q: 'How do you stop a README from going out of date?', o: [
          'Review it once a year',
          'Ask new hires to report problems',
          'Keep it very short so there is less to update',
          'Test the quick start in CI and update the README in the same pull request as the code'], a: 3,
        why: 'Automation catches breakage; same-PR updates keep docs and code in step.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the first three sections of a README for <code>tidy-csv</code>, a small command-line tool that removes empty rows and trims spaces in CSV files. Install is <code>pip install tidy-csv</code>.',
      hint: 'Name + one line (what, for whom), Install (exact command, version), Quick start (one command and what you see).',
      solution: '# tidy-csv\nClean messy CSV files from the terminal: removes empty rows and trims extra spaces. For anyone who exports data from spreadsheets.\n\n## Install\npip install tidy-csv   (needs Python 3.10 or later)\n\n## Quick start\ntidy-csv input.csv -o clean.csv\n→ “Removed 12 empty rows, trimmed 340 cells. Saved clean.csv”',
      lang: 'notes'
    }
  }
});
