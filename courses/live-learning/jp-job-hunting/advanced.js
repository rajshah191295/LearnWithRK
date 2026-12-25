/* Japanese Job Hunting track: Advanced lessons (level 'adv'): interview day manners, the five questions you
 * will hear, and online interviews with aptitude tests. Uses window.JJH (core.js).
 * Every step paints its full end state. Every class and id starts with jjh- (CSS: core.css + advanced.css).
 * All Japanese sentences are original. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var J = window.JJH, I = J.I, jp = J.jp, paint = J.paint, check = J.check, hl = J.hl;
  var S = [];

  /* ======================= 8. Interview day manners ======================= */
  var mnCode = [
    '# 面接当日 mensetsu tōjitsu · interview day',
    '受付 · arrive 5–10 minutes early, give your name and time',
    'ノック · knock 3 times, wait for 「どうぞ」',
    '入室 · 「失礼いたします」, close the door, bow',
    '自己紹介 · beside the chair: name + 「よろしくお願いいたします」',
    '着席 · sit only when told 「どうぞおかけください」',
    '回答 · eyes up, 結論から (conclusion first), short',
    '退室 · stand, thank them, bow again at the door',
    '',
    '# まとめ · takeaway',
    '▸ Wait to be invited, answer conclusion first, thank at the end'
  ];
  var mnAt = J.finder(mnCode, 'jjh-manners');
  var MN_START = [14, 0], MN_ARRIVE = [13, 52];
  var mnEarly = (MN_START[0] * 60 + MN_START[1]) - (MN_ARRIVE[0] * 60 + MN_ARRIVE[1]);
  check(mnEarly >= 5 && mnEarly <= 10, 'manners arrival');
  var MN_P = { rc: [40, 232], out: [100, 232], ins: [232, 232], side: [350, 232], seat: [412, 244] };
  var MN_ALL = ['jjh-mn-rm', 'jjh-mn-dr', 'jjh-mn-rc', 'jjh-mn-dk', 'jjh-mn-ch', 'jjh-mn-iv', 'jjh-mn-cd', 'jjh-mn-kn', 'jjh-mn-tm', 'jjh-mn-bc', 'jjh-mn-bi', 'jjh-mn-moral'];
  var MN_BASE = 'jjh-mn-rm jjh-mn-dr jjh-mn-rc jjh-mn-dk jjh-mn-ch jjh-mn-iv jjh-mn-cd';
  /* o: { at, sit, bow, door, cand: html, intv: html, extra } */
  var mn = function (a, o) {
    var p = MN_P[o.at];
    a.move('jjh-mn-cd', p[0], p[1]);
    if (o.sit) a.add('jjh-mn-cd', 'jjh-sit'); else a.rm('jjh-mn-cd', 'jjh-sit');
    J.bow(a, 'jjh-mn-cd', !!o.bow);
    if (o.door) a.add('jjh-mn-dr', 'jjh-open'); else a.rm('jjh-mn-dr', 'jjh-open');
    a.text('jjh-mn-bc', o.cand || ''); a.text('jjh-mn-bi', o.intv || '');
    J.mood(a, 'jjh-mn-iv', o.hap ? 'hap' : null);
    paint(a, MN_ALL, MN_BASE + (o.cand ? ' jjh-mn-bc' : '') + (o.intv ? ' jjh-mn-bi' : '') + ' ' + (o.extra || ''));
  };
  S.push({
    level: 'adv', id: 'jjh-manners', title: 'Interview Day Manners', pillar: 'Interviews', file: 'mensetsu-manners.md',
    tag: 'From the reception desk to the door: <b>wait to be invited</b>, speak conclusion first, and <b>thank them</b> at the end.',
    code: mnCode.join('\n'),
    html:
      I('jjh-mn-rm', 212, 118, '<span class="region-l">面接室 · interview room</span>', { w: 568, h: 272, cls: 'region hidden' }) +
      I('jjh-mn-dr', 206, 250, '', { w: 14, h: 92, cls: 'jjh-door hidden' }) +
      I('jjh-mn-rc', 20, 350, '受付 · reception', { w: 150, h: 34, cls: 'jjh-furn hidden' }) +
      I('jjh-mn-dk', 600, 350, '机 · desk', { w: 160, h: 34, cls: 'jjh-furn hidden' }) +
      I('jjh-mn-ch', 436, 352, '椅子', { w: 60, h: 32, cls: 'jjh-furn hidden' }) +
      J.fig('jjh-mn-iv', 625, 232, '森 · Mori', '面接官 · interviewer', 'purple') +
      J.fig('jjh-mn-cd', MN_P.rc[0], MN_P.rc[1], 'Anna', 'candidate', 'blue') +
      I('jjh-mn-kn', 116, 198, '<span class="jjh-knock">コン・コン・コン</span>', { w: 150, cls: 'hidden' }) +
      I('jjh-mn-tm', 20, 150, MN_ARRIVE[0] + ':' + MN_ARRIVE[1] + ' · ' + mnEarly + ' min early', { w: 170, cls: 'jjh-tag green hidden' }) +
      J.bub('jjh-mn-bc', 20, 14, 460, 'bl', 'blue') +
      J.bub('jjh-mn-bi', 492, 14, 288, 'br', 'purple') +
      J.moral('jjh-mn-moral', 'Wait to be invited, answer conclusion first, and thank them at the end'),
    steps: [
      { line: mnAt('# 面接当日', '受付'), say: 'Arrive <b>5–10 minutes</b> early, not 30. At reception, give your name, the time and the purpose.', run: function (a) {
        mn(a, { at: 'rc', extra: 'jjh-mn-tm', cand: jp('本日14時から面接のお約束をいただいております、リン・アンナと申します。', '', '“I have an interview appointment at 2 p.m. today. My name is Anna Lin.”') });
      }, wait: 4400 },
      { line: mnAt('ノック'), say: 'At the door, <b>knock three times</b> and wait for 「どうぞ」 (please come in).', run: function (a) {
        mn(a, { at: 'out', extra: 'jjh-mn-kn', intv: jp('どうぞ。', 'dōzo', '“Please come in.”') });
      }, wait: 3600 },
      { line: mnAt('入室'), say: 'Say 「<b>失礼いたします</b>」, step in, close the door facing it, then turn and <b>bow</b>.', run: function (a) {
        mn(a, { at: 'ins', bow: true, door: true, cand: jp('失礼いたします。', 'shitsurei itashimasu', '“Excuse me.” (as you enter)') });
      }, wait: 3800 },
      { line: mnAt('自己紹介'), say: 'Walk to the side of the chair and stand. Give your name and 「<b>よろしくお願いいたします</b>」, then bow.', run: function (a) {
        mn(a, { at: 'side', bow: true, cand: jp('リン・アンナと申します。本日はよろしくお願いいたします。', '', '“My name is Anna Lin. Thank you for meeting me today.”') });
      }, wait: 4200 },
      { line: mnAt('着席'), say: 'Sit only when invited: 「<b>どうぞおかけください</b>」. Answer 「失礼いたします」 and sit. Bag on the floor beside you.', run: function (a) {
        mn(a, { at: 'seat', sit: true, hap: true, intv: jp('どうぞおかけください。', 'dōzo o-kake kudasai', '“Please have a seat.”'), cand: jp('失礼いたします。', 'shitsurei itashimasu', '“Thank you.” (as you sit)') });
      }, wait: 4200 },
      { line: mnAt('回答'), say: 'Answer <b>conclusion first</b>, then the reasons. Short answers invite follow-up questions, which is good.', run: function (a) {
        mn(a, { at: 'seat', sit: true, intv: jp('転職を考えた理由を教えてください。', '', '“Why are you thinking of changing jobs?”'), cand: jp('より大きなサービスで性能改善に挑戦したいからです。理由は二つあります。', '', '“Because I want to take on performance work at a bigger service. There are two reasons.”') });
      }, wait: 4600 },
      { line: mnAt('退室'), say: 'At the end, stand beside the chair, thank them — 「<b>本日はありがとうございました</b>」 — and bow.', run: function (a) {
        mn(a, { at: 'side', bow: true, hap: true, cand: jp('本日はありがとうございました。', 'honjitsu wa arigatō gozaimashita', '“Thank you very much for today.”') });
      }, wait: 4000 },
      { line: mnAt('退室'), say: 'At the door, turn, say 「失礼いたします」 and <b>bow once more</b> before you leave. The interview ends when the door closes.', run: function (a) {
        mn(a, { at: 'ins', bow: true, door: true, cand: jp('失礼いたします。', 'shitsurei itashimasu', '“Excuse me.” (as you leave)') });
      }, wait: 4000 },
      { line: mnAt('# まとめ', '▸'), say: 'So: <b>wait to be invited</b> at every step, answer conclusion first, and <b>thank them</b> at the end.', run: function (a) {
        mn(a, { at: 'seat', sit: true, hap: true, extra: 'jjh-mn-moral' });
      }, wait: 3600 }
    ]
  });

  /* ======================= 9. Five questions you will hear ======================= */
  var qsCode = [
    '# よく聞かれる質問 · five questions to prepare',
    '自己紹介 · 1 minute: career, strength, greeting',
    '転職理由 · why you are leaving: look forward',
    '志望動機 · why us (see the 志望動機 lesson)',
    '強み・弱み · a real weakness + how you manage it',
    '逆質問 · 「何か質問はありますか」: always ask one',
    '言い換え · ✗ 「人間関係が悪くて」 → ✓ 「より大きな規模で挑戦したい」',
    '準備 · ✗ 「特にありません」 → ✓ ask about the team or the first 3 months',
    '',
    '# まとめ · takeaway',
    '▸ Turn every complaint into what you want next'
  ];
  var qsAt = J.finder(qsCode, 'jjh-questions');
  var QS_K = [['自己紹介', 'self-introduction'], ['転職理由', 'why leave'], ['志望動機', 'why us'], ['強み・弱み', 'strengths, weaknesses'], ['逆質問', 'your questions']];
  /* one-minute self-introduction: [part, seconds, tone] */
  var QS_T = [['career', 25, 'blue'], ['strength', 25, 'green'], ['greeting', 10, 'purple']];
  var qsSec = QS_T.reduce(function (s, t) { return s + t[1]; }, 0);
  check(qsSec === 60, 'questions timer');
  var QS_ALL = ['jjh-qs-ks', 'jjh-qs-md', 'jjh-qs-iv', 'jjh-qs-cd', 'jjh-qs-bi', 'jjh-qs-bc', 'jjh-qs-moral'];
  var qs = function (a, o) {
    hl(a, 'jjh-qs-k', 5, o.k);
    a.text('jjh-qs-bi', o.intv || ''); a.text('jjh-qs-bc', o.cand || '');
    J.tone(a, 'jjh-qs-bc', o.bad ? 'red' : o.good ? 'green' : 'blue');
    J.mood(a, 'jjh-qs-cd', o.bad ? 'sad' : o.good ? 'hap' : null);
    J.mood(a, 'jjh-qs-iv', o.bad ? 'sad' : o.good ? 'hap' : null);
    if (o.md) a.text('jjh-qs-md', o.md);
    paint(a, QS_ALL, 'jjh-qs-ks jjh-qs-iv jjh-qs-cd' + (o.md ? ' jjh-qs-md' : '') + (o.intv ? ' jjh-qs-bi' : '') + (o.cand ? ' jjh-qs-bc' : '') + (o.moral ? ' jjh-qs-moral' : ''));
  };
  var QS_RF = '<div class="hd">言い換え · reframe the reason</div><div class="jjh-arrow3"><div class="jjh-li jjh-no">✗ 人間関係が悪くて… <span class="jjh-sm">“people at work are difficult”</span></div><span>→</span>' +
    '<div class="jjh-li jjh-yes">✓ より大きな規模で挑戦したい <span class="jjh-sm">“I want a bigger challenge”</span></div></div>';
  S.push({
    level: 'adv', id: 'jjh-questions', title: 'Five Questions You Will Hear', pillar: 'Interviews', file: 'yoku-kikareru.md',
    tag: 'Prepare five answers: <b>self-introduction</b>, why you are leaving, why us, strengths and weaknesses, and <b>your own question</b>.',
    code: qsCode.join('\n'),
    html:
      I('jjh-qs-ks', 20, 12, '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">' + QS_K.map(function (k, i) {
        return '<div class="jjh-qk" id="jjh-qs-k' + i + '">' + k[0] + '<small>' + k[1] + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jjh-qs-md', 20, 70, '', { w: 760, cls: 'card gray hidden' }) +
      J.fig('jjh-qs-iv', 30, 300, '森 · Mori', '面接官', 'purple') +
      J.fig('jjh-qs-cd', 660, 300, 'Anna', 'candidate', 'blue') +
      J.bub('jjh-qs-bi', 30, 196, 340, 'bl', 'purple') +
      J.bub('jjh-qs-bc', 390, 196, 390, 'br', 'blue') +
      J.moral('jjh-qs-moral', 'Turn every complaint into what you want next'),
    steps: [
      { line: qsAt('# よく聞かれる質問'), say: 'Most interviews in Japan use <b>five questions</b> in some form. Prepare each one before the day.', run: function (a) {
        qs(a, { k: [0, 1, 2, 3, 4] });
      }, wait: 3400 },
      { line: qsAt('自己紹介'), say: J.f('The <b>自己紹介</b> takes about <b>1 minute</b>: career ({0}s), one strength ({1}s), and a closing greeting ({2}s).', QS_T[0][1], QS_T[1][1], QS_T[2][1]), run: function (a) {
        qs(a, { k: [0], md: '<div class="hd">about ' + qsSec + ' seconds</div><div class="jjh-seg">' + QS_T.map(function (t) {
          return '<div class="' + t[2] + '" style="width:' + (t[1] / qsSec * 100) + '%;background:color-mix(in srgb,var(--c) 35%,var(--card))">' + t[0] + ' · ' + t[1] + 's</div>';
        }).join('') + '</div>',
        intv: jp('簡単に自己紹介をお願いします。', '', '“Please introduce yourself briefly.”'),
        cand: jp('リン・アンナと申します。Webエンジニアとして7年、予約システムを担当してきました。', '', '“I am Anna Lin. I have worked on booking systems as a web engineer for 7 years.”') });
      }, wait: 4400 },
      { line: qsAt('転職理由'), say: 'For <b>転職理由</b> (why you are leaving), a complaint about your current job makes the interviewer worry you will complain about them too.', run: function (a) {
        qs(a, { k: [1], bad: true, md: '<div class="hd">言い換え · reframe the reason</div><div class="jjh-li jjh-no">✗ 人間関係が悪くて… <span class="jjh-sm">“people at work are difficult”</span></div>',
          intv: jp('転職理由を教えてください。', '', '“Why are you changing jobs?”'),
          cand: jp('今の職場は人間関係が悪くて…。', '', '“The people at my workplace are difficult…”') });
      }, wait: 4400 },
      { line: qsAt('言い換え'), say: 'Turn it into what you <b>want next</b>. The same facts, said forward: a bigger challenge, a new skill, a clearer role.', run: function (a) {
        qs(a, { k: [1], good: true, md: QS_RF,
          intv: jp('転職理由を教えてください。', '', '“Why are you changing jobs?”'),
          cand: jp('より大きな規模のサービスで、性能改善に挑戦したいと考えています。', '', '“I want to take on performance work at a larger service.”') });
      }, wait: 4400 },
      { line: qsAt('志望動機'), say: '<b>志望動機</b> uses the four parts from the earlier lesson: conclusion, reason, experience, contribution. Say 御社 out loud.', run: function (a) {
        qs(a, { k: [2], md: '<div class="hd">志望動機 · four parts</div><div class="row"><span class="chip blue">結論</span><span class="chip purple">理由</span><span class="chip amber">経験</span><span class="chip green">貢献</span></div>',
          intv: jp('当社を志望された理由は何ですか。', '', '“Why did you apply to us?”'),
          cand: jp('御社を志望したのは、…', 'onsha o shibō shita no wa…', '“I applied to your company because…”') });
      }, wait: 4000 },
      { line: qsAt('強み・弱み'), say: 'For a <b>weakness</b>, name a real one and show <b>how you manage it</b>. “I have none” sounds like no self-awareness.', run: function (a) {
        qs(a, { k: [3], md: '<div class="hd">弱み · weakness + how you manage it</div><div class="jjh-li">weakness → 確認しすぎて時間がかかる (I check too much)</div><div class="jjh-li jjh-yes">action → 確認項目をリストにして、時間を決めています</div>',
          intv: jp('ご自身の弱みは何ですか。', '', '“What is your weakness?”'),
          cand: jp('細かい点を確認しすぎることです。今は確認項目をリストにして、時間を決めています。', '', '“I check details too much. Now I use a checklist and set a time limit.”') });
      }, wait: 4600 },
      { line: qsAt('逆質問', '準備'), say: 'At the end comes <b>逆質問</b>: “Do you have any questions?” 「特にありません」 (none) sounds like low interest.', run: function (a) {
        qs(a, { k: [4], bad: true, md: '<div class="hd">逆質問 · your turn to ask</div><div class="jjh-li jjh-no">✗ 特にありません。 <span class="jjh-sm">“Nothing in particular.”</span></div>',
          intv: jp('最後に、何か質問はありますか。', '', '“Finally, do you have any questions?”'),
          cand: jp('特にありません。', 'toku ni arimasen', '“Nothing in particular.”') });
      }, wait: 4200 },
      { line: qsAt('準備'), say: 'Ask something that shows you picture yourself there: the team, or <b>what they expect in the first 3 months</b>.', run: function (a) {
        qs(a, { k: [4], good: true, md: '<div class="hd">逆質問 · good questions</div><div class="jjh-li jjh-yes">✓ 入社後3か月で期待される役割</div><div class="jjh-li jjh-yes">✓ チームの人数と進め方</div>',
          intv: jp('最後に、何か質問はありますか。', '', '“Finally, do you have any questions?”'),
          cand: jp('入社後3か月で期待される役割を教えていただけますか。', '', '“Could you tell me what you would expect of me in the first 3 months?”') });
      }, wait: 4400 },
      { line: qsAt('# まとめ', '▸'), say: 'So: prepare all five, keep each answer short, and turn every <b>complaint</b> into <b>what you want next</b>.', run: function (a) {
        qs(a, { k: [0, 1, 2, 3, 4], good: true, md: QS_RF, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 10. Online interviews and aptitude tests ======================= */
  var olCode = [
    '# Web面接 · online interviews',
    '場所 · quiet room, plain wall behind you',
    '照明 · light in front of you, not behind',
    'カメラ · at eye level; look at the lens when you speak',
    '接続 · test 10 minutes before, join 5 minutes before',
    'トラブル · 「音声が途切れてしまったようです」',
    '# 適性検査 tekisei kensa · aptitude tests',
    'SPIなど · 言語 verbal + 非言語 numbers + 性格 personality',
    '練習 · practise the format; answer 性格 honestly',
    '',
    '# まとめ · takeaway',
    '▸ Treat the screen like the room; practise the test format'
  ];
  var olAt = J.finder(olCode, 'jjh-online');
  var OL_START = 14 * 60;
  var OL_T = [[-10, 'test camera and sound'], [-5, 'join the meeting'], [0, 'interview starts']];
  var olClock = function (m) { var t = OL_START + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
  check(olClock(-10) === '13:50' && olClock(-5) === '13:55' && olClock(0) === '14:00', 'online timeline');
  var OL_PRICE = 2000, OL_OFF = 15;
  var olPay = OL_PRICE * (100 - OL_OFF) / 100;
  check(olPay === 1700, 'online test question');
  var OL_ALL = ['jjh-ol-lp', 'jjh-ol-ex', 'jjh-ol-tl', 'jjh-ol-bu', 'jjh-ol-ts', 'jjh-ol-moral'];
  /* o: { mess, back, low } bad settings switched on */
  var olSet = function (a, o) {
    if (o.mess) a.rm('jjh-ol-ms', 'jjh-hide'); else a.add('jjh-ol-ms', 'jjh-hide');
    if (o.back) { a.add('jjh-ol-me', 'jjh-dark'); a.css('jjh-ol-lm', 'left', '300px'); a.css('jjh-ol-lm', 'top', '10px'); }
    else { a.rm('jjh-ol-me', 'jjh-dark'); a.css('jjh-ol-lm', 'left', '20px'); a.css('jjh-ol-lm', 'top', '180px'); }
    if (o.low) a.add('jjh-ol-me', 'jjh-low'); else a.rm('jjh-ol-me', 'jjh-low');
  };
  var olEx = function (a, hd, body) { a.text('jjh-ol-ex', '<div class="hd">' + hd + '</div>' + body); };
  S.push({
    level: 'adv', id: 'jjh-online', title: 'Online Interviews and Aptitude Tests', pillar: 'Interviews', file: 'web-mensetsu.md',
    tag: 'A <b>Web面接</b> is judged like a room interview, and many companies add an <b>適性検査</b> (aptitude test) such as SPI.',
    code: olCode.join('\n'),
    html:
      I('jjh-ol-lp', 20, 16, '<div class="jjh-wall"></div><div class="jjh-mess" id="jjh-ol-ms">' +
        '<i style="left:24px;top:20px;width:60px;height:44px;background:#f87171"></i><i style="left:300px;top:30px;width:50px;height:70px;background:#60a5fa"></i>' +
        '<i style="left:40px;top:120px;width:36px;height:90px;background:#fbbf24"></i><i style="left:310px;top:140px;width:44px;height:40px;background:#a78bfa"></i></div>' +
        '<span class="jjh-lamp" id="jjh-ol-lm"></span><span class="jjh-cam"></span><div class="jjh-me" id="jjh-ol-me">' + J.FIG + '</div>', { w: 400, h: 250, cls: 'jjh-lap jjh-fig blue hidden' }) +
      I('jjh-ol-ex', 440, 16, '', { w: 340, cls: 'card blue hidden' }) +
      I('jjh-ol-tl', 20, 286, '<div class="hd">start at ' + olClock(0) + '</div><div class="jjh-tl">' + OL_T.map(function (t, k) {
        return '<div class="jjh-tp ' + ['amber', 'blue', 'green'][k] + '" style="left:' + (10 + k * 40) + '%"><b>' + olClock(t[0]) + '</b><br>' + t[1] + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      J.bub('jjh-ol-bu', 20, 290, 760, 'bl', 'amber') +
      I('jjh-ol-ts', 20, 16, '<div class="hd">適性検査 · e.g. SPI</div><div class="jjh-blk3">' +
        '<div class="blue">' + jp('言語', 'gengo', 'verbal: words, reading') + '</div>' +
        '<div class="amber">' + jp('非言語', 'hi-gengo', 'numbers: rates, tables') + '</div>' +
        '<div class="purple">' + jp('性格', 'seikaku', 'personality questions') + '</div></div>' +
        '<div class="jjh-sm" style="margin-top:8px">At a test centre or at home on the web, depending on the company</div>', { w: 400, cls: 'card gray hidden' }) +
      J.moral('jjh-ol-moral', 'Treat the screen like the room, and practise the test format'),
    steps: [
      { line: olAt('# Web面接'), say: 'In a <b>Web面接</b> the camera shows three things you control: the <b>background</b>, the <b>light</b> and the <b>angle</b>. Here all three are wrong.', run: function (a) {
        olSet(a, { mess: true, back: true, low: true });
        olEx(a, 'what the camera shows', '<div class="jjh-li jjh-no">✗ busy background</div><div class="jjh-li jjh-no">✗ lamp behind: dark face</div><div class="jjh-li jjh-no">✗ camera low: looking down</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 4200 },
      { line: olAt('場所'), say: 'Choose a <b>quiet room</b> with a <b>plain wall</b> behind you. Tell your family the time so nobody walks in.', run: function (a) {
        olSet(a, { back: true, low: true });
        olEx(a, '場所 · place', '<div class="jjh-li jjh-yes">✓ plain wall</div><div class="jjh-li jjh-no">✗ lamp behind: dark face</div><div class="jjh-li jjh-no">✗ camera low</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 3800 },
      { line: olAt('照明'), say: 'Put the light <b>in front</b> of you. A window or lamp behind you turns your face into a dark shape.', run: function (a) {
        olSet(a, { low: true });
        olEx(a, '照明 · light', '<div class="jjh-li jjh-yes">✓ plain wall</div><div class="jjh-li jjh-yes">✓ light in front</div><div class="jjh-li jjh-no">✗ camera low</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 3800 },
      { line: olAt('カメラ'), say: 'Raise the camera to <b>eye level</b>. When you speak, look at the <b>lens</b>, not at their face, so they feel eye contact.', run: function (a) {
        olSet(a, {});
        olEx(a, 'カメラ · angle', '<div class="jjh-li jjh-yes">✓ plain wall</div><div class="jjh-li jjh-yes">✓ light in front</div><div class="jjh-li jjh-yes">✓ lens at eye level</div><div class="jjh-li">Speak → look at the lens · listen → look at them</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 4000 },
      { line: olAt('接続'), say: J.f('For a {0} start, test camera and sound at <b>{1}</b> and join at <b>{2}</b>. Joining late online is still late.', olClock(0), olClock(-10), olClock(-5)), run: function (a) {
        olSet(a, {});
        olEx(a, '接続 · connection', '<div class="jjh-li">Use the tool they name (link in the email)</div><div class="jjh-li">Wired or strong Wi-Fi, phone on silent</div><div class="jjh-li">Your display name: full name</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex jjh-ol-tl');
      }, wait: 4200 },
      { line: olAt('トラブル'), say: 'If the sound breaks up, <b>say so calmly</b> and ask them to repeat. Handling it well is a plus, not a minus.', run: function (a) {
        olSet(a, {});
        a.text('jjh-ol-bu', jp('申し訳ございません、音声が途切れてしまったようです。もう一度お願いできますでしょうか。', '', '“I am sorry, the sound seems to have cut out. Could you say that again, please?”'));
        olEx(a, 'トラブル · if it breaks', '<div class="jjh-li">Say what happened</div><div class="jjh-li">Ask them to repeat</div><div class="jjh-li">Keep their phone number from the email</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex jjh-ol-bu');
      }, wait: 4400 },
      { line: olAt('# 適性検査', 'SPIなど'), say: 'Many companies also use an <b>適性検査</b> (aptitude test) such as <b>SPI</b>: verbal, numbers and a personality part.', run: function (a) {
        olEx(a, 'why companies use it', '<div class="jjh-li">Same test for every applicant</div><div class="jjh-li">Often before or between interview rounds</div><div class="jjh-li">Timed: speed matters</div>');
        paint(a, OL_ALL, 'jjh-ol-ts jjh-ol-ex');
      }, wait: 4000 },
      { line: olAt('SPIなど', '練習'), say: J.f('The number part is school maths under <b>time pressure</b>: a {0}-yen item at {1}% off costs {2} yen. <b>Practise</b> the format.', J.yen(OL_PRICE), OL_OFF, J.yen(olPay)), run: function (a) {
        olEx(a, '非言語 · a sample', jp('定価' + J.yen(OL_PRICE) + '円の商品を' + OL_OFF + '%引きで買うと、いくらですか。', '', '“An item costs ' + J.yen(OL_PRICE) + ' yen. How much is it at ' + OL_OFF + '% off?”') +
          '<div class="jjh-li jjh-yes">' + J.yen(OL_PRICE) + ' × (1 − 0.' + OL_OFF + ') = <b>' + J.yen(olPay) + '円</b></div><div class="jjh-li">性格 part: answer honestly and the same way each time</div>');
        paint(a, OL_ALL, 'jjh-ol-ts jjh-ol-ex');
      }, wait: 4600 },
      { line: olAt('# まとめ', '▸'), say: 'So: treat the screen like the <b>room</b> (background, light, angle, time), and <b>practise</b> the test format before the real one.', run: function (a) {
        olSet(a, {});
        olEx(a, 'checklist', '<div class="jjh-li jjh-yes">✓ plain wall, light in front</div><div class="jjh-li jjh-yes">✓ lens at eye level</div><div class="jjh-li jjh-yes">✓ join 5 minutes early</div><div class="jjh-li jjh-yes">✓ practised the test</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex jjh-ol-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-manners': {
      facts: [['失礼いたします', 'Said when you enter, sit and leave'], ['どうぞおかけください', '“Please sit down”: wait for it'],
        ['本日はありがとうございました', '“Thank you for today”'], ['結論から', 'Conclusion first'],
        ['リクルートスーツ', 'Plain dark suit for new graduates; mid-career: neat business clothes unless told 私服 (casual) is fine']],
      pitfalls: ['Arriving 30 minutes early and waiting at reception: arrive 5–10 minutes before.', 'Sitting before you are invited.',
        'Putting your bag on the chair or the desk: it goes on the floor beside you.', 'Relaxing too soon: the interview ends when you leave the building.'],
      uses: ['Every in-person interview round.', 'Visits to client offices at work follow the same flow.'],
      interview: [{ q: 'You are running late for an interview. What do you do?', a: 'Call the company before the start time, apologise, say how late you will be, and ask if they still want to meet today.' }]
    },
    'jjh-questions': {
      facts: [['自己紹介', 'Self-introduction, about 1 minute'], ['転職理由', 'Reason for changing jobs'], ['強み・弱み', 'Strengths and weaknesses'],
        ['逆質問', 'Your questions to the interviewer at the end'], ['言い換え', 'Rephrasing: a complaint into a goal']],
      pitfalls: ['A 3-minute self-introduction that tells your whole life.', 'Blaming your boss or colleagues for leaving.',
        'Saying you have no weakness.', 'Asking only about salary and days off in the first round.', '「特にありません」 at the 逆質問.'],
      uses: ['Prepare written answers, then practise them out loud with a timer.', 'Agencies run mock interviews (模擬面接) with these questions.'],
      interview: [{ q: '前職を短期間で辞めた理由は何ですか。', a: 'Give the fact briefly without blame, say what you learned, and show why this new job fits what you want long term.' }]
    },
    'jjh-online': {
      facts: [['Web面接 / オンライン面接', 'Online interview'], ['適性検査', 'Aptitude test'], ['SPI', 'A widely used aptitude test: verbal, non-verbal and personality'],
        ['テストセンター', 'Taking the test at a test centre'], ['音声が途切れる', 'The sound breaks up']],
      pitfalls: ['Looking at your own image instead of the lens.', 'A window behind you.', 'Notifications popping up while you share the screen.',
        'Answering the personality part “ideally” and inconsistently.'],
      uses: ['First rounds of many companies are online.', 'The same setup helps in online meetings at work.'],
      interview: [{ q: 'Your connection drops during the interview. What do you do?', a: 'Try to rejoin at once. If you cannot, call or email the contact from the invitation, apologise and ask how they want to continue.' }]
    }
  });
})();
