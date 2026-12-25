/* Domain 1 of the course. Copy this file as domain2.js, domain3.js… (one per exam domain) and add each
   to index.html. Everything is our own writing: explanations, scenarios and questions (CONTRIBUTING.md).
   Content blocks: p, h, ul, ol, table, callout, scenario. **bold** works inside text. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.domains = window.COURSE_DATA.domains || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];

window.COURSE_DATA.domains["d1"] = {
  "id": "d1",
  "number": 1,
  "title": "FILL-IN domain title",
  "weight": 25,
  "summary": "FILL-IN: what this domain tests, in three or four sentences.",
  "objectives": [
    "FILL-IN: one thing the learner can do after this domain."
  ],
  "tasks": [
    {
      "id": "1.1",
      "title": "FILL-IN task statement from the exam guide (in our own words)",
      "lessons": [
        {
          "id": "1.1.1",
          "skill": "FILL-IN the skill this lesson covers.",
          "title": "FILL-IN lesson title",
          "minutes": 10,
          "content": [
            { "type": "p", "text": "FILL-IN opening paragraph with the **key idea**." },
            { "type": "h", "text": "FILL-IN heading" },
            { "type": "ul", "items": ["FILL-IN point", "FILL-IN point"] },
            { "type": "table", "headers": ["Term", "Meaning"], "rows": [["FILL-IN", "FILL-IN"]] },
            { "type": "callout", "kind": "tip", "title": "Exam tip", "text": "FILL-IN" },
            { "type": "scenario", "situation": "FILL-IN a short work situation.", "question": "FILL-IN what should they do?", "answer": "FILL-IN the answer and why." }
          ],
          "keyTerms": [{ "term": "FILL-IN", "def": "FILL-IN" }],
          "examTips": ["FILL-IN how this shows up in questions."],
          "sources": [{ "title": "FILL-IN official documentation page", "url": "https://example.com/" }]
        }
      ]
    }
  ],
  "quiz": [
    {
      "id": "d1-q1", "skill": "1.1.1", "type": "single", "difficulty": "easy",
      "question": "FILL-IN a scenario question?",
      "options": ["FILL-IN right", "FILL-IN wrong", "FILL-IN wrong", "FILL-IN wrong"],
      "answer": [0],
      "explanation": "FILL-IN why the right answer is right and the tempting one is wrong."
    },
    {
      "id": "d1-q2", "skill": "1.1.1", "type": "multi", "difficulty": "medium",
      "question": "FILL-IN a question with two right answers? (Choose two.)",
      "options": ["FILL-IN right", "FILL-IN wrong", "FILL-IN right", "FILL-IN wrong", "FILL-IN wrong"],
      "answer": [0, 2],
      "explanation": "FILL-IN"
    }
  ]
};
