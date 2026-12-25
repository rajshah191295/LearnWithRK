/* AI for Everyday Work track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match realworld.js (hours 44 → 23, price ¥12.0M = 1,200万円 over 24 weeks, report 470 → 440 kg, team of 14). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'client-proposal': {
    quiz: [
      {
        q: 'In the Kawabe Foods proposal, which part did the assistant <b>not</b> fill in?',
        o: ['The six-section outline', 'The summary of public research', 'The price and the dates', 'The first draft of “Our approach”'],
        a: 2,
        why: 'Price, scope and dates commit the company, so the draft left marked gaps and Ken, the account lead, set them. The assistant did the outline, research summary and first draft.'
      },
      {
        q: 'Research found the claim “Rivals cut waste by 40%” with no source. What did the team do?',
        o: [
          'Removed it',
          'Kept it, because the assistant sounded sure',
          'Kept it but changed it to “about 40%”',
          'Moved it to a footnote'
        ],
        a: 0,
        why: 'Every fact needs a source someone has opened. A claim with no source is not softened or hidden: it is removed.'
      },
      {
        q: 'The English version says ¥12.0M. What must the Japanese version say?',
        o: ['120万円', '12,000万円', '1.2億円', '1,200万円'],
        a: 3,
        why: '¥12.0M is 12,000,000 yen, which is 1,200万円. Checking that numbers match in both languages is part of the language gate.'
      },
      {
        q: 'Work fell from 44 to 23 hours. Which task took <b>more</b> time than before?',
        o: ['First draft', 'Review gates', 'Research', 'JP / EN versions'],
        a: 1,
        why: 'Review rose from 4 to 5 hours: drafting gets faster, so checking matters more. Price and scope stayed at 6 hours because people own it.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your manager asks you to use an assistant to write a proposal for a new client by Friday. List what you would give the assistant, what you would keep out, which parts people must write or sign, and your review gates.',
      hint: 'Sort the work into “first pass” (outline, research, draft) and “promises” (price, dates, scope, client facts). Then ask: which data is cleared for the tool?',
      solution: '# Model answer\nGive the assistant\n- The client brief, our standard outline, public facts\n- Notes with names and figures removed\nKeep out\n- Client internal files not cleared for the tool, our price list, other clients’ work\nPeople write or sign\n- Price, scope, dates, team names, every commitment\n- Client facts checked against their brief\nDraft prompt\n- “Leave [PRICE] and [DATES] as gaps; mark anything unsure with [CHECK]”\nReview gates\n- 1 facts and sources (analyst) · 2 price and commitments (manager) · 3 language and tone, both languages (fluent reviewer)',
      lang: 'notes'
    }
  },

  'mistake-caught': {
    quiz: [
      {
        q: 'Why did the draft say 470 kg instead of 440 kg?',
        o: [
          'The assistant rounded each store up',
          'The export had a repeated 30 kg subtotal row that was added again',
          'Store C was missing from the data',
          'The baseline was wrong'
        ],
        a: 1,
        why: '440 + 30 = 470: a week-13 subtotal row was in the export twice. Recomputing from the source showed the gap; reading the draft did not.'
      },
      {
        q: 'The assistant gave a study title for “30% of retail food is wasted”, but nobody could find it. What is the right move?',
        o: [
          'Keep the line: a named study sounds credible',
          'Ask the assistant again until it gives a link',
          'Change 30% to “about a third”',
          'Remove the line, or replace it with a figure from a source you have opened'
        ],
        a: 3,
        why: 'An assistant can name sources that do not exist. A statistic stays only if someone has opened the source and seen the number there.'
      },
      {
        q: 'After fixing the total, what is the corrected cut against the 2,000 kg baseline?',
        o: ['22%', '24%', '30%', '47%'],
        a: 0,
        why: '440 ÷ 2,000 = 22%. The draft’s 24% came from the wrong total (470 ÷ 2,000 = 23.5%, rounded).'
      },
      {
        q: 'Which question fits a <b>blameless</b> review?',
        o: [
          'Who sent the wrong file?',
          'Should we stop using the assistant?',
          'What in our data, prompt or template let this through?',
          'How do we make sure Dev is more careful?'
        ],
        a: 2,
        why: 'Blameless reviews look for gaps in the process: here a repeated row, a loose prompt and no check step. Fixing those stops the next mistake.'
      }
    ],
    tryit: {
      task: '<b>Check it.</b> An AI-drafted line in your monthly report says: “Sales rose 18% to ¥5.9M in March, the best month since 2019 (Retail Trends Survey).” Last month’s sales were ¥5.0M. Write the checks you would run before sending it.',
      hint: 'Recompute the percentage from the two numbers. Then ask where each other claim came from: “best since 2019” and the survey.',
      solution: '# Model answer\n1. Recompute: (5.9 − 5.0) ÷ 5.0 = 18%. The figure is right; check ¥5.9M and ¥5.0M against the sales system.\n2. “Best month since 2019”: look at the monthly history yourself; if you cannot confirm it, delete it.\n3. “Retail Trends Survey”: open the source. If it cannot be found or does not say this, remove the citation.\n4. Dates: is March the right month for this report?\n5. Ask a second person to sign the numbers, and add these checks to the report template.',
      lang: 'notes'
    }
  },

  'team-guidelines': {
    quiz: [
      {
        q: 'In the team guidelines, what decides whether data may go into an AI tool?',
        o: [
          'Which tool is the newest',
          'Whether the person is senior',
          'How long the document is',
          'The data class: Public, Internal, Confidential or Restricted'
        ],
        a: 3,
        why: 'The class of the data decides, together with whether the tool is approved. Tools change; data classes stay.'
      },
      {
        q: 'A teammate wants to paste a client’s files into the company’s approved assistant. Which list does that fall on?',
        o: ['Allowed', 'Ask first', 'Never', 'Not covered'],
        a: 1,
        why: 'Client files are Confidential: ask first, and use them only in an approved tool when the client contract allows it.'
      },
      {
        q: 'Why is a total ban on AI usually a weak policy?',
        o: [
          'People tend to use personal accounts quietly, which is riskier',
          'Bans are not allowed by law',
          'AI tools never make mistakes',
          'It makes the policy too short'
        ],
        a: 0,
        why: 'A ban pushes use out of sight. Clear lists, approved tools and an easy way to ask lower the real risk.'
      },
      {
        q: 'How did the team keep the guidelines up to date?',
        o: [
          'Only when a mistake happens',
          'When a new tool is released',
          'A review every quarter, plus blameless reporting and a help channel',
          'Never: rules should stay fixed'
        ],
        a: 2,
        why: 'Tools, contracts and laws change, so the page has a fixed quarterly review. Reports and questions show what to change.'
      }
    ],
    tryit: {
      task: '<b>Write it.</b> Draft a one-page set of AI rules for a team of 8 that writes reports for clients. Include data classes, the three lists, who owns the output, disclosure, and how the page stays current.',
      hint: 'Start with four data classes and one example each. Then write three short lists. Keep every rule to one line.',
      solution: '# Model answer: Team AI guidelines (v1)\nData classes\n- Public (website) · Internal (plans, own notes) · Confidential (client files, prices) · Restricted (personal data, health, My Number)\nAllowed\n- Public and internal data in approved tools: drafting, summarising, outlines\nAsk first\n- Client files (approved tool + contract allows) · automated messages to customers · any new tool\nNever\n- Restricted data · passwords and keys · client work in personal accounts\nResponsibility\n- You own what you send · a second person signs client numbers · AI never decides about people alone\nDisclosure\n- Follow each client contract; when unsure, say how the assistant helped\nKeep it alive\n- 1-hour onboarding · help channel · blameless reporting · review every quarter (owner: team lead)',
      lang: 'notes'
    }
  }
});
