/* Sales & Pre-sales for Engineers track: Foundations lessons (level 'core').
 * The pre-sales role and the funnel, discovery, qualifying a deal, features vs value.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed lines of `code`
 * (a translation keeps one line per line, so the numbers stay right in every language).
 * Every step repaints its full end state through draw(a, k): SPX.stage() shows exactly the items whose
 * range includes step k, so a deep link or a jump lands on the same picture as playback.
 * Every class and id starts with spx- (CSS: core.css holds the shared parts).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared helpers for all four level files (window.SPX) ---------- */
  var SP = window.SPX = {};
  SP.TONES = 'gray blue green red amber purple';
  SP.tone = function (a, ids, t) { a.rm(ids, SP.TONES); if (t) a.add(ids, t); };
  SP.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a person: round face with initials, name and role */
  SP.av = function (id, x, y, ini, name, role, t) {
    return I(id, x, y, '<i class="spx-face">' + ini + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 104, cls: 'spx-av ' + (t || 'gray') + ' hidden' });
  };
  SP.mood = function (a, id, m) { a.rm(id, 'spx-hap spx-sad'); if (m) a.add(id, 'spx-' + m); };
  SP.bub = function (id, x, y, w, t, html) { return I(id, x, y, html || '', { w: w, cls: 'spx-bub ' + (t || 'gray') + ' hidden' }); };
  /* plan = { id: [from, to] }: the item is visible for steps from <= k < to (to omitted = to the end) */
  SP.stage = function (a, plan, k) {
    var on = [], off = [];
    Object.keys(plan).forEach(function (id) {
      var r = plan[id], vis = k >= r[0] && (r.length < 2 || k < r[1]);
      (vis ? on : off).push(id);
    });
    if (off.length) a.hide(off.join(' '));
    if (on.length) a.show(on.join(' '));
  };
  SP.lesson = function (d) {
    return {
      level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.file, tag: d.tag,
      code: d.code.join('\n'), html: d.html,
      steps: d.steps.map(function (s, k) {
        return { line: s.line, say: s.say, wait: s.wait || 3400, run: function (a) { d.draw(a, k); } };
      })
    };
  };
  SP.yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  SP.sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

  var S = [];

  /* ======================= 1. The Pre-sales Engineer ======================= */
  var FUN = [200, 60, 24, 10, 4];                    /* leads, qualified, demos, proposals, won (one quarter) */
  var FUN_L = ['Lead', 'Qualified', 'Demo', 'Proposal', 'Won'];
  var CONV = FUN.map(function (n, i) { return i ? Math.round(n / FUN[i - 1] * 100) : 100; });
  var WIN = Math.round(FUN[4] / FUN[3] * 100), ALLWIN = Math.round(FUN[4] / FUN[0] * 100);
  if (CONV.join() !== '100,30,40,42,40' || WIN !== 40 || ALLWIN !== 2) throw new Error('presales-role: data drifted');
  var fnRow = function (i) {
    return I('spx-fn-r' + i, 340, 78 + i * 46,
      '<span class="spx-fl">' + FUN_L[i] + '</span><div class="spx-bar"><i class="blue" id="spx-fn-f' + i + '"></i></div>' +
      '<b>' + FUN[i] + '</b><em id="spx-fn-c' + i + '">' + (i ? CONV[i] + '%' : '') + '</em>', { w: 440, cls: 'spx-fr hidden' });
  };
  S.push(SP.lesson({
    level: 'core', id: 'presales-role', title: 'The Pre-sales Engineer', pillar: 'Basics', file: 'presales-role.md',
    tag: 'The pre-sales engineer owns the <b>technical win</b>: proving the solution fits, honestly.',
    code: [
      '# The Pre-sales Engineer',
      'The technical half of the sales team',
      '',
      '# Who is in the deal',
      '- Account executive (AE): owns the deal and the price',
      '- Pre-sales / solutions engineer (SE): owns the technical win',
      '- Customer: a buyer, users, IT and a budget holder',
      '',
      '# The funnel',
      '- Lead → qualified → demo → proposal → won',
      '- Each stage loses deals: that is normal',
      '- Win rate = won ÷ proposals',
      '',
      '# Where the SE adds most',
      '- Discovery: find the real problem',
      '- Demo and proof: show it works for them',
      '- Proposal: scope, estimate, risks',
      '',
      '# Trust is the product',
      '- Say “I don’t know, I’ll check” when it is true',
      '- Never promise what delivery cannot build'
    ],
    html:
      I('spx-fn-team', 20, 24, '<div class="hd">The deal team</div>', { w: 300, h: 362, cls: 'card gray spx-c hidden' }) +
      SP.av('spx-fn-ae', 40, 62, 'AE', 'Ken', 'account exec', 'amber') +
      SP.av('spx-fn-se', 176, 62, 'SE', 'You', 'pre-sales', 'blue') +
      I('spx-fn-o1', 34, 168, 'owns the deal and the price', { w: 128, cls: 'spx-note amber hidden' }) +
      I('spx-fn-o2', 170, 168, 'owns the technical win', { w: 128, cls: 'spx-note blue hidden' }) +
      I('spx-fn-cust', 34, 206, '<div class="hd">Customer side</div><div class="row"><span class="chip">buyer</span><span class="chip">users</span><span class="chip">IT</span><span class="chip">budget holder</span></div>', { w: 272, cls: 'card purple spx-c hidden' }) +
      I('spx-fn-t1', 34, 322, '✓ “I don’t know yet. I’ll check.”', { w: 272, cls: 'spx-tip green hidden' }) +
      I('spx-fn-t2', 34, 354, '✗ promising what can’t be built', { w: 272, cls: 'spx-tip red hidden' }) +
      I('spx-fn-fh', 340, 34, '<div class="hd">Sales funnel · one quarter</div>', { w: 440, cls: 'spx-cap hidden' }) +
      FUN.map(function (n, i) { return fnRow(i); }).join('') +
      I('spx-fn-win', 340, 318, 'Win rate = 4 ÷ 10 = <b>40%</b> · lead to won = 4 ÷ 200 = <b>2%</b>', { w: 440, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-fn-moral', 'Win trust by solving their real problem'),
    steps: [
      { line: [0, 1], say: 'A <b>pre-sales engineer</b> (also called a solutions engineer, SE) is the technical half of a sales team.' },
      { line: [3, 4, 5], say: 'The <b>account executive</b> owns the deal and the price. The SE owns the <b>technical win</b>: proving the solution fits.' },
      { line: [6], say: 'On the customer side there is rarely one person: a buyer, the users, IT and whoever holds the <b>budget</b>.' },
      { line: [8, 9], say: 'Deals move through a <b>funnel</b>. In one quarter, 200 leads come in and only some go further.' },
      { line: [10], say: 'Each stage loses deals: 60 of 200 qualify (30%), 24 get a demo, 10 get a proposal. That is <b>normal</b>.' },
      { line: [11], say: 'Win rate = won ÷ proposals = 4 ÷ 10 = <b>40%</b>. From first lead to won it is just 2%.', wait: 3800 },
      { line: [13, 14, 15, 16], say: 'The SE adds most in the middle: <b>discovery</b>, the demo and proof, and the scope and estimate in the proposal.' },
      { line: [18, 19, 20], say: 'Trust is the product. Say <b>“I don’t know, I’ll check”</b> when it is true, and never promise what can’t be built.' },
      { say: 'Win trust by solving their <b>real problem</b>, not by talking the most.' }
    ],
    draw: function (a, k) {
      var plan = {
        'spx-fn-team': [0], 'spx-fn-se': [0], 'spx-fn-ae': [1], 'spx-fn-o1': [1], 'spx-fn-o2': [1], 'spx-fn-cust': [2],
        'spx-fn-fh': [3], 'spx-fn-win': [5], 'spx-fn-t1': [7], 'spx-fn-t2': [7], 'spx-fn-moral': [8]
      };
      FUN.forEach(function (n, i) { plan['spx-fn-r' + i] = [3]; });
      SP.stage(a, plan, k);
      FUN.forEach(function (n, i) {
        a.css('spx-fn-f' + i, 'width', k >= 3 ? (n / FUN[0] * 100) + '%' : '0%');
        if (k >= 4) a.show('spx-fn-c' + i); else a.hide('spx-fn-c' + i);
        a.rm('spx-fn-r' + i, 'spx-se');
        if (k >= 6 && i >= 1 && i <= 3) a.add('spx-fn-r' + i, 'spx-se');
      });
      SP.tone(a, 'spx-fn-r3 spx-fn-r4', k === 5 ? 'green' : null);
      a.rm('spx-fn-se', 'glow'); if (k === 1 || k === 6) a.add('spx-fn-se', 'glow');
      if (k === 5) a.flash('spx-fn-win');
    }
  }));

  /* ======================= 2. Discovery ======================= */
  var INV = 2400, MIN_EACH = 6, REWORK_PCT = 4, STAFF_H = 160;   /* invoices a month, minutes each, % reworked, hours per person-month */
  var HOURS = INV * MIN_EACH / 60, STAFF = HOURS / STAFF_H, REWORK = INV * REWORK_PCT / 100;
  if (HOURS !== 240 || STAFF !== 1.5 || REWORK !== 96) throw new Error('discovery: data drifted');
  var dsCard = function (i, head, body, t) {
    return I('spx-ds-k' + i, 150 + i * 158, 120, '<div class="hd">' + head + '</div><div class="spx-body">' + body + '</div>', { w: 146, h: 140, cls: 'card ' + t + ' spx-c hidden' });
  };
  S.push(SP.lesson({
    level: 'core', id: 'discovery', title: 'Discovery: Ask Before You Show', pillar: 'Discovery', file: 'discovery.md',
    tag: 'Dig from the <b>situation</b> to the <b>impact</b> in money and hours before you show anything.',
    code: [
      '# Discovery',
      'Understand the problem before you pitch',
      '',
      '# The trap',
      '- Engineers love to explain the product',
      '- Talking 70% of the call teaches you nothing',
      '',
      '# Dig from symptom to impact',
      '- Situation: how does it work today?',
      '- Problem: what goes wrong, how often?',
      '- Impact: what does it cost the business?',
      '- Outcome: what would good look like?',
      '',
      '# Good questions',
      '- Open: “Walk me through…”, “What happens when…”',
      '- Follow up: “Can you give me an example?”',
      '- Quantify: “How many hours a week?”',
      '',
      '# Close the call',
      '- Play back what you heard',
      '- Agree the next step and a date'
    ],
    html:
      SP.av('spx-ds-se', 22, 26, 'SE', 'You', 'pre-sales', 'blue') +
      SP.av('spx-ds-cu', 22, 176, 'RT', 'Rie', 'finance, Kitora', 'amber') +
      I('spx-ds-talk', 150, 26, '<div class="hd">Who talks on the call</div><div class="spx-split"><i class="blue" id="spx-ds-p0"></i><i class="amber" id="spx-ds-p1"></i></div>' +
        '<div class="spx-lr"><span id="spx-ds-l0"></span><span id="spx-ds-l1"></span></div>', { w: 620, cls: 'card gray spx-c hidden' }) +
      dsCard(0, 'Situation', 'Staff type each invoice by hand from a PDF', 'gray') +
      dsCard(1, 'Problem', '2,400 invoices a month; 4% (96) need rework', 'red') +
      dsCard(2, 'Impact', '2,400 × 6 min = <b>240 h</b> a month ≈ 1.5 people', 'amber') +
      dsCard(3, 'Outcome', 'Invoices posted the same day they arrive', 'green') +
      I('spx-ds-q', 150, 274, '<span class="chip blue">“Walk me through…”</span><span class="chip blue">“For example?”</span><span class="chip blue">“How many a month?”</span>', { w: 620, cls: 'row spx-chips hidden' }) +
      SP.bub('spx-ds-pb', 150, 322, 400, 'blue', 'So 240 hours a month go on typing invoices, and 96 need fixing. Did I get that right?') +
      I('spx-ds-nx', 570, 330, '<b>Next:</b> demo with Rie and her manager on Tuesday', { w: 200, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-ds-moral', 'Ask before you show: find the pain and its price'),
    steps: [
      { line: [0, 1], say: 'Rie runs finance at <b>Kitora Logistics</b>. Before showing anything, the SE needs to understand her problem.' },
      { line: [3, 4, 5], say: 'The trap: the engineer explains the product and talks <b>70%</b> of the call. Rie leaves, and nothing was learned.' },
      { line: [7, 8], say: 'Better: the SE asks and listens, now talking only 30%. First the <b>situation</b>: how does it work today?' },
      { line: [9], say: 'Then the <b>problem</b>, with numbers: 2,400 invoices a month, and 4% of them, 96, need rework.' },
      { line: [10], say: 'The <b>impact</b>: 2,400 × 6 minutes = 240 hours a month, about 1.5 people doing only this.', wait: 3800 },
      { line: [11], say: 'The <b>outcome</b> she wants: invoices posted the same day. That becomes the goal of the demo.' },
      { line: [13, 14, 15, 16], say: 'Good questions are <b>open</b>, ask for an example, and turn vague pain into numbers.' },
      { line: [18, 19], say: 'Close by <b>playing back</b> what you heard. If you got it wrong, she will correct you now, not after the demo.' },
      { line: [20], say: 'And agree a concrete <b>next step</b> with a date and the right people.' },
      { say: 'Ask before you show: find the <b>pain</b> and its price.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ds-se': [0], 'spx-ds-cu': [0], 'spx-ds-talk': [1], 'spx-ds-k0': [2], 'spx-ds-k1': [3], 'spx-ds-k2': [4], 'spx-ds-k3': [5],
        'spx-ds-q': [6], 'spx-ds-pb': [7], 'spx-ds-nx': [8], 'spx-ds-moral': [9]
      }, k);
      var se = k >= 2 ? 30 : 70;
      a.css('spx-ds-p0', 'width', se + '%'); a.css('spx-ds-p1', 'width', (100 - se) + '%');
      a.text('spx-ds-l0', 'You ' + se + '%'); a.text('spx-ds-l1', 'Rie ' + (100 - se) + '%');
      SP.mood(a, 'spx-ds-cu', k === 1 ? 'sad' : k >= 7 ? 'hap' : null);
      SP.tone(a, 'spx-ds-talk', k === 1 ? 'red' : k >= 2 ? 'green' : 'gray');
    }
  }));

  /* ======================= 3. Qualifying a Deal ======================= */
  var QA = [2, 2, 2, 1], QB = [0, 1, 2, 0], QMAX = 8, QBAR = 6;
  var TA = SP.sum(QA), TB = SP.sum(QB);
  var SE_H = 120, POC_H = 40;
  if (TA !== 7 || TB !== 3 || !(TA >= QBAR && TB < QBAR) || SE_H / POC_H !== 3) throw new Error('qualification: data drifted');
  var BANT = ['Budget', 'Authority', 'Need', 'Timing'];
  var NOTE_A = ['approved for this year', 'met the IT director', 'stock errors lose sales', 'no fixed date yet'];
  var NOTE_B = ['no budget yet', 'one curious engineer', 'reports take days', '“maybe next year”'];
  var dots = function (n) { return '<span class="spx-dots">' + [0, 1].map(function (j) { return '<i class="' + (j < n ? 'spx-dot-full' : '') + '"></i>'; }).join('') + '</span>'; };
  var qlCard = function (p, x, name, notes, sc, total) {
    return I('spx-ql-' + p, x, 26, '<div class="hd">' + name + '</div>' +
      BANT.map(function (b, i) {
        return '<div class="spx-sr" id="spx-ql-' + p + i + '"><span>' + b + '</span><em>' + notes[i] + '</em>' + dots(sc[i]) + '</div>';
      }).join('') +
      '<div class="spx-sr spx-tot" id="spx-ql-' + p + 't"><span>Score</span><em></em><b>' + total + ' / ' + QMAX + '</b></div>', { w: 350, cls: 'card gray spx-c hidden' });
  };
  S.push(SP.lesson({
    level: 'core', id: 'qualification', title: 'Qualifying a Deal', pillar: 'Qualify', file: 'qualification.md',
    tag: 'Score each lead on <b>budget, authority, need and timing</b> before you spend weeks on it.',
    code: [
      '# Qualifying a Deal',
      'Not every lead deserves weeks of work',
      '',
      '# BANT: a quick first check',
      '- Budget: is money set aside?',
      '- Authority: who signs?',
      '- Need: is the pain real and urgent?',
      '- Timing: when must it be solved?',
      '',
      '# Score it',
      '- 0 = no, 1 = unclear, 2 = yes',
      '- 6 or more of 8: pursue',
      '- Under 6: nurture, check again later',
      '',
      '# MEDDICC: for bigger deals',
      '- Metrics, Economic buyer, Decision criteria',
      '- Decision process, Identify pain',
      '- Champion, Competition',
      '',
      '# Why it matters',
      '- SE time is the scarcest resource in sales'
    ],
    html:
      qlCard('a', 30, 'Hoshimi Retail', NOTE_A, QA, TA) +
      qlCard('b', 420, 'Tanuki Labs', NOTE_B, QB, TB) +
      I('spx-ql-va', 30, 262, 'Pursue: demo + proof', { w: 350, cls: 'spx-verdict green hidden' }) +
      I('spx-ql-vb', 420, 262, 'Nurture: check again next quarter', { w: 350, cls: 'spx-verdict amber hidden' }) +
      I('spx-ql-md', 30, 310, '<div class="hd">MEDDICC</div><div class="row"><span class="chip purple">Metrics</span><span class="chip purple">Economic buyer</span><span class="chip purple">Decision criteria</span><span class="chip purple">Decision process</span><span class="chip purple">Identify pain</span><span class="chip purple">Champion</span><span class="chip purple">Competition</span></div>', { w: 740, cls: 'card purple spx-c hidden' }) +
      I('spx-ql-tm', 30, 310, '<div class="hd">SE hours this month: 120</div><div class="spx-split"><i class="green" style="width:33.3%"></i><i class="blue" style="width:66.7%"></i></div>' +
        '<div class="spx-lr"><span>40 h: Hoshimi demo + proof</span><span>80 h: other qualified deals</span></div>', { w: 740, cls: 'card blue spx-c hidden' }) +
      SP.moral('spx-ql-moral', 'Qualify early: spend your time where you can win'),
    steps: [
      { line: [0, 1], say: 'Two leads arrive in the same week. The SE can’t give both a full demo and a <b>proof of concept</b>.' },
      { line: [3, 4], say: '<b>BANT</b> is a quick first check. Budget: Hoshimi has money approved; Tanuki has none yet.' },
      { line: [5], say: '<b>Authority</b>: who can sign? Hoshimi’s IT director joined the call; at Tanuki only one curious engineer did.' },
      { line: [6], say: '<b>Need</b>: both have real pain. Stock errors lose Hoshimi sales; Tanuki’s reports take days.' },
      { line: [7], say: '<b>Timing</b>: neither has a firm date, but Tanuki says “maybe next year”. Unclear scores 1, no scores 0.' },
      { line: [9, 10, 11, 12], say: 'Hoshimi scores <b>7 of 8</b>: pursue. Tanuki scores 3: nurture it and check again next quarter.', wait: 3800 },
      { line: [14, 15, 16, 17], say: 'For bigger, longer deals teams use <b>MEDDICC</b>. It adds the champion, the decision process and the competition.', wait: 3800 },
      { line: [19, 20], say: 'Why bother? SE time is <b>scarce</b>: 120 hours this month, and one demo plus proof takes 40 of them.' },
      { say: 'Qualify early: spend your time where you can <b>win</b>.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ql-a': [0], 'spx-ql-b': [0], 'spx-ql-va': [5], 'spx-ql-vb': [5], 'spx-ql-md': [6, 7], 'spx-ql-tm': [7], 'spx-ql-moral': [8]
      }, k);
      [0, 1, 2, 3].forEach(function (i) {
        var vis = k >= i + 1;
        ['a', 'b'].forEach(function (p) { if (vis) a.rm('spx-ql-' + p + i, 'spx-dim'); else a.add('spx-ql-' + p + i, 'spx-dim'); });
      });
      if (k >= 5) a.rm('spx-ql-at spx-ql-bt', 'spx-dim'); else a.add('spx-ql-at spx-ql-bt', 'spx-dim');
      SP.tone(a, 'spx-ql-a', k >= 5 ? 'green' : 'gray');
      SP.tone(a, 'spx-ql-b', k >= 5 ? 'amber' : 'gray');
    }
  }));

  /* ======================= 4. Features, Benefits, Value ======================= */
  var CALLS = 8, CALL_H = 3, RATE = 6000, ERRS = 5, ERR_COST = 20000;
  var V1 = CALLS * CALL_H * RATE, V2 = ERRS * ERR_COST, VM = V1 + V2, VY = VM * 12;
  if (V1 !== 144000 || V2 !== 100000 || VM !== 244000 || VY !== 2928000) throw new Error('value-ladder: data drifted');
  S.push(SP.lesson({
    level: 'core', id: 'value-ladder', title: 'Features, Benefits and Value', pillar: 'Value', file: 'value-ladder.md',
    tag: 'Climb from a <b>feature</b> to a <b>benefit</b> to a <b>value</b> the buyer can put in a budget.',
    code: [
      '# Features, Benefits, Value',
      'Customers buy outcomes, not features',
      '',
      '# The ladder',
      '- Feature: what it is or does',
      '- Benefit: what changes for the user',
      '- Value: what it is worth to the business',
      '',
      '# Put a number on it',
      '- Hours saved × cost per hour',
      '- Errors avoided × cost per error',
      '- Use the customer’s own numbers',
      '',
      '# Say it in their words',
      '- “So that…” turns a feature into a benefit',
      '- Tie each value to a pain from discovery',
      '',
      '# Be honest',
      '- Show your assumptions',
      '- A modest number they trust beats a big one they doubt'
    ],
    html:
      svg(wire('spx-vl-w0', 'M 180 290 L 180 254') + wire('spx-vl-w1', 'M 180 170 L 180 134')) +
      I('spx-vl-f', 30, 292, '<div class="hd">Feature</div>Failed batch jobs retry automatically', { w: 300, cls: 'card gray spx-c hidden' }) +
      I('spx-vl-b', 30, 172, '<div class="hd">Benefit</div>The night batch finishes without waking anyone up', { w: 300, cls: 'card blue spx-c hidden' }) +
      I('spx-vl-v', 30, 52, '<div class="hd">Value</div><span id="spx-vl-vt">What is that worth?</span>', { w: 300, cls: 'card green spx-c hidden' }) +
      I('spx-vl-c', 380, 30, '<div class="hd">Worth per month</div>' +
        '<div class="field" id="spx-vl-c1"><i>call-outs: 8 × 3 h × ¥6,000</i><b>¥144,000</b></div>' +
        '<div class="field" id="spx-vl-c2"><i>errors: 5 × ¥20,000</i><b>¥100,000</b></div>' +
        '<div class="field" id="spx-vl-c3"><i>total a month</i><b>¥244,000</b></div>', { w: 390, cls: 'card green spx-c hidden' }) +
      I('spx-vl-src', 380, 186, '<span class="chip">8 call-outs: their on-call log</span><span class="chip">¥6,000/h: their rate</span>', { w: 390, cls: 'row spx-chips hidden' }) +
      I('spx-vl-so', 380, 256, 'Automatic retry, <b>so that</b> your team sleeps through the night batch.', { w: 390, cls: 'spx-bub blue hidden' }) +
      I('spx-vl-tr', 380, 318, '<div class="spx-trow"><span>¥2.9M a year · their numbers</span><div class="spx-bar"><i class="green" style="width:15%"></i></div><b>✓</b></div>' +
        '<div class="spx-trow"><span>¥20M a year · “industry average”</span><div class="spx-bar"><i class="red" style="width:100%"></i></div><b>?</b></div>', { w: 390, cls: 'card gray spx-c hidden' }) +
      SP.moral('spx-vl-moral', 'Sell the value, in their numbers'),
    steps: [
      { line: [0, 1], say: 'Engineers love features. But a buyer has to justify <b>spending money</b>, and a feature list doesn’t do that.' },
      { line: [3, 4], say: 'Start at the bottom of the ladder. The <b>feature</b>: failed batch jobs retry automatically.' },
      { line: [5], say: 'The <b>benefit</b>: what changes for the people? The night batch finishes and nobody gets a call at 3 a.m.' },
      { line: [6], say: 'The <b>value</b>: what is that worth to the business? To answer, we need numbers.' },
      { line: [8, 9], say: 'Hours saved × cost per hour: 8 call-outs × 3 hours × ¥6,000 = <b>¥144,000</b> a month.', wait: 3800 },
      { line: [10], say: 'Errors avoided × cost per error: 5 × ¥20,000 = ¥100,000. Together <b>¥244,000 a month</b>, about ¥2.9M a year.', wait: 4000 },
      { line: [11], say: 'Every number comes from the <b>customer’s own</b> data: their on-call log and their hourly rate.' },
      { line: [13, 14, 15], say: 'Say it in their words: <b>“so that…”</b> links the feature to the pain they told you about.' },
      { line: [17, 18, 19], say: 'Be honest. A modest ¥2.9M from their own numbers beats ¥20M from an “industry average” they <b>doubt</b>.', wait: 3800 },
      { say: 'Sell the <b>value</b>, in their numbers.' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-vl-f': [0], 'spx-vl-b': [2], 'spx-vl-v': [3], 'spx-vl-c': [4], 'spx-vl-src': [6], 'spx-vl-so': [7], 'spx-vl-tr': [8], 'spx-vl-moral': [9]
      }, k);
      if (k >= 2) a.draw('spx-vl-w0'); else a.rm('spx-vl-w0', 'drawn');
      if (k >= 3) a.draw('spx-vl-w1'); else a.rm('spx-vl-w1', 'drawn');
      if (k >= 5) a.rm('spx-vl-c2 spx-vl-c3', 'spx-dim'); else a.add('spx-vl-c2 spx-vl-c3', 'spx-dim');
      a.text('spx-vl-vt', k >= 5 ? '<b>' + SP.yen(VY) + '</b> a year' : k >= 4 ? '<b>' + SP.yen(V1) + '</b> a month, so far' : 'What is that worth?');
      a.rm('spx-vl-f', 'glow'); if (k === 1) a.add('spx-vl-f', 'glow');
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'presales-role': {
      facts: [
        ['Account executive (AE)', 'The salesperson who owns the customer relationship, the forecast and the commercial terms'],
        ['Pre-sales / solutions engineer (SE)', 'The technical expert in the deal: discovery, demos, proofs of concept, solution design, estimates'],
        ['Technical win', 'The point where the customer’s technical team agrees your solution meets their needs'],
        ['Pipeline', 'All open deals and the stage each one is in; the funnel is the same data drawn by stage'],
        ['Win rate', 'Deals won ÷ deals that reached a set stage (often the proposal); always say which stage']
      ],
      pitfalls: [
        'Acting as a walking manual: answering every feature question without asking why it matters.',
        'Promising a roadmap feature or a deadline to win the deal, leaving delivery to pay for it.',
        'Treating a lost deal as a failure to hide instead of a lesson to review.'
      ],
      uses: [
        'Software and cloud vendors pair an AE with an SE on every sizeable deal.',
        'System integrators use pre-sales engineers to scope projects and write the technical part of bids.',
        'Many engineers move into pre-sales from support, consulting or development, and some move back with stronger business skills.'
      ],
      interview: [
        { q: 'What is the difference between an account executive and a pre-sales engineer?', a: 'The AE owns the relationship, the deal and the price. The SE owns the technical win: understanding the problem, showing and proving the fit, and scoping the solution honestly.' },
        { q: 'A customer asks for a feature you do not have. What do you say?', a: 'Ask what they need it for, check whether another way solves the real need, and if not, say clearly that it is not there today. Never promise it without product confirmation.' }
      ]
    },
    'discovery': {
      facts: [
        ['Discovery call', 'A meeting to understand the customer’s situation, problem, impact and goals before proposing anything'],
        ['SPIN', 'A well-known question model by Neil Rackham: Situation, Problem, Implication, Need-payoff'],
        ['Open question', 'One that cannot be answered with yes or no: “What happens when…?”'],
        ['Playback', 'Summarising what you heard so the customer can confirm or correct it'],
        ['Talk ratio', 'Share of the call each side speaks; in discovery the customer should speak most']
      ],
      pitfalls: [
        'Jumping into a demo in the first meeting because the customer asked “can you show me?”.',
        'Accepting vague pain (“it’s slow”) without asking how often, how long and what it costs.',
        'Asking a scripted list of questions without following up on the interesting answers.'
      ],
      uses: [
        'The numbers from discovery become the value case in the proposal.',
        'The pains you hear decide which 2–3 moments the demo shows.',
        'A written playback email after the call becomes the shared record of the problem.'
      ],
      interview: [
        { q: 'How do you run a discovery call?', a: 'Prepare a few hypotheses, then ask open questions from situation to problem to impact and desired outcome, quantify the pain, play it back, and agree a next step with a date.' },
        { q: 'The customer only wants a demo. What do you do?', a: 'Offer a short overview, then ask two or three questions so the demo shows what matters to them. Most people accept when you explain it saves their time.' }
      ]
    },
    'qualification': {
      facts: [
        ['BANT', 'Budget, Authority, Need, Timing: a simple first qualification check'],
        ['MEDDICC', 'Metrics, Economic buyer, Decision criteria, Decision process, Identify pain, Champion, Competition'],
        ['Economic buyer', 'The person who can approve the spending, often above the people you meet first'],
        ['Champion', 'Someone inside the customer who wants your solution and helps you through their process'],
        ['Nurture', 'Keep in touch with a lead that is not ready, without spending demo or PoC time on it']
      ],
      pitfalls: [
        'Calling every friendly conversation a qualified deal, so the forecast becomes wishful.',
        'Treating qualification as a one-time gate instead of checking again as the deal moves.',
        'Disqualifying too fast: “no budget” sometimes means “no budget yet”, so nurture instead of dropping.'
      ],
      uses: [
        'Sales teams review qualification scores in weekly pipeline meetings.',
        'SE managers use them to decide which deals get a proof of concept.',
        'CRM tools often hold the MEDDICC fields for each larger opportunity.'
      ],
      interview: [
        { q: 'What does MEDDICC add to BANT?', a: 'It looks at how the decision is made: the metrics that justify it, the economic buyer, the decision criteria and process, the pain, a champion and the competition. It suits larger, longer deals.' },
        { q: 'Your sales partner wants a PoC for a deal with no budget. What do you do?', a: 'Ask for the missing facts first: who owns the budget and when it is decided. Offer a lighter step, like a tailored demo, until the deal is better qualified.' }
      ]
    },
    'value-ladder': {
      facts: [
        ['Feature', 'What the product is or does'],
        ['Benefit', 'What changes for the user because of the feature'],
        ['Value', 'What the change is worth to the business, ideally in money or time'],
        ['Business case', 'A short document that compares the cost of a purchase with its value'],
        ['Payback period', 'Cost ÷ value per month = months until the purchase has paid for itself']
      ],
      pitfalls: [
        'Using vendor or “industry” numbers the customer cannot check.',
        'Adding up every possible benefit until the total looks unbelievable.',
        'Hiding assumptions; the buyer’s finance team will find them anyway.'
      ],
      uses: [
        'A champion copies your value numbers into their internal approval request.',
        'The value case decides which features get demo time.',
        'After go-live, the same numbers are measured again to show the value was real.'
      ],
      interview: [
        { q: 'Turn a feature into value: “single sign-on”.', a: 'Feature: SSO. Benefit: staff use one login and IT resets fewer passwords. Value: for example password tickets a month × minutes each × cost per hour, using their helpdesk numbers.' },
        { q: 'Why use the customer’s own numbers?', a: 'They trust them and can defend them inside their company. A smaller number they believe is worth more than a big one nobody accepts.' }
      ]
    }
  });
})();
