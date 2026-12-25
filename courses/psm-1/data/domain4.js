/* Domain 4 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d4"] = {
  "id": "d4",
  "number": 4,
  "title": "Artifacts and Commitments",
  "weight": 16,
  "summary": "This domain covers the Product Backlog and the Sprint Backlog, the commitments attached to them (Product Goal and Sprint Goal), refinement, and how progress is tracked. Scrum's artifacts represent work or value and are designed to maximize transparency. Questions test who owns each artifact, who can change it, and what happens when the plan meets reality.",
  "objectives": [
    "Describe the Product Backlog, its ownership and Product Backlog refinement.",
    "Explain the Product Goal and how it relates to the Product Backlog.",
    "Describe the Sprint Backlog and the Sprint Goal, and how scope can change during the Sprint.",
    "Explain how progress toward goals is monitored without replacing empiricism."
  ],
  "tasks": [
    {
      "id": "4.1",
      "title": "Product Backlog and Product Goal",
      "lessons": [
        {
          "id": "4.1.1",
          "skill": "Describe the Product Backlog and the ongoing activity of refinement.",
          "title": "Product Backlog and Refinement",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "The **Product Backlog** is an emergent, ordered list of what is needed to improve the product. It is the **single source of work** undertaken by the Scrum Team. It is never complete: it evolves as the product, the market and the team's understanding change."
            },
            {
              "type": "h",
              "text": "Refinement"
            },
            {
              "type": "p",
              "text": "**Product Backlog refinement** is the act of breaking down and further defining items into smaller, more precise items. It is an **ongoing activity**, not an event, that adds details such as a description, order and size. Attributes often vary with the domain of work."
            },
            {
              "type": "ul",
              "items": [
                "Items that can be Done by the Scrum Team within one Sprint are deemed **ready for selection** in Sprint Planning; they usually reach this state through refinement.",
                "The **Developers who will be doing the work are responsible for the sizing**. The Product Owner may influence them by helping them understand and select trade-offs.",
                "Higher-ordered items are usually clearer and more detailed than lower-ordered ones."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "No fixed refinement rule",
              "text": "Older Scrum Guides suggested refinement take no more than 10% of the Developers' capacity. The 2020 Guide has no such number; the team decides how and when to refine."
            },
            {
              "type": "scenario",
              "situation": "Sprint Planning keeps running over time because the items at the top of the Product Backlog are large and vague.",
              "question": "What should the Scrum Team do?",
              "answer": "Refine the Product Backlog during the Sprint so that upcoming items are small and clear enough to be Done within a Sprint. The Scrum Master can help the Product Owner and Developers find a refinement rhythm that works."
            }
          ],
          "keyTerms": [
            {
              "term": "Product Backlog",
              "def": "An emergent, ordered list of what is needed to improve the product; the single source of work for the Scrum Team."
            },
            {
              "term": "Refinement",
              "def": "The ongoing activity of breaking down and adding detail to Product Backlog items."
            },
            {
              "term": "Ready",
              "def": "An item that can be Done within one Sprint and is clear enough to be selected in Sprint Planning."
            }
          ],
          "examTips": [
            "\"Definition of Ready\" is a team practice, not part of the Scrum Guide.",
            "Refinement is not one of the five events."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "Scrum Glossary (Scrum.org)",
              "url": "https://www.scrum.org/resources/scrum-glossary"
            }
          ]
        },
        {
          "id": "4.1.2",
          "skill": "Explain the Product Goal as the commitment for the Product Backlog.",
          "title": "The Product Goal",
          "minutes": 8,
          "content": [
            {
              "type": "p",
              "text": "The **Product Goal** describes a future state of the product that can serve as a target for the Scrum Team to plan against. It is the **commitment for the Product Backlog**: the Product Backlog emerges to define \"what\" will fulfil the Product Goal."
            },
            {
              "type": "ul",
              "items": [
                "It is the **long-term objective** for the Scrum Team.",
                "The team must fulfil (or abandon) one objective before taking on the next: **one Product Goal at a time**.",
                "It lives inside the Product Backlog; the Product Owner develops it and communicates it explicitly.",
                "Each Sprint Goal should move the product closer to the Product Goal."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Artifact",
                "Commitment",
                "Purpose of the commitment"
              ],
              "rows": [
                [
                  "Product Backlog",
                  "Product Goal",
                  "A long-term target that gives the backlog direction"
                ],
                [
                  "Sprint Backlog",
                  "Sprint Goal",
                  "The single objective for the Sprint"
                ],
                [
                  "Increment",
                  "Definition of Done",
                  "The quality measure that makes an Increment usable"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Commitments exist to reinforce empiricism and the Scrum values for the Scrum Team and its stakeholders. Learn the three artifact–commitment pairs by heart."
            }
          ],
          "keyTerms": [
            {
              "term": "Product Goal",
              "def": "The long-term objective for the Scrum Team; the commitment for the Product Backlog."
            },
            {
              "term": "Commitment",
              "def": "An element attached to each artifact that gives focus and makes progress measurable."
            }
          ],
          "examTips": [
            "Only one Product Goal is active at a time.",
            "If a question asks what gives the Product Backlog direction, the answer is the Product Goal."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            }
          ]
        }
      ]
    },
    {
      "id": "4.2",
      "title": "Sprint Backlog and progress",
      "lessons": [
        {
          "id": "4.2.1",
          "skill": "Describe the Sprint Backlog and the Sprint Goal, and how scope changes during the Sprint.",
          "title": "Sprint Backlog and Sprint Goal",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The **Sprint Backlog** is composed of the Sprint Goal (why), the Product Backlog items selected for the Sprint (what), and an actionable plan for delivering the Increment (how). It is **a plan by and for the Developers** and a highly visible, real-time picture of the work they plan to do. It is updated throughout the Sprint as more is learned."
            },
            {
              "type": "h",
              "text": "The Sprint Goal"
            },
            {
              "type": "ul",
              "items": [
                "It is the **commitment for the Sprint Backlog** and the single objective for the Sprint.",
                "It is created during Sprint Planning and added to the Sprint Backlog.",
                "It gives **flexibility** in terms of the exact work needed to achieve it, and encourages the team to work together rather than on separate initiatives.",
                "If the work turns out to be different than expected, the Developers **collaborate with the Product Owner to negotiate the scope** of the Sprint Backlog without affecting the Sprint Goal."
              ]
            },
            {
              "type": "callout",
              "kind": "definition",
              "title": "Who changes what",
              "text": "Only the Developers change the Sprint Backlog's plan. The Product Owner can discuss scope with them, but cannot add work to the Sprint on their own."
            },
            {
              "type": "scenario",
              "situation": "Mid-Sprint, the Developers discover an item is twice as big as expected. Finishing it all would push out another item needed for the Sprint Goal.",
              "question": "What should they do?",
              "answer": "Talk with the Product Owner and renegotiate scope, for example by delivering a smaller slice of the large item, so that the Sprint Goal is still met. The goal stays fixed; the selected work can flex."
            }
          ],
          "keyTerms": [
            {
              "term": "Sprint Backlog",
              "def": "The Sprint Goal, the selected Product Backlog items and the Developers' plan; owned by the Developers."
            },
            {
              "term": "Scope negotiation",
              "def": "Developers and Product Owner adjusting the selected work during the Sprint while keeping the Sprint Goal."
            }
          ],
          "examTips": [
            "Sprint Goal fixed, Sprint Backlog flexible: this pairing shows up often.",
            "The Sprint Backlog should have enough detail that changes in progress can be inspected at the Daily Scrum."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "Scrum Glossary (Scrum.org)",
              "url": "https://www.scrum.org/resources/scrum-glossary"
            }
          ]
        },
        {
          "id": "4.2.2",
          "skill": "Explain how progress toward goals is monitored and forecast without replacing empiricism.",
          "title": "Monitoring Progress and Forecasting",
          "minutes": 8,
          "content": [
            {
              "type": "p",
              "text": "Scrum asks for progress to be **transparent**, but it does not prescribe how to measure it. The Developers inspect progress toward the **Sprint Goal** at least daily; the Scrum Team and stakeholders inspect progress toward the **Product Goal** at least at every Sprint Review."
            },
            {
              "type": "h",
              "text": "Useful practices (optional)"
            },
            {
              "type": "ul",
              "items": [
                "Burn-down and burn-up charts",
                "Cumulative flow diagrams",
                "Throughput and cycle-time measures",
                "Velocity, used by the team for its own forecasting"
              ]
            },
            {
              "type": "p",
              "text": "These practices have proved useful, but they **do not replace the importance of empiricism**. In complex environments, what will happen is unknown; only what has already happened can be used for forward-looking decisions."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Misusing metrics",
              "text": "Comparing velocity between teams, or pushing a team to \"increase velocity\", tends to inflate estimates and hide problems. Velocity is a planning aid for one team, not a performance target."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If an answer says a burn-down chart or velocity is \"required by Scrum\", it is wrong. If it says progress must be transparent and inspected, it is right."
            }
          ],
          "keyTerms": [
            {
              "term": "Burn-down chart",
              "def": "A chart of remaining work over time; an optional practice, not part of Scrum."
            },
            {
              "term": "Velocity",
              "def": "The amount of work a team completes per Sprint, used by that team for forecasting; not defined in the Scrum Guide."
            },
            {
              "term": "Forecast",
              "def": "A projection based on past results; it can change as more is learned."
            }
          ],
          "examTips": [
            "Progress toward the Product Goal is reviewed at the Sprint Review; progress toward the Sprint Goal at the Daily Scrum.",
            "The total work remaining can be summed at any time, but how is up to the team."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d4-q01",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Who is responsible for sizing Product Backlog items?",
      "options": [
        "The Product Owner",
        "The Scrum Master",
        "The Developers who will be doing the work",
        "An outside estimation expert"
      ],
      "answer": [
        2
      ],
      "explanation": "The Developers who will do the work are responsible for sizing. The Product Owner may influence them by helping them understand trade-offs, but does not set the sizes."
    },
    {
      "id": "d4-q02",
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: Product Backlog refinement is one of the formal Scrum events, with its own timebox.",
      "options": [
        "True, it is held once per Sprint for up to two hours",
        "True, but only when the Product Owner requests it",
        "False: refinement is an ongoing activity, and the team decides how and when to do it",
        "False, because refinement is done only by the Product Owner alone"
      ],
      "answer": [
        2
      ],
      "explanation": "The five events are the Sprint, Sprint Planning, Daily Scrum, Sprint Review and Sprint Retrospective. Refinement is an ongoing activity with no timebox, and the Developers take part in it, especially to size items."
    },
    {
      "id": "d4-q03",
      "skill": "4.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which two statements about the Product Backlog are true? (Choose two.)",
      "options": [
        "It is the single source of work undertaken by the Scrum Team",
        "It is complete once the first release is planned",
        "It is emergent and ordered",
        "Each Scrum Team on a product keeps its own separate Product Backlog",
        "Only items with story points may be added"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "The Product Backlog is an emergent, ordered list and the single source of work for the Scrum Team. It is never complete, teams working on one product share one Product Backlog, and Scrum does not require story points."
    },
    {
      "id": "d4-q04",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "What is the commitment for the Product Backlog?",
      "options": [
        "The Sprint Goal",
        "The Product Goal",
        "The Definition of Done",
        "The release plan"
      ],
      "answer": [
        1
      ],
      "explanation": "Each artifact has one commitment: Product Goal for the Product Backlog, Sprint Goal for the Sprint Backlog, Definition of Done for the Increment. A release plan is not a Scrum artifact or commitment."
    },
    {
      "id": "d4-q05",
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A Product Owner wants the team to work toward three Product Goals in parallel so that every business unit feels represented. What is the best guidance?",
      "options": [
        "This is fine, as long as each goal has its own Product Backlog",
        "This is fine, as long as the Sprint Goals alternate between them",
        "The team should focus on one Product Goal at a time, fulfilling or abandoning it before taking on the next",
        "The Scrum Master should choose which goal matters most"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide says the Scrum Team must fulfil or abandon one objective before taking on the next. Several parallel Product Goals dilute focus. Splitting the Product Backlog breaks the single source of work, and choosing the goal is the Product Owner's job, not the Scrum Master's."
    },
    {
      "id": "d4-q06",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Who owns the Sprint Backlog and can change its plan during the Sprint?",
      "options": [
        "The Developers",
        "The Product Owner",
        "The Scrum Master",
        "The whole organization"
      ],
      "answer": [
        0
      ],
      "explanation": "The Sprint Backlog is a plan by and for the Developers, and they update it as they learn. The Product Owner can negotiate scope with them, but cannot change the plan alone."
    },
    {
      "id": "d4-q07",
      "skill": "4.2.1",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which three are parts of the Sprint Backlog? (Choose three.)",
      "options": [
        "The Sprint Goal",
        "The Product Backlog items selected for the Sprint",
        "The Definition of Done",
        "An actionable plan for delivering the Increment",
        "The Product Goal"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The Sprint Backlog is made of the Sprint Goal (why), the selected items (what) and the plan (how). The Definition of Done is the commitment for the Increment, and the Product Goal is in the Product Backlog."
    },
    {
      "id": "d4-q08",
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Mid-Sprint, the Developers realize they cannot finish every selected item, but they can still meet the Sprint Goal with fewer items. What should they do?",
      "options": [
        "Change the Sprint Goal to match what they can finish",
        "Work with the Product Owner to renegotiate the selected scope while keeping the Sprint Goal",
        "Ask the Scrum Master to extend the Sprint",
        "Skip testing on the remaining items to finish them all"
      ],
      "answer": [
        1
      ],
      "explanation": "The Sprint Goal stays fixed while the selected work is flexible; the Developers negotiate scope with the Product Owner. Changing the goal, extending the Sprint or cutting quality would each break a Scrum rule."
    },
    {
      "id": "d4-q09",
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: Scrum requires teams to use a burn-down chart to track Sprint progress.",
      "options": [
        "True, because it is the official way to make progress transparent",
        "True, but only for Sprints of one month",
        "False: various practices may be used, but they do not replace empiricism",
        "False, because progress should not be tracked during the Sprint"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide mentions burn-downs, burn-ups and cumulative flows as practices that may be used, but says they do not replace empiricism. Progress must be transparent and inspected, so not tracking it at all is also wrong."
    },
    {
      "id": "d4-q10",
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A director wants to compare the velocity of five Scrum Teams and reward the fastest one. What should the Scrum Master advise?",
      "options": [
        "Support it, because competition improves velocity",
        "Explain that velocity is a team's own forecasting aid; comparing teams invites inflated estimates, and value delivered is a better focus",
        "Ask all teams to use the same story-point scale first, then compare",
        "Report velocity only for the Developers, not the whole team"
      ],
      "answer": [
        1
      ],
      "explanation": "Velocity, where used, helps one team forecast; it is not defined by the Scrum Guide and is not a performance measure. Comparing or rewarding it pushes teams to inflate sizes, which harms transparency. Standardizing the scale does not fix that incentive."
    }
  ]
};
