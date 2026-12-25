/* Sales & Pre-sales for Engineers track: Real world lessons (level 'pro').
 * Selling to a Japanese enterprise, rescuing a deal at risk, handing over to delivery.
 * Uses the shared helpers from core.js (window.SPX). Step `line` numbers are 0-indexed lines of `code`.
 * Every step repaints its full end state through draw(a, k). Every class and id starts with spx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, SP = window.SPX;
  var S = [];

  /* ======================= 12. Selling to a Japanese Enterprise ======================= */
  var HOLDERS = ['Section chief', 'Security', 'Finance', 'Department head'];
  var STAMPS = ['Aoki', 'Chief', 'Security', 'Finance', 'Head'];
  var MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  var MARKS = { 0: 'first meeting', 3: 'budget request', 6: 'new fiscal year', 8: 'order' };
  if (STAMPS.length !== HOLDERS.length + 1 || MONTHS.length !== 9) throw new Error('japan-enterprise: data drifted');
  S.push(SP.lesson({
    level: 'pro', id: 'japan-enterprise', title: 'Selling to a Japanese Enterprise', pillar: 'Japan', file: 'japan-enterprise.md',
    tag: 'Partners, <b>nemawashi</b>, ringi approval and the April fiscal year: the sale follows how decisions are shared.',
    code: [
      '# Selling to a Japanese Enterprise',
      'Decisions are shared, so the sale is too',
      '',
      '# Often through a partner',
      '- Many large firms buy IT through an SIer',
      '- The SIer may resell, integrate and support',
      '- Win the partner’s engineers, not just the end user',
      '',
      '# Consensus before the meeting',
      '- Nemawashi: talk to each stakeholder one by one',
      '- The formal meeting often confirms, not debates',
      '',
      '# Ringi approval',
      '- A ringi-sho (approval request) goes round',
      '- Each manager reviews and stamps it',
      '- Your job: give the champion what they must write',
      '',
      '# Timing and documents',
      '- Many firms run an April–March fiscal year',
      '- Budgets are often set months before April',
      '- Expect detailed written Q&A, in Japanese',
      '',
      '# Steps on paper',
      '- Quotation (mitsumorisho) → order → acceptance (kenshu)'
    ],
    html:
      svg(wire('spx-jp-w0', 'M 212 78 L 296 78') + wire('spx-jp-w1', 'M 504 78 L 586 78')) +
      I('spx-jp-v', 30, 40, '<div class="hd">Nimbus AI</div>you, the vendor', { w: 180, cls: 'card blue spx-c hidden' }) +
      I('spx-jp-si', 300, 40, '<div class="hd">Kasumi Systems</div>SIer (system integrator)', { w: 200, cls: 'card purple spx-c hidden' }) +
      I('spx-jp-cu', 590, 40, '<div class="hd">Daikoku Foods</div>end customer', { w: 180, cls: 'card amber spx-c hidden' }) +
      I('spx-jp-sr', 300, 120, '<span class="chip purple">resells</span><span class="chip purple">integrates</span><span class="chip purple">supports</span>', { w: 300, cls: 'row spx-chips hidden' }) +
      I('spx-jp-tr', 30, 120, 'SE trains the SIer’s engineers', { w: 230, cls: 'spx-tip blue hidden' }) +
      SP.av('spx-jp-ch', 24, 176, 'MA', 'Ms. Aoki', 'IT, champion', 'green') +
      HOLDERS.map(function (h, i) {
        return I('spx-jp-h' + i, 150 + i * 156, 186, '<div class="hd">' + h + '</div><span id="spx-jp-hs' + i + '">not yet</span>', { w: 146, cls: 'card gray spx-c spx-small hidden' });
      }).join('') +
      I('spx-jp-mt', 150, 270, '<div class="hd">Formal meeting · 30 minutes</div>No surprises: everyone already agreed. The decision is confirmed.', { w: 620, cls: 'card green spx-c hidden' }) +
      I('spx-jp-rg', 150, 270, '<div class="hd">Ringi-sho · approval request by Ms. Aoki</div><div class="spx-stamps">' +
        STAMPS.map(function (s, i) { return '<span><i id="spx-jp-st' + i + '">✓</i>' + s + '</span>'; }).join('') + '</div>', { w: 620, cls: 'card red spx-c hidden' }) +
      I('spx-jp-kit', 24, 290, '<span class="chip green">ROI sheet</span><span class="chip green">risk list</span><span class="chip green">Japanese FAQ</span>', { w: 116, cls: 'row spx-chips spx-col hidden' }) +
      I('spx-jp-tl', 30, 180, '<div class="hd">From first meeting to order</div><div class="spx-months">' +
        MONTHS.map(function (m, i) { return '<span class="' + (MARKS[i] ? 'spx-mk' : '') + '" id="spx-jp-m' + i + '"><b>' + m + '</b><em>' + (MARKS[i] || '') + '</em></span>'; }).join('') + '</div>', { w: 740, cls: 'card gray spx-c hidden' }) +
      I('spx-jp-qa', 30, 290, 'Written Q&amp;A: 64 questions from IT, answered in Japanese', { w: 300, cls: 'spx-tip amber hidden' }) +
      I('spx-jp-dc', 350, 286, '<span class="chip">見積書 quotation</span><span class="chip">→ 発注書 order</span><span class="chip">→ 検収 acceptance</span>', { w: 420, cls: 'row spx-chips hidden' }) +
      SP.moral('spx-jp-moral', 'Help your champion build consensus'),
    steps: [
      { line: [0, 1], say: 'Nimbus AI wants to sell to <b>Daikoku Foods</b>, a large Japanese food maker. Decisions there are shared.' },
      { line: [3, 4, 5], say: 'Like many large Japanese firms, Daikoku buys IT through an <b>SIer</b>, a system integrator that resells, integrates and supports.', wait: 4000 },
      { line: [6], say: 'So the SE also wins the <b>partner’s engineers</b>: they will build and support it, and Daikoku trusts them.' },
      { line: [8, 9], say: '<b>Nemawashi</b>: Ms. Aoki, the champion, talks to each stakeholder one by one, and the SE helps answer their questions.', wait: 4000 },
      { line: [10], say: 'So the formal meeting holds <b>no surprises</b>. It confirms a decision that was built before.' },
      { line: [12, 13, 14], say: 'Then the <b>ringi-sho</b>, a written approval request, goes round. Each manager reviews it and adds a stamp.', wait: 3800 },
      { line: [15], say: 'Ms. Aoki writes it, not you. Your job is to give her what it needs: a <b>ROI sheet</b>, a risk list and a Japanese FAQ.', wait: 4000 },
      { line: [17, 18, 19], say: 'Many firms run an <b>April–March</b> fiscal year, and budgets are set months before. Miss January and you may wait a year.', wait: 4200 },
      { line: [20, 22, 23], say: 'Expect detailed <b>written Q&amp;A</b> in Japanese, and paper steps: quotation, order, then acceptance (kenshu).', wait: 4000 },
      { say: 'Help your <b>champion</b> build consensus.' }
    ],
    draw: function (a, k) {
      var plan = {
        'spx-jp-v': [0], 'spx-jp-cu': [0], 'spx-jp-si': [1], 'spx-jp-sr': [1], 'spx-jp-tr': [2],
        'spx-jp-ch': [3, 7], 'spx-jp-mt': [4, 5], 'spx-jp-rg': [5, 7], 'spx-jp-kit': [6, 7],
        'spx-jp-tl': [7], 'spx-jp-qa': [8], 'spx-jp-dc': [8], 'spx-jp-moral': [9]
      };
      HOLDERS.forEach(function (h, i) { plan['spx-jp-h' + i] = [3, 7]; });
      SP.stage(a, plan, k);
      if (k >= 1) a.draw('spx-jp-w0 spx-jp-w1'); else a.rm('spx-jp-w0 spx-jp-w1', 'drawn');
      HOLDERS.forEach(function (h, i) {
        a.text('spx-jp-hs' + i, 'not yet'); SP.tone(a, 'spx-jp-h' + i, 'gray');
        if (k >= 3) a.later(350 * i + 300, function () {
          a.send('spx-jp-ch', 'spx-jp-h' + i, '…');
          a.text('spx-jp-hs' + i, 'agreed ✓'); SP.tone(a, 'spx-jp-h' + i, 'green');
        });
      });
      STAMPS.forEach(function (s, i) {
        a.rm('spx-jp-st' + i, 'spx-done');
        if (k >= 5) a.later(300 * i + 200, function () { a.add('spx-jp-st' + i, 'spx-done'); });
      });
      MONTHS.forEach(function (m, i) { SP.tone(a, 'spx-jp-m' + i, k >= 7 && i === 3 ? 'red' : null); });
    }
  }));

  /* ======================= 13. Rescuing a Deal at Risk ======================= */
  var WEEKS = 14, PLAN_CLOSE = 12, NEW_CLOSE = 14, NOW = 10;
  var QS = 120, YES = 112, EXPL = 8;
  var MAP = [['Security review meeting', 'both', 11, 'week 11'], ['Questionnaire answered', 'Nimbus', 11, 'week 11'], ['Pen-test summary shared', 'Nimbus', 12, 'week 12'], ['Security sign-off', 'Daikoku', 13, 'week 13'], ['Contract signed', 'Daikoku', 14, 'week 14']];
  if (YES + EXPL !== QS || MAP[MAP.length - 1][2] !== NEW_CLOSE || NEW_CLOSE - PLAN_CLOSE !== 2) throw new Error('deal-at-risk: data drifted');
  S.push(SP.lesson({
    level: 'pro', id: 'deal-at-risk', title: 'Rescuing a Deal at Risk', pillar: 'Risk', file: 'deal-at-risk.md',
    tag: 'A late stakeholder appears: respond fast, give <b>evidence</b>, and run a shared mutual action plan.',
    code: [
      '# A Deal at Risk',
      'Late surprises kill deals: find them early',
      '',
      '# The case',
      '- Week 10 of 12: a verbal yes from the users',
      '- Then the security team asks for a review',
      '- Nobody had met them',
      '',
      '# Respond fast and calmly',
      '- Meet them; ask what they must check',
      '- Answer the security questionnaire properly',
      '- Offer evidence: audits, data flow, test reports',
      '',
      '# Mutual action plan',
      '- One shared list: task, owner, date, both sides',
      '- Work back from the go-live date',
      '',
      '# Lesson for next time',
      '- Map every stakeholder in discovery',
      '- Ask: “Who else must approve this?”'
    ],
    html:
      I('spx-rk-tl', 30, 20, '<div class="hd">Deal timeline · weeks</div><div class="spx-weeks">' +
        Array.apply(null, Array(WEEKS)).map(function (x, i) { return '<i id="spx-rk-k' + i + '" class="' + (i >= PLAN_CLOSE ? 'spx-extra' : '') + '">' + (i + 1) + '</i>'; }).join('') + '</div>', { w: 560, cls: 'card gray spx-c hidden' }) +
      I('spx-rk-st', 610, 34, '', { w: 160, cls: 'spx-verdict green hidden' }) +
      SP.av('spx-rk-sec', 24, 128, 'SK', 'Mr. Kudo', 'security', 'red') +
      I('spx-rk-ck', 150, 130, '<span class="chip red">where is data stored?</span><span class="chip red">who can access it?</span><span class="chip red">audit logs?</span>', { w: 620, cls: 'row spx-chips hidden' }) +
      I('spx-rk-q', 150, 178, '<div class="hd">Security questionnaire · 120 questions</div><div class="spx-bar spx-tall"><i class="green" id="spx-rk-qf"></i></div>' +
        '<div class="spx-lr"><span>112 yes</span><span>8 answered with an explanation</span></div>', { w: 620, cls: 'card gray spx-c hidden' }) +
      I('spx-rk-ev', 150, 274, '<span class="chip green">third-party audit report</span><span class="chip green">data-flow diagram</span><span class="chip green">pen-test summary</span>', { w: 620, cls: 'row spx-chips hidden' }) +
      I('spx-rk-map', 30, 120, '<div class="hd">Mutual action plan</div>' + MAP.map(function (m, i) {
        return '<div class="spx-mp" id="spx-rk-m' + i + '"><span>' + m[0] + '</span><em>' + m[1] + '</em><b>' + m[3] + '</b></div>';
      }).join(''), { w: 740, cls: 'card blue spx-c hidden' }) +
      I('spx-rk-sm', 30, 120, '<div class="hd">Stakeholder map, done in discovery next time</div><div class="row spx-chips">' +
        '<span class="chip green">users ✓</span><span class="chip green">IT ✓</span><span class="chip green">finance ✓</span><span class="chip red">security ✗</span><span class="chip red">legal ?</span></div>' +
        '<div class="spx-body spx-q">“Who else must approve this?”</div>', { w: 740, cls: 'card purple spx-c hidden' }) +
      SP.moral('spx-rk-moral', 'Find every approver early; plan the close together'),
    steps: [
      { line: [0, 1], say: 'Nimbus AI is 10 weeks into a 12-week deal with Daikoku Foods. Everything looks <b>on track</b>.' },
      { line: [3, 4], say: 'The user team gives a <b>verbal yes</b> in week 10. The contract should follow in week 12.' },
      { line: [5, 6], say: 'Then Mr. Kudo from <b>security</b> asks for a full review. Nobody on the deal team had ever met him.' },
      { line: [8, 9], say: 'Respond fast and calmly: meet him and ask what he <b>must check</b>. His questions are fair.' },
      { line: [10], say: 'Answer the <b>questionnaire</b> properly: all 120 questions, 112 yes and 8 with an honest explanation.' },
      { line: [11], say: 'Back the answers with <b>evidence</b>: an audit report, a data-flow diagram, a pen-test summary.' },
      { line: [13, 14], say: 'Agree a <b>mutual action plan</b>: one shared list of tasks, owners and dates, for both companies.' },
      { line: [15], say: 'Working back from the dates, the close moves from week 12 to <b>week 14</b>. Two weeks late, but not lost.' },
      { line: [17, 18, 19], say: 'Next time, map every stakeholder in discovery and ask: “<b>Who else must approve this?</b>”' },
      { say: 'Find every <b>approver</b> early; plan the close together.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-rk-tl': [0], 'spx-rk-st': [0], 'spx-rk-sec': [2, 6], 'spx-rk-ck': [3, 6], 'spx-rk-q': [4, 6], 'spx-rk-ev': [5, 6],
        'spx-rk-map': [6, 8], 'spx-rk-sm': [8], 'spx-rk-moral': [9]
      }, k);
      var close = k >= 7 ? NEW_CLOSE : PLAN_CLOSE;
      for (var i = 0; i < WEEKS; i++) {
        a.rm('spx-rk-k' + i, 'spx-used spx-close spx-off2');
        if (i < (k >= 1 ? NOW : NOW - 1)) a.add('spx-rk-k' + i, 'spx-used');
        if (i === close - 1) a.add('spx-rk-k' + i, 'spx-close');
        if (i >= PLAN_CLOSE && k < 7) a.add('spx-rk-k' + i, 'spx-off2');
      }
      var st = k >= 7 ? ['Close: week 14', 'green'] : k >= 2 ? ['At risk', 'amber'] : k >= 1 ? ['Verbal yes ✓', 'green'] : ['On track', 'green'];
      a.text('spx-rk-st', st[0]); SP.tone(a, 'spx-rk-st', st[1]);
      a.css('spx-rk-qf', 'width', k >= 4 ? '100%' : '0%');
      MAP.forEach(function (m, j) { SP.tone(a, 'spx-rk-m' + j, k >= 7 ? 'green' : null); });
    }
  }));

  /* ======================= 14. Handing Over to Delivery ======================= */
  var PROMISES = [['Invoice upload', 1], ['Field extraction', 1], ['ERP connector', 1], ['Japanese screens', 1], ['Monthly cost report', 0]];
  var CR_D = 4, CR_RATE = 80000, CR = CR_D * CR_RATE;
  var IN_SOW = PROMISES.filter(function (p) { return p[1]; }).length;
  if (CR !== 320000 || IN_SOW !== 4) throw new Error('handover: data drifted');
  var PACK = ['Scope as signed: in and out', 'Every promise, written down', 'Assumptions and open risks', 'Key people and how they decide'];
  S.push(SP.lesson({
    level: 'pro', id: 'handover', title: 'Handing Over to Delivery', pillar: 'Handover', file: 'handover.md',
    tag: 'The sale ends but the <b>promises</b> live on: write them down and check each one against the contract.',
    code: [
      '# Handing Over to Delivery',
      'The sale ends; the promises live on',
      '',
      '# The broken handover',
      '- Sales promised a report during the demo',
      '- It never reached the contract or the team',
      '- At go-live: “Where is our report?”',
      '',
      '# A handover pack',
      '- Scope as signed: in and out',
      '- Every promise, written down',
      '- Assumptions and open risks',
      '- Key people and how they decide',
      '',
      '# Check each promise',
      '- In the contract? → plan it',
      '- Not in it? → agree now: add it, or say no',
      '',
      '# A warm handover',
      '- The SE joins the kick-off meeting',
      '- The customer hears one story from both teams'
    ],
    html:
      I('spx-ho-sz', 30, 24, '<div class="region-l">sales</div>', { w: 300, h: 290, cls: 'region spx-zone hidden' }) +
      I('spx-ho-dz', 470, 24, '<div class="region-l">delivery</div>', { w: 300, h: 290, cls: 'region spx-zone hidden' }) +
      I('spx-ho-ct', 344, 130, '<div class="hd">Contract</div>4 items', { w: 112, cls: 'card gray spx-c hidden' }) +
      I('spx-ho-sl', 46, 58, PROMISES.slice(0, 4).map(function (p) { return '<div class="spx-pm">' + p[0] + '</div>'; }).join(''), { w: 268, cls: 'hidden' }) +
      I('spx-ho-rep', 46, 210, '<div class="spx-pm spx-amb">Monthly cost report<small>promised in the demo</small></div>', { w: 268, cls: 'hidden' }) +
      I('spx-ho-dl', 486, 58, PROMISES.slice(0, 4).map(function (p) { return '<div class="spx-pm">' + p[0] + '</div>'; }).join(''), { w: 268, cls: 'hidden' }) +
      SP.bub('spx-ho-bb', 470, 330, 300, 'red', 'Go-live: “Where is our monthly report?”') +
      I('spx-ho-pk', 30, 24, '<div class="hd">Handover pack</div>' + PACK.map(function (p, i) {
        return '<div class="spx-sec" id="spx-ho-k' + i + '"><b>' + (i + 1) + '</b>' + p + '</div>';
      }).join(''), { w: 350, cls: 'card blue spx-c hidden' }) +
      I('spx-ho-cl', 410, 24, '<div class="hd">Promise check</div>' + PROMISES.map(function (p, i) {
        return '<div class="spx-mp" id="spx-ho-p' + i + '"><span>' + p[0] + '</span><b id="spx-ho-v' + i + '"></b></div>';
      }).join(''), { w: 360, cls: 'card gray spx-c hidden' }) +
      I('spx-ho-cr', 30, 214, '<b>Monthly report:</b> not in the contract. Agreed now as a change request: +4 days, ¥320,000.', { w: 350, cls: 'spx-tip amber hidden' }) +
      SP.av('spx-ho-se', 60, 290, 'SE', 'You', 'pre-sales', 'blue') +
      SP.av('spx-ho-pm', 650, 290, 'HN', 'Hana', 'delivery PM', 'green') +
      I('spx-ho-ko', 300, 310, '<div class="hd">Kick-off meeting</div>One story, told by both teams', { w: 200, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-ho-moral', 'Write every promise down before you hand over'),
    steps: [
      { line: [0, 1], say: 'The Kitora deal is signed. Now <b>delivery</b> takes over, and they only know what reaches them.' },
      { line: [3, 4, 5], say: 'In the demo, sales promised a <b>monthly cost report</b>. It never made it into the contract, so delivery never heard of it.', wait: 4200 },
      { line: [6], say: 'At go-live the customer asks: “<b>Where is our report?</b>” Trust drops on day one.' },
      { line: [8, 9], say: 'Try again, with a <b>handover pack</b>. It starts with the scope as signed: what is in and what is out.' },
      { line: [10], say: 'Then <b>every promise</b>, written down: what was said in demos, emails and meetings, not just the contract.' },
      { line: [11, 12], say: 'Add the <b>assumptions</b> and open risks, and the key people: who decides, who worries about what.' },
      { line: [14, 15], say: 'Check each promise against the contract. Four are <b>in it</b>: delivery plans them.' },
      { line: [16], say: 'The report is not. Agree <b>now</b>: here it becomes a change request, +4 days × ¥80,000 = ¥320,000.', wait: 4000 },
      { line: [18, 19, 20], say: 'A <b>warm handover</b>: the SE joins the kick-off, so the customer hears one story from both teams.' },
      { say: 'Write every <b>promise</b> down before you hand over.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ho-sz': [0, 3], 'spx-ho-dz': [0, 3], 'spx-ho-ct': [0, 3], 'spx-ho-sl': [0, 3], 'spx-ho-rep': [0, 3], 'spx-ho-dl': [1, 3], 'spx-ho-bb': [2, 3],
        'spx-ho-pk': [3], 'spx-ho-cl': [4], 'spx-ho-cr': [7], 'spx-ho-se': [8], 'spx-ho-pm': [8], 'spx-ho-ko': [8], 'spx-ho-moral': [9]
      }, k);
      a.move('spx-ho-rep', 46, k >= 1 ? 330 : 210);
      if (k >= 1) a.add('spx-ho-rep', 'spx-lost'); else a.rm('spx-ho-rep', 'spx-lost');
      PACK.forEach(function (p, i) {
        var on = (i === 0 && k >= 3) || (i === 1 && k >= 4) || (i >= 2 && k >= 5);
        if (on) a.rm('spx-ho-k' + i, 'spx-dim'); else a.add('spx-ho-k' + i, 'spx-dim');
      });
      PROMISES.forEach(function (p, i) {
        var v = '', t = null;
        if (k >= 6 && p[1]) { v = 'in contract ✓'; t = 'green'; }
        if (k >= 7 && !p[1]) { v = 'change request'; t = 'amber'; }
        a.text('spx-ho-v' + i, v); SP.tone(a, 'spx-ho-p' + i, t);
      });
      a.move('spx-ho-se', k >= 8 ? 190 : 60, 290);
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-enterprise': {
      facts: [
        ['SIer', 'System integrator: a company that builds, integrates and often resells IT systems for clients'],
        ['Nemawashi (根回し)', 'Talking to each stakeholder informally before a decision, to build agreement'],
        ['Ringi-sho (稟議書)', 'A written approval request passed round managers, each of whom reviews and stamps it'],
        ['Mitsumorisho (見積書)', 'A quotation; customers often compare several before ordering'],
        ['Kenshu (検収)', 'Acceptance: the customer checks the delivered work before it counts as done']
      ],
      pitfalls: [
        'Pushing for a decision in the first meeting; it can feel like pressure and slow things down.',
        'Ignoring the SIer, whose engineers may decide whether your product is recommended.',
        'Sending English-only materials when the people who must approve read Japanese.'
      ],
      uses: [
        'Vendors often sign partner agreements with SIers and train their engineers.',
        'Champions reuse a vendor’s ROI sheet and FAQ inside the ringi-sho.',
        'Sales plans are timed around the customer’s fiscal year and budget cycle.'
      ],
      interview: [
        { q: 'How is selling to a large Japanese company different?', a: 'Decisions are shared and built before meetings, often through nemawashi and a ringi approval. Partners such as SIers are common, written Japanese Q&A is expected, and budget timing around the fiscal year matters.' },
        { q: 'What can a pre-sales engineer do to help the ringi?', a: 'Give the champion what they must write: a clear value case with their numbers, a risk and mitigation list, technical answers and a Japanese FAQ.' }
      ]
    },
    'deal-at-risk': {
      facts: [
        ['Mutual action plan (MAP)', 'A shared list of tasks, owners and dates from both sides, leading to the decision and start'],
        ['Security questionnaire', 'A list of questions a customer’s security team asks vendors before buying'],
        ['Stakeholder map', 'Everyone who influences or approves the decision, and their position'],
        ['Slipped deal', 'A deal whose close date moves later; common, and better than a lost deal'],
        ['Evidence', 'Documents that prove claims: audit reports, certificates, diagrams, test summaries']
      ],
      pitfalls: [
        'Treating the late stakeholder as an enemy instead of someone with a fair job to do.',
        'Answering a security questionnaire with “yes” everywhere and no detail.',
        'Keeping the old close date in the forecast when everyone knows it moved.'
      ],
      uses: [
        'Security, legal and procurement often join late in enterprise deals.',
        'Teams keep a reviewed library of security answers and evidence.',
        'Mutual action plans are reviewed weekly with the champion.'
      ],
      interview: [
        { q: 'A new stakeholder blocks a deal late. What do you do?', a: 'Meet them quickly, learn what they must check, answer with evidence, agree a mutual action plan with dates, update the forecast honestly, and learn to map stakeholders earlier.' },
        { q: 'What is a mutual action plan?', a: 'A shared plan of the steps both companies must take before signing and starting, with owners and dates, so the close is planned together rather than hoped for.' }
      ]
    },
    'handover': {
      facts: [
        ['Handover pack', 'The document that passes scope, promises, risks and people from sales to delivery'],
        ['Statement of work (SOW)', 'The contract part that defines the work, deliverables and acceptance'],
        ['Kick-off meeting', 'The first project meeting with the customer, to align on goals, plan and roles'],
        ['Warm handover', 'The sales team introduces delivery in person, instead of just forwarding files'],
        ['Expectation gap', 'The difference between what the customer believes was promised and what was contracted']
      ],
      pitfalls: [
        'Promising extras in demos or emails that never reach the contract.',
        'Handing over only the contract, without the context and the people.',
        'Leaving the deal team out of the kick-off, so the story changes.'
      ],
      uses: [
        'Services companies use a standard handover template and meeting for every signed deal.',
        'Delivery checks the handover against the SOW before planning.',
        'The SE stays reachable during the first weeks for questions.'
      ],
      interview: [
        { q: 'What goes into a sales-to-delivery handover?', a: 'The signed scope, every promise made, assumptions, open risks, key people and how they decide, and the reason the customer bought. Ideally with a meeting, not just documents.' },
        { q: 'You find a promise that is not in the contract. What do you do?', a: 'Raise it now with the customer: either add it formally, for example as a change request, or agree clearly that it is not included. Do not leave it for go-live.' }
      ]
    }
  });
})();
