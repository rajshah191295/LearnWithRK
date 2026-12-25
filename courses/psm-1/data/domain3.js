/* Domain 3 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d3"] = {
  "id": "d3",
  "number": 3,
  "title": "Scrum Events",
  "weight": 18,
  "summary": "This domain covers the Sprint and the four events inside it: Sprint Planning, Daily Scrum, Sprint Review and Sprint Retrospective. You need the purpose, the attendees, the inputs and outputs, and the timeboxes of each, plus rules such as who can cancel a Sprint. Exam questions often describe an event drifting from its purpose, such as a Daily Scrum turned into a status report, and ask what should change.",
  "objectives": [
    "Explain the Sprint as the container for all other events, and the rules that protect it.",
    "Describe the three topics of Sprint Planning and its outputs.",
    "Describe the purpose and ownership of the Daily Scrum.",
    "Describe the Sprint Review and the Sprint Retrospective, and how they differ.",
    "State the maximum timebox of each event."
  ],
  "tasks": [
    {
      "id": "3.1",
      "title": "The Sprint and Sprint Planning",
      "lessons": [
        {
          "id": "3.1.1",
          "skill": "Explain the Sprint as a container event, its length, the rules during it and cancellation.",
          "title": "The Sprint",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "**Sprints are the heartbeat of Scrum**, where ideas are turned into value. A Sprint is a fixed-length event of **one month or less**. A new Sprint starts immediately after the previous one ends. All the work needed to reach the Product Goal, including Sprint Planning, Daily Scrums, Sprint Review and Sprint Retrospective, happens **within** Sprints."
            },
            {
              "type": "h",
              "text": "During the Sprint"
            },
            {
              "type": "ul",
              "items": [
                "No changes are made that would **endanger the Sprint Goal**.",
                "**Quality does not decrease.**",
                "The Product Backlog is **refined as needed**.",
                "Scope may be **clarified and renegotiated with the Product Owner** as more is learned."
              ]
            },
            {
              "type": "p",
              "text": "Short Sprints create more learning cycles and limit the risk of cost and effort to a smaller time frame. When a Sprint's horizon is too long, the Sprint Goal may become invalid, complexity may rise and risk may increase."
            },
            {
              "type": "h",
              "text": "Cancelling a Sprint"
            },
            {
              "type": "p",
              "text": "A Sprint may be cancelled if the Sprint Goal becomes obsolete. **Only the Product Owner has the authority to cancel the Sprint.** Cancellation is rare and costly, because it wastes the planning done and disrupts the team."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "There is no \"Sprint 0\", \"hardening Sprint\" or \"release Sprint\" in Scrum. Every Sprint aims at a valuable, Done Increment."
            },
            {
              "type": "scenario",
              "situation": "Halfway through a Sprint, the company drops the market the Sprint Goal was aimed at.",
              "question": "Who can cancel the Sprint, and what happens to Done work?",
              "answer": "Only the Product Owner can cancel it, perhaps after hearing from stakeholders, the Developers or the Scrum Master. Done Product Backlog items are reviewed, and incomplete ones are re-estimated and returned to the Product Backlog."
            }
          ],
          "keyTerms": [
            {
              "term": "Sprint",
              "def": "A fixed-length event of one month or less that contains all other Scrum events."
            },
            {
              "term": "Timebox",
              "def": "A maximum length of time for an event."
            },
            {
              "term": "Sprint cancellation",
              "def": "Ending a Sprint early because its goal is obsolete; only the Product Owner may do it."
            }
          ],
          "examTips": [
            "A Sprint's length stays consistent; the team does not stretch a Sprint to finish work.",
            "The Sprint is itself an event; the Scrum Guide lists five events including the Sprint."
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
          "id": "3.1.2",
          "skill": "Describe the why, what and how of Sprint Planning and its timebox.",
          "title": "Sprint Planning",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "**Sprint Planning** starts the Sprint by laying out the work to be performed. The **entire Scrum Team** creates the plan collaboratively. The Product Owner ensures attendees are prepared to discuss the most important Product Backlog items and how they map to the Product Goal. The team may invite other people to give advice."
            },
            {
              "type": "table",
              "headers": [
                "Topic",
                "Question",
                "Who leads"
              ],
              "rows": [
                [
                  "One: Why",
                  "Why is this Sprint valuable? The whole team crafts a **Sprint Goal** that says why the Sprint is valuable to stakeholders.",
                  "Product Owner proposes how to increase value; the whole Scrum Team defines the Sprint Goal"
                ],
                [
                  "Two: What",
                  "What can be Done this Sprint? The Developers select items from the Product Backlog.",
                  "Developers, in discussion with the Product Owner"
                ],
                [
                  "Three: How",
                  "How will the chosen work get done? Developers plan the work to create an Increment that meets the Definition of Done.",
                  "Developers alone decide how"
                ]
              ]
            },
            {
              "type": "p",
              "text": "The output is the **Sprint Backlog**: the Sprint Goal, the selected Product Backlog items and the plan for delivering them. Sprint Planning is timeboxed to a maximum of **eight hours for a one-month Sprint**; shorter Sprints usually have shorter planning."
            },
            {
              "type": "callout",
              "kind": "definition",
              "title": "Inputs to selecting work",
              "text": "The Developers consider their past performance, their upcoming capacity and their Definition of Done when forecasting how much they can do."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Plans for the work are often made by breaking items into units of one day or less, but the Guide leaves the technique to the Developers. Nobody outside the Developers decides how many items to pull."
            }
          ],
          "keyTerms": [
            {
              "term": "Sprint Planning",
              "def": "The event that starts the Sprint and produces the Sprint Backlog; at most 8 hours for a one-month Sprint."
            },
            {
              "term": "Sprint Goal",
              "def": "The single objective for the Sprint, crafted by the whole Scrum Team during Sprint Planning."
            },
            {
              "term": "Capacity",
              "def": "How much work the Developers expect to be able to do in the coming Sprint."
            }
          ],
          "examTips": [
            "Why → Sprint Goal (whole team); What → selected items (Developers with PO); How → plan (Developers).",
            "The Sprint Goal must be finalized before the end of Sprint Planning."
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
        }
      ]
    },
    {
      "id": "3.2",
      "title": "Inspecting and adapting during and after the Sprint",
      "lessons": [
        {
          "id": "3.2.1",
          "skill": "Describe the purpose, attendees and timebox of the Daily Scrum.",
          "title": "Daily Scrum",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "The purpose of the **Daily Scrum** is to inspect progress toward the Sprint Goal and adapt the Sprint Backlog as necessary, adjusting the upcoming planned work. It is a **15-minute event for the Developers**, held at the same time and place every working day of the Sprint to reduce complexity."
            },
            {
              "type": "ul",
              "items": [
                "The Developers can choose **any structure and techniques** they want, as long as the meeting focuses on progress toward the Sprint Goal and produces an actionable plan for the next day.",
                "If the Product Owner or Scrum Master are actively working on items in the Sprint Backlog, they participate **as Developers**.",
                "Daily Scrums improve communication, identify impediments, promote quick decision-making and reduce the need for other meetings.",
                "It is **not the only time** the Developers may adjust their plan; they often meet throughout the day for detailed discussions."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Not a status meeting",
              "text": "The Daily Scrum is not a report to the Scrum Master, the Product Owner or a manager. The three classic questions were removed from the 2020 Guide; teams may still use them if they help."
            },
            {
              "type": "scenario",
              "situation": "The Developers wait each morning for the Scrum Master to start the Daily Scrum and ask each person for an update.",
              "question": "What should the Scrum Master do?",
              "answer": "Teach the Developers that the Daily Scrum is their event, and coach them to run it themselves, focused on the Sprint Goal. The Scrum Master ensures it happens, but does not have to facilitate it or attend."
            }
          ],
          "keyTerms": [
            {
              "term": "Daily Scrum",
              "def": "A 15-minute event for the Developers to inspect progress toward the Sprint Goal and adapt the plan."
            },
            {
              "term": "Actionable plan",
              "def": "The Developers' adjusted plan for the next day of work, produced at the Daily Scrum."
            }
          ],
          "examTips": [
            "The Daily Scrum is 15 minutes regardless of Sprint length.",
            "Others may be present, but the Scrum Master should make sure they do not disrupt the meeting."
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
          "id": "3.2.2",
          "skill": "Describe the purpose, attendees, outcome and timebox of the Sprint Review.",
          "title": "Sprint Review",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The purpose of the **Sprint Review** is to inspect the outcome of the Sprint and determine future adaptations. The Scrum Team presents the results of its work to **key stakeholders**, and progress toward the Product Goal is discussed."
            },
            {
              "type": "ul",
              "items": [
                "The Scrum Team and stakeholders review what was accomplished and what has changed in their environment, then collaborate on **what to do next**.",
                "The Product Backlog may be **adjusted** to meet new opportunities.",
                "It is a **working session**; the Scrum Team should avoid limiting it to a presentation.",
                "It is the second-to-last event of the Sprint, timeboxed to a maximum of **four hours for a one-month Sprint**."
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Not a release gate",
              "text": "The Sprint Review should never be treated as a gate for releasing value. Increments may be delivered to stakeholders before the end of the Sprint."
            },
            {
              "type": "scenario",
              "situation": "Stakeholders stopped coming to the Sprint Review because \"it is just a demo with no say\".",
              "question": "What could the Scrum Master help the Scrum Team change?",
              "answer": "Turn the event into a working session: show the Done Increment, discuss market changes and progress toward the Product Goal, and invite stakeholders to shape what comes next in the Product Backlog."
            }
          ],
          "keyTerms": [
            {
              "term": "Sprint Review",
              "def": "A working session with stakeholders to inspect the Sprint outcome and adapt the Product Backlog; at most 4 hours for a one-month Sprint."
            },
            {
              "term": "Stakeholder",
              "def": "Anyone with an interest in the product outside the Scrum Team, such as users, customers or sponsors."
            }
          ],
          "examTips": [
            "Only Done work is shown at the Sprint Review.",
            "A revised Product Backlog is a typical result of the Sprint Review."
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
          "id": "3.2.3",
          "skill": "Describe the purpose, scope and timebox of the Sprint Retrospective.",
          "title": "Sprint Retrospective",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The purpose of the **Sprint Retrospective** is to plan ways to increase **quality and effectiveness**. The Scrum Team inspects how the last Sprint went with regard to individuals, interactions, processes, tools and its **Definition of Done**."
            },
            {
              "type": "ul",
              "items": [
                "The team discusses what went well, what problems it met, and how those problems were (or were not) solved.",
                "It identifies the most helpful changes to improve its effectiveness. The most impactful improvements are addressed as soon as possible and **may even be added to the Sprint Backlog for the next Sprint**.",
                "It **concludes the Sprint**, and is timeboxed to a maximum of **three hours for a one-month Sprint**."
              ]
            },
            {
              "type": "table",
              "headers": [
                "Event",
                "Inspects",
                "Adapts"
              ],
              "rows": [
                [
                  "Sprint Review",
                  "The product: the Increment and progress toward the Product Goal",
                  "The Product Backlog"
                ],
                [
                  "Sprint Retrospective",
                  "The way of working: people, interactions, processes, tools, Definition of Done",
                  "Practices; improvements may go into the next Sprint Backlog"
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "The whole Scrum Team, including the Product Owner, takes part in the Retrospective. Waiting for the Retrospective to fix a problem is not required: improvements can happen at any time."
            }
          ],
          "keyTerms": [
            {
              "term": "Sprint Retrospective",
              "def": "The event that ends the Sprint, where the Scrum Team plans ways to increase quality and effectiveness; at most 3 hours for a one-month Sprint."
            },
            {
              "term": "Continuous improvement",
              "def": "Regularly inspecting and adapting the way of working, not just the product."
            }
          ],
          "examTips": [
            "The Retrospective may change the Definition of Done to raise quality.",
            "Order of events at the end of a Sprint: Sprint Review, then Sprint Retrospective."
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
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d3-q01",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Who has the authority to cancel a Sprint?",
      "options": [
        "The Scrum Master",
        "The Developers, by majority vote",
        "The most senior stakeholder",
        "The Product Owner"
      ],
      "answer": [
        3
      ],
      "explanation": "Only the Product Owner may cancel a Sprint, typically when the Sprint Goal becomes obsolete. Others can influence that decision, but the Scrum Master, the Developers and stakeholders cannot cancel it themselves."
    },
    {
      "id": "d3-q02",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Two days before the end of a Sprint, the Developers see they will not finish all forecast items. A manager suggests extending the Sprint by three days. What should happen?",
      "options": [
        "Extend the Sprint once, but keep future Sprints at the normal length",
        "Keep the Sprint length; the Developers work with the Product Owner on scope, and unfinished items return to the Product Backlog",
        "Lower the Definition of Done so the items can be counted as finished",
        "Cancel the Sprint and start again"
      ],
      "answer": [
        1
      ],
      "explanation": "Sprints have a fixed length and quality does not decrease, so neither extending the Sprint nor weakening the Definition of Done is right. Scope is renegotiated with the Product Owner, and undone items go back to the Product Backlog. Cancellation is for an obsolete Sprint Goal, not for a forecast that turned out too high."
    },
    {
      "id": "d3-q03",
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "True or false: A team may hold a \"hardening Sprint\" every few Sprints to finish testing and integration that was skipped earlier.",
      "options": [
        "True, because Scrum lets the team decide what each Sprint contains",
        "True, as long as the Product Owner agrees",
        "False: every Sprint should produce a Done Increment; a hardening Sprint shows undone work is building up",
        "False, because Sprints must always be exactly two weeks"
      ],
      "answer": [
        2
      ],
      "explanation": "Each Sprint should create at least one Increment that meets the Definition of Done. Needing special Sprints to finish testing means earlier work was not really Done, which hides undone work and breaks transparency. Sprints can be up to one month; two weeks is not a rule."
    },
    {
      "id": "d3-q04",
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "During Sprint Planning, who selects the Product Backlog items for the Sprint?",
      "options": [
        "The Product Owner, who then assigns them to the Developers",
        "The Scrum Master, based on the team's velocity",
        "The Developers, through discussion with the Product Owner",
        "The stakeholders, at the previous Sprint Review"
      ],
      "answer": [
        2
      ],
      "explanation": "In topic two, the Developers select items from the Product Backlog through discussion with the Product Owner, since they know what they can do. The Product Owner explains value and order but does not push work onto the Developers."
    },
    {
      "id": "d3-q05",
      "skill": "3.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which three are topics addressed in Sprint Planning? (Choose three.)",
      "options": [
        "Why is this Sprint valuable?",
        "Who will be blamed if the Sprint fails?",
        "What can be Done this Sprint?",
        "How will the chosen work get done?",
        "Which Developer is the slowest?"
      ],
      "answer": [
        0,
        2,
        3
      ],
      "explanation": "Sprint Planning covers three topics: why the Sprint is valuable (the Sprint Goal), what can be Done, and how the work will get done. Blame and comparing individual speed have no place in Scrum and conflict with the values of respect and openness."
    },
    {
      "id": "d3-q06",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "What is the purpose of the Daily Scrum?",
      "options": [
        "To report progress to the Scrum Master",
        "To inspect progress toward the Sprint Goal and adapt the Sprint Backlog as needed",
        "To refine Product Backlog items for the next Sprint",
        "To let stakeholders request new features"
      ],
      "answer": [
        1
      ],
      "explanation": "The Daily Scrum is for the Developers to inspect progress toward the Sprint Goal and adjust their plan. It is not a status report to the Scrum Master, refinement is a separate ongoing activity, and stakeholder requests go through the Product Owner."
    },
    {
      "id": "d3-q07",
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "The Product Owner is pairing with a developer on a Sprint Backlog item this week. How does the Product Owner take part in the Daily Scrum?",
      "options": [
        "As a Developer, because they are actively working on Sprint Backlog items",
        "As an observer who may not speak",
        "As the facilitator, because the PO owns the Sprint Goal",
        "They may not attend; the Daily Scrum is for Developers only"
      ],
      "answer": [
        0
      ],
      "explanation": "The Scrum Guide says that if the Product Owner or Scrum Master are actively working on Sprint Backlog items, they participate as Developers. The Sprint Goal belongs to the whole Scrum Team, so the Product Owner has no special right to run the event."
    },
    {
      "id": "d3-q08",
      "skill": "3.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which two statements about the Sprint Review are true? (Choose two.)",
      "options": [
        "It is a working session where the Scrum Team and stakeholders decide what to do next",
        "It is the gate where the Product Owner approves each item for release",
        "The Product Backlog may be adjusted as a result",
        "Undone work is shown so stakeholders can see effort",
        "It is timeboxed to eight hours for a one-month Sprint"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "The Sprint Review is a working session that inspects the outcome and adapts the Product Backlog. It is not a release gate, only Done work is presented, and its timebox is four hours for a one-month Sprint; eight hours is the limit for Sprint Planning."
    },
    {
      "id": "d3-q09",
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "At the Sprint Retrospective, the team agrees that adding automated security scans would raise quality. What is the best way to make sure it happens?",
      "options": [
        "Ask the Scrum Master to implement it after the Sprint",
        "Wait until a dedicated improvement Sprint",
        "Add the improvement to the Sprint Backlog of the next Sprint",
        "Record it in the meeting notes for management approval"
      ],
      "answer": [
        2
      ],
      "explanation": "The Guide says the most impactful improvements are addressed as soon as possible and may even be added to the Sprint Backlog for the next Sprint. There are no special improvement Sprints, the Scrum Master is not the team's implementer, and the Scrum Team does not need management approval for its own way of working."
    },
    {
      "id": "d3-q10",
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "hard",
      "question": "What is the maximum timebox for each event in a one-month Sprint?",
      "options": [
        "Planning 8 h, Daily Scrum 15 min, Review 4 h, Retrospective 3 h",
        "Planning 4 h, Daily Scrum 15 min, Review 4 h, Retrospective 4 h",
        "Planning 8 h, Daily Scrum 30 min, Review 2 h, Retrospective 3 h",
        "Planning 6 h, Daily Scrum 15 min, Review 4 h, Retrospective 1.5 h"
      ],
      "answer": [
        0
      ],
      "explanation": "For a one-month Sprint the maximums are 8 hours for Sprint Planning, 15 minutes for the Daily Scrum, 4 hours for the Sprint Review and 3 hours for the Sprint Retrospective. Shorter Sprints usually have shorter events, but the Daily Scrum stays at 15 minutes."
    }
  ]
};
