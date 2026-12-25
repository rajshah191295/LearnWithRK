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
    '# 面接当日 mensetsu tōjitsu · 面接の日',
    '受付 · 5〜10分前に着き、名前と時間を伝える',
    'ノック · 3回ノックし、「どうぞ」を待つ',
    '入室 · 「失礼いたします」、ドアを閉めて、おじぎ',
    '自己紹介 · 椅子の横で：名前 + 「よろしくお願いいたします」',
    '着席 · 「どうぞおかけください」と言われてから座る',
    '回答 · 顔を上げて、結論から、短く',
    '退室 · 立ってお礼を言い、ドアの前でもう一度おじぎ',
    '',
    '# まとめ · ポイント',
    '▸ 促されるまで待ち、結論から答え、最後にお礼を言う'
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
    level: 'adv', id: 'jjh-manners', title: '面接当日のマナー', pillar: '面接', file: 'mensetsu-manners.md',
    tag: '受付からドアまで：<b>促されるまで待ち</b>、結論から話し、最後に<b>お礼を言います</b>。',
    code: mnCode.join('\n'),
    html:
      I('jjh-mn-rm', 212, 118, '<span class="region-l">面接室 · 面接の部屋</span>', { w: 568, h: 272, cls: 'region hidden' }) +
      I('jjh-mn-dr', 206, 250, '', { w: 14, h: 92, cls: 'jjh-door hidden' }) +
      I('jjh-mn-rc', 20, 350, '受付 · 受付カウンター', { w: 150, h: 34, cls: 'jjh-furn hidden' }) +
      I('jjh-mn-dk', 600, 350, '机 · デスク', { w: 160, h: 34, cls: 'jjh-furn hidden' }) +
      I('jjh-mn-ch', 436, 352, '椅子', { w: 60, h: 32, cls: 'jjh-furn hidden' }) +
      J.fig('jjh-mn-iv', 625, 232, '森 · 森さん', '面接官 · 面接担当', 'purple') +
      J.fig('jjh-mn-cd', MN_P.rc[0], MN_P.rc[1], 'アンナ', '応募者', 'blue') +
      I('jjh-mn-kn', 116, 198, '<span class="jjh-knock">コン・コン・コン</span>', { w: 150, cls: 'hidden' }) +
      I('jjh-mn-tm', 20, 150, MN_ARRIVE[0] + ':' + MN_ARRIVE[1] + ' · ' + mnEarly + '分前', { w: 170, cls: 'jjh-tag green hidden' }) +
      J.bub('jjh-mn-bc', 20, 14, 460, 'bl', 'blue') +
      J.bub('jjh-mn-bi', 492, 14, 288, 'br', 'purple') +
      J.moral('jjh-mn-moral', '促されるまで待ち、結論から答え、最後にお礼を言う'),
    steps: [
      { line: mnAt('# 面接当日', '受付'), say: '<b>5〜10分前</b>に着きます。30分前は早すぎます。受付では名前、時間、用件を伝えます。', run: function (a) {
        mn(a, { at: 'rc', extra: 'jjh-mn-tm', cand: jp('本日14時から面接のお約束をいただいております、リン・アンナと申します。', '', '“I have an interview appointment at 2 p.m. today. My name is Anna Lin.”') });
      }, wait: 4400 },
      { line: mnAt('ノック'), say: 'ドアの前で<b>3回ノック</b>し、「どうぞ」（お入りください）を待ちます。', run: function (a) {
        mn(a, { at: 'out', extra: 'jjh-mn-kn', intv: jp('どうぞ。', 'dōzo', '“Please come in.”') });
      }, wait: 3600 },
      { line: mnAt('入室'), say: '「<b>失礼いたします</b>」と言って入り、ドアの方を向いて閉め、振り返って<b>おじぎ</b>をします。', run: function (a) {
        mn(a, { at: 'ins', bow: true, door: true, cand: jp('失礼いたします。', 'shitsurei itashimasu', '“Excuse me.” (as you enter)') });
      }, wait: 3800 },
      { line: mnAt('自己紹介'), say: '椅子の横まで歩いて立ちます。名前と「<b>よろしくお願いいたします</b>」を言い、おじぎをします。', run: function (a) {
        mn(a, { at: 'side', bow: true, cand: jp('リン・アンナと申します。本日はよろしくお願いいたします。', '', '“My name is Anna Lin. Thank you for meeting me today.”') });
      }, wait: 4200 },
      { line: mnAt('着席'), say: '座るのは促されてから：「<b>どうぞおかけください</b>」。「失礼いたします」と答えて座ります。かばんは足元に置きます。', run: function (a) {
        mn(a, { at: 'seat', sit: true, hap: true, intv: jp('どうぞおかけください。', 'dōzo o-kake kudasai', '“Please have a seat.”'), cand: jp('失礼いたします。', 'shitsurei itashimasu', '“Thank you.” (as you sit)') });
      }, wait: 4200 },
      { line: mnAt('回答'), say: '<b>結論から</b>答え、そのあと理由を話します。短い答えは追加の質問につながり、それは良いことです。', run: function (a) {
        mn(a, { at: 'seat', sit: true, intv: jp('転職を考えた理由を教えてください。', '', '“Why are you thinking of changing jobs?”'), cand: jp('より大きなサービスで性能改善に挑戦したいからです。理由は二つあります。', '', '“Because I want to take on performance work at a bigger service. There are two reasons.”') });
      }, wait: 4600 },
      { line: mnAt('退室'), say: '最後は椅子の横に立ち、「<b>本日はありがとうございました</b>」とお礼を言っておじぎをします。', run: function (a) {
        mn(a, { at: 'side', bow: true, hap: true, cand: jp('本日はありがとうございました。', 'honjitsu wa arigatō gozaimashita', '“Thank you very much for today.”') });
      }, wait: 4000 },
      { line: mnAt('退室'), say: 'ドアの前で振り返り、「失礼いたします」と言って<b>もう一度おじぎ</b>をしてから出ます。面接はドアが閉まるまで続いています。', run: function (a) {
        mn(a, { at: 'ins', bow: true, door: true, cand: jp('失礼いたします。', 'shitsurei itashimasu', '“Excuse me.” (as you leave)') });
      }, wait: 4000 },
      { line: mnAt('# まとめ', '▸'), say: 'まとめ：どの場面でも<b>促されるまで待ち</b>、結論から答え、最後に<b>お礼を言います</b>。', run: function (a) {
        mn(a, { at: 'seat', sit: true, hap: true, extra: 'jjh-mn-moral' });
      }, wait: 3600 }
    ]
  });

  /* ======================= 9. Five questions you will hear ======================= */
  var qsCode = [
    '# よく聞かれる質問 · 準備すべき5つの質問',
    '自己紹介 · 1分：経歴、強み、あいさつ',
    '転職理由 · 辞める理由：前向きに',
    '志望動機 · なぜ当社か（志望動機のレッスン参照）',
    '強み・弱み · 本当の弱み + その対処法',
    '逆質問 · 「何か質問はありますか」：必ず1つ聞く',
    '言い換え · ✗ 「人間関係が悪くて」 → ✓ 「より大きな規模で挑戦したい」',
    '準備 · ✗ 「特にありません」 → ✓ チームや最初の3か月について聞く',
    '',
    '# まとめ · ポイント',
    '▸ 不満はすべて「次にやりたいこと」に言い換える'
  ];
  var qsAt = J.finder(qsCode, 'jjh-questions');
  var QS_K = [['自己紹介', '1分で'], ['転職理由', '辞める理由'], ['志望動機', 'なぜ当社か'], ['強み・弱み', '強み・弱み'], ['逆質問', 'あなたから']];
  /* one-minute self-introduction: [part, seconds, tone] */
  var QS_T = [['経歴', 25, 'blue'], ['強み', 25, 'green'], ['あいさつ', 10, 'purple']];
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
  var QS_RF = '<div class="hd">言い換え · 理由を言い換える</div><div class="jjh-arrow3"><div class="jjh-li jjh-no">✗ 人間関係が悪くて… <span class="jjh-sm">“people at work are difficult”</span></div><span>→</span>' +
    '<div class="jjh-li jjh-yes">✓ より大きな規模で挑戦したい <span class="jjh-sm">“I want a bigger challenge”</span></div></div>';
  S.push({
    level: 'adv', id: 'jjh-questions', title: '必ず聞かれる5つの質問', pillar: '面接', file: 'yoku-kikareru.md',
    tag: '5つの答えを準備します：<b>自己紹介</b>、転職理由、志望動機、強み・弱み、そして<b>自分からの質問</b>。',
    code: qsCode.join('\n'),
    html:
      I('jjh-qs-ks', 20, 12, '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">' + QS_K.map(function (k, i) {
        return '<div class="jjh-qk" id="jjh-qs-k' + i + '">' + k[0] + '<small>' + k[1] + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jjh-qs-md', 20, 70, '', { w: 760, cls: 'card gray hidden' }) +
      J.fig('jjh-qs-iv', 30, 300, '森 · 森さん', '面接官', 'purple') +
      J.fig('jjh-qs-cd', 660, 300, 'アンナ', '応募者', 'blue') +
      J.bub('jjh-qs-bi', 30, 196, 340, 'bl', 'purple') +
      J.bub('jjh-qs-bc', 390, 196, 390, 'br', 'blue') +
      J.moral('jjh-qs-moral', '不満はすべて「次にやりたいこと」に言い換える'),
    steps: [
      { line: qsAt('# よく聞かれる質問'), say: '日本の面接の多くは、形を変えて<b>5つの質問</b>をします。当日までにそれぞれ準備しましょう。', run: function (a) {
        qs(a, { k: [0, 1, 2, 3, 4] });
      }, wait: 3400 },
      { line: qsAt('自己紹介'), say: J.f('<b>自己紹介</b>は約<b>1分</b>：経歴（{0}秒）、強みを1つ（{1}秒）、締めのあいさつ（{2}秒）。', QS_T[0][1], QS_T[1][1], QS_T[2][1]), run: function (a) {
        qs(a, { k: [0], md: '<div class="hd">約 ' + qsSec + ' 秒</div><div class="jjh-seg">' + QS_T.map(function (t) {
          return '<div class="' + t[2] + '" style="width:' + (t[1] / qsSec * 100) + '%;background:color-mix(in srgb,var(--c) 35%,var(--card))">' + t[0] + ' · ' + t[1] + '秒</div>';
        }).join('') + '</div>',
        intv: jp('簡単に自己紹介をお願いします。', '', '“Please introduce yourself briefly.”'),
        cand: jp('リン・アンナと申します。Webエンジニアとして7年、予約システムを担当してきました。', '', '“I am Anna Lin. I have worked on booking systems as a web engineer for 7 years.”') });
      }, wait: 4400 },
      { line: qsAt('転職理由'), say: '<b>転職理由</b>で今の職場の不満を言うと、面接官は「うちのことも不満に思うのでは」と心配します。', run: function (a) {
        qs(a, { k: [1], bad: true, md: '<div class="hd">言い換え · 理由を言い換える</div><div class="jjh-li jjh-no">✗ 人間関係が悪くて… <span class="jjh-sm">“people at work are difficult”</span></div>',
          intv: jp('転職理由を教えてください。', '', '“Why are you changing jobs?”'),
          cand: jp('今の職場は人間関係が悪くて…。', '', '“The people at my workplace are difficult…”') });
      }, wait: 4400 },
      { line: qsAt('言い換え'), say: '<b>次にやりたいこと</b>に言い換えます。同じ事実を前向きに：より大きな挑戦、新しいスキル、はっきりした役割。', run: function (a) {
        qs(a, { k: [1], good: true, md: QS_RF,
          intv: jp('転職理由を教えてください。', '', '“Why are you changing jobs?”'),
          cand: jp('より大きな規模のサービスで、性能改善に挑戦したいと考えています。', '', '“I want to take on performance work at a larger service.”') });
      }, wait: 4400 },
      { line: qsAt('志望動機'), say: '<b>志望動機</b>は前のレッスンの4つの要素で話します：結論、理由、経験、貢献。口に出すときは「御社」です。', run: function (a) {
        qs(a, { k: [2], md: '<div class="hd">志望動機 · 4つの要素</div><div class="row"><span class="chip blue">結論</span><span class="chip purple">理由</span><span class="chip amber">経験</span><span class="chip green">貢献</span></div>',
          intv: jp('当社を志望された理由は何ですか。', '', '“Why did you apply to us?”'),
          cand: jp('御社を志望したのは、…', 'onsha o shibō shita no wa…', '“I applied to your company because…”') });
      }, wait: 4000 },
      { line: qsAt('強み・弱み'), say: '<b>弱み</b>は本当のものを1つ挙げ、<b>どう対処しているか</b>を示します。「ありません」は自己理解がないように聞こえます。', run: function (a) {
        qs(a, { k: [3], md: '<div class="hd">弱み · 弱み + 対処法</div><div class="jjh-li">弱み → 確認しすぎて時間がかかる</div><div class="jjh-li jjh-yes">対処 → 確認項目をリストにして、時間を決めています</div>',
          intv: jp('ご自身の弱みは何ですか。', '', '“What is your weakness?”'),
          cand: jp('細かい点を確認しすぎることです。今は確認項目をリストにして、時間を決めています。', '', '“I check details too much. Now I use a checklist and set a time limit.”') });
      }, wait: 4600 },
      { line: qsAt('逆質問', '準備'), say: '最後に<b>逆質問</b>があります：「何か質問はありますか」。「特にありません」は関心が低いように聞こえます。', run: function (a) {
        qs(a, { k: [4], bad: true, md: '<div class="hd">逆質問 · あなたが聞く番</div><div class="jjh-li jjh-no">✗ 特にありません。 <span class="jjh-sm">“Nothing in particular.”</span></div>',
          intv: jp('最後に、何か質問はありますか。', '', '“Finally, do you have any questions?”'),
          cand: jp('特にありません。', 'toku ni arimasen', '“Nothing in particular.”') });
      }, wait: 4200 },
      { line: qsAt('準備'), say: 'そこで働く自分を想像していることが伝わる質問をします：チームのこと、<b>最初の3か月に期待されること</b>など。', run: function (a) {
        qs(a, { k: [4], good: true, md: '<div class="hd">逆質問 · 良い質問</div><div class="jjh-li jjh-yes">✓ 入社後3か月で期待される役割</div><div class="jjh-li jjh-yes">✓ チームの人数と進め方</div>',
          intv: jp('最後に、何か質問はありますか。', '', '“Finally, do you have any questions?”'),
          cand: jp('入社後3か月で期待される役割を教えていただけますか。', '', '“Could you tell me what you would expect of me in the first 3 months?”') });
      }, wait: 4400 },
      { line: qsAt('# まとめ', '▸'), say: 'まとめ：5つすべてを準備し、答えは短く、<b>不満</b>はすべて<b>次にやりたいこと</b>に言い換えます。', run: function (a) {
        qs(a, { k: [0, 1, 2, 3, 4], good: true, md: QS_RF, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 10. Online interviews and aptitude tests ======================= */
  var olCode = [
    '# Web面接 · オンライン面接',
    '場所 · 静かな部屋、背景は無地の壁',
    '照明 · 光は前から、後ろからではなく',
    'カメラ · 目の高さに。話すときはレンズを見る',
    '接続 · 10分前にテスト、5分前に入室',
    'トラブル · 「音声が途切れてしまったようです」',
    '# 適性検査 tekisei kensa · 適性検査',
    'SPIなど · 言語（ことば）+ 非言語（数字）+ 性格',
    '練習 · 形式に慣れる。性格検査は正直に',
    '',
    '# まとめ · ポイント',
    '▸ 画面を面接室と同じように扱い、テストの形式を練習する'
  ];
  var olAt = J.finder(olCode, 'jjh-online');
  var OL_START = 14 * 60;
  var OL_T = [[-10, 'カメラと音声をテスト'], [-5, 'ミーティングに入室'], [0, '面接開始']];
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
    level: 'adv', id: 'jjh-online', title: 'オンライン面接と適性検査', pillar: '面接', file: 'web-mensetsu.md',
    tag: '<b>Web面接</b>も対面の面接と同じように見られます。また多くの企業が SPI などの<b>適性検査</b>を行います。',
    code: olCode.join('\n'),
    html:
      I('jjh-ol-lp', 20, 16, '<div class="jjh-wall"></div><div class="jjh-mess" id="jjh-ol-ms">' +
        '<i style="left:24px;top:20px;width:60px;height:44px;background:#f87171"></i><i style="left:300px;top:30px;width:50px;height:70px;background:#60a5fa"></i>' +
        '<i style="left:40px;top:120px;width:36px;height:90px;background:#fbbf24"></i><i style="left:310px;top:140px;width:44px;height:40px;background:#a78bfa"></i></div>' +
        '<span class="jjh-lamp" id="jjh-ol-lm"></span><span class="jjh-cam"></span><div class="jjh-me" id="jjh-ol-me">' + J.FIG + '</div>', { w: 400, h: 250, cls: 'jjh-lap jjh-fig blue hidden' }) +
      I('jjh-ol-ex', 440, 16, '', { w: 340, cls: 'card blue hidden' }) +
      I('jjh-ol-tl', 20, 286, '<div class="hd">開始 ' + olClock(0) + '</div><div class="jjh-tl">' + OL_T.map(function (t, k) {
        return '<div class="jjh-tp ' + ['amber', 'blue', 'green'][k] + '" style="left:' + (10 + k * 40) + '%"><b>' + olClock(t[0]) + '</b><br>' + t[1] + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      J.bub('jjh-ol-bu', 20, 290, 760, 'bl', 'amber') +
      I('jjh-ol-ts', 20, 16, '<div class="hd">適性検査 · 例：SPI</div><div class="jjh-blk3">' +
        '<div class="blue">' + jp('言語', 'gengo', '言語：語彙、読解') + '</div>' +
        '<div class="amber">' + jp('非言語', 'hi-gengo', '数字：割合、表') + '</div>' +
        '<div class="purple">' + jp('性格', 'seikaku', '性格についての質問') + '</div></div>' +
        '<div class="jjh-sm" style="margin-top:8px">企業によって、テストセンターで、または自宅でWeb受検</div>', { w: 400, cls: 'card gray hidden' }) +
      J.moral('jjh-ol-moral', '画面を面接室と同じように扱い、テストの形式を練習する'),
    steps: [
      { line: olAt('# Web面接'), say: '<b>Web面接</b>では、自分で整えられる3つがカメラに映ります：<b>背景</b>、<b>光</b>、<b>角度</b>。ここでは3つとも良くありません。', run: function (a) {
        olSet(a, { mess: true, back: true, low: true });
        olEx(a, 'カメラに映るもの', '<div class="jjh-li jjh-no">✗ ごちゃごちゃした背景</div><div class="jjh-li jjh-no">✗ 後ろに照明：顔が暗い</div><div class="jjh-li jjh-no">✗ カメラが低い：見下ろす角度</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 4200 },
      { line: olAt('場所'), say: '<b>静かな部屋</b>を選び、背景は<b>無地の壁</b>にします。家族に時間を伝え、誰も入ってこないようにします。', run: function (a) {
        olSet(a, { back: true, low: true });
        olEx(a, '場所 · 場所選び', '<div class="jjh-li jjh-yes">✓ 無地の壁</div><div class="jjh-li jjh-no">✗ 後ろに照明：顔が暗い</div><div class="jjh-li jjh-no">✗ カメラが低い</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 3800 },
      { line: olAt('照明'), say: '光は<b>前</b>から当てます。後ろに窓や照明があると、顔が暗い影になります。', run: function (a) {
        olSet(a, { low: true });
        olEx(a, '照明 · 光', '<div class="jjh-li jjh-yes">✓ 無地の壁</div><div class="jjh-li jjh-yes">✓ 光は前から</div><div class="jjh-li jjh-no">✗ カメラが低い</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 3800 },
      { line: olAt('カメラ'), say: 'カメラを<b>目の高さ</b>まで上げます。話すときは相手の顔ではなく<b>レンズ</b>を見ると、目が合っているように感じてもらえます。', run: function (a) {
        olSet(a, {});
        olEx(a, 'カメラ · 角度', '<div class="jjh-li jjh-yes">✓ 無地の壁</div><div class="jjh-li jjh-yes">✓ 光は前から</div><div class="jjh-li jjh-yes">✓ レンズは目の高さ</div><div class="jjh-li">話す → レンズを見る · 聞く → 相手を見る</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex');
      }, wait: 4000 },
      { line: olAt('接続'), say: J.f('{0} 開始なら、<b>{1}</b> にカメラと音声をテストし、<b>{2}</b> に入室します。オンラインでも遅刻は遅刻です。', olClock(0), olClock(-10), olClock(-5)), run: function (a) {
        olSet(a, {});
        olEx(a, '接続 · 接続', '<div class="jjh-li">指定されたツールを使う（メールのリンク）</div><div class="jjh-li">有線か安定したWi-Fi、スマホはマナーモード</div><div class="jjh-li">表示名はフルネーム</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex jjh-ol-tl');
      }, wait: 4200 },
      { line: olAt('トラブル'), say: '音声が途切れたら、<b>落ち着いてそう伝え</b>、もう一度お願いします。上手に対応できればマイナスではなくプラスです。', run: function (a) {
        olSet(a, {});
        a.text('jjh-ol-bu', jp('申し訳ございません、音声が途切れてしまったようです。もう一度お願いできますでしょうか。', '', '“I am sorry, the sound seems to have cut out. Could you say that again, please?”'));
        olEx(a, 'トラブル · 途切れたら', '<div class="jjh-li">何が起きたかを伝える</div><div class="jjh-li">もう一度お願いする</div><div class="jjh-li">メールにある電話番号を控えておく</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex jjh-ol-bu');
      }, wait: 4400 },
      { line: olAt('# 適性検査', 'SPIなど'), say: '多くの企業は <b>SPI</b> などの<b>適性検査</b>も使います：言語、数字、そして性格の部分です。', run: function (a) {
        olEx(a, '企業が使う理由', '<div class="jjh-li">全員が同じテストを受ける</div><div class="jjh-li">面接の前や途中で行うことが多い</div><div class="jjh-li">時間制限あり：スピードが大事</div>');
        paint(a, OL_ALL, 'jjh-ol-ts jjh-ol-ex');
      }, wait: 4000 },
      { line: olAt('SPIなど', '練習'), say: J.f('数字の問題は<b>時間制限</b>のある中学レベルの数学です：{0}円の商品を{1}%引きで買うと{2}円。形式に<b>慣れて</b>おきましょう。', J.yen(OL_PRICE), OL_OFF, J.yen(olPay)), run: function (a) {
        olEx(a, '非言語 · 例題', jp('定価' + J.yen(OL_PRICE) + '円の商品を' + OL_OFF + '%引きで買うと、いくらですか。', '', '“An item costs ' + J.yen(OL_PRICE) + ' yen. How much is it at ' + OL_OFF + '% off?”') +
          '<div class="jjh-li jjh-yes">' + J.yen(OL_PRICE) + ' × (1 − 0.' + OL_OFF + ') = <b>' + J.yen(olPay) + '円</b></div><div class="jjh-li">性格検査：正直に、毎回同じように答える</div>');
        paint(a, OL_ALL, 'jjh-ol-ts jjh-ol-ex');
      }, wait: 4600 },
      { line: olAt('# まとめ', '▸'), say: 'まとめ：画面は<b>面接室</b>と同じ（背景、光、角度、時間）。本番の前にテストの形式を<b>練習</b>しましょう。', run: function (a) {
        olSet(a, {});
        olEx(a, 'チェックリスト', '<div class="jjh-li jjh-yes">✓ 無地の壁、光は前から</div><div class="jjh-li jjh-yes">✓ レンズは目の高さ</div><div class="jjh-li jjh-yes">✓ 5分前に入室</div><div class="jjh-li jjh-yes">✓ テストを練習済み</div>');
        paint(a, OL_ALL, 'jjh-ol-lp jjh-ol-ex jjh-ol-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-manners': {
      facts: [['失礼いたします', '入室、着席、退室のときに言う'], ['どうぞおかけください', '「お座りください」：これを待つ'],
        ['本日はありがとうございました', '“Thank you for today”'], ['結論から', '結論から話す'],
        ['リクルートスーツ', '新卒は無地の濃い色のスーツ。中途は、私服可と言われない限りきちんとしたビジネスの服装']],
      pitfalls: ['30分前に着いて受付で待つ：着くのは5〜10分前に。', '促される前に座る。',
        'かばんを椅子や机の上に置く：足元に置きます。', '早く気を抜く：面接は建物を出るまで続いています。'],
      uses: ['対面のすべての面接。', '仕事で取引先を訪問するときも同じ流れです。'],
      interview: [{ q: '面接に遅れそうです。どうしますか。', a: '開始時間の前に会社へ電話し、おわびをして、どのくらい遅れるかを伝え、今日このまま会っていただけるかを確認します。' }]
    },
    'jjh-questions': {
      facts: [['自己紹介', '自己紹介、約1分'], ['転職理由', '転職の理由'], ['強み・弱み', '強みと弱み'],
        ['逆質問', '最後に面接官へする質問'], ['言い換え', '言い換え：不満を目標にする']],
      pitfalls: ['人生を全部話す3分の自己紹介。', '辞める理由を上司や同僚のせいにする。',
        '弱みはないと言う。', '一次面接で給与と休日のことだけを聞く。', '逆質問で「特にありません」。'],
      uses: ['答えを書いて準備し、タイマーを使って声に出して練習する。', 'エージェントはこれらの質問で模擬面接をしてくれます。'],
      interview: [{ q: '前職を短期間で辞めた理由は何ですか。', a: '事実を短く、人のせいにせずに伝え、学んだことを話し、新しい仕事が長期的にやりたいことに合う理由を示します。' }]
    },
    'jjh-online': {
      facts: [['Web面接 / オンライン面接', 'オンライン面接'], ['適性検査', '適性検査'], ['SPI', '広く使われている適性検査：言語、非言語、性格'],
        ['テストセンター', 'テストセンターで受検すること'], ['音声が途切れる', '音声が途切れる']],
      pitfalls: ['レンズではなく自分の映像を見る。', '後ろに窓がある。', '画面共有中に通知が出る。',
        '性格検査を「理想の自分」で答え、答えがぶれる。'],
      uses: ['多くの企業で一次面接はオンラインです。', '同じ準備は仕事のオンライン会議でも役立ちます。'],
      interview: [{ q: '面接中に接続が切れました。どうしますか。', a: 'すぐに入り直します。できなければ、案内メールの連絡先に電話かメールをし、おわびをして、どう続けるかを相談します。' }]
    }
  });
})();
