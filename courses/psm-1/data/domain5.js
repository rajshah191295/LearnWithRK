/* Domain 5 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d5"] = {
  "id": "d5",
  "number": 5,
  "title": "Done, Increments and Quality",
  "weight": 10,
  "summary": "This domain covers the Increment, the Definition of Done and how Scrum protects quality. You need to know who creates the Definition of Done, what happens to work that is not Done, how technical debt affects transparency, and that value can be released at any time, not only at the Sprint Review.",
  "objectives": [
    "Describe the Increment and the Definition of Done, and who creates the Definition of Done.",
    "Explain what happens to undone work and how technical debt reduces transparency.",
    "Explain that several Increments may be created and released within a Sprint."
  ],
  "tasks": [
    {
      "id": "5.1",
      "title": "Increment and Definition of Done",
      "lessons": [
        {
          "id": "5.1.1",
          "skill": "Describe the Increment and the Definition of Done, including organizational and multi-team rules.",
          "title": "The Increment and the Definition of Done",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "An **Increment** is a concrete stepping stone toward the Product Goal. Each Increment is **additive** to all prior Increments and thoroughly verified, so that all Increments work together. To provide value, the Increment must be **usable**."
            },
            {
              "type": "p",
              "text": "The **Definition of Done** is a formal description of the state of the Increment when it meets the quality measures required for the product. It is the **commitment for the Increment**. The moment a Product Backlog item meets the Definition of Done, an Increment is born."
            },
            {
              "type": "table",
              "headers": [
                "Situation",
                "Who sets the Definition of Done"
              ],
              "rows": [
                [
                  "The organization has a standard Definition of Done",
                  "All Scrum Teams must follow it as a **minimum**; teams may add stricter criteria."
                ],
                [
                  "No organizational standard exists",
                  "The **Scrum Team** must create a Definition of Done appropriate for the product."
                ],
                [
                  "Several Scrum Teams work on the same product",
                  "They must **mutually define and comply with the same** Definition of Done."
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "The Definition of Done creates **transparency** by giving everyone a shared understanding of what work was completed as part of the Increment.",
                "The Developers are required to conform to it.",
                "It can be strengthened over time, often as an outcome of the Sprint Retrospective."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "An Increment may be created at any time during the Sprint; it does not have to wait for the Sprint Review."
            }
          ],
          "keyTerms": [
            {
              "term": "Increment",
              "def": "A usable, verified step toward the Product Goal that adds to all previous Increments."
            },
            {
              "term": "Definition of Done",
              "def": "A formal description of the quality an Increment must meet; the commitment for the Increment."
            }
          ],
          "examTips": [
            "Multiple teams on one product: one shared Definition of Done, not one per team.",
            "A team may make its Definition of Done stricter than the organization's, never weaker."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "What is a Definition of Done? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-definition-done"
            }
          ]
        },
        {
          "id": "5.1.2",
          "skill": "Explain what happens to undone work and how technical debt affects transparency.",
          "title": "Undone Work, Technical Debt and Quality",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "Work cannot be considered part of an Increment unless it meets the Definition of Done. If a Product Backlog item does not meet it, it **cannot be released or even presented at the Sprint Review**. Instead, it **returns to the Product Backlog** for future consideration."
            },
            {
              "type": "h",
              "text": "Technical debt"
            },
            {
              "type": "p",
              "text": "**Technical debt** is the future cost of shortcuts taken today, such as skipped tests, poor design or missing documentation. It slows the team down and makes the real state of the product unclear. When undone work is hidden, stakeholders believe the product is further along than it is, which is a **transparency** failure."
            },
            {
              "type": "ul",
              "items": [
                "During the Sprint, **quality does not decrease**. Lowering the Definition of Done to \"finish\" more items is not allowed.",
                "A weak Definition of Done lets technical debt pile up; strengthening it is a common Retrospective improvement.",
                "Known debt can be made transparent by adding work to the Product Backlog so the Product Owner can order it."
              ]
            },
            {
              "type": "scenario",
              "situation": "At the end of the Sprint, one item is coded but untested. The Product Owner wants to show it at the Sprint Review \"as a preview\".",
              "question": "What should happen to the item?",
              "answer": "It is not Done, so it is not presented as part of the Increment. It returns to the Product Backlog, where the Product Owner orders it and the remaining work is made visible. The team can discuss at the Retrospective why it was not finished."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Watch for \"partially done\"",
              "text": "Scrum has no \"almost done\" or \"done except testing\". An item either meets the Definition of Done or it does not."
            }
          ],
          "keyTerms": [
            {
              "term": "Undone work",
              "def": "Work that does not meet the Definition of Done; it returns to the Product Backlog."
            },
            {
              "term": "Technical debt",
              "def": "The future cost of shortcuts taken now; it reduces transparency and slows the team."
            }
          ],
          "examTips": [
            "Undone work is never shown at the Sprint Review and never released.",
            "\"Quality does not decrease\" during the Sprint is a rule from the Scrum Guide."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "What is a Definition of Done? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-definition-done"
            }
          ]
        },
        {
          "id": "5.1.3",
          "skill": "Explain that multiple Increments may be created and released during a Sprint.",
          "title": "Releasing Value: Increments Any Time",
          "minutes": 8,
          "content": [
            {
              "type": "p",
              "text": "**Multiple Increments may be created within a Sprint.** The sum of the Increments is presented at the Sprint Review, supporting empiricism. However, an Increment **may be delivered to stakeholders prior to the end of the Sprint**."
            },
            {
              "type": "ul",
              "items": [
                "The **Sprint Review should never be considered a gate** to releasing value.",
                "Whether to release is a business decision; the Product Owner, as the person accountable for value, normally decides.",
                "Every Increment must meet the Definition of Done, so it is always **releasable**, even if the Product Owner chooses not to release it yet."
              ]
            },
            {
              "type": "callout",
              "kind": "example",
              "title": "Example",
              "text": "A team using continuous delivery ships small Done changes to production several times a day. At the Sprint Review it shows stakeholders the sum of what was delivered and discusses the usage data."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Answers that say \"releases may only happen after the Sprint Review\" or \"the Scrum Master approves releases\" are wrong."
            }
          ],
          "keyTerms": [
            {
              "term": "Releasable",
              "def": "Meeting the Definition of Done so that the Increment could be released, whether or not it is."
            },
            {
              "term": "Release decision",
              "def": "A business decision about when to deliver value; it is not tied to the Sprint Review."
            }
          ],
          "examTips": [
            "At least one usable Increment each Sprint; more is fine.",
            "The Sprint Review inspects the sum of the Increments, including ones already released."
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
      "id": "d5-q01",
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "What is the commitment for the Increment?",
      "options": [
        "The Sprint Goal",
        "The release date",
        "The Product Goal",
        "The Definition of Done"
      ],
      "answer": [
        3
      ],
      "explanation": "The Definition of Done is the commitment for the Increment. The Sprint Goal belongs to the Sprint Backlog and the Product Goal to the Product Backlog; a release date is not a Scrum commitment."
    },
    {
      "id": "d5-q02",
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "Three Scrum Teams start working on the same product. Each already has its own Definition of Done. What should happen?",
      "options": [
        "Each team keeps its own Definition of Done",
        "The teams mutually define and comply with the same Definition of Done",
        "The Product Owner writes a Definition of Done for them",
        "The least strict Definition of Done is used so every team can meet it"
      ],
      "answer": [
        1
      ],
      "explanation": "When several Scrum Teams work together on a product, they must mutually define and comply with the same Definition of Done, so the integrated Increment is consistent. Separate or weaker definitions would make the combined work unclear and lower quality."
    },
    {
      "id": "d5-q03",
      "skill": "5.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Your organization has a standard Definition of Done. Which two statements are true? (Choose two.)",
      "options": [
        "All Scrum Teams must follow it as a minimum",
        "A Scrum Team may remove items from it if they slow the team down",
        "A Scrum Team may add stricter criteria appropriate for its product",
        "Only the Scrum Master may change it",
        "It replaces the need for the Increment to be usable"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "An organizational Definition of Done is the minimum every Scrum Team follows; teams can make theirs stricter. Weakening it would lower quality, the Scrum Master does not own it, and an Increment must still be usable."
    },
    {
      "id": "d5-q04",
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "At the end of a Sprint, an item does not meet the Definition of Done. What happens to it?",
      "options": [
        "It is presented at the Sprint Review as \"almost done\"",
        "It is automatically carried into the next Sprint",
        "It returns to the Product Backlog for future consideration",
        "It is released, and testing finishes in production"
      ],
      "answer": [
        2
      ],
      "explanation": "Work that does not meet the Definition of Done cannot be released or presented at the Sprint Review; it goes back to the Product Backlog, where the Product Owner orders it. It is not automatically carried over, because the next Sprint Planning decides what to select."
    },
    {
      "id": "d5-q05",
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A team has been skipping regression tests to \"save time\". Velocity looks great, but defects reported by users are rising. What is the most important problem?",
      "options": [
        "The team needs a longer Sprint to fit testing in",
        "Technical debt is building up and the Increment is not really Done, so transparency is lost",
        "Velocity is being measured incorrectly",
        "Users are reporting defects too often"
      ],
      "answer": [
        1
      ],
      "explanation": "Skipping tests creates technical debt and means items that look Done do not meet a sound Definition of Done, so stakeholders see a false picture of progress. Longer Sprints do not fix the underlying quality problem, and the velocity figure is a symptom, not the cause."
    },
    {
      "id": "d5-q06",
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: To meet the Sprint Goal, the Developers may lower the Definition of Done for this Sprint only.",
      "options": [
        "True, if the Product Owner agrees",
        "True, as long as they raise it again next Sprint",
        "False: quality does not decrease during the Sprint; scope is renegotiated instead",
        "False, because only the Scrum Master may change the Definition of Done"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide says quality does not decrease during the Sprint. When the work is larger than expected, the Developers negotiate scope with the Product Owner rather than lowering the bar, and the Scrum Master does not own the Definition of Done."
    },
    {
      "id": "d5-q07",
      "skill": "5.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "A team finishes a Done feature on day 3 of a two-week Sprint, and users urgently need it. What is the best course?",
      "options": [
        "Wait for the Sprint Review, which is the gate for releases",
        "The Product Owner may decide to release it now; the Sprint Review is not a release gate",
        "Release it only after the Scrum Master approves",
        "Hold it until the end of the Product Goal"
      ],
      "answer": [
        1
      ],
      "explanation": "An Increment may be delivered to stakeholders before the end of the Sprint, and the Sprint Review should never be treated as a gate to releasing value. The release decision is about value, which is the Product Owner's area, not the Scrum Master's."
    },
    {
      "id": "d5-q08",
      "skill": "5.1.3",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which two statements about Increments are true? (Choose two.)",
      "options": [
        "Multiple Increments may be created within a Sprint",
        "An Increment exists only once the Sprint Review approves it",
        "Each Increment is additive to all prior Increments and thoroughly verified",
        "An Increment does not need to be usable if it is large",
        "Only one Increment may be released per Product Goal"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Several Increments can be created in a Sprint, and each adds to all earlier ones and is verified so they work together. An Increment is born when an item meets the Definition of Done, not when a review approves it, it must be usable, and there is no limit on releases per Product Goal."
    },
    {
      "id": "d5-q09",
      "skill": "5.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "There is no organizational Definition of Done. A new Scrum Team asks who should create one. What is the answer?",
      "options": [
        "The Scrum Team creates a Definition of Done appropriate for the product",
        "The Scrum Master writes it and hands it to the team",
        "The Product Owner writes it alone because they own quality",
        "The team works without one until the organization provides it"
      ],
      "answer": [
        0
      ],
      "explanation": "If the Definition of Done is not an organizational standard, the Scrum Team must create one appropriate for the product. It is not written by the Scrum Master or the Product Owner alone, and working without one would leave the Increment without a shared quality bar."
    },
    {
      "id": "d5-q10",
      "skill": "5.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "Which outcome of a Sprint Retrospective most directly helps reduce technical debt over time?",
      "options": [
        "Agreeing to hide known defects from stakeholders",
        "Strengthening the Definition of Done",
        "Increasing the forecast for the next Sprint",
        "Moving testing to a separate team"
      ],
      "answer": [
        1
      ],
      "explanation": "The Retrospective inspects the Definition of Done, and making it stricter (for example adding automated tests) stops new debt from being created. Hiding defects breaks transparency, a bigger forecast adds pressure, and a separate test team breaks cross-functionality."
    }
  ]
};
