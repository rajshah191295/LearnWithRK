/* API Design track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons (realworld.js).
 * Sakura Mart, Hikari Books and all names are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'client-team-spec': {
    quiz: [
      { q: 'Why generate the client’s specification document from the OpenAPI file?', o: ['Clients cannot read YAML', 'So the reviewed document and the real contract never drift apart', 'Excel files are smaller', 'Because it is required by law in Japan'], a: 1,
        why: 'One source, many outputs. Hand-edited copies go out of date. (It is a common practice, not a legal rule.)' },
      { q: 'What is a 質疑応答表 used for?', o: ['Tracking numbered questions, owners, due dates and answers', 'Listing server costs', 'Recording test results', 'Writing the release notes'], a: 0,
        why: 'A Q&A log makes every decision traceable, which matters at review and acceptance.' },
      { q: 'Which value represents a moment in Japan time without ambiguity?', o: ['2026-04-01 09:00', '04/01 9am', '2026-04-01T09:00:00+09:00', '1 April, morning'], a: 2,
        why: 'ISO 8601 with an offset fixes the instant. Plain dates are for calendar days, not moments.' },
      { q: 'After approval of v1.0, the client asks for a new optional field. What is the clean path?', o: ['Edit the approved document silently', 'Refuse all changes', 'Start v2.0 immediately', 'Record it as a change, add it additively, and issue v1.1 with a revision-history row'], a: 3,
        why: 'Additive changes keep compatibility; the revision history shows what changed against the approved baseline.' }
    ],
    tryit: {
      task: 'You start an API project for a client in Japan. Write the conventions block and the first revision-history and Q&amp;A entries you would put at the top of <code>openapi.yaml</code>.',
      hint: 'Cover naming, errors, times and dates, paging, auth; then a draft revision row and two real open questions with owners.',
      solution: [
        '# conventions (to agree in the first review)',
        '#  fields  camelCase · ids are strings',
        '#  errors  RFC 9457 application/problem+json',
        '#  times   ISO 8601 with offset (+09:00)',
        '#  dates   YYYY-MM-DD for business days',
        '#  paging  cursor, limit default 20, max 100',
        '#  auth    bearer token, scopes per resource',
        '# 改訂履歴',
        '#  0.1  2026-04-01  first draft  (vendor)',
        '# 質疑応答表',
        '#  Q1  Must points update in real time?   owner: client  due 04-05',
        '#  Q2  Which timezone do reports use?     owner: client  due 04-05'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'breaking-change-incident': {
    quiz: [
      { q: 'Why did the server dashboard stay green during the incident?', o: ['Monitoring was switched off', 'The API returned valid 200 responses; the failure happened in old app versions', 'The rollback hid it', 'Crashes are always reported as 5xx'], a: 1,
        why: 'A breaking change often succeeds on the server. Only client-side errors by app version reveal it.' },
      { q: '120,000 active users, 38% on old versions. How many were affected?', o: ['38,000', '74,400', '120,000', '45,600'], a: 3,
        why: '120,000 × 0.38 = 45,600.' },
      { q: 'What is the safe way to rename a field?', o: ['Expand (send both), migrate clients, then contract (remove the old one)', 'Rename it on a quiet night', 'Rename it and force all apps to update the same day', 'Never change anything'], a: 0,
        why: 'Expand–migrate–contract keeps every client working at every step.' },
      { q: 'Which follow-up fixes the system rather than blaming a person?', o: ['A warning to the engineer', 'A rule that only seniors may deploy', 'An OpenAPI diff in CI plus consumer contract tests', 'Fewer releases per year'], a: 2,
        why: 'Automatic checks catch the next rename whoever writes it. Blameless postmortems aim at the process.' }
    ],
    tryit: {
      task: 'Write a short postmortem summary for the incident: impact, timeline (5 lines), root cause and three actions with owners.',
      hint: 'Use the numbers from the lesson; the root cause is about missing checks, not a person.',
      solution: [
        '# Postmortem: order history crash (API 2.8)',
        '# impact: ~45,600 users (38% on app <= 5.1), 52 min',
        '# 10:00 API 2.8 deployed (total -> totalAmount)',
        '# 10:05 crash rate on order screen jumps to ~38%',
        '# 10:40 support tickets spike; deploy suspected',
        '# 10:52 rollback to 2.7',
        '# 11:10 crash rate normal',
        '# root cause: no breaking-change check; no tests',
        '#   from the app versions\' point of view',
        '# actions:',
        '#  1 OpenAPI diff fails CI on breaking  (backend lead)',
        '#  2 consumer contract tests per app    (mobile lead)',
        '#  3 crash alerts split by app version  (SRE)'
      ].join('\n'),
      lang: 'yaml'
    }
  },
  'api-review-checklist': {
    quiz: [
      { q: 'POST /getCustomerPoints reads data. Which checklist items does it fail?', o: ['Only docs', 'Naming (verb in the path) and method (POST for a safe read)', 'Only rate limits', 'None'], a: 1,
        why: 'It should be GET /customers/{customerId}/points: a noun path and a safe, cacheable method.' },
      { q: 'Any valid token can read any customer’s points by changing the id. What is this called?', o: ['Rate limiting', 'Over-fetching', 'Broken object-level authorisation', 'Cache poisoning'], a: 2,
        why: 'Authentication alone is not enough; each request must check access to that specific object.' },
      { q: 'Which items can a linter check automatically?', o: ['Whether the resource fits the client’s real need', 'Business priorities', 'Contract negotiations', 'Naming style, status codes used, presence of error schemas and examples'], a: 3,
        why: 'Automate the mechanical checks so human review can focus on meaning.' },
      { q: 'When is the cheapest moment to review an API?', o: ['On the spec, before code is written', 'After the first client release', 'During the load test', 'After the first incident'], a: 0,
        why: 'Changing a YAML file costs minutes; changing a released contract costs a migration.' }
    ],
    tryit: {
      task: 'Review this proposal against the nine-item checklist and write the fixed version: <code>GET /deleteCoupon?code=SPRING26</code> returning <code>200 {"ok": false, "msg": "not found"}</code>.',
      hint: 'Which method should delete? Where does the code belong? What should “not found” look like?',
      solution: [
        '# fails: naming, method (GET must be safe), status & errors',
        'DELETE /coupons/SPRING26',
        '-> 204 No Content',
        '-> 404 Not Found',
        '   Content-Type: application/problem+json',
        '   { "type": "https://fern.example/probs/no-coupon",',
        '     "title": "Coupon not found", "status": 404 }',
        'security: [ { bearer: [coupons:write] } ]',
        '# idempotent: a second DELETE returns 404, state unchanged'
      ].join('\n'),
      lang: 'yaml'
    }
  }
});
