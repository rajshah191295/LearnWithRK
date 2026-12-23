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
    '# Mock grammar set · 文法 (original)',
    'Unofficial practice in the N1 style',
    '',
    '# Type 1 · choose the form',
    'Read the whole sentence first',
    'Check meaning AND what it attaches to',
    '',
    '# Type 2 · build the sentence (★)',
    'Fix the end first, then link pairs',
    'Write the full order, then find ★',
    '',
    '# Type 3 · grammar in a passage',
    'Read the sentences around the blank',
    'Hearsay, viewpoint, connectors',
    '',
    '# After the set',
    'Log each miss: meaning / order / form',
    '- Don’t stall: mark it, move on, return'
  ];
  var mgAt = finder(mgCode, 'n1-mock-grammar');
  var MG_TYPES = [
    ['文法形式の判断', 'ぶんぽうけいしきのはんだん', 'choose the right form for the blank'],
    ['文の組み立て', 'ぶんのくみたて', 'order four pieces; answer the ★ one'],
    ['文章の文法', 'ぶんしょうのぶんぽう', 'blanks inside a short passage']
  ];
  /* items: t type, s stem, g readings, e English, o options, a answer, n notes per option;
   * type 1 (composition) also has ord: the correct order of option indexes (★ is the 3rd slot) */
  var MG = [
    { t: 0, s: '周囲の心配（　）、山本さんは一人で冬の山に出かけていった。', g: '周囲 しゅうい those around · 心配 しんぱい worry',
      e: 'Ignoring the worries of those around them, Yamamoto set off alone into the winter mountains.',
      o: ['をもとに', 'にもまして', 'をよそに', 'をおいて'], a: 2,
      n: ['based on', 'even more than', 'ignoring (others’ worry)', 'other than (X is the only one)'],
      cue: '<b>Cue</b> · 心配 + went anyway → acting while ignoring others → をよそに' },
    { t: 0, s: 'この程度の雨なら、試合を中止する（　）。', g: '程度 ていど degree · 中止 ちゅうし cancel',
      e: 'With rain this light, there is no need to go as far as cancelling the match.',
      o: ['にかたくない', 'までもない', 'にたえない', 'きらいがある'], a: 1,
      n: ['needs 想像・察する', 'no need to go that far', 'needs 見る・聞く or a feeling', 'a bad habit'],
      cue: '<b>Cue</b> · この程度 (only this much) → no need → までもない. Each wrong option needs a different kind of word before it.' },
    { t: 0, s: '公の場で根拠のない噂を口にするとは、軽率（　）行為だ。', g: '公 おおやけ public · 根拠 こんきょ basis · 噂 うわさ rumour · 軽率 けいそつ careless',
      e: 'To repeat a baseless rumour in public is an extremely careless act.',
      o: ['ならではの', 'いかんの', 'ずくめの', '極まりない'], a: 3,
      n: ['only X could', 'depending on', 'full of (黒ずくめ)', 'na-adj stem + extremely'],
      cue: '<b>Form + meaning</b> · 軽率 is a na-adjective stem → 軽率極まりない, and it can sit directly before a noun (行為).' },
    { t: 1, s: 'どんなに優れた計画も、＿＿ ＿＿ ★ ＿＿ にすぎない。', g: '優れた すぐれた excellent · 絵に描いた餅 えにかいたもち pie in the sky',
      e: 'However good a plan is, unless it is put into action it is nothing but pie in the sky.',
      o: ['限り', '実行に', '絵に描いた餅', '移されない'], ord: [1, 3, 0, 2], a: 0,
      cue: '<b>End first</b> · 〜にすぎない needs a noun → 絵に描いた餅 last. Pair 実行に + 移されない, then 限り (= unless).' },
    { t: 1, s: '今回の事故は、＿＿ ＿＿ ★ ＿＿ ほかならない。', g: '人災 じんさい man-made disaster · 怠る おこたる neglect',
      e: 'This accident is nothing other than a man-made disaster caused by neglecting the safety checks.',
      o: ['人災に', 'ことによる', '安全確認を', '怠った'], ord: [2, 3, 1, 0], a: 1,
      cue: '<b>End first</b> · 〜にほかならない → 人災に last. 安全確認を takes the verb 怠った; ことによる links it to 人災.' },
    { t: 2, s: '駅前の小さな書店が、今月末で閉店することになった。<u>（１）</u>、売り上げの減少に加え、店主の高齢化も理由の一つだという。長年通ってきた常連客（２）、あの店は単なる店ではなく、町の記憶そのものだったに違いない。',
      g: '閉店 へいてん closing · 高齢化 こうれいか ageing · 常連客 じょうれんきゃく regulars',
      e: 'A small bookshop by the station will close at the end of this month. (1), falling sales and the owner’s age are among the reasons. (2) the regulars, the shop was surely the memory of the town itself.',
      o: ['言うまでもなく', '聞くところによると', 'にもかかわらず', 'それどころか'], a: 1,
      n: ['obviously', 'from what I hear', 'despite that', 'far from it'],
      cue: '<b>Look right</b> · the sentence ends 〜という (hearsay) → 聞くところによると.' },
    { t: 2, s: '駅前の小さな書店が、今月末で閉店することになった。（１）、売り上げの減少に加え、店主の高齢化も理由の一つだという。長年通ってきた常連客<u>（２）</u>、あの店は単なる店ではなく、町の記憶そのものだったに違いない。',
      g: '閉店 へいてん closing · 高齢化 こうれいか ageing · 常連客 じょうれんきゃく regulars',
      e: 'A small bookshop by the station will close at the end of this month. (1), falling sales and the owner’s age are among the reasons. (2) the regulars, the shop was surely the memory of the town itself.',
      o: ['にしては', 'をめぐって', 'にとって', 'にひきかえ'], a: 2,
      n: ['for (unexpectedly)', 'concerning (a dispute)', 'for / from the view of', 'in contrast to'],
      cue: '<b>Viewpoint</b> · whose feeling is 町の記憶そのもの? The regulars’ → 常連客にとって.' }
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
      x.t('g-strip', jp('文法 模擬問題', 'ぶんぽう もぎもんだい', 'mock grammar · item ' + (k + 1) + ' of ' + MG.length));
      mgQ(x, k); mgTally(x, k, false);
      x.t('g-tip', q.cue);
      x.paint(MG_ALL, 'g-strip g-q g-tally g-tip');
    }, wait: 6000 };
  };
  S.push({
    level: 'pro', id: 'n1-mock-grammar', title: 'Mock Grammar Set', pillar: 'Mock test', file: 'mock-grammar.md',
    tag: 'Seven original N1-style grammar items in three formats — solved step by step, then scored with an <b>error log</b>.',
    code: mgCode.join('\n'),
    html: strip('g-strip') +
      it('g-types', 24, 62, '<div class="jn1-b-hd">三つの形式 · three item formats (described in general terms)</div><div class="jn1-b-tycol">' + MG_TYPES.map(function (t, k) {
        return '<div class="' + ['blue', 'purple', 'amber'][k] + '"><b>' + (k + 1) + '</b>' + jp(t[0], t[1], t[2]) + '<small>' + ['問1–3', '問4–5', '問6'][k] + '</small></div>';
      }).join('') + '</div>', { w: 752, cls: 'jn1-b-box gray hidden' }) +
      box('g-q', 24, 62, 752) +
      box('g-score', 24, 62, 752, 'green') +
      it('g-tally', 24, 356, MG_LBL.map(function (l, k) { return '<span id="' + P + 'g-t' + k + '">' + l + '</span>'; }).join(''), { w: 752, cls: 'jn1-b-tally hidden' }) +
      it('g-tip', 24, 296, '', { w: 752, cls: 'jn1-b-tip hidden' }) +
      moral('g-moral', 'Solve by cues, then log every miss by kind — the log tells you what to study next'),
    steps: [
      { line: mgAt('# Mock grammar set', 'Unofficial practice'), say: 'A mock set of <b>seven</b> original items in the three grammar formats you meet at N1 level. Unofficial practice — the real test’s mix and counts vary.', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('文法 模擬問題', 'ぶんぽう もぎもんだい', 'mock grammar set (original)'));
        mgTally(x, -2, false);
        x.t('g-tip', '<b>How to use it</b> · Pause on each item and answer before the next step reveals the solution. Note your answers — you will score them at the end.');
        x.paint(MG_ALL, 'g-strip g-types g-tally g-tip');
      }, wait: 5200 },
      mgStep(0, mgAt('Read the whole sentence first'), 'Item 1: read the <b>whole</b> sentence. Others worried, but Yamamoto went anyway — “ignoring” → <b>をよそに</b>.'),
      mgStep(1, mgAt('Check meaning AND'), 'Item 2: three options need a <b>specific</b> word before them. Only <b>までもない</b> fits “cancel” — no need to go that far.'),
      mgStep(2, mgAt('Check meaning AND'), 'Item 3: 軽率 is a na-adjective stem, and the blank sits before a noun. <b>極まりない</b> fits both meaning and form.'),
      mgStep(3, mgAt('Fix the end first', 'Write the full order'), 'Item 4: start from the <b>end</b>. 〜にすぎない wants a noun: 絵に描いた餅. Then 実行に + 移されない + 限り. ★ is the 3rd slot → <b>1 限り</b>.'),
      mgStep(4, mgAt('Fix the end first', 'Write the full order'), 'Item 5: 〜にほかならない wants 人災に last. 安全確認を → 怠った → ことによる. ★ → <b>2 ことによる</b>. Always write the whole order before answering.'),
      mgStep(5, mgAt('Read the sentences around', 'Hearsay'), 'Item 6 (1): a blank in a passage. Look to the <b>right</b>: the sentence ends in 〜という, hearsay → <b>聞くところによると</b>.'),
      mgStep(6, mgAt('Hearsay, viewpoint'), 'Item 6 (2): whose view is “the memory of the town”? The regulars’ → <b>にとって</b>.'),
      { line: mgAt('Log each miss'), say: 'Leo’s answers: <b>' + MG_SCORE + ' / ' + MG.length + '</b>. Two misses were <b>meaning</b> (a look-alike form), one was <b>order</b>. That log decides next week’s study.', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('採点と記録', 'さいてんときろく', 'scoring and the error log'));
        mgTally(x, -1, true);
        x.t('g-score', '<div class="jn1-b-hd">Leo の答え · a learner’s answers</div><div class="jn1-b-sc jn1-b-sch"><span>問</span><span>正解 answer</span><span>Leo</span><span></span><span>ミスの種類 kind</span></div>' +
          MG.map(function (q, k) {
            var ok = MG_RIGHT[k] === 1;
            return '<div class="jn1-b-sc' + (ok ? '' : ' jn1-b-miss') + '"><span>' + MG_LBL[k] + '</span><span>' + (q.a + 1) + ' ' + q.o[q.a] + '</span><span>' + (MG_PICK[k] + 1) + ' ' + q.o[MG_PICK[k]] + '</span><span>' + (ok ? '✓' : '✗') + '</span><span>' + (MG_ERR[k] || '—') + '</span></div>';
          }).join('') + '<div class="jn1-b-big2">' + MG_SCORE + ' / ' + MG.length + ' <small>meaning ×' + MG_ERRN.meaning + ' · order ×' + MG_ERRN.order + '</small></div>');
        x.paint(MG_ALL, 'g-strip g-score');
      }, wait: 5800 },
      { line: mgAt('- Don’t stall'), say: 'The routine: solve by <b>cues</b>, never stall on one item, then log each miss by kind and review those patterns first.', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('文法 模擬問題', 'ぶんぽう もぎもんだい', 'the routine'));
        mgTally(x, -1, true);
        x.t('g-tip', '<b>Next week for Leo</b> · meaning ×' + MG_ERRN.meaning + ' → make look-alike pairs (にしては / にとって, ならではの / 極まりない) · order ×' + MG_ERRN.order + ' → five ★ items a day, writing the full order.');
        x.paint(MG_ALL, 'g-strip g-types g-tally g-tip g-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 2. Mock reading set ======================= */
  var mrCode = [
    '# Mock reading set · 読解 (original)',
    'Unofficial practice in the N1 style',
    '',
    '# Passage questions',
    'Read the questions before the text',
    'それ / この / そうした → look just before',
    'The claim: last paragraph, のである',
    'Reject: twisted detail, too strong,',
    '  not in the text',
    '',
    '# Finding information (情報検索)',
    'Question first: list every condition',
    'Scan the notice only for those',
    'Read the small print (※) twice',
    '',
    '- Show your sum; check each distractor'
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
      n: ['a feeling, not an event', 'the sentence just before', 'the problem, not the trigger', 'from paragraph 1'],
      pr: '…そこで会社は、<mark class="jn1-b-ref">まず管理職が自分の失敗を率先して書くことにした</mark>。<mark>それ</mark>をきっかけに、若手社員も少しずつ書くようになり…' },
    { q: '問2 筆者の考えに最も近いものはどれか。', o: ['失敗した社員は、上司から感謝されるべきだ。', '失敗から学べる仕組みがあるかで、組織の強さが決まる。', '若手社員は管理職より失敗を隠しやすい。', '失敗ノートを作れば、失敗は起こらなくなる。'], a: 1,
      n: ['twisted detail (¶1)', 'the claim (¶3)', 'not in the text', 'too strong'],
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
  var MR_OPT_N = ['forgot the weekend rate and the projector', 'forgot the weekend rate', 'forgot the projector', 'room × hours × 1.2 + projector'];
  var MR_ALL = ['r-strip', 'r-types', 'r-par', 'r-q', 'r-qw', 'r-ad', 'r-iq', 'r-calc', 'r-tip', 'r-moral'];
  var mrPar = function (x, k) {
    x.t('r-par', '<div class="jn1-b-hd">本文 ほんぶん · paragraph ' + (k + 1) + ' of 3</div><div class="jn1-b-pt">' + MR_P[k].t + '</div><div class="jn1-b-gl">' + MR_P[k].g + '</div><div class="jn1-b-en">' + MR_P[k].e + '</div>');
  };
  var mrQ = function (x, k, marks) {
    var q = MR_Q[k];
    x.t('r-qw', '<div class="jn1-b-hd">設問 · question ' + (k + 1) + '</div><span class="jn1-b-jp">' + q.q + '</span>' + opts(q.o, marks ? { a: q.a, notes: q.n } : null, false) +
      '<div class="jn1-b-proof"><span class="jn1-b-cap">根拠 こんきょ · the line that proves it</span><div class="jn1-b-pt">' + q.pr + '</div></div>');
  };
  var mrQs = function (x) {
    x.t('r-q', '<div class="jn1-b-hd">設問 · read these first</div>' + MR_Q.map(function (q) { return '<div class="jn1-b-li">' + q.q + '</div>'; }).join('') +
      '<span class="jn1-b-en">Q1 asks what a pointer word refers to; Q2 asks for the author’s view.</span>');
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
    level: 'pro', id: 'n1-mock-reading', title: 'Mock Reading Set', pillar: 'Mock test', file: 'mock-reading.md',
    tag: 'An original passage with two questions and a <b>notice</b> to search — read the questions first, then prove every answer from the text.',
    code: mrCode.join('\n'),
    html: strip('r-strip') +
      it('r-types', 24, 62, '<div class="jn1-b-hd">読解の主な形 · common reading task types (general terms)</div>' +
        [['内容理解', 'ないようりかい', 'short, medium and long passages: details and the main point'], ['統合理解', 'とうごうりかい', 'compare two short texts on one topic'],
         ['主張理解', 'しゅちょうりかい', 'an opinion essay: find the claim'], ['情報検索', 'じょうほうけんさく', 'find facts in a notice, table or guide']].map(function (t, k) {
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
      moral('r-moral', 'Questions first, conditions listed, every answer proved from the text'),
    steps: [
      { line: mrAt('# Mock reading set', 'Unofficial practice'), say: 'Reading at N1 mixes several task types. This mock set has one passage with two questions and one <b>information search</b>. All original, unofficial practice.', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('読解 模擬問題', 'どっかい もぎもんだい', 'mock reading set (original)'));
        x.t('r-tip', '<b>Plan your time</b> · On the day, reading shares a section with vocabulary and grammar — finish those fast to leave time here.');
        x.paint(MR_ALL, 'r-strip r-types r-tip');
      }, wait: 5200 },
      mrStep({ line: mrAt('Read the questions before'), p: 0, q: -1, strip: 'questions first',
        say: 'Read the <b>questions</b> first: Q1 asks what 「それ」 points to, Q2 asks for the author’s view. Now paragraph 1 sets up a “failure notebook”.',
        tip: '<b>Paragraph 1</b> · the topic: a company shares failures, and writing them never hurts your rating. むしろ … ほど = “if anything, the more … the more”.' }),
      mrStep({ line: mrAt('それ / この'), p: 1, q: -1, strip: 'paragraph 2 — a pointer word',
        say: 'Paragraph 2 has <b>それ</b>. A pointer word almost always refers to something <b>just before</b> it — here, the managers writing their failures first.',
        tip: '<b>それをきっかけに</b> · “triggered by that”. What happened just before? 管理職が自分の失敗を率先して書くことにした.' }),
      mrStep({ line: mrAt('それ / この'), p: 1, q: 0, marks: true, strip: 'question 1',
        say: 'Q1: option <b>2</b> paraphrases the sentence before それ. The others are a feeling, the earlier problem, or a detail from paragraph 1.',
        tip: '<b>Paraphrase</b> · 率先して書く → 先に書いた. A trigger (きっかけ) is an event, so a feeling (option 1) cannot be it.' }),
      mrStep({ line: mrAt('The claim: last paragraph'), p: 2, q: -1, strip: 'paragraph 3 — the claim',
        say: 'Paragraph 3 widens from one company to <b>all organisations</b> and ends with <b>のである</b> — the author’s point.',
        tip: '<b>Claim</b> · AではなくB: not blaming failure but learning from it. 〜かどうかが…を左右する = whether … decides …' }),
      mrStep({ line: mrAt('Reject: twisted', '  not in the text'), p: 2, q: 1, marks: true, strip: 'question 2',
        say: 'Q2: <b>2</b> matches paragraph 3. Option 1 twists a detail, 3 is not in the text, 4 is <b>too strong</b> — the text says repeats fell, not that failure stops.',
        tip: '<b>Too strong</b> · watch absolutes: 必ず · 起こらなくなる · すべて · 決して. The text said 減った (fell), not なくなった (disappeared).' }),
      { line: mrAt('Question first: list every'), say: 'Now the <b>information search</b>. Read the question first and list every condition: 15 people, Sunday, 3 hours, projector, as cheap as possible.', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('情報検索', 'じょうほうけんさく', 'finding information — conditions first'));
        mrAd(x, false); mrIq(x, false);
        x.t('r-tip', '<b>Conditions</b> · Each one will matter: the number of people picks the room, the day triggers a rule, the projector adds a fee.');
        x.paint(MR_ALL, 'r-strip r-ad r-iq r-tip');
      }, wait: 5400 },
      { line: mrAt('Scan the notice only'), say: 'Scan the table for capacity: A holds only 10, so no. B and C both fit; B is <b>cheaper</b> → room B, ' + yen(MR_ROOMS[mrRoom][2]) + ' an hour.', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('情報検索', 'じょうほうけんさく', 'pick the room'));
        mrAd(x, true); mrIq(x, false);
        x.t('r-tip', '<b>Room</b> · A: 10名 < 15 ✗ · B: 20名 ✓ ' + yen(1200) + ' · C: 40名 ✓ but ' + yen(2000) + ' → できるだけ安く → B');
        x.paint(MR_ALL, 'r-strip r-ad r-iq r-tip');
      }, wait: 5200 },
      { line: mrAt('Read the small print', '- Show your sum'), say: 'Now the <b>※</b> rules: Sunday adds 20% to the room fee, and the projector is a flat 500 yen. ' + yen(MR_BASE) + ' → ' + yen(MR_SUR) + ' → <b>' + yen(MR_TOTAL) + '</b>.', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('情報検索', 'じょうほうけんさく', 'the sum'));
        mrAd(x, true); mrIq(x, true);
        x.t('r-calc', '<span>' + yen(1200) + ' × ' + MR_ASK.hours + '時間</span><i>=</i><b>' + yen(MR_BASE) + '</b><i>× 1.2 (日曜)</i><b>' + yen(MR_SUR) + '</b><i>+ ' + yen(MR_RULE.projector) + '</i><b class="jn1-b-fin">' + yen(MR_TOTAL) + '</b>');
        x.t('r-tip', '<b>Every distractor is a skipped rule</b> · ' + MR_OPTS.map(function (v, k) { return yen(v) + ': ' + MR_OPT_N[k]; }).join(' · '));
        x.paint(MR_ALL, 'r-strip r-ad r-iq r-calc r-tip');
      }, wait: 6000 },
      { line: mrAt('- Show your sum'), say: 'The routine: <b>questions first</b>, conditions listed, every answer proved from a line in the text — and the small print read twice.', run: function (a) {
        var x = X(a);
        x.t('r-strip', jp('読解 模擬問題', 'どっかい もぎもんだい', 'the routine'));
        x.t('r-tip', '<b>Review</b> · For each answer, find the line that proves it — no line means you guessed.');
        x.paint(MR_ALL, 'r-strip r-types r-tip r-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 3. An N1 study plan ======================= */
  var plCode = [
    '# An N1 plan · 16 weeks, ~10 h a week',
    'Week 1: a timed mock → find the gap',
    '',
    '# Four phases',
    '1–4 基礎固め · foundations',
    '5–10 拡充 · build volume',
    '11–14 実戦 · timed practice',
    '15–16 仕上げ · review and rest',
    '',
    '# Targets (examples — set your own)',
    'New words a week: 120 → 100 → 60 → 0',
    'Reading: 300 → 450 characters/min',
    'Full mocks: weeks 1, 6, 11, 13, 15',
    '',
    '# Every week',
    'Most hours to the weakest section',
    'Error log: what, why, the fix',
    'Sunday: 20-minute review + next plan',
    '- General method: Learning How to Learn'
  ];
  var plAt = finder(plCode, 'n1-plan');
  /* phases: [jp, reading, en, first week, last week, new words per week, tone] */
  var PL_PH = [
    ['基礎固め', 'きそがため', 'foundations', 1, 4, 120, 'blue'],
    ['拡充', 'かくじゅう', 'build volume', 5, 10, 100, 'purple'],
    ['実戦', 'じっせん', 'timed practice', 11, 14, 60, 'amber'],
    ['仕上げ', 'しあげ', 'review and rest', 15, 16, 0, 'green']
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
  var PL_SPLIT = [['読解 reading', 3.5, 'amber'], ['語彙 vocabulary', 2, 'blue'], ['文法 grammar', 2, 'purple'], ['聴解 listening', 2, 'green'], ['復習 review', 0.5, 'gray']];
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
    ['Week 1: full timed mock → find the weakest section', 'Grammar: 3 new N1 patterns a day, each in your own sentence', 'Words: 120 a week in a spaced-repetition deck', 'Reading: one essay a day, untimed — label paragraphs, time it'],
    ['Reading: one opinion essay a day, now timed', 'Listening: 10 minutes of shadowing + one integrated item a day', 'Words: 100 a week; learn compounds by their kanji', 'Week 6: second mock — compare with week 1'],
    ['Timed sections: grammar and vocabulary fast, save time for reading', 'Mocks in weeks 11 and 13; review every miss the next day', 'Words: 60 a week — only words from your misses', 'Nuance pairs: write one minimal pair a day'],
    ['No new words — review the deck and the error log', 'Week 15: final full mock under real timing', 'Week 16: light review, sleep and the test-day plan', 'Check the official site for the current test format']
  ];
  var plPhase = function (k, line, say) {
    return { line: line, say: say, run: function (a) {
      var x = X(a), p = PL_PH[k];
      x.t('p-strip', jp('学習計画', 'がくしゅうけいかく', 'phase ' + (k + 1) + ' · weeks ' + p[3] + '–' + p[4]));
      plTl(x, k, true);
      x.tone('p-ph', p[6]);
      x.t('p-ph', '<div class="jn1-b-hd">' + p[3] + '–' + p[4] + '週目 · ' + p[0] + ' <small>' + p[1] + ' · ' + p[2] + '</small></div>' +
        PL_PHD[k].map(function (l) { return '<div class="jn1-b-li">' + l + '</div>'; }).join('') +
        '<div class="jn1-b-kp"><span>new words / week <b>' + p[5] + '</b></span><span>reading target <b>' + PL_SPD[Math.min(k + 1, 4)][1] + ' 字/分</b> by week ' + PL_SPD[Math.min(k + 1, 4)][0] + '</span></div>');
      x.paint(PL_ALL, 'p-strip p-tl p-ph');
    }, wait: 5600 };
  };
  var SPD_X = function (w) { return 30 + (w - 1) / 15 * 300; };
  var SPD_Y = function (v) { return 150 - (v - 250) / 250 * 130; };
  S.push({
    level: 'pro', id: 'n1-plan', title: 'An N1 Study Plan', pillar: 'Planning', file: 'n1-plan.md',
    tag: 'Sixteen weeks in four phases, with <b>numbers</b>: new words a week, reading speed, mock dates — and hours aimed at your weakest section.',
    code: plCode.join('\n'),
    html: strip('p-strip') +
      it('p-tl', 24, 58, '<div class="jn1-b-wks">' + range(PL_WEEKS).map(function (i) {
        return '<span id="' + P + 'p-w' + i + '" class="' + PL_PH[plPhaseOf(i + 1)][6] + '">' + (i + 1) + '</span>';
      }).join('') + '</div><div class="jn1-b-phl">' + PL_PH.map(function (p) {
        return '<span class="' + p[6] + '" style="flex:' + (p[4] - p[3] + 1) + '">' + p[0] + ' <small>' + p[2] + '</small></span>';
      }).join('') + '</div>', { w: 752, cls: 'jn1-b-tl hidden' }) +
      it('p-diag', 24, 134, '<div class="jn1-b-hd">Week 1 mock · Ravi (a learner) · % correct</div>' + PL_DIAG.map(function (d, k) {
        return '<div class="jn1-b-bar"><span>' + d[0] + ' ' + d[2] + '</span><i class="' + (k === weakest ? 'red' : 'blue') + '" style="width:' + d[3] * 3 + 'px"></i><b>' + d[3] + '%</b></div>';
      }).join('') + '<div class="jn1-b-en">Weakest: 読解 reading → it gets the most hours.</div>', { w: 460, cls: 'jn1-b-box gray hidden' }) +
      box('p-ph', 24, 134, 752) +
      it('p-voc', 24, 134, '<div class="jn1-b-hd">New words — total ' + PL_CUM[15].toLocaleString('en') + ' by week 16</div><div class="jn1-b-cols">' + PL_CUM.map(function (c, i) {
        return '<span class="' + PL_PH[plPhaseOf(i + 1)][6] + '"><i style="height:' + Math.round(c / PL_CUM[15] * 150) + 'px"></i><small>' + (i + 1) + '</small></span>';
      }).join('') + '</div><div class="jn1-b-en">cumulative · 4×120 + 6×100 + 4×60 + 2×0 = ' + PL_CUM[15].toLocaleString('en') + '</div>', { w: 368, cls: 'jn1-b-box blue hidden' }) +
      it('p-spd', 408, 134, '<div class="jn1-b-hd">Reading speed target · 字/分</div><svg class="jn1-b-line" viewBox="0 0 340 170" width="340" height="170" aria-hidden="true">' +
        '<path class="jn1-b-ax" d="M30 20 V150 H330"/>' +
        '<path class="jn1-b-ln" d="' + PL_SPD.map(function (p, k) { return (k ? 'L' : 'M') + SPD_X(p[0]).toFixed(1) + ' ' + SPD_Y(p[1]).toFixed(1); }).join(' ') + '"/>' +
        PL_SPD.map(function (p) {
          return '<circle cx="' + SPD_X(p[0]).toFixed(1) + '" cy="' + SPD_Y(p[1]).toFixed(1) + '" r="4.5"/><text x="' + SPD_X(p[0]).toFixed(1) + '" y="' + (SPD_Y(p[1]) - 10).toFixed(1) + '">' + p[1] + '</text>' +
            '<text class="jn1-b-wk" x="' + SPD_X(p[0]).toFixed(1) + '" y="165">w' + p[0] + '</text>';
        }).join('') + '</svg><div class="jn1-b-en">A 1,500-character essay: ' + plMin(300) + ' at 300 → ' + plMin(450) + ' at 450</div>', { w: 368, cls: 'jn1-b-box green hidden' }) +
      it('p-split', 500, 134, '<div class="jn1-b-hd">A week · ' + PL_HOURS + ' hours</div><div class="jn1-b-stack">' + PL_SPLIT.map(function (s) {
        return '<span class="' + s[2] + '" style="flex:' + s[1] + '"></span>';
      }).join('') + '</div>' + PL_SPLIT.map(function (s) {
        return '<div class="jn1-b-lg ' + s[2] + '"><i></i>' + s[0] + ' <b>' + s[1] + ' h</b></div>';
      }).join(''), { w: 276, cls: 'jn1-b-box amber hidden' }) +
      it('p-log', 24, 134, '<div class="jn1-b-hd">誤答ノート ごとうノート · the error log (one line per miss)</div>' +
        '<div class="jn1-b-lr jn1-b-lrh"><span>what</span><span>why</span><span>the fix</span></div>' +
        '<div class="jn1-b-lr"><span>問 6(2) にしては</span><span>meaning: mixed up with にとって</span><span>minimal pair, 3 sentences</span></div>' +
        '<div class="jn1-b-lr"><span>読解 Q2 option 4</span><span>missed “too strong”</span><span>circle absolutes (必ず, なくなる)</span></div>' +
        '<div class="jn1-b-lr"><span>聴解 integrated</span><span>stopped at the first idea</span><span>wait for やっぱり / けど</span></div>' +
        '<div class="jn1-b-en">Sunday: 20 minutes — reread the log, pick next week’s three fixes, adjust the hours.</div>', { w: 752, cls: 'jn1-b-box purple hidden' }) +
      moral('p-moral', 'Test first, plan in phases, measure weekly — and give the most time to the weakest part'),
    steps: [
      { line: plAt('# An N1 plan', 'Week 1: a timed mock'), say: 'Start with a <b>timed mock</b> in week 1. Ravi (a learner) scores lowest in <b>reading</b> — that gap drives the whole plan.', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('学習計画', 'がくしゅうけいかく', 'a 16-week N1 plan'));
        plTl(x, -1, false); x.on('p-w0', 'now', true);
        x.paint(PL_ALL, 'p-strip p-tl p-diag p-split');
      }, wait: 5400 },
      plPhase(0, plAt('1–4 基礎固め'), 'Weeks 1–4, <b>foundations</b>: grammar patterns in your own sentences, 120 new words a week, and one untimed essay a day.'),
      plPhase(1, plAt('5–10 拡充'), 'Weeks 5–10, <b>build volume</b>: timed essays, daily shadowing and integrated listening, 100 words a week, a second mock in week 6.'),
      plPhase(2, plAt('11–14 実戦'), 'Weeks 11–14, <b>timed practice</b>: full sections against the clock, mocks in weeks 11 and 13, new words only from your misses.'),
      plPhase(3, plAt('15–16 仕上げ'), 'Weeks 15–16, <b>review and rest</b>: no new words, a final mock, then a light week. Check the official site for the current format.'),
      { line: plAt('New words a week'), say: 'New words: 120 → 100 → 60 → 0 a week adds up to <b>' + PL_CUM[15].toLocaleString('en') + '</b> — on top of the words you already know. Spaced repetition keeps them.', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('語彙の目標', 'ごいのもくひょう', 'vocabulary target (an example)'));
        plTl(x, -1, false); x.on('p-voc', 'fade', false); x.on('p-spd', 'fade', true);
        x.paint(PL_ALL, 'p-strip p-tl p-voc p-spd');
      }, wait: 5200 },
      { line: plAt('Reading: 300 → 450'), say: 'Reading speed: from <b>300</b> to <b>450</b> characters a minute. A 1,500-character essay drops from ' + plMin(300) + ' to ' + plMin(450) + ' — time you need for the questions.', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('読む速さ', 'よむはやさ', 'reading speed target (an example)'));
        plTl(x, -1, false); x.on('p-voc', 'fade', true); x.on('p-spd', 'fade', false);
        x.paint(PL_ALL, 'p-strip p-tl p-voc p-spd');
      }, wait: 5200 },
      { line: plAt('Full mocks', 'Most hours to the weakest'), say: 'Five full mocks (weeks 1, 6, 11, 13, 15) check progress. Each week has about <b>' + PL_HOURS + '</b> hours, and the weakest section — reading — gets the most.', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('模試と時間配分', 'もしとじかんはいぶん', 'mocks and weekly hours'));
        plTl(x, -1, true);
        x.paint(PL_ALL, 'p-strip p-tl p-diag p-split');
      }, wait: 5200 },
      { line: plAt('Error log', 'Sunday: 20-minute'), say: 'Every miss goes in an <b>error log</b>: what, why, and the fix. A 20-minute Sunday review turns the log into next week’s plan.', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('誤答ノート', 'ごとうノート', 'the error log'));
        plTl(x, -1, true);
        x.paint(PL_ALL, 'p-strip p-tl p-log');
      }, wait: 5200 },
      { line: plAt('- General method'), say: 'The plan in one line: <b>test first</b>, four phases, numbers you can measure, and most time on the weakest part. Adjust it every Sunday.', run: function (a) {
        var x = X(a);
        x.t('p-strip', jp('学習計画', 'がくしゅうけいかく', 'test · plan · measure · adjust'));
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
        ['Three grammar formats', 'choose the form · build the sentence (★) · grammar in a passage (described in general terms)'],
        ['Unofficial', 'these items are original practice; the real test’s item counts and mix can differ'],
        ['Form checks', 'na-adj stem + 極まりない · V-dict + までもない · 見る/聞く + にたえない · 想像 + にかたくない'],
        ['★ items', 'write the full order first; the ★ is usually not the first or last piece you can fix'],
        ['Passage items', 'the answer depends on the sentences around the blank: hearsay (〜という), viewpoint (にとって), connectors']
      ],
      pitfalls: [
        'Choosing by meaning alone — many wrong options fail on what they attach to.',
        'Answering a ★ item before writing the whole order.',
        'Reading only the blank’s sentence in a passage item.',
        'Not logging misses — the same mistake comes back.'
      ],
      uses: [
        'Do a short set daily and keep a running error log by kind (meaning / order / form).',
        'Turn every miss into a minimal pair you write yourself.',
        'Time a set: if one item takes over a minute, mark it and move on.'
      ],
      interview: [
        { q: 'How do you solve a ★ (sentence building) item?', a: 'Fix the end first (what the final grammar needs), link pieces that must go together (object + verb), write the whole order, then read off the 3rd slot.' },
        { q: 'Why is “にたえない” wrong after 中止する?', a: 'にたえない attaches to verbs like 見る / 聞く (unbearable to watch) or feeling nouns (感謝にたえない); it does not mean “no need”.' }
      ]
    },
    'n1-mock-reading': {
      facts: [
        ['Task types', 'content questions on short/medium/long passages · comparing two texts · an opinion essay · finding information (general terms)'],
        ['Pointer words', 'それ / この / そうした usually refer to something just before'],
        ['Claim signs', 'last paragraph, のである, AではなくB, 〜かどうかが…を左右する'],
        ['Info search', 'conditions from the question → scan only for them → apply every ※ rule'],
        ['Distractors', 'twisted detail, too strong (absolutes), not in the text, one skipped rule in a sum']
      ],
      pitfalls: [
        'Reading the whole notice before the question.',
        'Missing a ※ rule like 割増しの対象外 (not subject to the surcharge).',
        'Choosing an option because it reuses words from the text.',
        'Spending too long on one passage — set a time per question.'
      ],
      uses: [
        'Real notices (gyms, city halls, event pages) are perfect information-search practice — write your own question for one.',
        'For every answer, underline the line that proves it.',
        'The same skills help with Japanese contracts, rules and price lists at work.'
      ],
      interview: [
        { q: 'A question asks what 「それ」 refers to. Where do you look?', a: 'Just before it — usually the previous sentence or clause. Then check the option paraphrases that, and that it fits the sentence (e.g. a trigger must be an event).' },
        { q: 'How do you avoid traps in a price-calculation question?', a: 'List the conditions first, pick the item that fits all of them, apply each rule in order (surcharge on what, flat fees), and check that each wrong option is a skipped rule.' }
      ]
    },
    'n1-plan': {
      facts: [
        ['Length', '16 weeks × about 10 hours = about 160 hours (an example; scale to your time)'],
        ['Phases', '基礎固め 1–4 · 拡充 5–10 · 実戦 11–14 · 仕上げ 15–16'],
        ['Vocabulary', '120/100/60/0 new words a week = 1,320 new words on top of what you know'],
        ['Reading speed', 'example targets 300 → 450 characters a minute; measure your own baseline in week 1'],
        ['Official info', 'test dates, format and scoring change — always check the official JLPT site before you plan']
      ],
      pitfalls: [
        'Studying only your favourite section — the weakest one decides whether you pass.',
        'Adding new words until the last day — weeks 15–16 are for review.',
        'Skipping the week-1 mock because you feel unready; it is a measurement, not a verdict.',
        'Copying someone else’s plan without adjusting the hours to your gaps.'
      ],
      uses: [
        'Put the mocks and Sunday reviews in your calendar first, then fill the rest.',
        'Track three numbers weekly: new words, characters per minute, mock % per section.',
        'The general planning method (goals, spaced review, interleaving) is in the Learning How to Learn track; this lesson adds N1-specific numbers.'
      ],
      interview: [
        { q: 'Why start with a mock instead of a textbook?', a: 'It shows where the gap is, so hours go where they raise the score most. Without it, people over-study what they already like.' },
        { q: 'How would you change this plan if you only had 8 weeks?', a: 'Keep the shape but shorten each phase, cut new words to those from misses, hold two mocks (weeks 1 and 6), and spend most time on the weakest section.' }
      ]
    }
  });
})();
