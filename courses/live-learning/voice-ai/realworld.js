/* Voice AI track — real-world cases (builder B): a call-centre assistant, bilingual meeting notes,
 * measuring a voice product (WER, latency percentiles, release gate).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts.
 * Steps are cumulative and every timed change also runs instantly on fast-forward, so a jump lands on
 * the same picture as playback. Logic never reads display text: rows carry short fixed keys.
 * Fictional companies and people only. CSS: realworld.css (every class and id prefixed vai-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;
  var P = 'vai-b-';
  var N = function (s) { return (Array.isArray(s) ? s : s.split(' ')).map(function (x) { return P + x; }); };
  var B = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var hid = function (s) { return ' id="' + P + s + '"'; };
  var moral = function (id, y, text) { return B(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var p1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var usd = function (v) { return '$' + fmt(v); };

  var S = [];

  /* ======================= 1. Case: a call-centre assistant ======================= */
  var CC_K = ['track', 'address', 'complaint', 'other'];
  var CC_T = { track: 'track parcel', address: 'change address', complaint: 'complaint', other: 'other' };
  var CC_CALLS = { track: 520, address: 180, complaint: 140, other: 160 };
  var CC_SOLVE = { track: 0.85, address: 0.50, complaint: 0, other: 0.25 };
  var CC_TOTAL = sum(CC_K.map(function (k) { return CC_CALLS[k]; }));
  var CC_BOT = sum(CC_K.map(function (k) { return CC_CALLS[k] * CC_SOLVE[k]; }));
  var CC_HUMAN = CC_TOTAL - CC_BOT;
  var CC_C = { bot: 0.15, xfer: 0.09 + 4.50, agent: 5.40 };      /* $ per call: 2.5 bot min; 1.5 bot + 5 agent min; 6 agent min */
  var CC_BEFORE = CC_TOTAL * CC_C.agent, CC_AFTER_BOT = CC_BOT * CC_C.bot, CC_AFTER_X = CC_HUMAN * CC_C.xfer;
  var CC_AFTER = CC_AFTER_BOT + CC_AFTER_X, CC_SAVE = 1 - CC_AFTER / CC_BEFORE;
  var ccValid = function (num) { var d = num.split('').map(Number); return sum(d.slice(0, 5)) % 10 === d[5]; };
  var CC_HEARD = '481997', CC_TRUE = '481597';
  var ccSum = function (num) { return sum(num.split('').slice(0, 5).map(Number)); };
  if (CC_TOTAL !== 1000 || Math.round(CC_BOT) !== 572 || Math.round(CC_HUMAN) !== 428 || fmt(CC_BEFORE) !== '5,400' ||
    CC_AFTER.toFixed(2) !== '2050.32' || p1(CC_SAVE) !== '62.0%' || ccValid(CC_HEARD) || !ccValid(CC_TRUE) ||
    ccSum(CC_HEARD) !== 31 || ccSum(CC_TRUE) !== 27) throw new Error('va-call-centre: data');

  var ccRows = CC_K.map(function (k, i) { return P + 'cc-i' + i; });
  var ccDigits = function (a, num, bad) {
    num.split('').forEach(function (d, j) {
      a.text(P + 'cc-d' + j, d);
      tone(a, P + 'cc-d' + j, bad && j === 3 ? 'red' : bad ? 'gray' : 'green');
    });
  };
  var ccSolve = function (a) {
    CC_K.forEach(function (k, i) {
      a.css(P + 'cc-i' + i + 's', 'width', pct(CC_CALLS[k] * CC_SOLVE[k] / 520));
      a.text(P + 'cc-i' + i + 'v', CC_CALLS[k] + ' · bot ' + Math.round(CC_SOLVE[k] * 100) + '%');
    });
  };
  var CC_MAX = CC_BEFORE;

  S.push({
    level: 'pro', id: 'va-call-centre', title: 'Case: A Call-Centre Assistant', pillar: 'Case study', file: 'parcel_line.py',
    tag: 'ParcelGo puts a voice assistant on its support line. Route by intent, <b>validate what you hear</b>, hand off with a summary, and count <b>containment and cost</b> — plus what callers feel.',
    code: [
      'CALLS = {"track": 520, "address": 180,',
      '         "complaint": 140, "other": 160}',
      'SOLVE = {"track": .85, "address": .50,',
      '         "complaint": 0, "other": .25}',
      '',
      'def valid(num):          # check digit',
      '    d = [int(c) for c in num]',
      '    return sum(d[:5]) % 10 == d[5]',
      '',
      'def handle(call):',
      '    intent = classify(stt(call.audio))',
      '    if intent == "complaint":   # policy',
      '        return to_agent(call, summary(call))',
      '    num = ask("Your tracking number?")',
      '    if not valid(num):',
      '        num = ask("Digit by digit, please")',
      '    return bot_answer(intent, num)',
      '',
      'bot = sum(n * SOLVE[k]',
      '          for k, n in CALLS.items())  # 572',
      'human = 1000 - bot                    # 428',
      'before = 1000 * 5.40     # all to agents',
      '# transfer = 1.5 bot min + 5 agent min',
      'after = bot * 0.15 + human * 4.59'
    ].join('\n'),
    html: svg() +
      B('cc-lb', 30, 6, 'ParcelGo support line · <b>' + fmt(CC_TOTAL) + ' calls a week</b>', { cls: 'label hidden' }) +
      B('cc-int', 30, 28, '<div class="hd">calls by intent</div>' + CC_K.map(function (k, i) {
        return '<div class="vai-b-ir"' + hid('cc-i' + i) + '><span>' + CC_T[k] + '</span><span class="vai-b-dbar"><i style="width:' + pct(CC_CALLS[k] / 520) + '"></i><i' +
          hid('cc-i' + i + 's') + '></i></span><b' + hid('cc-i' + i + 'v') + '>' + CC_CALLS[k] + '</b></div>';
      }).join('') + '<div class="vai-b-tot vai-b-hide"' + hid('cc-bt') + '>bot solves <b>' + fmt(CC_BOT) + '</b> of ' + fmt(CC_TOTAL) + ' = <b>' + p1(CC_BOT / CC_TOTAL) + '</b> contained</div>',
        { w: 360, cls: 'card blue hidden' }) +
      B('cc-flow', 410, 28, '<span class="vai-b-fc">caller</span><i>→</i><span class="vai-b-fc">stt</span><i>→</i><span class="vai-b-fc">intent</span><i>→</i>' +
        '<span class="vai-b-fc green">bot</span><span class="vai-b-or">or</span><span class="vai-b-fc amber">agent</span>', { w: 360, h: 34, cls: 'vai-b-flow hidden' }) +
      B('cc-num', 410, 76, '<div class="hd">capture the tracking number</div><div class="vai-b-digits"><span>heard</span>' +
        range(6).map(function (j) { return '<b class="gray"' + hid('cc-d' + j) + '>' + CC_HEARD.charAt(j) + '</b>'; }).join('') + '</div>' +
        '<div class="vai-b-eq"' + hid('cc-ck') + '>–</div><div class="vai-b-small"' + hid('cc-cs') + '>The last digit is a check digit: sum of the first five, mod 10.</div>',
        { w: 360, cls: 'card purple hidden' }) +
      B('cc-hand', 410, 76, '<div class="hd">complaint → agent, with a summary</div>' +
        '<div class="vai-b-kv"><i>caller</i><span>verified · account 2291</span></div>' +
        '<div class="vai-b-kv"><i>intent</i><span>complaint: parcel arrived damaged</span></div>' +
        '<div class="vai-b-kv"><i>parcel</i><span>481597 · delivered Tue</span></div>' +
        '<div class="vai-b-small">The caller does not repeat the story, so the agent call is shorter.</div>', { w: 360, cls: 'card amber hidden' }) +
      B('cc-guard', 410, 76, '<div class="hd">guardrails beyond cost</div>' +
        '<div class="vai-b-li">Say it is an <b>automated assistant</b> at the start</div>' +
        '<div class="vai-b-li">“<b>Agent</b>” or 0 reaches a person at any time</div>' +
        '<div class="vai-b-li">Watch <b>repeat calls</b> within 7 days, not only containment</div>' +
        '<div class="vai-b-li">Sample transcripts weekly; track satisfaction per intent</div>', { w: 360, cls: 'card green hidden' }) +
      B('cc-cost', 30, 236, '<div class="hd">weekly cost</div>' +
        '<div class="vai-b-cr"><span>before · all agents</span><span class="vai-b-sbar"><i class="red"' + hid('cc-b0') + '></i></span><b' + hid('cc-v0') + '>–</b></div>' +
        '<div class="vai-b-cr"><span>after · bot + transfers</span><span class="vai-b-sbar"><i class="green"' + hid('cc-b1') + '></i><i class="amber"' + hid('cc-b2') + '></i></span><b' + hid('cc-v1') + '>–</b></div>' +
        '<div class="vai-b-small">' + fmt(CC_BOT) + ' bot calls × $' + CC_C.bot.toFixed(2) + ' = ' + usd(CC_AFTER_BOT) + ' · ' + fmt(CC_HUMAN) + ' transfers × $' + CC_C.xfer.toFixed(2) +
        ' = ' + usd(CC_AFTER_X) + ' · saving <b class="vai-b-hl"' + hid('cc-sv') + '>–</b></div>', { w: 740, cls: 'card gray hidden' }) +
      moral('cc-moral', 398, 'Automate the easy calls well, and make the hard ones easier for people'),
    steps: [
      { line: [0, 1], say: 'ParcelGo gets <b>' + fmt(CC_TOTAL) + ' calls a week</b>. Half are “where is my parcel?”.', run: function (a) {
        a.show(N('cc-lb cc-int'));
      }, wait: 2600 },
      { line: [9, 10], say: 'Each call goes speech-to-text → intent → either the <b>bot</b> or an <b>agent</b>.', run: function (a) {
        a.show(N('cc-flow'));
      }, wait: 2600 },
      { line: [5, 6, 7, 13, 14], say: 'The caller reads a tracking number. Speech-to-text hears <b>' + CC_HEARD + '</b>. Check: ' + CC_HEARD.slice(0, 5).split('').join('+') + ' = ' + ccSum(CC_HEARD) +
        ' → ' + (ccSum(CC_HEARD) % 10) + ', not ' + CC_HEARD.charAt(5) + '. <b>Invalid</b>.', run: function (a) {
        a.show(N('cc-num'));
        ccDigits(a, CC_HEARD, true);
        a.set(P + 'cc-ck', CC_HEARD.slice(0, 5).split('').join('+') + ' = ' + ccSum(CC_HEARD) + ' → ' + (ccSum(CC_HEARD) % 10) + ' ≠ ' + CC_HEARD.charAt(5) + ' <b class="vai-b-no">✗ ask again</b>');
      }, wait: 3200 },
      { line: [14, 15], say: 'Ask again, digit by digit, and read it back. “Five” had been heard as “nine”. Now ' + ccSum(CC_TRUE) + ' → ' + (ccSum(CC_TRUE) % 10) + ': <b>valid</b>.', run: function (a) {
        a.later(300, function () {
          ccDigits(a, CC_TRUE, false);
          a.set(P + 'cc-ck', CC_TRUE.slice(0, 5).split('').join('+') + ' = ' + ccSum(CC_TRUE) + ' → ' + (ccSum(CC_TRUE) % 10) + ' = ' + CC_TRUE.charAt(5) + ' <b class="vai-b-yes">✓ “4-8-1-5-9-7?”</b>');
        });
      }, wait: 3000 },
      { line: [11, 12], say: 'Complaints always go to a person — a <b>policy</b> choice. The agent gets a <b>summary</b>, so the caller does not repeat everything.', run: function (a) {
        a.hide(N('cc-num')); a.show(N('cc-hand'));
      }, wait: 3200 },
      { line: [2, 3, 18, 19, 20], say: 'Per intent, the bot fully solves 85%, 50%, 0% and 25% of calls: <b>' + fmt(CC_BOT) + '</b> of ' + fmt(CC_TOTAL) + ' calls are <b>contained</b> (' + p1(CC_BOT / CC_TOTAL) + ').', run: function (a) {
        a.later(200, function () { ccSolve(a); });
        a.rm(P + 'cc-bt', 'vai-b-hide');
      }, wait: 3200 },
      { line: [21, 22, 23], say: 'Weekly cost: ' + usd(CC_BEFORE) + ' with agents only, <b>' + usd(CC_AFTER) + '</b> with the assistant — <b>' + p1(CC_SAVE) + '</b> less. Transfers still cost the most.', run: function (a) {
        a.show(N('cc-cost'));
        a.later(200, function () {
          a.css(P + 'cc-b0', 'width', pct(CC_BEFORE / CC_MAX)); a.set(P + 'cc-v0', usd(CC_BEFORE));
          a.css(P + 'cc-b1', 'width', pct(CC_AFTER_BOT / CC_MAX)); a.css(P + 'cc-b2', 'width', pct(CC_AFTER_X / CC_MAX)); a.set(P + 'cc-v1', usd(CC_AFTER));
          a.set(P + 'cc-sv', p1(CC_SAVE));
        });
      }, wait: 3400 },
      { line: [9], say: 'A cheap bot that traps people is not a success. Disclose it, keep a way out, and watch <b>repeat calls</b>.', run: function (a) {
        a.hide(N('cc-hand')); a.show(N('cc-guard'));
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'Contain the simple calls, check what you hear, and hand over well.', run: function (a) {
        a.show(N('cc-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: bilingual meeting notes ======================= */
  var BN_LID = 0.80;
  /* who, language, language-ID confidence, text, reading (ja), translation, reading of translation (ja) */
  var BN = [
    { who: 'Aoi', l: 'ja', p: 0.97, o: 'では、始めましょう', r: 'dewa, hajimemashō', t: 'Let’s get started.' },
    { who: 'Sam', l: 'en', p: 0.99, o: 'The client wants the logo in blue.', t: 'クライアントはロゴを青にしたいそうです', tr: 'kuraianto wa rogo o ao ni shitai sō desu' },
    { who: 'Riku', l: 'ja', p: 0.95, o: 'デザイン案は火曜に送ります', r: 'dezain-an wa kayō ni okurimasu', t: 'I’ll send the design drafts on Tuesday.',
      fix: { o: 'デザイン案は金曜に送ります', r: 'dezain-an wa kin’yō ni okurimasu', t: 'I’ll send the design drafts on Friday.' } },
    { who: 'Sam', l: 'en', p: 0.62, o: 'OK, ロゴ is fine, but check the font.', t: 'OK、ロゴはいいけど、フォントを確認して', tr: 'ōkē, rogo wa ii kedo, fonto o kakunin shite' },
    { who: 'Aoi', l: 'ja', p: 0.93, o: '予算は50万円です', r: 'yosan wa gojūman-en desu', t: 'The budget is 500,000 yen.', note: '50万 = 50 × 10,000' },
    { who: 'Sam', l: 'en', p: 0.98, o: 'I’ll update the deck by Monday.', t: '月曜までに資料を更新します', tr: 'getsuyō made ni shiryō o kōshin shimasu' }
  ];
  var BN_WHO = { Aoi: 'blue', Riku: 'purple', Sam: 'green' };
  var BN_FLAG = range(BN.length).filter(function (i) { return BN[i].p < BN_LID; });
  /* actions extracted from the notes: [segment, task, due before / after review] */
  var BN_ACT = [{ seg: 2, task: 'send the design drafts', due: 'Tue', fix: 'Fri' }, { seg: 5, task: 'update the deck', due: 'Mon', fix: 'Mon' }];
  var BN_REVIEW = BN_FLAG.length + BN_ACT.filter(function (x) { return x.due; }).length;
  /* character edit distance (no spaces in Japanese, so CER instead of WER) */
  var edit = function (a, b) {
    var d = range(b.length + 1);
    for (var i = 1; i <= a.length; i++) {
      var prev = d[0]; d[0] = i;
      for (var j = 1; j <= b.length; j++) {
        var tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        prev = tmp;
      }
    }
    return d[b.length];
  };
  var BN_REF = BN[2].fix.o, BN_HYP = BN[2].o, BN_ED = edit(BN_REF, BN_HYP), BN_CER = BN_ED / BN_REF.length;
  var BN_YEN = 50 * 10000;
  if (BN_FLAG.join() !== '3' || BN_REVIEW !== 3 || BN_ED !== 1 || BN_REF.length !== 13 || p1(BN_CER) !== '7.7%' || BN_YEN !== 500000 ||
    BN.length !== 6) throw new Error('va-bilingual-notes: data');

  var bnRows = range(BN.length).map(function (i) { return P + 'bn-r' + i; });
  var bnSet = function (a, i, which, fixed) {
    var s = fixed && BN[i].fix ? BN[i].fix : BN[i];
    if (which === 'o') a.text(P + 'bn-r' + i + 'o', '<span lang="' + BN[i].l + '">' + s.o + '</span>' + (BN[i].l === 'ja' ? '<small>' + s.r + '</small>' : ''));
    if (which === 't') a.text(P + 'bn-r' + i + 't', BN[i].l === 'en' ? '<span lang="ja">' + BN[i].t + '</span><small>' + BN[i].tr + '</small>'
      : s.t + (BN[i].note ? '<small>' + BN[i].note + '</small>' : ''));
  };
  var bnLang = function (a, i) {
    a.text(P + 'bn-r' + i + 'l', BN[i].l + ' ' + BN[i].p.toFixed(2));
    tone(a, P + 'bn-r' + i + 'l', BN[i].p < BN_LID ? 'amber' : 'gray');
  };
  var bnAct = function (a, fixed) {
    BN_ACT.forEach(function (x, k) {
      a.text(P + 'bn-a' + k + 'd', fixed ? x.fix : x.due);
      tone(a, P + 'bn-a' + k, fixed ? 'green' : x.due !== x.fix ? 'amber' : 'gray');
    });
  };

  S.push({
    level: 'pro', id: 'va-bilingual-notes', title: 'Case: Bilingual Meeting Notes', pillar: 'Case study', file: 'meeting_notes.py',
    tag: 'Kumo Design’s Tokyo–London meetings mix Japanese and English. Diarize, detect the language, transcribe, translate with a <b>glossary</b>, and send <b>dates and numbers</b> to a human check.',
    code: [
      'GLOSSARY = {"デザイン案": "design draft"}',
      'LID_MIN = 0.80    # language-ID confidence',
      '',
      'def cer(ref, hyp):      # Japanese: chars',
      '    return edit_dist(ref, hyp) / len(ref)',
      '',
      'notes, review = [], []',
      'for seg in diarize(audio):        # who',
      '    lang, p = lang_id(seg.audio)  # ja/en',
      '    if p < LID_MIN:',
      '        review.append(seg)  # mixed speech?',
      '    text = stt(seg.audio, lang=lang)',
      '    to = "en" if lang == "ja" else "ja"',
      '    tr = translate(text, to, GLOSSARY)',
      '    notes.append((seg.who, lang, text, tr))',
      '',
      'actions = extract_actions(notes)',
      'for act in actions:     # owner, task, due',
      '    if act.due:',
      '        review.append(act)  # check dates',
      '',
      'send(notes, actions, review)  # after OK'
    ].join('\n'),
    html: svg() +
      B('bn-lb', 30, 4, 'Kumo Design · weekly review · Tokyo + London · <b>' + BN.length + ' segments</b>', { cls: 'label hidden' }) +
      B('bn-gl', 400, 4, 'glossary: <b>デザイン案</b> (dezain-an) → <b>design draft</b>', { w: 370, cls: 'label vai-b-right hidden' }) +
      B('bn-hd', 30, 24, '<span>who</span><span>lang · p</span><span>original (speech-to-text)</span><span>translation</span>', { w: 740, h: 16, cls: 'vai-b-bnh hidden' }) +
      BN.map(function (s, i) {
        return B('bn-r' + i, 30, 44 + i * 40, '<b class="vai-b-who ' + BN_WHO[s.who] + '">' + s.who + '</b><em class="vai-b-lang gray"' + hid('bn-r' + i + 'l') + '>?</em>' +
          '<span class="vai-b-o"' + hid('bn-r' + i + 'o') + '></span><span class="vai-b-t"' + hid('bn-r' + i + 't') + '></span>', { w: 740, h: 36, cls: 'vai-b-bnr gray hidden' });
      }).join('') +
      B('bn-act', 30, 292, '<div class="hd">action items</div>' + BN_ACT.map(function (x, k) {
        return '<div class="vai-b-act gray"' + hid('bn-a' + k) + '><b>' + BN[x.seg].who + '</b><span>' + x.task + '</span><em' + hid('bn-a' + k + 'd') + '>' + x.due + '</em></div>';
      }).join(''), { w: 360, cls: 'card blue hidden' }) +
      B('bn-rev', 410, 292, '<div class="hd">human review · ' + BN_REVIEW + ' items</div>' +
        '<div class="vai-b-li">s3: language unclear (p ' + BN[3].p.toFixed(2) + ') — mixed English and Japanese</div>' +
        '<div class="vai-b-li">Riku’s date: audio at 0:41 says <b>金曜</b> (kin’yō, Friday)</div>' +
        '<div class="vai-b-li">Sam’s date: Monday ✓</div>', { w: 360, cls: 'card amber hidden' }) +
      B('bn-cer', 410, 292, '<div class="hd">how big was that error?</div>' +
        '<div class="vai-b-eq">CER = ' + BN_ED + ' / ' + BN_REF.length + ' characters = <b>' + p1(BN_CER) + '</b></div>' +
        '<div class="vai-b-small">Japanese has no spaces between words, so score characters (CER), not words. A small CER still moved the deadline: check dates and numbers on their own.</div>',
        { w: 360, cls: 'card purple hidden' }) +
      B('bn-priv', 410, 292, '<div class="hd">before the first recording</div>' +
        '<div class="vai-b-li">Tell everyone it is recorded and transcribed; let them opt out</div>' +
        '<div class="vai-b-li">Keep audio only until the notes are approved</div>' +
        '<div class="vai-b-li">Notes go to attendees only; client data stays in-region</div>', { w: 360, cls: 'card green hidden' }) +
      moral('bn-moral', 398, 'Machines draft the notes; people check the facts that matter'),
    steps: [
      { line: 7, say: 'A weekly design review: Aoi and Riku in Tokyo, Sam in London. Everyone wants the notes in <b>their</b> language.', run: function (a) {
        a.show(N('bn-lb bn-hd'));
      }, wait: 2600 },
      { line: 7, say: '<b>Diarize</b> first: ' + BN.length + ' segments, each with a speaker. (Names come from a one-time enrolment that each person agreed to.)', run: function (a) {
        bnRows.forEach(function (id, i) { a.later(i * 110, function () { a.show(id); }); });
      }, wait: 2800 },
      { line: [8, 9, 10], say: '<b>Language ID</b> per segment. s3 mixes both languages, so confidence is only <b>' + BN[3].p.toFixed(2) + '</b> &lt; ' + BN_LID.toFixed(2) + ': it goes to review.', run: function (a) {
        range(BN.length).forEach(function (i) { bnLang(a, i); });
        a.add(P + 'bn-r3', 'glow'); tone(a, P + 'bn-r3', 'amber');
      }, wait: 3000 },
      { line: 11, say: 'Transcribe each segment with the model for its language. Japanese lines are shown here with a romaji reading.', run: function (a) {
        a.rm(P + 'bn-r3', 'glow');
        range(BN.length).forEach(function (i) { a.later(i * 120, function () { bnSet(a, i, 'o', false); }); });
      }, wait: 3000 },
      { line: [0, 12, 13], say: 'Translate into the other language. The <b>glossary</b> keeps the team’s term: デザイン案 → “design draft”. And 50万円 is <b>' + fmt(BN_YEN) + '</b> yen (万 = 10,000).', run: function (a) {
        a.show(N('bn-gl'));
        range(BN.length).forEach(function (i) { a.later(i * 120, function () { bnSet(a, i, 't', false); }); });
        tone(a, P + 'bn-r2', 'blue');
      }, wait: 3400 },
      { line: [16, 17], say: 'Extract <b>action items</b> with owners from the speaker labels. Riku’s says <b>Tuesday</b>…', run: function (a) {
        a.show(N('bn-act'));
        bnAct(a, false);
      }, wait: 2800 },
      { line: [17, 18, 19], say: 'Every date goes to a quick <b>human check</b> with a link to the audio. Riku actually said <b>金曜</b> (kin’yō, Friday): speech-to-text misheard it.', run: function (a) {
        a.show(N('bn-rev'));
        a.later(500, function () { bnSet(a, 2, 'o', true); bnSet(a, 2, 't', true); bnAct(a, true); tone(a, P + 'bn-r2', 'green'); });
      }, wait: 3600 },
      { line: [3, 4], say: 'Score Japanese by <b>characters</b>: 1 wrong of ' + BN_REF.length + ' = <b>' + p1(BN_CER) + '</b> CER. A tiny error rate — and a wrong deadline.', run: function (a) {
        a.hide(N('bn-rev')); a.show(N('bn-cer'));
      }, wait: 3200 },
      { line: 21, say: 'Recording people needs their agreement: say so up front, keep audio briefly, and share notes only with attendees.', run: function (a) {
        a.hide(N('bn-cer')); a.show(N('bn-priv'));
      }, wait: 3200 },
      { line: [17, 18, 19], say: 'Let machines draft the notes; let people check the dates and numbers.', run: function (a) {
        a.show(N('bn-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: measuring a voice product ======================= */
  var MS_REF = ['book', 'a', 'table', 'for', 'two', 'at', 'seven', 'tonight', ''];
  var MS_HYP = ['book', '', 'table', 'for', 'to', 'at', '7', 'tonight', 'please'];
  var MS_NUM = { '7': 'seven' };
  var msNorm = function (w) { return MS_NUM[w] || w; };
  var msOp = function (r, h) { return !r ? 'I' : !h ? 'D' : r === h ? '=' : 'S'; };
  var MS_OPS = MS_REF.map(function (r, i) { return msOp(r, MS_HYP[i]); });
  var MS_OPSN = MS_REF.map(function (r, i) { return msOp(r, msNorm(MS_HYP[i])); });
  var msCount = function (ops, o) { return ops.filter(function (x) { return x === o; }).length; };
  var msErr = function (ops) { return ops.filter(function (x) { return x !== '='; }).length; };
  /* word-level edit distance, as in the code panel, to prove the alignment is optimal */
  var wdist = function (r, h) {
    var d = range(h.length + 1);
    for (var i = 1; i <= r.length; i++) {
      var prev = d[0]; d[0] = i;
      for (var j = 1; j <= h.length; j++) { var tmp = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] === h[j - 1] ? 0 : 1)); prev = tmp; }
    }
    return d[h.length];
  };
  var nz = function (xs) { return xs.filter(function (w) { return w; }); };
  var MS_R = nz(MS_REF), MS_H = nz(MS_HYP), MS_HN = MS_H.map(msNorm);
  var MS_W0 = msErr(MS_OPS) / MS_R.length, MS_W1 = msErr(MS_OPSN) / MS_R.length;
  /* three test utterances: words, errors */
  var MS_U = [{ w: 8, e: 3 }, { w: 2, e: 1 }, { w: 30, e: 3 }];
  var MS_MEAN = sum(MS_U.map(function (u) { return u.e / u.w; })) / MS_U.length;
  var MS_POOL = sum(MS_U.map(function (u) { return u.e; })) / sum(MS_U.map(function (u) { return u.w; }));
  /* end of speech → first audio, ms, 20 test turns per version */
  var MS_LAT = [
    [700, 1450, 620, 860, 520, 740, 690, 1100, 600, 790, 720, 980, 560, 900, 650, 1300, 710, 760, 670, 820],
    [760, 2300, 640, 1000, 540, 780, 710, 1400, 610, 830, 750, 1150, 580, 920, 660, 1900, 730, 800, 690, 870]
  ];
  var pctl = function (xs, p) { var s = xs.slice().sort(function (x, y) { return x - y; }); return s[Math.ceil(p / 100 * s.length) - 1]; };
  var MS_WER = [{ e: 448, w: 4000 }, { e: 392, w: 4000 }];
  var MS_TGT = { wer: 0.12, p50: 800, p95: 1500 };
  var MS_SC = [0, 1].map(function (v) {
    var r = { wer: MS_WER[v].e / MS_WER[v].w, p50: pctl(MS_LAT[v], 50), p95: pctl(MS_LAT[v], 95) };
    r.ok = { wer: r.wer <= MS_TGT.wer, p50: r.p50 <= MS_TGT.p50, p95: r.p95 <= MS_TGT.p95 };
    r.ship = r.ok.wer && r.ok.p50 && r.ok.p95;
    return r;
  });
  if (MS_OPS.join('') !== '=D==S=S=I' || wdist(MS_R, MS_H) !== msErr(MS_OPS) || wdist(MS_R, MS_HN) !== msErr(MS_OPSN) || MS_R.length !== 8 ||
    p1(MS_W0) !== '50.0%' || p1(MS_W1) !== '37.5%' || p1(MS_MEAN) !== '32.5%' || p1(MS_POOL) !== '17.5%' ||
    MS_LAT[0].length !== 20 || MS_LAT[1].length !== 20 || MS_SC[0].p50 !== 720 || MS_SC[0].p95 !== 1300 || MS_SC[1].p50 !== 760 || MS_SC[1].p95 !== 1900 ||
    p1(MS_SC[0].wer) !== '11.2%' || p1(MS_SC[1].wer) !== '9.8%' || !MS_SC[0].ship || MS_SC[1].ship || !MS_SC[1].ok.wer) throw new Error('va-measure: data');

  var MS_OPT = { '=': 'gray', S: 'red', D: 'amber', I: 'purple' };
  var MS_OPL = { '=': '', S: 'S', D: 'D', I: 'I' };
  var msX = function (i) { return 30 + i * 82; };
  var msOps = function (a, ops) {
    ops.forEach(function (o, i) {
      a.text(P + 'ms-o' + i, MS_OPL[o]);
      tone(a, [P + 'ms-o' + i, P + 'ms-r' + i, P + 'ms-h' + i], MS_OPT[o]);
    });
    a.set(P + 'ms-s', String(msCount(ops, 'S'))); a.set(P + 'ms-d', String(msCount(ops, 'D'))); a.set(P + 'ms-i', String(msCount(ops, 'I')));
    a.set(P + 'ms-w', msErr(ops) + ' / ' + MS_R.length + ' = ' + p1(msErr(ops) / MS_R.length));
  };
  var LX = function (ms) { return Math.round(110 + ms * 0.275); };
  var msWord = function (w) { return w || '·'; };
  var msPhase1 = N('ms-lb').concat(range(9).map(function (i) { return P + 'ms-r' + i; }), range(9).map(function (i) { return P + 'ms-h' + i; }),
    range(9).map(function (i) { return P + 'ms-o' + i; }), N('ms-wc ms-cc'));
  var msStrip = function (v) {
    return MS_LAT[v].map(function (ms, k) { return B('ms-l' + v + '-' + k, LX(ms) - 5, 60 + v * 76 - 5, '', { w: 10, h: 10, cls: 'vai-b-dot ' + (v ? 'purple' : 'blue') + ' hidden' }); }).join('') +
      B('ms-p' + v + 'a', LX(MS_SC[v].p50) - 40, 74 + v * 76, '▲ p50 ' + MS_SC[v].p50, { w: 80, cls: 'vai-b-pm hidden' }) +
      B('ms-p' + v + 'b', LX(MS_SC[v].p95) - 40, 74 + v * 76, '▲ p95 ' + MS_SC[v].p95, { w: 80, cls: 'vai-b-pm ' + (MS_SC[v].ok.p95 ? '' : 'red') + ' hidden' }) +
      B('ms-n' + v, 30, 51 + v * 76, v ? 'v2' : 'v1', { w: 60, cls: 'vai-b-vn ' + (v ? 'purple' : 'blue') + ' hidden' });
  };
  var msDots = function (v) { return MS_LAT[v].map(function (_, k) { return P + 'ms-l' + v + '-' + k; }); };
  var MS_ROWS = [['wer', 'WER (pooled)', '≤ ' + Math.round(MS_TGT.wer * 100) + '%'], ['p50', 'latency p50', '≤ ' + MS_TGT.p50 + ' ms'], ['p95', 'latency p95', '≤ ' + MS_TGT.p95 + ' ms']];
  var msVal = function (v, k) { return k === 'wer' ? p1(MS_SC[v].wer) : MS_SC[v][k] + ' ms'; };

  S.push({
    level: 'pro', id: 'va-measure', title: 'Case: Measuring a Voice Product (WER, latency)', pillar: 'Case study', file: 'scorecard.py',
    tag: 'TableTalk’s booking assistant gets a release scorecard: <b>WER</b> from an alignment (substitutions, deletions, insertions), pooled over words, and <b>latency percentiles</b> — checked against targets before shipping.',
    code: [
      'import math',
      'def wer(ref, hyp):',
      '    r, h = ref.split(), hyp.split()',
      '    d = [[i + j if i * j == 0 else 0',
      '          for j in range(len(h) + 1)]',
      '         for i in range(len(r) + 1)]',
      '    for i in range(1, len(r) + 1):',
      '        for j in range(1, len(h) + 1):',
      '            sub = r[i-1] != h[j-1]',
      '            d[i][j] = min(d[i-1][j] + 1,',
      '                          d[i][j-1] + 1,',
      '                          d[i-1][j-1] + sub)',
      '    return d[-1][-1], len(r)  # errs, words',
      '',
      'def norm(t):      # same rules, both sides',
      '    return spell_numbers(t.lower())',
      'def pct(xs, p):   # nearest-rank percentile',
      '    s = sorted(xs)',
      '    k = math.ceil(p / 100 * len(s))',
      '    return s[k - 1]',
      '',
      'corpus = sum(errs) / sum(words)  # pooled',
      'ok = [corpus <= .12, pct(lat, 50) <= 800,',
      '      pct(lat, 95) <= 1500]',
      'ship = all(ok)'
    ].join('\n'),
    html: svg(
      [800, 1500].map(function (ms, k) {
        return LL.wire(P + 'ms-t' + k, 'M' + LX(ms) + ',30 L' + LX(ms) + ',178', { cls: 'dashed vai-b-tgt', marker: 'none' });
      }).join('')
    ) +
      B('ms-lb', 30, 4, 'ref = what was said (top) · hyp = what the model wrote (bottom)', { cls: 'label hidden' }) +
      range(9).map(function (i) {
        return B('ms-r' + i, msX(i), 26, msWord(MS_REF[i]), { w: 76, h: 30, cls: 'vai-b-w gray hidden' }) +
          B('ms-h' + i, msX(i), 62, msWord(MS_HYP[i]), { w: 76, h: 30, cls: 'vai-b-w gray hidden' }) +
          B('ms-o' + i, msX(i), 98, '', { w: 76, h: 22, cls: 'vai-b-op gray hidden' });
      }).join('') +
      B('ms-wc', 30, 136, '<div class="hd">one utterance</div>' +
        '<div class="field"><i>S · substituted</i><b' + hid('ms-s') + '>–</b></div>' +
        '<div class="field"><i>D · deleted</i><b' + hid('ms-d') + '>–</b></div>' +
        '<div class="field"><i>I · inserted</i><b' + hid('ms-i') + '>–</b></div>' +
        '<div class="field"><i>WER = (S + D + I) / ref words</i><b' + hid('ms-w') + '>–</b></div>', { w: 360, cls: 'card blue hidden' }) +
      B('ms-cc', 410, 136, '<div class="hd">three utterances</div>' +
        MS_U.map(function (u, k) { return '<div class="field"><i>u' + k + ': ' + u.e + ' errors / ' + u.w + ' words</i><b>' + p1(u.e / u.w) + '</b></div>'; }).join('') +
        '<div class="field"><i>mean of rates ✗</i><b>' + p1(MS_MEAN) + '</b></div>' +
        '<div class="field"><i>pooled: ' + sum(MS_U.map(function (u) { return u.e; })) + ' / ' + sum(MS_U.map(function (u) { return u.w; })) + ' ✓</i><b>' + p1(MS_POOL) + '</b></div>',
        { w: 360, cls: 'card purple hidden' }) +
      B('ms-ax', 110, 8, '<span>0</span><span>end of speech → first audio (ms)</span><span>2,400</span>', { w: 660, cls: 'vai-b-axl hidden' }) +
      B('ms-tl', LX(800) - 50, 182, 'p50 target', { w: 100, cls: 'vai-b-tl2 hidden' }) +
      B('ms-tl2', LX(1500) - 50, 182, 'p95 target', { w: 100, cls: 'vai-b-tl2 hidden' }) +
      msStrip(0) + msStrip(1) +
      B('ms-sc', 30, 204, '<div class="vai-b-sct"><em>metric</em><em>target</em><em>v1 (live)</em><em>v2 (new)</em>' +
        MS_ROWS.map(function (r) {
          return '<i>' + r[1] + '</i><i>' + r[2] + '</i>' + [0, 1].map(function (v) {
            return '<b class="' + (MS_SC[v].ok[r[0]] ? 'vai-b-yes' : 'vai-b-no') + '">' + msVal(v, r[0]) + (MS_SC[v].ok[r[0]] ? ' ✓' : ' ✗') + '</b>';
          }).join('');
        }).join('') +
        '<i>decision</i><i></i><b class="vai-b-yes">stays live</b><b class="vai-b-no"' + hid('ms-dec') + '>–</b></div>', { w: 740, cls: 'card gray hidden' }) +
      B('ms-why', 30, 340, 'v2 is more accurate but its slowest turns wait for a bigger model. Fix the tail (stream the first words, warm instances), then re-test.',
        { w: 740, cls: 'vai-b-note amber hidden' }) +
      moral('ms-moral', 398, 'Measure the same way every time — and look at the slowest turns'),
    steps: [
      { line: [1, 2], say: 'The user said “book a table for two at seven tonight”. The model wrote something close. How wrong is it?', run: function (a) {
        a.show(N('ms-lb'));
        a.show(range(9).filter(function (i) { return MS_REF[i]; }).map(function (i) { return P + 'ms-r' + i; }));
        a.show(range(9).filter(function (i) { return MS_HYP[i]; }).map(function (i) { return P + 'ms-h' + i; }));
      }, wait: 2800 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], say: 'Align the words with the fewest edits: <b>' + msCount(MS_OPS, 'S') + ' substitutions, ' + msCount(MS_OPS, 'D') + ' deletion, ' +
        msCount(MS_OPS, 'I') + ' insertion</b>. WER = ' + msErr(MS_OPS) + ' / ' + MS_R.length + ' = <b>' + p1(MS_W0) + '</b>.', run: function (a) {
        a.show(range(9).map(function (i) { return P + 'ms-r' + i; }).concat(range(9).map(function (i) { return P + 'ms-h' + i; })));
        a.show(range(9).map(function (i) { return P + 'ms-o' + i; }));
        a.show(N('ms-wc'));
        a.later(300, function () { msOps(a, MS_OPS); });
      }, wait: 3400 },
      { line: [14, 15], say: '“7” and “seven” mean the same. <b>Normalise</b> both sides with the same rules: WER drops to <b>' + p1(MS_W1) + '</b>. “two” → “to” stays: it changes the booking.', run: function (a) {
        a.text(P + 'ms-h6', msNorm(MS_HYP[6]));
        msOps(a, MS_OPSN);
      }, wait: 3400 },
      { line: 21, say: 'For a test set, <b>pool</b> the errors over all words: ' + p1(MS_POOL) + '. The mean of per-utterance rates (' + p1(MS_MEAN) + ') lets a 2-word clip count as much as a 30-word one.', run: function (a) {
        a.show(N('ms-cc'));
      }, wait: 3600 },
      { line: [16, 17, 18, 19], say: 'Now speed: time from the end of speech to the first audio, for 20 turns of v1. <b>p50 = ' + MS_SC[0].p50 + ' ms</b>, <b>p95 = ' + MS_SC[0].p95 + ' ms</b>.', run: function (a) {
        a.hide(msPhase1);
        a.show(N('ms-ax ms-n0 ms-tl ms-tl2')); a.draw(N('ms-t0 ms-t1'));
        a.show(msDots(0));
        a.later(400, function () { a.show(N('ms-p0a ms-p0b')); });
      }, wait: 3400 },
      { line: [16, 17, 18, 19], say: 'v2 uses a bigger model. Its middle is similar (p50 ' + MS_SC[1].p50 + ' ms), but its slowest turns are far slower: <b>p95 = ' + MS_SC[1].p95 + ' ms</b>.', run: function (a) {
        a.show(N('ms-n1')); a.show(msDots(1));
        a.later(400, function () { a.show(N('ms-p1a ms-p1b')); });
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'The scorecard: v2 wins on WER (' + p1(MS_SC[1].wer) + ' vs ' + p1(MS_SC[0].wer) + ') and fails the p95 target.', run: function (a) {
        a.show(N('ms-sc'));
      }, wait: 3400 },
      { line: 24, say: '<b>Do not ship v2 yet.</b> One user in twenty would wait almost 2 seconds — long enough to start talking again.', run: function (a) {
        a.set(P + 'ms-dec', 'not yet');
        a.show(N('ms-why'));
      }, wait: 3400 },
      { line: [14, 16, 21], say: 'Same normalisation, pooled WER and tail latency, every release.', run: function (a) {
        a.show(N('ms-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'va-call-centre': {
      facts: [
        ['Containment', 'Share of calls fully solved by the assistant without a person. Pair it with repeat-call rate and satisfaction'],
        ['Check digits', 'Numbers with a built-in checksum let you catch a misheard digit before you look anything up'],
        ['Warm handoff', 'Pass intent, verified identity and what was tried to the agent, so the caller never repeats it'],
        ['Cost per call', 'Bot minutes × bot price + agent minutes × agent price; transfers pay for both']
      ],
      pitfalls: [
        'Optimising containment alone: a bot that refuses to transfer looks “contained” while callers give up or call back.',
        'Long menus read aloud: callers forget the options; ask an open question and confirm instead.',
        'Not disclosing the automation, or hiding the way to reach a person.',
        'Reading account details back in full on a call that might be overheard; read only what is needed.'
      ],
      uses: [
        'Parcel tracking, appointment booking and opening hours — short, repetitive and easy to verify.',
        'After-hours triage that books a call-back with a summary.',
        'Agent assist: live transcript and suggested answers while a person handles the call.'
      ],
      interview: [
        { q: 'How would you measure whether a voice assistant is helping customers?', a: 'Containment per intent, repeat calls within a few days, transfer rate and reasons, average handle time for transferred calls, satisfaction surveys, and a weekly sample of reviewed transcripts.' },
        { q: 'The assistant mishears long numbers. What do you do?', a: 'Use a constrained digit grammar, validate with a check digit or a database lookup, ask digit by digit when invalid, read back for confirmation, and offer the keypad.' },
        { q: 'Why might a high containment rate be bad news?', a: 'It may mean people cannot reach a human and hang up. Check repeat calls and complaints: true containment is solved, not just ended.' }
      ]
    },

    'va-bilingual-notes': {
      facts: [
        ['Language ID', 'A per-segment guess of the spoken language with a confidence; code-switching lowers it'],
        ['CER', 'Character error rate: edit distance over characters ÷ reference length — used for Japanese and Chinese'],
        ['Glossary', 'A term base that forces the team’s own translations of product names and jargon'],
        ['万 (man)', '10,000 — so 50万円 is 500,000 yen; number units are a classic translation trap']
      ],
      pitfalls: [
        'Running one language model on a mixed meeting: the other language comes out as nonsense.',
        'Trusting dates, amounts and names in machine notes without a check against the audio.',
        'Recording without telling people, or keeping audio and transcripts longer than needed.',
        'Translating politeness literally: tone and indirect refusals need a human reader for important messages.'
      ],
      uses: [
        'Minutes for international project meetings, with action items in each reader’s language.',
        'Customer interviews transcribed and translated for a product team.',
        'Searchable archives of meetings, with speaker labels and links back to the audio.'
      ],
      interview: [
        { q: 'Why use CER instead of WER for Japanese?', a: 'Japanese is written without spaces, so “words” depend on a segmenter and WER would change with it. Characters are well defined, so CER is stable and comparable.' },
        { q: 'How do you keep product terms consistent in translation?', a: 'Use a glossary or term base that the translation step must follow, test it with examples, and let reviewers add terms when they correct notes.' },
        { q: 'What should a human review, and why not everything?', a: 'Review low-confidence segments and anything that drives action — dates, amounts, names, decisions. Reviewing everything costs too much; reviewing nothing lets small errors become wrong deadlines.' }
      ]
    },

    'va-measure': {
      facts: [
        ['WER', '<code>(S + D + I) / N</code> from the minimum-edit alignment; can exceed 100% with many insertions'],
        ['Normalisation', 'Lower-case, strip punctuation, spell numbers the same way on both sides before scoring'],
        ['Pooled WER', 'Total errors ÷ total reference words over the test set, so long utterances weigh more'],
        ['Percentiles', 'p50 is the typical turn; p95 is the slowest 1 in 20 — what users remember']
      ],
      pitfalls: [
        'Changing the normaliser between versions — WER moves without the model changing.',
        'Reporting only average latency: a few very slow turns hide behind a good mean.',
        'Measuring latency on a warm developer machine instead of from the user’s phone over a real network.',
        'Tiny test sets: with 20 turns, p95 is a single turn; use hundreds before deciding.'
      ],
      uses: [
        'Release gates: each version must meet WER and latency targets per slice.',
        'Vendor comparisons on your own recorded and labelled audio.',
        'Dashboards that track p50 / p95 latency and weekly WER samples in production.'
      ],
      interview: [
        { q: 'Walk through computing WER for one sentence.', a: 'Normalise both texts, align reference and hypothesis with minimum edit distance, count substitutions, deletions and insertions, and divide by the number of reference words.' },
        { q: 'Why can a model with better WER be worse for users?', a: 'It may be slower, especially in the tail, so users wait or talk over it; or its gains may be on easy audio while key words like names and numbers got worse.' },
        { q: 'Which latency should a voice assistant measure?', a: 'From the end of the user’s speech to the first audio the user hears, measured on real devices and networks, reported as p50 and p95 (and p99 at scale), broken down by stage.' }
      ]
    }
  });
})();
