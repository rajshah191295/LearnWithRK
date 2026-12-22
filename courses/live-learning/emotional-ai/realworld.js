/* Emotional AI track — real-world lessons: use cases, ethics & regulation, responsible product design.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python would
 * print), with a check that throws if it drifts. Every step sets its end state explicitly, so
 * fast-forward (a.instant) lands on the same picture as live playback.
 * Logic never reads display text: flags and indexes only. CSS: realworld.css (every class/id em4-). */
(function () {
  'use strict';
  var AND_J = ' and ';   /* list joiner; translated via force.json */
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var wire = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" pathLength="1" marker-end="url(#m-arrow)"/>';
  };
  /* flow node: icon + title + sub line */
  var node = function (id, x, y, w, h, icon, title, sub, cls) {
    return I(id, x, y, '<b class="em4-ni">' + icon + '</b><div class="em4-nt"><b>' + title + '</b><small>' + sub + '</small></div>',
      { w: w, h: h, cls: 'em4-node ' + cls + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Real use cases ======================= */
  /* A fictional support call: frustration estimate (0–1) every 30 s from words + tone of voice. */
  var UC_CALL = [0.25, 0.85, 0.30, 0.60, 0.80, 0.75, 0.45, 0.30];
  var UC_ALERT = 0.65, UC_K = 3, UC_N = UC_CALL.length;
  var UC_S = UC_CALL.map(function (_, i) {
    var w = UC_CALL.slice(Math.max(0, i - UC_K + 1), i + 1);
    return sum(w) / w.length;
  });
  var UC_MOM = range(UC_N).filter(function (i) { return UC_S[i] >= UC_ALERT; });
  var UC_LIVE = UC_MOM[0];
  var UC_RAWHI = range(UC_N).filter(function (i) { return UC_CALL[i] >= UC_ALERT; });
  var ucTime = function (i) { var s = i * 30; return Math.floor(s / 60) + ':' + (s % 60 ? '30' : '00'); };
  var f2 = function (v) { return v.toFixed(2); };
  /* fictional ShopCo reviews: tp = topic index, l = +1 positive / -1 negative, c = classifier confidence */
  var UC_TOP = ['delivery', 'price', 'support', 'app'];
  var UC_RV = [
    { tp: 0, l: -1, c: 0.91, t: 'Parcel arrived a week late.' },
    { tp: 0, l: -1, c: 0.84, t: 'Box was crushed on arrival.' },
    { tp: 0, l: 1, c: 0.88, t: 'Fast delivery, well packed.' },
    { tp: 1, l: 1, c: 0.79, t: 'Great value for the price.' },
    { tp: 1, l: -1, c: 0.55, t: 'Bit pricey, but fine I guess.' },
    { tp: 2, l: 1, c: 0.90, t: 'Support fixed it in minutes.' },
    { tp: 2, l: -1, c: 0.81, t: 'Waited 40 minutes on chat.' },
    { tp: 3, l: 1, c: 0.52, t: 'Oh great, the app crashed again.' }
  ];
  var UC_SURE_AT = 0.6;
  var UC_UNSURE = range(UC_RV.length).filter(function (k) { return UC_RV[k].c < UC_SURE_AT; });
  var UC_CNT = UC_TOP.map(function (_, tp) {
    var sure = UC_RV.filter(function (r) { return r.tp === tp && r.c >= UC_SURE_AT; });
    return { pos: sure.filter(function (r) { return r.l > 0; }).length, neg: sure.filter(function (r) { return r.l < 0; }).length };
  });
  /* wellbeing chat: cr = the message contains a crisis sign (a flag, never a text match) */
  var UC_CHAT = [
    { me: 1, cr: 0, t: 'Rough week. Work keeps piling up and I can’t sleep.' },
    { me: 0, cr: 0, t: 'That sounds like a heavy week. Want to talk it through, or try a 2-minute breathing exercise?' },
    { me: 1, cr: 1, t: 'Honestly, I feel like there’s no way out.' },
    { me: 0, cr: 1, t: 'I’m really glad you told me. I’m connecting you with a trained person now. You can also call a 24/7 helpline.' }
  ];
  if (UC_S.map(f2).join() !== '0.25,0.55,0.47,0.58,0.57,0.72,0.67,0.50' || UC_LIVE !== 5 || UC_MOM.join() !== '5,6' ||
    UC_RAWHI.join() !== '1,4,5' || UC_UNSURE.join() !== '4,7' ||
    UC_CNT.map(function (c) { return c.pos + '/' + c.neg; }).join() !== '1/2,1/0,1/1,0/0' ||
    !UC_CHAT[2].cr || UC_CHAT[0].cr) throw new Error('emotion-use-cases: data');

  /* chart geometry */
  var UC_BASE = 260, UC_BH = 150;
  var ucCx = function (i) { return 62 + i * 52; };
  var UC_THY = Math.round(UC_BASE - UC_ALERT * UC_BH);
  var ucBar = function (id, x, cls) {
    return I(id, x, UC_BASE - UC_BH, '<i id="' + id + 'i"></i>', { w: 16, h: UC_BH, cls: 'em4-vbar ' + cls + ' hidden' });
  };
  var UC_TABS = [
    { ic: '🎧', t: 'Call-centre coaching' },
    { ic: '🗂', t: 'Feedback at scale' },
    { ic: '💬', t: 'Wellbeing chat' }
  ];
  var ucTabIds = ids('em4-uk', 3);
  var ucRaw = ids('em4-ur', UC_N), ucSm = ids('em4-us', UC_N), ucLab = ids('em4-ul', UC_N), ucTm = ids('em4-utm', UC_N);
  var ucFlow = ids('em4-uf', 5), ucWires = ids('em4-uw', 4);
  var UC_PA = ['em4-ua', 'em4-ulg', 'em4-uth', 'em4-un0', 'em4-un1'].concat(ucRaw, ucSm, ucLab, ucTm, ucFlow, ucWires);
  var ucRows = ids('em4-ub', UC_RV.length);
  var UC_PB = ['em4-uag', 'em4-uq', 'em4-un2'].concat(ucRows);
  var ucBub = ids('em4-uc', UC_CHAT.length);
  var UC_PC = ['em4-ucr', 'em4-uro', 'em4-un3'].concat(ucBub);
  var UC_PANELS = [UC_PA, UC_PB, UC_PC];
  var ucTab = function (a, k) {
    a.show(ucTabIds);
    a.rm(ucTabIds, 'glow dim');
    ucTabIds.forEach(function (id, j) { a.add(id, j === k ? 'glow' : 'dim'); });
    UC_PANELS.forEach(function (p, j) { if (j !== k) a.hide(p); });
    if (k !== 0) a.rm(ucWires, 'drawn');
  };
  var ucRawBars = function (a) {
    a.show(ucRaw.concat(ucTm, ['em4-ua', 'em4-ulg']));
    UC_CALL.forEach(function (v, i) { a.css('em4-ur' + i + 'i', 'height', pct(v)); });
  };
  var ucSmooth = function (a) {
    a.show(ucSm.concat(ucLab, ['em4-uth']));
    UC_S.forEach(function (v, i) { a.css('em4-us' + i + 'i', 'height', pct(v)); a.text('em4-ul' + i, f2(v)); });
  };
  var ucDot = function (v) { return '<i class="em4-d ' + (v > 0 ? 'green' : 'red') + '"></i>'; };
  var UC_LBL = { '1': 'positive', '-1': 'negative' };

  S.push({
    level: 'pro', id: 'emotion-use-cases', title: 'Real Use Cases', pillar: 'Use cases', file: 'use_cases.py',
    tag: 'Where emotion AI earns its place: <b>coaching</b> calls, reading <b>feedback at scale</b>, and <b>supportive chat</b> — always with a person making the decisions.',
    code: [
      'from collections import Counter',
      'CALL = [.25, .85, .30, .60, .80, .75, .45, .30]  # every 30 s',
      'ALERT = 0.65                       # frustration estimate, 0-1',
      'def smooth(xs, k=3):               # mean of the last k',
      '    win = lambda i: xs[max(0, i - k + 1):i + 1]',
      '    return [sum(win(i)) / len(win(i)) for i in range(len(xs))]',
      'S = smooth(CALL)  # .25 .55 .47 .58 .57 .72 .67 .50',
      'live = next(t for t, s in enumerate(S) if s >= ALERT)  # 5',
      'print("Supervisor: offer help?", live)   # a PERSON decides',
      'moments = [t for t, s in enumerate(S) if s >= ALERT]    # [5, 6]',
      'print("Coach + agent review", moments)  # no label on customer',
      '',
      'REVIEWS = [("delivery", -1, .91), ("delivery", -1, .84),',
      '    ("delivery", 1, .88), ("price", 1, .79), ("price", -1, .55),',
      '    ("support", 1, .90), ("support", -1, .81), ("app", 1, .52)]',
      'sure = [r for r in REVIEWS if r[2] >= 0.6]',
      'unsure = [r for r in REVIEWS if r[2] < 0.6]  # 2 -> a human reads',
      'by_topic = Counter((t, lab) for t, lab, _ in sure)  # no names',
      '',
      'CRISIS = ("no way out", "hurt myself")  # real: a reviewed model',
      'def llm(system, msg): return "That sounds hard. Tell me more?"',
      'def support_bot(msg):',
      '    if any(c in msg.lower() for c in CRISIS):',
      '        return "Connecting you to a person + a helpline now."',
      '    return llm("Kind listener. Not therapy. Say you are a bot.", msg)'
    ].join('\n'),
    html: svg(
      range(4).map(function (k) { return wire('em4-uw' + k, 635, 56 + k * 64 + 51, 635, 56 + (k + 1) * 64 - 2, 'em4-fw'); }).join('')
    ) +
      UC_TABS.map(function (t, k) {
        return I('em4-uk' + k, 24 + k * 216, 10, '<span class="em4-tn">' + (k + 1) + '</span>' + t.ic + ' ' + t.t, { w: 206, h: 34, cls: 'em4-tab blue hidden' });
      }).join('') +
      /* ---- panel A: call-centre coaching ---- */
      I('em4-ua', 30, 56, '<span class="region-l">frustration estimate</span>', { w: 440, h: 232, cls: 'region hidden' }) +
      I('em4-ulg', 316, 64, '<span class="em4-lg gray"><i></i>raw</span><span class="em4-lg amber"><i></i>last-3 mean</span>', { cls: 'em4-legend hidden' }) +
      range(UC_N).map(function (i) {
        return ucBar('em4-ur' + i, ucCx(i) - 17, 'gray') + ucBar('em4-us' + i, ucCx(i) + 1, 'amber') +
          I('em4-ul' + i, ucCx(i) - 22, 88, '–', { w: 44, cls: 'em4-cl hidden' }) +
          I('em4-utm' + i, ucCx(i) - 22, UC_BASE + 6, ucTime(i), { w: 44, cls: 'em4-cl em4-tm hidden' });
      }).join('') +
      I('em4-uth', 42, UC_THY, '<span class="em4-thl">alert ≥ ' + f2(UC_ALERT) + '</span>', { w: 416, h: 0, cls: 'em4-thr red hidden' }) +
      I('em4-un0', 30, 300, 'Raw <b>' + f2(UC_CALL[1]) + '</b> at ' + ucTime(1) + ' is one loud moment. The last-3 mean is only <b>' + f2(UC_S[1]) +
        '</b>, so no false alarm.', { w: 440, cls: 'em4-note amber hidden' }) +
      I('em4-un1', 30, 346, 'The score describes the <b>call</b>. No emotion label is saved on the customer, and staff are not scored.',
        { w: 440, cls: 'em4-note purple hidden' }) +
      node('em4-uf0', 490, 56, 290, 51, '🤖', 'AI estimates frustration', 'words + tone, every 30 s', 'blue') +
      node('em4-uf1', 490, 120, 290, 51, '⚑', 'Quiet hint to supervisor', 'at ' + ucTime(UC_LIVE) + ': mean ' + f2(UC_S[UC_LIVE]) + ' ≥ ' + f2(UC_ALERT), 'amber') +
      node('em4-uf2', 490, 184, 290, 51, '👤', 'Supervisor decides', 'listen in, join, or leave it', 'purple em4-human') +
      node('em4-uf3', 490, 248, 290, 51, '📝', 'After the call: ' + UC_MOM.length + ' moments', UC_MOM.map(ucTime).join(AND_J) + ' to listen to', 'blue') +
      node('em4-uf4', 490, 312, 290, 51, '👤', 'Coach + agent review', 'learn together, not a score', 'purple em4-human') +
      /* ---- panel B: feedback at scale ---- */
      UC_RV.map(function (r, k) {
        return I('em4-ub' + k, 30, 58 + k * 40, '<b class="em4-tp">' + UC_TOP[r.tp] + '</b><span class="em4-rt">“' + r.t + '”</span>' +
          '<span class="em4-lb ' + (r.l > 0 ? 'green' : 'red') + '">' + UC_LBL[String(r.l)] + '</span><b class="em4-cf">' + f2(r.c) + '</b>',
          { w: 440, h: 34, cls: 'em4-rv gray hidden' });
      }).join('') +
      I('em4-uag', 490, 56, '<div class="hd">by topic · confident only (≥ ' + UC_SURE_AT.toFixed(1) + ')</div>' +
        UC_TOP.map(function (t, tp) {
          return '<div class="field"><i>' + t + '</i><b class="em4-dots" id="em4-uag' + tp + '">–</b></div>';
        }).join(''), { w: 290, cls: 'card blue hidden' }) +
      I('em4-uq', 490, 238, '<div class="hd">👤 human review queue · ' + UC_UNSURE.length + '</div>' +
        UC_UNSURE.map(function (k) { return '<div class="em4-ql">“' + UC_RV[k].t + '” <i>' + f2(UC_RV[k].c) + '</i></div>'; }).join(''),
        { w: 290, cls: 'card purple hidden' }) +
      I('em4-un2', 490, 334, 'Report <b>topics</b>, not people: no names, no mood score per customer.', { w: 290, cls: 'em4-note green hidden' }) +
      /* ---- panel C: wellbeing chat ---- */
      UC_CHAT.map(function (m, k) {
        var y = [58, 114, 176, 220][k];
        return I('em4-uc' + k, m.me ? 170 : 30, y, (m.me ? '' : '<b class="em4-who">' + (m.cr ? '🤝 hand-off' : '🤖 bot') + '</b> ') + m.t,
          { w: m.me ? 300 : 340, cls: 'em4-bub ' + (m.me ? 'em4-me blue' : (m.cr ? 'red' : 'green')) + ' hidden' });
      }).join('') +
      I('em4-un3', 30, 300, 'Real crisis checks use reviewed models and word lists, tested with clinicians — and any doubt goes to a person.',
        { w: 440, cls: 'em4-note red hidden' }) +
      I('em4-ucr', 490, 56, '<div class="hd">wellbeing bot · rules</div>' +
        '<div class="field"><i>says it is a bot</i><b>✓</b></div>' +
        '<div class="field"><i>listens, offers small steps</i><b>✓</b></div>' +
        '<div class="field"><i>diagnosis or therapy</i><b>✗ never</b></div>', { w: 290, cls: 'card green hidden' }) +
      I('em4-uro', 490, 216, '<div class="hd">every message → crisis check</div>' +
        '<div class="field em4-opt" id="em4-uro0"><i>no crisis signs</i><b>kind reply</b></div>' +
        '<div class="field em4-opt" id="em4-uro1"><i>crisis signs</i><b>person + helpline</b></div>', { w: 290, cls: 'card amber hidden' }) +
      moral('em4-umo', 398, 'Emotion AI raises a hand. A person decides.'),
    steps: [
      { line: [1, 2], say: 'Use case 1, <b>call-centre coaching</b>: a model estimates how frustrated a caller sounds every 30 s. It is an estimate from words and tone, not a reading of the mind.', run: function (a) {
        ucTab(a, 0);
        a.show('em4-uf0');
        a.later(300, function () { ucRawBars(a); });
      }, wait: 3000 },
      { line: [3, 4, 5, 6], say: 'At ' + ucTime(1) + ' one loud moment scores <b>' + f2(UC_CALL[1]) + '</b>. Averaging the last 3 windows gives <b>' + f2(UC_S[1]) + '</b> — below the alert line.', run: function (a) {
        ucTab(a, 0); ucRawBars(a); a.show('em4-uf0');
        a.later(300, function () { ucSmooth(a); a.add('em4-ul1', 'em4-hot'); a.show('em4-un0'); });
      }, wait: 3200 },
      { line: 7, say: 'At <b>' + ucTime(UC_LIVE) + '</b> the smoothed score reaches <b>' + f2(UC_S[UC_LIVE]) + '</b> ≥ ' + f2(UC_ALERT) + '. The system sends the supervisor a quiet hint: “this call may need help”.', run: function (a) {
        a.rm('em4-ul1', 'em4-hot');
        a.add(['em4-us' + UC_LIVE, 'em4-ul' + UC_LIVE], 'em4-hot');
        a.draw('em4-uw0');
        a.send('em4-us' + UC_LIVE, 'em4-uf1', '⚑ ' + f2(UC_S[UC_LIVE]));
        a.later(500, function () { a.show('em4-uf1'); });
      }, wait: 2800 },
      { line: 8, say: '<b>Decision point 1</b>: a person listens and decides whether to join. The AI never talks to the customer or acts on its own.', run: function (a) {
        a.show('em4-uf1'); a.draw('em4-uw0 em4-uw1');
        a.later(300, function () { a.show('em4-uf2'); a.add('em4-uf2', 'glow'); });
      }, wait: 3000 },
      { line: [9, 10], say: 'After the call, the ' + UC_MOM.length + ' high moments go to a coach. <b>Decision point 2</b>: coach and agent listen together. Coach the agent; do not judge the customer.', run: function (a) {
        a.rm('em4-uf2', 'glow');
        a.show('em4-uf2'); a.draw('em4-uw0 em4-uw1 em4-uw2 em4-uw3');
        a.add(UC_MOM.map(function (i) { return 'em4-us' + i; }).concat(UC_MOM.map(function (i) { return 'em4-ul' + i; })), 'em4-hot');
        a.show('em4-uf3');
        a.later(400, function () { a.show('em4-uf4 em4-un1'); a.add('em4-uf4', 'glow'); });
      }, wait: 3400 },
      { line: [12, 13, 14], say: 'Use case 2, <b>feedback at scale</b>: a classifier labels thousands of reviews with a confidence. Here are ' + UC_RV.length + ' fictional ShopCo reviews.', run: function (a) {
        ucTab(a, 1);
        ucRows.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [15, 16, 17], say: 'Count the confident labels by topic. The ' + UC_UNSURE.length + ' unsure ones go to a person — one is sarcasm the model could not read.', run: function (a) {
        ucTab(a, 1); a.show(ucRows);
        UC_UNSURE.forEach(function (k) { tone(a, 'em4-ub' + k, 'purple'); });
        a.later(300, function () {
          a.show('em4-uag');
          UC_CNT.forEach(function (c, tp) {
            var h = range(c.pos).map(function () { return ucDot(1); }).join('') + range(c.neg).map(function () { return ucDot(-1); }).join('');
            a.set('em4-uag' + tp, h || '–');
          });
        });
        a.later(800, function () { a.show('em4-uq em4-un2'); });
      }, wait: 3400 },
      { line: [20, 21, 24], say: 'Use case 3, <b>wellbeing chat</b>: the bot says it is a bot, listens, and suggests small steps. It is <b>not therapy</b> and never diagnoses.', run: function (a) {
        ucTab(a, 2);
        a.show('em4-ucr em4-uro em4-uc0');
        a.rm('em4-uro0 em4-uro1', 'em4-on');
        a.later(600, function () { a.show('em4-uc1'); a.add('em4-uro0', 'em4-on'); });
      }, wait: 3200 },
      { line: [19, 21, 22, 23], say: 'A message with crisis signs skips the bot: the person is connected to a <b>human</b> and given a <b>helpline</b> straight away.', run: function (a) {
        ucTab(a, 2);
        a.show('em4-ucr em4-uro em4-uc0 em4-uc1 em4-uc2');
        a.rm('em4-uro0', 'em4-on');
        a.later(500, function () { a.add('em4-uro1', 'em4-on'); a.show('em4-uc3 em4-un3'); });
      }, wait: 3400 },
      { line: [8, 10, 16, 23], say: 'In every use case the model only <b>flags</b>; a person makes the call.', run: function (a) {
        a.show('em4-umo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Ethics, privacy & regulation ======================= */
  var ET_P = [
    { ic: '✋', t: 'Consent', d: 'Be transparent: people are told it is on and say yes. No hidden scoring.' },
    { ic: '🔒', t: 'Sensitive data', d: 'Feelings can hint at health. Collect less, protect, delete.' },
    { ic: '🎣', t: 'Manipulation', d: 'Never use a mood to push a sale or a choice.' },
    { ic: '⚖', t: 'Regulation', d: 'EU AI Act: no emotion recognition at work or school, except medical or safety.' }
  ];
  /* lim = workplace or school; exc = medical or safety purpose; oi = opt-in; ex = explained; ms = uses mood to sell */
  var ET_I = [
    { n: 'MoodMeter', d: 'Webcam mood scores for office staff', pl: 'work', pu: 'productivity', lim: 1, exc: 0, oi: 0, ex: 0, ms: 0 },
    { n: 'ClassPulse', d: 'Face “engagement” scores in class', pl: 'school', pu: 'engagement', lim: 1, exc: 0, oi: 0, ex: 1, ms: 0 },
    { n: 'PriceFeel', d: '“Last chance!” offer when a shopper seems anxious', pl: 'shop', pu: 'sales', lim: 0, exc: 0, oi: 0, ex: 0, ms: 1 },
    { n: 'ChatLens', d: 'Tone scores on support chats, users not told', pl: 'support', pu: 'quality', lim: 0, exc: 0, oi: 0, ex: 0, ms: 0 },
    { n: 'SafeShift', d: 'Distress alarm for lone night workers', pl: 'work', pu: 'safety', lim: 1, exc: 1, oi: 1, ex: 1, ms: 0 },
    { n: 'CalmNote', d: 'Mood journal, analysed on the phone', pl: 'phone', pu: 'self-care', lim: 0, exc: 0, oi: 1, ex: 1, ms: 0 }
  ];
  /* rule index that decides each idea: 0 prohibited, 1 manipulation, 2 consent, 3 regulated exception, 4 go */
  var etRule = function (p) {
    if (p.lim && !p.exc) return 0;
    if (p.ms) return 1;
    if (!(p.oi && p.ex)) return 2;
    if (p.lim) return 3;
    return 4;
  };
  var ET_R = ET_I.map(etRule);
  var ET_V = [
    { t: 'STOP · prohibited use', tn: 'red', pr: [3] },
    { t: 'STOP · manipulation', tn: 'red', pr: [2] },
    { t: 'FIX · ask, then explain', tn: 'amber', pr: [0] },
    { t: 'REVIEW · legal + safeguards', tn: 'purple', pr: [3, 1] },
    { t: 'GO · minimise, protect, delete', tn: 'green', pr: [1] }
  ];
  var ET_TALLY = { stop: ET_R.filter(function (r) { return r <= 1; }).length, fix: ET_R.filter(function (r) { return r === 2; }).length,
    rev: ET_R.filter(function (r) { return r === 3; }).length, go: ET_R.filter(function (r) { return r === 4; }).length };
  if (ET_R.join() !== '0,0,1,2,3,4' || ET_TALLY.stop !== 3 || ET_TALLY.fix !== 1 || ET_TALLY.rev !== 1 || ET_TALLY.go !== 1) throw new Error('emotion-ethics: data');

  var etCards = ids('em4-ep', 4), etRows = ids('em4-ei', ET_I.length);
  var etYes = function (v) { return v ? '✓' : '✗'; };
  /* show verdicts for every idea decided by a rule ≤ r; highlight the principles behind rule `hot` */
  var etUpTo = function (a, r, hot) {
    if (r >= 0) a.show(etRows);
    ET_I.forEach(function (p, k) {
      var id = 'em4-ev' + k, rr = ET_R[k];
      if (rr <= r) { a.text(id, ET_V[rr].t); tone(a, id, ET_V[rr].tn); tone(a, 'em4-ei' + k, ET_V[rr].tn); }
      else { a.text(id, '–'); tone(a, id, 'gray'); tone(a, 'em4-ei' + k, 'gray'); }
      a.rm('em4-ei' + k, 'glow');
      if (rr === hot || (hot === 3 && rr === 4 && r >= 4)) a.add('em4-ei' + k, 'glow');
    });
    a.rm(etCards, 'glow dim');
    if (hot >= 0) {
      var pr = ET_V[hot].pr.concat(hot === 3 && r >= 4 ? ET_V[4].pr : []);
      etCards.forEach(function (id, j) { a.add(id, pr.indexOf(j) >= 0 ? 'glow' : 'dim'); });
    }
  };

  S.push({
    level: 'pro', id: 'emotion-ethics', title: 'Ethics, Privacy & Regulation', pillar: 'Ethics', file: 'review_board.py',
    tag: 'Before asking whether an emotion feature <b>works</b>, ask whether it is <b>allowed</b> and <b>fair</b>: consent, sensitive data, manipulation and the law.',
    code: [
      'IDEAS = [  # name, place, purpose, opt_in, explained, mood_sells',
      '    ("MoodMeter", "work", "productivity", 0, 0, 0),',
      '    ("ClassPulse", "school", "engagement", 0, 1, 0),',
      '    ("PriceFeel", "shop", "sales", 0, 0, 1),',
      '    ("ChatLens", "support", "quality", 0, 0, 0),',
      '    ("SafeShift", "work", "safety", 1, 1, 0),',
      '    ("CalmNote", "phone", "self-care", 1, 1, 0),',
      ']',
      'LIMITED = ("work", "school")    # EU AI Act: emotion recognition',
      'EXCEPT = ("medical", "safety")  # the narrow exceptions',
      '',
      'def review(name, place, purpose, opt_in, explained, mood_sells):',
      '    if place in LIMITED and purpose not in EXCEPT:',
      '        return "STOP: prohibited use"',
      '    if mood_sells:                  # a mood used to push a choice',
      '        return "STOP: manipulation"',
      '    if not (opt_in and explained):  # consent + transparency',
      '        return "FIX: ask, then explain"',
      '    if place in LIMITED:            # exception, still high-risk',
      '        return "REVIEW: legal + safeguards"',
      '    return "GO: minimise, protect, delete"  # sensitive data',
      '',
      'for idea in IDEAS:                # not legal advice: a first filter',
      '    print(idea[0], review(*idea))'
    ].join('\n'),
    html: svg() +
      ET_P.map(function (p, k) {
        return I('em4-ep' + k, 20 + k * 166, 10, '<div class="em4-pt"><b class="em4-pi">' + p.ic + '</b>' + p.t + '</div><small>' + p.d + '</small>',
          { w: 158, h: 96, cls: 'card em4-pc ' + ['blue', 'purple', 'red', 'amber'][k] + ' hidden' });
      }).join('') +
      ET_I.map(function (p, k) {
        return I('em4-ei' + k, 20, 116 + k * 41, '<div class="em4-il"><div class="em4-i1"><b>' + p.n + '</b><span>' + p.d + '</span></div>' +
          '<small>📍 ' + p.pl + ' · 🎯 ' + p.pu + ' · opt-in ' + etYes(p.oi) + ' · told ' + etYes(p.ex) + (p.ms ? ' · <em>uses mood to sell</em>' : '') + '</small></div>' +
          '<span class="em4-vd gray" id="em4-ev' + k + '">–</span>', { w: 760, h: 36, cls: 'em4-idea gray hidden' });
      }).join('') +
      I('em4-elg', 20, 364, 'General information, <b>not legal advice</b>. Laws differ by country and change over time — check with a lawyer.',
        { w: 760, cls: 'em4-note gray em4-center hidden' }) +
      moral('em4-emo', 398, 'Ask “should we?” before “can we?”'),
    steps: [
      { line: [16, 17], say: 'Emotion AI reads signals from people’s faces, voices and words. First principle: <b>consent and transparency</b> — people know it is on, and they agree.', run: function (a) {
        a.show('em4-ep0'); a.add('em4-ep0', 'glow');
      }, wait: 3000 },
      { line: 20, say: 'Emotion data is <b>sensitive</b>: a guess about feelings can hint at health or stress. Collect the minimum, protect it, delete it soon.', run: function (a) {
        a.rm('em4-ep0', 'glow');
        a.show('em4-ep0 em4-ep1'); a.add('em4-ep1', 'glow');
      }, wait: 3000 },
      { line: [14, 15], say: '<b>Manipulation</b>: using a detected mood to push a purchase, or to keep someone scrolling, exploits people at a weak moment.', run: function (a) {
        a.rm('em4-ep1', 'glow');
        a.show('em4-ep0 em4-ep1 em4-ep2'); a.add('em4-ep2', 'glow');
      }, wait: 3000 },
      { line: [8, 9], say: '<b>Regulation</b>: the EU AI Act prohibits emotion recognition in workplaces and schools, except for medical or safety reasons. Privacy laws apply everywhere.', run: function (a) {
        a.rm('em4-ep2', 'glow');
        a.show(etCards); a.add('em4-ep3', 'glow');
        a.later(500, function () { a.show('em4-elg'); });
      }, wait: 3400 },
      { line: [0, 1, 2, 3, 4, 5, 6, 7], say: 'Six fictional product ideas reach a review board. Each one goes through the same checks, in order.', run: function (a) {
        a.rm(etCards, 'glow'); a.show(etCards); a.show('em4-elg');
        etUpTo(a, -1, -1);
        etRows.forEach(function (id, k) { a.later(120 * k, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [11, 12, 13], say: 'Check 1, the law: MoodMeter (work) and ClassPulse (school) infer emotions for productivity and engagement — <b>prohibited</b>. SafeShift’s safety purpose is an exception.', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 0, 0);
      }, wait: 3400 },
      { line: [14, 15], say: 'Check 2, manipulation: PriceFeel shows a “last chance” offer when a shopper seems anxious. <b>Stop</b> — it turns a feeling into pressure.', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 1, 1);
      }, wait: 3200 },
      { line: [16, 17], say: 'Check 3, consent: ChatLens scores customers’ tone without telling them. <b>Fix</b> it first: ask, explain what is measured, offer a way out.', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 2, 2);
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'SafeShift is still at work, so it gets a <b>legal review</b> and strict safeguards. CalmNote can <b>go</b>, as sensitive data. Tally: ' + ET_TALLY.stop + ' stop, ' +
        ET_TALLY.fix + ' fix, ' + ET_TALLY.rev + ' review, ' + ET_TALLY.go + ' go.', run: function (a) {
        a.show(etCards); a.show('em4-elg');
        etUpTo(a, 4, 3);
      }, wait: 3600 },
      { line: [22, 23], say: 'A feature can be accurate and still be wrong to build.', run: function (a) {
        a.rm(etCards, 'glow dim'); a.rm(etRows, 'glow');
        a.show('em4-emo');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Designing a responsible emotional AI product ======================= */
  /* MoodMate (fictional): a voice-diary app that shows mood trends. Scores: 0 no, 1 partly, 2 yes. */
  var RS = [
    { t: 'Purpose limitation', v: [1, 2], n: ['mood trends + ad targeting', 'mood trends for the user, never ads'] },
    { t: 'Opt-in', v: [0, 2], n: ['on by default', 'off until the user turns it on'] },
    { t: 'On-device processing', v: [0, 2], n: ['raw audio sent to the cloud', 'model runs on the phone'] },
    { t: 'Aggregate reports', v: [0, 2], n: ['team sees each user’s mood', 'counts only, groups of 50+'] },
    { t: 'Confidence shown', v: [1, 2], n: ['“82% sad” shown as a fact', '“sounds low?” + how sure'] },
    { t: 'Human override', v: [0, 2], n: ['label cannot be corrected', 'user fixes the label; it wins'] },
    { t: 'Audit', v: [1, 1], n: ['logs only', 'plan set; bias test by accent due'] }
  ];
  var RS_MAX = 2 * RS.length, RS_PASS = 11, RS_MIN_GROUP = 50, RS_CONF = 0.58, RS_SURE = 0.7;
  var RS_TOT = [0, 1].map(function (v) { return sum(RS.map(function (r) { return r.v[v]; })); });
  var RS_GAPS = [0, 1].map(function (v) { return range(RS.length).filter(function (k) { return RS[k].v[v] === 0; }); });
  var RS_OK = [0, 1].map(function (v) { return RS_TOT[v] >= RS_PASS && !RS_GAPS[v].length; });
  var RS_OPEN = range(RS.length).filter(function (k) { return RS[k].v[1] === 1; });
  if (RS_TOT.join() !== '3,13' || RS_GAPS[0].join() !== '1,2,3,5' || RS_GAPS[1].length || RS_OK[0] || !RS_OK[1] ||
    RS_OPEN.join() !== '6' || !(RS_CONF < RS_SURE) || RS_MAX !== 14) throw new Error('responsible-emotional-ai: data');

  var rsRows = ids('em4-rr', RS.length);
  var rsDots = function (v) { return ['○○', '●○', '●●'][v] + ' ' + v; };
  var RS_TN = ['red', 'amber', 'green'];
  var rsCell = function (a, k, ver) {
    var id = 'em4-r' + (ver + 1) + 'c' + k, v = RS[k].v[ver];
    a.set(id, rsDots(v)); tone(a, id, RS_TN[v]);
  };
  /* rows < upto get their v2 fix (note + cell); the rest keep the v1 note */
  var rsFix = function (a, upto, hot) {
    RS.forEach(function (r, k) {
      var on = k < upto;
      a.text('em4-rn' + k, (on ? '<b>v2</b> ' : '<b>v1</b> ') + r.n[on ? 1 : 0]);
      if (on) rsCell(a, k, 1); else { a.text('em4-r2c' + k, '–'); tone(a, 'em4-r2c' + k, 'gray'); }
      a.rm('em4-rr' + k, 'glow');
      if (hot.indexOf(k) >= 0) a.add('em4-rr' + k, 'glow');
    });
  };
  var RS_SCR = [
    '<div class="em4-big red">You are 82% SAD</div><small class="em4-sm">shared with MoodMate partners</small>',
    '<div class="em4-big blue">Sounds a bit low today?</div><span class="chip amber em4-sure">not sure · ' + Math.round(RS_CONF * 100) + '%</span>' +
      '<div class="em4-btns"><i>Yes</i><i>Not really</i></div>'
  ];
  var RS_FLOW = [
    '🎙 raw audio → ☁ cloud → 📢 ad partners',
    '🎙 audio → 📱 on the phone → 📈 trend<br><small>team sees counts, groups of ' + RS_MIN_GROUP + '+ only</small>'
  ];
  var rsScore = function (a, ver) {
    var id = 'em4-rk' + ver;
    a.show(id);
    a.css(id + 'b', 'width', pct(RS_TOT[ver] / RS_MAX));
    a.set(id + 'v', RS_TOT[ver] + '/' + RS_MAX + (RS_OK[ver] ? ' ✓' : ' ✗ ' + RS_GAPS[ver].length + ' gaps'));
    a.set('em4-rt' + (ver + 1), String(RS_TOT[ver]));
    tone(a, 'em4-rt' + (ver + 1), RS_OK[ver] ? 'green' : 'red');
  };

  S.push({
    level: 'pro', id: 'responsible-emotional-ai', title: 'Designing a Responsible Emotional AI Product', pillar: 'Design', file: 'design_review.py',
    tag: 'Score a product against a <b>checklist</b> — purpose, opt-in, on-device, aggregate reports, confidence, override, audit — then redesign until it passes.',
    code: [
      'from collections import Counter',
      'CHECKLIST = ["purpose", "opt_in", "on_device", "aggregate",',
      '             "confidence", "override", "audit"]  # 0 no 1 partly 2 yes',
      'V1 = dict(purpose=1, opt_in=0, on_device=0, aggregate=0,',
      '          confidence=1, override=0, audit=1)',
      'V2 = dict(purpose=2, opt_in=2, on_device=2, aggregate=2,',
      '          confidence=2, override=2, audit=1)',
      '',
      'def score(design):',
      '    total = sum(design[k] for k in CHECKLIST)',
      '    gaps = [k for k in CHECKLIST if design[k] == 0]',
      '    return total, gaps, total >= 11 and not gaps',
      '',
      'def show_mood(guess, conf):         # confidence + override',
      '    ask = "?" if conf < 0.7 else ""',
      '    return f"Sounds {guess}{ask} · {conf:.0%} sure · [Fix it]"',
      '',
      'def team_report(moods, min_group=50):  # aggregate, never per person',
      '    if len(moods) < min_group:',
      '        return None                    # too few: could point to someone',
      '    return Counter(moods)              # counts only, no names',
      '',
      '# on-device: the model runs on the phone; raw audio never leaves',
      'print(score(V1))  # (3, [opt_in, on_device, aggregate, override], False)',
      'print(score(V2))  # (13, [], True) -> launch; audit is an open action'
    ].join('\n'),
    html: svg() +
      I('em4-rhd', 20, 16, 'responsible-design checklist · <b>0</b> no · <b>1</b> partly · <b>2</b> yes', { w: 330, cls: 'label hidden' }) +
      I('em4-rh1', 358, 16, 'v1', { w: 58, cls: 'label em4-center hidden' }) +
      I('em4-rh2', 422, 16, 'v2', { w: 58, cls: 'label em4-center hidden' }) +
      RS.map(function (r, k) {
        return I('em4-rr' + k, 20, 42 + k * 44, '<b class="em4-cn">' + (k + 1) + '</b><div class="em4-cx"><b>' + r.t + '</b><small id="em4-rn' + k + '">–</small></div>' +
          '<span class="em4-sc gray" id="em4-r1c' + k + '">–</span><span class="em4-sc gray" id="em4-r2c' + k + '">–</span>', { w: 470, h: 38, cls: 'em4-ck blue hidden' });
      }).join('') +
      I('em4-rtot', 20, 352, '<span class="em4-cx"><b>total</b> <small>pass: ≥ ' + RS_PASS + ' of ' + RS_MAX + ' and no 0</small></span>' +
        '<span class="em4-sc gray" id="em4-rt1">–</span><span class="em4-sc gray" id="em4-rt2">–</span>', { w: 470, h: 34, cls: 'em4-ck em4-tot gray hidden' }) +
      I('em4-rph', 510, 46, '<div class="em4-pht">MoodMate · <span id="em4-rpv">v1</span></div><div class="em4-scr" id="em4-rsc">' + RS_SCR[0] + '</div>',
        { w: 270, h: 170, cls: 'em4-phone hidden' }) +
      I('em4-rfl', 510, 226, '<div class="hd">where the data goes</div><div class="em4-flow" id="em4-rfb">' + RS_FLOW[0] + '</div>',
        { w: 270, cls: 'card red hidden' }) +
      I('em4-rsk', 510, 318, '<div class="hd">score</div>' + [0, 1].map(function (v) {
        return '<div class="em4-sr ' + (v ? 'green' : 'red') + ' hidden" id="em4-rk' + v + '"><span>v' + (v + 1) + '</span><span class="em4-bar"><i id="em4-rk' + v + 'b"></i></span>' +
          '<b id="em4-rk' + v + 'v">–</b></div>';
      }).join(''), { w: 270, h: 74, cls: 'card gray hidden' }) +
      moral('em4-rmo', 398, 'Build the limits in on day one, not after the headline.'),
    steps: [
      { line: [1, 2], say: 'Before building, write a <b>checklist</b>: seven items, each scored 0 (no), 1 (partly) or 2 (yes). Pass needs ≥ ' + RS_PASS + ' of ' + RS_MAX + ' and no zeros.', run: function (a) {
        a.show('em4-rhd em4-rh1 em4-rh2 em4-rtot');
        rsRows.forEach(function (id, k) { a.later(100 * k, function () { a.show(id); }); });
      }, wait: 3000 },
      { line: [3, 4], say: 'Meet <b>MoodMate v1</b>, a fictional voice-diary app. It tells you how you feel as a fact, and sends raw audio to the cloud and on to ad partners.', run: function (a) {
        a.show(rsRows); a.show('em4-rph em4-rfl');
        rsFix(a, 0, []);
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 23], say: 'Score v1: total <b>' + RS_TOT[0] + '/' + RS_MAX + '</b>, with <b>' + RS_GAPS[0].length + '</b> zeros — opt-in, on-device, aggregate reports and override. Not ready.', run: function (a) {
        a.show(rsRows); rsFix(a, 0, RS_GAPS[0]);
        RS.forEach(function (r, k) { a.later(90 * k, function () { rsCell(a, k, 0); }); });
        a.later(700, function () { a.show('em4-rsk'); rsScore(a, 0); });
      }, wait: 3400 },
      { line: 5, say: 'Fix 1–2: one stated <b>purpose</b> — the user’s own mood trends, never ads. <b>Opt-in</b>: off until the user turns it on, easy to switch off and delete.', run: function (a) {
        rsFix(a, 2, [0, 1]);
        a.text('em4-rpv', 'v2 draft');
      }, wait: 3200 },
      { line: [17, 18, 19, 20, 22], say: 'Fix 3–4: the model runs <b>on the phone</b>, so raw audio never leaves it. The team sees only <b>counts</b> for groups of ' + RS_MIN_GROUP + '+ — never one person.', run: function (a) {
        rsFix(a, 4, [2, 3]);
        a.set('em4-rfb', RS_FLOW[1]); tone(a, 'em4-rfl', 'green');
      }, wait: 3400 },
      { line: [13, 14, 15], say: 'Fix 5–6: show the guess as a question with how <b>sure</b> it is (' + Math.round(RS_CONF * 100) + '% &lt; ' + Math.round(RS_SURE * 100) +
        '%, so “?”), and let the user <b>correct</b> it. The person’s word wins.', run: function (a) {
        rsFix(a, 6, [4, 5]);
        a.set('em4-rfb', RS_FLOW[1]); tone(a, 'em4-rfl', 'green');
        a.text('em4-rsc', RS_SCR[1]); a.flash('em4-rph', 'pulse');
      }, wait: 3400 },
      { line: 6, say: 'Fix 7, <b>audit</b>: the plan is written, but the bias test across accents and ages has not run yet — so it honestly scores 1.', run: function (a) {
        rsFix(a, 7, [6]);
        a.text('em4-rsc', RS_SCR[1]); a.text('em4-rpv', 'v2');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 24], say: 'v2 scores <b>' + RS_TOT[1] + '/' + RS_MAX + '</b> with no zeros: ready to launch, with the bias test tracked as an open action.', run: function (a) {
        rsFix(a, 7, RS_OPEN);
        a.show('em4-rsk'); rsScore(a, 0);
        a.later(300, function () { rsScore(a, 1); tone(a, 'em4-rsk', 'green'); });
      }, wait: 3400 },
      { line: [22, 23, 24], say: 'Responsible design is a set of choices you can check, not a promise.', run: function (a) {
        a.rm(rsRows, 'glow');
        a.show('em4-rmo');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'emotion-use-cases': {
      facts: [
        ['Call-centre analytics', 'Speech analytics scores calls for signs such as raised voices, long silences and negative words; the useful output is a <b>moment to review</b>, not a verdict'],
        ['Smoothing', 'A moving average or exponential smoothing over a few windows stops one loud moment from triggering an alert'],
        ['Feedback at scale', 'Sentiment or emotion labels per review, counted by topic; low-confidence labels go to a human queue'],
        ['Wellbeing chatbots', 'Can offer support and self-help steps, but are not a replacement for therapy; crisis signs must route to people and helplines']
      ],
      pitfalls: [
        'Using customer-emotion scores to judge agents’ performance or pay — the score reflects the customer’s situation as much as the agent.',
        'Saving an emotion label on a customer’s profile and using it later (for pricing, priority or marketing) without their knowledge.',
        'Letting a wellbeing bot sound like a therapist, or relying on a keyword list alone to catch crisis messages.'
      ],
      uses: [
        'Supervisor “may need help” alerts and post-call coaching in contact centres.',
        'Product and service teams tracking which topics drive negative feedback, week by week.',
        'Self-help and journaling apps that offer supportive replies and signpost to professional help.'
      ],
      interview: [
        { q: 'Why should a frustration score trigger a human, not an automatic action?', a: 'Emotion estimates are noisy and context-dependent. A person can listen, understand the situation and decide; an automatic action on a wrong guess (for example cutting a call or changing an offer) harms the customer.' },
        { q: 'How do you stop one noisy moment from raising an alert?', a: 'Smooth the scores over time — a moving average or exponential smoothing — and alert on the smoothed value, or require several windows in a row above the threshold.' },
        { q: 'What must a wellbeing chatbot do when it sees signs of crisis?', a: 'Stop the normal flow, respond with care, and connect the person to a trained human and to local emergency or helpline numbers. Crisis detection should be tested with clinicians and err on the side of escalating.' }
      ]
    },

    'emotion-ethics': {
      facts: [
        ['EU AI Act, Article 5', 'Prohibits AI that infers emotions of people in the workplace and in education, except for medical or safety reasons (applies since February 2025)'],
        ['Elsewhere in the Act', 'Other emotion recognition systems are treated as high-risk, and people exposed to them must be told'],
        ['Sensitive data', 'Inferred feelings can reveal health or other private traits; privacy laws such as the GDPR apply to the data behind them'],
        ['Manipulation', 'Using a person’s detected emotional state to steer a purchase or decision exploits a moment of weakness']
      ],
      pitfalls: [
        'Treating a legal check as the whole review — something legal can still be unfair or harmful.',
        'Burying consent in terms and conditions; consent should be specific, informed and easy to withdraw.',
        'Assuming “we only store a score, not the video” makes the data harmless — the score is the sensitive part.'
      ],
      uses: [
        'Product review boards that screen emotion features before any build.',
        'Privacy impact assessments that record purpose, data, retention and who can see results.',
        'Transparency notices that tell people when emotion analysis is on and what it does.'
      ],
      interview: [
        { q: 'What does the EU AI Act say about emotion recognition at work?', a: 'It prohibits AI systems that infer the emotions of people in the workplace and in educational institutions, except where the system is for medical or safety reasons. It is general information, and specific cases need legal advice.' },
        { q: 'Why is emotion data considered sensitive?', a: 'It is about a person’s inner state, it can reveal health conditions such as stress or depression, and it can be used to manipulate or discriminate. It deserves minimisation, protection and short retention.' },
        { q: 'Give an example of emotional manipulation by an AI product.', a: 'Showing a “last chance” discount when a shopper seems anxious, or nudging a sad user towards more scrolling. Both use a detected feeling to steer behaviour against the person’s interest.' }
      ]
    },

    'responsible-emotional-ai': {
      facts: [
        ['Purpose limitation', 'Name one purpose and use the data only for it; a new purpose needs new consent'],
        ['On-device processing', 'Running the model on the phone keeps raw audio or video off servers; only results the user chose to keep are saved'],
        ['Aggregate reports', 'Show counts for groups above a minimum size (for example 50+) so no individual can be singled out'],
        ['Audit', 'Test accuracy per group (accent, age, skin tone, language), log model versions, and re-review on a schedule']
      ],
      pitfalls: [
        'Showing a guess as a fact (“You are sad”) instead of a question with its uncertainty.',
        'Calling a design “anonymous” when small groups or rare traits still point to one person.',
        'Scoring the checklist generously; a partly-done item should score 1 and stay on an action list.'
      ],
      uses: [
        'Design reviews and launch gates for features that touch emotion or wellbeing.',
        'Privacy-by-design work: data maps, retention rules and on-device models.',
        'Model cards and transparency notes that state limits and test results per group.'
      ],
      interview: [
        { q: 'Why show confidence and let users override an emotion label?', a: 'Emotion recognition is uncertain and people know their own feelings best. Showing confidence sets expectations, and corrections both respect the user and give useful feedback for improving the model.' },
        { q: 'What is the point of a minimum group size in reports?', a: 'Small groups can identify individuals. A minimum size, such as 50, keeps reports about patterns, not people.' },
        { q: 'How would you audit an emotion model before launch?', a: 'Measure accuracy and calibration per group on representative data, compare error rates, check the most common failures by hand, document limits, and repeat after every model update.' }
      ]
    }
  });
})();
