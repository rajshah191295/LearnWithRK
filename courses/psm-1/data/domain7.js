/* Domain 7 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d7"] = {
  "id": "d7",
  "number": 7,
  "title": "Scaling Scrum Basics",
  "weight": 6,
  "summary": "This domain covers what the Scrum Guide says when several Scrum Teams work on one product, and the basics of Nexus, Scrum.org's framework for scaling. PSM I asks only a few questions here, usually about the rules that stay the same at scale: one product, one Product Backlog, one Product Owner, one Product Goal and one shared Definition of Done.",
  "objectives": [
    "State the Scrum Guide rules for multiple Scrum Teams working on one product.",
    "Describe the purpose and main elements of Nexus."
  ],
  "tasks": [
    {
      "id": "7.1",
      "title": "Many teams, one product",
      "lessons": [
        {
          "id": "7.1.1",
          "skill": "State the rules for multiple Scrum Teams working on the same product.",
          "title": "Multiple Scrum Teams on One Product",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "When a product needs more people than one Scrum Team can hold, the Scrum Guide says to form **multiple cohesive Scrum Teams, each focused on the same product**. Scaling adds teams; it does not change the core rules."
            },
            {
              "type": "table",
              "headers": [
                "Element",
                "At scale"
              ],
              "rows": [
                [
                  "Product Goal",
                  "One, shared by all teams"
                ],
                [
                  "Product Backlog",
                  "One, for the whole product"
                ],
                [
                  "Product Owner",
                  "One person accountable for the product"
                ],
                [
                  "Definition of Done",
                  "Teams mutually define and comply with the same one"
                ],
                [
                  "Increment",
                  "Work from all teams must integrate into a usable whole"
                ],
                [
                  "Sprint Backlog",
                  "Each Scrum Team has its own"
                ]
              ]
            },
            {
              "type": "ul",
              "items": [
                "Dependencies between teams are a major risk at scale; refinement helps reveal and reduce them.",
                "A Scrum Master may serve more than one team, and a Developer is best kept on one team for focus.",
                "Splitting the Product Backlog per team, or each team having its own Product Owner with separate goals, breaks the single source of work."
              ]
            },
            {
              "type": "scenario",
              "situation": "A company grows from one to four Scrum Teams on its booking app. Each team wants its own Product Backlog \"to stay independent\".",
              "question": "What should the Scrum Master advise?",
              "answer": "Keep one Product Backlog and one Product Owner for the app, so value is ordered across the whole product. Each team creates its own Sprint Backlog, and all teams share one Definition of Done so their work integrates."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "At scale, \"one product = one Product Backlog = one Product Owner\" is the rule to remember."
            }
          ],
          "keyTerms": [
            {
              "term": "Multiple Scrum Teams",
              "def": "Several cohesive Scrum Teams focused on the same product, sharing one Product Goal, Product Backlog and Product Owner."
            },
            {
              "term": "Dependency",
              "def": "Work in one team that relies on work in another; a key risk when scaling."
            }
          ],
          "examTips": [
            "Teams on one product share one Definition of Done.",
            "Each Scrum Team keeps its own Sprint Backlog and its own events."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            }
          ]
        },
        {
          "id": "7.1.2",
          "skill": "Describe Nexus and other scaling basics.",
          "title": "Scaling Frameworks and Nexus Basics",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "**Nexus** is Scrum.org's framework for scaling Scrum. It is a group of roughly **three to nine Scrum Teams** that work on a single product. Nexus adds a small number of elements to Scrum to manage dependencies and integration, and is described in the free **Nexus Guide**."
            },
            {
              "type": "table",
              "headers": [
                "Nexus element",
                "Purpose"
              ],
              "rows": [
                [
                  "Nexus Integration Team",
                  "Accountable for ensuring a Done **Integrated Increment** is produced at least once every Sprint; includes the Product Owner, a Scrum Master and members from the teams."
                ],
                [
                  "Nexus Sprint Planning",
                  "Coordinates the work of all teams for the Sprint and sets a Nexus Sprint Goal."
                ],
                [
                  "Nexus Daily Scrum",
                  "Identifies integration issues and new dependencies across teams."
                ],
                [
                  "Nexus Sprint Review",
                  "Replaces the individual teams' Sprint Reviews; inspects the Integrated Increment with stakeholders."
                ],
                [
                  "Nexus Sprint Retrospective",
                  "Plans improvements for the whole Nexus, alongside each team's own Retrospective."
                ],
                [
                  "Cross-team refinement",
                  "Decomposes work and reveals dependencies so teams can work as independently as possible."
                ]
              ]
            },
            {
              "type": "p",
              "text": "Other scaling approaches exist, such as LeSS and SAFe, but PSM I focuses on Scrum itself and Scrum.org material. Whatever the framework, the goal is the same: an integrated, Done Increment and transparency across teams."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "In Nexus, there is still only one Product Owner and one Product Backlog. The Nexus Sprint Review replaces the teams' individual Reviews."
            }
          ],
          "keyTerms": [
            {
              "term": "Nexus",
              "def": "Scrum.org's scaling framework for roughly 3–9 Scrum Teams working on one product."
            },
            {
              "term": "Nexus Integration Team",
              "def": "The team accountable for a Done Integrated Increment each Sprint in a Nexus."
            },
            {
              "term": "Integrated Increment",
              "def": "The combined, Done work of all teams in a Nexus."
            }
          ],
          "examTips": [
            "Nexus = Scrum plus a few elements for integration and dependencies.",
            "Integration problems are made transparent and fixed early, not left to a final \"integration Sprint\"."
          ],
          "sources": [
            {
              "title": "The Nexus Guide (Scrum.org)",
              "url": "https://www.scrum.org/resources/online-nexus-guide"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d7-q01",
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Four Scrum Teams work on the same product. How many Product Backlogs should there be?",
      "options": [
        "One for each team",
        "One for the product",
        "Two: one for features and one for defects",
        "As many as the Product Owner wants"
      ],
      "answer": [
        1
      ],
      "explanation": "Teams working on the same product share one Product Backlog, the single source of work, so value is ordered across the whole product. Separate backlogs per team or per work type break that single source."
    },
    {
      "id": "d7-q02",
      "skill": "7.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Several Scrum Teams work on one product. Which three are shared by all of them? (Choose three.)",
      "options": [
        "The Product Goal",
        "The Product Owner",
        "The Sprint Backlog",
        "The Definition of Done",
        "The Daily Scrum of each team"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "Teams on one product share the Product Goal, the Product Owner and the Definition of Done (along with the Product Backlog). Each team has its own Sprint Backlog and holds its own Daily Scrum."
    },
    {
      "id": "d7-q03",
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: When many Scrum Teams work on one product, each team should have its own Product Owner with its own Product Goal.",
      "options": [
        "True, because one Product Owner cannot handle several teams",
        "True, as long as the goals are reviewed together each quarter",
        "False: one product has one Product Owner and one Product Goal, though the PO may delegate work",
        "False, because scaled teams do not need a Product Owner"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide says teams on the same product share the same Product Goal, Product Backlog and Product Owner. A busy Product Owner can delegate Product Backlog work to others while remaining accountable, rather than splitting the role."
    },
    {
      "id": "d7-q04",
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "Three teams on one product each meet their own Definition of Done, but their work often fails when combined. What is the most likely fix?",
      "options": [
        "Add an integration Sprint every few Sprints",
        "Have the teams mutually define one shared Definition of Done that includes integration",
        "Let a separate team integrate the work after each Sprint",
        "Lengthen the Sprints so there is more time to integrate"
      ],
      "answer": [
        1
      ],
      "explanation": "Teams working on one product must share one Definition of Done, and it should require integrated, working results. Integration Sprints and separate integration teams hide undone work until later, and longer Sprints only delay feedback."
    },
    {
      "id": "d7-q05",
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "easy",
      "question": "What is Nexus?",
      "options": [
        "A tool for tracking velocity",
        "A Scrum.org framework for scaling Scrum to roughly 3–9 teams on one product",
        "A replacement for the Scrum Guide for large companies",
        "A certification for Product Owners"
      ],
      "answer": [
        1
      ],
      "explanation": "Nexus is a framework from Scrum.org that builds on Scrum for roughly three to nine Scrum Teams working on a single product. It does not replace Scrum; it adds a few elements for integration and dependencies."
    },
    {
      "id": "d7-q06",
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "In a Nexus, who is accountable for ensuring a Done Integrated Increment is produced at least once every Sprint?",
      "options": [
        "The Nexus Integration Team",
        "Each team's Scrum Master separately",
        "A release manager outside the Nexus",
        "The stakeholders at the Nexus Sprint Review"
      ],
      "answer": [
        0
      ],
      "explanation": "The Nexus Guide makes the Nexus Integration Team accountable for a Done Integrated Increment every Sprint. The Scrum Teams still do the work, but no outside release manager or stakeholder group holds this accountability."
    },
    {
      "id": "d7-q07",
      "skill": "7.1.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which two statements about Nexus are true? (Choose two.)",
      "options": [
        "The Nexus Sprint Review replaces the individual Scrum Teams' Sprint Reviews",
        "Each team in a Nexus has its own Product Owner and Product Backlog",
        "Cross-team refinement helps reveal and reduce dependencies",
        "Integration is done in a final Sprint at the end of the release",
        "Nexus removes the need for each team's Sprint Retrospective"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "In Nexus the integrated work is reviewed together in one Nexus Sprint Review, and cross-team refinement exposes dependencies. A Nexus has one Product Owner and one Product Backlog, integration happens every Sprint, and each team still holds its own Retrospective alongside the Nexus one."
    },
    {
      "id": "d7-q08",
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "At the Nexus Daily Scrum, what do representatives from each team mainly focus on?",
      "options": [
        "Reporting individual task status to the Product Owner",
        "Integration issues and newly found cross-team dependencies",
        "Reordering the Product Backlog",
        "Planning the next Sprint's work in detail"
      ],
      "answer": [
        1
      ],
      "explanation": "The Nexus Daily Scrum is for spotting integration issues and new dependencies across teams; each team then adapts its own plan at its own Daily Scrum. Ordering the Product Backlog is the Product Owner's work, and it is not a status report."
    },
    {
      "id": "d7-q09",
      "skill": "7.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A Scrum Team of 13 people wants to scale its product work. Which option best fits the Scrum Guide?",
      "options": [
        "Create two sub-teams inside the Scrum Team with team leads",
        "Reorganize into multiple cohesive Scrum Teams focused on the same product",
        "Keep one team and extend the Daily Scrum to 30 minutes",
        "Split the product into two products with separate goals"
      ],
      "answer": [
        1
      ],
      "explanation": "The Guide says a team that grows too large should consider reorganizing into multiple cohesive Scrum Teams focused on the same product. Sub-teams are not allowed, the Daily Scrum stays 15 minutes, and splitting the product just to split people does not follow from the product's needs."
    },
    {
      "id": "d7-q10",
      "skill": "7.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "True or false: Nexus changes the Scrum rule that only Done work may be part of an Increment, because integration takes extra time at scale.",
      "options": [
        "True: in Nexus, teams may count work as Done before it is integrated",
        "True, but only for the first three Sprints",
        "False: Nexus keeps Scrum's rules and requires a Done Integrated Increment every Sprint",
        "False, because Nexus does not use a Definition of Done"
      ],
      "answer": [
        2
      ],
      "explanation": "Nexus builds on Scrum without weakening it. The Nexus Integration Team is accountable for a Done Integrated Increment each Sprint, measured against a shared Definition of Done. Counting unintegrated work as Done would hide integration risk."
    }
  ]
};
