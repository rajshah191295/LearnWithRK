/* Meetings in Japanese track: Intermediate lessons (level 'mid'): presenting an update, asking questions,
 * summarising decisions. Uses the stage kit window.JPMT from core.js (loaded first).
 * Every step paints its full end state. Every Japanese sentence is our own, with a reading and a meaning.
 * All people, companies and figures are fictional. CSS: intermediate.css (prefix jpmt-m).*/
(function () {
  'use strict';
  var K = window.JPMT;
  if (!K) throw new Error('jp-meetings intermediate: core.js must load first');
  var jp = K.jp;
  var S = [];

  /* ======================= 1. Presenting an update (PREP) ======================= */
  (function () {
    var TOTAL = 40, DONE = 30, PLAN = 32;           /* screens of the app renewal */
    var PCT = Math.round(DONE / TOTAL * 100), BEHIND = PLAN - DONE;
    if (PCT !== 75 || BEHIND !== 2) throw new Error('presenting-update: data drifted');
    var CHANGES = 2, EXTRA = 1;                      /* spec changes, extra tester */
    /* PREP: [letter, Japanese, reading, English, tone] */
    var PREP = [
      ['P', '結論', 'ketsuron', 'point', 'blue'],
      ['R', '理由', 'riyū', 'reason', 'purple'],
      ['E', '具体例', 'gutairei', 'example', 'amber'],
      ['P', '結論', 'ketsuron', 'point again', 'blue']
    ];
    var N = K.notes([
      ['h', '# 進捗報告 shinchoku hōkoku · a 2-minute update'],
      ['o', 'Open: それでは、進捗をご報告します'],
      ['b0', ''],
      ['p', '# PREP order'],
      ['p1', 'P 結論 · 結論から申し上げますと、〜'],
      ['p2', 'R 理由 · 理由は〜ためです'],
      ['p3', 'E 具体例 · 具体的には、〜'],
      ['p4', 'P 結論 · ですので、〜'],
      ['b1', ''],
      ['s', '# Signposts'],
      ['s1', 'こちらのグラフをご覧ください · please look at this chart'],
      ['s2', '次に、対策についてです · next, the countermeasure'],
      ['s3', '以上です。ご質問はありますか · that is all; any questions?'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- Number first, reason second, plan third']
    ], 'presenting-update');
    var sc = K.scene();
    var AUD = 'jpmt-m1-ta jpmt-m1-sa';
    var html = K.strip(sc, 'jpmt-m1-st', 150, 6, 500) +
      PREP.map(function (p, k) {
        return sc.I('jpmt-m1-p' + k, 20 + k * 190, 54, '<b class="jpmt-m-let">' + p[0] + '</b><div>' + jp(p[1], p[2], p[3]) + '</div>', { w: 170, cls: 'card gray jpmt-m-prep' });
      }).join('') +
      sc.I('jpmt-m1-sl', 20, 140, '<div class="hd">アプリ刷新 · app renewal</div>' +
        '<div class="jpmt-m-bar"><i id="jpmt-m1-fill"></i><em id="jpmt-m1-plan" style="left:' + (PLAN / TOTAL * 100) + '%"></em></div>' +
        '<div class="jpmt-m-axis"><span>0</span><span id="jpmt-m1-val"></span><span>' + TOTAL + ' screens</span></div>' +
        '<div class="jpmt-sm" id="jpmt-m1-note"></div>', { w: 400, cls: 'card blue' }) +
      K.fig(sc, 'jpmt-m1-al', 450, 262, 'Alex', 'presenter', 'blue') +
      K.fig(sc, 'jpmt-m1-ta', 590, 262, 'Tanaka', '司会 · chair', 'purple') +
      K.fig(sc, 'jpmt-m1-sa', 700, 262, 'Satō', '課長 · manager', 'green') +
      K.bub(sc, 'jpmt-m1-bu', 410) +
      sc.I('jpmt-m1-sg', 20, 140, '', { w: 400, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-m1-moral', 'Point, reason, example, point: the number comes first');
    var PREPS = PREP.map(function (p, k) { return 'jpmt-m1-p' + k; }).join(' ');
    var BASE = 'jpmt-m1-st ' + PREPS + ' jpmt-m1-al ' + AUD;
    var prep = function (a, on) {
      PREP.forEach(function (p, k) {
        a.rm('jpmt-m1-p' + k, 'jpmt-on'); K.tone(a, 'jpmt-m1-p' + k, k <= on ? p[4] : 'gray');
        if (k === on) a.add('jpmt-m1-p' + k, 'jpmt-on');
      });
    };
    var chart = function (a, done, plan, note) {
      a.css('jpmt-m1-fill', 'width', (done / TOTAL * 100) + '%');
      K.flag(a, 'jpmt-m1-plan', 'jpmt-m-show', plan);
      a.text('jpmt-m1-val', done ? done + ' / ' + TOTAL + ' (' + Math.round(done / TOTAL * 100) + '%)' : '');
      a.text('jpmt-m1-note', note || '');
    };
    var say = function (a, tone, j, r, e) {
      K.speak(a, 'jpmt-m1-bu', 20, 296, 'nt', tone, jp(j, r, e));
      a.add('jpmt-m1-al', 'jpmt-talk');
    };
    var base = function (a, on) { prep(a, on); a.rm('jpmt-m1-al', 'jpmt-talk'); K.mood(a, 'jpmt-m1-al ' + AUD, null); };
    S.push({
      level: 'mid', id: 'presenting-update', title: 'Presenting a Progress Update', pillar: 'Presenting', file: 'presenting-update.md',
      tag: 'Give a two-minute update in the <b>PREP</b> order: point, reason, example, point. The number comes first.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('p', 'p1', 'p2', 'p3', 'p4'), say: 'A clear update follows <b>PREP</b>: the point (結論), the reason (理由), an example (具体例), then the point again.', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('PREP法', 'PREP-hō', 'the PREP method'));
          K.paint(a, sc.all, BASE);
        }, wait: 3800 },
        { line: N.at('o'), say: 'The chair hands you the floor. Open with one line that says what is coming: <b>進捗をご報告します</b>.', run: function (a) {
          base(a, -1);
          a.text('jpmt-m1-st', jp('開始', 'kaishi', 'open'));
          chart(a, 0, false, '');
          say(a, 'gray', 'それでは、アプリ刷新の進捗をご報告します。', 'Sore dewa, apuri sasshin no shinchoku o go-hōkoku shimasu.', 'Now, I will report on the progress of the app renewal.');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 3800 },
        { line: N.at('p1'), say: '<b>Point</b> first: the number and whether you are on track. ' + DONE + ' of ' + TOTAL + ' screens is <b>' + PCT + '%</b>.', run: function (a) {
          base(a, 0);
          a.text('jpmt-m1-st', jp('結論', 'ketsuron', 'point'));
          chart(a, DONE, false, '');
          say(a, 'blue', '結論から申し上げますと、進捗は' + PCT + '%で、予定より少し遅れています。', 'Ketsuron kara mōshiagemasu to, shinchoku wa nanajūgo pāsento de, yotei yori sukoshi okurete imasu.', 'To start with the conclusion: we are at ' + PCT + '%, a little behind plan.');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4400 },
        { line: N.at('p2'), say: '<b>Reason</b>: one short cause. 〜ためです (tame desu) means “it is because of ~”.', run: function (a) {
          base(a, 1);
          a.text('jpmt-m1-st', jp('理由', 'riyū', 'reason'));
          chart(a, DONE, false, '仕様変更 spec changes: ' + CHANGES);
          say(a, 'purple', '理由は、仕様変更が' + CHANGES + '件あったためです。', 'Riyū wa, shiyō henkō ga ni-ken atta tame desu.', 'The reason is that there were ' + CHANGES + ' spec changes.');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4200 },
        { line: N.at('p3', 's1'), say: '<b>Example</b>: the detail behind the number. The plan line shows ' + PLAN + '; you are ' + BEHIND + ' screens behind. Point at the chart: <b>こちらのグラフをご覧ください</b>.', run: function (a) {
          base(a, 2);
          a.text('jpmt-m1-st', jp('具体例', 'gutairei', 'example'));
          chart(a, DONE, true, 'plan today: ' + PLAN + ' · done: ' + DONE + ' · behind: ' + BEHIND);
          say(a, 'amber', '具体的には、' + TOTAL + '画面のうち' + DONE + '画面が完了しました。予定では' + PLAN + '画面でした。', 'Gutaiteki ni wa, yonjū gamen no uchi sanjū gamen ga kanryō shimashita. Yotei de wa sanjūni gamen deshita.', 'Specifically, ' + DONE + ' of ' + TOTAL + ' screens are done. The plan was ' + PLAN + ' screens.');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
          a.flash('jpmt-m1-plan');
        }, wait: 4600 },
        { line: N.at('s2'), say: 'Then the <b>plan</b>. 次に、〜についてです moves to the next part. Say what you will do, not only what went wrong.', run: function (a) {
          base(a, 2);
          a.text('jpmt-m1-st', jp('対策', 'taisaku', 'countermeasure'));
          chart(a, DONE, true, 'plan: +' + EXTRA + ' tester next week');
          say(a, 'amber', '次に、対策についてです。来週、テストの担当を' + EXTRA + '名増やします。', 'Tsugi ni, taisaku ni tsuite desu. Raishū, tesuto no tantō o ichi-mei fuyashimasu.', 'Next, the countermeasure. Next week we will add ' + EXTRA + ' person to testing.');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4200 },
        { line: N.at('p4'), say: '<b>Point again</b>: end on the message you want remembered. ですので (desu node) means “so, therefore”.', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('結論', 'ketsuron', 'point again'));
          chart(a, DONE, true, 'release date: unchanged');
          say(a, 'blue', 'ですので、リリース日に変更はありません。', 'Desu node, rirīsu-bi ni henkō wa arimasen.', 'So the release date does not change.');
          K.mood(a, 'jpmt-m1-sa', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4000 },
        { line: N.at('s1', 's2', 's3'), say: '<b>Signposts</b> help listeners follow you in a second language too: point at the chart, name the next part, close clearly.', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('つなぎの言葉', 'tsunagi no kotoba', 'signposts'));
          a.text('jpmt-m1-sg', '<div class="hd">signposts</div>' +
            '<div class="jpmt-row blue"><b>1</b><span>' + jp('こちらのグラフをご覧ください。', 'Kochira no gurafu o goran kudasai.', 'Please look at this chart.') + '</span></div>' +
            '<div class="jpmt-row amber"><b>2</b><span>' + jp('次に、対策についてです。', 'Tsugi ni, taisaku ni tsuite desu.', 'Next, the countermeasure.') + '</span></div>' +
            '<div class="jpmt-row green"><b>3</b><span>' + jp('以上です。ご質問はありますか。', 'Ijō desu. Go-shitsumon wa arimasu ka.', 'That is all. Any questions?') + '</span></div>');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sg');
        }, wait: 4400 },
        { line: N.at('s3', 't1'), say: 'Close with <b>以上です。ご質問はありますか</b>. Number first, reason second, plan third: two minutes, no surprises.', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('締め', 'shime', 'close'));
          chart(a, DONE, true, 'plan today: ' + PLAN + ' · done: ' + DONE + ' · behind: ' + BEHIND);
          K.mood(a, 'jpmt-m1-al ' + AUD, 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Asking questions ======================= */
  (function () {
    /* the two unclear parts of the request, and what they turned out to mean */
    var FUZZ = [
      ['来週までに', 'raishū made ni', 'by next week', '金曜17時まで', 'by Friday 5 p.m.'],
      ['資料', 'shiryō', 'materials', '売上の表3枚', '3 pages of sales tables']
    ];
    /* the politeness ladder: [Japanese, reading, English, level 1-4] */
    var LAD = [
      ['いつですか。', 'Itsu desu ka.', 'When is it?', 1],
      ['いつでしょうか。', 'Itsu deshō ka.', 'When might it be?', 2],
      ['いつまでか、確認してもよろしいですか。', 'Itsu made ka, kakunin shite mo yoroshii desu ka.', 'May I check by when?', 3],
      ['恐れ入りますが、期限を伺ってもよろしいでしょうか。', 'Osoreirimasu ga, kigen o ukagatte mo yoroshii deshō ka.', 'Sorry to trouble you, may I ask the deadline?', 4]
    ];
    if (FUZZ.length !== 2 || LAD.some(function (l, k) { return l[3] !== k + 1; })) throw new Error('asking-questions: data drifted');
    var N = K.notes([
      ['h', '# 質問 shitsumon · ask before you start'],
      ['c', 'Cushion: すみません、確認させていただきたいのですが'],
      ['b0', ''],
      ['q', '# Four kinds of question'],
      ['q1', 'Pin a word: 「〜」というのは、〜でしょうか'],
      ['q2', 'Check understanding: 〜という理解でよろしいでしょうか'],
      ['q3', 'Did not catch it: もう一度お願いできますか'],
      ['q4', 'Ask for an example: 例えば、どのような形でしょうか'],
      ['b1', ''],
      ['l', '# Softer = longer'],
      ['l1', 'でしょうか · よろしいでしょうか · 恐れ入りますが'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- Ask before you work, not after']
    ], 'asking-questions');
    var sc = K.scene();
    var FIGS = 'jpmt-m2-sa jpmt-m2-al';
    var html = K.strip(sc, 'jpmt-m2-st', 150, 6, 500) +
      sc.I('jpmt-m2-rq', 20, 56, '<div class="hd">the request · 依頼</div><div class="jpmt-m-req">' +
        '<span class="jpmt-m-fz" id="jpmt-m2-f0">' + FUZZ[0][0] + '</span>、<span class="jpmt-m-fz" id="jpmt-m2-f1">' + FUZZ[1][0] + '</span>をまとめておいてください。</div>' +
        '<span class="jpmt-ro">Raishū made ni, shiryō o matomete oite kudasai.</span><span class="jpmt-en">Please put the materials together by next week.</span>', { w: 470, cls: 'card gray' }) +
      FUZZ.map(function (f, k) {
        return sc.I('jpmt-m2-t' + k, 510, 60 + k * 62, '', { w: 270, cls: 'jpmt-tag red' });
      }).join('') +
      K.fig(sc, 'jpmt-m2-sa', 80, 300, 'Satō', '課長 · manager', 'green') +
      K.fig(sc, 'jpmt-m2-al', 640, 300, 'Alex', 'you', 'blue') +
      K.bub(sc, 'jpmt-m2-bu', 470) +
      sc.I('jpmt-m2-ld', 20, 56, '<div class="hd">same question, four levels</div>' + LAD.map(function (l, k) {
        return '<div class="jpmt-m-rung" id="jpmt-m2-l' + k + '"><i style="width:' + (l[3] * 25) + '%"></i><span>' + jp(l[0], l[1], l[2]) + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-m2-moral', 'Ask before you work, not after');
    var BASE = 'jpmt-m2-st jpmt-m2-rq jpmt-m2-t0 jpmt-m2-t1 ' + FIGS;
    var tags = function (a, clear) {
      FUZZ.forEach(function (f, k) {
        var ok = clear.indexOf(k) >= 0;
        K.tone(a, 'jpmt-m2-t' + k, ok ? 'green' : 'red');
        a.text('jpmt-m2-t' + k, ok ? '✓ ' + f[0] + ' = ' + f[3] + '<br><small>' + f[4] + '</small>' : '? ' + f[0] + ' (' + f[2] + ') = ?');
        K.flag(a, 'jpmt-m2-f' + k, 'jpmt-m-ok', ok);
      });
    };
    var q = function (a, who, tone, j, r, e) {
      var me = who === 'al';
      K.speak(a, 'jpmt-m2-bu', me ? 290 : 40, 196, me ? 'br' : 'bl', tone, jp(j, r, e));
      a.rm(FIGS, 'jpmt-talk'); a.add('jpmt-m2-' + who, 'jpmt-talk');
    };
    var base = function (a) { K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk'); };
    S.push({
      level: 'mid', id: 'asking-questions', title: 'Asking Questions and Checking', pillar: 'Questions', file: 'asking-questions.md',
      tag: 'Turn an unclear request into a clear one: <b>pin a word</b>, <b>check your understanding</b>, and ask again politely.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Your manager gives a quick request. Two parts are unclear: <b>by when</b> exactly, and <b>which</b> materials?', run: function (a) {
          base(a); tags(a, []);
          a.text('jpmt-m2-st', jp('質問', 'shitsumon', 'asking'));
          q(a, 'sa', 'green', '来週までに、資料をまとめておいてください。', 'Raishū made ni, shiryō o matomete oite kudasai.', 'Please put the materials together by next week.');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
          a.flash('jpmt-m2-t0 jpmt-m2-t1', 'shake');
        }, wait: 4000 },
        { line: N.at('c'), say: 'Start with a <b>cushion</b>: すみません、確認させていただきたいのですが (“excuse me, may I check something?”).', run: function (a) {
          base(a); tags(a, []);
          a.text('jpmt-m2-st', jp('クッション言葉', 'kusshon kotoba', 'cushion words'));
          q(a, 'al', 'blue', 'すみません、確認させていただきたいのですが…', 'Sumimasen, kakunin sasete itadakitai no desu ga…', 'Excuse me, may I check something?');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 3800 },
        { line: N.at('q1'), say: '<b>Pin a word</b>: quote it with 「〜」というのは and offer your guess. A yes or no answer is easy for them.', run: function (a) {
          base(a); tags(a, []);
          a.text('jpmt-m2-st', jp('言葉を確かめる', 'kotoba o tashikameru', 'pin a word'));
          q(a, 'al', 'blue', '「来週まで」というのは、金曜日まででしょうか。', '“Raishū made” to iu no wa, kin’yōbi made deshō ka.', 'By “next week”, do you mean by Friday?');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 4000 },
        { line: N.at('q1'), say: 'One clear answer, and the first unclear part turns <b>green</b>.', run: function (a) {
          base(a); tags(a, [0]);
          a.text('jpmt-m2-st', jp('言葉を確かめる', 'kotoba o tashikameru', 'pin a word'));
          q(a, 'sa', 'green', 'はい、金曜の17時までにお願いします。', 'Hai, kin’yō no jūshichi-ji made ni onegai shimasu.', 'Yes, by 5 p.m. on Friday, please.');
          K.mood(a, 'jpmt-m2-al', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
          a.flash('jpmt-m2-t0');
        }, wait: 3800 },
        { line: N.at('q4'), say: '<b>Ask for an example</b> when a word is broad. 例えば (tatoeba) means “for example”.', run: function (a) {
          base(a); tags(a, [0]);
          a.text('jpmt-m2-st', jp('例を聞く', 'rei o kiku', 'ask for an example'));
          q(a, 'al', 'blue', '資料は、例えばどのような形でしょうか。', 'Shiryō wa, tatoeba dono yō na katachi deshō ka.', 'What form should the materials take, for example?');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 3800 },
        { line: N.at('q3'), say: 'Did not catch the answer? Ask again, no shame: <b>恐れ入りますが、もう一度お願いできますか</b>.', run: function (a) {
          base(a); tags(a, [0]);
          a.text('jpmt-m2-st', jp('聞き返す', 'kikikaesu', 'ask again'));
          q(a, 'al', 'blue', '恐れ入りますが、もう一度お願いできますか。', 'Osoreirimasu ga, mō ichido onegai dekimasu ka.', 'I am sorry, could you say that once more?');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 3800 },
        { line: N.at('q2'), say: '<b>Check your understanding</b> by saying it back. 〜という理解でよろしいでしょうか means “is it right that I understand ~?”', run: function (a) {
          base(a); tags(a, [0, 1]);
          a.text('jpmt-m2-st', jp('理解を確認', 'rikai o kakunin', 'check understanding'));
          q(a, 'al', 'blue', '売上の表を3枚、金曜17時まで、という理解でよろしいでしょうか。', 'Uriage no hyō o san-mai, kin’yō jūshichi-ji made, to iu rikai de yoroshii deshō ka.', 'So: three pages of sales tables by Friday 5 p.m. Is that right?');
          K.mood(a, 'jpmt-m2-sa', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
          a.flash('jpmt-m2-t1');
        }, wait: 4400 },
        { line: N.at('l', 'l1'), say: 'In Japanese, <b>softer usually means longer</b>. The same question at four levels: pick the level that fits the person.', run: function (a) {
          base(a); tags(a, [0, 1]);
          a.text('jpmt-m2-st', jp('丁寧さ', 'teinei-sa', 'politeness'));
          LAD.forEach(function (l, k) { a.rm('jpmt-m2-l' + k, 'jpmt-on'); a.later(250 + k * 350, function () { a.add('jpmt-m2-l' + k, 'jpmt-on'); }); });
          K.paint(a, sc.all, 'jpmt-m2-st jpmt-m2-ld');
        }, wait: 4600 },
        { line: N.at('t1'), say: 'Both parts are now clear. Two short questions saved a weekend of guessing. <b>Ask before you work</b>, not after.', run: function (a) {
          base(a); tags(a, [0, 1]);
          a.text('jpmt-m2-st', jp('質問', 'shitsumon', 'asking'));
          K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m2-moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Summarising decisions ======================= */
  (function () {
    /* points raised in the discussion: [text, kind] kind: d decided, o open, a action */
    var PTS = [
      ['Launch the app in two steps', 'd'],
      ['Keep the old login for 3 months', 'd'],
      ['Price of the premium plan?', 'o'],
      ['Hayashi: update the test plan', 'a'],
      ['Mori: ask the designer for icons', 'a'],
      ['Alex: draft the user notice', 'a']
    ];
    var COUNT = function (k) { return PTS.filter(function (p) { return p[1] === k; }).length; };
    var ND = COUNT('d'), NO = COUNT('o'), NA = COUNT('a');
    if (PTS.length !== 6 || ND !== 2 || NO !== 1 || NA !== 3) throw new Error('summarising: data drifted');
    /* action items: [who, what (jp), reading, what (en), due] */
    var ACT = [
      ['林 Hayashi', 'テスト計画の更新', 'tesuto keikaku no kōshin', 'update the test plan', '1/20'],
      ['森 Mori', 'アイコンの依頼', 'aikon no irai', 'ask for the icons', '1/21'],
      ['Alex', 'お知らせ文の作成', 'oshirase-bun no sakusei', 'draft the user notice', '1/22']
    ];
    if (ACT.length !== NA) throw new Error('summarising: action items drifted');
    var N = K.notes([
      ['h', '# まとめ matome · summarise before you close'],
      ['s', 'Signal: ここまでの内容をまとめます'],
      ['b0', ''],
      ['k', '# Three boxes'],
      ['k1', '決定事項 kettei jikō · decided'],
      ['k2', '継続検討 keizoku kentō · still open'],
      ['k3', '宿題 shukudai · action items: 誰が・何を・いつまでに'],
      ['b1', ''],
      ['a', '# Assign and confirm'],
      ['a1', '〜さん、お願いできますか · can I ask you, ~?'],
      ['a2', '承知しました · understood (I will do it)'],
      ['a3', '認識に相違はありませんか · any difference in understanding?'],
      ['b2', ''],
      ['t', '# Takeaway'],
      ['t1', '- Every action needs who, what and by when']
    ], 'summarising');
    var sc = K.scene();
    var KIND = { d: ['jpmt-m3-bd', 'green'], o: ['jpmt-m3-bo', 'amber'], a: ['jpmt-m3-ba', 'blue'] };
    var html = K.strip(sc, 'jpmt-m3-st', 150, 6, 500) +
      PTS.map(function (p, k) {
        return sc.I('jpmt-m3-n' + k, 30 + (k % 3) * 160, 70 + Math.floor(k / 3) * 70, p[0], { w: 140, cls: 'jpmt-m-note gray' });
      }).join('') +
      sc.I('jpmt-m3-bd', 520, 56, '<div class="hd">決定事項 · decided</div><div class="jpmt-big" id="jpmt-m3-cd"></div>', { w: 260, cls: 'card green' }) +
      sc.I('jpmt-m3-bo', 520, 146, '<div class="hd">継続検討 · still open</div><div class="jpmt-big" id="jpmt-m3-co"></div>', { w: 260, cls: 'card amber' }) +
      sc.I('jpmt-m3-ba', 520, 236, '<div class="hd">宿題 · action items</div><div class="jpmt-big" id="jpmt-m3-ca"></div>', { w: 260, cls: 'card blue' }) +
      sc.I('jpmt-m3-tb', 20, 56, '<div class="hd">宿題 · who · what · by when</div><div class="jpmt-m-grid"><b>誰が who</b><b>何を what</b><b>いつまでに by</b>' +
        ACT.map(function (r, k) {
          return '<span id="jpmt-m3-w' + k + '">' + r[0] + '</span><span>' + jp(r[1], r[2], r[3]) + '</span><span class="jpmt-m-due">' + r[4] + '</span>';
        }).join('') + '</div>', { w: 480, cls: 'card blue' }) +
      K.fig(sc, 'jpmt-m3-al', 40, 320, 'Alex', 'chair today', 'blue') +
      K.fig(sc, 'jpmt-m3-ha', 560, 320, 'Hayashi', 'team', 'gray') +
      K.fig(sc, 'jpmt-m3-mo', 680, 320, 'Mori', 'team', 'gray') +
      K.bub(sc, 'jpmt-m3-bu', 430) +
      K.moral(sc, 'jpmt-m3-moral', 'Every action needs who, what and by when');
    var FIGS = 'jpmt-m3-al jpmt-m3-ha jpmt-m3-mo';
    var NOTES = PTS.map(function (p, k) { return 'jpmt-m3-n' + k; }).join(' ');
    var BOXES = 'jpmt-m3-bd jpmt-m3-bo jpmt-m3-ba';
    /* sorted: notes fly into their box; `upto` = which kinds are sorted */
    var sort = function (a, kinds) {
      var seen = { d: 0, o: 0, a: 0 };
      PTS.forEach(function (p, k) {
        var id = 'jpmt-m3-n' + k, home = [30 + (k % 3) * 160, 70 + Math.floor(k / 3) * 70];
        if (kinds.indexOf(p[1]) >= 0) {
          var bx = { d: [530, 96], o: [530, 186], a: [530, 276] }[p[1]];
          a.move(id, bx[0] + 60 + seen[p[1]] * 18, bx[1] - 4 + seen[p[1]] * 4); K.tone(a, id, KIND[p[1]][1]); a.add(id, 'jpmt-m-small');
          seen[p[1]]++;
        } else { a.move(id, home[0], home[1]); K.tone(a, id, 'gray'); a.rm(id, 'jpmt-m-small'); }
      });
      a.text('jpmt-m3-cd', kinds.indexOf('d') >= 0 ? String(ND) : '');
      a.text('jpmt-m3-co', kinds.indexOf('o') >= 0 ? String(NO) : '');
      a.text('jpmt-m3-ca', kinds.indexOf('a') >= 0 ? String(NA) : '');
    };
    var say = function (a, who, j, r, e, tone) {
      var me = who === 'al';
      K.speak(a, 'jpmt-m3-bu', me ? 30 : 510, me ? 228 : 150, me ? 'bl' : 'br', tone || (me ? 'blue' : 'gray'), jp(j, r, e));
      a.css('jpmt-m3-bu', 'width', me ? '430px' : '270px');
      a.rm(FIGS, 'jpmt-talk'); a.add('jpmt-m3-' + who, 'jpmt-talk');
    };
    var base = function (a) { K.mood(a, FIGS, null); a.rm(FIGS, 'jpmt-talk'); };
    S.push({
      level: 'mid', id: 'summarising', title: 'Summarising Decisions and Action Items', pillar: 'Summary', file: 'summarising.md',
      tag: 'Before the meeting ends, sort everything into <b>decided</b>, <b>still open</b> and <b>action items</b> with who, what and by when.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'After 25 minutes of talk, ' + PTS.length + ' points are on the board. Without a summary, each person leaves with a different list.', run: function (a) {
          base(a); sort(a, '');
          a.text('jpmt-m3-st', jp('まとめ', 'matome', 'summary'));
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + FIGS);
        }, wait: 3800 },
        { line: N.at('s'), say: 'Signal the summary: <b>ここまでの内容をまとめます</b> (“let me sum up what we have so far”).', run: function (a) {
          base(a); sort(a, '');
          a.text('jpmt-m3-st', jp('まとめの合図', 'matome no aizu', 'signal the summary'));
          say(a, 'al', 'それでは、ここまでの内容をまとめます。', 'Sore dewa, koko made no naiyō o matomemasu.', 'Now, let me sum up what we have so far.');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 3800 },
        { line: N.at('k1'), say: '<b>決定事項</b>, the decisions. Count them out loud: 決まったことは二点です (“two things were decided”).', run: function (a) {
          base(a); sort(a, 'd');
          a.text('jpmt-m3-st', jp('決定事項', 'kettei jikō', 'decided'));
          say(a, 'al', '決まったことは二点です。', 'Kimatta koto wa niten desu.', 'Two things were decided.');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4000 },
        { line: N.at('k2'), say: '<b>継続検討</b>, still open. Say it plainly so it does not get lost: こちらは次回、継続して検討します.', run: function (a) {
          base(a); sort(a, 'do');
          a.text('jpmt-m3-st', jp('継続検討', 'keizoku kentō', 'still open'));
          say(a, 'al', '料金については、次回、継続して検討します。', 'Ryōkin ni tsuite wa, jikai, keizoku shite kentō shimasu.', 'We will keep discussing the price next time.');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4000 },
        { line: N.at('k3'), say: '<b>宿題</b> (shukudai, literally “homework”) is the everyday word for action items. ' + NA + ' of them came out of this meeting.', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('宿題', 'shukudai', 'action items'));
          say(a, 'al', '宿題は三つです。', 'Shukudai wa mittsu desu.', 'There are three action items.');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4000 },
        { line: N.at('k3'), say: 'Each action needs <b>誰が・何を・いつまでに</b>: who, what, by when. An item without an owner and a date will not happen.', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('誰が・何を・いつまでに', 'dare ga · nani o · itsu made ni', 'who · what · by when'));
          K.paint(a, sc.all, 'jpmt-m3-st jpmt-m3-tb ' + BOXES);
          ACT.forEach(function (r, k) { a.later(250 + k * 300, function () { a.flash('jpmt-m3-w' + k); }); });
        }, wait: 4400 },
        { line: N.at('a1', 'a2'), say: 'Give each item an owner: <b>林さん、お願いできますか</b>. The owner answers <b>承知しました</b> (“understood”).', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('担当を決める', 'tantō o kimeru', 'assign an owner'));
          say(a, 'ha', '承知しました。20日までに更新します。', 'Shōchi shimashita. Hatsuka made ni kōshin shimasu.', 'Understood. I will update it by the 20th.', 'green');
          K.mood(a, 'jpmt-m3-ha', 'hap');
          K.paint(a, sc.all, 'jpmt-m3-st jpmt-m3-tb ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4200 },
        { line: N.at('a3'), say: 'Last, check that everyone has the <b>same picture</b>: 認識に相違はありませんか (“is there any difference in how we see it?”).', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('認識合わせ', 'ninshiki awase', 'aligning understanding'));
          say(a, 'al', '以上の内容で、認識に相違はありませんか。', 'Ijō no naiyō de, ninshiki ni sōi wa arimasen ka.', 'Is there any difference in how we each understand this?');
          K.mood(a, 'jpmt-m3-ha jpmt-m3-mo', 'hap');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4200 },
        { line: N.at('t1'), say: PTS.length + ' points became ' + ND + ' decisions, ' + NO + ' open item and ' + NA + ' actions. <b>Who, what, by when</b> for every action.', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('まとめ', 'matome', 'summary'));
          K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, 'jpmt-m3-st jpmt-m3-tb ' + BOXES + ' jpmt-m3-moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'presenting-update': {
      facts: [['進捗 shinchoku', 'Progress'], ['結論 ketsuron', 'Conclusion, the main point'], ['理由 riyū', 'Reason'],
        ['対策 taisaku', 'Countermeasure'], ['仕様変更 shiyō henkō', 'Change to the specification'], ['PREP法', 'Point, Reason, Example, Point order']],
      pitfalls: ['Starting with the background story: listeners wait two minutes to hear whether you are on track.',
        'Hiding a delay inside the details: say “a little behind” in the first sentence.',
        'Reporting a problem with no plan: add one countermeasure, even a small one.'],
      uses: ['Weekly team meetings and steering meetings with a client.',
        'The same PREP order works in a chat message or a short email to your manager.'],
      interview: [{ q: 'Your project is behind. How do you report it in a meeting?',
        a: 'Conclusion first (where we are and that we are behind), then one reason, the numbers, the countermeasure, and whether the end date changes.' }]
    },
    'asking-questions': {
      facts: [['質問 shitsumon', 'Question'], ['確認 kakunin', 'Checking, confirmation'], ['理解 rikai', 'Understanding'],
        ['恐れ入りますが osoreirimasu ga', 'Sorry to trouble you, but…'], ['例えば tatoeba', 'For example'], ['期限 kigen', 'Deadline']],
      pitfalls: ['Nodding and saying はい when you did not understand: はい often means “I am listening”, not “I agree” or “I understood”.',
        'Asking an open question (いつですか) of a busy senior: offer your guess so they can say yes or no.',
        'Asking the same thing again after the work is done: ask at the start.'],
      uses: ['Taking a task from your manager or a client.',
        'Online meetings with poor sound: もう一度お願いできますか is always acceptable.'],
      interview: [{ q: 'A client gives an instruction you do not fully understand. What do you do?',
        a: 'Thank them, use a cushion phrase, pin the unclear words with my best guess, then say the whole task back and ask 〜という理解でよろしいでしょうか.' }]
    },
    'summarising': {
      facts: [['まとめ matome', 'Summary'], ['決定事項 kettei jikō', 'Decisions'], ['継続検討 keizoku kentō', 'Still to be discussed'],
        ['宿題 shukudai', 'Action item (lit. homework)'], ['承知しました shōchi shimashita', 'Understood (I will do it)'], ['認識 ninshiki', 'Understanding, how you see it']],
      pitfalls: ['Ending on time without a summary: the decisions live only in people’s memories.',
        'Action items owned by “everyone” or “the team”: give each one a single name.',
        'A due date like “soon” (早めに): give a real date.'],
      uses: ['The last five minutes of any meeting you chair.',
        'The summary becomes the body of the 議事録 (minutes) you send afterwards.'],
      interview: [{ q: 'How do you make sure a meeting leads to action?',
        a: 'I summarise decisions, open items and action items before we close, give every action an owner and a date, ask if anyone sees it differently, then send minutes the same day.' }]
    }
  });
})();
