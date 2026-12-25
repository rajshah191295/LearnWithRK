/* Domain 1 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "Scrum Theory, Empiricism and Values",
  "weight": 20,
  "summary": "This domain covers why Scrum works: it is built on empiricism and lean thinking, it uses short iterations to control risk in complex work, and it depends on five values that make transparency safe. It also covers what kind of thing Scrum is: a lightweight, purposely incomplete framework, and what the 2020 Scrum Guide changed. Expect many questions that test whether you can spot an answer that breaks empiricism.",
  "objectives": [
    "Explain the three pillars of empiricism and give an example of each in a Scrum event.",
    "Explain why Scrum uses an iterative, incremental approach for complex work and how this controls risk.",
    "Name the five Scrum values and recognize behaviour that supports or undermines them.",
    "Describe Scrum as a lightweight framework and list the main changes in the 2020 Scrum Guide."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "Empiricism and lean thinking",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "Explain transparency, inspection and adaptation and how Scrum events and artifacts support them.",
          "title": "Empiricism: Transparency, Inspection, Adaptation",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Scrum is founded on **empiricism**: knowledge comes from experience, and decisions are made on what is actually observed rather than on detailed up-front prediction. Complex work, such as building a new product, has too many unknowns for a perfect plan, so Scrum makes progress visible, checks it often and changes course when needed."
            },
            {
              "type": "h",
              "text": "The three pillars"
            },
            {
              "type": "table",
              "headers": [
                "Pillar",
                "What it means",
                "Where you see it in Scrum"
              ],
              "rows": [
                [
                  "Transparency",
                  "The process and the work are visible to those doing the work and those receiving it.",
                  "The three artifacts, the Definition of Done, a visible Sprint Backlog"
                ],
                [
                  "Inspection",
                  "The artifacts and the progress toward agreed goals are checked often and diligently to detect problems.",
                  "Every event: Sprint Planning, Daily Scrum, Sprint Review, Sprint Retrospective"
                ],
                [
                  "Adaptation",
                  "When something deviates outside acceptable limits, the process or the product is adjusted as soon as possible.",
                  "A new daily plan, a reordered Product Backlog, improvements from the Retrospective"
                ]
              ]
            },
            {
              "type": "p",
              "text": "The pillars depend on each other. **Inspection without transparency is misleading and wasteful**, because you inspect a false picture. **Inspection without adaptation is pointless**, because nothing changes. The Scrum Guide also notes that adaptation becomes harder when the people involved are not empowered or self-managing."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If an answer hides information (a \"green\" status report while work is late, undone work shown as done), it breaks transparency and is almost always wrong."
            },
            {
              "type": "scenario",
              "situation": "A Scrum Team has a Sprint Review every month, but the stakeholders only see slides that say the work is \"90% complete\". Nothing is ever shown working.",
              "question": "Which pillar is weakest, and what should the Scrum Master help the team change?",
              "answer": "Transparency is weakest, so the inspection is based on a false picture. The Scrum Master should help the team produce a Done Increment and show it at the Sprint Review, so stakeholders can inspect real results and the Product Backlog can be adapted."
            }
          ],
          "keyTerms": [
            {
              "term": "Empiricism",
              "def": "Making decisions based on what is observed and experienced, not on detailed up-front prediction."
            },
            {
              "term": "Transparency",
              "def": "The work and the process are visible to everyone doing and receiving the work."
            },
            {
              "term": "Inspection",
              "def": "Frequent, diligent checking of artifacts and progress to detect undesirable variances."
            },
            {
              "term": "Adaptation",
              "def": "Adjusting the process or product as soon as possible when inspection shows it is off track."
            }
          ],
          "examTips": [
            "Every Scrum event is a formal opportunity to inspect and adapt; the Sprint is the container for them all.",
            "Questions often ask which pillar is missing: hidden status means transparency; no change after a review means adaptation."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "What is Scrum? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-scrum-module"
            }
          ]
        },
        {
          "id": "1.1.2",
          "skill": "Explain lean thinking and why Scrum delivers iteratively and incrementally in complex work.",
          "title": "Lean Thinking and Iterative, Incremental Delivery",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The Scrum Guide says Scrum rests on two ideas: empiricism and **lean thinking**. Lean thinking means cutting waste and focusing on the essentials. In Scrum this shows up as short feedback loops, small batches of work, and only the events and artifacts that are needed."
            },
            {
              "type": "h",
              "text": "Iterative and incremental"
            },
            {
              "type": "ul",
              "items": [
                "**Iterative**: the team works in repeated cycles (Sprints), learning and adjusting each time.",
                "**Incremental**: each cycle adds a usable piece of the product (an Increment) to everything built before.",
                "Together they **optimize predictability and control risk**: you learn early whether you are building the right thing, and you never invest more than one Sprint before getting feedback."
              ]
            },
            {
              "type": "h",
              "text": "Complex versus simple work"
            },
            {
              "type": "p",
              "text": "Scrum is designed for **complex** problems, where more is unknown than known and cause and effect are only clear afterwards. For simple, repeatable work a fixed plan may be fine. On the exam, assume the work is complex unless told otherwise."
            },
            {
              "type": "callout",
              "kind": "example",
              "title": "Example",
              "text": "A team building a new mobile banking feature ships a small, Done slice in the first two-week Sprint. Users reject the design. The team has lost two weeks, not six months."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "\"Gather all requirements first, then build\" is a predictive approach and is the wrong answer in Scrum questions about complex work."
            }
          ],
          "keyTerms": [
            {
              "term": "Lean thinking",
              "def": "Reducing waste and focusing on what is essential."
            },
            {
              "term": "Iterative",
              "def": "Working in repeated cycles, learning and adjusting each time."
            },
            {
              "term": "Incremental",
              "def": "Building the product in usable additions that combine with earlier work."
            },
            {
              "term": "Complex work",
              "def": "Work where more is unknown than known, so plans must be adapted as you learn."
            }
          ],
          "examTips": [
            "Scrum controls risk through short Sprints; a Sprint longer than a month raises risk and complexity.",
            "Remember the pair: Scrum is founded on empiricism and lean thinking."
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
      "id": "1.2",
      "title": "The framework and its values",
      "lessons": [
        {
          "id": "1.2.1",
          "skill": "Name the five Scrum values and recognize behaviour that supports them.",
          "title": "The Five Scrum Values",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "Scrum works only when people live five values: **Commitment, Focus, Openness, Respect and Courage**. The values give direction to the team's work, actions and behaviour. When they are lived, the pillars of transparency, inspection and adaptation come to life and build trust."
            },
            {
              "type": "table",
              "headers": [
                "Value",
                "In practice"
              ],
              "rows": [
                [
                  "Commitment",
                  "The team commits to achieving its goals and to supporting each other."
                ],
                [
                  "Focus",
                  "The main focus is the work of the Sprint, to make the best possible progress toward the goals."
                ],
                [
                  "Openness",
                  "The team and stakeholders are open about the work and the challenges."
                ],
                [
                  "Respect",
                  "Team members respect each other as capable, independent people, and are respected by the people they work with."
                ],
                [
                  "Courage",
                  "Team members have the courage to do the right thing and to work on tough problems."
                ]
              ]
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Watch the wording",
              "text": "\"Commitment\" in the values means dedication to goals and to each other. It does not mean promising that every Sprint Backlog item will be finished. The Sprint Backlog is a forecast."
            },
            {
              "type": "scenario",
              "situation": "A developer finds a serious security flaw late in the Sprint. Fixing it means the Sprint Goal may be at risk, and she worries the manager will be upset.",
              "question": "Which values guide her, and what should she do?",
              "answer": "Courage and openness: she should raise the flaw with the team at once, so the Developers and the Product Owner can renegotiate scope. Hiding it would break transparency and lower quality, which Scrum does not allow."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Learn the five values as a set. A distractor often adds a plausible extra value such as \"transparency\" or \"simplicity\"; transparency is a pillar, not a value."
            }
          ],
          "keyTerms": [
            {
              "term": "Scrum values",
              "def": "Commitment, Focus, Openness, Respect and Courage."
            },
            {
              "term": "Commitment (value)",
              "def": "Dedication to the team's goals and to supporting each other; not a guarantee of scope."
            },
            {
              "term": "Courage",
              "def": "Doing the right thing and tackling tough problems, even when it is uncomfortable."
            }
          ],
          "examTips": [
            "Pillars (transparency, inspection, adaptation) and values (commitment, focus, openness, respect, courage) are different lists; do not mix them.",
            "The Scrum Team members learn and explore the values as they work with the events and artifacts."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "The Scrum Values (Scrum.org)",
              "url": "https://www.scrum.org/resources/scrum-values"
            }
          ]
        },
        {
          "id": "1.2.2",
          "skill": "Describe Scrum as a lightweight, purposely incomplete framework and know what changed in the 2020 Scrum Guide.",
          "title": "A Lightweight Framework, and What Changed in 2020",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "Scrum is a **lightweight framework** that helps people, teams and organizations generate value through adaptive solutions for complex problems. It is **purposely incomplete**: it defines only the parts needed to put empiricism into practice, and leaves the rest to the people using it. Teams add their own practices, such as user stories, estimation techniques or test automation."
            },
            {
              "type": "h",
              "text": "Immutable core"
            },
            {
              "type": "p",
              "text": "Scrum's accountabilities, events, artifacts and rules are **immutable**. You can use only parts of Scrum, but the result is not Scrum. You may add practices inside the framework, as long as they do not replace or contradict it."
            },
            {
              "type": "h",
              "text": "Main changes in the 2020 Scrum Guide"
            },
            {
              "type": "ul",
              "items": [
                "**Less prescriptive**: the Daily Scrum's three questions and many other details were removed; the Guide is shorter.",
                "**One team, one product focus**: the separate \"Development Team\" was removed; there is one Scrum Team with Developers, a Product Owner and a Scrum Master.",
                "**Product Goal** was introduced as the long-term objective for the Scrum Team.",
                "**Commitments**: each artifact now has one: Product Goal, Sprint Goal and Definition of Done.",
                "**Self-managing** replaced \"self-organizing\": the team decides who does what, when and how.",
                "**Why** was added as a topic of Sprint Planning, alongside what and how.",
                "**Accountabilities** replaced \"roles\", and the language became less IT-specific."
              ]
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "If an answer requires a specific practice (story points, burn-down charts, the three Daily Scrum questions, a \"Sprint 0\", a hardening Sprint), check whether the Scrum Guide actually requires it. Usually it does not."
            }
          ],
          "keyTerms": [
            {
              "term": "Framework",
              "def": "A minimal structure that defines what must happen, but not every practice; teams fill in the rest."
            },
            {
              "term": "Immutable",
              "def": "Scrum's core elements cannot be changed; using only parts of Scrum is not Scrum."
            },
            {
              "term": "Self-managing",
              "def": "The Scrum Team internally decides who does what, when and how."
            },
            {
              "term": "Scrum Guide",
              "def": "The definitive description of Scrum, written by Ken Schwaber and Jeff Sutherland; current version November 2020."
            }
          ],
          "examTips": [
            "PSM I is based on the Scrum Guide. When a popular practice and the Guide disagree, the Guide wins.",
            "\"Scrum is a methodology\" or \"a process with defined steps\" is wrong wording; it is a framework."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "Scrum Guide revision history (scrumguides.org)",
              "url": "https://scrumguides.org/revisions.html"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q01",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "What are the three pillars of empiricism in Scrum?",
      "options": [
        "Planning, execution and review",
        "Transparency, inspection and adaptation",
        "Commitment, focus and courage",
        "Estimation, prioritization and delivery"
      ],
      "answer": [
        1
      ],
      "explanation": "Transparency, inspection and adaptation are the three pillars of empiricism. Commitment, focus and courage are three of the five Scrum values, a different list that is a common trap."
    },
    {
      "id": "d1-q02",
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A team inspects its Sprint Backlog every day, but the board has not been updated for a week and several \"in progress\" items were actually finished or abandoned. What is the main problem?",
      "options": [
        "The team needs a longer Daily Scrum to discuss every item",
        "The Scrum Master should update the board for the team",
        "Inspection without transparency is misleading, so the daily inspection is based on a false picture",
        "The Product Owner should take ownership of the Sprint Backlog"
      ],
      "answer": [
        2
      ],
      "explanation": "Inspection only works on an accurate picture; a stale board makes it misleading. The Developers own the Sprint Backlog and keep it transparent, so neither the Scrum Master nor the Product Owner should take it over, and a longer meeting does not fix the missing transparency."
    },
    {
      "id": "d1-q03",
      "skill": "1.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: Scrum's iterative, incremental approach is meant to optimize predictability and control risk.",
      "options": [
        "True, because short cycles give frequent feedback, so the team never goes long without learning whether it is on track",
        "True, but only when the full scope is fixed before the first Sprint",
        "False, because predictability comes from a detailed plan made at the start",
        "False, because Scrum is designed to remove all risk, not to control it"
      ],
      "answer": [
        0
      ],
      "explanation": "The Scrum Guide describes Scrum as iterative and incremental to optimize predictability and control risk. Fixing all scope up front is predictive planning, which works against empiricism, and no framework removes all risk."
    },
    {
      "id": "d1-q04",
      "skill": "1.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Scrum is founded on which two ideas? (Choose two.)",
      "options": [
        "Lean thinking",
        "Detailed up-front planning",
        "Empiricism",
        "Earned value management",
        "Phase-gate governance"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "The Scrum Guide names empiricism and lean thinking as Scrum's foundations. Detailed up-front planning and phase gates belong to predictive approaches, and earned value management is a project-control technique Scrum does not use."
    },
    {
      "id": "d1-q05",
      "skill": "1.2.1",
      "type": "multi",
      "difficulty": "easy",
      "question": "Which three are Scrum values? (Choose three.)",
      "options": [
        "Respect",
        "Transparency",
        "Focus",
        "Courage",
        "Velocity"
      ],
      "answer": [
        0,
        2,
        3
      ],
      "explanation": "The five values are commitment, focus, openness, respect and courage, so respect, focus and courage are right. Transparency is a pillar of empiricism, not a value, and velocity is an optional metric some teams use."
    },
    {
      "id": "d1-q06",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "During the Sprint, a developer realizes the team's chosen design will not scale. Saying so means admitting her own earlier mistake. Which Scrum value most directly supports raising it now?",
      "options": [
        "Focus",
        "Commitment",
        "Respect",
        "Courage"
      ],
      "answer": [
        3
      ],
      "explanation": "Courage means doing the right thing and working on tough problems even when it is uncomfortable. Openness also plays a part, but among the options courage fits best; focus is about concentrating on the Sprint's work, which this does not address."
    },
    {
      "id": "d1-q07",
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "A manager tells the team: \"You committed to the Sprint Backlog, so every item must be finished, even if you work the weekend.\" How should the Scrum Master respond?",
      "options": [
        "Agree, because commitment is a Scrum value and the forecast is a promise",
        "Explain that the team commits to the Sprint Goal, and that the Sprint Backlog is a forecast the Developers can renegotiate with the Product Owner",
        "Cancel the Sprint so the team is not overloaded",
        "Ask the Product Owner to remove items quietly so the manager does not notice"
      ],
      "answer": [
        1
      ],
      "explanation": "The commitment for the Sprint Backlog is the Sprint Goal; the selected items are a forecast, and scope may be clarified and renegotiated with the Product Owner as more is learned. Treating the forecast as a promise invites overtime and lower quality. Removing items quietly breaks transparency, and the Scrum Master cannot cancel a Sprint."
    },
    {
      "id": "d1-q08",
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "easy",
      "question": "How does the Scrum Guide describe Scrum?",
      "options": [
        "A complete methodology with detailed steps for every activity",
        "A project management process for fixed-scope work",
        "A lightweight framework for generating value through adaptive solutions for complex problems",
        "A set of engineering practices for software teams"
      ],
      "answer": [
        2
      ],
      "explanation": "Scrum is a lightweight framework and is purposely incomplete. It is not a methodology with detailed steps, it is not limited to fixed-scope projects, and it does not prescribe engineering practices; teams add those themselves."
    },
    {
      "id": "d1-q09",
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: An organization that uses Sprints and a Product Backlog but skips the Sprint Retrospective is still doing Scrum.",
      "options": [
        "True, because teams may tailor Scrum to their context",
        "True, as long as the team holds a retrospective every few Sprints",
        "False, because Scrum's elements are immutable; using only parts of Scrum is not Scrum",
        "False, because the Retrospective is the most important event and the others are optional"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide says its accountabilities, events, artifacts and rules are immutable; using only parts of Scrum is possible, but the result is not Scrum. Teams may add practices, but they may not drop core events. No event is \"optional\"."
    },
    {
      "id": "d1-q10",
      "skill": "1.2.2",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which three changes came with the 2020 Scrum Guide? (Choose three.)",
      "options": [
        "The Product Goal was introduced",
        "Each artifact received a commitment",
        "Story points became mandatory for estimation",
        "\"Self-managing\" replaced \"self-organizing\"",
        "The Daily Scrum's three questions became required"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The 2020 Guide added the Product Goal, gave each artifact a commitment (Product Goal, Sprint Goal, Definition of Done) and moved from self-organizing to self-managing. It removed the three Daily Scrum questions rather than requiring them, and it has never required story points."
    }
  ]
};
