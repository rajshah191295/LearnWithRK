/* Domain 2 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d2"] = {
  "id": "d2",
  "number": 2,
  "title": "The Scrum Team and its Accountabilities",
  "weight": 18,
  "summary": "This domain covers who is in a Scrum Team and what each member is accountable for. You need to know the team's shape (small, cross-functional, self-managing, no sub-teams or titles), and the three accountabilities: Developers, Product Owner and Scrum Master. Many questions describe a conflict, such as a manager assigning tasks or a committee acting as Product Owner, and ask who decides.",
  "objectives": [
    "Describe the Scrum Team: size, cross-functionality, self-management and the absence of sub-teams and hierarchies.",
    "State what the Developers are accountable for.",
    "State what the Product Owner is accountable for and why the role is one person.",
    "State what the Scrum Master is accountable for and how they serve the team, the Product Owner and the organization."
  ],
  "tasks": [
    {
      "id": "2.1",
      "title": "The Scrum Team",
      "lessons": [
        {
          "id": "2.1.1",
          "skill": "Describe the Scrum Team as one small, cross-functional, self-managing unit with no sub-teams or hierarchies.",
          "title": "One Team: Small, Cross-Functional, Self-Managing",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The fundamental unit of Scrum is a small team of people: the **Scrum Team**. It has one Scrum Master, one Product Owner and Developers. Within the team there are **no sub-teams and no hierarchies**. It is a cohesive unit of professionals focused on one objective at a time: the Product Goal."
            },
            {
              "type": "table",
              "headers": [
                "Characteristic",
                "What it means"
              ],
              "rows": [
                [
                  "Small",
                  "Typically 10 or fewer people: small enough to stay nimble, large enough to do significant work in a Sprint."
                ],
                [
                  "Cross-functional",
                  "Together the members have all the skills needed to create value each Sprint."
                ],
                [
                  "Self-managing",
                  "The team decides internally who does what, when and how."
                ],
                [
                  "Accountable as a whole",
                  "The entire Scrum Team is accountable for creating a valuable, useful Increment every Sprint."
                ]
              ]
            },
            {
              "type": "p",
              "text": "If a Scrum Team becomes too large, the Guide suggests reorganizing into **multiple cohesive Scrum Teams**, each focused on the same product. They share the same Product Goal, Product Backlog and Product Owner."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Common traps",
              "text": "There is no \"test team\", \"architecture sub-team\" or \"lead developer\" title in Scrum. Specialists may exist, but accountability belongs to the Developers as a whole."
            },
            {
              "type": "scenario",
              "situation": "A Scrum Team of 14 people struggles to finish its Daily Scrum in 15 minutes and communication is slow.",
              "question": "What is a sensible option for the Scrum Master to raise with the team?",
              "answer": "Suggest the team consider splitting into two cohesive Scrum Teams working from the same Product Backlog with the same Product Owner. Extending the Daily Scrum or creating sub-teams inside one Scrum Team would not fit Scrum."
            }
          ],
          "keyTerms": [
            {
              "term": "Scrum Team",
              "def": "One Scrum Master, one Product Owner and Developers; typically 10 or fewer people."
            },
            {
              "term": "Cross-functional",
              "def": "Having all the skills needed to create value each Sprint."
            },
            {
              "term": "No sub-teams",
              "def": "A Scrum Team has no internal sub-teams or hierarchies."
            }
          ],
          "examTips": [
            "The whole Scrum Team, not only the Developers, is accountable for a valuable, useful Increment every Sprint.",
            "\"Typically 10 or fewer\" is guidance, not a hard limit; the reasoning is communication and nimbleness."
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
      "id": "2.2",
      "title": "The three accountabilities",
      "lessons": [
        {
          "id": "2.2.1",
          "skill": "Describe the four things Developers are always accountable for.",
          "title": "Developers",
          "minutes": 9,
          "content": [
            {
              "type": "p",
              "text": "**Developers** are the people in the Scrum Team committed to creating any aspect of a usable Increment each Sprint. \"Developer\" does not mean programmer: testers, designers, analysts and writers are all Developers if they do the work of the Sprint."
            },
            {
              "type": "h",
              "text": "Developers are always accountable for"
            },
            {
              "type": "ol",
              "items": [
                "Creating a plan for the Sprint: the **Sprint Backlog**.",
                "Instilling quality by adhering to a **Definition of Done**.",
                "Adapting their plan each day toward the **Sprint Goal**.",
                "Holding each other accountable as professionals."
              ]
            },
            {
              "type": "p",
              "text": "Because the Developers own the Sprint Backlog, nobody outside them, including a manager, the Product Owner or the Scrum Master, tells them how to turn Product Backlog items into Increments."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Who sizes Product Backlog items? The Developers who will do the work. Who decides how the work is done? The Developers. Who owns the Sprint Backlog? The Developers."
            },
            {
              "type": "scenario",
              "situation": "A project manager joins the Daily Scrum and starts assigning tasks to each developer.",
              "question": "What should happen?",
              "answer": "The Developers decide who does what; the Scrum Master should coach the manager on self-management and help the Developers keep the Daily Scrum as their own event."
            }
          ],
          "keyTerms": [
            {
              "term": "Developers",
              "def": "Scrum Team members who create any aspect of a usable Increment each Sprint."
            },
            {
              "term": "Sprint Backlog ownership",
              "def": "The Sprint Backlog is a plan by and for the Developers."
            }
          ],
          "examTips": [
            "The Developers' skills vary by domain of work; Scrum does not define job titles within the Developers.",
            "If a Product Owner or Scrum Master works on Sprint Backlog items, they take part in that work as Developers."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "What is a Developer in Scrum? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-is-a-scrum-developer"
            }
          ]
        },
        {
          "id": "2.2.2",
          "skill": "State what the Product Owner is accountable for and why it is one person.",
          "title": "Product Owner",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "The **Product Owner** is accountable for **maximizing the value of the product** resulting from the work of the Scrum Team. How this is done varies across organizations and teams."
            },
            {
              "type": "h",
              "text": "Effective Product Backlog management"
            },
            {
              "type": "ul",
              "items": [
                "Developing and explicitly communicating the **Product Goal**.",
                "Creating and clearly communicating Product Backlog items.",
                "**Ordering** Product Backlog items.",
                "Ensuring the Product Backlog is transparent, visible and understood."
              ]
            },
            {
              "type": "p",
              "text": "The Product Owner may **delegate** this work to others, but **remains accountable**. The Product Owner is **one person, not a committee**. They may represent the needs of many stakeholders, but anyone who wants to change the Product Backlog does so by convincing the Product Owner. For the Product Owner to succeed, the entire organization must **respect their decisions**, which are visible in the content and ordering of the Product Backlog and in the Increment at the Sprint Review."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Only the Product Owner can cancel a Sprint, and only the Product Owner orders the Product Backlog. Stakeholders influence through the Product Owner."
            },
            {
              "type": "scenario",
              "situation": "A steering committee of five directors votes each week on what the team should build next.",
              "question": "Is this consistent with Scrum?",
              "answer": "No. The committee may advise, but one Product Owner must be accountable for the Product Backlog and its ordering. The Scrum Master should help the organization understand why a single accountable person matters for value and speed."
            }
          ],
          "keyTerms": [
            {
              "term": "Product Owner",
              "def": "The one person accountable for maximizing product value and for effective Product Backlog management."
            },
            {
              "term": "Ordering",
              "def": "Arranging Product Backlog items in the sequence that best delivers value; Scrum uses \"ordered\", not just \"prioritized\"."
            },
            {
              "term": "Delegation",
              "def": "The Product Owner may let others do Product Backlog work but stays accountable."
            }
          ],
          "examTips": [
            "Delegating Product Backlog work never transfers the accountability.",
            "The Product Owner is a member of the Scrum Team, not an outside customer."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "What is a Product Owner? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-is-a-product-owner"
            }
          ]
        },
        {
          "id": "2.2.3",
          "skill": "State what the Scrum Master is accountable for.",
          "title": "Scrum Master",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "The **Scrum Master** is accountable for **establishing Scrum** as defined in the Scrum Guide, by helping everyone understand Scrum theory and practice, both within the Scrum Team and the organization. The Scrum Master is also accountable for the **Scrum Team's effectiveness**, by enabling the team to improve its practices within the framework."
            },
            {
              "type": "table",
              "headers": [
                "Serves",
                "Examples of how"
              ],
              "rows": [
                [
                  "The Scrum Team",
                  "Coaching self-management and cross-functionality; helping focus on high-value Increments that meet the Definition of Done; causing the removal of impediments; ensuring events take place, are positive and productive, and stay within the timebox."
                ],
                [
                  "The Product Owner",
                  "Helping find techniques for Product Goal definition and Product Backlog management; helping the team see the need for clear, concise items; helping establish empirical product planning; facilitating stakeholder collaboration."
                ],
                [
                  "The organization",
                  "Leading, training and coaching Scrum adoption; planning and advising implementations; helping people understand an empirical approach; removing barriers between stakeholders and Scrum Teams."
                ]
              ]
            },
            {
              "type": "p",
              "text": "Scrum Masters are **true leaders who serve** the Scrum Team and the larger organization. Domain 6 looks at the leadership stances in depth."
            },
            {
              "type": "callout",
              "kind": "warning",
              "title": "Not a project manager",
              "text": "The Scrum Master does not assign tasks, approve work, own the Sprint Backlog or make product decisions. \"Ensuring events take place\" does not mean running every meeting; the Daily Scrum, for example, belongs to the Developers."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "\"Causing the removal of impediments\" is the wording: the Scrum Master does not have to remove each impediment personally, and should help the team solve problems it can solve itself."
            }
          ],
          "keyTerms": [
            {
              "term": "Scrum Master",
              "def": "Accountable for establishing Scrum and for the Scrum Team's effectiveness."
            },
            {
              "term": "Impediment",
              "def": "Anything that blocks the team's progress that it cannot easily resolve itself."
            },
            {
              "term": "Team effectiveness",
              "def": "How well the Scrum Team improves its practices and delivers value within the framework."
            }
          ],
          "examTips": [
            "The Scrum Master serves three groups: the Scrum Team, the Product Owner and the organization. Learn one example for each.",
            "Answers where the Scrum Master decides for the team are usually wrong; answers where they teach, coach or facilitate are usually right."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "What is a Scrum Master? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-is-a-scrum-master"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d2-q01",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Who is in a Scrum Team?",
      "options": [
        "The Developers only; the Product Owner and Scrum Master support from outside",
        "One Product Owner, one Scrum Master and Developers",
        "A project manager, a Product Owner and Developers",
        "The Developers and all stakeholders"
      ],
      "answer": [
        1
      ],
      "explanation": "A Scrum Team consists of one Scrum Master, one Product Owner and Developers. There is no project manager in Scrum, and stakeholders collaborate with the team but are not members of it."
    },
    {
      "id": "d2-q02",
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A manager wants to form a separate \"QA sub-team\" inside the Scrum Team to test everything at the end of each Sprint. What is the best response?",
      "options": [
        "Agree, because specialists are more efficient in their own group",
        "Agree, but only for Sprints longer than two weeks",
        "Explain that Scrum Teams have no sub-teams; testing is part of the Developers' work toward the Definition of Done throughout the Sprint",
        "Move the testers to a separate Scrum Team that only tests"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide says there are no sub-teams or hierarchies in a Scrum Team. Testing is part of creating a Done Increment, so it belongs inside the Developers' work all Sprint. A test-only team cannot create a usable Increment, so it is not cross-functional."
    },
    {
      "id": "d2-q03",
      "skill": "2.1.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which two statements describe a Scrum Team? (Choose two.)",
      "options": [
        "It is self-managing: it decides internally who does what, when and how",
        "It must include a technical lead who approves designs",
        "It is cross-functional: members have all the skills needed to create value each Sprint",
        "It must have exactly seven Developers",
        "Its members report task progress to the Scrum Master daily"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Self-management and cross-functionality are defining traits of a Scrum Team. Scrum has no approving lead role, the size guidance is \"typically 10 or fewer\" rather than a fixed number, and Developers inspect progress with each other at the Daily Scrum, not report to the Scrum Master."
    },
    {
      "id": "d2-q04",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "easy",
      "question": "Who is accountable for creating the Sprint Backlog?",
      "options": [
        "The Developers",
        "The Product Owner",
        "The Scrum Master",
        "The stakeholders"
      ],
      "answer": [
        0
      ],
      "explanation": "Creating a plan for the Sprint, the Sprint Backlog, is one of the Developers' accountabilities. The Product Owner brings the Product Backlog and helps with the \"why\" and \"what\", but the plan belongs to the Developers."
    },
    {
      "id": "d2-q05",
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "True or false: In Scrum, only people who write code are called Developers.",
      "options": [
        "True, because Scrum was created for software teams",
        "True, but testers may join the Daily Scrum as guests",
        "False: anyone in the Scrum Team who creates any aspect of a usable Increment is a Developer",
        "False, because Developers are the people who approve the Increment"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Guide uses \"Developers\" for everyone committed to creating any aspect of a usable Increment, whatever their specialty. Testers, designers and analysts doing Sprint work are Developers, not guests, and nobody \"approves\" the Increment; it is Done when it meets the Definition of Done."
    },
    {
      "id": "d2-q06",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A senior executive asks the Developers directly to add a feature to the current Sprint. What should the Developers do?",
      "options": [
        "Add it, because the executive outranks the Product Owner",
        "Refer the request to the Product Owner, who decides on the Product Backlog and its order",
        "Ask the Scrum Master to decide whether to add it",
        "Refuse and tell the executive to wait for the Sprint Review"
      ],
      "answer": [
        1
      ],
      "explanation": "People who want to change the Product Backlog do so by convincing the Product Owner, and the organization must respect the Product Owner's decisions. The Scrum Master does not make product decisions, and simply refusing is less helpful than routing the request correctly."
    },
    {
      "id": "d2-q07",
      "skill": "2.2.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which three are part of the Product Owner's accountability for effective Product Backlog management? (Choose three.)",
      "options": [
        "Developing and explicitly communicating the Product Goal",
        "Ordering Product Backlog items",
        "Deciding how the Developers build each item",
        "Ensuring the Product Backlog is transparent, visible and understood",
        "Estimating the size of every Product Backlog item"
      ],
      "answer": [
        0,
        1,
        3
      ],
      "explanation": "The Guide lists the Product Goal, creating and communicating items, ordering items, and keeping the backlog transparent and understood. How to build the work and sizing it are the Developers' calls."
    },
    {
      "id": "d2-q08",
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "hard",
      "question": "A Product Owner is overloaded and asks a business analyst on the team to write and refine most Product Backlog items. What is true?",
      "options": [
        "This is allowed; the Product Owner remains accountable for the Product Backlog",
        "This is not allowed; only the Product Owner may touch the Product Backlog",
        "The business analyst now becomes a second Product Owner",
        "The accountability passes to the business analyst until the PO is available"
      ],
      "answer": [
        0
      ],
      "explanation": "The Product Owner may have others do the Product Backlog work but stays accountable. There is never more than one Product Owner, and delegating the work does not hand over the accountability."
    },
    {
      "id": "d2-q09",
      "skill": "2.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "Which statement best describes what the Scrum Master is accountable for?",
      "options": [
        "Delivering the Increment on time and on budget",
        "Assigning and tracking the Developers' tasks",
        "Establishing Scrum and the Scrum Team's effectiveness",
        "Maximizing the value of the product"
      ],
      "answer": [
        2
      ],
      "explanation": "The Scrum Master is accountable for establishing Scrum as defined in the Guide and for the Scrum Team's effectiveness. Maximizing product value is the Product Owner's accountability, and assigning tasks is not done by anyone outside the Developers."
    },
    {
      "id": "d2-q10",
      "skill": "2.2.3",
      "type": "multi",
      "difficulty": "hard",
      "question": "Which two are ways the Scrum Master serves the organization? (Choose two.)",
      "options": [
        "Leading, training and coaching the organization in its Scrum adoption",
        "Writing performance reviews for the Developers",
        "Removing barriers between stakeholders and Scrum Teams",
        "Approving the Product Owner's ordering of the Product Backlog",
        "Reporting each Developer's velocity to management"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "The Guide lists leading, training and coaching Scrum adoption and removing barriers between stakeholders and Scrum Teams among the services to the organization. Performance reviews, approving the PO's decisions and reporting individual velocity are not Scrum Master accountabilities and would undermine self-management."
    }
  ]
};
