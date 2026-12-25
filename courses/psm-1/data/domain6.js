/* Domain 6 of the PSM I course. Everything here is our own writing, based on the Scrum Guide 2020
   (https://scrumguides.org/, CC BY-SA 4.0), explained in our own words (CONTRIBUTING.md). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d6"] = {
  "id": "d6",
  "number": 6,
  "title": "The Scrum Master as Servant Leader and Coach",
  "weight": 12,
  "summary": "This domain covers how a Scrum Master works, not only what they are accountable for. Scrum Masters are true leaders who serve: they teach, coach, mentor and facilitate, they help the team become self-managing, and they help the organization adopt Scrum. Most questions are scenarios that ask for the best next step, where the right answer usually builds the team's own ability rather than solving the problem for them.",
  "objectives": [
    "Explain what \"a true leader who serves\" means and how it differs from command-and-control management.",
    "Choose between teaching, coaching, mentoring and facilitating for a given situation.",
    "Decide how a Scrum Master should handle impediments, conflict and organizational barriers."
  ],
  "tasks": [
    {
      "id": "6.1",
      "title": "Leadership stances",
      "lessons": [
        {
          "id": "6.1.1",
          "skill": "Explain servant leadership and how a Scrum Master differs from a manager or project manager.",
          "title": "A True Leader Who Serves",
          "minutes": 10,
          "content": [
            {
              "type": "p",
              "text": "The Scrum Guide calls Scrum Masters **true leaders who serve the Scrum Team and the larger organization**. Their influence comes from expertise, trust and example, not from formal authority. The goal is a team that needs the Scrum Master less over time, because it has learned to manage itself."
            },
            {
              "type": "table",
              "headers": [
                "A Scrum Master does",
                "A Scrum Master does not"
              ],
              "rows": [
                [
                  "Help the team understand Scrum and find its own solutions",
                  "Assign tasks or decide how work is done"
                ],
                [
                  "Make problems visible and help remove what the team cannot",
                  "Hide problems to protect the schedule"
                ],
                [
                  "Protect the team's focus and the framework's rules",
                  "Act as the team's secretary, messenger or boss"
                ],
                [
                  "Model the Scrum values",
                  "Make product decisions for the Product Owner"
                ]
              ]
            },
            {
              "type": "p",
              "text": "Servant leadership is not passive. A Scrum Master will step in firmly when the framework is being broken, for example if someone tries to change the Sprint Goal mid-Sprint or skip the Retrospective. Serving means doing what helps the team and organization most, not what is most comfortable."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "In \"what should the Scrum Master do first?\" questions, prefer answers that observe, ask, teach or coach before answers that dictate or escalate."
            },
            {
              "type": "scenario",
              "situation": "The Developers ask the Scrum Master to decide which of two technical designs to use, because they cannot agree.",
              "question": "What is the best response?",
              "answer": "Help the Developers reach their own decision, for example by facilitating a discussion of trade-offs or suggesting a quick experiment. Deciding for them would undermine self-management."
            }
          ],
          "keyTerms": [
            {
              "term": "Servant leadership",
              "def": "Leading by serving the needs of the team and organization, building their capability rather than directing them."
            },
            {
              "term": "Command and control",
              "def": "A management style based on directing and checking people's work; the opposite of self-management."
            }
          ],
          "examTips": [
            "A Scrum Master is not a project manager with a new title.",
            "Look for answers that increase the team's independence over time."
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
        },
        {
          "id": "6.1.2",
          "skill": "Choose between teaching, coaching, mentoring and facilitating.",
          "title": "Coaching, Facilitating, Teaching and Mentoring",
          "minutes": 11,
          "content": [
            {
              "type": "p",
              "text": "A Scrum Master switches between several **stances** depending on what the team needs. Scrum.org describes eight stances; four of them show up most often in exam scenarios."
            },
            {
              "type": "table",
              "headers": [
                "Stance",
                "What it looks like",
                "Use when"
              ],
              "rows": [
                [
                  "Teacher",
                  "Explains Scrum theory, rules and the reasons behind them.",
                  "People do not yet know the rule or its purpose."
                ],
                [
                  "Coach",
                  "Asks powerful questions so people find their own answers and grow.",
                  "People know enough to solve it themselves with support."
                ],
                [
                  "Mentor",
                  "Shares experience and advice from having done it before.",
                  "Someone wants guidance in a role, such as a new Product Owner."
                ],
                [
                  "Facilitator",
                  "Designs and guides a conversation or event so the group reaches its goal; stays neutral on the content.",
                  "A group needs to reach a decision or have a productive event."
                ]
              ]
            },
            {
              "type": "p",
              "text": "The other stances in the Scrum.org model are servant leader, impediment remover, manager (of the process, not the people) and change agent. Poor stances to avoid include acting as the team's scribe, secretary, \"Scrum police\" or hero who fixes everything."
            },
            {
              "type": "callout",
              "kind": "example",
              "title": "Example",
              "text": "A new Product Owner keeps writing tasks instead of outcomes. The Scrum Master first teaches why the Product Backlog should describe value, then mentors the PO with examples from past products, and later coaches with questions such as \"What problem does this item solve for the user?\""
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Facilitation in Scrum means helping, not chairing. The Scrum Master facilitates events as requested or needed; the team owns the outcome."
            }
          ],
          "keyTerms": [
            {
              "term": "Coaching",
              "def": "Helping people find their own answers through questions and reflection."
            },
            {
              "term": "Facilitation",
              "def": "Guiding a group process so it reaches its goal, while staying neutral on content."
            },
            {
              "term": "Mentoring",
              "def": "Sharing one's own experience and advice to help someone grow in a role."
            },
            {
              "term": "Teaching",
              "def": "Explaining knowledge, such as Scrum rules and why they exist."
            }
          ],
          "examTips": [
            "If people do not know a rule, teach first; if they know it but struggle, coach.",
            "The Scrum Master is not required to attend the Daily Scrum."
          ],
          "sources": [
            {
              "title": "The 8 Stances of a Scrum Master (Scrum.org)",
              "url": "https://www.scrum.org/resources/8-stances-scrum-master"
            },
            {
              "title": "What is a Scrum Master? (Scrum.org)",
              "url": "https://www.scrum.org/resources/what-is-a-scrum-master"
            }
          ]
        }
      ]
    },
    {
      "id": "6.2",
      "title": "Impediments and organizational change",
      "lessons": [
        {
          "id": "6.2.1",
          "skill": "Handle impediments, conflict and organizational barriers while supporting self-management.",
          "title": "Impediments, Self-Management and Organizational Change",
          "minutes": 12,
          "content": [
            {
              "type": "p",
              "text": "The Scrum Master **causes the removal of impediments** to the Scrum Team's progress. An impediment is something the team cannot easily resolve itself. Problems the team can solve, it should solve: that is how self-management grows."
            },
            {
              "type": "ol",
              "items": [
                "**Make it visible**: help the team name the problem openly.",
                "**Ask whether the team can solve it**: if yes, coach them to do so.",
                "**If not, act**: work with people outside the team, such as managers or other departments, to remove the barrier.",
                "**Learn**: discuss at the Retrospective how to prevent similar impediments."
              ]
            },
            {
              "type": "h",
              "text": "Conflict inside the team"
            },
            {
              "type": "p",
              "text": "Healthy disagreement is part of a self-managing team. The Scrum Master first lets the team try to resolve conflict itself, observes, and steps in by facilitating or coaching if the conflict becomes destructive or the team asks for help. Going straight to HR or a manager removes the team's chance to grow."
            },
            {
              "type": "h",
              "text": "Helping the organization"
            },
            {
              "type": "ul",
              "items": [
                "Lead, train and coach the organization in its Scrum adoption.",
                "Plan and advise Scrum implementations within the organization.",
                "Help employees and stakeholders understand and enact an empirical approach for complex work.",
                "Remove barriers between stakeholders and Scrum Teams."
              ]
            },
            {
              "type": "scenario",
              "situation": "Two developers argue in every Daily Scrum about code style. The rest of the team is tired of it.",
              "question": "What should the Scrum Master do first?",
              "answer": "Raise it with the team, for example at the Retrospective, and coach them to agree on a way forward, such as a shared coding standard added to the Definition of Done. Escalating to a manager first would bypass self-management."
            },
            {
              "type": "callout",
              "kind": "exam-tip",
              "title": "Exam tip",
              "text": "Typical order: let the team try, then coach or facilitate, then act outside the team. Answers that jump to \"fire\", \"escalate\" or \"decide for them\" are usually wrong."
            }
          ],
          "keyTerms": [
            {
              "term": "Impediment",
              "def": "A blocker the team cannot easily resolve by itself."
            },
            {
              "term": "Change agent",
              "def": "Someone who helps an organization change its culture and ways of working toward empiricism."
            }
          ],
          "examTips": [
            "\"Causes the removal\" does not mean \"personally removes every impediment\".",
            "Scrum Masters work across the organization, not just inside the team."
          ],
          "sources": [
            {
              "title": "The 2020 Scrum Guide (scrumguides.org)",
              "url": "https://scrumguides.org/scrum-guide.html"
            },
            {
              "title": "The 8 Stances of a Scrum Master (Scrum.org)",
              "url": "https://www.scrum.org/resources/8-stances-scrum-master"
            }
          ]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d6-q01",
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "How does the Scrum Guide describe Scrum Masters?",
      "options": [
        "Project managers for Scrum Teams",
        "True leaders who serve the Scrum Team and the larger organization",
        "Technical leads who approve designs",
        "Administrators who record team decisions"
      ],
      "answer": [
        1
      ],
      "explanation": "The Scrum Guide calls Scrum Masters true leaders who serve the Scrum Team and the larger organization. They are not project managers, technical approvers or secretaries."
    },
    {
      "id": "d6-q02",
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The Developers keep asking the Scrum Master to tell them who should pick up which task. What should the Scrum Master do?",
      "options": [
        "Assign tasks fairly until the team is more experienced",
        "Ask the Product Owner to assign the tasks",
        "Coach the Developers to organize their own work and decide together",
        "Escalate to the line manager"
      ],
      "answer": [
        2
      ],
      "explanation": "Self-managing teams decide who does what. Assigning tasks, even temporarily, keeps the team dependent; the Product Owner does not assign tasks either. Coaching builds the team's own ability, which is the Scrum Master's aim."
    },
    {
      "id": "d6-q03",
      "skill": "6.1.1",
      "type": "single",
      "difficulty": "hard",
      "question": "True or false: Because Scrum Masters are servant leaders, they should never challenge a decision made by management.",
      "options": [
        "True, because servant leaders follow the organization's hierarchy",
        "True, unless the Developers vote to challenge it",
        "False, but only the Product Owner may challenge management",
        "False: serving the organization includes having the courage to challenge decisions that harm empiricism or the team"
      ],
      "answer": [
        3
      ],
      "explanation": "Servant leadership is not passive obedience. Scrum Masters serve the organization by helping it understand empiricism and by removing barriers, which can mean respectfully challenging management, guided by the value of courage. Any team member may raise concerns; it is not limited to the Product Owner."
    },
    {
      "id": "d6-q04",
      "skill": "6.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "A new team does not know why the Sprint Retrospective exists and wants to skip it. Which stance should the Scrum Master take first?",
      "options": [
        "Teacher: explain the purpose of the Retrospective and why Scrum needs it",
        "Coach: ask questions until the team decides whether to keep it",
        "Manager: order them to attend",
        "Observer: let them skip it and see what happens"
      ],
      "answer": [
        0
      ],
      "explanation": "When people do not know a rule or its reason, teaching comes first. Coaching works when they already understand the basics. Ordering attendance does not build understanding, and letting them drop a core event means they are no longer doing Scrum."
    },
    {
      "id": "d6-q05",
      "skill": "6.1.2",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which two actions are examples of a Scrum Master facilitating? (Choose two.)",
      "options": [
        "Designing a Retrospective format that helps quiet members speak",
        "Deciding which improvement the team will adopt",
        "Helping the Product Owner and stakeholders run a productive workshop on the Product Goal",
        "Writing the Sprint Backlog for the Developers",
        "Presenting the Increment at the Sprint Review on the team's behalf"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Facilitation means designing and guiding a group process so the group reaches its goal, while staying neutral on the content. Choosing the improvement, writing the Sprint Backlog or presenting for the team take ownership away from the people who should hold it."
    },
    {
      "id": "d6-q06",
      "skill": "6.1.2",
      "type": "single",
      "difficulty": "hard",
      "question": "An experienced Product Owner asks the Scrum Master for advice on handling a demanding stakeholder, based on what has worked before. Which stance fits best?",
      "options": [
        "Teacher, explaining the Scrum Guide section on stakeholders",
        "Mentor, sharing experience from similar situations while leaving the decision to the Product Owner",
        "Manager, taking over the stakeholder relationship",
        "Impediment remover, removing the stakeholder from the Sprint Review"
      ],
      "answer": [
        1
      ],
      "explanation": "The PO is asking for experience-based advice, which is mentoring. Teaching the Guide does not answer a practical question the PO already understands in theory. Taking over or excluding the stakeholder would undermine the Product Owner's accountability and transparency."
    },
    {
      "id": "d6-q07",
      "skill": "6.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "The Developers are blocked because another department takes two weeks to approve every test environment request. They have tried and failed to speed it up. What should the Scrum Master do?",
      "options": [
        "Tell the Developers to work on something else and ignore it",
        "Extend the Sprint to make up for the delay",
        "Work with the other department and management to remove the barrier, since the team cannot solve it alone",
        "Ask the Product Owner to cancel the Sprint"
      ],
      "answer": [
        2
      ],
      "explanation": "This is an impediment the team cannot resolve itself, so the Scrum Master acts across the organization to remove it. Ignoring it leaves the problem in place, Sprints are not extended, and cancellation is only for an obsolete Sprint Goal."
    },
    {
      "id": "d6-q08",
      "skill": "6.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "Two Developers disagree strongly about an architecture choice, and the discussion is getting heated but still respectful. What should the Scrum Master do first?",
      "options": [
        "Make the decision to end the conflict quickly",
        "Report both Developers to their manager",
        "Observe and let the Developers try to resolve it, ready to facilitate if it becomes unproductive",
        "Remove one Developer from the team"
      ],
      "answer": [
        2
      ],
      "explanation": "Respectful disagreement is healthy in a self-managing team, so the Scrum Master first lets the Developers work it out and stands ready to facilitate. Deciding for them, escalating or changing team membership skips the team's chance to resolve it and harms trust."
    },
    {
      "id": "d6-q09",
      "skill": "6.2.1",
      "type": "multi",
      "difficulty": "medium",
      "question": "Which two activities help an organization adopt Scrum? (Choose two.)",
      "options": [
        "Helping stakeholders understand an empirical approach to complex work",
        "Creating detailed status reports so managers need not attend Sprint Reviews",
        "Planning and advising Scrum implementations across the organization",
        "Rewriting the Scrum Guide to fit existing processes",
        "Keeping Scrum Teams away from all stakeholders"
      ],
      "answer": [
        0,
        2
      ],
      "explanation": "Helping people understand empiricism and planning and advising implementations are listed among the Scrum Master's services to the organization. Status reports replace real inspection, changing Scrum to fit old processes is not Scrum, and Scrum Masters remove barriers between stakeholders and teams rather than building them."
    },
    {
      "id": "d6-q10",
      "skill": "6.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "A developer tells the Scrum Master that a build tool keeps failing. The team has the skills to fix it but expects the Scrum Master to handle \"impediments\". What is the best response?",
      "options": [
        "Fix the build tool personally, since removing impediments is the Scrum Master's job",
        "Coach the team to solve problems within its own ability, and help only with what it cannot resolve",
        "Log it for the next Sprint Retrospective and wait",
        "Ask the Product Owner to reorder the Product Backlog around it"
      ],
      "answer": [
        1
      ],
      "explanation": "The Scrum Master causes the removal of impediments, but problems the team can solve itself are not true impediments, and solving them builds self-management. Doing it personally creates dependence, and waiting for the Retrospective delays a problem that can be fixed now."
    }
  ]
};
