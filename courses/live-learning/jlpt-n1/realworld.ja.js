/* JLPT N1 (original practice) track — Real-world lessons (level 'pro'): a mock grammar set, a mock reading set,
 * and a 16-week N1 study plan.
 * Stage is 800 x 450 px; NOTES panel (lang: 'notes'); steps highlight note lines looked up by text (`at` throws if
 * a line is missing). Every step paints its full end state with paint(), so jumping lands on the same picture.
 * EVERY question, passage and notice here is ORIGINAL practice material written for this site — not taken or adapted
 * from any textbook, past test paper or published book. Unofficial practice in the general style of the N1 level;
 * the test's sections are described only in general terms. People and places are fictional.
 * CSS: realworld.css (prefix jn1-b-) plus the shared jn1-b- styles in advanced.css. */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'jn1-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (a) { return a.reduce(function (s, n) { return s + n; }, 0); };
  var yen = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '円'; };

  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jlpt-n1 ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var X = function (a) {
    return {
      t: function (k, h) { a.text(px(k), h); },
      on: function (k, c, yes) { if (yes) a.add(px(k), P + c); else a.rm(px(k), P + c); },
      tone: function (k, t) { a.rm(px(k), TONES); if (t) a.add(px(k), t); },
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
  };
  var jp = function (j, r, e) {
    return '<span class="jn1-b-jp">' + j + '</span>' + (r ? '<span class="jn1-b-ro">' + r + '</span>' : '') + (e ? '<span class="jn1-b-en">' + e + '</span>' : '');
  };
  var strip = function (k) { return it(k, 110, 10, '', { w: 580, cls: 'jn1-b-strip purple hidden' }); };
  var box = function (k, x, y, w, cls) { return it(k, x, y, '', { w: w, cls: 'jn1-b-box ' + (cls || 'gray') + ' hidden' }); };
  var NUM = ['①', '②', '③', '④', '⑤'];
  /* answer options; marks: null (none) or { a: answer, pick: learner pick or -1, notes: [] } */
  var opts = function (list, marks, col) {
    return '<div class="jn1-b-opts' + (col ? ' jn1-b-col' : '') + '">' + list.map(function (o, k) {
      var st = '';
      if (marks) st = (k === marks.a ? ' jn1-b-ok' : ' jn1-b-no') + (k === marks.pick && k !== marks.a ? ' jn1-b-pick' : '');
      var note = marks && marks.notes ? '<small>' + (k === marks.a ? '✓ ' : '✗ ') + marks.notes[k] + '</small>' : '';
      return '<div class="jn1-b-opt' + st + '"><b>' + (k + 1) + '</b><span>' + o + note + '</span></div>';
    }).join('') + '</div>';
  };

  var S = [];

  /* ======================= 1. Mock grammar set ======================= */
  var mgCode = [
    '# 文法の模擬問題 · 文法（オリジナル）',
    'N1 形式の非公式の練習',
    '',
    '# 形式 1 · 形を選ぶ',
    '最初に文全体を読む',
    '意味と接続の両方を確認する',
    '',
    '# 形式 2 · 文を組み立てる（★）',
    '先に文末を決め、それからペアをつなぐ',
    '並べた順をすべて書き、それから ★ を探す',
    '',
    '# 形式 3 · 文章の中の文法',
    '空欄の前後の文を読む',
    '伝聞（Hearsay）、視点、接続表現',
    '',
    '# セットの後で',
    'ミスを 1 つずつ記録: 意味 / 順序 / 形',
    '- 立ち止まらない：印をつけ、先に進み、後で戻る'
  ];
  var mgAt = finder(mgCode, 'n1-mock-grammar');
  var MG_TYPES = [
    ['文法形式の判断', 'ぶんぽうけいしきのはんだん', '空欄に合う形を選ぶ'],
    ['文の組み立て', 'ぶんのくみたて', '4 つの部分を並べ、★ の部分を答える'],
    ['文章の文法', 'ぶんしょうのぶんぽう', '短い文章の中の空欄']
  ];
  /* items: t type, s stem, g readings, e English, o options, a answer, n notes per option;
   * type 1 (composition) also has ord: the correct order of option indexes (★ is the 3rd slot) */
  var MG = [
    { t: 0, s: '周囲の心配（　）、山本さんは一人で冬の山に出かけていった。', g: '周囲 しゅうい those around · 心配 しんぱい worry',
      e: 'Ignoring the worries of those around them, Yamamoto set off alone into the winter mountains.',
      o: ['をもとに', 'にもまして', 'をよそに', 'をおいて'], a: 2,
      n: ['based on', 'even more than', 'ignoring (others’ worry)', 'other than (X is the only one)'],
      cue: '<b>手がかり</b> · 心配 + それでも出かけた → 周りを無視して行動する → をよそに' },
    { t: 0, s: 'この程度の雨なら、試合を中止する（　）。', g: '程度 ていど degree · 中止 ちゅうし cancel',
      e: 'With rain this light, there is no need to go as far as cancelling the match.',
      o: ['にかたくない', 'までもない', 'にたえない', 'きらいがある'], a: 1,
      n: ['想像・察する が必要', 'no need to go that far', '見る・聞く か感情の語が必要', 'a bad habit'],
      cue: '<b>手がかり</b> · この程度（この程度だけ）→ 必要ない → までもない。間違いの選択肢は、それぞれ前に別の種類の語が必要。' },
    { t: 0, s: '公の場で根拠のない噂を口にするとは、軽率（　）行為だ。', g: '公 おおやけ public · 根拠 こんきょ basis · 噂 うわさ rumour · 軽率 けいそつ careless',
      e: 'To repeat a baseless rumour in public is an extremely careless act.',
      o: ['ならではの', 'いかんの', 'ずくめの', '極まりない'], a: 3,
      n: ['only X could', 'depending on', 'full of (黒ずくめ)', 'な形容詞の語幹 + この上なく'],
      cue: '<b>形 + 意味</b> · 軽率 は な形容詞の語幹 → 軽率極まりない。そして名詞（行為）の直前に置ける。' },
    { t: 1, s: 'どんなに優れた計画も、＿＿ ＿＿ ★ ＿＿ にすぎない。', g: '優れた すぐれた excellent · 絵に描いた餅 えにかいたもち pie in the sky',
      e: 'However good a plan is, unless it is put into action it is nothing but pie in the sky.',
      o: ['限り', '実行に', '絵に描いた餅', '移されない'], ord: [1, 3, 0, 2], a: 0,
      cue: '<b>文末から</b> · 〜にすぎない には名詞が必要 → 絵に描いた餅 を最後に。実行に + 移されない をペアにし、次に 限り（= 〜しない限り）。' },
    { t: 1, s: '今回の事故は、＿＿ ＿＿ ★ ＿＿ ほかならない。', g: '人災 じんさい man-made disaster · 怠る おこたる neglect',
      e: 'This accident is nothing other than a man-made disaster caused by neglecting the safety checks.',
      o: ['人災に', 'ことによる', '安全確認を', '怠った'], ord: [2, 3, 1, 0], a: 1,
      cue: '<b>文末から</b> · 〜にほかならない → 人災に を最後に。安全確認を は動詞 怠った をとり、ことによる がそれを 人災 につなぐ。' },
    { t: 2, s: '駅前の小さな書店が、今月末で閉店することになった。<u>（１）</u>、売り上げの減少に加え、店主の高齢化も理由の一つだという。長年通ってきた常連客（２）、あの店は単なる店ではなく、町の記憶そのものだったに違いない。',
      g: '閉店 へいてん closing · 高齢化 こうれいか ageing · 常連客 じょうれんきゃく regulars',
      e: 'A small bookshop by the station will close at the end of this month. (1), falling sales and the owner’s age are among the reasons. (2) the regulars, the shop was surely the memory of the town itself.',
      o: ['言うまでもなく', '聞くところによると', 'にもかかわらず', 'それどころか'], a: 1,
      n: ['obviously', 'from what I hear', 'despite that', 'far from it'],
      cue: '<b>右を見る</b> · 文が 〜という（伝聞）で終わる → 聞くところによると。' },
    { t: 2, s: '駅前の小さな書店が、今月末で閉店することになった。（１）、売り上げの減少に加え、店主の高齢化も理由の一つだという。長年通ってきた常連客<u>（２）</u>、あの店は単なる店ではなく、町の記憶そのものだったに違いない。',
      g: '閉店 へいてん closing · 高齢化 こうれいか ageing · 常連客 じょうれんきゃく regulars',
      e: 'A small bookshop by the station will close at the end of this month. (1), falling sales and the owner’s age are among the reasons. (2) the regulars, the shop was surely the memory of the town itself.',
      o: ['にしては', 'をめぐって', 'にとって', 'にひきかえ'], a: 2,
      n: ['for (unexpectedly)', 'concerning (a dispute)', 'for / from the view of', 'in contrast to'],
      cue: '<b>視点</b> · 町の記憶そのもの と感じているのは誰？ 常連客 → 常連客にとって。' }
  ];
  /* a learner's (Leo's) answers and the kind of mistake for each miss */
  var MG_PICK = [2, 1, 0, 0, 3, 1, 0];
  var MG_ERR = ['', '', 'meaning', '', 'order', '', 'meaning'];
  var MG_RIGHT = MG.map(function (q, k) { return MG_PICK[k] === q.a ? 1 : 0; });
  var MG_SCORE = sum(MG_RIGHT);
  var MG_ERRN = { meaning: MG_ERR.filter(function (e) { return e === 'meaning'; }).length, order: MG_ERR.filter(function (e) { return e === 'order'; }).length };
  /* composition check: the ★ (3rd slot) of the correct order must be the answer */
  MG.forEach(function (q) { if (q.t === 1 && (q.ord.length !== 4 || q.ord[2] !== q.a)) throw new Error('n1-mock-grammar: star data'); });
  if (MG.length !== 7 || MG_SCORE !== 4 || MG_ERRN.meaning !== 2 || MG_ERRN.order !== 1 ||
      MG_RIGHT.some(function (r, k) { return (r === 0) !== (MG_ERR[k] !== ''); })) throw new Error('n1-mock-grammar: score data');
  var MG_LBL = ['問1', '問2', '問3', '問4', '問5', '問6(1)', '問6(2)'];
  var MG_ALL = ['g-strip', 'g-types', 'g-q', 'g-score', 'g-tally', 'g-tip', 'g-moral'];
  var mgTally = function (x, cur, showRes) {
    range(MG.length).forEach(function (k) {
      x.on('g-t' + k, 'now', k === cur);
      x.on('g-t' + k, 'done', k < cur || cur < 0);
      x.on('g-t' + k, 'ok', !!showRes && MG_RIGHT[k] === 1);
      x.on('g-t' + k, 'bad', !!showRes && MG_RIGHT[k] === 0);
    });
  };
  var mgQ = function (x, k) {
    var q = MG[k], ty = MG_TYPES[q.t];
    var head = '<div class="jn1-b-hd">' + MG_LBL[k] + ' · ' + ty[0] + ' <small>' + ty[2] + '</small></div>';
    var stem = q.s;
    var body;
    if (q.t === 1) {
      var solved = q.ord.map(function (oi, s) { return '<span class="jn1-b-slot' + (s === 2 ? ' jn1-b-star' : '') + '">' + (s === 2 ? '★ ' : '') + q.o[oi] + '</span>'; }).join('');
      var line = stem.replace('＿＿ ＿＿ ★ ＿＿', solved);
      body = jp(stem, q.g, q.e) + opts(q.o, { a: q.a }, false) + '<div class="jn1-b-solved">' + line + '<small>★ = ' + (q.a + 1) + ' ' + q.o[q.a] + '</small></div>';
    } else {
      body = '<span class="jn1-b-jp' + (q.t === 2 ? ' jn1-b-psg' : '') + '">' + stem + '</span><span class="jn1-b-ro">' + q.g + '</span><span class="jn1-b-en">' + q.e + '</span>' +
        opts(q.o, { a: q.a, notes: q.n }, false).replace('jn1-b-opts', 'jn1-b-opts' + (q.t === 2 ? ' jn1-b-row4' : ''));
    }
    x.tone('g-q', ['blue', 'purple', 'amber'][q.t]);
    x.t('g-q', head + body);
  };
  var mgStep = function (k, line, say) {
    return { line: line, say: say, run: function (a) {
      var x = X(a), q = MG[k];
      x.t('g-strip', jp('文法 模擬問題', 'ぶんぽう もぎもんだい', '第 ' + (k + 1) + ' 問 / ' + MG.length));
      mgQ(x, k); mgTally(x, k, false);
      x.t('g-tip', q.cue);
      x.paint(MG_ALL, 'g-strip g-q g-tally g-tip');
    }, wait: 6000 };
  };
  S.push({
    level: 'pro', id: 'n1-mock-grammar', title: '模擬文法セット', pillar: '模擬試験', file: 'mock-grammar.md',
    tag: 'N1 形式のオリジナル文法問題 7 問を 3 つの形式で — 1 問ずつ解き、<b>誤答ノート</b>で採点します。',
    code: mgCode.join('\n'),
    html: strip('g-strip') +
      it('g-types', 24, 62, '<div class="jn1-b-hd">三つの形式 · 3 つの問題形式（一般的な説明）</div><div class="jn1-b-tycol">' + MG_TYPES.map(function (t, k) {
        return '<div class="' + ['blue', 'purple', 'amber'][k] + '"><b>' + (k + 1) + '</b>' + jp(t[0], t[1], t[2]) + '<small>' + ['問1–3', '問4–5', '問6'][k] + '</small></div>';
      }).join('') + '</div>', { w: 752, cls: 'jn1-b-box gray hidden' }) +
      box('g-q', 24, 62, 752) +
      box('g-score', 24, 62, 752, 'green') +
      it('g-tally', 24, 356, MG_LBL.map(function (l, k) { return '<span id="' + P + 'g-t' + k + '">' + l + '</span>'; }).join(''), { w: 752, cls: 'jn1-b-tally hidden' }) +
      it('g-tip', 24, 296, '', { w: 752, cls: 'jn1-b-tip hidden' }) +
      moral('g-moral', '手がかりで解き、ミスを種類別に記録する — 次に何を勉強すべきかは記録が教えてくれる'),
    steps: [
      { line: mgAt('# 文法の模擬問題', '非公式の練習'), say: 'N1 レベルで出会う 3 つの文法形式で作った、<b>7 問</b>のオリジナル模擬問題です。非公式の練習 — 実際の試験の構成や問題数は異なります。', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('文法 模擬問題', 'ぶんぽう もぎもんだい', 'mock grammar set (original)'));
        mgTally(x, -2, false);
        x.t('g-tip', '<b>使い方</b> · 各問で一時停止し、次のステップで解答が出る前に答えましょう。答えをメモしておけば、最後に採点できます。');
        x.paint(MG_ALL, 'g-strip g-types g-tally g-tip');
      }, wait: 5200 },
      mgStep(0, mgAt('最初に文全体を読む'), '問 1：文<b>全体</b>を読みます。周りは心配したが、山本さんはそれでも出かけた — 「無視して」→ <b>をよそに</b>。'),
      mgStep(1, mgAt('意味と接続'), '問 2：3 つの選択肢は前に<b>特定の</b>語が必要です。「中止する」に合うのは <b>までもない</b> だけ — そこまでする必要はない。'),
      mgStep(2, mgAt('意味と接続'), '問 3：軽率 は な形容詞の語幹で、空欄は名詞の前にあります。<b>極まりない</b> は意味にも形にも合います。'),
      mgStep(3, mgAt('先に文末を決め', '並べた順をすべて書き'), '問 4：<b>文末</b>から始めます。〜にすぎない は名詞が必要：絵に描いた餅。次に 実行に + 移されない + 限り。★ は 3 番目 → <b>1 限り</b>。'),
      mgStep(4, mgAt('先に文末を決め', '並べた順をすべて書き'), '問 5：〜にほかならない は 人災に を最後に置きます。安全確認を → 怠った → ことによる。★ → <b>2 ことによる</b>。答える前に必ず全体の順序を書きましょう。'),
      mgStep(5, mgAt('空欄の前後の文を読む', 'Hearsay'), '問 6 (1)：文章中の空欄です。<b>右側</b>を見ましょう：文は 〜という（伝聞）で終わる → <b>聞くところによると</b>。'),
      mgStep(6, mgAt('伝聞（Hearsay）、視点'), '問 6 (2)：「町の記憶」と感じているのは誰の視点？ 常連客 → <b>にとって</b>。'),
      { line: mgAt('ミスを 1 つずつ記録'), say: 'Leo の解答：<b>' + MG_SCORE + ' / ' + MG.length + '</b>。ミスのうち 2 つは <b>meaning</b>（似た形との混同）、1 つは <b>order</b>（順序）でした。この記録が来週の学習を決めます。', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('採点と記録', 'さいてんときろく', 'scoring and the error log'));
        mgTally(x, -1, true);
        x.t('g-score', '<div class="jn1-b-hd">Leo の答え · ある学習者の解答</div><div class="jn1-b-sc jn1-b-sch"><span>問</span><span>正解</span><span>Leo</span><span></span><span>ミスの種類</span></div>' +
          MG.map(function (q, k) {
            var ok = MG_RIGHT[k] === 1;
            return '<div class="jn1-b-sc' + (ok ? '' : ' jn1-b-miss') + '"><span>' + MG_LBL[k] + '</span><span>' + (q.a + 1) + ' ' + q.o[q.a] + '</span><span>' + (MG_PICK[k] + 1) + ' ' + q.o[MG_PICK[k]] + '</span><span>' + (ok ? '✓' : '✗') + '</span><span>' + (MG_ERR[k] || '—') + '</span></div>';
          }).join('') + '<div class="jn1-b-big2">' + MG_SCORE + ' / ' + MG.length + ' <small>meaning ×' + MG_ERRN.meaning + ' · order ×' + MG_ERRN.order + '</small></div>');
        x.paint(MG_ALL, 'g-strip g-score');
      }, wait: 5800 },
      { line: mgAt('- 立ち止まらない'), say: '手順：<b>手がかり</b>で解き、1 問で立ち止まらず、ミスを種類別に記録して、その文型から復習します。', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('文法 模擬問題', 'ぶんぽう もぎもんだい', '手順'));
        mgTally(x, -1, true);
        x.t('g-tip', '<b>Leo の来週</b> · meaning ×' + MG_ERRN.meaning + ' → 似た形のペアを作る（にしては / にとって, ならではの / 極まりない） · order ×' + MG_ERRN.order + ' → 毎日 ★ 問題を 5 問、並べた順をすべて書いて解く。');
        x.paint(MG_ALL, 'g-strip g-types g-tally g-tip g-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 2. Mock reading set ======================= */
  var mrCode = [
    '# 読解の模擬問題 · 読解（オリジナル）',
    'N1 形式の非公式の練習',
    '',
    '# 本文についての設問',
    '設問を本文より先に読む',
    'それ / この / そうした → 直前を見る',
    '主張: 最後の段落、のである',
    '除外: 細部のすり替え、言い過ぎ、',
    '  本文にない',
    '',
    '# 情報を探す（情報検索）',
    '設問が先: 条件をすべて書き出す',
    'お知らせはその条件だけを探して読む',
    '注意書き（※）は 2 回読む',
    '',
    '- 計算を書く。誤答の選択肢も 1 つずつ確認'
  ];
  var mrAt = finder(mrCode, 'n1-mock-reading');
  var MR_P = [
    { t: 'ある製造会社では、十年ほど前から、社員が仕事での失敗を書き込んで共有する「失敗ノート」を作っている。失敗を書いても評価が下がることはなく、むしろ詳しく書いた社員ほど上司から感謝されるという。',
      g: '製造 せいぞう manufacturing · 共有 きょうゆう share · 評価 ひょうか rating',
      e: 'A manufacturer has kept a “failure notebook” for about ten years. Writing in it never lowers your rating; those who write in detail are even thanked.' },
    { t: '導入した当初は、ほとんど書き込みがなかった。失敗を人に知られたくないと思うのは、ごく自然な感情である。そこで会社は、<mark class="jn1-b-ref">まず管理職が自分の失敗を率先して書くことにした</mark>。<mark>それ</mark>をきっかけに、若手社員も少しずつ書くようになり、今では同じ失敗が繰り返されることが目に見えて減ったそうだ。',
      g: '導入 どうにゅう introduce · 当初 とうしょ at first · 率先 そっせん take the lead · 目に見えて めにみえて visibly',
      e: 'At first almost nobody wrote — not wanting others to know is natural. So managers first wrote their own failures. After that, young staff began to write, and repeated mistakes have visibly fallen.' },
    { t: '失敗を隠す組織では、同じ失敗が別の場所で何度も起こる。失敗を責めるのではなく、そこから学べる仕組みを作れるかどうかが、組織の強さを左右する<mark>のである</mark>。',
      g: '隠す かくす hide · 責める せめる blame · 仕組み しくみ system · 左右する さゆうする decide',
      e: 'Where failures are hidden, the same one happens again elsewhere. Whether you can build a way to learn from failure, not blame it, decides an organisation’s strength.' }
  ];
  var MR_Q = [
    { q: '問1「それ」とは何か。', o: ['失敗を人に知られたくないと思うこと', '管理職が自分の失敗を先に書いたこと', '書き込みがほとんどなかったこと', '失敗を書いても評価が下がらないこと'], a: 1,
      n: ['出来事ではなく感情', '直前の文', 'きっかけではなく問題', '第 1 段落から'],
      pr: '…そこで会社は、<mark class="jn1-b-ref">まず管理職が自分の失敗を率先して書くことにした</mark>。<mark>それ</mark>をきっかけに、若手社員も少しずつ書くようになり…' },
    { q: '問2 筆者の考えに最も近いものはどれか。', o: ['失敗した社員は、上司から感謝されるべきだ。', '失敗から学べる仕組みがあるかで、組織の強さが決まる。', '若手社員は管理職より失敗を隠しやすい。', '失敗ノートを作れば、失敗は起こらなくなる。'], a: 1,
      n: ['細部のすり替え（¶1）', '主張（¶3）', '本文にない', '言い過ぎ'],
      pr: '失敗を責めるのではなく、<mark class="jn1-b-ref">そこから学べる仕組みを作れるかどうかが、組織の強さを左右する</mark><mark>のである</mark>。' }
  ];
  /* the notice: rooms (name, capacity, yen per hour) and the rules */
  var MR_ROOMS = [['A 会議室', 10, 800], ['B 会議室', 20, 1200], ['C ホール', 40, 2000]];
  var MR_RULE = { surcharge: 0.2, projector: 500 };
  var MR_ASK = { people: 15, hours: 3, weekend: true, projector: true };
  var mrFits = MR_ROOMS.map(function (r) { return r[1] >= MR_ASK.people; });
  var mrRoom = -1;
  MR_ROOMS.forEach(function (r, k) { if (mrFits[k] && (mrRoom < 0 || r[2] < MR_ROOMS[mrRoom][2])) mrRoom = k; });
  var MR_BASE = MR_ROOMS[mrRoom][2] * MR_ASK.hours;
  var MR_SUR = Math.round(MR_BASE * (1 + MR_RULE.surcharge));
  var MR_TOTAL = MR_SUR + MR_RULE.projector;
  var MR_OPTS = [MR_BASE, MR_BASE + MR_RULE.projector, MR_SUR, MR_TOTAL];
  if (mrRoom !== 1 || MR_BASE !== 3600 || MR_SUR !== 4320 || MR_TOTAL !== 4820 || MR_OPTS.join() !== '3600,4100,4320,4820') throw new Error('n1-mock-reading: notice data');
  var MR_OPT_N = ['週末料金とプロジェクターを忘れた', '週末料金を忘れた', 'プロジェクターを忘れた', '部屋 × 時間 × 1.2 + プロジェクター'];
  var MR_ALL = ['r-strip', 'r-types', 'r-par', 'r-q', 'r-qw', 'r-ad', 'r-iq', 'r-calc', 'r-tip', 'r-moral'];
  var mrPar = function (x, k) {
    x.t('r-par', '<div class="jn1-b-hd">本文 ほんぶん · 段落 ' + (k + 1) + ' / 3</div><div class="jn1-b-pt">' + MR_P[k].t + '</div><div class="jn1-b-gl">' + MR_P[k].g + '</div><div class="jn1-b-en">' + MR_P[k].e + '</div>');
  };
  var mrQ = function (x, k, marks) {
    var q = MR_Q[k];
    x.t('r-qw', '<div class="jn1-b-hd">設問 · 問 ' + (k + 1) + '</div><span class="jn1-b-jp">' + q.q + '</span>' + opts(q.o, marks ? { a: q.a, notes: q.n } : null, false) +
      '<div class="jn1-b-proof"><span class="jn1-b-cap">根拠 こんきょ · 答えを裏づける一文</span><div class="jn1-b-pt">' + q.pr + '</div></div>');
  };
  var mrQs = function (x) {
    x.t('r-q', '<div class="jn1-b-hd">設問 · 先にこれを読む</div>' + MR_Q.map(function (q) { return '<div class="jn1-b-li">' + q.q + '</div>'; }).join('') +
      '<span class="jn1-b-en">Q1 は指示語が何を指すか、Q2 は筆者の考えを問う。</span>');
  };
  var mrStep = function (o) {
    return { line: o.line, say: o.say, run: function (a) {
      var x = X(a);
      x.t('r-strip', jp('読解 模擬問題', 'どっかい もぎもんだい', o.strip));
      mrPar(x, o.p);
      if (o.q < 0) mrQs(x); else mrQ(x, o.q, o.marks);
      x.t('r-tip', o.tip);
      x.paint(MR_ALL, 'r-strip r-tip ' + (o.q < 0 ? 'r-par r-q' : 'r-qw'));
    }, wait: o.wait || 5600 };
  };
  var mrAd = function (x, hl) {
    range(MR_ROOMS.length).forEach(function (k) {
      x.on('r-room' + k, 'ok', !!hl && k === mrRoom);
      x.on('r-room' + k, 'no', !!hl && k !== mrRoom);
    });
  };
  var mrIq = function (x, marks) {
    x.t('r-iq', '<div class="jn1-b-hd">問3 · 情報検索 finding information</div>' +
      '<span class="jn1-b-jp jn1-b-sm">市内の読書サークル（' + MR_ASK.people + '人）が、日曜日の午後に' + MR_ASK.hours + '時間、プロジェクターを使って集まりたい。できるだけ安く利用する場合、料金はいくらか。</span>' +
      '<span class="jn1-b-ro">読書 どくしょ reading · 利用 りよう use</span>' +
      (marks ? '' : '<div class="jn1-b-conds"><i>15人</i><i>日曜</i><i>3時間</i><i>プロジェクター</i><i>できるだけ安く</i></div>') +
      opts(MR_OPTS.map(yen), marks ? { a: 3 } : null, false));
  };
  S.push({
    level: 'pro', id: 'n1-mock-reading', title: '模擬読解セット', pillar: '模擬試験', file: 'mock-reading.md',
    tag: 'オリジナルの文章と 2 つの設問、そして探し読みする<b>お知らせ</b> — 先に設問を読み、すべての答えを本文で裏づけます。',
    code: mrCode.join('\n'),
    html: strip('r-strip') +
      it('r-types', 24, 62, '<div class="jn1-b-hd">読解の主な形 · よく出る問題の種類（一般的な説明）</div>' +
        [['内容理解', 'ないようりかい', '短文・中文・長文：細部と要点'], ['統合理解', 'とうごうりかい', '1 つのテーマについての 2 つの短い文章を比べる'],
         ['主張理解', 'しゅちょうりかい', '意見文：主張を見つける'], ['情報検索', 'じょうほうけんさく', 'お知らせ・表・案内から事実を探す']].map(function (t, k) {
          return '<div class="jn1-b-ty"><b>' + NUM[k] + '</b>' + jp(t[0], t[1], t[2]) + '</div>';
        }).join(''), { w: 752, cls: 'jn1-b-box gray hidden' }) +
      box('r-par', 24, 62, 468, 'blue') + box('r-q', 508, 62, 268, 'purple') + box('r-qw', 24, 62, 752, 'purple') +
      it('r-ad', 24, 62, '<div class="jn1-b-hd">お知らせ · 市民交流センター 会議室のご利用</div>' +
        '<div class="jn1-b-rt jn1-b-rth"><span>部屋 room</span><span>定員 capacity</span><span>1時間 per hour</span></div>' +
        MR_ROOMS.map(function (r, k) { return '<div id="' + P + 'r-room' + k + '" class="jn1-b-rt"><span>' + r[0] + '</span><span>' + r[1] + '名</span><span>' + yen(r[2]) + '</span></div>'; }).join('') +
        '<div class="jn1-b-small">※ 土・日・祝日は、室料が2割増しになります。<br>※ プロジェクター：1回 500円（割増しの対象外）<br>※ 1時間単位でご利用いただけます。</div>' +
        '<span class="jn1-b-ro">室料 しつりょう room fee · 割増し わりまし surcharge · 祝日 しゅくじつ holiday</span>', { w: 440, cls: 'jn1-b-box amber hidden' }) +
      box('r-iq', 480, 62, 296, 'purple') +
      it('r-calc', 24, 304, '', { w: 752, cls: 'jn1-b-calc hidden' }) +
      it('r-tip', 24, 350, '', { w: 752, cls: 'jn1-b-tip hidden' }) +
      moral('r-moral', '先に設問、条件を書き出し、すべての答えを本文で裏づける'),
    steps: [
      { line: mrAt('# 読解の模擬問題', '非公式の練習'), say: 'N1 の読解にはいくつもの問題形式があります。この模擬問題は、2 つの設問がある文章 1 つと、<b>情報検索</b> 1 つです。すべてオリジナルの非公式の練習です。', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('読解 模擬問題', 'どっかい もぎもんだい', 'mock reading set (original)'));
        x.t('r-tip', '<b>時間配分</b> · 本番では、読解は語彙・文法と同じセクションです — そちらを速く終えて、ここに時間を残しましょう。');
        x.paint(MR_ALL, 'r-strip r-types r-tip');
      }, wait: 5200 },
      mrStep({ line: mrAt('設問を本文より先に'), p: 0, q: -1, strip: '設問を先に',
        say: 'まず<b>設問</b>を読みます：Q1 は 「それ」 が何を指すか、Q2 は筆者の考えを問う。続いて第 1 段落で「失敗ノート」が紹介されます。',
        tip: '<b>第 1 段落</b> · 話題：ある会社が失敗を共有しており、書いても評価は下がらない。むしろ … ほど = 「むしろ、〜ほど〜」。' }),
      mrStep({ line: mrAt('それ / この'), p: 1, q: -1, strip: '段落 2 — 指示語',
        say: '第 2 段落に <b>それ</b> があります。指示語はほぼ必ず<b>直前</b>のことを指します — ここでは、管理職が先に自分の失敗を書いたこと。',
        tip: '<b>それをきっかけに</b> · 「それが引き金になって」。直前に何があった？ 管理職が自分の失敗を率先して書くことにした。' }),
      mrStep({ line: mrAt('それ / この'), p: 1, q: 0, marks: true, strip: '設問 1',
        say: 'Q1：選択肢 <b>2</b> が それ の前の文を言い換えています。ほかは感情、それ以前の問題、第 1 段落の細部です。',
        tip: '<b>言い換え</b> · 率先して書く → 先に書いた。きっかけは出来事なので、感情（選択肢 1）は当てはまりません。' }),
      mrStep({ line: mrAt('主張: 最後の段落'), p: 2, q: -1, strip: '段落 3 — 主張',
        say: '第 3 段落は 1 つの会社から<b>すべての組織</b>へと話を広げ、<b>のである</b>で終わります — これが筆者の言いたいことです。',
        tip: '<b>主張</b> · AではなくB：失敗を責めるのではなく、そこから学ぶ。〜かどうかが…を左右する = 〜かどうかが…を決める' }),
      mrStep({ line: mrAt('除外: 細部のすり替え', '  本文にない'), p: 2, q: 1, marks: true, strip: '設問 2',
        say: 'Q2：<b>2</b> が第 3 段落と一致します。選択肢 1 は細部のすり替え、3 は本文にない、4 は<b>言い過ぎ</b> — 本文は「繰り返しが減った」と言っており、失敗がなくなるとは言っていません。',
        tip: '<b>言い過ぎ</b> · 断定の語に注意：必ず · 起こらなくなる · すべて · 決して。本文は 減った と言っており、なくなった とは言っていない。' }),
      { line: mrAt('設問が先: 条件を'), say: '次は<b>情報検索</b>です。先に設問を読み、条件をすべて書き出します：15 人、日曜、3 時間、プロジェクター、できるだけ安く。', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('情報検索', 'じょうほうけんさく', '情報検索 — 条件を先に'));
        mrAd(x, false); mrIq(x, false);
        x.t('r-tip', '<b>条件</b> · どれも効いてきます：人数で部屋が決まり、曜日でルールが適用され、プロジェクターで料金が加わる。');
        x.paint(MR_ALL, 'r-strip r-ad r-iq r-tip');
      }, wait: 5400 },
      { line: mrAt('お知らせはその条件だけを'), say: '表で定員を探します：A は 10 人までなので不可。B と C はどちらも入れます。B のほうが<b>安い</b> → B 室、 ' + yen(MR_ROOMS[mrRoom][2]) + ' / 1 時間。', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('情報検索', 'じょうほうけんさく', '部屋を選ぶ'));
        mrAd(x, true); mrIq(x, false);
        x.t('r-tip', '<b>部屋</b> · A: 10名 < 15 ✗ · B: 20名 ✓ ' + yen(1200) + ' · C: 40名 ✓ ただし ' + yen(2000) + ' → できるだけ安く → B');
        x.paint(MR_ALL, 'r-strip r-ad r-iq r-tip');
      }, wait: 5200 },
      { line: mrAt('注意書き', '- 計算を書く'), say: '次は<b>※</b>のルールです：日曜は室料が 20% 増し、プロジェクターは一律 500 円。 ' + yen(MR_BASE) + ' → ' + yen(MR_SUR) + ' → <b>' + yen(MR_TOTAL) + '</b>.', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('情報検索', 'じょうほうけんさく', '計算'));
        mrAd(x, true); mrIq(x, true);
        x.t('r-calc', '<span>' + yen(1200) + ' × ' + MR_ASK.hours + '時間</span><i>=</i><b>' + yen(MR_BASE) + '</b><i>× 1.2 (日曜)</i><b>' + yen(MR_SUR) + '</b><i>+ ' + yen(MR_RULE.projector) + '</i><b class="jn1-b-fin">' + yen(MR_TOTAL) + '</b>');
        x.t('r-tip', '<b>誤答の選択肢は、どれもルールを 1 つ飛ばしたもの</b> · ' + MR_OPTS.map(function (v, k) { return yen(v) + ': ' + MR_OPT_N[k]; }).join(' · '));
        x.paint(MR_ALL, 'r-strip r-ad r-iq r-calc r-tip');
      }, wait: 6000 },
      { line: mrAt('- 計算を書く'), say: '手順：<b>設問が先</b>、条件を書き出し、すべての答えを本文の一文で裏づける — そして注意書きは 2 回読む。', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('読解 模擬問題', 'どっかい もぎもんだい', '手順'));
        x.t('r-tip', '<b>見直し</b> · それぞれの答えについて、裏づける一文を見つけましょう — 見つからなければ、それは当て推量です。');
        x.paint(MR_ALL, 'r-strip r-types r-tip r-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 3. An N1 study plan ======================= */
  var plCode = [
    '# N1 の学習計画 · 16 週間、週 約 10 時間',
    '第 1 週: 時間を計った模試 → 弱点を見つける',
    '',
    '# 4 つの段階',
    '1–4 基礎固め · 土台づくり',
    '5–10 拡充 · 量を増やす',
    '11–14 実戦 · 時間を計った練習',
    '15–16 仕上げ · 復習と休息',
    '',
    '# 目標（例 — 自分で設定する）',
    '週あたりの新出語: 120 → 100 → 60 → 0',
    '読解: 300 → 450 字/分',
    '本番形式の模試: 第 1, 6, 11, 13, 15 週',
    '',
    '# 毎週',
    '最も弱い分野に最も多くの時間を',
    'ミス記録（Error log）: 何を、なぜ、どう直すか',
    '日曜: 20 分の復習 + 翌週の計画',
    '- 一般的な方法: Learning How to Learn'
  ];
  var plAt = finder(plCode, 'n1-plan');
  /* phases: [jp, reading, en, first week, last week, new words per week, tone] */
  var PL_PH = [
    ['基礎固め', 'きそがため', 'foundations', 1, 4, 120, 'blue'],
    ['拡充', 'かくじゅう', 'build volume', 5, 10, 100, 'purple'],
    ['実戦', 'じっせん', 'timed practice', 11, 14, 60, 'amber'],
    ['仕上げ', 'しあげ', '復習と休息', 15, 16, 0, 'green']
  ];
  var PL_WEEKS = 16, PL_HOURS = 10;
  var plPhaseOf = function (w) { for (var k = 0; k < PL_PH.length; k++) if (w >= PL_PH[k][3] && w <= PL_PH[k][4]) return k; return -1; };
  var PL_NEW = range(PL_WEEKS).map(function (i) { return PL_PH[plPhaseOf(i + 1)][5]; });
  var PL_CUM = []; PL_NEW.reduce(function (s, n) { s += n; PL_CUM.push(s); return s; }, 0);
  var PL_MOCK = [1, 6, 11, 13, 15];
  /* reading speed targets: [week, characters per minute] */
  var PL_SPD = [[1, 300], [4, 330], [8, 380], [12, 420], [16, 450]];
  /* a learner's (Ravi's) week-1 mock, % correct per area, and the weekly hour split */
  var PL_DIAG = [['語彙', 'ごい', 'vocabulary', 68], ['文法', 'ぶんぽう', 'grammar', 55], ['読解', 'どっかい', 'reading', 42], ['聴解', 'ちょうかい', 'listening', 61]];
  var PL_SPLIT = [['読解 reading', 3.5, 'amber'], ['語彙 vocabulary', 2, 'blue'], ['文法', 2, 'purple'], ['聴解 listening', 2, 'green'], ['復習 review', 0.5, 'gray']];
  var PL_ESSAY = 1500;
  var plMin = function (cpm) { var s = Math.round(PL_ESSAY / cpm * 60); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); };
  var weakest = PL_DIAG.reduce(function (b, d, k) { return d[3] < PL_DIAG[b][3] ? k : b; }, 0);
  if (PL_NEW.length !== 16 || PL_CUM[15] !== 1320 || PL_CUM[3] !== 480 || PL_CUM[9] !== 1080 || sum(PL_SPLIT.map(function (s) { return s[1]; })) !== PL_HOURS ||
      PL_HOURS * PL_WEEKS !== 160 || weakest !== 2 || PL_SPLIT[0][1] !== Math.max.apply(null, PL_SPLIT.map(function (s) { return s[1]; })) ||
      plMin(300) !== '5:00' || plMin(450) !== '3:20' || PL_PH[3][4] !== PL_WEEKS) throw new Error('n1-plan: plan data');
  var PL_ALL = ['p-strip', 'p-tl', 'p-diag', 'p-ph', 'p-voc', 'p-spd', 'p-split', 'p-log', 'p-moral'];
  var plTl = function (x, ph, mocks) {
    range(PL_WEEKS).forEach(function (i) {
      var p = plPhaseOf(i + 1);
      x.on('p-w' + i, 'now', ph >= 0 && p === ph);
      x.on('p-w' + i, 'dim', ph >= 0 && p !== ph);
      x.on('p-w' + i, 'mk', !!mocks && PL_MOCK.indexOf(i + 1) >= 0);
    });
  };
  var PL_PHD = [
    ['第 1 週: 時間を計って模試を 1 回 → 最も弱い分野を見つける', '文法: N1 の文型を 1 日 3 つ、それぞれ自分の文で', '語彙: 週 120 語、間隔反復のデッキで', '読解: 1 日 1 本の論説文、時間は計らない — 段落に役割を書き、時間を記録'],
    ['読解: 1 日 1 本の意見文、ここからは時間を計る', '聴解: 毎日 10 分のシャドーイング + 統合理解 1 問', '語彙: 週 100 語。熟語は漢字ごとに覚える', '第 6 週: 2 回目の模試 — 第 1 週と比べる'],
    ['時間を計ったセクション: 文法と語彙は速く、読解に時間を残す', '第 11 週と第 13 週に模試。ミスはすべて翌日に見直す', '語彙: 週 60 語 — 自分のミスから出た語だけ', 'ニュアンスの違い: 毎日ミニマルペアを 1 つ書く'],
    ['新出語はなし — デッキと誤答ノートを見直す', '第 15 週: 本番どおりの時間で最後の模試', '第 16 週: 軽い復習、睡眠、試験当日の計画', '最新の試験形式は公式サイトで確認する']
  ];
  var plPhase = function (k, line, say) {
    return { line: line, say: say, run: function (a) {
      var x = X(a), p = PL_PH[k];
      x.t('p-strip', jp('学習計画', 'がくしゅうけいかく', 'フェーズ ' + (k + 1) + ' · 週 ' + p[3] + '–' + p[4]));
      plTl(x, k, true);
      x.tone('p-ph', p[6]);
      x.t('p-ph', '<div class="jn1-b-hd">' + p[3] + '–' + p[4] + '週目 · ' + p[0] + ' <small>' + p[1] + ' · ' + p[2] + '</small></div>' +
        PL_PHD[k].map(function (l) { return '<div class="jn1-b-li">' + l + '</div>'; }).join('') +
        '<div class="jn1-b-kp"><span>週あたりの新出語 <b>' + p[5] + '</b></span><span>読解速度の目標 <b>' + PL_SPD[Math.min(k + 1, 4)][1] + ' 字/分</b> 達成週 ' + PL_SPD[Math.min(k + 1, 4)][0] + '</span></div>');
      x.paint(PL_ALL, 'p-strip p-tl p-ph');
    }, wait: 5600 };
  };
  var SPD_X = function (w) { return 30 + (w - 1) / 15 * 300; };
  var SPD_Y = function (v) { return 150 - (v - 250) / 250 * 130; };
  S.push({
    level: 'pro', id: 'n1-plan', title: 'N1 の学習計画', pillar: 'プランニング', file: 'n1-plan.md',
    tag: '16 週間を 4 つのフェーズに分け、<b>数字</b>を決めます：週あたりの新出語、読む速さ、模試の日程 — そして最も弱い分野に時間を集中させます。',
    code: plCode.join('\n'),
    html: strip('p-strip') +
      it('p-tl', 24, 58, '<div class="jn1-b-wks">' + range(PL_WEEKS).map(function (i) {
        return '<span id="' + P + 'p-w' + i + '" class="' + PL_PH[plPhaseOf(i + 1)][6] + '">' + (i + 1) + '</span>';
      }).join('') + '</div><div class="jn1-b-phl">' + PL_PH.map(function (p) {
        return '<span class="' + p[6] + '" style="flex:' + (p[4] - p[3] + 1) + '">' + p[0] + ' <small>' + p[2] + '</small></span>';
      }).join('') + '</div>', { w: 752, cls: 'jn1-b-tl hidden' }) +
      it('p-diag', 24, 134, '<div class="jn1-b-hd">第 1 週の模試 · Ravi（学習者）· 正答率</div>' + PL_DIAG.map(function (d, k) {
        return '<div class="jn1-b-bar"><span>' + d[0] + ' ' + d[2] + '</span><i class="' + (k === weakest ? 'red' : 'blue') + '" style="width:' + d[3] * 3 + 'px"></i><b>' + d[3] + '%</b></div>';
      }).join('') + '<div class="jn1-b-en">最も弱い分野：読解 → 最も多くの時間を割り当てる。</div>', { w: 460, cls: 'jn1-b-box gray hidden' }) +
      box('p-ph', 24, 134, 752) +
      it('p-voc', 24, 134, '<div class="jn1-b-hd">新出語 — 第 16 週までに合計 ' + PL_CUM[15].toLocaleString('en') + ' 語</div><div class="jn1-b-cols">' + PL_CUM.map(function (c, i) {
        return '<span class="' + PL_PH[plPhaseOf(i + 1)][6] + '"><i style="height:' + Math.round(c / PL_CUM[15] * 150) + 'px"></i><small>' + (i + 1) + '</small></span>';
      }).join('') + '</div><div class="jn1-b-en">累計 · 4×120 + 6×100 + 4×60 + 2×0 = ' + PL_CUM[15].toLocaleString('en') + '</div>', { w: 368, cls: 'jn1-b-box blue hidden' }) +
      it('p-spd', 408, 134, '<div class="jn1-b-hd">読む速さの目標 · 字/分</div><svg class="jn1-b-line" viewBox="0 0 340 170" width="340" height="170" aria-hidden="true">' +
        '<path class="jn1-b-ax" d="M30 20 V150 H330"/>' +
        '<path class="jn1-b-ln" d="' + PL_SPD.map(function (p, k) { return (k ? 'L' : 'M') + SPD_X(p[0]).toFixed(1) + ' ' + SPD_Y(p[1]).toFixed(1); }).join(' ') + '"/>' +
        PL_SPD.map(function (p) {
          return '<circle cx="' + SPD_X(p[0]).toFixed(1) + '" cy="' + SPD_Y(p[1]).toFixed(1) + '" r="4.5"/><text x="' + SPD_X(p[0]).toFixed(1) + '" y="' + (SPD_Y(p[1]) - 10).toFixed(1) + '">' + p[1] + '</text>' +
            '<text class="jn1-b-wk" x="' + SPD_X(p[0]).toFixed(1) + '" y="165">w' + p[0] + '</text>';
        }).join('') + '</svg><div class="jn1-b-en">1,500 字の論説文: ' + plMin(300) + ' （300 字/分）→ ' + plMin(450) + ' （450 字/分）</div>', { w: 368, cls: 'jn1-b-box green hidden' }) +
      it('p-split', 500, 134, '<div class="jn1-b-hd">1 週間 · ' + PL_HOURS + ' hours</div><div class="jn1-b-stack">' + PL_SPLIT.map(function (s) {
        return '<span class="' + s[2] + '" style="flex:' + s[1] + '"></span>';
      }).join('') + '</div>' + PL_SPLIT.map(function (s) {
        return '<div class="jn1-b-lg ' + s[2] + '"><i></i>' + s[0] + ' <b>' + s[1] + ' h</b></div>';
      }).join(''), { w: 276, cls: 'jn1-b-box amber hidden' }) +
      it('p-log', 24, 134, '<div class="jn1-b-hd">誤答ノート ごとうノート · ミス 1 つにつき 1 行</div>' +
        '<div class="jn1-b-lr jn1-b-lrh"><span>何を</span><span>なぜ</span><span>直し方</span></div>' +
        '<div class="jn1-b-lr"><span>問 6(2) にしては</span><span>意味：にとって と混同</span><span>ミニマルペア、3 文</span></div>' +
        '<div class="jn1-b-lr"><span>読解 Q2 選択肢 4</span><span>「言い過ぎ」を見落とした</span><span>断定の語に丸をつける（必ず, なくなる）</span></div>' +
        '<div class="jn1-b-lr"><span>聴解 統合理解</span><span>最初の考えで止まった</span><span>やっぱり / けど を待つ</span></div>' +
        '<div class="jn1-b-en">日曜：20 分 — 記録を読み直し、翌週直す 3 つを選び、時間配分を調整する。</div>', { w: 752, cls: 'jn1-b-box purple hidden' }) +
      moral('p-moral', 'まず測り、フェーズで計画し、毎週測る — そして最も弱い部分に最も多くの時間を'),
    steps: [
      { line: plAt('# N1 の学習計画', '第 1 週: 時間を計った模試'), say: '第 1 週に<b>時間を計った模試</b>から始めます。Ravi（学習者）は<b>読解</b>の点が最も低い — その差が計画全体を決めます。', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('学習計画', 'がくしゅうけいかく', '16 週間の N1 学習計画'));
        plTl(x, -1, false); x.on('p-w0', 'now', true);
        x.paint(PL_ALL, 'p-strip p-tl p-diag p-split');
      }, wait: 5400 },
      plPhase(0, plAt('1–4 基礎固め'), '第 1–4 週、<b>土台づくり</b>：文型を自分の文で使い、週 120 語の新出語、1 日 1 本の論説文を時間を計らずに読む。'),
      plPhase(1, plAt('5–10 拡充'), '第 5–10 週、<b>量を増やす</b>：時間を計った論説文、毎日のシャドーイングと統合理解、週 100 語、第 6 週に 2 回目の模試。'),
      plPhase(2, plAt('11–14 実戦'), '第 11–14 週、<b>時間を計った練習</b>：セクション全体を時間内に解き、第 11 週と第 13 週に模試、新出語は自分のミスからだけ。'),
      plPhase(3, plAt('15–16 仕上げ'), '第 15–16 週、<b>復習と休息</b>：新出語はなし、最後の模試、そして軽めの 1 週間。最新の形式は公式サイトで確認しましょう。'),
      { line: plAt('週あたりの新出語'), say: '新出語：週 120 → 100 → 60 → 0 で、合計 <b>' + PL_CUM[15].toLocaleString('en') + '</b> 語 — すでに知っている語に加えてです。間隔反復で定着させます。', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('語彙の目標', 'ごいのもくひょう', '語彙の目標（例）'));
        plTl(x, -1, false); x.on('p-voc', 'fade', false); x.on('p-spd', 'fade', true);
        x.paint(PL_ALL, 'p-strip p-tl p-voc p-spd');
      }, wait: 5200 },
      { line: plAt('読解: 300 → 450'), say: '読む速さ：1 分 <b>300</b> 字から <b>450</b> 字へ。1,500 字の論説文なら ' + plMin(300) + ' → ' + plMin(450) + ' — 設問に使う時間が生まれます。', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('読む速さ', 'よむはやさ', '読む速さの目標（例）'));
        plTl(x, -1, false); x.on('p-voc', 'fade', true); x.on('p-spd', 'fade', false);
        x.paint(PL_ALL, 'p-strip p-tl p-voc p-spd');
      }, wait: 5200 },
      { line: plAt('本番形式の模試', '最も弱い分野に'), say: '本番形式の模試 5 回（第 1, 6, 11, 13, 15 週）で進捗を確認します。毎週の時間は約 <b>' + PL_HOURS + '</b> 時間、最も弱い分野 — 読解 — に最も多く割り当てます。', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('模試と時間配分', 'もしとじかんはいぶん', 'mocks and weekly hours'));
        plTl(x, -1, true);
        x.paint(PL_ALL, 'p-strip p-tl p-diag p-split');
      }, wait: 5200 },
      { line: plAt('ミス記録', '日曜: 20 分'), say: 'ミスはすべて<b>誤答ノート</b>へ：何を、なぜ、どう直すか。日曜の 20 分の見直しで、記録を翌週の計画に変えます。', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('誤答ノート', 'ごとうノート', 'the error log'));
        plTl(x, -1, true);
        x.paint(PL_ALL, 'p-strip p-tl p-log');
      }, wait: 5200 },
      { line: plAt('- 一般的な方法'), say: '計画を一行で：<b>まず測る</b>、4 つのフェーズ、測れる数字、そして最も弱い部分に最も多くの時間。毎週日曜に調整しましょう。', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('学習計画', 'がくしゅうけいかく', '試す · 計画する · 測る · 調整する'));
        plTl(x, -1, true); x.on('p-voc', 'fade', false); x.on('p-spd', 'fade', false);
        x.paint(PL_ALL, 'p-strip p-tl p-voc p-spd p-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n1-mock-grammar': {
      facts: [
        ['3 つの文法形式', '形を選ぶ · 文を組み立てる（★）· 文章の中の文法（一般的な説明）'],
        ['非公式', 'ここの問題はオリジナルの練習問題。実際の試験の問題数や構成は異なることがある'],
        ['形の確認', 'な形容詞の語幹 + 極まりない · V-辞書形 + までもない · 見る/聞く + にたえない · 想像 + にかたくない'],
        ['★ 問題', 'まず全体の順序を書く。★ はたいてい、最初や最後に決められる部分ではない'],
        ['文章の問題', '答えは空欄の前後の文で決まる：伝聞（〜という）、視点（にとって）、接続表現']
      ],
      pitfalls: [
        '意味だけで選ぶ — 間違いの選択肢の多くは、何に接続するかで不正解になる。',
        '全体の順序を書く前に ★ 問題に答える。',
        '文章の問題で、空欄のある文だけを読む。',
        'ミスを記録しない — 同じ間違いがまた出る。'
      ],
      uses: [
        '毎日短いセットを解き、種類別（意味 / 順序 / 形）の誤答ノートをつけ続ける。',
        'ミスはすべて、自分で書くミニマルペアにする。',
        'セットの時間を計る：1 問に 1 分以上かかったら、印をつけて先へ進む。'
      ],
      interview: [
        { q: '★（文の組み立て）問題はどう解きますか？', a: 'まず文末を決め（最後の文法が何を必要とするか）、必ず一緒になる部分（目的語 + 動詞）をつなぎ、全体の順序を書いてから 3 番目を読み取ります。' },
        { q: '中止する の後に「にたえない」が来ないのはなぜですか？', a: 'にたえない は 見る / 聞く のような動詞（見るにたえない）や感情の名詞（感謝にたえない）に付きます。「必要ない」という意味ではありません。' }
      ]
    },
    'n1-mock-reading': {
      facts: [
        ['問題の種類', '短文・中文・長文の内容理解 · 2 つの文章の比較 · 意見文 · 情報検索（一般的な説明）'],
        ['指示語', 'それ / この / そうした はたいてい直前のことを指す'],
        ['主張の目印', '最後の段落、のである、AではなくB、〜かどうかが…を左右する'],
        ['情報検索', '設問から条件を出す → その条件だけを探す → ※ のルールをすべて当てはめる'],
        ['誤答の選択肢', '細部のすり替え、言い過ぎ（断定）、本文にない、計算でルールを 1 つ飛ばす']
      ],
      pitfalls: [
        '設問より先にお知らせ全体を読む。',
        '割増しの対象外 のような ※ のルールを見落とす。',
        '本文の語句を使っているという理由で選択肢を選ぶ。',
        '1 つの文章に時間をかけすぎる — 1 問あたりの時間を決める。'
      ],
      uses: [
        '実際のお知らせ（ジム、市役所、イベントページ）は情報検索の最高の練習 — 自分で設問を作ってみる。',
        'すべての答えについて、裏づける一文に下線を引く。',
        '同じスキルは、仕事で日本語の契約書・規則・料金表を読むときにも役立つ。'
      ],
      interview: [
        { q: '設問が 「それ」 が何を指すかを問うています。どこを見ますか？', a: '直前です — たいていは前の文か節。そのうえで、選択肢がそれを言い換えていること、文に合っていること（例：きっかけは出来事でなければならない）を確認します。' },
        { q: '料金計算の問題でひっかけを避けるには？', a: 'まず条件を書き出し、すべてに合う項目を選び、ルールを順に当てはめ（何に対する割増しか、一律料金か）、誤答の選択肢がそれぞれルールを 1 つ飛ばしたものであることを確認します。' }
      ]
    },
    'n1-plan': {
      facts: [
        ['長さ', '16 週 × 約 10 時間 = 約 160 時間（例。自分の時間に合わせて調整）'],
        ['フェーズ', '基礎固め 1–4 · 拡充 5–10 · 実戦 11–14 · 仕上げ 15–16'],
        ['語彙', '週 120/100/60/0 の新出語 = すでに知っている語に加えて 1,320 語'],
        ['読む速さ', '目標の例は 1 分 300 → 450 字。第 1 週に自分の出発点を測る'],
        ['公式情報', '試験日・形式・採点は変わる — 計画を立てる前に必ず JLPT 公式サイトで確認する']
      ],
      pitfalls: [
        '好きな分野だけを勉強する — 合否を決めるのは最も弱い分野。',
        '最終日まで新出語を増やし続ける — 第 15–16 週は復習のため。',
        '準備ができていないと感じて第 1 週の模試を飛ばす — 模試は測定であり、判定ではない。',
        '他人の計画を、自分の弱点に合わせて時間を調整せずにそのまま使う。'
      ],
      uses: [
        '先に模試と日曜の見直しをカレンダーに入れ、それから残りを埋める。',
        '毎週 3 つの数字を記録する：新出語、1 分あたりの字数、分野別の模試の正答率。',
        '一般的な計画の方法（目標、間隔をあけた復習、インターリーブ）は Learning How to Learn トラックにあります。このレッスンでは N1 特有の数字を加えています。'
      ],
      interview: [
        { q: '教科書ではなく模試から始めるのはなぜですか？', a: '弱点がわかるので、最も点数が上がるところに時間を使えるからです。模試がないと、すでに好きなものばかり勉強しすぎてしまいます。' },
        { q: '8 週間しかない場合、この計画をどう変えますか？', a: '形はそのままで各フェーズを短くし、新出語はミスから出たものだけにし、模試は 2 回（第 1 週と第 6 週）にして、最も弱い分野に最も多くの時間を使います。' }
      ]
    }
  });
})();
