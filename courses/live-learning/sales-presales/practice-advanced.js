/* Sales & Pre-sales for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Advanced lessons.
 * Numbers match the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "objections": {
    quiz: [
      { q: "The buyer says “It’s too expensive.” What is the best <b>first</b> move after listening?",
        o: ["Offer 20% off", "Acknowledge the concern, then ask “compared with what?”", "Explain that your product is the best", "Move on to the next agenda item"], a: 1,
        why: "Acknowledging lowers the tension; clarifying finds the real comparison, which is what you must answer." },
      { q: "Building in-house needs 2 engineers for 3 months at ¥900,000 a month each. What does it cost?",
        o: ["¥2.7M", "¥3.6M", "¥7.2M", "¥5.4M"], a: 3,
        why: "2 × 3 × ¥900,000 = ¥5,400,000, against ¥2.64M to buy." },
      { q: "Why is a quick discount a weak reply?",
        o: ["It suggests the first price was not real, so the buyer pushes for more", "Discounts are illegal", "It always loses money", "Finance teams dislike round numbers"], a: 0,
        why: "A discount before you understand the concern teaches the buyer that pushing works, and may not even address the real issue." },
      { q: "The manual work costs ¥720,000 a month and the project costs ¥2,640,000. Roughly when does it pay back?",
        o: ["In about 1 month", "In about 12 months", "In about 3.7 months", "Never"], a: 2,
        why: "¥2,640,000 ÷ ¥720,000 ≈ 3.7 months. The cost of doing nothing makes the price easier to judge." }
    ],
    tryit: {
      task: "<b>Handle the objection.</b> An IT manager says: “We could build this ourselves.” Write your reply using the five steps: listen, acknowledge, clarify, respond, confirm.",
      hint: "Acknowledge their team’s skill. Clarify what “build it” would involve: people, months, and who maintains it later.",
      solution: "# Model answer\n- Listen: let them finish; note the reasons\n- Acknowledge: “Your team clearly could, and it is a fair option.”\n- Clarify: “How many people and months would it take, and who would maintain it?”\n- Respond: compare build cost plus yearly upkeep with our price; mention time to value\n- Confirm: “Does that comparison look fair to you?”",
      lang: "notes"
    }
  },

  "commercial-models": {
    quiz: [
      { q: "Under <b>time and materials</b>, who carries the risk if the work grows?",
        o: ["The vendor", "Nobody", "The customer", "The SIer only"], a: 2,
        why: "The customer pays for the hours actually worked, so overruns raise their bill." },
      { q: "A fixed price is 33 days × ¥80,000 plus a 15% risk margin. What is the price?",
        o: ["¥3,036,000", "¥2,640,000", "¥3,200,000", "¥3,450,000"], a: 0,
        why: "33 × ¥80,000 = ¥2,640,000 × 1.15 = ¥3,036,000." },
      { q: "The fixed-price job takes 40 days at ¥80,000 cost per day. What happens to the vendor?",
        o: ["Profit of ¥164,000", "Break-even", "Loss of ¥560,000", "Loss of ¥164,000"], a: 3,
        why: "Cost 40 × ¥80,000 = ¥3,200,000 against a price of ¥3,036,000: a loss of ¥164,000." },
      { q: "Subscription: ¥0.5M setup + ¥90,000 a month. Licence: ¥2.0M + ¥0.4M a year. Which is cheaper over 3 years?",
        o: ["Subscription, ¥3.74M", "Licence, ¥3.2M", "They are equal", "Subscription, ¥1.58M"], a: 1,
        why: "Subscription: 0.5 + 1.08 × 3 = ¥3.74M. Licence: 2.0 + 0.4 × 3 = ¥3.2M. The cheaper start is not cheaper over 3 years." }
    ],
    tryit: {
      task: "<b>Recommend a model.</b> A customer wants a new mobile app but cannot yet say which features they need. They ask for a fixed price. What do you recommend, and why?",
      hint: "Which model fits an unclear scope? Is there a way to reach a fixed price later?",
      solution: "# Model answer\n- Recommend a short paid discovery phase (T&M or small fixed fee)\n- Output: a feature list, designs and an estimate with assumptions\n- Then offer a fixed price for the defined first release\n- Agree a change-request process for new features\n- Why: a fixed price on an unclear scope would need a large risk margin or lead to disputes",
      lang: "notes"
    }
  },

  "rfp": {
    quiz: [
      { q: "What should you decide <b>before</b> writing an RFP answer?",
        o: ["Bid or no bid", "The font", "The discount", "Which requirements to skip silently"], a: 0,
        why: "Answering takes days. A bid/no-bid check makes sure you spend that effort where you can win." },
      { q: "Weights 3, 2, 3, 2 and scores 4, 2, 3, 4 (each 0–5). What is the total?",
        o: ["13", "29", "33", "50"], a: 2,
        why: "3×4 + 2×2 + 3×3 + 2×4 = 12 + 4 + 9 + 8 = 33 of a possible 50 (66%)." },
      { q: "What is a <b>compliance matrix</b>?",
        o: ["A list of your company’s certifications", "A table with every requirement and your answer: comply, partial or not comply", "The price table", "A risk register"], a: 1,
        why: "Evaluators score row by row, so every requirement needs its own clear answer." },
      { q: "You meet a requirement only partly. What do you write?",
        o: ["“Comply”, and fix it later", "Nothing", "“Not comply” with no comment", "“Partial”, what works today and how and when the gap is covered"], a: 3,
        why: "An honest partial with a plan scores better over time than a false comply that becomes a broken contract promise." }
    ],
    tryit: {
      task: "<b>Bid or no bid?</b> A bank’s RFP has 60 requirements. You meet 40 fully, 12 partly and 8 not at all. The bank already uses a rival and wrote the RFP with them. Score it and decide.",
      hint: "Use the four questions: fit, relationship, price to win, value versus effort. Is the rival’s position a warning sign?",
      solution: "# Model answer\n- Fit: 40 of 60 full (67%) with 8 gaps: score 2 of 5\n- Relationship: rival helped write it: 1 of 5\n- Price to win: unclear: 2 of 5\n- Value vs effort: large effort, low odds: 2 of 5\n- Weighted (3,2,3,2): 6 + 2 + 6 + 4 = 18 of 50 = 36%: no bid\n- Reply politely, ask to be invited to the next RFI",
      lang: "notes"
    }
  }
});
