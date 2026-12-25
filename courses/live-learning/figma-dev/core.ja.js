/* Figma for Developers track: Foundations lessons (level 'core'): frames and layers, inspecting a design,
 * icons and image export. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes rows are [key, text]; steps find their lines by key (at('k1', 'k2')), so translations never drift.
 * Every step paints its full end state: `when` lists the steps each item is visible in, and view(a, k)
 * sets every class and text for step k, so jumping lands on the same picture as playback.
 * Shared pieces are fgd-* (core.css); this level's pieces are fgd1-*.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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
      level: 'core', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
      steps: o.steps.map(function (st, k) {
        return {
          line: st.line, say: st.say, wait: st.wait || 3400,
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

  /* ======================= 1. Frames, Layers and the Canvas ======================= */
  var frN = notes('fd-frames', [
    ['h1', '# フレーム・レイヤー・キャンバス'],
    ['p1', 'ファイルにはページがあり、各ページがキャンバス'],
    ['p2', '画面やパーツはフレームの中にある'],
    ['s1', ''],
    ['h2', '# レイヤーパネル'],
    ['p3', '- インデント = 入れ子（親と子）'],
    ['p4', '- リストの上にあるほど、手前に描かれる'],
    ['s2', ''],
    ['h3', '# フレームか、グループか？'],
    ['p5', '- フレーム: 自分のサイズ、塗り、クリップ、オートレイアウト'],
    ['p6', '- グループ: 子を包むだけ。箱はない'],
    ['s3', ''],
    ['h4', '# DOM のように読む'],
    ['p7', '- フレームは要素になることが多い'],
    ['p8', '- 悪い名前（Ellipse 4）は意味を隠す'],
    ['p9', '- 非表示のレイヤーはデザインの一部ではない'],
    ['s4', ''],
    ['h5', '# まとめ'],
    ['p10', '- ツリーはガイド。最後は自分で判断する']
  ]);
  /* [layer name, icon, indent, becomes an HTML element?] */
  var LAYERS = [
    ['ProfileCard', '▣', 0, true], ['Ellipse 4', '○', 1, true], ['Info', '⊡', 1, false], ['Name', 'T', 2, true],
    ['Role', 'T', 2, true], ['Button', '▣', 1, true], ['ラベル', 'T', 2, false], ['Old badge', '◌', 1, false]
  ];
  var FR_W = 320, FR_H = 420;
  var FR_EL = LAYERS.filter(function (l) { return l[3]; }).length;
  if (LAYERS.length !== 8 || FR_EL !== 5) throw new Error('fd-frames: data drifted');
  var frRows = LAYERS.map(function (l, k) {
    return '<div class="fgd-row' + (l[2] ? ' fgd1-ind' + l[2] : '') + '" id="fgd1-fr-l' + k + '"><i>' + l[1] + '</i><span id="fgd1-fr-n' + k + '">' + l[0] + '</span></div>';
  }).join('');
  var HTML_LINES = ['&lt;article class="card"&gt;', '  &lt;img class="avatar"&gt;', '  &lt;h3&gt;Ren Sato&lt;/h3&gt;', '  &lt;p&gt;Product designer&lt;/p&gt;', '  &lt;button&gt;Follow&lt;/button&gt;', '&lt;/article&gt;'];
  /* which layer row each HTML line comes from */
  var LINE_OF = [0, 1, 3, 4, 5];
  lesson({
    id: 'fd-frames', title: 'フレーム・レイヤー・キャンバス', pillar: '構造', file: 'frames.md',
    tag: '<b>レイヤーパネル</b>を DOM ツリーのように読みましょう。フレーム、グループ、名前が、何を作ればよいかを教えてくれます。',
    n: frN,
    html:
      I('fgd1-fr-cv', 20, 20, '<span class="region-l">ページ: プロフィール</span>', { w: 250, h: 360, cls: 'region hidden' }) +
      I('fgd1-fr-card', 45, 72, '<span class="fgd-flabel">ProfileCard</span><div class="fgd1-pc"><i class="fgd1-av"></i><b>Ren Sato</b><small>Product designer</small>' +
        '<span class="fgd1-bt">Follow</span><span class="fgd1-ghost" id="fgd1-fr-ghost">NEW</span></div>', { w: 200, h: 290, cls: 'fgd-art hidden' }) +
      I('fgd1-fr-dim', 104, 368, FR_W + ' × ' + FR_H, { cls: 'fgd-dim hidden' }) +
      I('fgd1-fr-lp', 290, 20, '<div class="hd">レイヤー</div>' + frRows, { w: 235, cls: 'card gray hidden' }) +
      I('fgd1-fr-why', 290, 318, '<div class="fgd-note amber"><b>グループ</b>: 包むだけ。自分の箱はない</div>' +
        '<div class="fgd-note blue"><b>フレーム</b>: サイズ、塗り、クリップ、オートレイアウト</div>', { w: 250, cls: 'hidden' }) +
      I('fgd1-fr-html', 548, 42, '<div class="hd">書くであろう HTML</div><div class="fgd-code">' + lines('fgd1-fr-h', HTML_LINES) + '</div>', { w: 236, cls: 'card green hidden' }) +
      I('fgd1-fr-tally', 548, 250, '<div class="fgd1-tally">' + LAYERS.length + ' レイヤー → ' + FR_EL + ' 個の要素</div>' +
        '<div class="fgd-note">グループとラベルに要素は不要。非表示のバッジは飛ばします。</div>', { w: 236, cls: 'card purple hidden' }) +
      moral('fgd1-fr-moral', 'ツリーを DOM のように読み、各レイヤーが何かを判断する'),
    when: {
      'fgd1-fr-cv': [0], 'fgd1-fr-card': [0], 'fgd1-fr-dim': [1], 'fgd1-fr-lp': [2], 'fgd1-fr-why': [3],
      'fgd1-fr-html': [5], 'fgd1-fr-tally': [7], 'fgd1-fr-moral': [8]
    },
    view: function (a, k) {
      cls(a, 'fgd1-fr-card', 'fgd-sel', k >= 1);
      a.text('fgd1-fr-n1', k >= 4 ? 'Avatar' : 'Ellipse 4');
      LAYERS.forEach(function (l, i) {
        var id = 'fgd1-fr-l' + i, t = null;
        if (k === 2 && i === 0) t = 'blue';
        if (k >= 3 && i === 2) t = 'amber';
        if (k >= 3 && (i === 5 || i === 0)) t = 'blue';
        if (k === 4 && i === 1) t = 'red';
        if (k >= 5 && l[3]) t = 'green';
        if (k >= 6 && i === 7) t = 'red';
        tone(a, id, t);
        cls(a, id, 'fgd-gone', (k >= 5 && (i === 2 || i === 6)) || (k >= 6 && i === 7));
      });
      HTML_LINES.forEach(function (t, i) { cls(a, 'fgd1-fr-h' + i, 'fgd-on', k >= 5 && i < LINE_OF.length); });
      cls(a, 'fgd1-fr-ghost', 'fgd-sel', k === 6);
    },
    steps: [
      { line: frN.at('h1', 'p1', 'p2'), say: 'Figma ファイルには<b>ページ</b>があり、各ページは果てしないキャンバスです。画面やパーツは<b>フレーム</b>の中に描かれます。' },
      { line: frN.at('p2'), say: 'カードをクリックすると、Figma が実際のサイズを表示します: <b>' + FR_W + ' × ' + FR_H + '</b>。ここの図は縮小していますが、作るのはこの数値です。', fx: function (a) { a.flash('fgd1-fr-dim'); } },
      { line: frN.at('h2', 'p3', 'p4'), say: '<b>レイヤーパネル</b>はツリーです。インデントは入れ子を表し、リストの上にあるレイヤーほど下のレイヤーより手前に描かれます。', fx: function (a) { a.flash('fgd1-fr-lp'); } },
      { line: frN.at('h3', 'p5', 'p6'), say: '<b>Info</b> はグループで、2つのテキストを包むだけです。<b>Button</b> はフレームで、本物の箱のように自分のサイズ、塗り、パディングを持ちます。', wait: 3800 },
      { line: frN.at('p8'), say: '<b>Ellipse 4</b> という名前では何もわかりません。わかりやすい名前を頼むか、メモで名前を付け直します。ここでは <b>Avatar</b> です。', fx: function (a) { a.flash('fgd1-fr-l1'); } },
      { line: frN.at('h4', 'p7'), say: 'ツリーを <b>HTML</b> に対応づけます。ほとんどのフレームとテキストは要素になりますが、グループ <b>Info</b> とボタンのラベルには要素はいりません。', wait: 3800 },
      { line: frN.at('p9'), say: '<b>Old badge</b> レイヤーは非表示（目のアイコンがオフ）です。残りものでデザインの一部ではないので、飛ばします。', fx: function (a) { a.flash('fgd1-fr-l7'); } },
      { line: frN.at('p7', 'p9'), say: LAYERS.length + ' 個のレイヤーが、わずか <b>' + FR_EL + ' 個の要素</b>だけになります。ツリーは強いヒントであって、1対1で写すルールではありません。', fx: function (a) { a.flash('fgd1-fr-tally'); } },
      { line: frN.at('h5', 'p10'), say: 'ツリーを DOM のように読み、各レイヤーが本当は何かを<b>判断</b>しましょう。' }
    ]
  });

  /* ======================= 2. Inspecting Spacing, Size and Type ======================= */
  var spN = notes('fd-inspect', [
    ['h1', '# 余白・サイズ・文字のインスペクト'],
    ['p1', 'レイヤーを選ぶとサイズがわかる'],
    ['p2', 'Alt（Mac では Option）を押しながらホバー'],
    ['p3', 'すると、他のレイヤーとの距離が見える'],
    ['s1', ''],
    ['h2', '# 何を読むか'],
    ['p4', '- サイズ、パディング、隣との間隔'],
    ['p5', '- 塗り、枠線、角丸、影'],
    ['p6', '- フォント、太さ、サイズ、行の高さ'],
    ['s2', ''],
    ['h3', '# CSS にする'],
    ['p7', '- px から rem: 16 で割る（よくある基準）'],
    ['p8', '- 行の高さ: 24 px / 16 px = 1.5'],
    ['p9', '- 値を余白のスケールに合わせる'],
    ['s3', ''],
    ['h4', '# 注意'],
    ['p10', '- 175.53 px は hug の幅で、仕様ではない'],
    ['p11', '- スケールから外れた値は質問する']
  ]);
  var BASE = 16, PAD_Y = 12, PAD_X = 24, RADIUS = 8, FONT = 16, LH = 24, TEXT_W = 128, GAP = 16, SC = 1.5;
  var BTN_W = TEXT_W + 2 * PAD_X, BTN_H = LH + 2 * PAD_Y;
  var rem = function (px) { return (px / BASE) + 'rem'; };
  if (BTN_W !== 176 || BTN_H !== 48 || rem(PAD_Y) !== '0.75rem' || rem(PAD_X) !== '1.5rem' || LH / FONT !== 1.5) throw new Error('fd-inspect: data drifted');
  var IN_Y = 60, IN_H = 44 * SC, BT_Y = IN_Y + IN_H + GAP * SC;
  var CSS_LINES = ['.btn {', '  padding: ' + rem(PAD_Y) + ' ' + rem(PAD_X) + ';', '  border-radius: ' + rem(RADIUS) + ';',
    '  background: var(--color-brand);', '  font: 600 ' + rem(FONT) + '/' + (LH / FONT) + ' Inter;', '}'];
  lesson({
    id: 'fd-inspect', title: '余白・サイズ・文字のインスペクト', pillar: 'インスペクト', file: 'inspect.md',
    tag: '<b>Alt + ホバー</b>で測り、文字の設定を読み、ピクセルを <b>rem</b> と余白のスケールに変換します。',
    n: spN,
    html:
      I('fgd1-sp-in', 30, IN_Y, '<span class="fgd-flabel">Input</span>仕事用メール', { w: 360, h: IN_H, cls: 'fgd-art fgd1-input hidden' }) +
      I('fgd1-sp-bt', 30, BT_Y, '<span class="fgd-flabel">Button / Primary</span>デモを予約', { w: BTN_W * SC, h: BTN_H * SC, cls: 'fgd1-btn hidden' }) +
      I('fgd1-sp-dim', 30 + BTN_W * SC / 2 - 34, BT_Y + BTN_H * SC + 10, BTN_W + ' × ' + BTN_H, { cls: 'fgd-dim hidden' }) +
      I('fgd1-sp-mt', 30 + BTN_W * SC / 2 + 70, BT_Y, '<b>' + PAD_Y + '</b>', { h: PAD_Y * SC, cls: 'fgd-mv hidden' }) +
      I('fgd1-sp-ml', 30, BT_Y + BTN_H * SC / 2 - 5, '<b>' + PAD_X + '</b>', { w: PAD_X * SC, cls: 'fgd-mh hidden' }) +
      I('fgd1-sp-mg', 330, IN_Y + IN_H, '<b>' + GAP + '</b>', { h: GAP * SC, cls: 'fgd-mv hidden' }) +
      I('fgd1-sp-spec', 430, 40, '<div class="hd">インスペクト</div>' +
        '<div class="field" id="fgd1-sp-f0"><i>サイズ</i><b>' + BTN_W + ' × ' + BTN_H + '</b></div>' +
        '<div class="field" id="fgd1-sp-f1"><i>パディング</i><b>' + PAD_Y + ' · ' + PAD_X + '</b></div>' +
        '<div class="field" id="fgd1-sp-f2"><i>角丸 · 塗り</i><b>' + RADIUS + ' · color/brand</b></div>' +
        '<div class="field" id="fgd1-sp-f3"><i>文字</i><b>Inter 600 · ' + FONT + '/' + LH + '</b></div>', { w: 350, cls: 'card blue fgd1-spec hidden' }) +
      I('fgd1-sp-css', 430, 232, '<div class="hd">CSS（基準 ' + BASE + ' px）</div><div class="fgd-code">' + lines('fgd1-sp-c', CSS_LINES) + '</div>', { w: 350, cls: 'card green hidden' }) +
      I('fgd1-sp-dec', 30, 316, '<span class="fgd-tag red">W 175.53</span> <span class="fgd-note">テキスト由来。hug の幅で作る</span>', { w: 380, cls: 'hidden' }) +
      moral('fgd1-sp-moral', '測って、スケールに変換。小数はコピーしない'),
    when: {
      'fgd1-sp-in': [0], 'fgd1-sp-bt': [0], 'fgd1-sp-dim': [0], 'fgd1-sp-mt': [1], 'fgd1-sp-ml': [1], 'fgd1-sp-mg': [2],
      'fgd1-sp-spec': [3], 'fgd1-sp-css': [5], 'fgd1-sp-dec': [7], 'fgd1-sp-moral': [8]
    },
    view: function (a, k) {
      cls(a, 'fgd1-sp-bt', 'fgd-sel', k <= 1 || k >= 3);
      cls(a, 'fgd1-sp-in', 'fgd-sel', k === 2);
      [0, 1, 2, 3].forEach(function (i) { cls(a, 'fgd1-sp-f' + i, 'fgd-sel', (k === 3 && i < 3) || (k === 4 && i === 3)); });
      CSS_LINES.forEach(function (t, i) { cls(a, 'fgd1-sp-c' + i, 'fgd-on', (k === 5 && (i === 1 || i === 2)) || (k === 6 && i === 4)); });
    },
    steps: [
      { line: spN.at('h1', 'p1'), say: 'ボタンを選ぶと、Figma がサイズを表示します: <b>' + BTN_W + ' × ' + BTN_H + '</b>。これが最初に必要な事実です。' },
      { line: spN.at('p2', 'p3'), say: '<b>Alt</b>（Mac では Option）を押しながら内側のレイヤーにホバーします。赤い線がパディングを示します: 上下 <b>' + PAD_Y + '</b>、左右 <b>' + PAD_X + '</b>。', wait: 3800 },
      { line: spN.at('p4'), say: 'Alt を押したまま入力欄にホバーすると、2つの間の<b>間隔</b>は <b>' + GAP + ' px</b>。間隔はサイズと同じくらい大切です。' },
      { line: spN.at('h2', 'p4', 'p5'), say: 'インスペクトパネルには、サイズ、パディング、角丸 <b>' + RADIUS + '</b>、塗りが並びます。ここでの塗りは生の16進コードではなく、変数 <b>color/brand</b> です。', wait: 3800 },
      { line: spN.at('p6'), say: '文字: Inter、太さ 600、サイズ <b>' + FONT + '</b>、行の高さ <b>' + LH + '</b>。検算: ' + LH + ' + ' + PAD_Y + ' × 2 = ' + BTN_H + '、ボタンの高さです。', wait: 3800 },
      { line: spN.at('h3', 'p7'), say: 'CSS を書きます。基準が ' + BASE + ' px なら、パディング ' + PAD_Y + ' と ' + PAD_X + ' は <b>' + rem(PAD_Y) + ' ' + rem(PAD_X) + '</b>.' },
      { line: spN.at('p8'), say: '行の高さは単位なしが一番です: ' + LH + ' ÷ ' + FONT + ' = <b>' + (LH / FONT) + '</b>。こうすればフォントサイズが変わっても比率が保たれます。' },
      { line: spN.at('h4', 'p9', 'p10', 'p11'), say: '<b>175.53</b> のような幅はテキストから来たもので、決めた値ではありません。hug の幅で作り、スケールから外れた値は質問しましょう。', wait: 3800 },
      { line: spN.at('h4'), say: '<b>測って</b>、スケールに変換し、小数をそのままコピーしないこと。' }
    ]
  });

  /* ======================= 3. Icons, Images and Export ======================= */
  var exN = notes('fd-export', [
    ['h1', '# アイコン・画像・書き出し'],
    ['p1', '見えているものがすべてファイルになるわけではない'],
    ['s1', ''],
    ['h2', '# レイヤーごとの3つの選択'],
    ['p2', '- ベクター（アイコン、ロゴ）: SVG で書き出す'],
    ['p3', '- 写真: PNG、JPG、WebP を 1x と 2x で'],
    ['p4', '- 図形、影: CSS で作る'],
    ['s2', ''],
    ['h3', '# アイコン'],
    ['p5', '- 24 × 24 のフレームごと書き出す'],
    ['p6', '- するとすべてのアイコンがそろう'],
    ['s3', ''],
    ['h4', '# 写真'],
    ['p7', '- 2x = 幅が2倍、ピクセルは4倍'],
    ['p8', '- ネイティブアプリでは 3x も必要なことが多い'],
    ['s4', ''],
    ['h5', '# ロゴと名前'],
    ['p9', '- SVG 書き出しでテキストをアウトライン化できる'],
    ['p10', '- ファイル名のルールを1つ決める']
  ]);
  var HERO = [400, 240], SCALES = [1, 2, 3];
  var px = function (s) { return HERO[0] * s * HERO[1] * s; };
  if (px(2) !== 4 * px(1) || px(3) !== 9 * px(1)) throw new Error('fd-export: data drifted');
  var ASSETS = [['⌕', 'icon / search'], ['▧', 'ヒーロー写真'], ['✦', 'ロゴ'], ['▢', 'カードの影']];
  /* start slot and bin slot of each asset */
  var HOME = [[36, 66], [36, 104], [36, 142], [36, 180]];
  var BIN = [[296, 62], [296, 222], [296, 98], [296, 324]];
  var MOVE_AT = [1, 3, 6, 5];
  lesson({
    id: 'fd-export', title: 'アイコン・画像・書き出し', pillar: 'アセット', file: 'export.md',
    tag: 'レイヤーごとに決めましょう: ベクターは <b>SVG</b>、写真は <b>1x / 2x</b> のラスター、単純な図形は <b>CSS</b>。',
    n: exN,
    html:
      I('fgd1-ex-sel', 20, 28, '<div class="hd">選択中のレイヤー</div>', { w: 220, h: 190, cls: 'card gray hidden' }) +
      I('fgd1-ex-b0', 280, 24, '<div class="hd">SVG</div>', { w: 240, h: 150, cls: 'card purple fgd1-bin hidden' }) +
      I('fgd1-ex-b1', 280, 184, '<div class="hd">PNG / WebP · 1x 2x</div>', { w: 240, h: 90, cls: 'card blue fgd1-bin hidden' }) +
      I('fgd1-ex-b2', 280, 288, '<div class="hd">CSS で作る</div>', { w: 240, h: 96, cls: 'card green fgd1-bin hidden' }) +
      ASSETS.map(function (s, i) { return I('fgd1-ex-a' + i, HOME[i][0], HOME[i][1], '<i>' + s[0] + '</i>' + s[1], { w: 196, cls: 'fgd1-asset hidden' }); }).join('') +
      I('fgd1-ex-icon', 550, 226, '<div class="hd">アイコンのフレーム 24 × 24</div><div class="fgd1-icon"><span>⌕</span></div>' +
        '<div class="fgd1-cap">赤い枠 = セーフエリア。空いた余白もアイコンの一部</div>', { w: 230, cls: 'card purple hidden' }) +
      I('fgd1-ex-out', 550, 40, '<div class="hd">書き出し: ヒーロー写真</div>' +
        SCALES.map(function (s) { return '<div class="field" id="fgd1-ex-s' + s + '"><i>' + s + 'x</i><b>' + HERO[0] * s + ' × ' + HERO[1] * s + '</b></div>'; }).join('') +
        '<div class="fgd1-cap" id="fgd1-ex-px">2x = ' + px(2) / px(1) + '× のピクセル数</div>', { w: 230, cls: 'card blue hidden' }) +
      I('fgd1-ex-css', 296, 358, '<span class="fgd-note">box-shadow · border-radius</span>', { w: 220, cls: 'hidden' }) +
      I('fgd1-ex-otl', 296, 138, '<span class="fgd-tag purple">テキストのアウトライン化: オン</span>', { w: 220, cls: 'hidden' }) +
      I('fgd1-ex-names', 20, 232, '<div class="hd">ファイル名</div><div class="fgd-code">' +
        lines('fgd1-ex-f', ['icon-search.svg', 'logo.svg', 'hero.webp', 'hero@2x.webp']) + '</div>', { w: 220, cls: 'card gray hidden' }) +
      moral('fgd1-ex-moral', 'CSS で描けないものだけを、正しい形式で書き出す'),
    when: {
      'fgd1-ex-sel': [0], 'fgd1-ex-b0': [0], 'fgd1-ex-b1': [0], 'fgd1-ex-b2': [0],
      'fgd1-ex-a0': [0], 'fgd1-ex-a1': [0], 'fgd1-ex-a2': [0], 'fgd1-ex-a3': [0],
      'fgd1-ex-icon': [2], 'fgd1-ex-out': [3], 'fgd1-ex-css': [5], 'fgd1-ex-otl': [6], 'fgd1-ex-names': [7], 'fgd1-ex-moral': [8]
    },
    view: function (a, k) {
      ASSETS.forEach(function (s, i) {
        var p = k >= MOVE_AT[i] ? BIN[i] : HOME[i];
        a.move('fgd1-ex-a' + i, p[0], p[1]);
      });
      cls(a, 'fgd1-ex-s3', 'fgd-off', k < 4);
      cls(a, 'fgd1-ex-px', 'fgd-sel', k === 4);
    },
    steps: [
      { line: exN.at('h1', 'p1'), say: '4つのレイヤーが書き出し用に選ばれています。書き出しを押す前に、<b>それぞれが本当は何か</b>を決めましょう。' },
      { line: exN.at('h2', 'p2'), say: '検索アイコンは<b>ベクター</b>です。SVG で書き出せば、どのサイズでもくっきりし、CSS で色も変えられます。', fx: function (a) { a.flash('fgd1-ex-a0'); } },
      { line: exN.at('h3', 'p5', 'p6'), say: 'グリフのパスだけでなく、<b>24 × 24 のフレーム</b>ごと書き出します。空いた余白のおかげで、どのアイコンも同じサイズでそろいます。', wait: 3800 },
      { line: exN.at('h4', 'p3', 'p7'), say: '写真はラスターです。<b>1x</b>（' + HERO[0] + ' × ' + HERO[1] + '）と <b>2x</b>（' + HERO[0] * 2 + ' × ' + HERO[1] * 2 + '）を書き出し、高密度の画面でもくっきり見せます。', fx: function (a) { a.flash('fgd1-ex-a1'); }, wait: 3800 },
      { line: exN.at('p7', 'p8'), say: '幅が2倍になると、ピクセルは <b>' + px(2) / px(1) + '倍</b>。ファイルサイズはすぐに大きくなります。ネイティブアプリでは <b>3x</b> も求められることが多いです: ' + HERO[0] * 3 + ' × ' + HERO[1] * 3 + '.', wait: 3800 },
      { line: exN.at('p4'), say: 'カードの影は、角丸の箱に影を付けただけです。書き出さないこと: <b>CSS</b> で描けば、くっきりしていて編集もできます。', fx: function (a) { a.flash('fgd1-ex-a3'); } },
      { line: exN.at('h5', 'p9'), say: 'ロゴも SVG です。SVG の書き出しでテキストを<b>アウトライン化</b>できるので、フォントがなくても正しく表示されます。', fx: function (a) { a.flash('fgd1-ex-a2'); } },
      { line: exN.at('p10'), say: 'デザイナーと<b>ファイル名のルール</b>を1つ決めておけば、ファイルはわかりやすく安定した名前でリポジトリに入ります。' },
      { line: exN.at('h1'), say: 'CSS で描けないものだけを、<b>正しい形式</b>で書き出しましょう。' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-frames': {
      facts: [
        ['フレーム', '自分のサイズ、塗り、線、コンテンツのクリップ設定、オートレイアウト（任意）を持つ箱'],
        ['グループ', '範囲が子に合わせて決まる入れ物。自分の塗りやパディングはない'],
        ['セクション', 'フレームを整理するキャンバス上の大きなエリア。作業を Ready for dev にするのによく使う'],
        ['レイヤーの順序', 'レイヤーパネルで上にあるほど、下のレイヤーより手前に描かれる']
      ],
      pitfalls: [
        'すべてのレイヤーを div にする: グループや装飾用のレイヤーには要素がいらないことが多い。',
        'デザイナーが消し忘れた、非表示やフレーム外のレイヤーまで作ってしまう。',
        '「Frame 231」のような名前から意味を推測する。質問するか、元のコンポーネントを確認する。'
      ],
      uses: [
        'コンポーネントを書く前に、その HTML 構造を考える。',
        'どこが再利用できるコンポーネントで、どこが一度きりのレイアウトかを見分ける。'
      ],
      interview: [
        { q: 'Figma のレイヤーツリーをどうマークアップにしますか？', a: 'ガイドとして使います。フレームは要素になることが多く、グループは消えることが多く、テキストは意味のあるタグになります。そのうえで、レイヤーの種類ではなく意味（button、h3、リスト）でタグを選びます。' },
        { q: 'フレームとグループの違いは何ですか？', a: 'フレームは、自分のサイズ、塗り、クリップ、オートレイアウトを持つ本物の箱です。グループは子を包むだけで、サイズは子に合わせて決まります。' }
      ]
    },
    'fd-inspect': {
      facts: [
        ['Alt / Option + ホバー', '選択中のレイヤーから、ポインターの下のレイヤーまでの距離を表示する'],
        ['rem', 'ルートのフォントサイズ（通常 16 px）に対する大きさ: 24 px = 1.5rem'],
        ['単位なしの行の高さ', '16 px のフォントで 24 px = 1.5。フォントサイズに合わせて変わる'],
        ['余白のスケール', 'すべての間隔に使う 4、8、12、16、24、32 のような決まった段階']
      ],
      pitfalls: [
        'テキストの長さから来ただけの小数の幅をコピーする。',
        '内側のレイヤーに自分のパディングがあるのに、外側のフレームからパディングを読む。',
        'フォントサイズをすべて px にして、ユーザーの文字サイズ設定が効かなくなる。'
      ],
      uses: [
        'デザインとピクセル単位で一致するコンポーネントの CSS を書く。',
        'スケール外の値（13 px、22 px）を見つけ、作る前に質問する。'
      ],
      interview: [
        { q: 'なぜデザインのピクセルを rem に変換するのですか？', a: 'rem はユーザーのルートフォントサイズに従うので、文字や余白が設定に合わせて変わります。基準が 16 px なら 16 で割ります。' },
        { q: 'デザインでは幅 175.53 px です。何を作りますか？', a: '通常は、指定のパディングを持つ hug（fit-content）の幅です。小数はテキストから来たもので、デザイン上の決定ではありません。' }
      ]
    },
    'fd-export': {
      facts: [
        ['SVG', 'ベクター形式: どのサイズでもくっきり、アイコンなら軽く、currentColor が使える'],
        ['1x / 2x / 3x', '書き出しの倍率。2x は幅も高さも2倍で、ピクセルは4倍'],
        ['書き出し設定', 'レイヤーごと: 形式、倍率またはサイズ、@2x のような接尾辞'],
        ['テキストのアウトライン化', 'テキストをパスに変える SVG 書き出しのオプション。フォントが不要になる']
      ],
      pitfalls: [
        'CSS を書く代わりに、影、グラデーション、角丸の箱を画像で書き出す。',
        'アイコンのパスだけを書き出し、アイコンごとにサイズが違ってそろわない。',
        '巨大な 3x の写真を、すべての Web 訪問者に配信する。'
      ],
      uses: [
        'アイコンセットを SVG ファイルや SVG スプライトとして作る。',
        'Web で srcset（1x、2x）を使ったレスポンシブ画像を配信する。'
      ],
      interview: [
        { q: 'レイヤーを画像として書き出さないのはどんなときですか？', a: 'CSS で描けるとき: 単色の図形、枠線、角丸、影、単純なグラデーション。CSS のほうが軽く、変更も簡単です。' },
        { q: 'なぜアイコンはフレームごと書き出すのですか？', a: '固定のフレーム（例: 24 × 24）で、どのアイコンの周りにも同じ余白ができるので、コードでもそろい、同じサイズになります。' }
      ]
    }
  });
})();
