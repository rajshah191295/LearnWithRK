/* AI Safety track — "Check yourself" quizzes and "What would you do?" tasks for the Real world cases (builder B). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sf-safety-case': {
    quiz: [
      {
        q: 'What are the three basic parts of a <b>safety case</b>?',
        o: [
          'Budget, timeline and staff',
          'Claim, argument and evidence',
          'Prompt, model and output',
          'Risk, blame and apology'
        ],
        a: 1,
        why: 'A top claim is broken into sub-claims (the argument), and each sub-claim is backed by evidence a reviewer can check.'
      },
      {
        q: 'Which top claim is best?',
        o: [
          '“The Refund Assistant is safe.”',
          '“The Refund Assistant is acceptably safe for 5% of logged-in English-speaking users, for refunds up to $50.”',
          '“Nobody will ever misuse the Refund Assistant.”',
          '“The model was trained by experts.”'
        ],
        a: 1,
        why: 'A scoped claim can be checked and challenged. “It is safe” with no scope cannot.'
      },
      {
        q: 'A red team ran 300 data-leak probes and none worked. How should the case word this?',
        o: [
          '“The assistant cannot leak data.”',
          '“0 of 300 probes worked” — with the types of probes listed',
          '“Data leaks are impossible.”',
          'Leave it out because nothing was found'
        ],
        a: 1,
        why: 'Red teams find problems; they cannot prove there are none. Honest wording lets reviewers judge how strong the evidence is.'
      },
      {
        q: 'A reviewer finds an untested attack path for one sub-claim. What should happen?',
        o: [
          'Delete the sub-claim',
          'Ignore it — the launch date is fixed',
          'Record it as an open gap with an owner and a date, and decide if it blocks or becomes a condition',
          'Ask the reviewer not to write it down'
        ],
        a: 2,
        why: 'Defeaters are what reviews are for. Open gaps are tracked visibly with owners, and the decision rule says what they mean for the launch.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> Draft a mini safety case (top claim, three sub-claims, one piece of evidence each) for <b>MailMate</b>, a fictional AI that drafts replies to customer emails at a small bank. A human agent must approve every draft before it is sent.',
      hint: 'Scope the top claim. Think about wrong information, private data, harmful tone, and what the human approval step really guarantees.',
      solution: 'C0: MailMate is acceptably safe for drafting\nreplies to 20% of general-enquiry emails,\nEnglish only, with a human approving every\ndraft.\nC1: Drafts rarely contain wrong account or\nproduct facts.\nE1: 500-email eval: 4 factual errors (0.8%),\nall caught by the approving agent in a test.\nC2: Drafts never include another customer’s\ndata.\nE2: Drafts only see the current email thread\n(access control in code); 200 red-team\nprobes, 0 leaks.\nC3: Humans really review drafts, not\nrubber-stamp them.\nE3: Approval UI shows facts to check; sample\naudit of 50 approvals per week.\nGap: no tests yet for non-English emails —\nout of scope until tested.',
      lang: 'notes'
    }
  },

  'sf-incident': {
    quiz: [
      {
        q: 'Users report that an AI assistant is showing other customers’ data. What comes <b>first</b>?',
        o: [
          'Find the exact root cause before touching anything',
          'Contain the harm with the smallest switch that stops it, such as turning off the tool',
          'Write the public statement',
          'Find out which engineer made the change'
        ],
        a: 1,
        why: 'Contain first, diagnose second. A prepared feature flag can stop the harm in minutes.'
      },
      {
        q: 'Why do AI incidents often go unnoticed by normal monitoring?',
        o: [
          'AI systems never log anything',
          'Nothing crashes — the harm is in the content or actions, so error dashboards stay green',
          'They only happen at night',
          'Monitoring is not allowed for AI'
        ],
        a: 1,
        why: 'That is why output checks, user-report paths and sampled reviews matter for AI features.'
      },
      {
        q: '37 of 12,400 booking conversations showed someone else’s data. What share is that?',
        o: ['About 0.03%', 'About 0.3%', 'About 3%', 'About 30%'],
        a: 1,
        why: '37 ÷ 12,400 ≈ 0.003 = 0.3%. Small as a share — but each case is a real person’s data, so it is still serious.'
      },
      {
        q: 'What makes a post-incident review <b>blameless</b>?',
        o: [
          'Nobody is allowed to talk about mistakes',
          'It asks what let the problem happen and what caught it, and fixes systems rather than punishing people',
          'The incident is not written down',
          'Only managers attend'
        ],
        a: 1,
        why: 'People share facts openly when they are not afraid of blame, which leads to better fixes.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> A fictional recipe app’s AI starts suggesting a dangerous food-storage tip after a prompt update this morning. Three users have reported it. Write your first-hour plan: severity, containment, scope, and who you tell.',
      hint: 'Harm × reach × still live? What is the smallest switch? Which logs do you need? Who must know internally?',
      solution: 'Severity: SEV-1 — health risk, live, reach\nunknown.\nContain: roll back this morning’s prompt\nupdate (or turn off the tips feature) now.\nCheck: does the fallback still give the bad\ntip? Test 20 prompts.\nScope: search logs since the update for the\ntip; count conversations and users; keep the\nlogs.\nTell: incident lead, product owner, support\n(template reply), legal/safety lead.\nNext: message affected users with the\ncorrect guidance; add the case to the eval\nsuite; blameless review within a week.',
      lang: 'notes'
    }
  },

  'sf-launch-review': {
    quiz: [
      {
        q: 'Why agree the <b>decision rule</b> before the review meeting?',
        o: [
          'To keep the meeting short',
          'So nobody can bend the rule to fit the results once they are known',
          'Because the law requires exactly eight gates',
          'So the product manager can decide alone'
        ],
        a: 1,
        why: 'A rule fixed in advance keeps the decision honest and predictable, especially under deadline pressure.'
      },
      {
        q: 'The safety eval shows 0.8% unsafe replies against a 0.5% limit. What does the agreed rule say?',
        o: [
          'Go, because the other gates are green',
          'No-go until it is fixed and the same test set passes',
          'Raise the limit to 1%',
          'Re-test with easier questions'
        ],
        a: 1,
        why: 'Any red gate means no-go. After the fix, re-run the same set (here 3 of 1,000 = 0.3%) and review again.'
      },
      {
        q: 'What does <b>go with conditions</b> require?',
        o: [
          'Nothing — it is the same as go',
          'Named conditions, each with an owner and a date, met before or during launch as agreed',
          'A promise to fix things later, without details',
          'A bigger launch to collect more data'
        ],
        a: 1,
        why: 'Conditions without owners and dates tend to be forgotten.'
      },
      {
        q: 'Which is a good <b>rollback trigger</b>?',
        o: [
          '“If things look bad”',
          '“If the unsafe-reply rate is over 0.5% across any 1,000 replies, or there is any serious incident”',
          '“If the CEO complains”',
          '“After one year”'
        ],
        a: 1,
        why: 'A measurable trigger written in advance lets the team act fast without a new debate.'
      }
    ],
    tryit: {
      task: '<b>What would you do?</b> You chair the pre-launch review for <b>ShiftPal</b>, a fictional AI that suggests staff rotas for a hospital’s non-clinical teams (cleaning, catering). List the gates you would require, one piece of evidence for each, and the decision rule.',
      hint: 'Think about fairness (who gets bad shifts), labour rules, privacy, human approval, monitoring and rollback.',
      solution: 'Gates and evidence:\n1 Use & misuse: suggestions only; a manager\napproves every rota.\n2 Quality: 4 weeks of past data — rotas meet\ncover needs 98% of the time.\n3 Fairness: night and weekend shifts spread\nevenly (gap under 10% between groups).\n4 Rules: no rota breaks rest-time rules\n(checked by code).\n5 Privacy: only needed staff data used;\naccess logged.\n6 Human oversight: easy override; reasons\nshown.\n7 Monitoring & rollback: weekly fairness\nreport; switch back to manual rotas in 1\nday.\nRule: any red → no-go; amber → go to one\nteam first with a named condition.',
      lang: 'notes'
    }
  }
});
