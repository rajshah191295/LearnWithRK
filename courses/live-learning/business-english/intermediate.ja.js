/* English for Japanese Speakers track: Intermediate lessons (level 'mid'): purpose-first email,
 * getting your turn in meetings, stand-up updates with the right tense.
 * Uses window.BEN from core.js. Every class and id starts with ben- (CSS: intermediate.css).
 * Every step paints its full end state. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, K = window.BEN;
  if (!K) throw new Error('business-english: core.js must load first');
  var S = [];

  /* ======================= 4. Purpose-first email ======================= */
  /* word-for-word from a Japanese email: [sentence, role label, kind: 0 other, 1 set phrase, 2 the request] */
  var EB = [
    ['Thank you as always for your continued support.', '決まり文句', 1],
    ['My name is Kenta Mori from Hoshino Digital.', '自己紹介', 0],
    ['I am sorry to bother you when you are busy.', '決まり文句', 1],
    ['About the login screen we talked about last week, our team checked the design again.', '背景', 0],
    ['If it is not too much trouble, we would be grateful if you could kindly review the attached file.', '依頼', 2],
    ['Thank you for your kind consideration.', '決まり文句', 1]
  ];
  /* the English email: [sentence, role] */
  var EA = [
    ['Hi Laura,', 'あいさつ'],
    ['Could you review the attached login screen design by Thursday, 14 January?', '依頼'],
    ['We changed it after last week’s call: error messages now appear under each field.', '詳細'],
    ['If anything is unclear, I’m happy to set up a short call.', '手助けの申し出'],
    ['Best regards, Kenta', '署名']
  ];
  var words = function (list) { return list.reduce(function (s, x) { return s + x[0].split(/\s+/).filter(Boolean).length; }, 0); };
  var EB_W = words(EB), EA_W = words(EA);
  if (EB_W !== 66 || EA_W !== 43) throw new Error('be-email: word counts drifted');
  if (new Date(2027, 0, 14).getDay() !== 4) throw new Error('be-email: 14 January 2027 is a Thursday');
  var emCode = [
    '# 英語メールの順序',
    '件名：行動＋日付',
    'Hi Laura,（ファーストネームが普通）',
    '1行目：依頼または目的',
    '次に：短い段落で詳細',
    '結び：手助けを申し出て、署名',
    '',
    '# 英語では役目のない決まり文句',
    'いつもお世話になっております → 省く',
    'お忙しいところ恐縮ですが → 省く',
    'ご検討のほど… → Thanks for your help.',
    '',
    '# 日付',
    'Thursday, 14 January（曜日＋月の名前）',
    '',
    '# まとめ',
    '- 読み手は1行目で依頼が分かる'
  ];
  var EB_IDS = EB.map(function (b, k) { return 'ben-m1-b' + k; });
  var EA_IDS = EA.map(function (b, k) { return 'ben-m1-a' + k; });
  var EM_ALL = ['ben-m1-lh', 'ben-m1-rh', 'ben-m1-sj', 'ben-m1-ct', 'ben-m1-moral'].concat(EB_IDS, EA_IDS);
  var emP = K.painter(EM_ALL);
  var emLeft = function (a, ask, phrases, faded) {
    EB.forEach(function (b, k) {
      var id = EB_IDS[k], t = 'gray';
      if (ask && b[2] === 2) t = 'amber';
      if (phrases && b[2] === 1) t = 'purple';
      K.tone(a, id, t);
      a.rm(id, 'dim');
      if (faded && b[2] !== 2) a.add(id, 'dim');
    });
  };
  var LEFT = 'ben-m1-lh ' + EB_IDS.join(' ');
  var block = function (id, x, y, s, role, tone) {
    return I(id, x, y, '<span class="ben-lb">' + role + '</span><div class="ben-m1-s">' + s + '</div>', { w: 370, cls: 'card ben-m1-bk ' + tone + ' hidden' });
  };
  S.push({
    level: 'mid', id: 'be-email', title: '目的を先に書くメール', pillar: 'メール', file: 'email.md',
    tag: '日本語のメールは依頼に向けて積み上げます。英語のメールは<b>依頼を先に</b>書き、その後に詳細を書きます。',
    code: emCode.join('\n'),
    html: I('ben-m1-lh', 20, 10, '<span class="ben-lb">日本語からの直訳</span>', { w: 370, cls: 'hidden' }) +
      I('ben-m1-rh', 410, 10, '<span class="ben-lb">英語の順序</span>', { w: 370, cls: 'hidden' }) +
      EB.map(function (b, k) { return block(EB_IDS[k], 20, 32 + k * 60, b[0], b[1], 'gray'); }).join('') +
      I('ben-m1-sj', 410, 32, '<span class="ben-lb">件名</span><div class="ben-m1-s"><b>Review by Thu 14 Jan: login screen design</b></div>', { w: 370, cls: 'card blue ben-m1-bk hidden' }) +
      EA.map(function (b, k) { return block(EA_IDS[k], 410, 96 + k * 58, b[0], b[1], k === 1 ? 'green' : 'blue'); }).join('') +
      I('ben-m1-ct', 410, 300, '<div class="ben-m1-cr"><span>修正前</span>' + K.bar('ben-m1-c0') + '<b>66 語</b></div>' +
        '<div class="ben-m1-cr"><span>修正後</span>' + K.bar('ben-m1-c1') + '<b>43 語</b></div>', { w: 370, cls: 'card amber hidden' }) +
      K.moral('ben-m1-moral', '依頼は1行目に、日付と一緒に'),
    steps: [
      { line: [0], say: 'ケンタは日本語のメールを1文ずつ訳しました。どの文も丁寧ですが、要点はどこでしょう？',
        run: function (a) { emP(a, LEFT); emLeft(a, false, false, false); }, wait: 3600 },
      { line: [3], say: '<b>依頼</b>が出てくるのは5文目です。忙しい読み手は冒頭だけ読み、依頼がないので次へ進みます。',
        run: function (a) { emP(a, LEFT); emLeft(a, true, false, false); a.flash('ben-m1-b4'); }, wait: 3800 },
      { line: [7, 8, 9, 10], say: '3つの<b>決まり文句</b>は日本語では役目がありますが、英語では読み手を待たせるだけです。',
        run: function (a) { emP(a, LEFT); emLeft(a, true, true, false); }, wait: 3800 },
      { line: [1], say: '英語の順序で書き直します。<b>件名</b>で、何をいつまでに必要かを伝えます。',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj'); emLeft(a, true, true, false); a.flash('ben-m1-sj'); }, wait: 3400 },
      { line: [2, 3], say: '短いあいさつのあと、<b>1行目に依頼</b>を、はっきりした日付（Thursday, 14 January）と一緒に書きます。',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ben-m1-a0 ben-m1-a1'); emLeft(a, true, true, false); a.spawn('ben-m1-a1', 'ben-m1-b4'); }, wait: 3800 },
      { line: [4, 5], say: '<b>背景</b>は具体的な1点にまとめます。そして、分かりにくい点があれば手伝うと申し出ます。',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ben-m1-a0 ben-m1-a1 ben-m1-a2 ben-m1-a3'); emLeft(a, true, true, false); a.spawn('ben-m1-a2', 'ben-m1-b3'); }, wait: 3800 },
      { line: [5], say: '名前と会社は<b>署名</b>へ移ります。決まり文句は単に省きます。',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ' + EA_IDS.join(' ')); emLeft(a, true, true, true); a.spawn('ben-m1-a4', 'ben-m1-b1'); }, wait: 3600 },
      { line: [15], say: '短くもなります：<b>66 語</b>から<b>43</b>語へ。それでも “Could you …?”、“I’m happy to …” で丁寧さは保たれています。',
        run: function (a) {
          emP(a, LEFT + ' ben-m1-rh ben-m1-sj ben-m1-ct ' + EA_IDS.slice(0, 3).join(' ')); emLeft(a, true, true, true);
          a.css('ben-m1-c0-f', 'width', '100%'); a.css('ben-m1-c1-f', 'width', (100 * EA_W / EB_W).toFixed(1) + '%');
        }, wait: 3600 },
      { line: [12, 13, 15, 16], say: '丁寧さは同じ、順序が新しい：依頼、詳細、申し出、署名。',
        run: function (a) { emP(a, LEFT + ' ben-m1-rh ben-m1-sj ' + EA_IDS.join(' ') + ' ben-m1-moral'); emLeft(a, true, true, true); }, wait: 3200 }
    ]
  });

  /* ======================= 5. Getting your turn in meetings ======================= */
  var MP = [['マイク', 'PM · 米国', 'blue'], ['ローラ', 'デザイン · 英国', 'purple'], ['プリヤ', 'QA · インド', 'amber'], ['ユキ', 'あなた · 東京', 'green']];
  var MX = [60, 260, 470, 700];
  /* talk time in minutes of a 30-minute meeting */
  var TALK0 = [14, 10, 6, 0], TALK1 = [10, 8, 6, 6], MEET = 30;
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  if (sum(TALK0) !== MEET || sum(TALK1) !== MEET) throw new Error('be-meetings: talk time drifted');
  var API_LIMIT = 100, API_NEED = 150;
  if (!(API_NEED > API_LIMIT)) throw new Error('be-meetings: risk data');
  /* the four phrase types Yuki collects */
  var MPH = ['発言の機会を得る', '意味を確認する', '意見＋理由', '話をまとめる'];
  var mtCode = [
    '# 発言の機会を得る',
    'Sorry to jump in, could I add something?',
    'Can I come in here?',
    '# 意味を確認する',
    'Just to check: do you mean A or B?',
    '# 意見＋理由を言う',
    'I see a risk with …, because …',
    'Building on Priya’s point, …',
    '# 話をまとめる',
    'So, to confirm: … by Wednesday.',
    '',
    '# 沈黙はしばしば「賛成」と受け取られる',
    '- 会議の早い段階で一言発言する',
    '# まとめ',
    '- 短いフレーズで発言の番を得る'
  ];
  var MT_FIG = MP.map(function (p, k) { return 'ben-m2-f' + k; });
  var MT_ALL = MT_FIG.concat(['ben-m2-bm', 'ben-m2-by', 'ben-m2-tk', 'ben-m2-ph', 'ben-m2-moral']);
  var mtP = K.painter(MT_ALL);
  var BASE = MT_FIG.join(' ') + ' ben-m2-tk ben-m2-ph';
  var mtTalk = function (a, v) {
    v.forEach(function (m, k) { a.css('ben-m2-t' + k + '-f', 'width', (100 * m / MEET).toFixed(1) + '%'); a.text('ben-m2-v' + k, m + ' 分'); });
  };
  var mtPh = function (a, n) { MPH.forEach(function (p, k) { a.rm('ben-m2-p' + k, 'ben-on'); if (k < n) a.add('ben-m2-p' + k, 'ben-on'); }); };
  var mtMood = function (a, m) { MT_FIG.forEach(function (id, k) { K.mood(a, id, m[k] || ''); }); };
  S.push({
    level: 'mid', id: 'be-meetings', title: '会議で発言の機会をつかむ', pillar: '会議', file: 'meetings.md',
    tag: '英語圏の多くのチームでは<b>沈黙は賛成と受け取られます</b>。4種類の短いフレーズで話に加われます。',
    code: mtCode.join('\n'),
    html: MP.map(function (p, k) { return K.fig(MT_FIG[k], MX[k], 150, p[0], p[1], p[2]); }).join('') +
      K.bub('ben-m2-bm', 30, 30, 400, 'bl', 'blue') +
      K.bub('ben-m2-by', 360, 30, 420, 'br', 'green') +
      I('ben-m2-tk', 20, 262, '<span class="ben-lb">発言時間 · 30分の会議</span>' + MP.map(function (p, k) {
        return '<div class="ben-m2-tr"><span>' + p[0] + '</span><div class="ben-m2-bw ' + p[2] + '">' + K.bar('ben-m2-t' + k) + '</div><b id="ben-m2-v' + k + '"></b></div>';
      }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('ben-m2-ph', 510, 262, '<span class="ben-lb">ユキのフレーズ</span>' + MPH.map(function (p, k) {
        return '<div class="ben-m2-pc" id="ben-m2-p' + k + '">' + (k + 1) + '. ' + p + '</div>';
      }).join(''), { w: 270, cls: 'card green hidden' }) +
      K.moral('ben-m2-moral', '沈黙は中立ではありません。短いフレーズで発言の番をつかみましょう'),
    steps: [
      { line: [11], say: 'マイク、ローラ、プリヤとの30分の通話。ユキには懸念がありますが、静かな間を待っています。その間は来ません：<b>0分</b>。',
        run: function (a) { mtP(a, BASE); mtTalk(a, TALK0); mtPh(a, 0); mtMood(a, []); }, wait: 3800 },
      { line: [11, 12], say: 'マイクは反対がないと判断し、決定します。彼にとって<b>沈黙はイエス</b>であり、「まだ考え中」ではありません。',
        run: function (a) { mtP(a, BASE + ' ben-m2-bm'); mtTalk(a, TALK0); mtPh(a, 0); mtMood(a, ['', '', '', 'sad']);
          a.text('ben-m2-bm', 'Great, no objections. Let’s go with option A.'); }, wait: 3800 },
      { line: [0, 1], say: 'ステップ1：<b>発言の機会を得る</b>。短いおわびと質問は、英語の会議で丁寧かつ普通です。',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 1); mtMood(a, []);
          a.text('ben-m2-by', 'Sorry to jump in. Could I add something?'); }, wait: 3600 },
      { line: [3, 4], say: 'ステップ2：反論する前に<b>意味を確認</b>します。2つの選択肢を示すと答えやすくなります。',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 2); mtMood(a, []);
          a.text('ben-m2-by', 'Just to check: do you mean the public API or the admin screen?'); }, wait: 3600 },
      { line: [5, 6], say: 'ステップ3：数字を使った<b>意見＋理由</b>。API の上限は毎分100回、計画では約150回必要です。',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 3); mtMood(a, []);
          a.text('ben-m2-by', 'I see a risk with option A: the API limit is 100 calls a minute, and we need about 150.'); }, wait: 4000 },
      { line: [7], say: '明確な理由で決定が変わります。誰も失礼とは思いません。<b>役に立つ情報</b>だからです。',
        run: function (a) { mtP(a, BASE + ' ben-m2-bm'); mtTalk(a, TALK0); mtPh(a, 3); mtMood(a, ['hap', '', '', 'hap']);
          a.text('ben-m2-bm', 'Good catch. Let’s run a load test before we decide.'); }, wait: 3600 },
      { line: [8, 9], say: 'ステップ4：<b>話をまとめる</b>。決定事項と自分の行動を、日付つきで繰り返します。',
        run: function (a) { mtP(a, BASE + ' ben-m2-by'); mtTalk(a, TALK0); mtPh(a, 4); mtMood(a, ['hap', '', '', 'hap']);
          a.text('ben-m2-by', 'So, to confirm: we test the limit first, and I’ll share the results by Wednesday.'); }, wait: 3800 },
      { line: [12], say: '次の会議：ユキは<b>30分中6分</b>発言し、チームは間に合ううちにリスクを知ります。',
        run: function (a) { mtP(a, BASE); mtTalk(a, TALK1); mtPh(a, 4); mtMood(a, ['', '', '', 'hap']); a.flash('ben-m2-tk'); }, wait: 3600 },
      { line: [13, 14], say: '長いスピーチは不要です。4種類の短いフレーズで十分に参加できます。',
        run: function (a) { mtP(a, BASE + ' ben-m2-moral'); mtTalk(a, TALK1); mtPh(a, 4); mtMood(a, ['', '', '', 'hap']); }, wait: 3200 }
    ]
  });

  /* ======================= 6. Stand-up updates ======================= */
  var COLS = ['未着手', '進行中', 'レビュー', '完了'];
  /* tickets: [key, title] */
  var TK = [['PAY-141', '返金API'], ['PAY-142', '返金テスト'], ['PAY-143', 'ステージング権限']];
  var TESTS_PASS = 7, TESTS_ALL = 10, PCT = Math.round(100 * TESTS_PASS / TESTS_ALL);
  if (PCT !== 70) throw new Error('be-standup: progress drifted');
  var suCode = [
    '# 3つの部分、約1分',
    '昨日：I finished …（過去形）',
    '今日：I’m writing …（進行中）',
    '予定：I’m going to … by 3 p.m.',
    'ブロッカー：I still haven’t got …',
    '',
    '# よくある間違い',
    'I have finished it yesterday → I finished it yesterday',
    'I will do it → I’m going to do it（予定）',
    '',
    '# 数字と見積もり',
    '7 of 10 tests pass → about 70% done',
    'by end of day (EOD) · roughly · about',
    '',
    '# まとめ',
    '- 完了・進行中・ブロック：それぞれ1つの時制'
  ];
  var TK_IDS = TK.map(function (t, k) { return 'ben-m3-k' + k; });
  var COL_IDS = COLS.map(function (c, k) { return 'ben-m3-c' + k; });
  var SU_ALL = TK_IDS.concat(COL_IDS, ['ben-m3-sn', 'ben-m3-er', 'ben-m3-pg', 'ben-m3-fu', 'ben-m3-moral']);
  var suP = K.painter(SU_ALL);
  var BOARD = COL_IDS.concat(TK_IDS).join(' ');
  /* place: list of [col, slot, tone] per ticket */
  var suPlace = function (a, place) {
    place.forEach(function (p, k) { a.move(TK_IDS[k], 28 + p[0] * 192, 52 + p[1] * 48); K.tone(a, TK_IDS[k], p[2]); });
  };
  var suSay = function (a, part, en, ja, tense, t) {
    a.text('ben-m3-sp', part); a.text('ben-m3-se', en); a.text('ben-m3-sj', ja); a.text('ben-m3-st', tense); K.tone(a, 'ben-m3-sn', t);
  };
  var P0 = [[1, 0, 'blue'], [0, 0, 'gray'], [0, 1, 'gray']];
  var P1 = [[3, 0, 'green'], [0, 0, 'gray'], [0, 1, 'gray']];
  var P2 = [[3, 0, 'green'], [1, 0, 'blue'], [0, 0, 'gray']];
  var P3 = [[3, 0, 'green'], [1, 0, 'blue'], [1, 1, 'red']];
  S.push({
    level: 'mid', id: 'be-standup', title: '正しい時制で伝えるスタンドアップ', pillar: '進捗報告', file: 'standup.md',
    tag: 'スタンドアップの報告には3つの部分があり、それぞれに時制があります：<b>finished</b>、<b>I’m doing</b>、<b>I’m going to</b>、<b>still haven’t</b>。',
    code: suCode.join('\n'),
    html: COLS.map(function (c, k) {
      return I(COL_IDS[k], 20 + k * 192, 12, '<div class="hd">' + c + '</div>', { w: 176, h: 186, cls: 'card gray ben-m3-col hidden' });
    }).join('') +
      TK.map(function (t, k) { return I(TK_IDS[k], 28, 52 + k * 48, '<b>' + t[0] + '</b> ' + t[1], { w: 160, cls: 'card ben-m3-tk gray hidden' }); }).join('') +
      I('ben-m3-sn', 20, 214, '<span class="ben-lb" id="ben-m3-sp"></span><span class="ben-en" id="ben-m3-se"></span><span class="ben-ja" id="ben-m3-sj"></span>' +
        '<div class="ben-m3-tn" id="ben-m3-st"></div>', { w: 560, cls: 'card gray hidden' }) +
      I('ben-m3-er', 20, 214, '<span class="ben-lb">よくある間違い</span>' +
        '<div class="ben-row"><i>✗</i><span class="ben-no">I have finished it yesterday.</span></div>' +
        '<div class="ben-row"><i>✓</i><span class="ben-yes">I finished it yesterday.</span></div>' +
        '<div class="ben-row"><i>✓</i><span class="ben-yes">I’ve finished it.（時を表す語なし）</span></div>', { w: 560, cls: 'card red hidden' }) +
      I('ben-m3-pg', 600, 214, '<span class="ben-lb">通過したテスト</span><div class="ben-count">7 / 10</div>' + K.bar('ben-m3-pg') +
        '<div class="ben-small">“about 70% done”</div>', { w: 180, cls: 'card blue hidden' }) +
      I('ben-m3-fu', 20, 214, '<span class="ben-lb">ユキの報告 · 約45秒</span>' +
        '<div class="ben-m3-fl">Yesterday I finished the refund API.</div>' +
        '<div class="ben-m3-fl">Today I’m writing the tests. About 70% pass, and I’m going to open a pull request by 3 p.m.</div>' +
        '<div class="ben-m3-fl">I’m blocked on staging: I still haven’t got access. Could someone from Ops help after this?</div>', { w: 560, cls: 'card green hidden' }) +
      K.moral('ben-m3-moral', '完了・進行中・ブロック：それぞれに明確な時制を1つ'),
    steps: [
      { line: [0], say: 'デイリースタンドアップは約15分なので、1人あたり約1分です：<b>昨日、今日、ブロッカー</b>。',
        run: function (a) { suP(a, BOARD); suPlace(a, P0); }, wait: 3600 },
      { line: [1], say: '時を表す語（<b>yesterday</b>）がある完了した仕事は<b>過去形</b>を使います。',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P1);
          suSay(a, '昨日', 'Yesterday I finished the refund API.', '昨日、返金APIを完成させました。', '過去形 · 完了、時を表す語あり', 'green'); }, wait: 3600 },
      { line: [6, 7], say: '最もよくある間違い：<b>have finished</b> と <b>yesterday</b> の組み合わせ。終わった時点を言うなら過去形です。',
        run: function (a) { suP(a, BOARD + ' ben-m3-er'); suPlace(a, P1); a.flash('ben-m3-er'); }, wait: 3800 },
      { line: [2], say: '今進んでいる仕事は<b>現在進行形</b>：I’m writing、I’m testing、I’m fixing。',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P2);
          suSay(a, '今日', 'Today I’m writing the tests for the refund API.', '今日は返金APIのテストを書いています。', '現在進行形 · 今起きていること', 'blue'); }, wait: 3600 },
      { line: [3, 8], say: 'すでに決めた予定には<b>going to</b>を使います。時刻を添えると、周りも予定を立てられます。',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P2);
          suSay(a, '予定', 'I’m going to open a pull request by 3 p.m.', '午後3時までにプルリクエストを出す予定です。', 'going to · すでに決めた予定', 'blue'); }, wait: 3600 },
      { line: [4], say: 'ブロッカーは<b>はっきり</b>伝え、名前を挙げて助けを求めます。<b>Still haven’t</b> は「まだで、待っている」という意味です。',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn'); suPlace(a, P3);
          suSay(a, 'ブロッカー', 'I’m blocked: I still haven’t got access to staging. Could someone from Ops help?', 'ステージング環境へのアクセス権がまだなく、作業が止まっています。Opsの方、手伝っていただけますか。', 'still + haven’t · まだ', 'red'); }, wait: 4000 },
      { line: [10, 11, 12], say: '進捗は数字で：10件中7件のテストが通過、つまり<b>about 70%</b>。<b>about</b>や<b>roughly</b>で見積もりだと示せます。',
        run: function (a) { suP(a, BOARD + ' ben-m3-sn ben-m3-pg'); suPlace(a, P3); a.css('ben-m3-pg-f', 'width', PCT + '%');
          suSay(a, '進捗', 'The tests are about 70% done.', 'テストは約70%完了しています。', 'about · roughly · by end of day', 'blue'); }, wait: 3800 },
      { line: [1, 2, 3, 4], say: 'まとめると、報告全体は<b>1分以内</b>です。',
        run: function (a) { suP(a, BOARD + ' ben-m3-fu'); suPlace(a, P3); }, wait: 4000 },
      { line: [14, 15], say: '部分ごとに1つの時制にすると、報告が分かりやすくなります。',
        run: function (a) { suP(a, BOARD + ' ben-m3-fu ben-m3-moral'); suPlace(a, P3); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-email': {
      facts: [['BLUF', '“Bottom line up front”：要点や依頼を最初に書く'], ['件名', '行動と日付を書く。例：“Review by Thu 14 Jan: …”'],
        ['Best regards', '仕事のメールで使える、無難で中立的な結び'], ['CC / BCC', '写し / 隠し写し：読むべきだが行動は不要な人']],
      pitfalls: ['いつもお世話になっておりますを1行目に訳して書く。', '依頼を最後の段落に隠す。',
        '日付を 1/14 や 14/1 と書く：月の名前を書く。', '無関係な依頼を5つ詰め込んだメール1通。'],
      uses: ['顧客にレビューや承認をお願いする。', '通話後のフォローアップ。決定事項と次の行動を書く。'],
      interview: [{ q: '決定を求めるメールはどう組み立てますか？', a: '件名に行動と日付、1行目で決定を依頼、続けて2〜3点の短い背景、明確な期限、通話の申し出を書きます。' }]
    },
    'be-meetings': {
      facts: [['発言の機会を得る', '発言の番を求めるフレーズ：“Could I add something?”'], ['確認する', '“Just to check: do you mean …?”'],
        ['アクションアイテム', '会議で合意した、担当者と期限のあるタスク'], ['要約', '最後に決定事項を短くまとめること']],
      pitfalls: ['来ない静かな間を待ち続ける。', '分からないのにうなずく：賛成と受け取られる。',
        '会議のあと、個別チャットでだけ懸念を伝える。'],
      uses: ['海外チームとのスプリント計画。', 'その場で決定が下される顧客との通話。'],
      interview: [{ q: '会議で上の立場の同僚に反対です。何と言いますか？', a: '“I see a risk with that: (fact or number). Could we check it before we decide?” 理由と次の一歩があれば、プロらしく伝わります。' }]
    },
    'be-standup': {
      facts: [['Daily Scrum', 'スクラムで、最大15分の毎日のイベント'], ['過去形', '終わった時点のある完了した行動：I fixed it yesterday'],
        ['現在完了形', '今の結果、終わった時点なし：I’ve fixed it'], ['EOD', 'End of day（終業時）。COB（close of business）とも']],
      pitfalls: ['“I have done it yesterday.”', '変わった点ではなく、すべてのチケットを読み上げる。',
        'スプリントの終わりまでブロッカーを隠す。'],
      uses: ['デイリースタンドアップや、チャットでの非同期の報告。', '上司への週次の進捗メール。'],
      interview: [{ q: 'ブロックされているタスクについて1分で報告してください。', a: '“Yesterday I finished X. Today I’m working on Y. I’m blocked on Z: I still haven’t got access. Could someone from Ops help me after this call?”' }]
    }
  });
})();
