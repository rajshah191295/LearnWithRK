/* English for Japanese Speakers track: Real world lessons (level 'pro'): incident updates for an
 * overseas client, clear requirements for an offshore team, presenting and Q&A to global stakeholders.
 * Uses window.BEN from core.js. Every class and id starts with ben- (CSS: realworld.css).
 * Every step paints its full end state. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, K = window.BEN;
  if (!K) throw new Error('business-english: core.js must load first');
  var S = [];

  /* ======================= 10. Incident updates ======================= */
  /* checkout error rate (%) in 5-minute slots from 14:00 JST */
  var ERR = [0, 12, 13, 12, 12, 11, 12, 4, 1, 0, 0, 0];
  var hm = function (min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; };
  var JST0 = 14 * 60;
  var utc = function (jstMin) { return hm((jstMin - 9 * 60 + 1440) % 1440); };
  var START = 14 * 60 + 5, FIXED = 14 * 60 + 45, DUR = FIXED - START;
  if (DUR !== 40 || utc(START) !== '05:05' || utc(FIXED) !== '05:45' || ERR.length !== 12 || Math.max.apply(null, ERR) !== 13) throw new Error('be-incident: data drifted');
  var inCode = [
    '# An incident update has four parts',
    'Status: Investigating / Identified / Monitoring / Resolved',
    'Impact: who is affected, and how much',
    'Action: what we are doing now',
    'Next update: a time, in UTC',
    '',
    '# Tenses that carry the meaning',
    'have been failing → still happening',
    'are rolling back → in progress now',
    'has been working since → fixed, still true',
    '',
    '# Avoid',
    '- Guesses (“maybe the database”)',
    '- Long apologies before the facts',
    '',
    '# Takeaway',
    '- Facts, impact, action, next update'
  ];
  /* updates: [status, tone, JST minute posted, message] */
  var UP = [
    ['Investigating', 'red', 14 * 60 + 15, 'Since 05:05 UTC, about 12% of checkout requests have been failing. We are investigating. Next update by 05:45 UTC.'],
    ['Identified', 'amber', 14 * 60 + 20, 'A configuration change deployed at 05:00 UTC caused the errors. We are rolling it back now. Next update by 05:50 UTC.'],
    ['Monitoring', 'blue', 14 * 60 + 50, 'Checkout has been working normally since 05:45 UTC. We are monitoring it closely.'],
    ['Resolved', 'green', 15 * 60 + 15, 'From 05:05 to 05:45 UTC (40 minutes), about 12% of checkouts failed. We apologize for the disruption. A full report will follow within five business days.']
  ];
  if (utc(UP[0][2]) !== '05:15' || utc(JST0) !== '05:00') throw new Error('be-incident: update times');
  var IN_ALL = ['ben-r1-ch', 'ben-r1-ck', 'ben-r1-up', 'ben-r1-av', 'ben-r1-tn', 'ben-r1-pm', 'ben-r1-moral'];
  var inP = K.painter(IN_ALL);
  var inBars = function (a, n) { ERR.forEach(function (e, k) { a.css('ben-r1-b' + k, 'height', (k < n ? Math.max(3, e * 7) : 0) + 'px'); }); };
  var inUp = function (a, k) {
    var u = UP[k];
    a.text('ben-r1-us', u[0]); a.text('ben-r1-ut', 'posted ' + hm(u[2]) + ' JST · ' + utc(u[2]) + ' UTC'); a.text('ben-r1-um', u[3]); K.tone(a, 'ben-r1-up', u[1]);
  };
  S.push({
    level: 'pro', id: 'be-incident', title: 'Incident Updates for an Overseas Client', pillar: 'Incidents', file: 'incident-update.md',
    tag: 'During an outage, a client abroad needs <b>facts, impact, action and the next update time</b>, in their time zone, not long apologies.',
    code: inCode.join('\n'),
    html: I('ben-r1-ch', 20, 12, '<span class="ben-lb">Bluecrest Retail checkout · error rate · Hoshino Digital API</span><div class="ben-r1-bars">' + ERR.map(function (e, k) {
      return '<div class="ben-r1-col"><i id="ben-r1-b' + k + '"></i><small>' + hm(JST0 + k * 5) + '</small></div>';
    }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ben-r1-ck', 560, 186, '<span class="ben-lb">the client reads UTC</span><div class="ben-r1-tm">14:05 JST</div><div class="ben-r1-tm ben-r1-tu">= 05:05 UTC</div>' +
        '<div class="ben-small">JST = UTC+9</div>', { w: 220, cls: 'card blue hidden' }) +
      I('ben-r1-up', 20, 186, '<span class="ben-lb" id="ben-r1-us"></span><span class="ben-r1-ut" id="ben-r1-ut"></span><div class="ben-note ben-r1-um" id="ben-r1-um"></div>', { w: 520, cls: 'card gray hidden' }) +
      I('ben-r1-av', 560, 186, '<span class="ben-lb">avoid</span><div class="ben-small ben-no">We are very sorry for the big trouble.</div><div class="ben-small ben-no">Maybe the database is broken.</div>' +
        '<div class="ben-small">facts first; no guesses</div>', { w: 220, cls: 'card red hidden' }) +
      I('ben-r1-tn', 560, 186, '<span class="ben-lb">tense = meaning</span><div class="ben-small"><b>have been failing</b>: still happening</div><div class="ben-small"><b>are rolling back</b>: now</div>' +
        '<div class="ben-small"><b>has been working since</b>: fixed, still true</div>', { w: 220, cls: 'card purple hidden' }) +
      I('ben-r1-pm', 560, 186, '<span class="ben-lb">the full report</span><div class="ben-small">timeline · impact · root cause · action items</div><div class="ben-small">blameless: about systems, not people</div>', { w: 220, cls: 'card green hidden' }) +
      K.moral('ben-r1-moral', 'Facts, impact, action, next update: in the client’s time zone'),
    steps: [
      { line: [0], say: 'Hoshino Digital in Tokyo runs the checkout API for Bluecrest Retail in the US. At <b>14:05 JST</b>, errors jump to about 12%.',
        run: function (a) { inP(a, 'ben-r1-ch'); inBars(a, 3); }, wait: 3800 },
      { line: [4], say: 'The client’s team does not think in JST. Give times in <b>UTC</b> (or their zone): 14:05 JST is <b>05:05 UTC</b>.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-ck'); inBars(a, 3); a.flash('ben-r1-ck'); }, wait: 3800 },
      { line: [1, 2, 3, 4], say: 'Post the first update fast, even with little known: <b>status, impact, action, next update</b>.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-ck ben-r1-up'); inBars(a, 4); inUp(a, 0); }, wait: 4000 },
      { line: [11, 12, 13], say: 'Avoid guesses and long apologies at this stage. The client needs facts to decide what to tell their customers.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-av ben-r1-up'); inBars(a, 4); inUp(a, 0); }, wait: 3800 },
      { line: [1, 8], say: 'At 14:20 the cause is found. <b>Identified</b>: say what caused it and what you are doing now.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-tn ben-r1-up'); inBars(a, 7); inUp(a, 1); }, wait: 3800 },
      { line: [7, 8, 9], say: 'After the rollback, errors drop to zero. <b>Monitoring</b>: “has been working since” means fixed and still true now.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-tn ben-r1-up'); inBars(a, 12); inUp(a, 2); }, wait: 3800 },
      { line: [1, 2], say: '<b>Resolved</b>: the impact in numbers (05:05 to 05:45, <b>40 minutes</b>), one clear apology, and when the full report will come.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-tn ben-r1-up'); inBars(a, 12); inUp(a, 3); }, wait: 4200 },
      { line: [15], say: 'The full report follows: timeline, impact, root cause and action items, written <b>blameless</b>.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-pm ben-r1-up'); inBars(a, 12); inUp(a, 3); }, wait: 3600 },
      { line: [15, 16], say: 'Short, factual updates on a clear schedule keep the client’s trust during an outage.',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-pm ben-r1-up ben-r1-moral'); inBars(a, 12); inUp(a, 3); }, wait: 3400 }
    ]
  });

  /* ======================= 11. Clear requirements for an offshore team ======================= */
  var VAGUE = ['fast', 'nice', 'like the old system'];
  /* questions from the dev team, then the rewrite: [question, keyword, requirement, tone] */
  var RQ = [
    ['How fast? For how many users?', 'MUST', 'Search MUST return results in under 0.5 seconds for 95% of requests.', 'red'],
    ['What does “nice” mean? Which fields?', 'SHOULD', 'Each result SHOULD show the product image, name, price and stock.', 'amber'],
    ['Which part of the old system?', 'MAY', 'Search MAY match part of a word: “blu” finds “blue”.', 'blue']
  ];
  if (RQ.length !== VAGUE.length) throw new Error('be-offshore: one question per vague word');
  var P95_MS = 500, PRODUCTS = 10000;
  if (P95_MS / 1000 !== 0.5 || PRODUCTS !== 1e4) throw new Error('be-offshore: numbers');
  var ofCode = [
    '# Vague words cause rework',
    'fast? nice? like the old system?',
    '',
    '# Make each requirement testable',
    'MUST → required',
    'SHOULD → expected, unless there is a good reason',
    'MAY → optional',
    '(meanings as defined in RFC 2119)',
    '',
    '# Acceptance criteria',
    'Given … when … then …',
    '',
    '# Plain English for second-language readers',
    'touch base → talk briefly',
    'ASAP → a date and a time',
    '# Takeaway',
    '- One idea per line, with a number'
  ];
  var RQ_IDS = RQ.map(function (r, k) { return 'ben-r2-q' + k; });
  var OF_ALL = ['ben-r2-vg', 'ben-r2-ct', 'ben-r2-ac', 'ben-r2-id', 'ben-r2-moral'].concat(RQ_IDS);
  var ofP = K.painter(OF_ALL);
  /* state of each card: 0 question, 1 requirement */
  var ofCards = function (a, st) {
    RQ.forEach(function (r, k) {
      var id = RQ_IDS[k], done = st[k] === 1;
      a.text(id + '-l', done ? r[1] : 'question ' + (k + 1));
      a.text(id + '-t', done ? r[2] : r[0]);
      K.tone(a, id, done ? 'green' : 'gray');
    });
    var open = RQ.length - st.filter(function (s) { return s === 1; }).length;
    a.text('ben-r2-cn', String(open));
    K.tone(a, 'ben-r2-ct', open ? 'red' : 'green');
  };
  var ofVague = function (a, on) { VAGUE.forEach(function (v, k) { a.rm('ben-r2-v' + k, 'ben-on'); if (on) a.add('ben-r2-v' + k, 'ben-on'); }); };
  S.push({
    level: 'pro', id: 'be-offshore', title: 'Clear Requirements for an Offshore Team', pillar: 'Requirements', file: 'requirements.md',
    tag: 'When both sides use English as a second language, write <b>testable</b> requirements: <b>MUST / SHOULD / MAY</b>, numbers, and plain words.',
    code: ofCode.join('\n'),
    html: I('ben-r2-vg', 20, 12, '<span class="ben-lb">ticket SRCH-12 · from the Tokyo product owner to the team in Vietnam</span>' +
      '<div class="ben-r2-vt">“Please make the search <span class="ben-r2-v" id="ben-r2-v0">fast</span> and <span class="ben-r2-v" id="ben-r2-v1">nice</span>, ' +
      '<span class="ben-r2-v" id="ben-r2-v2">like the old system</span>.”</div>', { w: 590, cls: 'card gray hidden' }) +
      I('ben-r2-ct', 630, 12, '<span class="ben-lb">open questions</span><div class="ben-count" id="ben-r2-cn">3</div>', { w: 150, cls: 'card red hidden' }) +
      RQ.map(function (r, k) {
        return I(RQ_IDS[k], 20 + k * 256, 104, '<span class="ben-lb" id="' + RQ_IDS[k] + '-l"></span><div class="ben-note" id="' + RQ_IDS[k] + '-t"></div>', { w: 248, cls: 'card gray hidden' });
      }).join('') +
      I('ben-r2-ac', 20, 246, '<span class="ben-lb">acceptance test</span><div class="ben-note"><b>Given</b> 10,000 products, <b>when</b> a user searches “blu”, <b>then</b> results appear in under 0.5 seconds and include “Blue Mug”.</div>',
        { w: 760, cls: 'card purple hidden' }) +
      I('ben-r2-id', 20, 246, '<span class="ben-lb">plain English · avoid idioms</span>' +
        '<div class="ben-r2-ig"><span><s>touch base</s> → talk briefly</span><span><s>ballpark figure</s> → rough estimate</span>' +
        '<span><s>ASAP</s> → by Friday 15:00 JST</span><span><s>as discussed</s> → write the decision</span></div>', { w: 760, cls: 'card blue hidden' }) +
      K.moral('ben-r2-moral', 'One idea per line, with a number you can test'),
    steps: [
      { line: [0], say: 'A Tokyo product owner writes to a dev team in Vietnam. For both sides, English is a <b>second language</b>.',
        run: function (a) { ofP(a, 'ben-r2-vg'); ofVague(a, false); }, wait: 3400 },
      { line: [1], say: 'Three words cannot be tested: <b>fast</b>, <b>nice</b> and <b>like the old system</b>. Each one means something different to each reader.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct'); ofVague(a, true); ofCards(a, [0, 0, 0]); }, wait: 3800 },
      { line: [1], say: 'Minh, the lead developer, sends back three questions. Without answers, the team will guess, and rework later.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [0, 0, 0]); }, wait: 3800 },
      { line: [3, 4], say: '<b>MUST</b> plus a number: under 0.5 seconds for 95% of requests. Now the team can test it.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 0, 0]); a.flash(RQ_IDS[0]); }, wait: 3800 },
      { line: [5], say: '<b>SHOULD</b>: expected, but the team may skip it for a good reason. “Nice” becomes a list of fields.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 0]); a.flash(RQ_IDS[1]); }, wait: 3800 },
      { line: [6, 7], say: '<b>MAY</b>: optional. “Like the old system” becomes one concrete behaviour with an example. Open questions: <b>0</b>.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); a.flash(RQ_IDS[2]); }, wait: 3800 },
      { line: [9, 10], say: 'An <b>acceptance test</b> in Given / When / Then form tells everyone when the work is done.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ben-r2-ac ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); }, wait: 3800 },
      { line: [12, 13, 14], say: 'Use <b>plain English</b>: idioms and short forms are hard for second-language readers and for translation tools.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ben-r2-id ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); }, wait: 3800 },
      { line: [15, 16], say: 'Clear, testable lines save days of back-and-forth across time zones.',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ben-r2-ac ben-r2-moral ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); }, wait: 3400 }
    ]
  });

  /* ======================= 12. Presenting and Q&A ======================= */
  /* talk plan: [part, minutes, tone] */
  var PLAN = [['Open', 1, 'purple'], ['Point 1 · cost', 2, 'blue'], ['Point 2 · speed', 2, 'blue'], ['Point 3 · risk', 2, 'blue'], ['Ask', 1, 'green'], ['Q&A', 2, 'amber']];
  var TOTAL = PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
  var COST0 = 1200000, COST1 = 840000, CUT = Math.round(100 * (COST0 - COST1) / COST0);
  if (TOTAL !== 10 || CUT !== 30) throw new Error('be-present: data drifted');
  var PX = 76;
  var prCode = [
    '# A 10-minute talk',
    'Open: the message in one sentence',
    'Three points, 2 minutes each',
    'Close: a summary + the ask',
    '',
    '# Signposts',
    'First, … · Moving on to … · Finally, …',
    'To sum up, …',
    '',
    '# Slide titles say the message',
    'Cost → The new API cuts hosting cost by 30%',
    '',
    '# Q&A',
    'Good question. Just to check: … or …?',
    'I’ll check and email you by Friday.',
    'Could we take that offline?',
    '# Takeaway',
    '- Show the route, then the message'
  ];
  var PL_IDS = PLAN.map(function (p, k) { return 'ben-r3-s' + k; });
  var SIGN = [['ben-r3-g0', 1, 'First, …'], ['ben-r3-g1', 2, 'Moving on to speed, …'], ['ben-r3-g2', 3, 'Finally, …'], ['ben-r3-g3', 4, 'To sum up, …']];
  var PR_ALL = PL_IDS.concat(SIGN.map(function (g) { return g[0]; }), ['ben-r3-op', 'ben-r3-mp', 'ben-r3-sl', 'ben-r3-ak', 'ben-r3-bq', 'ben-r3-ba', 'ben-r3-fq', 'ben-r3-fy', 'ben-r3-moral']);
  var prP = K.painter(PR_ALL);
  var BAR = PL_IDS.join(' ');
  var SIGNS = SIGN.map(function (g) { return g[0]; }).join(' ');
  var prHot = function (a, k) { PL_IDS.forEach(function (id, j) { a.rm(id, 'ben-on dim'); if (k >= 0) a.add(id, j === k ? 'ben-on' : 'dim'); }); };
  var prSlide = function (a, msg) {
    a.text('ben-r3-st', msg ? 'The new API cuts hosting cost by 30%' : 'Cost');
    a.rm('ben-r3-sl', 'ben-msg'); if (msg) a.add('ben-r3-sl', 'ben-msg');
    K.tone(a, 'ben-r3-sl', msg ? 'green' : 'gray');
  };
  var x0 = function (k) { var s = 0; for (var j = 0; j < k; j++) s += PLAN[j][1]; return 20 + s * PX; };
  S.push({
    level: 'pro', id: 'be-present', title: 'Presenting and Handling Q&A', pillar: 'Presenting', file: 'presenting.md',
    tag: 'For a global audience, show the <b>route</b> (signposts), put the <b>message</b> in each slide title, and answer questions with set phrases.',
    code: prCode.join('\n'),
    html: PLAN.map(function (p, k) {
      return I(PL_IDS[k], x0(k), 14, '<b>' + p[0] + '</b><small>' + p[1] + ' min</small>', { w: p[1] * PX - 4, cls: 'card ben-r3-seg ' + p[2] + ' hidden' });
    }).join('') +
      SIGN.map(function (g, k) { return I(g[0], x0(g[1]), 74 + (k % 2) * 32, g[2], { cls: 'chip ben-r3-chip hidden' }); }).join('') +
      I('ben-r3-op', 20, 150, '<span class="ben-lb">opening line</span><div class="ben-note ben-no">Sorry for my poor English.</div>' +
        '<div class="ben-en">Today I’ll show why we should move to the new API, in three points.</div>', { w: 760, cls: 'card purple hidden' }) +
      I('ben-r3-mp', 20, 150, '<span class="ben-lb">announce the route</span><div class="ben-en">“Today I’ll cover three things: cost, speed and risk. Then I’ll ask you for one decision.”</div>', { w: 760, cls: 'card blue hidden' }) +
      I('ben-r3-sl', 20, 150, '<span class="ben-lb">slide 3 title</span><div class="ben-r3-st" id="ben-r3-st"></div>' +
        '<div class="ben-r3-cb"><span>now</span><i style="width:240px"></i><b>¥1,200,000 / month</b></div>' +
        '<div class="ben-r3-cb"><span>new API</span><i style="width:168px"></i><b>¥840,000 / month</b></div>', { w: 520, cls: 'card gray hidden' }) +
      I('ben-r3-ak', 20, 150, '<span class="ben-lb">closing</span><div class="ben-en">To sum up: lower cost, faster pages, low risk. We’re asking for your approval by 20 January.</div>', { w: 760, cls: 'card green hidden' }) +
      K.bub('ben-r3-bq', 20, 120, 340, 'bl', 'amber') +
      K.fig('ben-r3-fq', 60, 236, 'Chris', 'finance · Germany', 'amber') +
      K.fig('ben-r3-fy', 700, 236, 'Yuki', 'presenter · you', 'green') +
      K.bub('ben-r3-ba', 380, 120, 400, 'br', 'green') +
      K.moral('ben-r3-moral', 'Show the route, put the message in the title, use set phrases for Q&A'),
    steps: [
      { line: [0], say: 'Yuki presents a plan to managers in the US and Europe: <b>10 minutes</b>, then questions. First, a time plan.',
        run: function (a) { prP(a, BAR); prHot(a, -1); }, wait: 3600 },
      { line: [1], say: 'Do not open with an apology for your English. Open with the <b>message</b> and the route: “in three points”.',
        run: function (a) { prP(a, BAR + ' ben-r3-op'); prHot(a, 0); }, wait: 3800 },
      { line: [5, 6, 7], say: '<b>Signposts</b> tell the audience where they are. They help most when listeners are tired or not native speakers.',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-mp'); prHot(a, -1); }, wait: 3800 },
      { line: [9], say: 'A topic title (“Cost”) makes people guess the point.',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-sl'); prHot(a, 1); prSlide(a, false); }, wait: 3200 },
      { line: [10], say: 'A <b>message title</b> says it: ¥1,200,000 down to ¥840,000 a month is a <b>30%</b> cut. A busy manager gets it from the title alone.',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-sl'); prHot(a, 1); prSlide(a, true); }, wait: 4000 },
      { line: [3, 7], say: 'Close with a short summary and a <b>clear ask</b> with a date.',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-ak'); prHot(a, 4); }, wait: 3600 },
      { line: [12, 13], say: 'Q&A: thank the person, then <b>check the question</b> by offering two choices. It also buys you time to think.',
        run: function (a) { prP(a, BAR + ' ben-r3-bq ben-r3-ba ben-r3-fq ben-r3-fy'); prHot(a, 5);
          a.text('ben-r3-bq', 'What about the migration cost?'); a.text('ben-r3-ba', 'Good question. Just to check: do you mean the one-time cost or the monthly cost?'); }, wait: 4000 },
      { line: [14], say: 'If you do not know, say so and <b>promise a follow-up with a day</b>. Never guess a number.',
        run: function (a) { prP(a, BAR + ' ben-r3-bq ben-r3-ba ben-r3-fq ben-r3-fy'); prHot(a, 5);
          a.text('ben-r3-bq', 'The one-time cost.'); a.text('ben-r3-ba', 'I don’t have that figure with me. I’ll check and email you by Friday.'); }, wait: 3800 },
      { line: [15, 16, 17], say: 'A big off-topic question? <b>Take it offline</b> politely. Route, message, set phrases: you are ready.',
        run: function (a) { prP(a, BAR + ' ben-r3-bq ben-r3-ba ben-r3-fq ben-r3-fy ben-r3-moral'); prHot(a, 5);
          a.text('ben-r3-bq', 'And how will this change our whole pricing model?'); a.text('ben-r3-ba', 'That’s a bigger topic. Could we take it offline after this meeting?'); }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-incident': {
      facts: [['Status page', 'A public page with incident updates: Investigating, Identified, Monitoring, Resolved'], ['Postmortem', 'A written review after an incident: timeline, impact, root cause, action items'],
        ['Blameless', 'The review looks at systems and processes, not at who made the mistake'], ['Rollback', 'Returning to the last working version']],
      pitfalls: ['Giving times only in JST to a client abroad.', 'Waiting until you know the cause before the first update.', 'Guessing a cause in writing, then having to take it back.'],
      uses: ['Updates to overseas clients during outages.', 'Internal incident channels shared with global teams.'],
      interview: [{ q: 'What goes into the first incident update?', a: 'Status (investigating), impact in numbers, what we are doing now, and the time of the next update, in UTC or the reader’s zone.' }]
    },
    'be-offshore': {
      facts: [['RFC 2119', 'Defines MUST, SHOULD and MAY for requirement documents'], ['Acceptance criteria', 'Conditions that must be true for the work to be accepted'],
        ['p95 latency', 'The time within which 95% of requests finish'], ['Plain English', 'Short sentences, common words, no idioms']],
      pitfalls: ['“Like the old system” with no example.', 'ASAP instead of a date.', 'Long sentences with several requirements in one line.'],
      uses: ['Tickets for offshore and nearshore teams.', 'Specs that will be read through a translation tool.'],
      interview: [{ q: 'How do you make a requirement testable?', a: 'One idea per line, a MUST / SHOULD / MAY word, a number or example, and an acceptance test in Given / When / Then form.' }]
    },
    'be-present': {
      facts: [['Signpost', 'A phrase that shows the structure: First…, Moving on…, To sum up…'], ['Message title', 'A slide title written as a full sentence with the point'],
        ['Take it offline', 'Discuss later, outside this meeting'], ['Follow-up', 'A promised answer after the meeting, with a date']],
      pitfalls: ['Opening with “Sorry for my poor English.”', 'Reading full sentences from the slides.', 'Guessing a number in Q&A.'],
      uses: ['Steering meetings with overseas managers.', 'Demos and proposals to foreign clients.'],
      interview: [{ q: 'What do you do when you do not understand a question in English?', a: 'Ask to check: “Just to check, do you mean A or B?” or ask them to repeat it, then answer the part you understood.' }]
    }
  });
})();
