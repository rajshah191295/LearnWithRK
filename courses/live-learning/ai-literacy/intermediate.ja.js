/* AI Literacy for Non-engineers track — Intermediate (level 'mid'): what training data means, why models
 * hallucinate, bias in data, images / voice / deepfakes.
 * Stage is 800 x 450 px. Notes are [key, text] pairs; steps find their lines by key with `at` (throws if missing).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Classes and ids start with tailiteracy-m- (kit: tailiteracy-k- in core.css; CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var bar = function (id, label) {
    return '<div class="tailiteracy-k-brow"><span>' + label + '</span><div class="tailiteracy-k-track"><i class="tailiteracy-k-fill" id="' + id +
      '"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, pct, t, txt) { a.css(id, 'width', pct + '%'); a.text(id + '-v', txt || pct + '%'); tone(a, id, t || 'blue'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'tailiteracy-k-off'); else a.rm(ids, 'tailiteracy-k-off'); };
  var S = [];

  /* ======================= 1. What "training data" means ======================= */
  var n1 = notes('training-data', [
    ['h1', '# 「学習データ」とは'],
    ['p1', 'モデルが学んだ例'],
    ['b1', ''],
    ['h2', '# どこから来るか'],
    ['s1', '- 公開Webページ、書籍、記事'],
    ['s2', '- キャプション付きの写真'],
    ['s3', '- 人がラベル付け・評価した例'],
    ['b2', ''],
    ['h3', '# クリーニング'],
    ['c1', '- 重複、スパム、個人情報を除去'],
    ['c2', '- 量より質が大事'],
    ['b3', ''],
    ['h4', '# 知り得ないこと'],
    ['k1', '- カットオフ日以降のこと'],
    ['k2', '- 自社の社内ファイル'],
    ['k3', '- データ内でまれだった話題'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 知っているのはカットオフまでのデータの中身だけ']
  ]);
  /* fictional model "ExampleBot": data mix in % */
  var MIX = [['公開Webページ', 62], ['書籍・記事', 18], ['キャプション付き写真', 12], ['人によるラベル', 8]];
  /* per 100 pages collected: removed as copies, spam, personal details */
  var CLEAN = [['重複', 25], ['スパム', 10], ['個人情報', 5]];
  var KEPT = 100 - sum(CLEAN.map(function (c) { return c[1]; }));
  /* not in the data: [label, share %] */
  var MISSING = [['昨日のニュース', 0], ['PaperKiteの価格表', 0], ['少数言語のテキスト', 2]];
  if (sum(MIX.map(function (m) { return m[1]; })) !== 100 || KEPT !== 60) throw new Error('training-data: data');
  var YEARS = [2022, 2023, 2024, 2025, 2026], CUT = 2025.25; /* data ends at the end of March 2025 */
  var yPct = function (y) { return Math.round((y - YEARS[0]) / (YEARS[YEARS.length - 1] - YEARS[0]) * 100); };
  var p1 = painter('tailiteracy-m-t-s0 tailiteracy-m-t-s1 tailiteracy-m-t-s2 tailiteracy-m-t-s3 tailiteracy-m-t-bk tailiteracy-m-t-md ' +
    'tailiteracy-m-t-tl tailiteracy-m-t-ms tailiteracy-m-t-moral');
  var SRC = 'tailiteracy-m-t-s0 tailiteracy-m-t-s1 tailiteracy-m-t-s2 tailiteracy-m-t-s3';
  /* the whole data picture: sources wired in (with shares?), cleaning shown?, timeline filled?, missing bars? */
  var data = function (a, o) {
    MIX.forEach(function (m, k) {
      a.css('tailiteracy-m-t-x' + k, 'width', (o.mix ? m[1] : 0) + '%');
      a.text('tailiteracy-m-t-p' + k, o.mix ? m[1] + '%' : '');
      if (o.src) a.draw('tailiteracy-m-t-l' + k); else a.rm('tailiteracy-m-t-l' + k, 'drawn');
    });
    a.draw('tailiteracy-m-t-l4');
    off(a, 'tailiteracy-m-t-cl', !o.clean);
    a.css('tailiteracy-m-t-kn', 'width', (o.tl ? yPct(CUT) : 0) + '%');
    MISSING.forEach(function (m, k) { setBar(a, 'tailiteracy-m-t-m' + k, o.ms ? Math.max(m[1], 1) : 0, 'red', m[1] + '%'); });
  };
  var ALLON = { src: 1, mix: 1, clean: 1, tl: 1, ms: 1 };
  S.push({
    level: 'mid', id: 'training-data', title: '「学習データ」とは', pillar: 'データ', file: 'training-data.md',
    tag: '<b>学習データ</b>とは、モデルが学んだ例の山です。何が入っていて、何が入っていないかが重要です。',
    code: n1.code,
    html:
      svg(MIX.map(function (m, k) { return wire('tailiteracy-m-t-l' + k, 'M 208 ' + (36 + k * 54) + ' L 254 92'); }).join('') +
        wire('tailiteracy-m-t-l4', 'M 504 60 L 552 60')) +
      MIX.map(function (m, k) {
        return I('tailiteracy-m-t-s' + k, 20, 14 + k * 54, '<div class="tailiteracy-m-src">' + m[0] + '<small id="tailiteracy-m-t-p' + k + '"></small></div>',
          { w: 186, cls: 'card ' + ['blue', 'purple', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      I('tailiteracy-m-t-bk', 258, 14, '<div class="hd">学習データ</div><div class="tailiteracy-k-sub">ExampleBotの例の内訳</div>' +
        '<div class="tailiteracy-m-stack">' + MIX.map(function (m, k) { return '<i class="tailiteracy-m-s' + k + '" id="tailiteracy-m-t-x' + k + '"></i>'; }).join('') + '</div>' +
        '<div class="tailiteracy-m-leg">' + MIX.map(function (m, k) { return '<span><i class="tailiteracy-m-s' + k + '"></i>' + m[1] + '%</span>'; }).join('') + '</div>' +
        '<div id="tailiteracy-m-t-cl"><div class="tailiteracy-k-line tailiteracy-k-bad">100ページあたりの除去: ' +
        CLEAN.map(function (c) { return c[1] + ' ' + c[0]; }).join(' · ') + '</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">残した数: ' + KEPT + ' / 100</div></div>',
        { w: 246, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-t-md', 558, 14, '<div class="hd">モデル: ExampleBot</div><div class="tailiteracy-k-sub">データから学んだパターン</div>',
        { w: 222, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-t-tl', 20, 250, '<div class="hd">知っている範囲（日付別）</div><div class="tailiteracy-m-tl">' +
        '<div class="tailiteracy-m-axis"></div><div class="tailiteracy-m-known" id="tailiteracy-m-t-kn"></div>' +
        YEARS.map(function (y) { return '<span class="tailiteracy-m-yr" style="left:' + yPct(y) + '%">' + y + '</span>'; }).join('') +
        '<div class="tailiteracy-m-cut" style="left:' + yPct(CUT) + '%"></div><span class="tailiteracy-m-cutl" style="right:calc(' + (100 - yPct(CUT)) + '% + 8px)">カットオフ：2025年3月</span></div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">「PaperKiteが先週発表したものは？」知り得ません。</div>',
        { w: 500, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-t-ms', 558, 126, '<div class="hd">データに占める割合</div>' +
        MISSING.map(function (m, k) { return bar('tailiteracy-m-t-m' + k, m[0]); }).join('') +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">データ内でまれ = 回答が弱い</div>',
        { w: 222, cls: 'card red tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-t-moral', 'モデルが知っているのは、カットオフ日までのデータの中身だけ'),
    steps: [
      { line: n1.at('h1', 'p1'), say: '<b>学習データ</b>とは、モデルが学んだ例の山です。モデルにできることはすべてそこから来ています。', run: function (a) {
        p1(a, 'tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, {});
      }, wait: 3200 },
      { line: n1.at('h2', 's1', 's2'), say: 'ExampleBotのようなチャットボットでは<b>公開Webページ、書籍、記事</b>から、画像なら<b>キャプション付きの写真</b>から集めます。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1 });
        a.send('tailiteracy-m-t-s0', 'tailiteracy-m-t-bk', 'テキスト'); a.later(300, function () { a.send('tailiteracy-m-t-s2', 'tailiteracy-m-t-bk', '写真'); });
      }, wait: 3800 },
      { line: n1.at('s1', 's2', 's3'), say: '内訳が重要です。ExampleBotのデータでは、Webページが<b>62%</b>、書籍18%、キャプション付き写真12%、人がラベル付けした例8%です。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1, mix: 1 });
      }, wait: 4000 },
      { line: n1.at('s3'), say: '<b>ラベル</b>付きの部分は人の作業です。写真に印を付け、回答を評価し、良い例を書きます。その選択もモデルを形作ります。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1, mix: 1 }); a.flash('tailiteracy-m-t-s3');
      }, wait: 3600 },
      { line: n1.at('h3', 'c1', 'c2'), say: '生のデータは雑多です。100ページごとに、重複25、スパム10、個人情報を含む5を除去し、<b>60</b>を残します。大きさより清潔さです。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md'); data(a, { src: 1, mix: 1, clean: 1 }); a.flash('tailiteracy-m-t-cl');
      }, wait: 4000 },
      { line: n1.at('h4', 'k1'), say: '収集は<b>カットオフ日</b>で止まります。ExampleBotのデータは2025年3月までなので、先週の出来事は知り得ません。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl'); data(a, { src: 1, mix: 1, clean: 1, tl: 1 });
      }, wait: 4000 },
      { line: n1.at('k2', 'k3'), say: '昨日のニュースや自社の価格表など、そもそも<b>データにない</b>ものもあります。まれな話題には弱い回答しかできません。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl tailiteracy-m-t-ms'); data(a, ALLON);
      }, wait: 4000 },
      { line: n1.at('k2'), say: 'だから社内のAIツールはモデルを<b>自社の文書</b>につなぎます。モデルは言語能力を、文書は事実を提供します。', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl tailiteracy-m-t-ms'); data(a, ALLON); a.flash('tailiteracy-m-t-md');
      }, wait: 3800 },
      { line: n1.at('h5', 't1'), say: '回答を信じる前に問いましょう。これは<b>データに含まれて</b>いそうか、<b>カットオフより前</b>のことか？', run: function (a) {
        p1(a, SRC + ' tailiteracy-m-t-bk tailiteracy-m-t-md tailiteracy-m-t-tl tailiteracy-m-t-ms tailiteracy-m-t-moral'); data(a, ALLON);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Why models hallucinate ======================= */
  var n2 = notes('why-hallucinate', [
    ['h1', '# モデルがハルシネーションを起こす理由'],
    ['p1', 'ハルシネーション：自信満々のでっち上げの回答'],
    ['b1', ''],
    ['h2', '# どう起こるか'],
    ['w1', '- 回答らしい見た目を予測する'],
    ['w2', '- 空白は指摘されず、埋められる'],
    ['w3', '- 役に立つように聞こえるよう訓練された'],
    ['b2', ''],
    ['h3', '# 問題が出やすいところ'],
    ['x1', '- 出典、引用、リンク'],
    ['x2', '- 名前、数字、日付'],
    ['b3', ''],
    ['h4', '# 減らすには'],
    ['f1', '- 元の文章を渡す'],
    ['f2', '- 各事実の出典を引用させる'],
    ['f3', '- 「不確かなら言って」と伝える'],
    ['f4', '- 頼りにするものはすべて確認する'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 流暢さは確認済みとは違う']
  ]);
  /* the bot's three citations: [text, exists?] */
  var CITES = [
    ['Sato & Lee（2021）「柔軟な働き方とチームの成果」', true],
    ['Ogawa（2020）「実践ハイブリッドオフィス」', true],
    ['Kimura（2019）「東京企業のリモートチーム」', false]
  ];
  var PIECES = ['姓 & 姓', '(2019)', '「…働き方と…」', '「…のチーム…」', '…学会誌'];
  /* Mina's test: 20 questions each way, answers with an invented detail */
  var TEST_N = 20, BAD_PLAIN = 3, BAD_SRC = 1;
  var pc = function (n) { return Math.round(n / TEST_N * 100); };
  if (CITES.filter(function (c) { return !c[1]; }).length !== 1 || pc(BAD_PLAIN) !== 15 || pc(BAD_SRC) !== 5) throw new Error('why-hallucinate: data');
  var p2 = painter('tailiteracy-m-h-chat tailiteracy-m-h-pool tailiteracy-m-h-why tailiteracy-m-h-test tailiteracy-m-h-fix tailiteracy-m-h-moral');
  var cites = function (a, n, checked) {
    CITES.forEach(function (c, k) {
      var id = 'tailiteracy-m-h-c' + k;
      off(a, id, k >= n);
      a.rm(id, 'tailiteracy-k-ok tailiteracy-k-bad');
      off(a, 'tailiteracy-m-h-ok' + k + ' tailiteracy-m-h-no' + k, true);
      if (k < checked) { a.add(id, c[1] ? 'tailiteracy-k-ok' : 'tailiteracy-k-bad'); off(a, (c[1] ? 'tailiteracy-m-h-ok' : 'tailiteracy-m-h-no') + k, false); }
    });
  };
  var test = function (a) {
    setBar(a, 'tailiteracy-m-h-b0', pc(BAD_PLAIN), 'red', BAD_PLAIN + ' / ' + TEST_N);
    setBar(a, 'tailiteracy-m-h-b1', pc(BAD_SRC), 'green', BAD_SRC + ' / ' + TEST_N);
  };
  S.push({
    level: 'mid', id: 'why-hallucinate', title: 'モデルがハルシネーションを起こす理由', pillar: '限界', file: 'hallucinate.md',
    tag: 'モデルは良い回答が<b>どう見えるか</b>を予測するので、事実が足りないと、もっともらしいもので空白を埋めます。',
    code: n2.code,
    html:
      I('tailiteracy-m-h-chat', 20, 14, '<div class="hd">Minaがチャットボットに質問</div>' +
        '<div class="tailiteracy-k-line">Mina：日本のハイブリッドワークに関する研究を3つ教えて。</div>' +
        CITES.map(function (c, k) {
          return '<div class="tailiteracy-k-line tailiteracy-m-cite" id="tailiteracy-m-h-c' + k + '"><span>' + c[0] + '</span>' +
            '<span class="tailiteracy-k-tag green" id="tailiteracy-m-h-ok' + k + '">実在 ✓</span><span class="tailiteracy-k-tag red" id="tailiteracy-m-h-no' + k + '">存在しない ✗</span></div>';
        }).join(''), { w: 450, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-h-pool', 490, 14, '<div class="hd">何百万回も見てきた形</div><div class="tailiteracy-k-chips">' +
        PIECES.map(function (p) { return '<span class="chip purple">' + p + '</span>'; }).join('') + '</div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:8px">ありそうな部品をつなげ、本物の研究らしく見せます。</div>',
        { w: 290, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-h-why', 490, 14, '<div class="hd">なぜ起こるか</div>' +
        '<div class="tailiteracy-k-line">回答らしい見た目を予測する</div>' +
        '<div class="tailiteracy-k-line">「わかりません」と言わずに空白を埋める</div>' +
        '<div class="tailiteracy-k-line">役に立つように聞こえるよう訓練された</div>', { w: 290, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-h-test', 20, 238, '<div class="hd">Minaのテスト：作り話を含む回答</div>' +
        bar('tailiteracy-m-h-b0', '質問のみ') + bar('tailiteracy-m-h-b1', '資料 +「不確かなら言って」'),
        { w: 450, cls: 'card gray tailiteracy-k-wrap hidden', style: '--tailiteracy-lw:180px;' }) +
      I('tailiteracy-m-h-fix', 490, 190, '<div class="hd">減らすには</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">元の文章を渡す</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">各事実の引用元を求める</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">「わかりません」を許す</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">名前、数字、リンクを確認</div>', { w: 290, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-h-moral', '流暢さは確認済みとは違う'),
    steps: [
      { line: n2.at('h1'), say: 'Minaは報告書の背景資料が必要です。チャットボットに、日本のハイブリッドワークに関する<b>研究を3つ</b>尋ねます。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat'); cites(a, 0, 0);
      }, wait: 3200 },
      { line: n2.at('h1'), say: '2秒で、著者、年、タイトル付きの整った引用が3つ並びます。本物の研究に<b>見えます</b>。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat'); cites(a, 3, 0); a.flash('tailiteracy-m-h-c0 tailiteracy-m-h-c1 tailiteracy-m-h-c2');
      }, wait: 3400 },
      { line: n2.at('h2', 'w1'), say: 'どうやって書いたのでしょう？何百万回も見てきた<b>形</b>、「姓（年）、タイトル」からです。部品を予測しています。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-pool'); cites(a, 3, 0);
      }, wait: 3800 },
      { line: n2.at('x1'), say: 'Minaは図書館のデータベースで1つずつ確認します。最初の2つは<b>実在します</b>。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-pool'); cites(a, 3, 2);
      }, wait: 3200 },
      { line: n2.at('p1', 'x1', 'x2'), say: '3つ目は<b>存在しません</b>。本物らしい著者、本物らしいタイトル、でも作り話。これが<b>ハルシネーション</b>です。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-pool'); cites(a, 3, 3); a.flash('tailiteracy-m-h-c2');
      }, wait: 3800 },
      { line: n2.at('w1', 'w2', 'w3'), say: 'なぜ？回答らしい見た目を予測し、空白を指摘せず<b>埋めてしまい</b>、役に立つように聞こえるよう訓練されているからです。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-why'); cites(a, 3, 3);
      }, wait: 4000 },
      { line: n2.at('h4', 'f1', 'f3'), say: 'Minaは20問をテストします。質問のみでは<b>20問中3問</b>に作り話が含まれました。資料と「不確かなら言って」を添えると<b>20問中1問</b>です。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-why tailiteracy-m-h-test'); cites(a, 3, 3); test(a);
      }, wait: 4200 },
      { line: n2.at('f1', 'f2', 'f3', 'f4'), say: '減っても、ゼロではありません。そこで各事実の<b>引用</b>も求め、名前、数字、リンクは自分で確認します。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-test tailiteracy-m-h-fix'); cites(a, 3, 3); test(a);
      }, wait: 4000 },
      { line: n2.at('h5', 't1'), say: '滑らかな回答は確認済みの回答ではありません。頼りにするもの、人に渡すものはすべて<b>検証</b>しましょう。', run: function (a) {
        p2(a, 'tailiteracy-m-h-chat tailiteracy-m-h-test tailiteracy-m-h-fix tailiteracy-m-h-moral'); cites(a, 3, 3); test(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Bias in data ======================= */
  var n3 = notes('bias-in-data', [
    ['h1', '# データのバイアス'],
    ['p1', 'モデルは過去の判断のパターンをまねる'],
    ['b1', ''],
    ['h2', '# 例'],
    ['e1', '- 過去の採用：職歴の空白があると内定が少ない'],
    ['e2', '- モデルは「空白 = 低評価」を学ぶ'],
    ['e3', '- 古い習慣を、さらに強く繰り返す'],
    ['b2', ''],
    ['h3', '# 列を消すだけでは不十分な理由'],
    ['d1', '- 他の項目が代わりになり得る'],
    ['d2', '- 例：「前職からの年数」'],
    ['b3', ''],
    ['h4', '# すべきこと'],
    ['f1', '- グループごとに結果を比べる'],
    ['f2', '- 例を修正し、バランスを取る'],
    ['f3', '- 不採用は人が確認する'],
    ['f4', '- 導入後も確認を続ける'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 確認しなければ、AIは過去を繰り返す']
  ]);
  /* Sakura Systems' past decisions (5 years) and the model's new shortlist; fictional */
  var PAST = [['職歴の空白なし', 200, 60], ['職歴の空白あり', 100, 10]];
  var NEW = [['職歴の空白なし', 100, 32], ['職歴の空白あり', 50, 3]];
  var rate = function (r) { return Math.round(r[2] / r[1] * 100); };
  var CUTOFF = 60, AIKO = 41;
  var RATIO = Math.round(rate(NEW[1]) / rate(NEW[0]) * 100) / 100;
  if (rate(PAST[0]) !== 30 || rate(PAST[1]) !== 10 || rate(NEW[0]) !== 32 || rate(NEW[1]) !== 6 || RATIO !== 0.19 || AIKO >= CUTOFF) throw new Error('bias-in-data: data');
  var p3 = painter('tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px tailiteracy-m-b-fix tailiteracy-m-b-moral');
  var past = function (a, on) { PAST.forEach(function (r, k) { setBar(a, 'tailiteracy-m-b-p' + k, on ? rate(r) : 0, k ? 'red' : 'blue', on ? rate(r) + '%' : ''); }); };
  var newr = function (a) { NEW.forEach(function (r, k) { setBar(a, 'tailiteracy-m-b-n' + k, rate(r), k ? 'red' : 'blue'); }); };
  var aiko = function (a, on) { setBar(a, 'tailiteracy-m-b-as', on ? AIKO : 0, 'red', on ? String(AIKO) : ''); off(a, 'tailiteracy-m-b-ar', !on); };
  S.push({
    level: 'mid', id: 'bias-in-data', title: 'データのバイアス', pillar: '公平性', file: 'bias.md',
    tag: '過去の判断で学習したモデルは、不公平なものも含め、確認しない限り<b>その習慣をまねます</b>。',
    code: n3.code,
    html:
      I('tailiteracy-m-b-past', 20, 14, '<div class="hd">Sakura Systems：過去の内定（5年分）</div>' +
        PAST.map(function (r, k) { return bar('tailiteracy-m-b-p' + k, r[0]); }).join('') +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">' + PAST[0][2] + ' / ' + PAST[0][1] + ' 対 ' + PAST[1][2] + ' / ' + PAST[1][1] + ' の応募者が内定</div>',
        { w: 360, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-md', 400, 14, '<div class="hd">モデルが学んだこと</div><div class="tailiteracy-k-line tailiteracy-k-bad">職歴の空白 → 低評価</div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">誰もこのルールを書いていません。例から生まれました。</div>', { w: 380, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-ak', 400, 136, '<div class="hd">新しい応募者：Aiko</div>' +
        '<div class="tailiteracy-k-sub">高いスキル · 親の介護で2年の空白</div>' + bar('tailiteracy-m-b-as', 'モデルの点数') +
        '<div class="tailiteracy-k-sub">面接の基準点: ' + CUTOFF + '</div>' +
        '<div class="tailiteracy-m-flag" id="tailiteracy-m-b-ar"><span class="tailiteracy-k-tag red">自動で不採用</span></div>',
        { w: 380, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-new', 20, 152, '<div class="hd">モデルの選考結果、新規応募者150人</div>' +
        NEW.map(function (r, k) { return bar('tailiteracy-m-b-n' + k, r[0]); }).join('') +
        '<div class="tailiteracy-k-sub" style="margin-top:6px">' + NEW[0][2] + ' / ' + NEW[0][1] + ' 対 ' + NEW[1][2] + ' / ' + NEW[1][1] + ' · 比率 ' + RATIO + '</div>',
        { w: 360, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-px', 20, 278, '<div class="hd">「空白」の列を消す？</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">「前職からの年数」でまだ分かってしまう</div>', { w: 360, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-b-fix', 400, 278, '<div class="hd">すべきこと</div><div class="tailiteracy-m-grid2">' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">グループ別に結果を比較</div><div class="tailiteracy-k-line tailiteracy-k-ok">例を修正</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">不採用を人が確認</div><div class="tailiteracy-k-line tailiteracy-k-ok">確認を継続</div></div>',
        { w: 380, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-b-moral', '結果を確認しなければ、AIは過去を繰り返す'),
    steps: [
      { line: n3.at('h1', 'p1'), say: 'Sakura Systemsは応募書類の一次選考にAIを使いたいと考えています。AIは<b>過去5年分の判断</b>から学びます。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past'); past(a, false);
      }, wait: 3200 },
      { line: n3.at('h2', 'e1'), say: '過去のデータ：職歴の空白がない応募者は<b>30%</b>が内定しましたが、空白がある人は<b>10%</b>だけでした。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past'); past(a, true);
      }, wait: 3800 },
      { line: n3.at('e1'), say: '空白のある人は仕事ができなかったのでしょうか？その兆候はありません。過去の管理職が<b>空白を警戒していた</b>だけ、つまり人の習慣です。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past'); past(a, true); a.flash('tailiteracy-m-b-p1');
      }, wait: 3600 },
      { line: n3.at('e2'), say: 'モデルはパターンを見つけます：<b>職歴の空白 → 低評価</b>。誰もそのルールを書いていません。例から生まれたのです。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md'); past(a, true);
      }, wait: 3600 },
      { line: n3.at('e2'), say: 'Aikoが応募します。高いスキル、親の介護で2年の空白。点数は<b>41</b>で、基準点60を下回ります。人の目に触れずに不採用です。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak'); past(a, true); aiko(a, true);
      }, wait: 4000 },
      { line: n3.at('e3'), say: '新規応募者150人では、選考通過は<b>32%</b>対<b>6%</b>。モデルは以前の差をさらに<b>大きく</b>しました。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new'); past(a, true); aiko(a, true); newr(a);
      }, wait: 4000 },
      { line: n3.at('h3', 'd1', 'd2'), say: '「空白」の列を消せばよい？<b>前職からの年数</b>など他の項目が代わりになります。パターンは忍び込んできます。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px'); past(a, true); aiko(a, true); newr(a);
      }, wait: 4000 },
      { line: n3.at('h4', 'f1', 'f2', 'f3', 'f4'), say: '導入前に<b>グループ別に結果を比較</b>し、例を修正し、不採用は人が確認し、確認を続けましょう。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px tailiteracy-m-b-fix'); past(a, true); aiko(a, true); newr(a);
      }, wait: 4000 },
      { line: n3.at('h5', 't1'), say: 'データは過去の選択の記録です。誰が漏れているかを確認しない限り、AIは<b>過去を繰り返します</b>。', run: function (a) {
        p3(a, 'tailiteracy-m-b-past tailiteracy-m-b-md tailiteracy-m-b-ak tailiteracy-m-b-new tailiteracy-m-b-px tailiteracy-m-b-fix tailiteracy-m-b-moral'); past(a, true); aiko(a, true); newr(a);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Images, voice and deepfakes ======================= */
  var n4 = notes('images-voice-deepfakes', [
    ['h1', '# 画像、音声、ディープフェイク'],
    ['p1', '同じ考え方：例から学ぶ'],
    ['b1', ''],
    ['h2', '# 画像'],
    ['i1', '- 何百万枚ものキャプション付き写真から学習'],
    ['i2', '- ノイズから始め、言葉に向けて整える'],
    ['i3', '- 結果は新しいもの：撮影されたことはない'],
    ['b2', ''],
    ['h3', '# 音声'],
    ['v1', '- 短い録音だけで声をまねられることも'],
    ['b3', ''],
    ['h4', '# ディープフェイク'],
    ['d1', '- 実在の人物の偽の動画や音声'],
    ['d2', '- 警告サイン：急ぎ、秘密、いつもと違う'],
    ['d3', '- 信頼済みの別の経路で確認する'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 本物らしい見た目や声は、もはや証拠ではない']
  ]);
  var FRAMES = [[10, 1], [6, 0.7], [3, 0.35], [0, 0]]; /* [blur px, noise opacity] per step of cleaning */
  var WAVE = [14, 30, 22, 40, 18, 34, 26, 44, 20, 36, 16, 28, 38, 24, 12, 32, 22, 40, 18, 26];
  var AMOUNT = 8000000, SAMPLE_S = 3;
  var yen = function (n) { return '¥' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  if (FRAMES.length !== 4 || WAVE.length !== 20 || yen(AMOUNT) !== '¥8,000,000') throw new Error('images-voice-deepfakes: data');
  var SIGNS = ['至急：「1時間以内に」', '秘密：「誰にも言うな」', '異例：新しい銀行口座', '異例の経路：承認システムではなく電話'];
  var p4 = painter('tailiteracy-m-d-img tailiteracy-m-d-voice tailiteracy-m-d-ken tailiteracy-m-d-leo tailiteracy-m-d-bub tailiteracy-m-d-sign tailiteracy-m-d-cb tailiteracy-m-d-moral');
  var frame = function (a, k) {
    a.css('tailiteracy-m-d-svg', 'filter', 'blur(' + FRAMES[k][0] + 'px)'); a.css('tailiteracy-m-d-nz', 'opacity', String(FRAMES[k][1]));
    FRAMES.forEach(function (f, j) { if (j <= k) a.add('tailiteracy-m-d-f' + j, 'tailiteracy-m-on'); else a.rm('tailiteracy-m-d-f' + j, 'tailiteracy-m-on'); });
  };
  var wave = function (a, cloned) { tone(a, 'tailiteracy-m-d-wv', cloned ? 'red' : 'purple'); off(a, 'tailiteracy-m-d-vc', !cloned); };
  var signs = function (a, n) { SIGNS.forEach(function (s, k) { off(a, 'tailiteracy-m-d-s' + k, k >= n); }); };
  var CALL = 'tailiteracy-m-d-img tailiteracy-m-d-voice tailiteracy-m-d-ken tailiteracy-m-d-leo tailiteracy-m-d-bub';
  S.push({
    level: 'mid', id: 'images-voice-deepfakes', title: '画像、音声、ディープフェイク', pillar: 'メディア', file: 'deepfakes.md',
    tag: 'AIは今や<b>リアルな画像や音声</b>を作れるため、「本物に見える」はもはや証拠ではありません。経路を確認しましょう。',
    code: n4.code,
    html:
      I('tailiteracy-m-d-img', 20, 14, '<div class="hd">「山のそばの赤い家」</div><div class="tailiteracy-m-pic">' +
        '<svg id="tailiteracy-m-d-svg" viewBox="0 0 230 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="230" height="128" fill="#9cc8f0"/><circle cx="186" cy="30" r="15" fill="#f6c445"/>' +
        '<path d="M0 104 L70 36 L120 84 L156 52 L230 112 L230 128 L0 128 Z" fill="#6b7f99"/><path d="M58 48 L70 36 L82 48 L74 46 L70 50 L64 46 Z" fill="#fff"/>' +
        '<rect y="104" width="230" height="24" fill="#5fa45a"/><rect x="92" y="78" width="44" height="32" fill="#d2463c"/><path d="M86 80 L114 58 L142 80 Z" fill="#8a2d27"/>' +
        '<rect x="108" y="92" width="12" height="18" fill="#3b2a20"/></svg><div class="tailiteracy-m-noise" id="tailiteracy-m-d-nz"></div></div>' +
        '<div class="tailiteracy-m-steps">' + FRAMES.map(function (f, k) { return '<span id="tailiteracy-m-d-f' + k + '">' + (k + 1) + '</span>'; }).join('') + '</div>',
        { w: 260, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-d-voice', 20, 244, '<div class="hd">音声サンプル</div><div class="tailiteracy-k-sub">' + SAMPLE_S + ' 秒（公開動画から）</div>' +
        '<div class="tailiteracy-m-wave purple" id="tailiteracy-m-d-wv">' + WAVE.map(function (h) { return '<i style="height:' + h + 'px"></i>'; }).join('') + '</div>' +
        '<div id="tailiteracy-m-d-vc"><span class="tailiteracy-k-tag red">複製された声：「Leo」</span></div>',
        { w: 260, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-d-ken', 310, 30, '<i>K</i><b>Kenji</b><small>経理</small>', { w: 90, cls: 'tailiteracy-k-av blue hidden' }) +
      I('tailiteracy-m-d-leo', 680, 30, '<i>L?</i><b>「Leo」</b><small>CEO?</small>', { w: 90, cls: 'tailiteracy-k-av red hidden' }) +
      I('tailiteracy-m-d-bub', 412, 18, '', { w: 256, cls: 'tailiteracy-k-bub red hidden' }) +
      I('tailiteracy-m-d-sign', 300, 132, '<div class="hd">警告サイン</div>' +
        SIGNS.map(function (s, k) { return '<div class="tailiteracy-k-line tailiteracy-k-warn" id="tailiteracy-m-d-s' + k + '">' + s + '</div>'; }).join(''),
        { w: 480, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-m-d-cb', 300, 300, '<div class="hd">別の経路</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">Kenjiが社員名簿の番号でLeoに電話：「電話なんてしていないよ。」</div>',
        { w: 480, cls: 'card green tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-m-d-moral', '本物らしい見た目や声は、もはや証拠ではない。経路を確認する'),
    steps: [
      { line: n4.at('h1', 'p1', 'h2', 'i1'), say: '画像ツールはチャットボットと同じ方法で学びました。<b>何百万枚ものキャプション付き写真</b>から、言葉を形や色と結び付けたのです。', run: function (a) {
        p4(a, 'tailiteracy-m-d-img'); frame(a, 0);
      }, wait: 3600 },
      { line: n4.at('i2'), say: '画像を作るときは、ランダムな<b>ノイズ</b>から始め、言葉が表すものへと少しずつ整えていきます。', run: function (a) {
        p4(a, 'tailiteracy-m-d-img'); frame(a, 1); a.later(500, function () { frame(a, 2); });
      }, wait: 3600 },
      { line: n4.at('i3'), say: '結果は写真のように見えますが、この家は<b>存在したことがありません</b>。誰も撮影していません。', run: function (a) {
        p4(a, 'tailiteracy-m-d-img'); frame(a, 3);
      }, wait: 3200 },
      { line: n4.at('h3', 'v1'), say: '音声も同じ仕組みです。公開動画などで誰かが話す<b>数秒</b>があれば、その声をまねられることがあります。', run: function (a) {
        p4(a, 'tailiteracy-m-d-img tailiteracy-m-d-voice'); frame(a, 3); wave(a, true);
      }, wait: 3800 },
      { line: n4.at('h4', 'd1'), say: '<b>ディープフェイク</b>とは、実在の人物の偽の動画や音声です。経理のKenjiに、CEOの声で電話がかかってきます。', run: function (a) {
        p4(a, CALL); frame(a, 3); wave(a, true);
        a.text('tailiteracy-m-d-bub', '「Kenji、Leoだ。新しい取引先に ' + yen(AMOUNT) + ' を1時間以内に送金してくれ。このことは内密に。」');
      }, wait: 4000 },
      { line: n4.at('d2'), say: 'Kenjiは<b>警告サイン</b>に気付きます：急ぎ、秘密、新しい銀行口座、そして通常の承認システムではなく電話であること。', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', '「Kenji、Leoだ。新しい取引先に ' + yen(AMOUNT) + ' を1時間以内に送金してくれ。このことは内密に。」');
      }, wait: 4200 },
      { line: n4.at('d3'), say: '彼は電話を切り、すでに信頼している経路である<b>社員名簿</b>の番号でLeoに電話します。本物のLeoは電話していませんでした。', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign tailiteracy-m-d-cb'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', '「Kenji、Leoだ。新しい取引先に ' + yen(AMOUNT) + ' を1時間以内に送金してくれ。このことは内密に。」');
      }, wait: 4000 },
      { line: n4.at('d3'), say: '良い目より良い習慣：既知の番号に<b>かけ直し</b>、どんな支払いも2人の承認を必須にしましょう。', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign tailiteracy-m-d-cb'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', '阻止：送金なし。ITセキュリティに報告済み。'); tone(a, 'tailiteracy-m-d-bub', 'green');
      }, wait: 3800 },
      { line: n4.at('h5', 't1'), say: '見ただけでは偽物を見抜けないこともあります。顔や声ではなく<b>経路を確認</b>しましょう。', run: function (a) {
        p4(a, CALL + ' tailiteracy-m-d-sign tailiteracy-m-d-cb tailiteracy-m-d-moral'); frame(a, 3); wave(a, true); signs(a, 4);
        a.text('tailiteracy-m-d-bub', '阻止：送金なし。ITセキュリティに報告済み。'); tone(a, 'tailiteracy-m-d-bub', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'training-data': {
      facts: [
        ['学習データ', 'モデルが学んだ例：テキスト、画像、音声、またはラベル付きの記録'],
        ['ラベル付け', '人が例に正解を付けたり、2つの回答のどちらが良いかを評価したりすること'],
        ['カットオフ日', 'データ収集が止まった時点。ツールが補わない限り、それ以降の出来事は分かりません'],
        ['データクリーニング', '学習前に重複、スパム、壊れた文章、個人情報を取り除くこと'],
        ['自社文書との連携', 'モデルを再学習させるのではなく、回答時に自社のファイルを読ませる社内ツール']
      ],
      pitfalls: [
        '詳しそうに聞こえるから、モデルが自社や製品、価格を知っていると思い込む。',
        'ツールがWeb検索できるか確認せずに、最近の出来事について質問する。',
        '“インターネット全体で学習した”から偏りがないと考える。一部の言語、意見、集団は他よりずっと少ないのです。'
      ],
      uses: [
        'ベンダーに聞く：モデルはどんなデータで学習し、それはどれくらい新しいか？',
        '自社固有の回答には、自社の文書をツールに渡す。',
        '珍しい話題、地域のルール、話者の少ない言語では回答の質が下がると考え、より念入りに確認する。'
      ],
      interview: [
        { q: 'なぜチャットボットは新製品を知らなかったのですか？', a: '学習データにはカットオフ日があり、社内ファイルも含まれていませんでした。文書を読めるツールを使うか、テキストを渡す必要があります。' },
        { q: '学習データにおける“量より質”とは？', a: 'きれいで正しく、関連性のある例のほうが、重複やスパム、誤りだらけの大量データより良いパターンを教えられます。' }
      ]
    },
    'why-hallucinate': {
      facts: [
        ['ハルシネーション', '自信がありそうに聞こえるが、事実、引用、名前、出典が作り話になっている回答'],
        ['なぜ起こるか', 'モデルはもっともらしい文章を予測します。学習や指示がない限り、“わかりません”と言う仕組みはありません'],
        ['グラウンディング', '回答を確認できるよう、与えた出典に結び付けること'],
        ['出典の確認', '引用された研究、事例、リンクを使う前に、自分で検索すること']
      ],
      pitfalls: [
        'AIが示した出典、引用、判例を、開かずにレポートに貼り付ける。',
        '誘導的な質問をする（“…を証明する研究を3つ挙げて”）：モデルは相手に合わせようとします。',
        '過去10回正しかったから、このツールはハルシネーションを起こさないと信じる。'
      ],
      uses: [
        '出典を渡してこう頼む：“このテキストだけを根拠に答え、該当する文を引用し、なければそう言って。”',
        'AIで候補となる出典を探し、実際のデータベースで1つずつ確認する。',
        'チームのルール：AIが出した数字、名前、リンクはすべて、チーム外に出す前に確認する。'
      ],
      interview: [
        { q: 'AIのハルシネーションとは、平易に言うと？', a: 'ツールが研究、引用、数字などを自信満々に作り上げてしまうことです。事実を確認するのではなく、良い答えらしく見えるものを予測するためです。' },
        { q: '顧客向けレポートを書くチームで、ハルシネーションを減らすには？', a: '出典の文書を渡し、事実には引用を求め、“わからない”と言うことを認め、送る前に名前、数字、リンクを人が確認します。' }
      ]
    },
    'bias-in-data': {
      facts: [
        ['バイアス（AIにおける）', '特定の集団にとって不当に不利な結果。多くは偏った過去のデータから学ばれる'],
        ['歴史的バイアス', 'データは過去の人間の判断を、癖も含めて記録している'],
        ['代わりの手がかり（代理変数）', '削除した情報を間接的に表してしまう項目。例：職歴の空白を示す“前職からの年数”'],
        ['集団ごとの比較', '集団ごとの結果の割合（選考通過、承認）を確認する。大きな差は警告サイン'],
        ['ルール', '多くの国が採用や融資などの判断を慎重に扱うべきものとしています。EU AI法は採用AIを高リスクに分類しています']
      ],
      pitfalls: [
        'コンピューターには意見がないから中立だと思い込む。',
        '慎重に扱うべき列を削除しただけで、結果を測らずにモデルは公平だとする。',
        '公平性を導入時に一度だけ確認し、その後は確認しない。'
      ],
      uses: [
        '採用、融資、保険、入学選考：導入前後に集団ごとの結果を比較する。',
        'カスタマーサービスの振り分け：特定の顧客がいつも遅い窓口に回されていないか確認する。',
        '自社と似たデータでの公平性テストの結果をベンダーに求める。'
      ],
      interview: [
        { q: '当社の採用ツールは性別や年齢を見ません。それでもバイアスはありえますか？', a: 'はい。過去の判断から学び、他の項目が削除した情報の代わりになることがあります。知るには集団ごとの結果を測る必要があります。' },
        { q: 'AIの選考ツールを導入する前に何を確認しますか？', a: '現実的なテストデータでの集団ごとの結果の割合、どんな例を誰がラベル付けしたか、不合格を人が見直す仕組み、そして監視を続ける計画です。' }
      ]
    },
    'images-voice-deepfakes': {
      facts: [
        ['画像生成AI', '説明文付きの画像から学び、テキストの説明から新しい画像を作るモデル'],
        ['音声クローン', '短い録音から人の声の特徴を写し取ること'],
        ['ディープフェイク', '実在の人物の、本物そっくりの偽の動画、画像、音声'],
        ['別経路での確認', 'すでに信頼している経路（登録済みの電話番号など）で依頼を確認すること'],
        ['コンテンツ表示', 'AIで作ったメディアに印や表示を付けるツールやサービスもある。役立つが、すべての偽物に付くわけではない']
      ],
      pitfalls: [
        '電話で聞き慣れた声や見慣れた顔を、本人確認の証拠として信じる。',
        '急ぎの依頼だからとすぐ動く：急がせるのは典型的な圧力の手口です。',
        '不自然な点を見つけることに頼る：よくできた偽物には何もないことがあります。'
      ],
      uses: [
        '支払いのルール：新しい口座や急ぎの送金は、折り返し電話と2人の承認が必要。',
        '上層部からの珍しい依頼に備え、確認の質問や合言葉を決めておく。',
        '正当な用途：製品イメージ、吹き替え、アクセシビリティ用の音声。同意と表示を前提に。'
      ],
      interview: [
        { q: '当社CEOの動画が出回っています。本物かどうか、どう確認しますか？', a: '元の出所と公式の発信元を探し、CEOの事務所に直接問い合わせ、信頼できる報道で同じ出来事を確認します。動画だけで判断してはいけません。' },
        { q: 'ディープフェイクによる支払い詐欺を防ぐ手順は？', a: '登録済みの番号への折り返し電話、送金の2人承認、そして口座情報の変更は通常のシステムで確認するというルールです。' }
      ]
    }
  });
})();
