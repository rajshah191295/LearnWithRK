/* AI for Everyday Work track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons in intermediate.js. All people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'research-sources': {
    quiz: [
      { q: 'The assistant’s answer has a link next to every claim. What does that prove?',
        o: ['That every claim is true', 'Nothing yet: you still have to open each link and read it', 'That the sources are primary', 'That the information is up to date'], a: 1,
        why: 'A link can be wrong, made up, or point to a page that does not say the claim. Only opening it tells you.' },
      { q: 'Source 4 was a blog that quoted a survey. What made claim 4 usable?',
        o: ['The blog was published this year', 'Many people shared the blog', 'The assistant said it was reliable', 'Aiko found the original survey and it said the same thing'], a: 3,
        why: 'The blog is secondary. Following the chain to the primary source, the survey itself, verified the claim.' },
      { q: 'Source 3 gives a market share from 2019. What is the best way to handle it in 2026?',
        o: ['Mark it as old data and look for a newer figure before using it', 'Use it: a number is a number', 'Delete the claim and never mention the topic', 'Round it so it looks less exact'], a: 0,
        why: 'It was true once, 7 years ago. Mark it as dated and find current data, or state the year clearly.' },
      { q: 'Of the 4 claims, how many could Aiko send to the client as facts?',
        o: ['4', '3', '2', '1'], a: 2,
        why: 'Claims 1 and 4 were verified. Claim 2 was not on the page and claim 3 used old data, so they were flagged.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You asked the assistant how many convenience stores your client Kawabe Foods could reach in Osaka. It answered “about 6,000 stores [1], growing 3% a year [2]”. Write the steps you take before this goes into a client slide.',
      hint: 'Think about each claim on its own: open, read, date, original.',
      solution: '# Model answer\n- Open link [1]: does the page give a store count for Osaka? Note the date.\n- Open link [2]: does it say 3% a year, for Osaka or only nationally?\n- If either is a news story or blog, find the original data.\n- Mark each claim: verified, not found, or dated.\n- Put only verified numbers on the slide, with source and date in small print.\n- Flag the rest to the team as open questions.',
      lang: 'notes'
    }
  },

  'write-edit-bilingual': {
    quiz: [
      { q: 'Aiko’s note said “12/3” and the draft said “12 March”. What rule stops this?',
        o: ['Always write dates as numbers only', 'Trust the assistant with dates', 'Write the month as a word, e.g. 3 December 2026', 'Leave dates out of emails'], a: 2,
        why: '12/3 means 3 December in Japan and the US, but 12 March in the UK. A month name cannot be misread.' },
      { q: 'What should a request for a first draft contain?',
        o: ['The facts, the reader, the goal and the tone', 'Only “write an email to the client”', 'A full finished email to copy', 'The client’s password so it can send it'], a: 0,
        why: 'With the facts, reader, goal and tone, the draft starts close to right and needs less editing.' },
      { q: 'The quote is ¥1,250,000. Which Japanese amount is correct?',
        o: ['12.5万円', '1250万円', '125万円', '1.25万円'], a: 2,
        why: 'Japanese counts in units of 万 (10,000). 1,250,000 ÷ 10,000 = 125, so 125万円.' },
      { q: 'The Japanese version reads well to you. What is still needed before it goes to the client?',
        o: ['Nothing, it reads well', 'Ask the assistant if it is correct', 'Translate it back into English only', 'Check the facts in Japanese, and have a native speaker review the tone'], a: 3,
        why: 'Facts can change in translation, and only a native speaker reliably catches the wrong level of politeness.' }
    ],
    tryit: {
      task: '<b>Write the request.</b> You must email Mr Sato at client Kawabe Foods: the delivery of their sample boxes moves from 8 January 2027 to 15 January 2027, because of a supplier delay. Write the request you would give the assistant, and the checklist you will use on its English and Japanese drafts.',
      hint: 'Request = facts + reader + goal + tone. Checklist = every name, date and amount, in both languages.',
      solution: '# Model answer\nRequest:\n- Write a short, polite email to Mr Sato, a client at Kawabe Foods.\n- Facts: sample boxes move from 8 January 2027 to 15 January 2027; reason: supplier delay.\n- Goal: apologise briefly and ask him to confirm the new date by Friday.\n- Tone: formal business English; then a Japanese version in keigo.\nChecklist (EN and JP):\n- Name and title: Mr Sato / 佐藤様\n- Old date 8 Jan 2027 / 2027年1月8日, new date 15 Jan 2027 / 2027年1月15日\n- Reason and deadline are the same in both\n- A native speaker reads the Japanese before sending',
      lang: 'notes'
    }
  },

  'summarise-meetings': {
    quiz: [
      { q: 'Which three sections should a meeting summary have?',
        o: ['Who came, how long it took, what was said', 'Decisions, action items with owner and date, open questions', 'Good news, bad news, other', 'A word-for-word transcript'], a: 1,
        why: 'This shape tells readers what changed, who does what by when, and what is still undecided.' },
      { q: 'The summary says “Dev sends the cost sheet by Friday”, but nobody said that. What should Aiko write?',
        o: ['Keep it: Dev usually does that work', 'Delete the task completely', 'Send the cost sheet · owner: TBD · date: TBD, and ask in the send-out', 'Give the task to herself to be safe'], a: 2,
        why: 'The task was real, but the owner and date were invented. Mark them TBD and settle them openly.' },
      { q: 'Of the 4 summary items, how many could be traced to the transcript as written?',
        o: ['3', '4', '2', '1'], a: 0,
        why: 'The decision, Aiko’s booking and the open question were all said. The cost-sheet owner and date were not.' },
      { q: 'You get a summary of a 50-page contract. What is the safe way to use it?',
        o: ['Act on the summary; that is what it is for', 'Ignore it and read nothing', 'Ask for a shorter summary', 'Ask for page numbers, then read the pages behind anything you will act on'], a: 3,
        why: 'Summaries can drop conditions or exceptions. Page numbers let you check the parts that matter.' }
    ],
    tryit: {
      task: '<b>Check this summary.</b> Transcript: “Ito: Let’s move the launch to March. · Ana: OK. I’ll update the plan by Monday. · Ito: We still need a price for the big box. · Ana: Maybe someone from sales knows.” Summary: “Decision: launch in March. Actions: Ana updates the plan by Monday; Ken from sales sets the big-box price by Wednesday.” What do you change?',
      hint: 'Trace each line of the summary to a line in the transcript. Look for names and dates nobody said.',
      solution: '# Model answer\n- Decision: launch in March. ✓ (Ito, Ana)\n- Action: Ana updates the plan by Monday. ✓ (Ana)\n- “Ken sets the big-box price by Wednesday” ✗: nobody named Ken or a date.\n  Change to: Big-box price · owner: TBD (someone in sales) · date: TBD.\n- Add an open question: who in sales owns the price?\n- Send it today and ask: “Anything wrong or missing?”',
      lang: 'notes'
    }
  },

  'spreadsheet-analysis': {
    quiz: [
      { q: 'In the chat, the assistant said East earned ¥171,000. The SUMIFS in the sheet gave ¥176,400. Which do you trust?',
        o: ['The chat answer, because it explained its reasoning', 'The average of the two', 'Neither: start again without the sheet', 'The sheet, after a hand check of a row; then find why the chat was off'], a: 3,
        why: 'The formula runs on the real data every time. The prose number was a one-off guess that used the old November price.' },
      { q: 'Why describe the columns before asking anything?',
        o: ['So the assistant knows what one row means and the unit of each column', 'It makes the file smaller', 'The sheet will not open without it', 'To hide the data from the assistant'], a: 0,
        why: 'Units and row meaning stop mix-ups such as packs vs yen or monthly vs total.' },
      { q: 'North 121,500 + East 176,400 + West 93,300 = 391,200, the sum of column E. What does this check show?',
        o: ['The prices are correct', 'Every row is counted once: the parts reconcile to the whole', 'Sales will grow next month', 'The formula is the fastest one'], a: 1,
        why: 'Reconciling proves no row was lost or double-counted. It does not prove the inputs are right; the sample check helps there.' },
      { q: 'West went from ¥40,500 to ¥52,800. What is its growth, rounded?',
        o: ['+12%', '+23%', '+30%', '+52%'], a: 2,
        why: '(52,800 − 40,500) ÷ 40,500 = 0.304, about +30%, the highest of the three regions.' }
    ],
    tryit: {
      task: '<b>Plan the analysis.</b> You have a sheet of 400 expense rows with columns Date, Team, Category, Amount (¥). Your manager wants travel cost per team for the last quarter. Write what you tell the assistant, and how you will check the result.',
      hint: 'Describe columns and units, ask for a formula or pivot, then hand-check and reconcile.',
      solution: '# Model answer\nTell the assistant:\n- One row = one expense. Date = day paid; Team = team name; Category = type of cost; Amount = yen incl. tax.\n- “Write a SUMIFS that totals Amount where Category = Travel and Date is in Oct–Dec, per Team.”\nCheck:\n- Put the formula in the sheet; do not copy numbers from the chat.\n- Recompute one team by hand with a filter.\n- Team totals must add up to the total travel cost for the quarter.\n- Remove names or personal details before sharing any rows.',
      lang: 'notes'
    }
  }
});
