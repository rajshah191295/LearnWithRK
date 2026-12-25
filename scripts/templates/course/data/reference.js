/* Course facts, study roadmap and reference pages. examInfo facts change: say where they come from and
   when they were checked (in `sources`). */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.examInfo = {
  "code": "FILL-IN exam code",
  "name": "FILL-IN full exam name",
  "level": "FILL-IN",
  "status": "FILL-IN (checked FILL-IN date)",
  "questions": "FILL-IN number and types of questions",
  "duration": "FILL-IN minutes",
  "durationNote": "",
  "scoring": "FILL-IN how it is scored",
  "passingScore": 700,
  "price": "FILL-IN",
  "languages": "FILL-IN",
  "delivery": "FILL-IN test centre / online",
  "validity": "FILL-IN",
  "retake": "FILL-IN",
  "officialUrl": "https://example.com/",
  "domains": [{ "n": 1, "title": "FILL-IN", "weight": 25 }],
  "audience": "FILL-IN who the exam is for",
  "notes": [],
  "sources": [{ "title": "FILL-IN official exam page", "url": "https://example.com/" }],
  "examsIntro": "FILL-IN: how many practice papers, questions and minutes; how the scaled score is estimated.",
  "servicesTitle": "Key services cheat sheet"
};
/* Study plan shown on the Roadmap page. `auto` ticks an item by itself:
   task:<id>[,<id>] = all lessons of those tasks read · quiz:<domain> = 80%+ on that domain quiz ·
   exam:<examId> = that practice exam sat · examall:<id>,<id> · quizany:weak = any weak-skills quiz. */
window.COURSE_DATA.roadmap = [
  { n: 1, label: "Week", title: "Domain 1 · FILL-IN (25%)", hours: "4–5 h", items: [
    { id: "r1a", t: "Task 1.1 lessons", link: "#learn-d1", auto: "task:1.1" },
    { id: "r1b", t: "Score 80%+ on the Domain 1 quiz", link: "#quiz-d1", auto: "quiz:d1" }] },
  { n: 2, label: "Week", title: "Practice exam and review", hours: "4 h", items: [
    { id: "r2a", t: "Run all flashcards once", link: "#flashcards" },
    { id: "r2b", t: "Sit Practice Exam 1 (timed, no notes)", link: "#exams", auto: "exam:exam1" }] }
];
window.COURSE_DATA.resources = [
  { "category": "Official exam", "title": "FILL-IN official exam page", "url": "https://example.com/", "why": "FILL-IN" }
];
window.COURSE_DATA.services = [
  { "name": "FILL-IN", "what": "FILL-IN", "businessUse": "FILL-IN", "pricing": "FILL-IN", "chooseWhen": "FILL-IN", "examAngle": "FILL-IN", "sources": [] }
];
window.COURSE_DATA.glossary = [
  { "term": "FILL-IN", "def": "FILL-IN", "domain": 1 }
];
