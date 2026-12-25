/* Figma for Developers track: Real-world lessons (level 'pro'): a handoff review before the sprint, building a
 * Japanese UI from an English design, and a design-token drift incident. Stage is 800 x 450 px; NOTES panel.
 * Notes rows are [key, text]; steps find their lines by key, so translations never drift.
 * Every step paints its full end state (`when` + view(a, k)), so a jump looks exactly like playback.
 * Classes and ids: fgd4-* (realworld.css); shared fgd-* pieces live in core.css.
 * People, companies and figures (Hoshizora Pay, Kumo Travel, Sakura Mart) are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var cls = function (a, ids, c, on) { if (on) a.add(ids, c); else a.rm(ids, c); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        return [].map.call(arguments, function (k) {
          var i = keys.indexOf(k);
          if (i < 0) throw new Error(name + ': no note line ' + k);
          return i;
        });
      }
    };
  };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.when);
    S.push({
      level: 'pro', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
      steps: o.steps.map(function (st, k) {
        return {
          line: st.line, say: st.say, wait: st.wait || 3600,
          run: function (a) {
            ids.forEach(function (id) {
              var r = o.when[id];
              if (k >= r[0] && (r[1] === undefined || k <= r[1])) a.show(id); else a.hide(id);
            });
            if (o.view) o.view(a, k);
            if (st.fx) st.fx(a);
          }
        };
      })
    });
  };
  var lines = function (pre, rows) {
    return rows.map(function (t, k) { return '<div class="fgd-ln" id="' + pre + k + '">' + t + '</div>'; }).join('');
  };

  /* ======================= 1. Handoff Review Before the Sprint ======================= */
  var hoN = notes('fd-handoff', [
    ['h1', '# スプリント前のハンドオフレビュー'],
    ['p1', 'Hoshizora Pay（東京）: チェックアウト画面'],
    ['p2', '計画会議は明日。まずファイルをレビュー'],
    ['s1', ''],
    ['h2', '# 画面を順に見る'],
    ['p3', '- 状態: 読み込み中、エラー、空、無効'],
    ['p4', '- 内容: 長いテキスト、0 件、大きな数'],
    ['p5', '- システム: 変数、コンポーネント、デタッチされた部品'],
    ['s2', ''],
    ['h3', '# 見つけたものを仕分ける'],
    ['p6', '- デザイナーに聞く: デザインが変わる'],
    ['p7', '- コードで決める: システムがもう答えている'],
    ['s3', ''],
    ['h4', '# きちんと閉じる'],
    ['p8', '- コメントはまとめて1回、レイヤーに付ける'],
    ['p9', '- 確認事項リストを管理する'],
    ['p10', '- 見積もりは回答のあと。前ではない'],
    ['s4', ''],
    ['h5', '# まとめ'],
    ['p11', '- 足りない状態は隠れた作業']
  ]);
  /* [issue, kind, who decides, pin x, pin y, step it is found] */
  var ISSUES = [
    ['支払いに読み込み中の状態がない', 'state', 'ask', 196, 330, 1],
    ['エラー状態がない: カード拒否', 'state', 'ask', 40, 330, 1],
    ['長い店名がはみ出す', 'content', 'ask', 220, 76, 2],
    ['空のカートがデザインされていない', 'content', 'ask', 220, 120, 2],
    ['16進の色が3つ、変数でない', 'system', 'code', 150, 60, 3],
    ['支払いボタンがデタッチ', 'system', 'code', 40, 360, 4]
  ];
  var KIND = { state: '状態', content: '内容', system: 'システム' };
  var count = function (f, v) { return ISSUES.filter(function (x) { return x[f] === v; }).length; };
  var ASK = count(2, 'ask'), CODE = count(2, 'code'), PTS0 = 3, PTS1 = 5;
  if (ISSUES.length !== 6 || ASK !== 4 || CODE !== 2 || count(1, 'state') !== 2) throw new Error('fd-handoff: data drifted');
  lesson({
    id: 'fd-handoff', title: 'スプリント前のハンドオフレビュー', pillar: 'レビュー', file: 'handoff-review.md',
    tag: '見積もりの前に、<b>状態・内容・システム</b>の抜けをファイルで確認し、質問をまとめて1回で送りましょう。',
    n: hoN,
    html:
      I('fgd4-ho-mk', 30, 52, '<span class="fgd-flabel">チェックアウト · Ready for dev</span><div class="fgd4-mock"><div class="fgd4-h">注文内容</div>' +
        '<div class="fgd4-li"><span>はなびコーヒー</span><span>¥1,200</span></div><div class="fgd4-li"><span>ドリップバッグセット</span><span>¥2,400</span></div>' +
        '<div class="fgd4-li"><span>送料</span><span>¥500</span></div><div class="fgd4-tot"><span>合計</span><span>¥4,100</span></div>' +
        '<div class="fgd4-pay" id="fgd4-ho-pay">¥4,100 を支払う</div></div>', { w: 220, h: 320, cls: 'fgd-art hidden' }) +
      ISSUES.map(function (x, i) { return I('fgd4-ho-p' + i, x[3], x[4], String(i + 1), { cls: 'fgd4-pin hidden' }); }).join('') +
      I('fgd4-ho-log', 272, 40, '<div class="hd">レビューログ · Kenji</div>' +
        ISSUES.map(function (x, i) { return '<div class="fgd-row" id="fgd4-ho-r' + i + '"><i>' + (i + 1) + '</i><span id="fgd4-ho-t' + i + '">' + x[0] + '</span><em>' + KIND[x[1]] + '</em></div>'; }).join(''),
        { w: 300, cls: 'card gray fgd4-log hidden' }) +
      I('fgd4-ho-b0', 594, 40, '<div class="hd">Mei に聞く</div><div class="fgd4-n">' + ASK + '</div><div class="fgd-note">デザインが変わる</div>', { w: 186, cls: 'card amber fgd4-bin hidden' }) +
      I('fgd4-ho-b1', 594, 180, '<div class="hd">コードで決める</div><div class="fgd4-n">' + CODE + '</div><div class="fgd-note">トークンと Button がある</div>', { w: 186, cls: 'card green fgd4-bin hidden' }) +
      I('fgd4-ho-est', 272, 300, '<div class="fgd-note">見積もり: <b id="fgd4-ho-pts"></b></div>', { w: 300, cls: 'card purple hidden' }) +
      moral('fgd4-ho-moral', '足りない状態は隠れた作業。計画の前に見つけよう'),
    when: {
      'fgd4-ho-mk': [0], 'fgd4-ho-log': [1], 'fgd4-ho-p0': [1, 8], 'fgd4-ho-p1': [1, 8], 'fgd4-ho-p2': [2, 8], 'fgd4-ho-p3': [2, 8],
      'fgd4-ho-p4': [3, 8], 'fgd4-ho-p5': [4, 8], 'fgd4-ho-b0': [6], 'fgd4-ho-b1': [6], 'fgd4-ho-est': [8], 'fgd4-ho-moral': [9]
    },
    view: function (a, k) {
      ISSUES.forEach(function (x, i) {
        var id = 'fgd4-ho-r' + i;
        cls(a, id, 'fgd-off', k < x[5]);
        tone(a, id, k >= 6 ? (x[2] === 'ask' ? 'amber' : 'green') : k === 5 ? { state: 'blue', content: 'purple', system: 'red' }[x[1]] : null);
        a.text('fgd4-ho-t' + i, (k >= 7 && x[2] === 'ask' ? '✓ ' : '') + x[0]);
        tone(a, 'fgd4-ho-p' + i, k >= 6 ? (x[2] === 'ask' ? 'amber' : 'green') : 'red');
      });
      cls(a, 'fgd4-ho-mk', 'fgd-sel', k === 0);
      cls(a, 'fgd4-ho-b0', 'fgd-sel', k === 7);
      a.text('fgd4-ho-pts', PTS0 + ' → ' + PTS1 + ' ポイント（状態とエラーを含む）');
    },
    steps: [
      { line: hoN.at('h1', 'p1', 'p2'), say: 'Hoshizora Pay は東京の架空のフィンテック企業です。スプリント計画は明日 10:00、チェックアウト画面は <b>Ready for dev</b> です。Kenji がまずレビューします。', wait: 4000 },
      { line: hoN.at('h2', 'p3'), say: 'まず<b>状態</b>を見ます。支払いの読み込み中はどう見える？ カードが拒否されたら？ どちらも描かれていません。', fx: function (a) { a.flash('fgd4-ho-p0 fgd4-ho-p1'); } },
      { line: hoN.at('p4'), say: '次に<b>内容</b>: 40 文字の店名で行が崩れ、空のカートは誰も描いていません。', fx: function (a) { a.flash('fgd4-ho-p2 fgd4-ho-p3'); } },
      { line: hoN.at('p5'), say: '次に<b>システム</b>: 3つの色が変数ではなく生の16進コードです。見た目は合っていても、ダークモードについてきません。', fx: function (a) { a.flash('fgd4-ho-p4'); } },
      { line: hoN.at('p5'), say: '支払いボタンは<b>デタッチ</b>されたインスタンスです。本物の Button とパディングが少し違う、ただのフレームです。', fx: function (a) { a.flash('fgd4-ho-p5'); } },
      { line: hoN.at('h2'), say: 'ログには <b>' + ISSUES.length + '</b> 件: ' + count(1, 'state') + ' 件が状態、 ' + count(1, 'content') + ' 件が内容、 ' + count(1, 'system') + ' 件がシステム。種類で色分けすると、抜けがどこに集まっているかが見えます。', wait: 3800 },
      { line: hoN.at('h3', 'p6', 'p7'), say: '仕分けます。<b>' + ASK + '</b> 件はデザインが変わるので、デザイナーの Mei へ。<b>' + CODE + '</b> 件はシステムがもう答えています: トークンと本物の Button を使います。', wait: 4200 },
      { line: hoN.at('h4', 'p8', 'p9'), say: 'Kenji はコメントを<b>まとめて1回</b>レイヤーに付け、確認事項リストで管理します。Mei は会議の前に4件すべてに答えます。', wait: 4000 },
      { line: hoN.at('p10'), say: '状態とエラーを含めると、見積もりは <b>' + PTS0 + ' から ' + PTS1 + ' ポイント</b>に増えます。スプリントの途中で驚くより、今わかるほうがずっといい。', wait: 3800 },
      { line: hoN.at('h5', 'p11'), say: '足りない状態は<b>隠れた作業</b>です。計画の前に見つけましょう。' }
    ]
  });

  /* ======================= 2. Japanese UI: Text, Fonts and Line Breaks ======================= */
  var jaN = notes('fd-japanese-ui', [
    ['h1', '# 日本語 UI: 文字幅・フォント・改行'],
    ['p1', 'Kumo Travel は英語と日本語で提供する'],
    ['p2', 'デザインは英語版しかない'],
    ['s1', ''],
    ['h2', '# 幅'],
    ['p3', '- 日本語の1文字は約 1 em 幅'],
    ['p4', '- 固定幅のボタンは崩れる: hug を使う'],
    ['s2', ''],
    ['h3', '# 文字'],
    ['p5', '- 本文はもっと行の高さが必要'],
    ['p6', '- 欧文フォントには日本語のグリフがない'],
    ['p7', '- スタック: Noto Sans JP、ヒラギノ、游ゴシック'],
    ['s3', ''],
    ['h4', '# 改行'],
    ['p8', '- 禁則: 。や、を行頭に置かない'],
    ['p9', '- line-break: strict でより厳しいルールに'],
    ['p10', '- word-break: auto-phrase（Chromium）'],
    ['s4', ''],
    ['h5', '# ファイルでは'],
    ['p11', '- EN と JA のモードを持つ文字列変数'],
    ['p12', '- 日付と円は現地の書式で'],
    ['s5', ''],
    ['h6', '# まとめ'],
    ['p13', '- 本物の日本語テキストでデザインし、テストする']
  ]);
  var JA_LABEL = 'カートに入れる', EN_LABEL = 'Add to cart';
  var FS = 14, PADB = 12, FIXW = 110;
  var JA_W = JA_LABEL.length * FS, ROOM = FIXW - 2 * PADB, HUG = JA_W + 2 * PADB;
  if (JA_LABEL.length !== 7 || JA_W !== 98 || ROOM !== 86 || HUG !== 122 || !(JA_W > ROOM)) throw new Error('fd-japanese-ui: data drifted');
  var JA_CSS = [':lang(ja) body {', '  font-family: "Noto Sans JP",', '    "Hiragino Sans", "Yu Gothic", sans-serif;', '  line-height: 1.8;', '  line-break: strict;', '  word-break: auto-phrase;', '}'];
  var PARA = '東京駅から徒歩5分。朝食付きのプランは、前日まで変更できます。';
  lesson({
    id: 'fd-japanese-ui', title: '日本語 UI: 文字幅・フォント・改行', pillar: 'ローカライズ', file: 'japanese-ui.md',
    tag: '英語のデザインが<b>日本語のテキスト</b>に出会うと: ラベルは広く、行は高く、フォントは別、改行は厳しくなります。',
    n: jaN,
    html:
      I('fgd4-ja-btn', 30, 40, '<div class="hd">ボタン · 固定 ' + FIXW + '</div>' +
        '<div class="fgd4-brow">EN <span class="fgd4-jb" style="width:' + FIXW + 'px">' + EN_LABEL + '</span></div>' +
        '<div class="fgd4-brow" id="fgd4-ja-jrow">JA <span class="fgd4-jb" id="fgd4-ja-jb" style="width:' + FIXW + 'px">' + JA_LABEL + '</span></div>', { w: 360, cls: 'card gray hidden' }) +
      I('fgd4-ja-ctx', 410, 40, '<div class="hd">Kumo Travel</div><div class="fgd-note">3月に EN + JA でリリース。Figma ファイルには英語のフレームしかない。</div>', { w: 370, cls: 'card blue hidden' }) +
      I('fgd4-ja-calc', 410, 40, '<div class="hd">崩れる理由</div><div class="fgd-note" id="fgd4-ja-cv"></div>', { w: 370, cls: 'card red hidden' }) +
      I('fgd4-ja-lh', 30, 178, '<div class="hd">行の高さ</div><div class="fgd4-lbl">1.5</div><div class="fgd4-para">' + PARA + '</div>' +
        '<div class="fgd4-lbl">1.8</div><div class="fgd4-para fgd4-lh">' + PARA + '</div>', { w: 360, cls: 'card purple hidden' }) +
      I('fgd4-ja-kin', 30, 178, '<div class="hd">禁則とフレーズ</div>' +
        '<div class="fgd4-two"><div><div class="fgd4-lbl">✗ 悪い例</div><span class="fgd4-brk" id="fgd4-ja-k0">変更できます<br><mark>。</mark>ご確認ください</span></div>' +
        '<div><div class="fgd4-lbl">✓ strict</div><span class="fgd4-brk">変更できます。<br>ご確認ください</span></div></div>' +
        '<div class="fgd4-two" id="fgd4-ja-ph"><div><div class="fgd4-lbl">✗ 語の途中</div><span class="fgd4-brk">朝食付きのプ<br><mark>ラン</mark>です</span></div>' +
        '<div><div class="fgd4-lbl">✓ auto-phrase</div><span class="fgd4-brk">朝食付きの<br>プランです</span></div></div>', { w: 360, cls: 'card amber hidden' }) +
      I('fgd4-ja-str', 30, 178, '<div class="hd">文字列変数 · モード</div>' +
        '<div class="field"><i>cart/add</i><b>Add to cart · カートに入れる</b></div><div class="field"><i>trip/change</i><b>Change plan · プランを変更</b></div>' +
        '<div class="fgd4-lbl">書式</div><div class="fgd4-fmt"><div class="field"><i>日付</i><b>Dec 25, 2026 · 2026年12月25日</b></div>' +
        '<div class="field" id="fgd4-ja-yen"><i>価格</i><b>¥12,800（小数なし）</b></div></div>', { w: 360, cls: 'card green hidden' }) +
      I('fgd4-ja-css', 410, 178, '<div class="hd">日本語テキスト用の CSS</div><div class="fgd-code">' + lines('fgd4-ja-c', JA_CSS) + '</div>', { w: 370, cls: 'card green hidden' }) +
      moral('fgd4-ja-moral', '本物の日本語テキストでデザインし、テストする'),
    when: {
      'fgd4-ja-btn': [0], 'fgd4-ja-ctx': [0, 0], 'fgd4-ja-calc': [1], 'fgd4-ja-lh': [3, 4], 'fgd4-ja-css': [3], 'fgd4-ja-kin': [5, 6], 'fgd4-ja-str': [7], 'fgd4-ja-moral': [9]
    },
    view: function (a, k) {
      cls(a, 'fgd4-ja-jrow', 'fgd-off', k < 1);
      cls(a, 'fgd4-ja-jb', 'fgd4-over', k === 1);
      a.css('fgd4-ja-jb', 'width', (k >= 2 ? HUG : FIXW) + 'px');
      tone(a, 'fgd4-ja-calc', k === 1 ? 'red' : 'green');
      a.text('fgd4-ja-cv', k === 1
        ? JA_LABEL.length + ' 文字 × ' + FS + ' px = <b>' + JA_W + ' px</b>。でも余地は ' + FIXW + ' − 2 × ' + PADB + ' = <b>' + ROOM + ' px</b>.'
        : 'hug + min-width ' + FIXW + ': ' + JA_W + ' + 2 × ' + PADB + ' = <b>' + HUG + ' px</b>。どちらの言語も収まります。');
      cls(a, 'fgd4-ja-ph', 'fgd-off', k < 6);
      cls(a, 'fgd4-ja-yen', 'fgd-off', k < 8);
      var L = { 3: [3], 4: [1, 2], 5: [4], 6: [5] };
      JA_CSS.forEach(function (t, i) { cls(a, 'fgd4-ja-c' + i, 'fgd-on', (L[k] || []).indexOf(i) >= 0); });
    },
    steps: [
      { line: jaN.at('h1', 'p1', 'p2'), say: 'Kumo Travel は架空の予約アプリで、英語と日本語でリリースします。Figma ファイルには<b>英語</b>のフレームしかありません。' },
      { line: jaN.at('h2', 'p3'), say: '日本語のラベルは ' + JA_LABEL.length + ' 文字で、1文字が約 <b>1 em</b> 幅: ' + JA_W + ' px。固定幅のボタンの内側は ' + ROOM + ' px しかありません。はみ出します。', wait: 4000 },
      { line: jaN.at('p4'), say: '文字列ごとではなく、コンポーネントで直します: ラベルに <b>hug</b> させ、min-width を付けます。日本語のボタンは ' + HUG + ' px に広がり、英語はそのままです。', wait: 3800 },
      { line: jaN.at('h3', 'p5'), say: '日本語の本文は 1.5 だと詰まって見えます。日本語の段落には <b>1.7〜1.8</b> くらいを使うチームが多いです。2つのブロックを比べてみましょう。', wait: 3800 },
      { line: jaN.at('p6', 'p7'), say: 'デザインのフォント Inter には<b>日本語のグリフがない</b>ので、ブラウザがフォールバックを選びます。スタックは自分で指定しましょう: Web フォント、次に Mac と Windows のシステムフォント。', wait: 4000 },
      { line: jaN.at('h4', 'p8', 'p9'), say: '<b>禁則</b>のルールでは、行頭に 。や、を置きません。ブラウザが適用し、<b>line-break: strict</b> でさらに厳しくなります。', wait: 3800 },
      { line: jaN.at('p10'), say: '日本語にはスペースがないので、語の途中で改行されることがあります。<b>word-break: auto-phrase</b> なら、ページが lang="ja" のとき Chromium 系ブラウザでフレーズを保ちます。', wait: 4000 },
      { line: jaN.at('h5', 'p11'), say: 'デザイナーに、EN と JA のモードを持つ<b>文字列変数</b>を頼みましょう。フレームを JA に切り替えるとラベルがすべて変わり、レイアウトの問題が Figma の中で見えます。', wait: 4000 },
      { line: jaN.at('p12'), say: '書式も変わります: 日付は <b>2026年12月25日</b>、円は小数なし。ja-JP で Intl.DateTimeFormat と Intl.NumberFormat を使いましょう。', wait: 3800 },
      { line: jaN.at('h6', 'p13'), say: '<b>本物の日本語テキスト</b>でデザインし、テストしましょう。' }
    ]
  });

  /* ======================= 3. Incident: Design and Code Drift ======================= */
  var drN = notes('fd-drift', [
    ['h1', '# インシデント: デザインとコードのずれ'],
    ['p1', 'Sakura Mart は Figma の変数をコードに同期する'],
    ['p2', 'Figma → tokens.json → ビルド → CSS → アプリ'],
    ['s1', ''],
    ['h2', '# 何が起きたか'],
    ['p3', '- 変数の名前と色が変わった'],
    ['p4', '- ビルドは通った: 名前を誰も確認していない'],
    ['p5', '- 古い CSS 変数が消えた'],
    ['p6', '- 存在しない名前の var() = 背景なし'],
    ['s2', ''],
    ['h3', '# 修正'],
    ['p7', '- ホットフィックス: 古い名前をエイリアスで残す'],
    ['p8', '- そのあとコードを新しい名前に移す'],
    ['s3', ''],
    ['h4', '# 防止'],
    ['p9', '- CI: コードの var() はすべて存在すること'],
    ['p10', '- まず非推奨にし、2リリース後に削除'],
    ['p11', '- トークンの変更は開発者がレビュー'],
    ['s4', ''],
    ['h5', '# まとめ'],
    ['p12', '- トークンの名前変更は破壊的変更']
  ]);
  var STAGES = [['Figma', '変数'], ['tokens.json', '同期ジョブ'], ['ビルド', 'Style Dictionary'], ['CSS', 'カスタムプロパティ'], ['アプリ', '本番']];
  var BX = function (i) { return 24 + i * 154; };
  var FILES = 14, TOKENS = 120;
  var TL = [['10:02', '同期 + ビルド ✓'], ['10:05', 'デプロイ'], ['10:20', 'ボタンが空白'], ['10:31', 'エイリアスで修正'], ['10:38', '復旧']];
  var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var TTR = mins(TL[4][0]) - mins(TL[2][0]);
  if (TTR !== 18 || STAGES.length !== 5) throw new Error('fd-drift: data drifted');
  var TL_AT = [2, 3, 4, 6, 6];
  lesson({
    id: 'fd-drift', title: 'インシデント: デザインとコードのずれ', pillar: 'トークン', file: 'token-drift.md',
    tag: '変数の名前変更で、すべてのボタンから色が消えました。原因をたどり、<b>エイリアスでホットフィックス</b>し、二度と起きないようチェックを加えます。',
    n: drN,
    html:
      svg(STAGES.slice(1).map(function (s, i) { return wire('fgd4-dr-w' + i, 'M ' + (BX(i) + 132) + ' 80 L ' + (BX(i + 1) - 4) + ' 80', { cls: 'drawn' }); }).join('')) +
      STAGES.map(function (s, i) { return I('fgd4-dr-s' + i, BX(i), 48, s[0] + '<small>' + s[1] + '</small>', { w: 132, cls: 'fgd4-box gray hidden' }); }).join('') +
      I('fgd4-dr-ck', BX(2) + 20, 122, '<span class="fgd-tag red">CI: var が見つからない</span>', { cls: 'hidden' }) +
      I('fgd4-dr-diff', 24, 166, '<div class="hd">変数の変更</div><div class="fgd-code">' +
        lines('fgd4-dr-d', ['- color/brand/primary  #E11D48', '+ color/bg/brand       #BE123C', '', 'grep: ' + FILES + ' ファイルがまだ使用', '  --color-brand-primary', '+ alias: brand-primary → bg-brand']) + '</div>', { w: 300, cls: 'card amber hidden' }) +
      I('fgd4-dr-app', 344, 166, '<div class="hd">アプリ · ボタン</div><div class="fgd4-app" id="fgd4-dr-btns"><span>購入</span><span>追加</span><span>支払う</span><span>保存</span></div>', { w: 200, cls: 'card gray hidden' }) +
      I('fgd4-dr-sev', 344, 300, '<span class="fgd4-sev">SEV2 · checkout</span>', { cls: 'hidden' }) +
      I('fgd4-dr-tl', 564, 166, '<div class="hd">タイムライン</div>' +
        TL.map(function (t, i) { return '<div class="field" id="fgd4-dr-t' + i + '"><i>' + t[0] + '</i><b>' + t[1] + '</b></div>'; }).join(''), { w: 214, cls: 'card blue fgd4-tl hidden' }) +
      I('fgd4-dr-ttr', 564, 352, '<span class="fgd-note">復旧までの時間: <b>' + TTR + ' 分</b></span>', { w: 214, cls: 'hidden' }) +
      moral('fgd4-dr-moral', 'トークンの名前変更は破壊的変更: エイリアス、チェック、そして削除'),
    when: {
      'fgd4-dr-s0': [0], 'fgd4-dr-s1': [0], 'fgd4-dr-s2': [0], 'fgd4-dr-s3': [0], 'fgd4-dr-s4': [0],
      'fgd4-dr-diff': [1], 'fgd4-dr-app': [3], 'fgd4-dr-tl': [2], 'fgd4-dr-sev': [4, 5], 'fgd4-dr-ck': [7], 'fgd4-dr-ttr': [8], 'fgd4-dr-moral': [9]
    },
    view: function (a, k) {
      tone(a, 'fgd4-dr-s0', k >= 1 ? 'purple' : 'gray');
      tone(a, 'fgd4-dr-s1 fgd4-dr-s2', k >= 2 ? 'green' : 'gray');
      tone(a, 'fgd4-dr-s2', k >= 7 ? 'red' : k >= 2 ? 'green' : 'gray');
      tone(a, 'fgd4-dr-s3', k >= 4 && k <= 5 ? 'red' : k >= 2 ? 'green' : 'gray');
      tone(a, 'fgd4-dr-s4', k >= 4 && k <= 5 ? 'red' : k >= 3 ? 'green' : 'gray');
      cls(a, 'fgd4-dr-btns', 'fgd4-broken', k >= 4 && k <= 5);
      [3, 4].forEach(function (i) { cls(a, 'fgd4-dr-d' + i, 'fgd-mute', k < 5); });
      cls(a, 'fgd4-dr-d5', 'fgd-mute', k < 6);
      cls(a, 'fgd4-dr-d3 fgd4-dr-d4', 'fgd-on', k === 5);
      cls(a, 'fgd4-dr-d5', 'fgd-on', k === 6);
      cls(a, 'fgd4-dr-d0 fgd4-dr-d1', 'fgd-on', k === 1);
      TL.forEach(function (t, i) { cls(a, 'fgd4-dr-t' + i, 'fgd-off', k < TL_AT[i]); });
    },
    steps: [
      { line: drN.at('h1', 'p1', 'p2'), say: 'Sakura Mart は架空のスーパーのアプリで、Figma の変数をコードに同期しています: <b>Figma → tokens.json → ビルド → CSS → アプリ</b>。 ' + TOKENS + ' 個のトークンがここを流れます。', wait: 4000 },
      { line: drN.at('h2', 'p3'), say: '春のキャンペーンのため、デザイナーが color/brand/primary を color/bg/brand に<b>名前変更</b>して色を濃くし、ライブラリを公開します。', wait: 3800 },
      { line: drN.at('p4'), say: '10:02、同期ジョブが JSON を書き出し、ビルドが CSS にします。すべて<b>緑</b>: 消えた名前を確認する手順はありません。', fx: function (a) { a.send('fgd4-dr-s0', 'fgd4-dr-s1', 'json'); }, wait: 3800 },
      { line: drN.at('p4'), say: '10:05、リリース。新しいトークンはありますが、<b>--color-brand-primary</b> はもう CSS に存在しません。', fx: function (a) { a.send('fgd4-dr-s3', 'fgd4-dr-s4', 'デプロイ'); } },
      { line: drN.at('p5', 'p6'), say: '10:20、サポートから<b>ボタンが空白</b>との報告。フォールバックなしで存在しない名前を指す var() では、ボタンの背景がなくなります。SEV2。', wait: 4000 },
      { line: drN.at('p5'), say: 'トリアージ: 検索すると、<b>' + FILES + ' ファイル</b>がまだ古い名前を使っています。デザインは名前を変えましたが、コードには伝わっていませんでした。', wait: 3800 },
      { line: drN.at('h3', 'p7', 'p8'), say: '10:31 にホットフィックス: 古い名前を新しい名前の<b>エイリアス</b>として戻します。10:38 にボタンが戻ります。 ' + FILES + ' ファイルの移行は、そのあと落ち着いて行います。', wait: 4000 },
      { line: drN.at('h4', 'p9'), say: '防止策: CI の手順で、コードで使う var() をすべて洗い出し、トークンにないものがあれば<b>ビルドを失敗</b>させます。今回の名前変更はビルドで止まっていたはずです。', wait: 4000 },
      { line: drN.at('p10', 'p11'), say: 'そしてプロセス: トークンはまず非推奨にし、2リリース後に削除し、トークンの変更は開発者がレビューします。今回の復旧時間: <b>' + TTR + ' 分</b>。', wait: 4000 },
      { line: drN.at('h5', 'p12'), say: 'トークンの名前変更は<b>破壊的変更</b>です: エイリアス、チェック、そして削除。' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-handoff': {
      facts: [
        ['状態', 'デフォルト、ホバー、フォーカス、読み込み中、エラー、空、無効: それぞれにデザインが必要かもしれない'],
        ['端のケースの内容', '長い名前、0 件、とても大きな数、画像なし'],
        ['コメント', 'Figma のコメントはフレーム上の場所に付けられ、スレッドで返信できる'],
        ['確認事項リスト', '未解決の質問を共有するリスト。日本のプロジェクトでよく使われ、作業開始前に閉じる']
      ],
      pitfalls: [
        'ハッピーパスだけで見積もり、スプリントの途中でエラーや空の状態に気づく。',
        'チャットで1問ずつ聞き、回答が埋もれる。',
        'デザインシステムがすでに答えていることをデザイナーに聞く。'
      ],
      uses: [
        '毎回のスプリント計画の前に、30〜45 分のファイルレビュー。',
        '仕様の確認事項リストが納品物の一部になる、日本のクライアント案件。'
      ],
      interview: [
        { q: '見積もる前に、デザインの何を確認しますか？', a: '状態（読み込み中、エラー、空、無効）、端のケースの内容（長いテキスト、0 や大きな値）、レスポンシブの動き、そしてデザインシステムの変数とコンポーネントを使っているかです。' },
        { q: 'デザイナーへの確認事項はどう扱いますか？', a: '1回で集め、該当レイヤーにコメントとして付け、リストで管理し、回答が出てから見積もります。' }
      ]
    },
    'fd-japanese-ui': {
      facts: [
        ['全角文字', '日本語の仮名と漢字は、それぞれ約 1 em 幅'],
        ['禁則処理', '。や、など一部の文字が行頭に来ないようにするルール'],
        ['line-break: strict', '中国語と日本語のテキストで、より厳しい改行ルールにする CSS'],
        ['word-break: auto-phrase', '日本語の行をフレーズの間で改行する CSS。Chromium 系ブラウザで対応']
      ],
      pitfalls: [
        '英語のラベルに合わせた固定幅のボタンやタブ。',
        '欧文の Web フォントに頼り、日本語はでたらめなフォールバックになる。',
        '英語の仮テキストだけでテストし、翻訳後にレイアウトのバグが出る。'
      ],
      uses: [
        '英語のデザインシステムで日本に進出するアプリ。',
        'EN と JA の文字列モードを持つ1つの Figma ファイルを使う、東京のグローバルチーム。'
      ],
      interview: [
        { q: '英語の UI を日本語に訳したとき、一番よく崩れるのは？', a: '固定幅（ボタン、タブ、表の列）、詰まった行の高さ、日本語フォントの不足、悪い改行、英語の日付や数値の書式です。' },
        { q: '日本語ページのフォントはどう指定しますか？', a: '日本語の Web フォントやシステムフォントを含むスタック、たとえば "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif と、ページの lang="ja" です。' }
      ]
    },
    'fd-drift': {
      facts: [
        ['デザイントークンのパイプライン', 'Figma から（プラグインや API で）書き出した変数を、ビルドツールでコードにする'],
        ['Style Dictionary', 'トークンの JSON を CSS、iOS、Android などの形式に変換するオープンソースのツール'],
        ['W3C デザイントークン形式', 'W3C のコミュニティグループによる、トークンの共通 JSON 形式（$value、$type）'],
        ['存在しない var()', '存在しないカスタムプロパティをフォールバックなしで使うと宣言は無効になり、プロパティはデフォルトに戻る']
      ],
      pitfalls: [
        'トークンの名前変更を、デザインだけの変更として扱う。',
        'コードが何を使っているかを確かめずに、どんな JSON でも CSS にするビルド。',
        '新しいトークンを追加するのと同じリリースで、古いトークンを削除する。'
      ],
      uses: [
        'Web とモバイルアプリにトークンを配るデザインシステム。',
        'デザインとコードが1つの情報源を共有するチームでのインシデントレビュー。'
      ],
      interview: [
        { q: 'デザイナーがトークン名を変えて本番が壊れました。何を変えますか？', a: 'エイリアスでホットフィックスし、コードで使うトークンがすべて存在するかの CI チェックを加え、削除の前に非推奨にし、トークンの変更を API の変更と同じようにレビューします。' },
        { q: 'なぜボタンはデフォルトの色ではなく透明になったのですか？', a: 'var() がフォールバックなしで未定義のカスタムプロパティを指したため、background の宣言が無効になり、プロパティは初期値の transparent になったからです。' }
      ]
    }
  });
})();
