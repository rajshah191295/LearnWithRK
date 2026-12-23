/* JLPT N3 (original practice) track — Real-world lessons (level 'pro'): a mock grammar set, a mock reading set,
 * and a 12-week N3 study plan.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state, so a deep link or fast-forward lands on the same picture as playback.
 * ALL questions, texts and plans are original, written for this site — not taken from textbooks or past JLPT
 * papers. This is unofficial practice: formats are described only in general terms. People and places are fictional.
 * Numbers on stage (fees, totals, scores) are computed from the fixed data below, with checks that throw if they drift.
 * CSS: realworld.css (prefix jn3-b-), plus the shared phrase / card / option styles in advanced.css. */
(function () {
  'use strict';
  var I = LL.item;

  var P = 'jn3-b-';
  var TONES = 'gray blue green red amber purple';
  var px = function (s) { return String(s).split(/\s+/).filter(Boolean).map(function (k) { return P + k; }).join(' '); };
  var it = function (k, x, y, html, o) { return I(P + k, x, y, html, o); };
  var moral = function (k, text) { return it(k, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '円'; };

  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('jlpt-n3 ' + name + ': note line not found: ' + arguments[k]);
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
      later: function (ms, fn) { a.later(ms, fn); },
      paint: function (all, on) {
        var keep = {};
        on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
        var off = all.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(px(off.join(' ')));
        if (on.trim()) a.show(px(on));
      }
    };
  };
  var jp = function (j, k, r, e) {
    return '<span class="jn3-b-jp">' + j + '</span>' + (k ? '<span class="jn3-b-kn">' + k + '</span>' : '') +
      (r ? '<span class="jn3-b-ro">' + r + '</span>' : '') + (e ? '<span class="jn3-b-en">' + e + '</span>' : '');
  };
  var strip = function (k, x, y, w) { return it(k, x, y, '', { w: w, cls: 'jn3-b-strip purple hidden' }); };

  var S = [];

  /* ======================= 1. Mock grammar set ======================= */
  var mgCode = [
    '# 文法 bunpō · 模擬文法セット',
    'オリジナルの非公式練習 · 8 問',
    '',
    '# 3 つの形式（一般的な説明）',
    'A 選ぶ: ( ) に合う形',
    'B 組み立てる: ★ に入る語はどれ？',
    'C 文章の文法: 接続詞',
    '',
    '# 問題',
    '1 原因: おかげで vs せいで',
    '2 変化: ようになった vs ことにした',
    '3 条件: 助言の なら',
    '4 受身: 〜に足を踏まれた',
    '5 使役: 〜に掃除させた',
    '6 伝聞: 上がるそうだ vs 上がりそうだ',
    '7 ★ 並べ替え: 〜ように言われて',
    '8 接続詞: しかし … そこで',
    '',
    '# セットの後で',
    'ミスはすべて、問題ごとではなく種類ごとに記録',
    '最も多い種類のレッスンを復習'
  ];
  var mgAt = finder(mgCode, 'n3-mock-grammar');
  /* item: format (0 A / 1 B / 2 C), type key, question, options, answer index, full sentence + kana + romaji + English, why */
  var MG = [
    { f: 0, ty: 'cause', q: '友だちが駅まで車で送ってくれた（　）、電車に間に合った。', o: ['せいで', 'おかげで', 'くせに', 'ように'], a: 1,
      s: ['友だちが駅まで車で送ってくれたおかげで、電車に間に合った。', 'ともだちが えきまで くるまで おくって くれた おかげで、でんしゃに まにあった。',
        'tomodachi ga eki made kuruma de okutte kureta okage de, densha ni maniatta.', '“Thanks to my friend driving me to the station, I made the train.”'],
      why: '感謝している良い結果 → <b>おかげで</b>。せいで は非難、くせに は批判を表します。' },
    { f: 0, ty: 'change', q: '毎日練習した結果、漢字が速く読める（　）。', o: ['ようにした', 'ことにした', 'ようになった', 'ことになった'], a: 2,
      s: ['毎日練習した結果、漢字が速く読めるようになった。', 'まいにち れんしゅう した けっか、かんじが はやく よめる ように なった。',
        'mainichi renshū shita kekka, kanji ga hayaku yomeru yō ni natta.', '“After practising every day, I became able to read kanji quickly.”'],
      why: '可能形 + <b>ようになる</b> = 能力の変化。ことにする は決定です。' },
    { f: 0, ty: 'cond', q: '京都に（　）、秋がいちばんいいですよ。', o: ['行くと', '行くなら', '行ったら', '行けば'], a: 1,
      s: ['京都に行くなら、秋がいちばんいいですよ。', 'きょうとに いくなら、あきが いちばん いいですよ。', 'Kyōto ni iku nara, aki ga ichiban ii desu yo.', '“If you’re going to Kyoto, autumn is the best time.”'],
      why: '相手の予定についての助言 → <b>なら</b>。助言は旅行の<b>前</b>に当てはまります。' },
    { f: 0, ty: 'voice', q: '電車の中で、知らない人に足を（　）。', o: ['踏んだ', '踏まれた', '踏ませた', '踏ませられた'], a: 1,
      s: ['電車の中で、知らない人に足を踏まれた。', 'でんしゃの なかで、しらない ひとに あしを ふまれた。', 'densha no naka de, shiranai hito ni ashi o fumareta.', '“On the train, a stranger stepped on my foot.”'],
      why: '人<b>に</b> + 受身：<b>自分に</b>対してされて、迷惑だった。' },
    { f: 0, ty: 'voice', q: '先生は学生たちに教室を掃除（　）。', o: ['させた', 'された', 'させられた', 'してくれた'], a: 0,
      s: ['先生は学生たちに教室を掃除させた。', 'せんせいは がくせいたちに きょうしつを そうじ させた。', 'sensei wa gakusei-tachi ni kyōshitsu o sōji saseta.', '“The teacher had the students clean the classroom.”'],
      why: '先生が他の人にさせる → 使役 <b>させる</b>。させられた なら 学生たちは先生に… となるはずです。' },
    { f: 0, ty: 'hear', q: 'ニュースによると、来週から電車の料金が（　）。', o: ['上がりそうだ', '上がるそうだ', '上がるようにする', '上がることにする'], a: 1,
      s: ['ニュースによると、来週から電車の料金が上がるそうだ。', 'ニュースに よると、らいしゅうから でんしゃの りょうきんが あがる そうだ。',
        'nyūsu ni yoru to, raishū kara densha no ryōkin ga agaru sō da.', '“According to the news, train fares go up from next week.”'],
      why: '〜によると + 普通形 + <b>そうだ</b> = 伝聞。上がりそうだ = “looks like it will go up”。' },
    { f: 1, ty: 'order', q: '先生に ＿＿ ＿＿ ★ ＿＿ 、もう一度書き直した。', o: ['言われて', '直す', '作文を', 'ように'], a: 3, ord: [2, 1, 3, 0],
      s: ['先生に作文を直すように言われて、もう一度書き直した。', 'せんせいに さくぶんを なおす ように いわれて、もう いちど かきなおした。',
        'sensei ni sakubun o naosu yō ni iwarete, mō ichido kakinaoshita.', '“My teacher told me to fix my essay, so I rewrote it once more.”'],
      why: 'まず組み立てる：作文を → 直す → <b>ように</b> → 言われて。★ は 3 番目の位置です。' },
    { f: 2, ty: 'conn', q: '私の町には、静かできれいな公園がある。（　）、夏休みになると子どもが多くて、ゆっくり本を読むことができない。そこで、最近は朝早く行くことにしている。',
      o: ['だから', 'しかし', 'たとえば', 'つまり'], a: 1,
      s: ['しかし、夏休みになると子どもが多くて、ゆっくり本を読むことができない。', 'しかし、なつやすみに なると こどもが おおくて、ゆっくり ほんを よむ ことが できない。',
        'shikashi, natsuyasumi ni naru to kodomo ga ōkute, yukkuri hon o yomu koto ga dekinai.', '“But in the summer holidays there are lots of children, so I can’t read in peace.”'],
      why: 'すてきな公園 → 問題点：<b>転換</b> → しかし。その後の そこで が筆者の対処を示します。' }
  ];
  var MG_FMT = [['A', '問題 A · 形を選ぶ'], ['B', '問題 B · 文の組み立て (★)'], ['C', '問題 C · 文章の文法']];
  var MG_TY = { cause: ['原因・理由', 'レッスン「文法：原因・理由」を復習'], change: ['変化と決定', 'レッスン「文法：変化と決定」を復習'],
    cond: ['Conditionals', 'レッスン「条件」を復習'], voice: ['受身と使役', 'レッスン「受身と使役」を復習'],
    hear: ['伝聞と推量', 'レッスン「伝聞と推量」を復習'], order: ['語順', '★ を探す前に文全体を組み立てる'],
    conn: ['接続詞', '「短文読解」の合図になる言葉を復習'] };
  MG.forEach(function (m, k) {
    if (!(m.a >= 0 && m.a < m.o.length) || !MG_TY[m.ty]) throw new Error('n3-mock-grammar: item ' + (k + 1));
    if (m.ord && (m.ord[2] !== m.a || m.ord.map(function (i) { return m.o[i]; }).join('') !== '作文を直すように言われて')) throw new Error('n3-mock-grammar: star order');
  });
  /* an example learner's result: missed items 3 and 5 */
  var MG_MISS = [2, 4];
  var MG_SCORE = MG.length - MG_MISS.length;
  var MG_LOG = {};
  MG.forEach(function (m, k) { var t = MG_LOG[m.ty] || (MG_LOG[m.ty] = [0, 0]); t[0]++; if (MG_MISS.indexOf(k) >= 0) t[1]++; });
  var MG_TYK = Object.keys(MG_LOG);
  if (MG.length !== 8 || MG_SCORE !== 6 || sum(MG_TYK.map(function (t) { return MG_LOG[t][0]; })) !== 8 || MG_LOG.voice[0] !== 2) throw new Error('n3-mock-grammar: score data');
  var MG_LINE = ['1 原因', '2 変化', '3 条件', '4 受身', '5 使役', '6 伝聞', '7 ★', '8 接続詞'];
  var MG_ALL = ['g-strip', 'g-trk', 'g-q', 'g-x', 'g-tip', 'g-ov', 'g-how', 'g-log', 'g-moral'];
  var mgTrack = function (x, cur) {
    range(MG.length).forEach(function (k) { x.on('g-t' + k, 'on', k < cur); x.on('g-t' + k, 'now', k === cur); });
  };
  var mgItem = function (x, k, shown) {
    var m = MG[k];
    x.t('g-strip', jp('文法 · 模擬問題', 'ぶんぽう · もぎ もんだい', 'bunpō · mogi mondai', 'grammar · 模擬問題 — オリジナルの非公式練習'));
    mgTrack(x, k);
    x.t('g-fmt', MG_FMT[m.f][1] + ' · 第 ' + (k + 1) + ' 問 / ' + MG.length);
    x.t('g-qq', m.q.replace('★', '<em>★</em>'));
    x.t('g-opts', m.o.map(function (op, i) {
      return '<span class="jn3-b-gopt' + (shown ? (i === m.a ? ' jn3-b-ok' : ' jn3-b-no') : '') + '"><b>' + (i + 1) + '</b>' + op + '</span>';
    }).join(''));
    x.on('g-q', 'long', m.f === 2);
    x.t('g-x', '<div class="jn3-b-lab">解答 · ' + (m.a + 1) + ' ' + m.o[m.a] + '</div>' + jp(m.s[0], m.s[1], m.s[2], m.s[3]) + '<div class="jn3-b-note">' + m.why + '</div>');
    x.t('g-tip', '出題: <b>' + MG_TY[m.ty][0] + '</b> · 間違えたら？ ' + MG_TY[m.ty][1] + '.');
    x.paint(MG_ALL, 'g-strip g-trk g-q' + (shown ? ' g-x g-tip' : ''));
  };
  var mgStep = function (k, say) {
    return { line: mgAt(MG_LINE[k]), say: say, run: function (a) {
      var x = X(a);
      mgItem(x, k, false);
      x.later(1900, function () { mgItem(x, k, true); });
    }, wait: 5200 };
  };
  S.push({
    level: 'pro', id: 'n3-mock-grammar', title: '模擬文法セット', pillar: '模擬試験', file: 'n3-mock-grammar.md',
    tag: '3 つの形式の<b>オリジナル</b>練習問題 8 問。1 問ずつ一時停止して答え、読みと理由を確認します。',
    code: mgCode.join('\n'),
    html: strip('g-strip', 110, 10, 580) +
      it('g-trk', 24, 66, MG.map(function (m, k) {
        return '<span id="' + P + 'g-t' + k + '">' + (k + 1) + ' <small>' + MG_FMT[m.f][0] + '</small></span>';
      }).join(''), { w: 752, cls: 'jn3-b-trk hidden' }) +
      it('g-q', 24, 108, '<div id="' + P + 'g-fmt" class="jn3-b-lab"></div><div id="' + P + 'g-qq" class="jn3-b-gq"></div><div id="' + P + 'g-opts" class="jn3-b-gopts"></div>',
        { w: 470, cls: 'jn3-b-card blue hidden' }) +
      it('g-x', 510, 108, '', { w: 266, cls: 'jn3-b-card green hidden' }) +
      it('g-tip', 24, 352, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      it('g-ov', 24, 108, '<div class="hd">3 つの形式 · 一般的な説明</div>' + MG_FMT.map(function (f, k) {
        var ex = ['雨が（　）そうだ。 → 1 降る 2 降り …', '＿＿ ＿＿ ★ ＿＿ → 4 つの部分を並べる', '(　) の空所がある短い文章 → 接続詞、文末表現'][k];
        return '<div class="jn3-b-row"><b>' + f[1] + '</b><span>' + ex + '</span></div>';
      }).join('') + '<div class="jn3-b-note">一般的な形式にならった非公式の練習です。実際の形式と時間は JLPT 公式サイトで確認してください。</div>',
        { w: 470, cls: 'jn3-b-card purple hidden' }) +
      it('g-how', 510, 108, '<div class="jn3-b-lab">このセットの使い方</div>' +
        '<div class="jn3-b-step"><b>1</b><kbd>Space</kbd> を押して 1 問ずつ一時停止</div>' +
        '<div class="jn3-b-step"><b>2</b>答えとその理由を言うか書く</div>' +
        '<div class="jn3-b-step"><b>3</b>再生して読みと理由を確認</div>' +
        '<div class="jn3-b-step"><b>4</b>ミスはすべて<em>種類</em>ごとに記録</div>', { w: 266, cls: 'jn3-b-card amber hidden' }) +
      it('g-log', 24, 108, '<div class="hd">ミス記録 · 結果の例: ' + MG_SCORE + ' / ' + MG.length + '（ミスした問題: ' + MG_MISS.map(function (k) { return k + 1; }).join('、') + '）</div>' +
        '<div class="jn3-b-log"><div class="jn3-b-lh"><span>種類</span><span>問題数</span><span>ミス</span><span>次の一手</span></div>' + MG_TYK.map(function (t) {
          var v = MG_LOG[t];
          return '<div class="jn3-b-lr' + (v[1] ? ' jn3-b-miss' : '') + '"><span>' + MG_TY[t][0] + '</span><span>' + v[0] + '</span><span>' + v[1] + '</span><span>' +
            (v[1] ? '復習 + 新しい問題 5 問' : '—') + '</span></div>';
        }).join('') + '</div>', { w: 752, cls: 'jn3-b-card amber hidden' }) +
      moral('g-moral', 'まず答え、それから理由を確認。ミスは種類ごとに記録'),
    steps: [
      { line: mgAt('# 3 つの形式', 'A 選ぶ', 'B 組み立てる', 'C 文章の文法'), say: '3 つの形式の<b>オリジナル</b>模擬セットです（形式は一般的な説明です）。1 問ずつ一時停止して答え、再生して確認しましょう。', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('文法 · 模擬問題', 'ぶんぽう · もぎ もんだい', 'bunpō · mogi mondai', 'grammar · 模擬問題 — オリジナルの非公式練習'));
        mgTrack(x, -1);
        x.paint(MG_ALL, 'g-strip g-trk g-ov g-how');
      }, wait: 4600 },
      mgStep(0, '問題 1 · <b>原因</b>。結果は良く、話し手は感謝しています。どの「なぜなら」が合うでしょう？'),
      mgStep(1, '問題 2 · <b>変化</b>。結果 (kekka, “as a result”) は決定ではなく変化を示します。'),
      mgStep(2, '問題 3 · <b>条件</b>。相手が京都に行くと言っています。あなたは助言します。'),
      mgStep(3, '問題 4 · <b>受身</b>。誰が、誰に対してしたのでしょう？ 人<b>に</b>が動作主を示します。'),
      mgStep(4, '問題 5 · <b>使役</b>。先生が主語で、学生に動作をさせています。'),
      mgStep(5, '問題 6 · <b>伝聞</b>。〜によると は情報源を示します。そうだ の前の形を見ましょう。'),
      mgStep(6, '問題 7 · <b>文の組み立て</b>。まず文全体を作り、それから ★ に入る部分を見つけます。'),
      mgStep(7, '問題 8 · <b>文章の文法</b>。空所の前と後の文を読みましょう。'),
      { line: mgAt('# セットの後で', 'ミスはすべて', 'レッスンを復習'), say: '得点が <b>' + MG_SCORE + ' / ' + MG.length + '</b> だったとします。ミスは問題ごとではなく<b>種類</b>ごとに記録します：ここでは条件と受身・使役です。まずそれらのレッスンを復習しましょう。', run: function (a) {
        var x = X(a);
        x.t('g-strip', jp('復習', 'ふくしゅう', 'fukushū', 'review — すべてのミスから学ぶ'));
        mgTrack(x, MG.length);
        x.paint(MG_ALL, 'g-strip g-trk g-log g-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 2. Mock reading set ======================= */
  var mrCode = [
    '# 読解 dokkai · 模擬読解セット',
    'オリジナルの非公式練習 · 2 つの文章',
    '',
    '# 文章の種類（一般的な説明）',
    'short notes & notices · essays',
    'longer texts · information to search',
    '',
    '# 文章 A · お知らせ（何をしなければならない？）',
    '1 まず問題: 誰が？ 何をしたい？',
    '2 ルールを探す: 締め切り、連絡先',
    '3 「〜ない場合」に注意: 〜場合',
    '',
    '# 文章 B · 情報検索',
    '4 条件を書き出す（表を見る前に）',
    '5 行を消す（条件 1 つずつ）',
    '6 注記を加える: 料金、追加料金',
    '7 誤りの選択肢 = 見落とした条件',
    '',
    '# セットの後で',
    'ミスを記録: 条件 · 単語 · 時間'
  ];
  var mrAt = finder(mrCode, 'n3-mock-reading');
  /* Text A — a notice from a café manager (fictional) */
  var MR_A = [
    ['来週の水曜日は、店の機械の点検があるため、', 0], ['午後2時に閉店します。', 1],
    ['水曜日の午後にシフトが入っている人は、', 0], ['木曜日か金曜日に変更できます。', 2],
    ['変更したい人は、', 0], ['今週の金曜日までに店長の大野に連絡してください。', 3],
    ['連絡がない場合、水曜日の午後はお休みになります。', 4]
  ];
  var MR_AQ = jp('水曜日の午後に働く予定だったカイさんは、木曜日に働きたい。カイさんはどうしなければならないか。', '', '',
    '“Kai was due to work on Wednesday afternoon and wants to work on Thursday instead. What must Kai do?”');
  var MR_AO = [['水曜日の午後2時までに店に行く。', 'go to the shop by 2 p.m. on Wednesday', '問われていない'],
    ['今週の金曜日までに大野さんに連絡する。', 'contact Ōno by this Friday', null],
    ['来週の木曜日に大野さんに連絡する。', 'contact Ōno next Thursday', '遅すぎる'],
    ['何もしなくていい。', 'do nothing', 'その場合、水曜日は休みになるだけ']];
  if (MR_AO.filter(function (o) { return o[2] === null; }).length !== 1 || MR_AO[1][2] !== null) throw new Error('n3-mock-reading: text A options');
  /* Text B — a community centre's cooking classes (fictional). start = hour, member / general fee */
  var MR_B = [
    { n: '和食の基本', r: 'washoku no kihon · basics', d: '火', we: false, t: '10:00–12:00', st: 10, m: 1500, g: 2000, x: '' },
    { n: 'パン作り', r: 'pan-zukuri · bread', d: '木', we: false, t: '19:00–21:00', st: 19, m: 2000, g: 2500, x: '' },
    { n: '親子でカレー', r: 'oyako de karē · family curry', d: '土', we: true, t: '10:00–12:00', st: 10, m: 1800, g: 2300, x: '子ども1人 +500円' },
    { n: '魚料理', r: 'sakana ryōri · fish', d: '日', we: true, t: '14:00–16:00', st: 14, m: 2200, g: 2700, x: '' }
  ];
  var MR_REG = 300;
  /* Rei: works until 19:30 on weekdays, wants a weekend afternoon class, alone, not a member, first time */
  var MR_WHY = MR_B.map(function (c) { return !c.we ? (c.st >= 19 ? 'Rei は 19:30 まで仕事' : '平日の午前') : (c.st < 12 ? '午前のクラス' : null); });
  var MR_FIT = MR_B.filter(function (c, k) { return MR_WHY[k] === null; });
  var MR_FEE = MR_FIT.length === 1 ? MR_FIT[0].g + MR_REG : -1;
  var MR_BO = [MR_FIT[0].m, MR_FIT[0].g, MR_FEE, MR_B[2].g + MR_REG];
  var MR_BA = 2;
  if (MR_FIT.length !== 1 || MR_FIT[0] !== MR_B[3] || MR_FEE !== 3000 || MR_BO.join(',') !== '2200,2700,3000,2600') throw new Error('n3-mock-reading: fee data');
  var MR_BTRAP = ['会員価格', '300円 の登録料を忘れた', null, 'カレーのクラス（午前のクラス）'];
  var MR_COND = [['平日は夜7時半まで仕事', 'works till 19:30 on weekdays'], ['週末の午後', 'a weekend afternoon'], ['一人で', 'alone'], ['会員ではない', 'not a member'], ['初めて', 'first time']];
  var MR_ALL = ['m-strip', 'm-types', 'm-memo', 'm-tab', 'm-qa', 'm-qb', 'm-tip', 'm-tipa', 'm-tipw', 'm-log', 'm-moral'];
  var mrA = function (x, o) {
    x.t('m-strip', jp('読解 · 模擬問題', 'どっかい · もぎ もんだい', 'dokkai · mogi mondai', 'reading · 模擬問題 — オリジナルの非公式練習'));
    [1, 2, 3, 4].forEach(function (k) { x.on('m-a' + k, 'on', (o.mark || []).indexOf(k) >= 0); });
    x.on('m-qa', 'key', !!o.key);
    range(MR_AO.length).forEach(function (k) { x.on('m-ao' + k, 'ok', !!o.judge && MR_AO[k][2] === null); x.on('m-ao' + k, 'no', !!o.judge && MR_AO[k][2] !== null); });
    var tk = o.wide ? 'm-tipw' : 'm-tipa';
    x.t(tk, o.tip || '');
    x.paint(MR_ALL, 'm-strip m-memo m-qa' + (o.tip ? ' ' + tk : ''));
  };
  var mrB = function (x, o) {
    x.t('m-strip', jp('情報検索', 'じょうほう けんさく', 'jōhō kensaku', 'information search — まず条件、次に表'));
    range(MR_B.length).forEach(function (k) {
      var out = (o.cross || 0) > 0 && MR_WHY[k] !== null;
      x.on('m-b' + k, 'out', out);
      x.on('m-b' + k, 'fit', (o.cross || 0) > 0 && MR_WHY[k] === null);
      x.t('m-bw' + k, out ? '✗ ' + MR_WHY[k] : (o.cross && MR_WHY[k] === null ? '✓ 合う' : ''));
    });
    x.on('m-tab', 'fee', !!o.fee);
    x.on('m-qb', 'ans', (o.cross || 0) > 0);
    range(MR_COND.length).forEach(function (k) { x.on('m-c' + k, 'on', (o.cond || 0) > k); });
    range(MR_BO.length).forEach(function (k) { x.on('m-bo' + k, 'ok', !!o.judge && k === MR_BA); x.on('m-bo' + k, 'no', !!o.judge && k !== MR_BA); });
    x.t('m-tip', o.tip || '');
    x.paint(MR_ALL, 'm-strip m-tab m-qb' + (o.tip ? ' m-tip' : ''));
  };
  S.push({
    level: 'pro', id: 'n3-mock-reading', title: '模擬読解セット', pillar: '模擬試験', file: 'n3-mock-reading.md',
    tag: '2 つの<b>オリジナル</b>練習文：お知らせ（「何をしなければならない？」）と、<b>すべての</b>条件に合う 1 つを探す教室の表。',
    code: mrCode.join('\n'),
    html: strip('m-strip', 110, 10, 580) +
      it('m-types', 24, 62, '<div class="hd">読解の文章の種類 · 一般的な説明</div>' +
        '<div class="jn3-b-row"><b>短い文章</b><span>メモ、お知らせ、メール · 「何をしなければならない？」「要点は？」を問う</span></div>' +
        '<div class="jn3-b-row"><b>エッセイ</b><span>中程度の長さの意見文 · 転換と筆者の考えを見つける</span></div>' +
        '<div class="jn3-b-row"><b>長い文章</b><span>複数の問題 · 先に問題を読み、順番に答える</span></div>' +
        '<div class="jn3-b-row"><b>情報検索</b><span>表、チラシ · 条件を書き出してから行を消す</span></div>' +
        '<div class="jn3-b-note">一般的な形式にならった非公式の練習です。実際の形式は JLPT 公式サイトで確認してください。</div>', { w: 752, cls: 'jn3-b-card purple hidden' }) +
      it('m-memo', 24, 62, '<div class="jn3-b-doc"><div class="jn3-b-dh"><b>件名：来週のシフトについて</b><small>kenmei: raishū no shifuto ni tsuite · Re: next week’s shifts</small></div>' +
        '<p>アルバイトのみなさん</p><p>' + MR_A.map(function (s) {
          return s[1] ? '<span id="' + P + 'm-a' + s[1] + '" class="jn3-b-mk">' + s[0] + '</span>' : s[0];
        }).join('') + '</p><p class="jn3-b-sig">店長　大野</p></div>', { w: 440, cls: 'jn3-b-card hidden' }) +
      it('m-qa', 480, 62, '<div class="jn3-b-lab">問題 A</div>' + MR_AQ + '<div class="jn3-b-mini">' + MR_AO.map(function (op, k) {
        return '<div id="' + P + 'm-ao' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + op[0] + '</span><span class="jn3-b-en">' + op[1] + '</span>' +
          '<i>' + (op[2] ? '✗ ' + op[2] : '✓ 変更のルール') + '</i></span></div>';
      }).join('') + '</div>', { w: 296, cls: 'jn3-b-card blue jn3-b-opts hidden' }) +
      it('m-tab', 24, 62, '<div class="jn3-b-dh"><b>市民センター　春の料理教室</b><small>shimin sentā · haru no ryōri kyōshitsu · spring cooking classes</small></div>' +
        '<div class="jn3-b-ct"><div class="jn3-b-ch"><span>クラス</span><span>曜日・時間</span><span>会員</span><span>一般</span></div>' + MR_B.map(function (c, k) {
          return '<div id="' + P + 'm-b' + k + '" class="jn3-b-cr"><span><b>' + 'ABCD'.charAt(k) + ' ' + c.n + '</b><small>' + c.r + '</small><i id="' + P + 'm-bw' + k + '"></i></span><span>' + c.d + ' ' + c.t +
            (c.x ? '<small>' + c.x + '</small>' : '') + '</span><span>' + yen(c.m) + '</span><span class="jn3-b-gen">' + yen(c.g) + '</span></div>';
        }).join('') + '</div><div class="jn3-b-small">※ 料金に材料費を含みます。 <span class="jn3-b-reg">一般の方は、初回のみ登録料' + yen(MR_REG) + 'が必要です。</span>' +
        '<small>ryōkin ni zairyōhi o fukumimasu. ippan no kata wa, shokai nomi tōrokuryō ' + MR_REG + '-en ga hitsuyō desu. · Fees include ingredients; non-members pay a one-time ' + MR_REG + ' yen fee.</small></div>',
        { w: 504, cls: 'jn3-b-card hidden' }) +
      it('m-qb', 544, 62, '<div class="jn3-b-lab">問題 B · Rei の条件</div>' + MR_COND.map(function (c, k) {
        return '<span id="' + P + 'm-c' + k + '" class="jn3-b-cond">' + c[0] + ' <small>' + c[1] + '</small></span>';
      }).join('') + '<div class="jn3-b-qline">レイさんが払うのはいくらか。<small>“How much will Rei pay?”</small></div><div class="jn3-b-mini">' + MR_BO.map(function (v, k) {
        return '<div id="' + P + 'm-bo' + k + '" class="jn3-b-opt"><b>' + (k + 1) + '</b><span><span class="jn3-b-jp">' + yen(v) + '</span><i>' + (MR_BTRAP[k] ? '✗ ' + MR_BTRAP[k] : '✓ ' + yen(MR_FIT[0].g) + ' + ' + yen(MR_REG)) + '</i></span></div>';
      }).join('') + '</div>', { w: 232, cls: 'jn3-b-card blue jn3-b-opts hidden' }) +
      it('m-tip', 24, 384, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      it('m-tipw', 24, 318, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      it('m-tipa', 24, 292, '', { w: 440, cls: 'jn3-b-tip hidden' }) +
      it('m-log', 24, 230, '<div class="hd">セットの後で · ミスを原因ごとに記録</div><div class="jn3-b-tags">' +
        '<span class="red">条件の見落とし<small>→ 先に条件を書き出す</small></span><span class="amber">知らない単語<small>→ 単語リストに追加</small></span><span class="blue">時間切れ<small>→ 文章ごとに時間を計る</small></span></div>',
        { w: 752, cls: 'jn3-b-card hidden' }) +
      moral('m-moral', 'まず問題 · 条件を書き出す · 行を消す · 注記を加える'),
    steps: [
      { line: mrAt('# 文章の種類', 'short notes', 'longer texts'), say: '読解ではいくつかの種類の文章が使われます。この模擬セットには<b>オリジナル</b>の文章が 2 つあります：お知らせと、検索する表です。方法は種類によって変わります。', run: function (a) {
        var x = X(a);
        x.t('m-strip', jp('読解 · 模擬問題', 'どっかい · もぎ もんだい', 'dokkai · mogi mondai', 'reading · 模擬問題 — オリジナルの非公式練習'));
        x.paint(MR_ALL, 'm-strip m-types');
      }, wait: 4400 },
      { line: mrAt('1 まず問題'), say: '文章 A、お知らせです。まず問題から：<b>Kai</b> は水曜日の午後に勤務で、<b>木曜日</b>を希望しています。Kai は何をしなければならないでしょう？', run: function (a) {
        mrA(X(a), { key: true, tip: '問題文のキーワード：<b>カイさん</b> · <b>水曜日の午後</b> · <b>木曜日</b>を希望 · どうしなければならないか (what must they do?)' });
      }, wait: 4200 },
      { line: mrAt('2 ルールを探す'), say: 'ルールを探します：水曜日は 2 時に閉店で、木曜日か金曜日に変更<b>できます</b>。ただし<b>今週の金曜日までに大野さんに連絡</b>しなければなりません。', run: function (a) {
        mrA(X(a), { key: true, mark: [1, 2, 3], wide: true, tip: jp('変更したい人は、今週の金曜日までに店長の大野に連絡してください。', 'へんこう したい ひとは、こんしゅうの きんようびまでに てんちょうの おおのに れんらく して ください。',
          'henkō shitai hito wa, konshū no kin’yōbi made ni tenchō no Ōno ni renraku shite kudasai.', '“Anyone who wants to change, please contact the manager, Ōno, by this Friday.”') });
      }, wait: 4600 },
      { line: mrAt('3 「〜ない場合」に注意'), say: '<b>連絡がない場合</b> — 「連絡しなかったら」— 水曜日はただ休みになります。つまり何もしなければ、Kai は木曜日に働けま<b>せん</b>。答え：<b>2</b>。', run: function (a) {
        mrA(X(a), { mark: [3, 4], judge: true, tip: '〜場合 (baai) = “in the case that”。連絡がない場合、… お休みになります — 連絡なし → シフトなし。' });
      }, wait: 4600 },
      { line: mrAt('4 条件を書き出す'), say: '文章 B、情報検索です。表を見る前に<b>Rei の条件</b>を書き出します：平日は 7 時半まで仕事、週末の午後、一人で、会員ではない、初めて。', run: function (a) {
        mrB(X(a), { cond: 5, tip: '会社員のレイさんは、平日は夜7時半まで仕事がある。週末の午後のクラスに一人で参加したい。会員ではなく、このセンターの教室は初めてだ。' +
          '<small>“Rei works until 7:30 p.m. on weekdays, wants a weekend afternoon class alone, is not a member, and is new to the centre.”</small>' });
      }, wait: 4800 },
      { line: mrAt('5 行を消す'), say: '条件を 1 つずつ使って行を消します：A は平日、B は 7 時開始で Rei はまだ仕事中、C は<b>午前</b>のクラス。合うのは <b>D</b> だけです。', run: function (a) {
        mrB(X(a), { cond: 5, cross: 1, tip: '消したもの：A（平日）· B（19:00、Rei は 19:30 まで仕事）· C（午前）→ <b>D 魚料理</b>、日曜 14:00。' });
      }, wait: 4600 },
      { line: mrAt('6 注記を加える'), say: '次は注記です：Rei は会員ではない → <b>' + yen(MR_FIT[0].g) + '</b>、さらに初回のみの登録料 <b>' + yen(MR_REG) + '</b> = <b>' + yen(MR_FEE) + '</b>.', run: function (a) {
        mrB(X(a), { cond: 5, cross: 1, fee: true, tip: '一般 ' + yen(MR_FIT[0].g) + ' + 登録料 ' + yen(MR_REG) + ' = <b>' + yen(MR_FEE) + '</b> · 「子ども +500円」の注記はクラス C だけのもので、ひっかけです。' });
      }, wait: 4600 },
      { line: mrAt('7 誤りの選択肢'), say: '誤りの選択肢はすべて<b>見落とした条件</b>から生まれます：会員価格、忘れた登録料、午前のクラス。', run: function (a) {
        mrB(X(a), { cond: 5, cross: 1, fee: true, judge: true, tip: '答え <b>3 · ' + yen(MR_FEE) + '</b>。選択肢が「ほぼ正しい」ように見えたら、どの条件を無視しているかを考えましょう。' });
      }, wait: 4400 },
      { line: mrAt('# セットの後で', 'ミスを記録'), say: 'セットの後は、ミスを<b>原因</b>ごとに記録します：条件の見落とし、知らない単語、時間。問題だけでなく原因を直しましょう。', run: function (a) {
        var x = X(a);
        mrB(x, { cond: 5, cross: 1, fee: true, judge: true });
        x.paint(MR_ALL, 'm-strip m-types m-log m-moral');
        x.t('m-strip', jp('復習', 'ふくしゅう', 'fukushū', 'review — ミスの原因を直す'));
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. A 12-week N3 plan ======================= */
  var plCode = [
    '# 12 週間の N3 計画（一例）',
    '出発点：N4 程度',
    '',
    '# 0 週目 · 実力測定',
    '模擬セットを 1 回 → 種類別のミス記録',
    '',
    '# 4 つの段階',
    'W1–4 土台 foundation · W5–8 伸ばす build',
    'W9–11 模試 mocks & fixes · W12 仕上げ taper',
    '',
    '# 1 日: 60 分 × 6 日',
    '漢字 15 · 語彙 15 · 文法 15 · 読解・聴解 15',
    '',
    '# 週ごとの目標',
    '漢字 30 · 単語の中で覚える',
    '語彙 100 · 文法 6、意味ごとにまとめて',
    '読解と聴解: 週 3 → 6 → 8',
    '',
    '# 9〜11 週目',
    '毎週末に模擬セット · 上位 2 種類を直す',
    '',
    '# 12 週目',
    '軽い復習 · 睡眠 · 試験当日の計画',
    '1 日休んだ？ 2 日分まとめてやらず、そのまま続ける'
  ];
  var plAt = finder(plCode, 'n3-plan');
  /* phases: [ja, kana, romaji, English, weeks, tone, targets per week] */
  var PL = [
    ['土台', 'どだい', 'dodai', 'foundation', 4, 'blue', { kanji: 30, vocab: 100, gram: 6, read: 3, listen: 3 }],
    ['伸ばす', 'のばす', 'nobasu', 'build', 4, 'green', { kanji: 30, vocab: 100, gram: 6, read: 6, listen: 6 }],
    ['模試', 'もし', 'moshi', 'mocks & fixes', 3, 'amber', { kanji: 20, vocab: 80, gram: 3, read: 8, listen: 8 }],
    ['仕上げ', 'しあげ', 'shiage', 'taper', 1, 'purple', { kanji: 0, vocab: 0, gram: 0, read: 4, listen: 4 }]
  ];
  var PL_ROWS = [['kanji', '漢字', 'kanji'], ['vocab', '語彙', 'goi · words'], ['gram', '文法', 'bunpō · grammar'], ['read', '読解', 'dokkai · passages'], ['listen', '聴解', 'chōkai · scripts']];
  var PL_WEEKS = sum(PL.map(function (p) { return p[4]; }));
  var PL_TOT = {};
  PL_ROWS.forEach(function (r) { PL_TOT[r[0]] = sum(PL.map(function (p) { return p[4] * p[6][r[0]]; })); });
  var PL_DAY = [['漢字', 15, 'blue'], ['語彙', 15, 'green'], ['文法', 15, 'amber'], ['読解・聴解', 15, 'purple']];
  var PL_MIN = sum(PL_DAY.map(function (d) { return d[1]; }));
  var PL_DAYS = 6;
  var PL_HOURS = PL_MIN * PL_DAYS * PL_WEEKS / 60;
  if (PL_WEEKS !== 12 || PL_MIN !== 60 || PL_HOURS !== 72 || PL_TOT.kanji !== 300 || PL_TOT.vocab !== 1040 || PL_TOT.gram !== 57 || PL_TOT.read !== 64 || PL_TOT.listen !== 64) throw new Error('n3-plan: plan data');
  /* an example error log after the week-9 mock */
  var PL_LOG = [['Conditionals', 4], ['Hearsay', 3], ['Reading time', 2], ['単語数', 1]];
  var PL_TOP = PL_LOG.slice().sort(function (p, q) { return q[1] - p[1]; }).slice(0, 2).map(function (p) { return p[0]; });
  if (PL_TOP.join(',') !== 'Conditionals,Hearsay' || sum(PL_LOG.map(function (p) { return p[1]; })) !== 10) throw new Error('n3-plan: log data');
  var PL_SPAN = [];
  PL.reduce(function (w, p) { PL_SPAN.push('W' + (w + 1) + (p[4] > 1 ? '–' + (w + p[4]) : '')); return w + p[4]; }, 0);
  if (PL_SPAN.join(' ') !== 'W1–4 W5–8 W9–11 W12') throw new Error('n3-plan: spans');
  var weekPhase = function (w) { var s = 0; for (var k = 0; k < PL.length; k++) { s += PL[k][4]; if (w < s) return k; } return -1; };
  var PL_ALL = ['p-strip', 'p-wk', 'p-leg', 'p-tab', 'p-day', 'p-base', 'p-kan', 'p-gr', 'p-rl', 'p-sum', 'p-log', 'p-end', 'p-tip', 'p-moral'];
  var plShow = function (x, o) {
    x.t('p-strip', jp('12週間の学習計画', 'じゅうにしゅうかんの がくしゅう けいかく', 'jūni-shūkan no gakushū keikaku', 'a 12-week N3 study plan — 一例。自分のレベルに合わせて調整'));
    range(PL_WEEKS).forEach(function (w) {
      x.on('p-w' + w, 'col', !!o.col);
      x.on('p-w' + w, 'now', (o.weeks || []).indexOf(w) >= 0);
      x.on('p-w' + w, 'dim', !!o.weeks && o.weeks.length > 0 && o.weeks.indexOf(w) < 0);
    });
    PL_ROWS.forEach(function (r, k) { x.on('p-r' + k, 'hl', (o.rows || []).indexOf(k) >= 0); });
    x.on('p-tab', 'tots', !!o.tot);
    x.t('p-tip', o.tip || '');
    x.paint(PL_ALL, 'p-strip p-wk' + (o.col ? ' p-leg' : '') + (o.tab ? ' p-tab' : '') + (o.side ? ' p-' + o.side : '') + (o.tip ? ' p-tip' : '') + (o.moral ? ' p-moral' : ''));
  };
  var rng = function (a, b) { var r = []; for (var k = a; k <= b; k++) r.push(k); return r; };
  S.push({
    level: 'pro', id: 'n3-plan', title: 'N3 の 12 週間計画', pillar: '学習計画', file: 'n3-plan.md',
    tag: '計画の一例：実力測定、4 つの段階、<b>1 日 60 分</b>、漢字・語彙・文法の週ごとの目標、9〜11 週目の模試、軽めの最終週。',
    code: plCode.join('\n'),
    html: strip('p-strip', 110, 10, 580) +
      it('p-wk', 24, 68, range(PL_WEEKS).map(function (w) {
        return '<span id="' + P + 'p-w' + w + '" class="jn3-b-wk ' + PL[weekPhase(w)][5] + '">W' + (w + 1) + '</span>';
      }).join(''), { w: 752, cls: 'jn3-b-wks hidden' }) +
      it('p-leg', 24, 106, PL.map(function (p) {
        return '<span class="jn3-b-ph ' + p[5] + '" style="flex:' + p[4] + '"><b>' + p[0] + '</b>' + (p[4] > 1 ? ' ' + p[2] + ' · ' + p[3] : '') + '</span>';
      }).join(''), { w: 752, cls: 'jn3-b-legs hidden' }) +
      it('p-tab', 24, 142, '<div class="jn3-b-pt"><div class="jn3-b-pth"><span>週あたり</span>' + PL.map(function (p, k) {
        return '<span class="' + p[5] + '">' + p[0] + '<small>' + PL_SPAN[k] + '</small></span>';
      }).join('') + '<span class="jn3-b-tc">12 週間</span></div>' + PL_ROWS.map(function (r, k) {
        return '<div id="' + P + 'p-r' + k + '" class="jn3-b-ptr"><span><b>' + r[1] + '</b><small>' + r[2] + '</small></span>' + PL.map(function (p) {
          return '<span>' + (p[6][r[0]] || '—') + '</span>';
        }).join('') + '<span class="jn3-b-tc"><b>' + PL_TOT[r[0]].toLocaleString('en-US') + '</b></span></div>';
      }).join('') + '</div>', { w: 440, cls: 'jn3-b-card hidden' }) +
      it('p-day', 484, 142, '<div class="jn3-b-lab">1 日 · ' + PL_MIN + ' 分、週 ' + PL_DAYS + ' 日</div>' + PL_DAY.map(function (d) {
        return '<div class="jn3-b-bar ' + d[2] + '"><span>' + d[0] + '</span><i style="width:' + d[1] * 6 + 'px"></i><b>' + d[1] + ' 分</b></div>';
      }).join('') + '<div class="jn3-b-tot">' + PL_MIN + ' 分 × ' + PL_DAYS + ' 日 × ' + PL_WEEKS + ' 週 = ' + PL_HOURS + ' 時間</div>', { w: 292, cls: 'jn3-b-card amber hidden' }) +
      it('p-base', 484, 142, '<div class="jn3-b-lab">0 週目 · 実力測定（約 1 時間）</div>' +
        '<div class="jn3-b-step"><b>1</b>模擬文法セットと模擬読解セットを 1 回ずつ解く</div><div class="jn3-b-step"><b>2</b>採点し、ミスを<em>種類</em>ごとに記録</div>' +
        '<div class="jn3-b-step"><b>3</b>リストから読める漢字を数える</div><div class="jn3-b-step"><b>4</b>毎日の時間と場所を決める</div>', { w: 292, cls: 'jn3-b-card purple hidden' }) +
      it('p-kan', 484, 142, '<div class="jn3-b-lab">漢字 · 単語の中で覚える</div>' +
        jp('予定・予約・予報', 'よてい・よやく・よほう', 'yotei · yoyaku · yohō', 'plan · booking · forecast — 1 つの漢字 予 で 3 つの単語') +
        '<div class="jn3-b-note">新しいカードは平日に、復習は毎日（間隔反復）。漢字は単独ではなく、必ず単語の中で読みます。</div>', { w: 292, cls: 'jn3-b-card blue hidden' }) +
      it('p-gr', 484, 142, '<div class="jn3-b-lab">文法 · 意味ごとにまとめる</div>' +
        '<div class="jn3-b-step"><b>W1</b>原因・理由 · おかげで・せいで</div><div class="jn3-b-step"><b>W2</b>変化 · ようになる・ことにする</div>' +
        '<div class="jn3-b-step"><b>W3</b>条件 · と・ば・たら・なら</div><div class="jn3-b-step"><b>W4</b>受身と使役</div>' +
        '<div class="jn3-b-step"><b>W5</b>伝聞 · そうだ・ようだ・らしい</div>', { w: 292, cls: 'jn3-b-card amber hidden' }) +
      it('p-rl', 484, 142, '<div class="jn3-b-lab">読解と聴解</div>' +
        '<div class="jn3-b-step"><b>読</b>まず問題 · 1 回に短い文章を 1 つ</div><div class="jn3-b-step"><b>聴</b>話す速さでスクリプトを読み、シャドーイングする</div>' +
        '<div class="jn3-b-step"><b>↑</b>段階が進むにつれて週 3 → 6 → 8</div>', { w: 292, cls: 'jn3-b-card purple hidden' }) +
      it('p-sum', 484, 142, '<div class="jn3-b-lab">12 週間 · 合計</div>' + PL_ROWS.map(function (r) {
        return '<div class="jn3-b-tl2"><b>' + PL_TOT[r[0]].toLocaleString('en-US') + '</b><span>' + r[1] + ' ' + r[2] + '</span></div>';
      }).join('') + '<div class="jn3-b-note">N4 の基礎に加えて ' + PL_TOT.kanji + ' 字の新しい漢字を覚えれば、非公式の N3 リストでよく使われる 600〜650 字に近づきます。</div>', { w: 292, cls: 'jn3-b-card green hidden' }) +
      it('p-log', 484, 142, '<div class="jn3-b-lab">9 週目の模試 · 種類別のミス</div>' + PL_LOG.map(function (p) {
        return '<div class="jn3-b-bar ' + (PL_TOP.indexOf(p[0]) >= 0 ? 'red' : 'gray') + '"><span>' + p[0] + '</span><i style="width:' + p[1] * 30 + 'px"></i><b>' + p[1] + '</b></div>';
      }).join('') + '<div class="jn3-b-tot">上位 2 つ → ' + PL_TOP.join(' + ') + ': それぞれ復習 + 新しい問題 10 問</div>', { w: 292, cls: 'jn3-b-card red hidden' }) +
      it('p-end', 484, 142, '<div class="jn3-b-lab">12 週目 · 仕上げ</div>' +
        '<div class="jn3-b-step"><b>✓</b>復習のみ：ミス記録、苦手な漢字、短い模試 1 回</div><div class="jn3-b-step"><b>✓</b>各セクションの時間配分を計画</div>' +
        '<div class="jn3-b-step"><b>✓</b>公式の受験案内を確認</div><div class="jn3-b-step"><b>✓</b>最後の 2 晩はよく眠る</div>', { w: 292, cls: 'jn3-b-card purple hidden' }) +
      it('p-tip', 24, 352, '', { w: 752, cls: 'jn3-b-tip hidden' }) +
      moral('p-moral', '毎日の短い学習 · 週ごとの目標 · 模試で弱い種類を見つける · 落ち着いた最終週'),
    steps: [
      { line: plAt('# 0 週目', '模擬セットを 1 回'), say: 'まず<b>実力測定</b>から：模擬セットを 1 回、正直に採点します。ミス記録が、各週を何に使うべきかを教えてくれます。この計画は N4 程度を想定しています。', run: function (a) {
        plShow(X(a), { side: 'base', tip: 'これは<b>一例</b>です。基礎が弱ければ土台の段階を延ばし、強ければ模試を早めに始めましょう。' });
      }, wait: 4400 },
      { line: plAt('# 4 つの段階', 'W1–4', 'W9–11'), say: '4 つの段階：<b>土台</b>（1〜4 週目）、<b>伸ばす</b>（5〜8 週目）、<b>模試と弱点の修正</b>（9〜11 週目）、そして 12 週目の軽い<b>仕上げ</b>。', run: function (a) {
        plShow(X(a), { col: true, side: 'base' });
      }, wait: 4200 },
      { line: plAt('# 1 日', '漢字 15 · 語彙 15'), say: '1 日は <b>' + PL_MIN + ' 分</b>、週 ' + PL_DAYS + ' 日です：15 分のブロックが 4 つ。12 週間で <b>' + PL_HOURS + ' 時間</b> です。', run: function (a) {
        plShow(X(a), { col: true, side: 'day', tip: '週末にまとめて長く学ぶより、毎日短く学ぶほうが効果的です：復習の回数が増え、忘れにくくなります。' });
      }, wait: 4400 },
      { line: plAt('漢字 30'), say: '<b>漢字</b>：最初の 2 つの段階では週 30 字。必ず<b>単語</b>の中で覚え、毎日間隔をあけて復習します。', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [0], side: 'kan', weeks: rng(0, 7) });
      }, wait: 4200 },
      { line: plAt('語彙 100'), say: '<b>語彙</b>：週 100 語（複合動詞も含む）。<b>文法</b>：週に約 6 項目を意味ごとにまとめて、1 週に 1 グループ。', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [1, 2], side: 'gr', weeks: rng(0, 4) });
      }, wait: 4400 },
      { line: plAt('読解と聴解'), say: '<b>読解と聴解</b>は段階ごとに増やします：週 3、次に 6、さらに 8。まず問題を読む、スクリプトをシャドーイングする、といった戦略を使いましょう。', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [3, 4], side: 'rl' });
      }, wait: 4200 },
      { line: plAt('# 週ごとの目標'), say: '合計：<b>' + PL_TOT.kanji + '</b> 字の漢字、<b>' + PL_TOT.vocab.toLocaleString('en-US') + '</b> 語の単語、<b>' + PL_TOT.gram + '</b> の文法項目、<b>' + PL_TOT.read + '</b> の文章を 12 週間で。', run: function (a) {
        plShow(X(a), { col: true, tab: true, tot: true, rows: [0, 1, 2, 3, 4], side: 'sum' });
      }, wait: 4600 },
      { line: plAt('# 9〜11 週目', '毎週末に模擬セット'), say: '9〜11 週目：毎週末に<b>模擬セット</b>。ミスを種類ごとに数え、翌週は<b>上位 2 つ</b>に時間を使います。', run: function (a) {
        plShow(X(a), { col: true, tab: true, rows: [], side: 'log', weeks: rng(8, 10) });
      }, wait: 4400 },
      { line: plAt('# 12 週目', '軽い復習'), say: '12 週目は<b>軽め</b>に：ミス記録と苦手な漢字を復習し、セクションごとの時間配分を計画し、公式の案内を確認して、よく眠りましょう。', run: function (a) {
        plShow(X(a), { col: true, tab: true, side: 'end', weeks: [11] });
      }, wait: 4200 },
      { line: plAt('1 日休んだ'), say: '1 日休んだ？ <b>2 日分まとめてやらず</b>、そのまま続けましょう。毎週日曜日に 10 分かけて 1 週間を確認し、翌週を調整します。', run: function (a) {
        plShow(X(a), { col: true, tab: true, tot: true, side: 'day', moral: true });
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n3-mock-grammar': {
      facts: [
        ['非公式の練習', 'ここの問題はすべてオリジナルで、一般的な形式をまねているだけです。実際の形式、時間、採点は JLPT 公式サイトで確認してください'],
        ['よくある 3 つの形式', '空所に合う形を選ぶ、部分を並べる（★）、短い文章の中の文法'],
        ['★ の問題', 'まず文全体を組み立て、それから ★ に入る部分を読み取る。★ だけを当て推量しない'],
        ['文章の文法', '接続詞（しかし, そこで, つまり）や文末表現は、空所の前と後の両方の文で決まる'],
        ['ミス記録', 'ミスを文法の種類ごとにまとめる。同じ種類で 3 回間違えるほうが、別々の 3 つの単発ミスより重要']
      ],
      pitfalls: [
        '文全体を読まずに、単独で「よさそうに聞こえる」選択肢を選ぶ。',
        '空所の前の語だけを確認する。文末が決め手になることが多い（例：ため の後の依頼）。',
        'ミスを見直さずに、たくさんのセットを解く。',
        '背後にある文法項目ではなく、同じ問題の答えを暗記する。'
      ],
      uses: [
        '5〜11 週目は 1 日おきに 8〜10 問のセットを 1 つ解き、ミスを種類ごとに記録する。',
        'ミスごとに、その文法項目を使った自分の文を 2 つ書く。',
        '間違えた問題を 1 週間後に、答えを見ずに解き直す。'
      ],
      interview: [
        { q: '★（文の組み立て）の問題はどう解きますか？', a: '文法的なつながり（助詞、ように + 言う など）を使ってまず文全体を組み立て、それから ★ の位置にどの部分が来るかを見ます。' },
        { q: 'ミスを問題ごとではなく種類ごとに記録するのはなぜですか？', a: '種類を見るとパターンがわかるからです：条件のミスが最も多いなら、そこに絞って復習するほうが、個々の問題を解き直すよりも得点が上がります。' }
      ]
    },
    'n3-mock-reading': {
      facts: [
        ['非公式の練習', 'お知らせと教室の表はオリジナルです。実際の試験の文章や問題数はさまざまなので、公式サイトを参照してください'],
        ['〜場合', 'baai · “in the case that” — 行動した場合・しなかった場合に何が起きるかのルール'],
        ['〜までに', 'made ni · “by (a deadline)”。〜まで = “until” — 典型的なひっかけ'],
        ['会員 / 一般', 'kaiin · 会員 / ippan · 一般：お知らせでは 2 種類の料金がよくある'],
        ['※', 'kome-jirushi · 注記の印。注記には料金、例外、条件が書かれていることが多い']
      ],
      pitfalls: [
        '問題文から条件を書き出す前に、表全体を読んでしまう。',
        '注記にある初回のみの料金や追加料金を忘れる。',
        'までに（期限）と まで（継続）を混同する。',
        '誰にも連絡しなかった場合どうなるかがお知らせに書いてあるのに、「何もしない」を選ぶ。'
      ],
      uses: [
        '実際のお知らせ：建物の規則、店のチラシ、イベントのページ。同じ「まず条件」の方法で練習する。',
        '情報検索の問題ごとに、表を読む前に条件をチェックリストとして書く。',
        '文章ごとに時間を計り、どの種類に時間がかかるかを記録する。'
      ],
      interview: [
        { q: '情報検索の問題を最も速く解く方法は何ですか？', a: '問題文から条件をすべて書き出し、条件を 1 つずつ使って行を消し、残った行に注記や追加料金を加えます。' },
        { q: 'こうした問題の誤りの選択肢が、答えに近い数字であることが多いのはなぜですか？', a: 'どれも条件を 1 つだけ無視しているからです（会員価格、料金、別の行）。最初に合ったところで止めず、すべての条件を確認する必要があります。' }
      ]
    },
    'n3-plan': {
      facts: [
        ['一例', '1 日約 1 時間学べる、N4 程度の人向けの計画。期間と目標は自分の基礎とスケジュールに合わせて調整する'],
        ['漢字と語彙', 'JLPT は公式の漢字・語彙リストを公表していない。N3 の学習リストではおよそ 600〜650 字がよく使われる（非公式の推定）'],
        ['間隔反復', '間隔を広げながら復習する（1 日、3 日、1 週間…）と、より少ない総時間でカードを記憶に残せる'],
        ['模試', '9〜11 週目は毎週末に時間を計ってセットを 1 つ解く。翌週の時間は最も弱い 2 つの種類に使う'],
        ['試験日', 'JLPT は多くの地域で年 2 回ほど実施されることが多いが、日程は国によって異なる。公式サイトで確認すること']
      ],
      pitfalls: [
        '新しい漢字を毎日増やすが、古い漢字を復習しない。',
        '文法だけをやり（進んでいる気がする）、読解と聴解を最後まで残す。',
        '1 日休んだ後に翌日の量を倍にして、燃え尽きる。',
        '最後の週に仕上げをせず、毎日フルの模試を受ける。'
      ],
      uses: [
        '計画を 1 ページに書く：週、段階、毎日のブロック、週ごとの目標。',
        '毎週日曜日：10 分かけて目標にチェックを付け、ミス記録を見て、翌週を調整する。',
        '各週の文法をこのトラックのレッスンと結びつける（原因、変化、条件、受身と使役、伝聞）。'
      ],
      interview: [
        { q: '12 週間同じやり方ではなく、段階に分けて計画するのはなぜですか？', a: '最初の数週間で知識（漢字、語彙、文法）を築き、後半の数週間で模試と弱い種類の修正によってそれを試験の力に変えるためです。仕上げの期間があれば、万全の状態で臨めます。' },
        { q: '結果が悪かった週の後はどうしますか？', a: 'ミス記録を見て、時間が問題だったなら目標を少し下げ、最も弱い 2 つの種類を翌週の最優先にします。一度にすべてを取り戻そうとしないことです。' }
      ]
    }
  });
})();
