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
      ['P', '結論', 'ketsuron', '結論', 'blue'],
      ['R', '理由', 'riyū', '理由', 'purple'],
      ['E', '具体例', 'gutairei', '具体例', 'amber'],
      ['P', '結論', 'ketsuron', 'もう一度結論', 'blue']
    ];
    var N = K.notes([
      ['h', '# 進捗報告 shinchoku hōkoku · 2 分の報告'],
      ['o', '始め: それでは、進捗をご報告します'],
      ['b0', ''],
      ['p', '# PREP の順番'],
      ['p1', 'P 結論 · 結論から申し上げますと、〜'],
      ['p2', 'R 理由 · 理由は〜ためです'],
      ['p3', 'E 具体例 · 具体的には、〜'],
      ['p4', 'P 結論 · ですので、〜'],
      ['b1', ''],
      ['s', '# つなぎの言葉'],
      ['s1', 'こちらのグラフをご覧ください · このグラフを見てください'],
      ['s2', '次に、対策についてです · 次は対策'],
      ['s3', '以上です。ご質問はありますか · 以上、質問は？'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- 数字が先、理由が次、計画が三番目']
    ], 'presenting-update');
    var sc = K.scene();
    var AUD = 'jpmt-m1-ta jpmt-m1-sa';
    var html = K.strip(sc, 'jpmt-m1-st', 150, 6, 500) +
      PREP.map(function (p, k) {
        return sc.I('jpmt-m1-p' + k, 20 + k * 190, 54, '<b class="jpmt-m-let">' + p[0] + '</b><div>' + jp(p[1], p[2], p[3]) + '</div>', { w: 170, cls: 'card gray jpmt-m-prep' });
      }).join('') +
      sc.I('jpmt-m1-sl', 20, 140, '<div class="hd">アプリ刷新</div>' +
        '<div class="jpmt-m-bar"><i id="jpmt-m1-fill"></i><em id="jpmt-m1-plan" style="left:' + (PLAN / TOTAL * 100) + '%"></em></div>' +
        '<div class="jpmt-m-axis"><span>0</span><span id="jpmt-m1-val"></span><span>' + TOTAL + ' 画面</span></div>' +
        '<div class="jpmt-sm" id="jpmt-m1-note"></div>', { w: 400, cls: 'card blue' }) +
      K.fig(sc, 'jpmt-m1-al', 450, 262, 'Alex', '発表者', 'blue') +
      K.fig(sc, 'jpmt-m1-ta', 590, 262, 'Tanaka', '司会', 'purple') +
      K.fig(sc, 'jpmt-m1-sa', 700, 262, 'Satō', '課長 · 上司', 'green') +
      K.bub(sc, 'jpmt-m1-bu', 410) +
      sc.I('jpmt-m1-sg', 20, 140, '', { w: 400, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-m1-moral', '結論、理由、具体例、結論: 数字を最初に');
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
      level: 'mid', id: 'presenting-update', title: '進捗報告をする', pillar: '発表', file: 'presenting-update.md',
      tag: '<b>PREP</b> の順番で 2 分の報告をしましょう: 結論、理由、具体例、結論。数字を最初に伝えます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('p', 'p1', 'p2', 'p3', 'p4'), say: '分かりやすい報告は <b>PREP</b> に従います: 結論 (point)、理由 (reason)、具体例 (example)、そしてもう一度結論。', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('PREP法', 'PREP-hō', 'PREP 法'));
          K.paint(a, sc.all, BASE);
        }, wait: 3800 },
        { line: N.at('o'), say: '司会から発言を振られました。これから何を話すかを一言で伝えて始めます: <b>進捗をご報告します</b>。', run: function (a) {
          base(a, -1);
          a.text('jpmt-m1-st', jp('開始', 'kaishi', '開始'));
          chart(a, 0, false, '');
          say(a, 'gray', 'それでは、アプリ刷新の進捗をご報告します。', 'Sore dewa, apuri sasshin no shinchoku o go-hōkoku shimasu.', 'では、アプリ刷新の進捗を報告します。');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 3800 },
        { line: N.at('p1'), say: 'まず<b>結論</b>: 数字と、予定どおりかどうか。 ' + DONE + ' / ' + TOTAL + ' 画面は <b>' + PCT + '%</b>.', run: function (a) {
          base(a, 0);
          a.text('jpmt-m1-st', jp('結論', 'ketsuron', '結論'));
          chart(a, DONE, false, '');
          say(a, 'blue', '結論から申し上げますと、進捗は' + PCT + '%で、予定より少し遅れています。', 'Ketsuron kara mōshiagemasu to, shinchoku wa nanajūgo pāsento de, yotei yori sukoshi okurete imasu.', 'まず結論から: 進捗は ' + PCT + '% で、予定より少し遅れています。');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4400 },
        { line: N.at('p2'), say: '<b>理由</b>: 原因を一つ、短く。〜ためです (tame desu) は “〜が原因です” という意味です。', run: function (a) {
          base(a, 1);
          a.text('jpmt-m1-st', jp('理由', 'riyū', '理由'));
          chart(a, DONE, false, '仕様変更: ' + CHANGES);
          say(a, 'purple', '理由は、仕様変更が' + CHANGES + '件あったためです。', 'Riyū wa, shiyō henkō ga ni-ken atta tame desu.', '理由は、仕様変更が ' + CHANGES + ' 件あったことです。');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4200 },
        { line: N.at('p3', 's1'), say: '<b>具体例</b>: 数字の裏づけとなる詳細。予定線は ' + PLAN + '、遅れは ' + BEHIND + ' 画面です。グラフを指しながら: <b>こちらのグラフをご覧ください</b>。', run: function (a) {
          base(a, 2);
          a.text('jpmt-m1-st', jp('具体例', 'gutairei', '具体例'));
          chart(a, DONE, true, '今日の予定: ' + PLAN + ' · 完了: ' + DONE + ' · 遅れ: ' + BEHIND);
          say(a, 'amber', '具体的には、' + TOTAL + '画面のうち' + DONE + '画面が完了しました。予定では' + PLAN + '画面でした。', 'Gutaiteki ni wa, yonjū gamen no uchi sanjū gamen ga kanryō shimashita. Yotei de wa sanjūni gamen deshita.', '具体的には、 ' + DONE + ' / ' + TOTAL + ' 画面が完了しました。予定は ' + PLAN + ' 画面でした。');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
          a.flash('jpmt-m1-plan');
        }, wait: 4600 },
        { line: N.at('s2'), say: '次は<b>対策</b>です。次に、〜についてです で次の話題に移ります。何がうまくいかなかったかだけでなく、何をするかを伝えましょう。', run: function (a) {
          base(a, 2);
          a.text('jpmt-m1-st', jp('対策', 'taisaku', '対策'));
          chart(a, DONE, true, '対策: +' + EXTRA + ' 名をテストに追加（来週）');
          say(a, 'amber', '次に、対策についてです。来週、テストの担当を' + EXTRA + '名増やします。', 'Tsugi ni, taisaku ni tsuite desu. Raishū, tesuto no tantō o ichi-mei fuyashimasu.', '次に対策です。来週、テスト担当を ' + EXTRA + ' 名増やします。');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4200 },
        { line: N.at('p4'), say: '<b>もう一度結論</b>: 覚えてほしいメッセージで終えます。ですので (desu node) は “だから” という意味です。', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('結論', 'ketsuron', 'もう一度結論'));
          chart(a, DONE, true, 'リリース日: 変更なし');
          say(a, 'blue', 'ですので、リリース日に変更はありません。', 'Desu node, rirīsu-bi ni henkō wa arimasen.', 'ですから、リリース日は変わりません。');
          K.mood(a, 'jpmt-m1-sa', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sl jpmt-m1-bu');
        }, wait: 4000 },
        { line: N.at('s1', 's2', 's3'), say: '<b>つなぎの言葉</b>があれば、第二言語でも聞き手はついてこられます: グラフを指し、次の話題を告げ、はっきり締める。', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('つなぎの言葉', 'tsunagi no kotoba', 'つなぎの言葉'));
          a.text('jpmt-m1-sg', '<div class="hd">つなぎの言葉</div>' +
            '<div class="jpmt-row blue"><b>1</b><span>' + jp('こちらのグラフをご覧ください。', 'Kochira no gurafu o goran kudasai.', 'このグラフを見てください。') + '</span></div>' +
            '<div class="jpmt-row amber"><b>2</b><span>' + jp('次に、対策についてです。', 'Tsugi ni, taisaku ni tsuite desu.', '次は対策です。') + '</span></div>' +
            '<div class="jpmt-row green"><b>3</b><span>' + jp('以上です。ご質問はありますか。', 'Ijō desu. Go-shitsumon wa arimasu ka.', '以上です。質問はありますか？') + '</span></div>');
          K.paint(a, sc.all, BASE + ' jpmt-m1-sg');
        }, wait: 4400 },
        { line: N.at('s3', 't1'), say: '<b>以上です。ご質問はありますか</b>で締めます。数字が先、理由が次、計画が三番目: 2 分で、驚きなし。', run: function (a) {
          base(a, 3);
          a.text('jpmt-m1-st', jp('締め', 'shime', '締め'));
          chart(a, DONE, true, '今日の予定: ' + PLAN + ' · 完了: ' + DONE + ' · 遅れ: ' + BEHIND);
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
      ['来週までに', 'raishū made ni', '来週までに', '金曜17時まで', '金曜 17 時まで'],
      ['資料', 'shiryō', '資料', '売上の表3枚', '売上の表 3 枚']
    ];
    /* the politeness ladder: [Japanese, reading, English, level 1-4] */
    var LAD = [
      ['いつですか。', 'Itsu desu ka.', 'いつ？', 1],
      ['いつでしょうか。', 'Itsu deshō ka.', 'いつでしょう？', 2],
      ['いつまでか、確認してもよろしいですか。', 'Itsu made ka, kakunin shite mo yoroshii desu ka.', 'いつまでか確認してもいいですか？', 3],
      ['恐れ入りますが、期限を伺ってもよろしいでしょうか。', 'Osoreirimasu ga, kigen o ukagatte mo yoroshii deshō ka.', '恐縮ですが、期限を伺ってもよいでしょうか？', 4]
    ];
    if (FUZZ.length !== 2 || LAD.some(function (l, k) { return l[3] !== k + 1; })) throw new Error('asking-questions: data drifted');
    var N = K.notes([
      ['h', '# 質問 shitsumon · 始める前に聞く'],
      ['c', 'クッション: すみません、確認させていただきたいのですが'],
      ['b0', ''],
      ['q', '# 4 種類の質問'],
      ['q1', '言葉を確かめる: 「〜」というのは、〜でしょうか'],
      ['q2', '理解を確認する: 〜という理解でよろしいでしょうか'],
      ['q3', '聞き取れなかった: もう一度お願いできますか'],
      ['q4', '例を聞く: 例えば、どのような形でしょうか'],
      ['b1', ''],
      ['l', '# 丁寧なほど長くなる'],
      ['l1', 'でしょうか · よろしいでしょうか · 恐れ入りますが'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- 作業の後ではなく、前に聞く']
    ], 'asking-questions');
    var sc = K.scene();
    var FIGS = 'jpmt-m2-sa jpmt-m2-al';
    var html = K.strip(sc, 'jpmt-m2-st', 150, 6, 500) +
      sc.I('jpmt-m2-rq', 20, 56, '<div class="hd">依頼</div><div class="jpmt-m-req">' +
        '<span class="jpmt-m-fz" id="jpmt-m2-f0">' + FUZZ[0][0] + '</span>、<span class="jpmt-m-fz" id="jpmt-m2-f1">' + FUZZ[1][0] + '</span>をまとめておいてください。</div>' +
        '<span class="jpmt-ro">Raishū made ni, shiryō o matomete oite kudasai.</span><span class="jpmt-en">来週までに資料をまとめておいて。</span>', { w: 470, cls: 'card gray' }) +
      FUZZ.map(function (f, k) {
        return sc.I('jpmt-m2-t' + k, 510, 60 + k * 62, '', { w: 270, cls: 'jpmt-tag red' });
      }).join('') +
      K.fig(sc, 'jpmt-m2-sa', 80, 300, 'Satō', '課長 · 上司', 'green') +
      K.fig(sc, 'jpmt-m2-al', 640, 300, 'Alex', 'あなた', 'blue') +
      K.bub(sc, 'jpmt-m2-bu', 470) +
      sc.I('jpmt-m2-ld', 20, 56, '<div class="hd">同じ質問、4 つのレベル</div>' + LAD.map(function (l, k) {
        return '<div class="jpmt-m-rung" id="jpmt-m2-l' + k + '"><i style="width:' + (l[3] * 25) + '%"></i><span>' + jp(l[0], l[1], l[2]) + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray' }) +
      K.moral(sc, 'jpmt-m2-moral', '作業の後ではなく、前に聞く');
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
      level: 'mid', id: 'asking-questions', title: '質問と確認', pillar: '質問', file: 'asking-questions.md',
      tag: 'はっきりしない依頼をはっきりさせましょう: <b>言葉を確かめ</b>、<b>理解を確認し</b>、丁寧に聞き返します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '上司が手短に依頼をしました。はっきりしない点が二つあります: <b>いつまで</b>なのか、<b>どの</b>資料なのか。', run: function (a) {
          base(a); tags(a, []);
          a.text('jpmt-m2-st', jp('質問', 'shitsumon', '質問'));
          q(a, 'sa', 'green', '来週までに、資料をまとめておいてください。', 'Raishū made ni, shiryō o matomete oite kudasai.', '来週までに資料をまとめておいて。');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
          a.flash('jpmt-m2-t0 jpmt-m2-t1', 'shake');
        }, wait: 4000 },
        { line: N.at('c'), say: '<b>クッション</b>から始めます: すみません、確認させていただきたいのですが (“すみません、確認してもいいですか？”)。', run: function (a) {
          base(a); tags(a, []);
          a.text('jpmt-m2-st', jp('クッション言葉', 'kusshon kotoba', 'クッション言葉'));
          q(a, 'al', 'blue', 'すみません、確認させていただきたいのですが…', 'Sumimasen, kakunin sasete itadakitai no desu ga…', 'すみません、確認してもいいですか？');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 3800 },
        { line: N.at('q1'), say: '<b>言葉を確かめる</b>: 「〜」というのは でその言葉を引用し、自分の推測を添えます。相手は「はい」か「いいえ」で答えやすくなります。', run: function (a) {
          base(a); tags(a, []);
          a.text('jpmt-m2-st', jp('言葉を確かめる', 'kotoba o tashikameru', '言葉を確かめる'));
          q(a, 'al', 'blue', '「来週まで」というのは、金曜日まででしょうか。', '“Raishū made” to iu no wa, kin’yōbi made deshō ka.', '「来週まで」とは、金曜日までという意味ですか？');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 4000 },
        { line: N.at('q1'), say: 'はっきりした答えが一つ返ってきて、一つ目の不明点が<b>緑</b>になります。', run: function (a) {
          base(a); tags(a, [0]);
          a.text('jpmt-m2-st', jp('言葉を確かめる', 'kotoba o tashikameru', '言葉を確かめる'));
          q(a, 'sa', 'green', 'はい、金曜の17時までにお願いします。', 'Hai, kin’yō no jūshichi-ji made ni onegai shimasu.', 'はい、金曜の 17 時までにお願いします。');
          K.mood(a, 'jpmt-m2-al', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
          a.flash('jpmt-m2-t0');
        }, wait: 3800 },
        { line: N.at('q4'), say: '言葉の範囲が広いときは<b>例を聞きます</b>。例えば (tatoeba) は “たとえば” です。', run: function (a) {
          base(a); tags(a, [0]);
          a.text('jpmt-m2-st', jp('例を聞く', 'rei o kiku', '例を聞く'));
          q(a, 'al', 'blue', '資料は、例えばどのような形でしょうか。', 'Shiryō wa, tatoeba dono yō na katachi deshō ka.', '資料は、たとえばどんな形にすればいいですか？');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 3800 },
        { line: N.at('q3'), say: '答えが聞き取れなかった？ 遠慮せずに聞き返しましょう: <b>恐れ入りますが、もう一度お願いできますか</b>。', run: function (a) {
          base(a); tags(a, [0]);
          a.text('jpmt-m2-st', jp('聞き返す', 'kikikaesu', '聞き返す'));
          q(a, 'al', 'blue', '恐れ入りますが、もう一度お願いできますか。', 'Osoreirimasu ga, mō ichido onegai dekimasu ka.', 'すみません、もう一度言っていただけますか？');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
        }, wait: 3800 },
        { line: N.at('q2'), say: '言い直して<b>理解を確認</b>します。〜という理解でよろしいでしょうか は “〜と理解して正しいですか？” という意味です。', run: function (a) {
          base(a); tags(a, [0, 1]);
          a.text('jpmt-m2-st', jp('理解を確認', 'rikai o kakunin', '理解を確認'));
          q(a, 'al', 'blue', '売上の表を3枚、金曜17時まで、という理解でよろしいでしょうか。', 'Uriage no hyō o san-mai, kin’yō jūshichi-ji made, to iu rikai de yoroshii deshō ka.', 'つまり、売上の表 3 枚を金曜 17 時まで。合っていますか？');
          K.mood(a, 'jpmt-m2-sa', 'hap');
          K.paint(a, sc.all, BASE + ' jpmt-m2-bu');
          a.flash('jpmt-m2-t1');
        }, wait: 4400 },
        { line: N.at('l', 'l1'), say: '日本語では、<b>丁寧なほど長くなる</b>のがふつうです。同じ質問を 4 つのレベルで: 相手に合うレベルを選びましょう。', run: function (a) {
          base(a); tags(a, [0, 1]);
          a.text('jpmt-m2-st', jp('丁寧さ', 'teinei-sa', '丁寧さ'));
          LAD.forEach(function (l, k) { a.rm('jpmt-m2-l' + k, 'jpmt-on'); a.later(250 + k * 350, function () { a.add('jpmt-m2-l' + k, 'jpmt-on'); }); });
          K.paint(a, sc.all, 'jpmt-m2-st jpmt-m2-ld');
        }, wait: 4600 },
        { line: N.at('t1'), say: '二つの点がはっきりしました。短い質問二つで、週末に推測で作業せずに済みました。<b>作業の前に聞く</b>、後ではなく。', run: function (a) {
          base(a); tags(a, [0, 1]);
          a.text('jpmt-m2-st', jp('質問', 'shitsumon', '質問'));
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
      ['アプリを 2 段階でリリースする', 'd'],
      ['旧ログインを 3 か月残す', 'd'],
      ['プレミアムプランの価格は？', 'o'],
      ['林: テスト計画を更新', 'a'],
      ['森: デザイナーにアイコンを依頼', 'a'],
      ['アレックス: ユーザー向けのお知らせを作成', 'a']
    ];
    var COUNT = function (k) { return PTS.filter(function (p) { return p[1] === k; }).length; };
    var ND = COUNT('d'), NO = COUNT('o'), NA = COUNT('a');
    if (PTS.length !== 6 || ND !== 2 || NO !== 1 || NA !== 3) throw new Error('summarising: data drifted');
    /* action items: [who, what (jp), reading, what (en), due] */
    var ACT = [
      ['林 Hayashi', 'テスト計画の更新', 'tesuto keikaku no kōshin', 'テスト計画を更新', '1/20'],
      ['森 Mori', 'アイコンの依頼', 'aikon no irai', 'アイコンを依頼', '1/21'],
      ['Alex', 'お知らせ文の作成', 'oshirase-bun no sakusei', 'お知らせ文を作成', '1/22']
    ];
    if (ACT.length !== NA) throw new Error('summarising: action items drifted');
    var N = K.notes([
      ['h', '# まとめ matome · 締める前にまとめる'],
      ['s', '合図: ここまでの内容をまとめます'],
      ['b0', ''],
      ['k', '# 3 つの箱'],
      ['k1', '決定事項 kettei jikō · 決まった'],
      ['k2', '継続検討 keizoku kentō · まだ未決'],
      ['k3', '宿題 shukudai · アクション: 誰が・何を・いつまでに'],
      ['b1', ''],
      ['a', '# 担当を決めて確認する'],
      ['a1', '〜さん、お願いできますか · 〜さん、頼めますか'],
      ['a2', '承知しました · 分かりました（引き受けます）'],
      ['a3', '認識に相違はありませんか · 理解にずれはないか'],
      ['b2', ''],
      ['t', '# まとめ'],
      ['t1', '- すべての宿題に、誰が・何を・いつまでに']
    ], 'summarising');
    var sc = K.scene();
    var KIND = { d: ['jpmt-m3-bd', 'green'], o: ['jpmt-m3-bo', 'amber'], a: ['jpmt-m3-ba', 'blue'] };
    var html = K.strip(sc, 'jpmt-m3-st', 150, 6, 500) +
      PTS.map(function (p, k) {
        return sc.I('jpmt-m3-n' + k, 30 + (k % 3) * 160, 70 + Math.floor(k / 3) * 70, p[0], { w: 140, cls: 'jpmt-m-note gray' });
      }).join('') +
      sc.I('jpmt-m3-bd', 520, 56, '<div class="hd">決定事項</div><div class="jpmt-big" id="jpmt-m3-cd"></div>', { w: 260, cls: 'card green' }) +
      sc.I('jpmt-m3-bo', 520, 146, '<div class="hd">継続検討</div><div class="jpmt-big" id="jpmt-m3-co"></div>', { w: 260, cls: 'card amber' }) +
      sc.I('jpmt-m3-ba', 520, 236, '<div class="hd">宿題</div><div class="jpmt-big" id="jpmt-m3-ca"></div>', { w: 260, cls: 'card blue' }) +
      sc.I('jpmt-m3-tb', 20, 56, '<div class="hd">宿題 · 誰が · 何を · いつまでに</div><div class="jpmt-m-grid"><b>誰が</b><b>何を</b><b>いつまでに</b>' +
        ACT.map(function (r, k) {
          return '<span id="jpmt-m3-w' + k + '">' + r[0] + '</span><span>' + jp(r[1], r[2], r[3]) + '</span><span class="jpmt-m-due">' + r[4] + '</span>';
        }).join('') + '</div>', { w: 480, cls: 'card blue' }) +
      K.fig(sc, 'jpmt-m3-al', 40, 320, 'Alex', '今日の司会', 'blue') +
      K.fig(sc, 'jpmt-m3-ha', 560, 320, 'Hayashi', 'チーム', 'gray') +
      K.fig(sc, 'jpmt-m3-mo', 680, 320, 'Mori', 'チーム', 'gray') +
      K.bub(sc, 'jpmt-m3-bu', 430) +
      K.moral(sc, 'jpmt-m3-moral', 'すべての宿題に、誰が・何を・いつまでに');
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
      level: 'mid', id: 'summarising', title: '決定事項と宿題をまとめる', pillar: 'まとめ', file: 'summarising.md',
      tag: '会議が終わる前に、すべてを<b>決定事項</b>、<b>継続検討</b>、そして誰が・何を・いつまでにの付いた<b>宿題</b>に分けましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: '25 分の話し合いの後、ボードには ' + PTS.length + ' 個の論点があります。まとめがなければ、一人ひとりが違うリストを持って帰ります。', run: function (a) {
          base(a); sort(a, '');
          a.text('jpmt-m3-st', jp('まとめ', 'matome', 'まとめ'));
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + FIGS);
        }, wait: 3800 },
        { line: N.at('s'), say: 'まとめの合図: <b>ここまでの内容をまとめます</b> (“ここまでをまとめましょう”)。', run: function (a) {
          base(a); sort(a, '');
          a.text('jpmt-m3-st', jp('まとめの合図', 'matome no aizu', 'まとめの合図'));
          say(a, 'al', 'それでは、ここまでの内容をまとめます。', 'Sore dewa, koko made no naiyō o matomemasu.', 'では、ここまでの内容をまとめましょう。');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 3800 },
        { line: N.at('k1'), say: '<b>決定事項</b>。数を声に出して数えます: 決まったことは二点です (“決まったことは 2 つ”)。', run: function (a) {
          base(a); sort(a, 'd');
          a.text('jpmt-m3-st', jp('決定事項', 'kettei jikō', '決定'));
          say(a, 'al', '決まったことは二点です。', 'Kimatta koto wa niten desu.', '決まったことは 2 つです。');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4000 },
        { line: N.at('k2'), say: '<b>継続検討</b>、まだ決まっていないこと。忘れられないよう、はっきり言います: こちらは次回、継続して検討します。', run: function (a) {
          base(a); sort(a, 'do');
          a.text('jpmt-m3-st', jp('継続検討', 'keizoku kentō', '継続検討'));
          say(a, 'al', '料金については、次回、継続して検討します。', 'Ryōkin ni tsuite wa, jikai, keizoku shite kentō shimasu.', '価格は次回も引き続き話し合います。');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4000 },
        { line: N.at('k3'), say: '<b>宿題</b> (shukudai, 文字どおりには “homework”) は、アクションアイテムを指す日常的な言葉です。この会議から出た宿題は ' + NA + ' つです。', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('宿題', 'shukudai', '宿題'));
          say(a, 'al', '宿題は三つです。', 'Shukudai wa mittsu desu.', '宿題は 3 つあります。');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4000 },
        { line: N.at('k3'), say: 'それぞれの宿題には<b>誰が・何を・いつまでに</b>が必要です。担当者と期限のない項目は実行されません。', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('誰が・何を・いつまでに', 'dare ga · nani o · itsu made ni', '担当・内容・期限'));
          K.paint(a, sc.all, 'jpmt-m3-st jpmt-m3-tb ' + BOXES);
          ACT.forEach(function (r, k) { a.later(250 + k * 300, function () { a.flash('jpmt-m3-w' + k); }); });
        }, wait: 4400 },
        { line: N.at('a1', 'a2'), say: '各項目に担当者を決めます: <b>林さん、お願いできますか</b>。担当者は<b>承知しました</b>と答えます (“分かりました”)。', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('担当を決める', 'tantō o kimeru', '担当を決める'));
          say(a, 'ha', '承知しました。20日までに更新します。', 'Shōchi shimashita. Hatsuka made ni kōshin shimasu.', '分かりました。20 日までに更新します。', 'green');
          K.mood(a, 'jpmt-m3-ha', 'hap');
          K.paint(a, sc.all, 'jpmt-m3-st jpmt-m3-tb ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4200 },
        { line: N.at('a3'), say: '最後に、全員が<b>同じ認識</b>かを確かめます: 認識に相違はありませんか (“受け止め方に違いはありませんか？”)。', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('認識合わせ', 'ninshiki awase', '認識合わせ'));
          say(a, 'al', '以上の内容で、認識に相違はありませんか。', 'Ijō no naiyō de, ninshiki ni sōi wa arimasen ka.', 'この内容について、皆さんの理解にずれはありませんか？');
          K.mood(a, 'jpmt-m3-ha jpmt-m3-mo', 'hap');
          K.paint(a, sc.all, 'jpmt-m3-st ' + NOTES + ' ' + BOXES + ' ' + FIGS + ' jpmt-m3-bu');
        }, wait: 4200 },
        { line: N.at('t1'), say: PTS.length + ' 個の論点が、決定 ' + ND + ' 件、継続 ' + NO + ' 件、宿題 ' + NA + ' 件になりました。すべての宿題に<b>誰が・何を・いつまでに</b>。', run: function (a) {
          base(a); sort(a, 'doa');
          a.text('jpmt-m3-st', jp('まとめ', 'matome', 'まとめ'));
          K.mood(a, FIGS, 'hap');
          K.paint(a, sc.all, 'jpmt-m3-st jpmt-m3-tb ' + BOXES + ' jpmt-m3-moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'presenting-update': {
      facts: [['進捗 shinchoku', '進捗'], ['結論 ketsuron', '結論、一番伝えたいこと'], ['理由 riyū', '理由'],
        ['対策 taisaku', '対策'], ['仕様変更 shiyō henkō', '仕様の変更'], ['PREP法', '結論・理由・具体例・結論の順番']],
      pitfalls: ['背景の話から始めること。予定どおりかどうか分かるまで、聞き手は 2 分待たされます。',
        '遅れを詳細の中に隠すこと。最初の一文で「少し遅れています」と言いましょう。',
        '計画なしに問題を報告すること。小さなものでいいので対策を一つ加えましょう。'],
      uses: ['週次のチーム会議や、お客様とのステアリング会議。',
        '同じ PREP の順番は、チャットのメッセージや上司への短いメールでも使えます。'],
      interview: [{ q: 'プロジェクトが遅れています。会議でどう報告しますか？',
        a: '結論を先に（現状と遅れていること）、次に理由を一つ、数字、対策、そして最終の日付が変わるかどうかを伝えます。' }]
    },
    'asking-questions': {
      facts: [['質問 shitsumon', '質問'], ['確認 kakunin', '確認すること'], ['理解 rikai', '理解'],
        ['恐れ入りますが osoreirimasu ga', 'お手数ですが…'], ['例えば tatoeba', 'たとえば'], ['期限 kigen', '期限、締め切り']],
      pitfalls: ['分かっていないのにうなずいて はい と言うこと。はい は「同意します」「分かりました」ではなく、「聞いています」の意味であることが多いです。',
        '忙しい目上の人に、自由回答の質問（いつですか）をすること。はい・いいえで答えられるよう推測を添えましょう。',
        '作業が終わった後で同じことを聞き直すこと。最初に聞きましょう。'],
      uses: ['上司やお客様から仕事を受けるとき。',
        '音声の悪いオンライン会議: もう一度お願いできますか はいつでも使えます。'],
      interview: [{ q: 'お客様の指示が完全には理解できません。どうしますか？',
        a: 'お礼を言い、クッション言葉を使い、不明な言葉を自分の推測とともに確かめ、最後に仕事全体を言い直して 〜という理解でよろしいでしょうか と尋ねます。' }]
    },
    'summarising': {
      facts: [['まとめ matome', 'まとめ'], ['決定事項 kettei jikō', '意思決定'], ['継続検討 keizoku kentō', 'まだ話し合う必要があること'],
        ['宿題 shukudai', 'アクションアイテム（文字どおりには「宿題」）'], ['承知しました shōchi shimashita', '分かりました（引き受けます）'], ['認識 ninshiki', '理解、物事の捉え方']],
      pitfalls: ['まとめをせずに時間どおりに終わること。決定事項は人の記憶の中にしか残りません。',
        '「全員」や「チーム」が担当の宿題。必ず一人の名前を付けましょう。',
        '「早めに」のような期限。具体的な日付を決めましょう。'],
      uses: ['自分が司会をするあらゆる会議の最後の 5 分。',
        'まとめは、その後に送る議事録の本文になります。'],
      interview: [{ q: '会議を確実に行動につなげるには、どうしますか？',
        a: '締める前に決定事項、継続検討、宿題をまとめ、すべての宿題に担当者と期限を付け、違う受け止め方の人がいないか確かめ、その日のうちに議事録を送ります。' }]
    }
  });
})();
