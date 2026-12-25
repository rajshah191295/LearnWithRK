/* Sales & Pre-sales for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Foundations lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "presales-role": {
    quiz: [
      { q: "In a typical deal team, who owns the <b>technical win</b>?",
        o: ["The account executive", "The pre-sales (solutions) engineer", "The customer’s budget holder", "The delivery project manager"], a: 1,
        why: "The SE proves the solution fits the customer’s needs. The AE owns the relationship, the deal and the price." },
      { q: "A quarter has 10 proposals and 4 wins. What is the win rate from proposal?",
        o: ["4%", "10%", "25%", "40%"], a: 3,
        why: "Win rate = won ÷ proposals = 4 ÷ 10 = 40%. Always say which stage you measure from: from all 200 leads it is only 2%." },
      { q: "Of 200 leads, only 60 become qualified. What does that mean?",
        o: ["The funnel is normal: every stage loses deals", "Marketing has failed and must be replaced", "The SE should demo all 200 leads anyway", "The numbers must be wrong"], a: 0,
        why: "Every stage of a funnel loses deals. Qualification exists so the team spends its time on the deals it can win." },
      { q: "A customer asks if the product supports a feature you are not sure about. What is the best answer?",
        o: ["“Yes, of course”, then check later", "“No”, to be safe", "“I don’t know yet. I’ll check and reply by Thursday.”", "Change the subject to a feature you know well"], a: 2,
        why: "Honest uncertainty with a follow-up date builds trust. A wrong “yes” becomes a broken promise; a wrong “no” may lose a deal you could win." }
    ],
    tryit: {
      task: "<b>Map the deal team.</b> You are the new SE on a deal to sell a reporting tool to a logistics company. List who is on your side and who is on the customer side, and write one line on what each person cares about most.",
      hint: "Your side: the AE and you. Customer side: think of the buyer, the users, IT and whoever holds the budget.",
      solution: "# Model answer\nOur side\n- AE: the deal, the price, the close date\n- SE (me): the technical fit and an honest scope\nCustomer side\n- Buyer / project owner: solving the problem on time\n- Users: less manual work, easy to learn\n- IT: security, integration, who supports it\n- Budget holder: cost versus value, risk",
      lang: "notes"
    }
  },

  "discovery": {
    quiz: [
      { q: "Which question is the best <b>open</b> discovery question?",
        o: ["“Do you use Excel?”", "“Would you like to see our dashboard?”", "“Walk me through what happens when an invoice arrives.”", "“Is speed important to you?”"], a: 2,
        why: "An open question cannot be answered with yes or no, so the customer describes their real process and pains." },
      { q: "Kitora types 2,400 invoices a month at 6 minutes each. How many hours a month is that?",
        o: ["240 hours", "40 hours", "144 hours", "400 hours"], a: 0,
        why: "2,400 × 6 = 14,400 minutes ÷ 60 = 240 hours, about 1.5 people doing only this." },
      { q: "What is the right order for digging into a problem?",
        o: ["Outcome, impact, problem, situation", "Problem, outcome, price, situation", "Impact, situation, outcome, problem", "Situation, problem, impact, outcome"], a: 3,
        why: "Start with how it works today, then what goes wrong, then what it costs, and finally what good would look like." },
      { q: "Why play back what you heard at the end of the call?",
        o: ["To fill the remaining time", "So the customer can confirm or correct your understanding now", "To show you took notes", "Because it is required by law"], a: 1,
        why: "If you misunderstood, it is far cheaper to learn it now than after you have built a demo on the wrong problem." }
    ],
    tryit: {
      task: "<b>Plan a discovery call.</b> A hotel chain says “our booking system is slow”. Write five questions you would ask, from situation to outcome, and at least one that turns the pain into a number.",
      hint: "Situation (how it works today), problem (what goes wrong, how often), impact (what it costs), outcome (what good looks like). Ask “how many” or “how long”.",
      solution: "# Model answer\n- Situation: “Walk me through a booking from search to confirmation.”\n- Problem: “Where does it feel slow, and how often?”\n- Quantify: “How many bookings a day drop out at that step?”\n- Impact: “What is a lost booking worth on average?”\n- Outcome: “If this worked well, what would you see in three months?”",
      lang: "notes"
    }
  },

  "qualification": {
    quiz: [
      { q: "What does <b>BANT</b> stand for?",
        o: ["Budget, Authority, Need, Timing", "Buyer, Agreement, Network, Terms", "Benefit, Advantage, Need, Trust", "Budget, Audit, Negotiation, Timeline"], a: 0,
        why: "Budget, Authority, Need and Timing: a quick first check of whether a lead is worth deeper work." },
      { q: "Hoshimi scores 2, 2, 2, 1 on the four BANT questions (each 0–2). With a bar of 6, what do you do?",
        o: ["Nurture: 7 is too low", "Drop it: timing is not 2", "Pursue: 7 of 8 is above the bar", "Ask for a bigger budget first"], a: 2,
        why: "2 + 2 + 2 + 1 = 7 of 8, which passes the bar of 6, so it gets a demo and proof." },
      { q: "In MEDDICC, who is the <b>champion</b>?",
        o: ["The competitor you must beat", "Someone inside the customer who wants your solution and helps you through their process", "The person who signs the contract", "The best SE on your team"], a: 1,
        why: "A champion sells for you internally. The economic buyer is the one who approves the spending; they may be different people." },
      { q: "A lead has a real need but no budget yet. What is usually best?",
        o: ["Give it a full proof of concept to create budget", "Drop it from the CRM", "Offer a 50% discount", "Nurture it and check again later, without spending PoC time"], a: 3,
        why: "“No budget” often means “no budget yet”. Stay in touch, but spend scarce SE time where a decision can happen." }
    ],
    tryit: {
      task: "<b>Score a lead.</b> A city museum wants a ticketing system. The director attended and can sign; there is ¥3M in next year’s plan; their current system breaks at weekends; they want it “sometime”. Score it with BANT (0–2 each) and decide.",
      hint: "Score each letter: Budget, Authority, Need, Timing. Is “sometime” a yes or unclear? Compare the total with a bar of 6.",
      solution: "# Model answer\n- Budget: 2 (¥3M planned)\n- Authority: 2 (director can sign)\n- Need: 2 (system breaks at weekends)\n- Timing: 1 (“sometime” is unclear)\n- Total 7 of 8: pursue, and ask what date the budget becomes available",
      lang: "notes"
    }
  },

  "value-ladder": {
    quiz: [
      { q: "Which statement is a <b>benefit</b>, not a feature?",
        o: ["Has automatic retry", "Supports single sign-on", "Written in Go", "Your team no longer gets woken up by failed night jobs"], a: 3,
        why: "A benefit says what changes for the people. The other three describe what the product is or has." },
      { q: "8 call-outs a month × 3 hours × ¥6,000 per hour is worth how much a month?",
        o: ["¥48,000", "¥144,000", "¥180,000", "¥240,000"], a: 1,
        why: "8 × 3 = 24 hours × ¥6,000 = ¥144,000 a month." },
      { q: "Why use the customer’s own numbers in a value case?",
        o: ["They are always larger", "It saves you research time", "They trust them and can defend them internally", "Vendor numbers are not allowed"], a: 2,
        why: "A champion must defend the case to finance. Numbers from their own logs and rates survive that review." },
      { q: "You can show ¥2.9M a year from their data, or ¥20M from an “industry average”. Which should lead?",
        o: ["¥2.9M, because they trust it", "¥20M, because bigger wins", "Neither: never show numbers", "Average the two"], a: 0,
        why: "A modest number they believe is worth more than a big one they doubt, and it keeps your credibility for the rest of the deal." }
    ],
    tryit: {
      task: "<b>Climb the ladder.</b> Your product has “automatic invoice matching”. A customer told you they match 1,000 invoices a month by hand, at 4 minutes each, with staff costing ¥3,000 an hour. Write the feature, the benefit and the value per month.",
      hint: "Value = hours saved × cost per hour. Turn minutes into hours first.",
      solution: "# Model answer\n- Feature: automatic invoice matching\n- Benefit: staff stop matching invoices by hand\n- Value: 1,000 × 4 min = 4,000 min ≈ 66.7 h a month\n  66.7 h × ¥3,000 ≈ ¥200,000 a month (about ¥2.4M a year)\n- Say: “so that your team spends those hours on exceptions”",
      lang: "notes"
    }
  }
});
