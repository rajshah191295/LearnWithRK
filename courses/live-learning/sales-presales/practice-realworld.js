/* Sales & Pre-sales for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "japan-enterprise": {
    quiz: [
      { q: "What is <b>nemawashi</b>?",
        o: ["A contract type", "A discount for long contracts", "The final acceptance test", "Talking to each stakeholder informally before a decision, to build agreement"], a: 3,
        why: "Nemawashi builds consensus one by one, so the formal meeting usually confirms a decision rather than debating it." },
      { q: "Who usually writes the <b>ringi-sho</b> (approval request)?",
        o: ["The vendor’s SE", "The champion inside the customer", "The SIer’s lawyer", "The CEO"], a: 1,
        why: "The champion writes it and it goes round managers for review and stamps. The SE helps by giving them the content they need." },
      { q: "Many Japanese firms run an April–March fiscal year. What does that mean for your timing?",
        o: ["Nothing", "Orders only happen in April", "Budgets are often set months before April, so late proposals may wait a year", "You must close by December 31"], a: 2,
        why: "If you miss the budget planning window, money may not be available until the next fiscal year." },
      { q: "Why train the SIer’s engineers?",
        o: ["They will build, integrate and support it, and the customer trusts them", "It is required by law", "To replace the customer’s IT team", "To avoid writing documentation"], a: 0,
        why: "When an SIer sits between vendor and customer, its engineers’ confidence often decides what gets recommended." }
    ],
    tryit: {
      task: "<b>Support the champion.</b> Ms. Aoki at Daikoku Foods must write a ringi-sho to buy your tool. List the materials you would prepare for her, and when you would send them in their April–March year.",
      hint: "What does each approver need to see: value, risk, technical answers, in Japanese? When are budgets set?",
      solution: "# Model answer\n- ROI sheet with Daikoku’s own numbers (Japanese)\n- Risk and mitigation list (security, support, exit)\n- Technical FAQ for IT and the SIer\n- Quotation (見積書) through the SIer\n- Timing: share drafts in autumn, final versions before budget requests in January",
      lang: "notes"
    }
  },

  "deal-at-risk": {
    quiz: [
      { q: "A security team appears in week 10 and asks for a review. What is the best response?",
        o: ["Go around them to the user team", "Meet them quickly, learn what they must check, and answer with evidence", "Ask the AE to offer a discount", "Wait for them to give up"], a: 1,
        why: "Their job is fair. Fast, calm engagement with evidence turns a blocker into an approver." },
      { q: "What is a <b>mutual action plan</b>?",
        o: ["The vendor’s internal forecast", "A legal contract", "A marketing plan", "A shared list of tasks, owners and dates on both sides leading to the decision"], a: 3,
        why: "Both companies see the same steps and dates, so the close is planned together rather than hoped for." },
      { q: "The questionnaire has 120 questions: 112 answered yes. How many need an explanation?",
        o: ["8", "2", "12", "20"], a: 0,
        why: "120 − 112 = 8. Explain those honestly; a page of “yes” with no detail raises doubts." },
      { q: "What question in discovery would have prevented the surprise?",
        o: ["“What is your budget?”", "“Do you like our logo?”", "“Who else must approve this?”", "“Can we start tomorrow?”"], a: 2,
        why: "Mapping every approver early finds security, legal and procurement before they appear in the last weeks." }
    ],
    tryit: {
      task: "<b>Draft a mutual action plan.</b> Legal at a customer just asked to review your contract terms, two weeks before the planned signing. Write five rows: task, owner (us / them / both) and week.",
      hint: "Start from the new signing date and work back. Include a meeting, document exchange, review, sign-off and signature.",
      solution: "# Model answer\n- Week 1: call with their legal team to list concerns (both)\n- Week 1: send standard terms and a data-processing summary (us)\n- Week 2: legal review and marked-up draft (them)\n- Week 3: agree changes in one meeting (both)\n- Week 4: final approval and signature (them)\n- Update the forecast: signing moves two weeks",
      lang: "notes"
    }
  },

  "handover": {
    quiz: [
      { q: "What usually goes wrong in a weak sales-to-delivery handover?",
        o: ["Too much documentation", "Delivery starts too early", "Promises made in demos or emails never reach the contract or the team", "The customer is too happy"], a: 2,
        why: "Delivery only knows what reaches them. Unwritten promises turn into disappointment at go-live." },
      { q: "Which item is <b>not</b> part of a good handover pack?",
        o: ["The SE’s commission amount", "Scope as signed", "Every promise made", "Open risks and key people"], a: 0,
        why: "The pack carries scope, promises, assumptions, risks and people. Internal pay details do not belong in it." },
      { q: "A promised monthly report is not in the contract. It needs 4 days at ¥80,000. What is the change request worth?",
        o: ["¥80,000", "¥240,000", "¥400,000", "¥320,000"], a: 3,
        why: "4 × ¥80,000 = ¥320,000. Agreeing it now, as a change request or a clear “no”, avoids a fight at go-live." },
      { q: "What is a <b>warm handover</b>?",
        o: ["Sending the contract by email", "The SE joins the kick-off so the customer hears one story from both teams", "A handover in summer", "Delivery calls the customer without sales"], a: 1,
        why: "Meeting in person keeps the context, the reasons for buying and the relationship intact." }
    ],
    tryit: {
      task: "<b>Check the promises.</b> Your deal notes list: data import (in contract), user training (in contract), a custom dashboard (said in a demo), weekend support (said in an email). Write what you do with each before handover.",
      hint: "In the contract → plan it. Not in it → agree now: add it formally, or say clearly that it is not included.",
      solution: "# Model answer\n- Data import: in contract → delivery plans it\n- User training: in contract → delivery plans it\n- Custom dashboard: not in contract → offer a change request with estimate and price, or agree it is out\n- Weekend support: not in contract → confirm in writing which support hours apply, or quote an add-on\n- Put all four in the handover pack; SE joins the kick-off",
      lang: "notes"
    }
  }
});
