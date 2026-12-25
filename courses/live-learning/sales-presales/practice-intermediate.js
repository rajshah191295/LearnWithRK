/* Sales & Pre-sales for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Intermediate lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "demo-story": {
    quiz: [
      { q: "What does <b>tell, show, tell</b> mean in a demo?",
        o: ["Tell a joke, show the product, tell the price", "Tell back their pain, show the moments that fix it, tell what it is worth", "Tell the roadmap, show slides, tell references", "Tell the agenda, show every feature, tell the next meeting date"], a: 1,
        why: "It ties the demo to discovery: the pain first, then only the moments that fix it, then the value." },
      { q: "In the lesson, 12 features fill 30 minutes. How long does each get?",
        o: ["2 minutes", "3 minutes", "5 minutes", "2.5 minutes"], a: 3,
        why: "30 ÷ 12 = 2.5 minutes each: too little to connect any of them to a real pain." },
      { q: "Why open on the finished result?",
        o: ["The buyer sees the outcome first and then watches how to get there", "It hides missing features", "It makes the demo shorter", "It avoids questions"], a: 0,
        why: "Starting with the end gives the audience the “why” before the “how”, so every click that follows has a purpose." },
      { q: "The live system crashes in the demo. What is best?",
        o: ["Keep clicking until it works", "End the meeting", "Say so calmly and switch to the backup recording", "Blame the customer’s network"], a: 2,
        why: "A calm switch to a prepared recording keeps the story going, and shows how you behave when things go wrong." }
    ],
    tryit: {
      task: "<b>Plan a 30-minute demo.</b> Discovery found three pains at a clinic: double bookings, no-shows, and staff phoning patients to confirm. Write the agenda with minutes for each part, using tell, show, tell.",
      hint: "Open with their pains, then one moment per pain, then the value and questions. Check the minutes add up to 30.",
      solution: "# Model answer\n- 3 min  Tell: the three pains in their words\n- 6 min  Show: booking screen blocks double bookings\n- 6 min  Show: automatic reminder cuts no-shows\n- 6 min  Show: patients confirm by message, no calls\n- 4 min  Tell: hours saved and fewer empty slots\n- 5 min  Questions and next step\n- Total: 30 minutes",
      lang: "notes"
    }
  },

  "poc": {
    quiz: [
      { q: "What must be agreed <b>before</b> a PoC starts?",
        o: ["Only the start date", "The final contract price", "Measurable success criteria, a timebox, people, data and what happens if it passes", "Nothing: keep it flexible"], a: 2,
        why: "Written criteria and a timebox stop drift, and agreeing the next step makes the decision easy when it passes." },
      { q: "A PoC with no end date runs 8 weeks at 15 SE hours a week. How many hours is that?",
        o: ["120 hours", "23 hours", "60 hours", "150 hours"], a: 0,
        why: "8 × 15 = 120 hours of free work, often with no decision at the end." },
      { q: "The target is ≥ 95% of fields read correctly. The result is 97%. What is the status?",
        o: ["Fail", "Partial", "Cannot say", "Pass"], a: 3,
        why: "97% meets the written target of at least 95%, so the criterion passes. Show the evidence with it." },
      { q: "One criterion fails because a field mapping is missing. What should you do?",
        o: ["Leave it out of the report", "Report it with the cause, a fix plan and a retest date", "Change the target so it passes", "Ask for more weeks without a plan"], a: 1,
        why: "Honest reporting with a plan keeps trust. Quietly moving the target destroys it." }
    ],
    tryit: {
      task: "<b>Write PoC rules.</b> A retailer wants to test your demand-forecasting tool on their sales data. Write three measurable success criteria, a timebox and the agreed next step.",
      hint: "Each criterion needs a number and a way to measure it. Think accuracy, speed and fit with their systems.",
      solution: "# Model answer\n- Criterion 1: forecast error below 15% on last year’s top 50 products\n- Criterion 2: weekly forecast for all stores runs in under 1 hour\n- Criterion 3: results load into their planning system without manual steps\n- Timebox: 3 weeks, their analyst + our SE, a copy of 2 years of sales data\n- If all pass: proposal and pricing meeting within one week",
      lang: "notes"
    }
  },

  "estimate": {
    quiz: [
      { q: "What is the PERT expected value for O = 4, M = 7, P = 16?",
        o: ["8", "7", "9", "9.5"], a: 0,
        why: "(4 + 4 × 7 + 16) ÷ 6 = (4 + 28 + 16) ÷ 6 = 48 ÷ 6 = 8." },
      { q: "Why is the PERT total (24) higher than the sum of the most-likely values (22)?",
        o: ["A rounding error", "PERT always adds 10%", "Pessimistic values are further from M than optimistic ones, so they pull the average up", "Testing is included"], a: 2,
        why: "Real tasks overrun more than they underrun. The long pessimistic tail shows up in the expected value." },
      { q: "What is <b>contingency</b> in an estimate?",
        o: ["Hidden profit", "Extra effort set aside for known risks", "The sales commission", "Time for holidays"], a: 1,
        why: "Contingency covers known risks. It should be visible and explained, not a secret padding." },
      { q: "Sales asks for “one number” in a meeting. What is best?",
        o: ["Say “about a month” to be helpful", "Refuse to answer", "Give the lowest possible number", "Give a range with the main assumption, and promise a broken-down estimate by a date"], a: 3,
        why: "A range with an assumption is honest and still useful. A quick single number tends to become a promise." }
    ],
    tryit: {
      task: "<b>Estimate a small project.</b> Three tasks, in person-days (O / M / P): login screen 2 / 3 / 7, report page 3 / 5 / 10, data import 4 / 6 / 14. Compute each PERT value, the total, then add 3 days of testing and 10% contingency.",
      hint: "PERT = (O + 4M + P) ÷ 6 for each row. Add the rows, add testing, then add 10% of that subtotal.",
      solution: "# Model answer\n- Login: (2 + 12 + 7) ÷ 6 = 3.5\n- Report: (3 + 20 + 10) ÷ 6 = 5.5\n- Import: (4 + 24 + 14) ÷ 6 = 7\n- PERT total = 16; + 3 testing = 19\n- Contingency 10% = 1.9 → about 21 person-days\n- Range: 9 + 3 = 12 (all optimistic) to 31 + 3 = 34 (all pessimistic)",
      lang: "notes"
    }
  },

  "proposal": {
    quiz: [
      { q: "What belongs in the <b>executive summary</b>?",
        o: ["The vendor’s company history", "Every technical detail", "Only the price", "The problem, solution, value and price, briefly"], a: 3,
        why: "Busy readers, like the budget holder, may read only page one. It must carry the whole case in half a page." },
      { q: "Why list items that are <b>out of scope</b>?",
        o: ["To look thorough", "To stop later surprises and make change requests fair", "Lawyers require a list of 10", "To raise the price"], a: 1,
        why: "People fill gaps with hopes. “Out” makes expectations explicit for both sides." },
      { q: "The summary says ¥2,460,000 and the price page says ¥2,640,000. What is the risk?",
        o: ["None, readers ignore numbers", "The lower price becomes binding by law everywhere", "The customer doubts every other number too", "It speeds up approval"], a: 2,
        why: "A mismatch looks careless and costs trust. Check every number in every place before sending." },
      { q: "Who usually reads the solution and scope sections most closely?",
        o: ["The customer’s IT lead", "The CFO", "The receptionist", "Your own AE"], a: 0,
        why: "IT checks how it works, how secure it is and who maintains it. Finance reads the summary and price." }
    ],
    tryit: {
      task: "<b>Write an executive summary.</b> In five lines or fewer, summarise a proposal for Kitora: 240 hours a month spent typing invoices; your tool reads and posts them; estimate 33 person-days; price ¥2,640,000; next step is a kick-off in April.",
      hint: "Problem, solution, value (with a number), price, next step: one line each.",
      solution: "# Model answer\n- Problem: Kitora spends 240 hours a month typing invoices by hand.\n- Solution: our tool reads each invoice and posts it to your ERP.\n- Value: frees about 1.5 people for checking and exceptions.\n- Price: ¥2,640,000 for setup (33 person-days).\n- Next step: approve by March to kick off in April.",
      lang: "notes"
    }
  }
});
