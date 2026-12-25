/* IT Services & System Integration track: Real world lessons (level 'pro'):
 * a bid case, a red-project rescue, and the Japan SIer market and careers.
 * Uses the window.ITSV toolkit from core.js. Every step paints its full end state.
 * People, companies and figures are fictional examples; market facts are stated qualitatively.
 * CSS: realworld.css (every class and id starts with itsv-). */
(function () {
  'use strict';
  var K = window.ITSV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];
  var M = 1e6;

  /* ======================= 1. Case: bidding for a logistics system ======================= */
  var N1 = K.notes('its-case-bid', [
    ['h', '# Case: Midori Logistics RFP'],
    ['r1', 'New delivery-tracking system for 40 depots'],
    ['r2', 'Go-live in 14 months · budget range ¥45–60M'],
    ['', ''],
    ['h2', '# Bid or no bid?'],
    ['b1', 'Fit with our skills · relationship · free capacity'],
    ['', ''],
    ['h3', '# Estimate by phase (person-months)'],
    ['e1', 'Requirements 6 · design to test 40 · contingency 15%'],
    ['', ''],
    ['h4', '# 多段階契約 · a staged contract'],
    ['s1', 'Stage 1: requirements · 準委任 · ¥6M'],
    ['s2', 'Stage 2: design–build–test · 請負 · ¥46M'],
    ['s3', 'Stage 3: maintenance · 準委任 · ¥800,000 a month'],
    ['', ''],
    ['h5', '# The rival'],
    ['v1', 'Kumo Tech: ¥44M fixed for everything, no requirements stage'],
    ['', ''],
    ['h6', '# The client scores the bids'],
    ['c1', 'Price 40% · approach 30% · team 20% · maintenance 10%']
  ]);
  var B1 = { rate: 1, cost: 0.75, req: 6, build: 40, cont: 15, maint: 0.8, months: 36, rival: 44 };
  var B1_BUILDP = B1.build * (100 + B1.cont) / 100;
  var B1_REQP = B1.req * B1.rate, B1_MAINT = Math.round(B1.maint * B1.months * 10) / 10;
  var B1_COSTB = B1.build * B1.cost, B1_MARG = B1_BUILDP - B1_COSTB, B1_MP = Math.round(1000 * B1_MARG / B1_BUILDP) / 10;
  var B1_FIRST = B1_REQP + B1_BUILDP, B1_TCV = Math.round((B1_FIRST + B1_MAINT) * 10) / 10;
  /* evaluation: weights and 1–5 scores [price, approach, team, maintenance] */
  var B1_WT = [40, 30, 20, 10], B1_SC = { sakura: [3, 5, 4, 5], rival: [5, 2, 3, 3] };
  var b1Score = function (s) { return Math.round(K.sum(s.map(function (v, k) { return v * B1_WT[k]; }))) / 100; };
  var B1_SS = b1Score(B1_SC.sakura), B1_RS = b1Score(B1_SC.rival);
  K.check(B1_BUILDP === 46 && B1_REQP === 6 && B1_MAINT === 28.8 && B1_COSTB === 30 && B1_MARG === 16 && B1_MP === 34.8 &&
    B1_FIRST === 52 && B1_TCV === 80.8 && B1_SS === 4 && B1_RS === 3.5 && K.sum(B1_WT) === 100, 'its-case-bid');
  /* estimate bars: [label, pm, tone] */
  var B1_EST = [['Requirements', B1.req, 'purple'], ['Design to test', B1.build, 'blue'], ['Contingency 15%', B1_BUILDP - B1.build, 'amber']];
  var B1_EPX = 6.5;
  var B1_E = K.ids('itsv-p1-e', 3), B1_EL = K.ids('itsv-p1-el', 3);
  var B1_ST = K.ids('itsv-p1-s', 3), B1_SW = K.ids('itsv-p1-sw', 2);
  var B1_CR = ['Price', 'Approach', 'Team', 'Maintenance'];
  var B1_MX = K.ids('itsv-p1-m', 4);
  var B1_ALL = B1_E.concat(B1_EL, B1_ST, B1_MX, ['itsv-p1-rfp', 'itsv-p1-bid', 'itsv-p1-ecap', 'itsv-p1-pr', 'itsv-p1-rv', 'itsv-p1-us', 'itsv-p1-mh', 'itsv-p1-tot', 'itsv-p1-side', 'itsv-p1-moral']);
  var b1Est = function (a) {
    B1_EST.forEach(function (e, k) { K.width(a, 'itsv-p1-e' + k, e[1] * B1_EPX); a.text('itsv-p1-e' + k, '<span>' + e[1] + '</span>'); });
    return B1_E.concat(B1_EL, ['itsv-p1-ecap']);
  };
  var st1 = K.stepper({ all: B1_ALL, wires: B1_SW, side: 'itsv-p1-side' });
  var B1_STAGES = [['Stage 1 · 準委任', 'Requirements', yen(B1_REQP * M), 'purple'], ['Stage 2 · 請負', 'Design, build, test', yen(B1_BUILDP * M), 'blue'],
    ['Stage 3 · 準委任', fm('Maintenance × {0} months', B1.months), fm('{0} / month', yen(B1.maint * M)), 'green']];
  S.push({
    level: 'pro', id: 'its-case-bid', title: 'Case: Bidding for a Logistics System', pillar: 'Client case', file: 'case-bid.md',
    tag: 'Sakura answers an RFP with a <b>staged contract</b>: it loses on price but wins on approach, because the client weighs risk too.',
    code: N1.code,
    html: svg(wire('itsv-p1-sw0', 'M 160 140 L 172 140', {}) + wire('itsv-p1-sw1', 'M 316 140 L 328 140', {})) +
      I('itsv-p1-rfp', 20, 40, hd('RFP · Midori Logistics') + li('Delivery tracking for 40 depots, driver app, dashboard') + li('Go-live in 14 months') + li('Budget range ¥45–60M') + li('Answers due in 3 weeks'), { w: 450, cls: 'card blue hidden' }) +
      I('itsv-p1-bid', 20, 260, '', { w: 450, cls: 'itsv-tag green hidden' }) +
      I('itsv-p1-ecap', 20, 40, 'Sakura’s estimate (person-months)', { w: 450, cls: 'itsv-cap hidden' }) +
      B1_EST.map(function (e, k) {
        return I('itsv-p1-el' + k, 10, 76 + k * 52, e[0], { w: 140, h: 40, cls: 'itsv-blab hidden' }) +
          I('itsv-p1-e' + k, 160, 76 + k * 52, '', { w: 40, h: 40, cls: 'itsv-bar ' + e[2] + ' hidden' });
      }).join('') +
      B1_STAGES.map(function (s, k) {
        return I('itsv-p1-s' + k, 20 + k * 156, 96, '<b>' + s[0] + '</b><small>' + s[1] + '</small><i>' + s[2] + '</i>', { w: 140, h: 90, cls: 'itsv-node ' + s[3] + ' hidden' });
      }).join('') +
      I('itsv-p1-pr', 20, 210, '', { w: 450, cls: 'card gray itsv-side hidden' }) +
      I('itsv-p1-us', 20, 40, '', { w: 214, cls: 'card green itsv-p1-bidc hidden' }) +
      I('itsv-p1-rv', 256, 40, '', { w: 214, cls: 'card red itsv-p1-bidc hidden' }) +
      I('itsv-p1-mh', 20, 40, '<span>Criterion (weight)</span><span>Sakura</span><span>Kumo Tech</span>', { w: 450, cls: 'itsv-p1-row itsv-p1-head hidden' }) +
      B1_CR.map(function (c, k) {
        return I('itsv-p1-m' + k, 20, 76 + k * 46, '<span>' + fm('{0} ({1}%)', c, B1_WT[k]) + '</span><span>' + B1_SC.sakura[k] + '</span><span>' + B1_SC.rival[k] + '</span>', { w: 450, h: 38, cls: 'itsv-p1-row hidden' });
      }).join('') +
      I('itsv-p1-tot', 20, 272, fm('Weighted score: Sakura <b>{0}</b> · Kumo Tech <b>{1}</b>', B1_SS.toFixed(1), B1_RS.toFixed(1)), { w: 450, cls: 'itsv-tag green hidden' }) +
      I('itsv-p1-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-p1-moral', 0, 404, 800, 'Win on a credible plan, not the lowest number'),
    steps: [
      st1({ line: N1.at('h', 'r1', 'r2'), say: 'Midori Logistics sends an <b>RFP</b> for a delivery-tracking system. Sakura Systems has three weeks to answer.',
        on: 'itsv-p1-rfp',
        side: ['Read the RFP', 'What is fixed (go-live date, budget range)?', 'What is vague (“driver app”, “dashboard”)?', 'Vague scope is a price risk.'] }),
      st1({ line: N1.at('h2', 'b1'), say: 'First, <b>bid or no bid</b>: Sakura knows logistics, has worked with Midori before, and has a team free next month. It bids.',
        on: 'itsv-p1-rfp itsv-p1-bid', run: function (a) { a.text('itsv-p1-bid', 'Bid ✓ · skills fit · good relationship · team available'); },
        side: ['Bid / no-bid', 'Can we win? Can we deliver? Is it worth it?', 'A proposal costs weeks of senior time: say no when the answer is no.'] }),
      st1({ line: N1.at('h3', 'e1'), say: fm('The estimate: <b>{0}</b> person-months of requirements, <b>{1}</b> from design to test, plus {2}% contingency on the fixed-price part.', B1.req, B1.build, B1.cont),
        run: function (a) { a.show(b1Est(a)); },
        side: ['Estimate', 'Requirements are hard to size before talking to 40 depots.', fm('Design to test: {0} + {1} contingency = {2} person-months.', B1.build, B1_BUILDP - B1.build, B1_BUILDP)] }),
      st1({ line: N1.at('h4', 's1', 's2', 's3'), say: 'Sakura proposes a <b>staged contract</b> (多段階契約): requirements by effort, a fixed price only once the scope is known, then monthly maintenance.',
        on: B1_ST, w: B1_SW,
        side: ['Why stages?', 'Nobody can fix a fair price before requirements.', 'Stage 2’s price is confirmed after stage 1, with the same rates.', 'The client can stop after stage 1.'] }),
      st1({ line: N1.at('s2'), say: fm('On stage 2, Sakura expects a cost of {0}: a margin of <b>{1}</b> ({2}%) if the plan holds; the contingency absorbs the first overruns.', yen(B1_COSTB * M), yen(B1_MARG * M), B1_MP),
        on: B1_ST.concat(['itsv-p1-pr']), w: B1_SW,
        run: function (a) { a.text('itsv-p1-pr', hd('The numbers') + li(fm('Stages 1–2: {0} + {1} = <b>{2}</b>', yen(B1_REQP * M), yen(B1_BUILDP * M), yen(B1_FIRST * M))) + li(fm('With 3 years of maintenance: <b>{0}</b> contract value', yen(B1_TCV * M)))); },
        side: ['Price and margin', fm('Rate {0} per person-month; cost {1}.', yen(B1.rate * M), yen(B1.cost * M)), 'Maintenance adds steady revenue for three years.'] }),
      st1({ line: N1.at('h5', 'v1'), say: fm('A rival, Kumo Tech, bids <b>{0}</b> fixed for everything, with no requirements stage: {1} cheaper than Sakura’s first two stages.', yen(B1.rival * M), yen((B1_FIRST - B1.rival) * M)),
        on: 'itsv-p1-us itsv-p1-rv',
        run: function (a) {
          a.text('itsv-p1-us', hd('Sakura') + '<b class="itsv-big">' + yen(B1_FIRST * M) + '</b>' + li('Staged; price fixed after requirements') + li('Logistics team, past work with Midori'));
          a.text('itsv-p1-rv', hd('Kumo Tech') + '<b class="itsv-big">' + yen(B1.rival * M) + '</b>' + li('One fixed price now, scope assumed') + li('New to logistics'));
        },
        side: ['Cheaper is not always safer', 'A fixed price on an unclear scope usually means change requests later.', 'Sakura explains this in its proposal, without attacking the rival.'] }),
      st1({ line: N1.at('h6', 'c1'), say: fm('Midori scores the bids. Kumo wins on price, but Sakura wins on approach and maintenance: <b>{0}</b> against {1}.', B1_SS.toFixed(1), B1_RS.toFixed(1)),
        on: B1_MX.concat(['itsv-p1-mh', 'itsv-p1-tot']), run: function (a) { a.flash('itsv-p1-tot'); },
        side: ['Weighted scoring', 'Score × weight, summed: Sakura 3×40 + 5×30 + 4×20 + 5×10 = 400 → 4.0.', 'Price is only 40% of the decision.'] }),
      st1({ line: N1.at('h4', 's1'), say: 'Sakura wins stage 1. Its next job is to deliver requirements so well that <b>stage 2</b> is signed without a fight.',
        on: B1_ST.concat(['itsv-p1-moral']), w: B1_SW, run: function (a) { a.flash('itsv-p1-s0'); },
        side: ['Lessons', 'Read the RFP for risk, not only for scope.', 'Propose a contract that matches what is known.', 'Show the client why your price is credible.'] })
    ]
  });

  /* ======================= 2. Case: rescuing a red project ======================= */
  var N2 = K.notes('its-case-red-project', [
    ['h', '# Case: Aoi Retail POS renewal, integration test'],
    ['p1', 'Fixed price ¥60M · planned cost ¥45M (25% margin)'],
    ['', ''],
    ['h2', '# Warning signs'],
    ['w1', 'Defects per week keep rising instead of falling'],
    ['w2', 'Forecast cost ¥66M → a ¥6M loss'],
    ['', ''],
    ['h3', '# Root causes'],
    ['c1', 'Unclear requirements · weak 詳細設計'],
    ['c2', 'A 2nd-tier subcontractor’s unit tests were thin'],
    ['', ''],
    ['h4', '# The rescue plan'],
    ['a1', '1. Triage: separate defects, questions and requests'],
    ['a2', '2. Change request for out-of-scope items: +¥5M'],
    ['a3', '3. Two senior engineers + a quality gate for partners'],
    ['a4', '4. Daily 15-minute stand-up with the client'],
    ['', ''],
    ['h5', '# Result and lessons'],
    ['r1', 'Forecast: small profit, far below plan'],
    ['r2', 'Lessons go into the next estimate and contract']
  ]);
  var R2 = { price: 60, plan: 45, fcast: 66, cr: 5, senior: 2, saved: 4 };
  var R2_PLANM = R2.price - R2.plan, R2_FM = R2.price - R2.fcast;
  var R2_NEWP = R2.price + R2.cr, R2_NEWC = R2.fcast + R2.senior - R2.saved, R2_NEWM = R2_NEWP - R2_NEWC;
  var R2_NEWPCT = Math.round(1000 * R2_NEWM / R2_NEWP) / 10;
  var R2_PLAN = [20, 25, 20, 15, 10, 6], R2_ACT = [22, 38, 52, 61, 0, 0];
  var R2_CAUSE = [['Unclear requirements', 40, 'red'], ['Weak detailed design', 35, 'amber'], ['Subcontractor unit tests', 25, 'purple']];
  var R2_TRIAGE = { open: 120, notdef: 36 };
  K.check(R2_PLANM === 15 && R2_FM === -6 && R2_NEWP === 65 && R2_NEWC === 64 && R2_NEWM === 1 && R2_NEWPCT === 1.5 &&
    K.sum(R2_CAUSE.map(function (c) { return c[1]; })) === 100 && Math.round(100 * R2_TRIAGE.notdef / R2_TRIAGE.open) === 30, 'its-case-red-project');
  var R2_Y0 = 300, R2_DPX = 3.2;
  var R2_P = K.ids('itsv-p2-p', 6), R2_A = K.ids('itsv-p2-a', 6), R2_WK = K.ids('itsv-p2-k', 6);
  var R2_CB = K.ids('itsv-p2-c', 3), R2_CL = K.ids('itsv-p2-cl', 3);
  var R2_ACTS = K.ids('itsv-p2-x', 4);
  var R2_ALL = R2_P.concat(R2_A, R2_WK, R2_CB, R2_CL, R2_ACTS, ['itsv-p2-st', 'itsv-p2-dc', 'itsv-p2-ax', 'itsv-p2-leg', 'itsv-p2-mb', 'itsv-p2-mc', 'itsv-p2-ml', 'itsv-p2-tri', 'itsv-p2-side', 'itsv-p2-moral']);
  var r2Chart = function (a) {
    R2_PLAN.forEach(function (v, k) { K.vbar(a, 'itsv-p2-p' + k, R2_Y0, v, R2_DPX); });
    R2_ACT.forEach(function (v, k) { K.vbar(a, 'itsv-p2-a' + k, R2_Y0, v, R2_DPX); a.text('itsv-p2-a' + k, '<span>' + v + '</span>'); });
    return R2_P.concat(R2_A.slice(0, 4), R2_WK, ['itsv-p2-dc', 'itsv-p2-ax', 'itsv-p2-leg']);
  };
  /* margin bar: value in ¥M (can be negative) */
  var r2Margin = function (a, v, label) {
    var px = 12, w = Math.max(4, Math.abs(v) * px);
    K.width(a, 'itsv-p2-mb', w);
    a.css('itsv-p2-mb', 'left', (v >= 0 ? 240 : 240 - w) + 'px');
    K.tone(a, 'itsv-p2-mb', v < 0 ? 'red' : v < 10 ? 'amber' : 'green');
    a.text('itsv-p2-mb', '<span>' + (v < 0 ? '−' : '+') + yen(Math.abs(v) * M) + '</span>');
    a.text('itsv-p2-ml', label);
    return ['itsv-p2-mb', 'itsv-p2-mc', 'itsv-p2-ml'];
  };
  var r2Acts = function (a, n) { K.mark(a, R2_ACTS, R2_ACTS.slice(0, n), 'itsv-on'); return R2_ACTS; };
  var st2 = K.stepper({ all: R2_ALL, side: 'itsv-p2-side' });
  S.push({
    level: 'pro', id: 'its-case-red-project', title: 'Case: Rescuing a Red Project', pillar: 'Client case', file: 'case-rescue.md',
    tag: 'A fixed-price project turns red in integration test; <b>triage, a change request and senior help</b> pull it back to a small profit.',
    code: N2.code,
    html:
      I('itsv-p2-st', 20, 40, hd('Status · week 4 of integration test') + li('Aoi Retail: new POS for 120 shops') + li(fm('Fixed price {0} · planned cost {1}', yen(R2.price * M), yen(R2.plan * M))) + li('Status: <b>red</b>'), { w: 450, cls: 'card red hidden' }) +
      I('itsv-p2-dc', 20, 30, 'Defects found per week · plan vs actual', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-p2-leg', 20, 54, '<span class="chip gray">Plan</span> <span class="chip red">Actual</span>', { w: 450, cls: 'hidden' }) +
      I('itsv-p2-ax', 20, R2_Y0, '', { w: 450, h: 2, cls: 'itsv-p2-axis hidden' }) +
      K.range(6).map(function (k) {
        var x = 30 + k * 72;
        return I('itsv-p2-p' + k, x, R2_Y0 - 20, '', { w: 26, h: 20, cls: 'itsv-vbar gray hidden' }) +
          I('itsv-p2-a' + k, x + 28, R2_Y0 - 20, '', { w: 26, h: 20, cls: 'itsv-vbar red hidden' }) +
          I('itsv-p2-k' + k, x - 6, R2_Y0 + 6, fm('W{0}', k + 1), { w: 66, cls: 'itsv-small itsv-c hidden' });
      }).join('') +
      I('itsv-p2-mc', 240, 70, '', { w: 2, h: 120, cls: 'itsv-p2-axis hidden' }) +
      I('itsv-p2-mb', 240, 110, '', { w: 100, h: 40, cls: 'itsv-bar green hidden' }) +
      I('itsv-p2-ml', 20, 40, '', { w: 450, cls: 'itsv-cap hidden' }) +
      R2_CAUSE.map(function (c, k) {
        return I('itsv-p2-cl' + k, 10, 220 + k * 50, c[0], { w: 170, h: 40, cls: 'itsv-blab hidden' }) +
          I('itsv-p2-c' + k, 190, 220 + k * 50, '<span>' + c[1] + '%</span>', { w: c[1] * 6, h: 40, cls: 'itsv-bar ' + c[2] + ' hidden' });
      }).join('') +
      ['Triage defects', 'Change request', 'Senior help + quality gate', 'Daily client stand-up'].map(function (t, k) {
        return I('itsv-p2-x' + k, 20 + (k % 2) * 228, 234 + Math.floor(k / 2) * 66, '<b>' + (k + 1) + '. ' + t + '</b>', { w: 216, h: 56, cls: 'itsv-node ' + ['blue', 'green', 'purple', 'amber'][k] + ' hidden' });
      }).join('') +
      I('itsv-p2-tri', 20, 210, '', { w: 450, cls: 'itsv-tag blue hidden' }) +
      I('itsv-p2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-p2-moral', 0, 404, 800, 'Face the numbers early, fix the causes, and get extra scope paid'),
    steps: [
      st2({ line: N2.at('h', 'p1'), say: fm('Sakura is building a POS system for Aoi Retail at a fixed price of {0}, planning a {1} margin. Integration test is in week 4.', yen(R2.price * M), yen(R2_PLANM * M)),
        on: 'itsv-p2-st',
        side: ['The situation', 'You are the new project manager, sent in by the delivery head.', 'First job: get the real numbers.'] }),
      st2({ line: N2.at('h2', 'w1'), say: 'Defects found per week should <b>peak and fall</b>. Here they keep climbing: 22, 38, 52, 61.',
        run: function (a) { a.show(r2Chart(a)); a.flash('itsv-p2-a3'); },
        side: ['Reading the curve', 'Plan: a peak in week 2, then fewer each week.', 'Actual: still rising in week 4, so the end is not in sight.'] }),
      st2({ line: N2.at('w2'), say: fm('Re-forecasting the remaining work gives a cost of {0}: instead of a {1} profit, a <b>{2} loss</b>.', yen(R2.fcast * M), yen(R2_PLANM * M), yen(-R2_FM * M)),
        run: function (a) { a.show(r2Margin(a, R2_FM, fm('Forecast margin: plan +{0} → now', yen(R2_PLANM * M)))); },
        side: ['The forecast', 'Tell the delivery head and the client now, with a plan.', 'Hiding a loss only makes it bigger.'] }),
      st2({ line: N2.at('h3', 'c1', 'c2'), say: 'A root-cause review of the defects: <b>40%</b> trace to unclear requirements, 35% to weak detailed design, 25% to a subcontractor’s thin unit tests.',
        on: R2_CB.concat(R2_CL), run: function (a) { a.show(r2Margin(a, R2_FM, fm('Forecast margin: plan +{0} → now', yen(R2_PLANM * M)))); },
        side: ['Root causes', 'Fix causes, not only defects.', 'Unclear requirements also mean some “defects” are really new requests.'] }),
      st2({ line: N2.at('h4', 'a1'), say: fm('Action 1, <b>triage</b>: of {0} open items, {1} ({2}%) are not defects but questions, duplicates or new requests.', R2_TRIAGE.open, R2_TRIAGE.notdef, 30),
        on: 'itsv-p2-tri', run: function (a) { a.show(r2Acts(a, 1)); a.show(r2Margin(a, R2_FM, fm('Forecast margin: plan +{0} → now', yen(R2_PLANM * M)))); a.text('itsv-p2-tri', fm('{0} open → {1} real defects · {2} questions or requests', R2_TRIAGE.open, R2_TRIAGE.open - R2_TRIAGE.notdef, R2_TRIAGE.notdef)); },
        side: ['Triage', 'One meeting a day with the client’s test lead.', 'Each item: defect, question, duplicate or change.'] }),
      st2({ line: N2.at('a2'), say: fm('Action 2: the new requests become a <b>change request</b>. The client agrees to pay {0} for six items outside the signed design.', yen(R2.cr * M)),
        run: function (a) { a.show(r2Acts(a, 2)); a.show(r2Margin(a, R2.price + R2.cr - R2.fcast, 'Forecast margin after the change request')); },
        side: ['Change request', 'Show the signed 基本設計 and the new request side by side.', 'Price it with the contract’s rates; agree before building.'] }),
      st2({ line: N2.at('a3', 'a4'), say: fm('Actions 3–4: two <b>senior engineers</b> ({0}) and a quality gate for the partner’s code save {1} of rework; a daily stand-up keeps the client close.', yen(R2.senior * M), yen(R2.saved * M)),
        run: function (a) { a.show(r2Acts(a, 4)); a.show(r2Margin(a, R2_NEWM, 'Forecast margin after all actions')); },
        side: ['Reinforce and protect quality', 'Seniors fix the hardest defects and review designs.', 'No partner code enters test without passing unit-test criteria.'] }),
      st2({ line: N2.at('h5', 'r1', 'r2'), say: fm('The new forecast is <b>+{0}</b> ({1}%): no longer red, far below the plan. The lessons go into the next estimate and contract.', yen(R2_NEWM * M), R2_NEWPCT),
        on: 'itsv-p2-moral', run: function (a) { a.show(r2Acts(a, 4)); a.show(r2Margin(a, R2_NEWM, fm('Final forecast: price {0}, cost {1}', yen(R2_NEWP * M), yen(R2_NEWC * M)))); },
        side: ['Lessons learned', 'Fund a real requirements stage.', 'Quality gates for partners from day one.', 'Change control before the first request, not after the tenth.'] })
    ]
  });

  /* ======================= 3. The Japan SIer market and careers ======================= */
  var N3 = K.notes('its-japan-market', [
    ['h', '# Kinds of SIer in Japan'],
    ['k1', 'メーカー系 · grew out of computer and electronics makers'],
    ['k2', 'ユーザー系 · spun out of a bank’s, trader’s or maker’s IT department'],
    ['k3', '独立系 · independent, no parent group'],
    ['k4', '外資系 / consulting firms · global players'],
    ['', ''],
    ['h2', '# Where engineers work'],
    ['e1', 'In Japan, most IT engineers work at IT vendors'],
    ['e2', 'In the US, most work at user companies'],
    ['', ''],
    ['h3', '# Market forces'],
    ['f1', 'IT engineer shortage (METI projects a gap by 2030)'],
    ['f2', 'DX, cloud, security, AI · 内製化 support'],
    ['', ''],
    ['h4', '# Career ladder'],
    ['c1', 'PG → SE → PL → PM, or architect / consultant'],
    ['c2', 'Bridge SE: a path for bilingual engineers'],
    ['', ''],
    ['h5', '# Skills that pay'],
    ['s1', 'Upstream: requirements, client communication'],
    ['s2', 'Cloud, data, AI · project management'],
    ['s3', 'Business Japanese for client-facing roles']
  ]);
  var J3_KINDS = [['メーカー系', 'Maker-affiliated', 'Big systems, hardware heritage', 'blue'], ['ユーザー系', 'User-affiliated', 'Parent group work first', 'green'],
    ['独立系', 'Independent', 'Any client, any technology', 'amber'], ['外資系 · Consulting', 'Global firms', 'Strategy to delivery', 'purple']];
  /* Aiko Mori (fictional): billed rate per person-month at each role (¥, illustrative) */
  var J3_LAD = [['PG', 'Programmer', 600000], ['SE', 'Systems engineer', 800000], ['PL', 'Project leader', 1000000], ['PM', 'Project manager', 1300000], ['Consultant', 'Upstream / DX', 1600000]];
  var J3_X = Math.round(10 * J3_LAD[4][2] / J3_LAD[0][2]) / 10;
  K.check(J3_KINDS.length === 4 && J3_LAD.length === 5 && J3_X === 2.7, 'its-japan-market');
  var J3_K = K.ids('itsv-p3-k', 4), J3_L = K.ids('itsv-p3-l', 5), J3_B = K.ids('itsv-p3-b', 5);
  var J3_JP = K.ids('itsv-p3-j', 10), J3_US = K.ids('itsv-p3-u', 10);
  var J3_F = K.ids('itsv-p3-f', 5), J3_SK = K.ids('itsv-p3-s', 5);
  var J3_ALL = J3_K.concat(J3_L, J3_B, J3_JP, J3_US, J3_F, J3_SK, ['itsv-p3-jl', 'itsv-p3-ul', 'itsv-p3-ill', 'itsv-p3-lc', 'itsv-p3-side', 'itsv-p3-moral']);
  var J3_PX = 260 / 1600000;
  var j3Ladder = function (a, n, hot) {
    J3_LAD.forEach(function (r, k) {
      K.width(a, 'itsv-p3-b' + k, r[2] * J3_PX);
      a.text('itsv-p3-b' + k, '<span>' + yen(r[2]) + '</span>');
      K.tone(a, 'itsv-p3-b' + k, hot.indexOf(k) >= 0 ? 'green' : 'blue');
    });
    return J3_L.slice(0, n).concat(J3_B.slice(0, n), ['itsv-p3-lc']);
  };
  var st3 = K.stepper({ all: J3_ALL, side: 'itsv-p3-side' });
  /* illustrative 10-dot rows: dots coloured "vendor" up to n */
  var J3_JPV = 7, J3_USV = 3;
  S.push({
    level: 'pro', id: 'its-japan-market', title: 'The Japan SIer Market and Your Career', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Japan’s IT work is concentrated in <b>SIers</b>: know the kinds of firm, the forces changing them, and the skills that move a career up.',
    code: N3.code,
    html:
      J3_KINDS.map(function (k, i) {
        return I('itsv-p3-k' + i, 20 + (i % 2) * 228, 40 + Math.floor(i / 2) * 120, '<b class="itsv-jp">' + k[0] + '</b><b>' + k[1] + '</b><small>' + k[2] + '</small>', { w: 216, h: 104, cls: 'itsv-node ' + k[3] + ' hidden' });
      }).join('') +
      I('itsv-p3-jl', 20, 50, 'Japan', { w: 120, h: 34, cls: 'itsv-blab hidden' }) +
      I('itsv-p3-ul', 20, 130, 'United States', { w: 120, h: 34, cls: 'itsv-blab hidden' }) +
      K.range(10).map(function (k) {
        return I('itsv-p3-j' + k, 150 + k * 31, 50, '', { w: 26, h: 34, cls: 'itsv-p3-dot ' + (k < J3_JPV ? 'blue' : 'green') + ' hidden' }) +
          I('itsv-p3-u' + k, 150 + k * 31, 130, '', { w: 26, h: 34, cls: 'itsv-p3-dot ' + (k < J3_USV ? 'blue' : 'green') + ' hidden' });
      }).join('') +
      I('itsv-p3-ill', 20, 190, '<span class="chip blue">At IT vendors</span> <span class="chip green">At user companies</span> <small>Illustrative split</small>', { w: 450, cls: 'itsv-p3-leg hidden' }) +
      ['Engineer shortage', 'DX and cloud demand', 'Security', 'AI in delivery', '内製化 support'].map(function (t, k) {
        return I('itsv-p3-f' + k, 20 + (k % 2) * 228, 40 + Math.floor(k / 2) * 74, '<b>' + t + '</b>', { w: 216, h: 60, cls: 'itsv-node ' + ['red', 'blue', 'amber', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      I('itsv-p3-lc', 20, 36, 'Aiko Mori’s career · billed rate per person-month (illustrative)', { w: 450, cls: 'itsv-cap hidden' }) +
      J3_LAD.map(function (r, k) {
        var y = 70 + k * 52;
        return I('itsv-p3-l' + k, 10, y, '<b>' + r[0] + '</b> <small>' + r[1] + '</small>', { w: 160, h: 42, cls: 'itsv-blab itsv-p3-lab hidden' }) +
          I('itsv-p3-b' + k, 180, y, '', { w: 60, h: 42, cls: 'itsv-bar blue hidden' });
      }).join('') +
      ['Requirements & client talk', 'Cloud', 'Data & AI', 'Project management', 'Business Japanese'].map(function (t, k) {
        return I('itsv-p3-s' + k, 20 + (k % 2) * 228, 40 + Math.floor(k / 2) * 74, '<b>' + t + '</b>', { w: 216, h: 60, cls: 'itsv-node green hidden' });
      }).join('') +
      I('itsv-p3-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-p3-moral', 0, 404, 800, 'Move upstream: clients pay most for the people who decide what to build'),
    steps: [
      st3({ line: N3.at('h', 'k1', 'k2'), say: 'Japan’s SIers come in kinds. <b>メーカー系</b> grew out of computer makers; <b>ユーザー系</b> began as the IT department of a large user company.',
        on: J3_K.slice(0, 2),
        side: ['Kinds of SIer', 'Maker-affiliated: large public and enterprise systems.', 'User-affiliated: much work comes from the parent group (finance, trading, manufacturing).'] }),
      st3({ line: N3.at('k3', 'k4'), say: '<b>独立系</b> firms have no parent group; <b>外資系</b> and consulting firms bring global methods and often start from strategy.',
        on: J3_K,
        side: ['More kinds', 'Independents range from large firms to small partners in the layers.', 'Offshore vendors in Vietnam, India and elsewhere also serve Japan.'] }),
      st3({ line: N3.at('h2', 'e1', 'e2'), say: 'In Japan, <b>most IT engineers work at IT vendors</b>, not at the companies that use the systems; in the US it is the other way round.',
        on: J3_JP.concat(J3_US, ['itsv-p3-jl', 'itsv-p3-ul', 'itsv-p3-ill']),
        side: ['Why it matters', 'Japanese user companies rely on SIers for most system work.', 'That is why the SIer and the 人月 model became so big.', 'Government surveys (IPA) have long shown this contrast.'] }),
      st3({ line: N3.at('h3', 'f1', 'f2'), say: 'Forces are changing the market: an <b>engineer shortage</b> that METI projects for 2030, DX and cloud demand, security, AI and clients building in-house.',
        on: J3_F,
        side: ['Market forces', 'Demand is high, so rates rise for scarce skills.', '内製化: SIers sell coaching and co-development, not only full builds.'] }),
      st3({ line: N3.at('h4', 'c1'), say: fm('A typical ladder: <b>PG → SE → PL → PM</b>. In Aiko Mori’s (fictional) career, her billed rate rises about {0}× from programmer to consultant.', J3_X),
        run: function (a) { a.show(j3Ladder(a, 5, [])); },
        side: ['The ladder', 'PG writes code; SE designs; PL leads a team; PM owns the project.', 'Rates shown are illustrative, not a market survey.'] }),
      st3({ line: N3.at('c2'), say: 'For bilingual engineers, the <b>bridge SE</b> role is a strong path: it leads to offshore PM and consulting roles.',
        run: function (a) { a.show(j3Ladder(a, 5, [1, 3])); },
        side: ['Bridge SE path', 'Design knowledge + two languages + trust from both sides.', 'From bridge SE to offshore PL, then PM of a mixed team.'] }),
      st3({ line: N3.at('h5', 's1', 's2'), say: 'The skills that pay most sit <b>upstream</b>: requirements and client conversation, plus cloud, data and AI, and project management.',
        on: J3_SK.slice(0, 4),
        side: ['Skills that pay', 'Clients pay most for people who decide what to build.', 'Technical depth plus business understanding is rare.'] }),
      st3({ line: N3.at('s3'), say: 'For client-facing roles, <b>business Japanese</b> matters: many ask for JLPT N2 or higher, plus keigo and document-writing skills.',
        on: J3_SK.concat(['itsv-p3-moral']),
        side: ['Language', 'Meetings, 議事録 (minutes) and design documents are mostly in Japanese.', 'This site’s JLPT courses and Japanese tracks help here.'] })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-case-bid': {
      facts: [
        ['RFP (提案依頼書)', 'The client’s request for proposals: needs, constraints, budget range, evaluation method'],
        ['Bid / no-bid', 'The decision whether to answer an RFP at all'],
        ['多段階契約', 'A staged contract: separate contracts per phase, each priced when its scope is known'],
        ['Contract value (TCV)', 'Total value of all stages, including maintenance'],
        ['Weighted scoring', 'Clients score bids on several criteria, each with a weight']
      ],
      pitfalls: [
        'Cutting the price to beat a rival and inheriting an unworkable fixed price.',
        'Answering every RFP item without saying what is unclear.',
        'Criticising the rival instead of explaining your own approach.'
      ],
      uses: [
        'Structuring a proposal into stages with different contract types.',
        'Explaining why a staged price is safer for the client.',
        'Pricing maintenance into the bid from the start.'
      ],
      interview: [
        { q: 'A rival bids 15% lower. What do you do?', a: 'Check our estimate and assumptions; if they hold, explain the risk in a fixed price on unclear scope and offer a staged contract instead of matching the price.' },
        { q: 'Why propose requirements under 準委任?', a: 'The result is not known yet, so paying for careful work is fair; the build is fixed-priced once scope is clear.' }
      ]
    },
    'its-case-red-project': {
      facts: [
        ['Defect curve', 'Defects found per week; it should rise, peak and fall during a test phase'],
        ['Triage', 'Sorting incoming items into defects, questions, duplicates and changes'],
        ['Root-cause analysis', 'Tracing defects to the phase or practice that created them'],
        ['Quality gate', 'Criteria work must meet before entering the next phase'],
        ['Re-forecast', 'A fresh estimate of the cost to complete, based on actual progress']
      ],
      pitfalls: [
        'Adding many people at once to a late project (it often gets later).',
        'Fixing defects without fixing their causes.',
        'Treating every client report as a defect owed for free.'
      ],
      uses: [
        'A recovery plan for a steering committee.',
        'Change requests for requests found during test.',
        'Partner quality gates in the next contract.'
      ],
      interview: [
        { q: 'You take over a project with rising defects in integration test. What do you do in the first week?', a: 'Get the real numbers, re-forecast, triage the open items, find root causes, and present a recovery plan with the client early.' },
        { q: 'How can a change request help a red project?', a: 'It turns unpaid new scope into paid work and makes the client part of the decision on time and cost.' }
      ]
    },
    'its-japan-market': {
      facts: [
        ['メーカー系 · ユーザー系 · 独立系', 'Maker-affiliated · user-company-affiliated · independent SIers'],
        ['SIer', 'Japanese term for a system integrator that builds and runs systems for clients'],
        ['PG · SE · PL · PM', 'Programmer · systems engineer · project leader · project manager'],
        ['ブリッジSE', 'Bridge SE between a Japanese team and an offshore team'],
        ['内製化', 'Clients bringing development in-house; SIers support with coaching and co-development']
      ],
      pitfalls: [
        'Staying in lower-layer coding roles with no upstream experience.',
        'Ignoring business Japanese and document skills in a client-facing career.',
        'Choosing an employer only by name, not by its position in the layers.'
      ],
      uses: [
        'Planning a career move from SE to PL or bridge SE.',
        'Choosing which SIer to join based on its clients and layer position.',
        'Explaining the Japanese IT market to an overseas team.'
      ],
      interview: [
        { q: 'Why are SIers so large in Japan?', a: 'Most IT engineers work at vendors rather than user companies, so users buy system work from SIers, often in person-months.' },
        { q: 'Which skills raise an engineer’s value fastest?', a: 'Upstream skills (requirements, client communication), cloud and data, project management, and for many roles business-level Japanese.' }
      ]
    }
  });
})();
