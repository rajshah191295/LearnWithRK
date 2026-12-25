/* Business Analysis & Requirements track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons' data. Contract notes are general education, not legal advice.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'discovery-workshop': {
    quiz: [
      { q: 'What is <b>nemawashi</b> (根回し) before a workshop?',
        o: ['A formal approval document', 'Quiet one-to-one talks to hear concerns, so nobody is surprised in the room', 'The minutes of the meeting', 'A team-building game'], a: 1,
        why: 'Nemawashi prepares the ground: people raise concerns privately, and the meeting can focus on shared decisions.' },
      { q: 'Why start the ideas part with <b>silent writing</b>?',
        o: ['It is faster to read than to listen', 'To avoid taking minutes', 'Everyone contributes before senior voices set the tone', 'Because talking is not allowed in Japan'], a: 2,
        why: 'Writing first gives every person the same chance to add ideas, which matters in rooms with different ranks.' },
      { q: '8 people have 3 dots each. The top two themes get 9 and 7 dots. What share is that?',
        o: ['16%', '50%', '67%', '75%'], a: 2,
        why: '8 × 3 = 24 dots; 9 + 7 = 16; 16 ÷ 24 ≈ 67%.' },
      { q: 'The next step needs a budget. What should the analyst plan for?',
        o: ['Time for the ringi (稟議) approval to circulate', 'Nothing: the workshop decision is final', 'A second workshop with the same people', 'Skipping approval to save time'], a: 0,
        why: 'In many Japanese companies, spending goes through a written ringi approval up the hierarchy. It takes time, so put it in the schedule.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Design a 120-minute discovery workshop for a hospital that wants to cut patient waiting time. Participants: 2 doctors, 3 nurses, 2 reception staff, 1 IT lead. Write the agenda with timeboxes, how you will collect ideas fairly, and what you send afterwards.',
      hint: 'Timeboxes must add up to 120. Think about what you do before the day, how juniors get heard, how you choose, and what the minutes contain.',
      solution: [
        '# Before',
        '1:1 talks with a doctor, the head nurse, the IT lead',
        '',
        '# Agenda (120 min)',
        'Goal, rules, today’s data on waiting 10',
        'Walk through a patient visit (as-is) 25',
        'Silent writing: where does time go? 15',
        'Affinity grouping 20 · break 10',
        'Dot vote (8 people × 3 dots) 10',
        'Top themes → owners, next steps 20',
        '= 120 minutes',
        '',
        '# After',
        'Minutes the same day: decisions, open questions,',
        'actions with owner + date; budget → approval route'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'japan-requirements': {
    quiz: [
      { q: 'Which phase comes right after 要件定義 (requirements definition) in a typical Japanese SI project?',
        o: ['製造 (build)', 'テスト (test)', '受入・検収 (acceptance)', '基本設計 (basic design)'], a: 3,
        why: 'The usual chain is 企画 → 要件定義 → 基本設計 → 詳細設計 → 製造 → テスト → 受入・検収.' },
      { q: 'Who should make the decisions in 要件定義?',
        o: ['The client, with the vendor supporting and writing', 'The vendor alone', 'The offshore team', 'Whoever writes fastest'], a: 0,
        why: 'Requirements describe the client’s business. The vendor runs sessions, writes and checks feasibility, but the client decides and approves.' },
      { q: 'In general terms, how does a 準委任 contract differ from a 請負 contract?',
        o: ['準委任 is always cheaper', '準委任 pays for the work done; 請負 pays for a finished result', '請負 has no deliverables', 'They are the same'], a: 1,
        why: 'Broadly, quasi-mandate pays for effort without promising a finished product; a contract for work pays for a completed result. This is education only: check the actual contract and official sources.' },
      { q: 'Open issues went 12 → 9 → 5 → 2 → 0 over five weeks. Why track them in a 課題管理表?',
        o: ['To report staff performance', 'Because the IPA requires a fixed format', 'Every open question has an owner and due date, and nothing is signed with gaps', 'To make the document longer'], a: 2,
        why: 'An issue list keeps each open question visible with an owner, so the requirements are only approved when all are closed or consciously deferred.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You are the vendor-side analyst for a fictional retailer’s new inventory system. Write a one-page outline of the 要件定義書 (section headings with one line each), list three terms for a bilingual glossary, and write how changes are handled after approval.',
      hint: 'Think: scope and goals, business flows, function list, screens and reports, interfaces, data, non-functional (use the six IPA groups), migration, open issues, approval.',
      solution: [
        '# 要件定義書 outline',
        '1. Goals and scope (in / out of scope)',
        '2. 業務フロー: as-is and to-be business flows',
        '3. 機能一覧: function list with priority',
        '4. 画面・帳票一覧: screens and reports',
        '5. Interfaces: POS, accounting, suppliers',
        '6. Data: items, stock, locations',
        '7. 非機能要件: availability, performance, operation,',
        '   migration, security, system environment',
        '8. Open issues (課題) and assumptions',
        '9. Approval (承認) and version history',
        '',
        '# Glossary: 棚卸 tanaoroshi · stocktake',
        '締め日 shimebi · closing date · 検収 kenshu · acceptance',
        '',
        '# After approval: baseline v1.0; every change is a',
        '変更要求 with impact, cost, dates and client approval'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'uat-go-live': {
    quiz: [
      { q: 'Round 1 of UAT: 44 of 50 scenarios pass. The target is 95%. Result?',
        o: ['Pass: 44 is most of them', 'Fail: 88% is below 95%', 'Pass if the failures are blocked, not failed', 'Cannot tell'], a: 1,
        why: '44 ÷ 50 = 88%, below the agreed 95%. Blocked scenarios count as not passed.' },
      { q: 'When should exit criteria be agreed?',
        o: ['During the go/no-go meeting', 'After the first round of results', 'Before UAT starts', 'Only if there are problems'], a: 2,
        why: 'Criteria agreed in advance cannot be bent to fit the results or the date, so the decision becomes a check of facts.' },
      { q: 'A director asks for multi-currency two weeks before go-live. What is the analyst’s best first response?',
        o: ['Say no: scope is frozen', 'Say yes and ask the team to work weekends', 'Ignore it until after go-live', 'Run an impact analysis and bring options to the owner'], a: 3,
        why: 'Neither yes nor no: show the effort, retest and date impact, offer options (later release, workaround) and let the owner decide through change control.' },
      { q: 'After the rerun, 49 of 50 pass, sev-1 is closed and one cosmetic sev-3 is open. What is the call?',
        o: ['GO, with the sev-3 accepted and logged by the business owner', 'NO-GO until every defect is fixed', 'Restart UAT from zero', 'GO without telling anyone about the sev-3'], a: 0,
        why: '98% meets the 95% target and there is no open sev-1. A known, low-severity defect can be accepted formally with an owner and a fix date.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> UAT for a payroll system ends with 92 of 100 scenarios passed, one sev-1 (overtime pay calculated wrong for night shifts), and three sev-3 issues. Go-live is in 5 days and the exit criteria are ≥ 95% and no open sev-1. Write your recommendation for the go/no-go meeting.',
      hint: 'Check each criterion with the numbers, judge the risk of the sev-1 for real people, and give options with a clear recommendation and owner.',
      solution: [
        '# Status vs exit criteria',
        'Pass rate 92% vs ≥ 95% → not met',
        'Open sev-1: 1 (night-shift overtime) → not met',
        '',
        '# Risk',
        'Wrong pay for real employees: high impact, trust',
        '',
        '# Options',
        'A: fix sev-1, rerun failed scenarios, go in 1 week',
        'B: go live, pay night shifts by manual check',
        '   (risky, extra payroll work, error-prone)',
        '',
        '# Recommendation: NO-GO today; option A',
        'Rerun the 8 failed scenarios after the fix;',
        'sev-3s logged for release 1.1; owner signs decision'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
