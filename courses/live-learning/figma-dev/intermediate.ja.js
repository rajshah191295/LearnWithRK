/* Figma for Developers track: Intermediate lessons (level 'mid'): auto layout as flexbox, hug / fill / fixed
 * resizing, components and variants. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes rows are [key, text]; steps find their lines by key, so translations never drift.
 * Every step paints its full end state (`when` + view(a, k)), so a jump looks exactly like playback.
 * Classes and ids: fgd2-* (intermediate.css); shared fgd-* pieces live in core.css.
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
      level: 'mid', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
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
  /* code lines: shown (k >= from), muted before, highlighted when k is in `on` */
  var codeState = function (a, pre, from, on, k) {
    from.forEach(function (f, i) {
      cls(a, pre + i, 'fgd-mute', k < f);
      cls(a, pre + i, 'fgd-on', (on[k] || []).indexOf(i) >= 0);
    });
  };

  /* ======================= 1. Auto Layout Is Flexbox ======================= */
  var alN = notes('fd-auto-layout', [
    ['h1', '# オートレイアウトは Flexbox'],
    ['p1', 'なければ、レイヤーは置いた場所にあるだけ'],
    ['p2', 'Shift + A でフレームにオートレイアウトを追加'],
    ['s1', ''],
    ['h2', '# 設定 → CSS'],
    ['p3', '- 方向 → flex-direction'],
    ['p4', '- 要素の間隔 → gap'],
    ['p5', '- パディング → padding'],
    ['p6', '- 配置 → align-items、justify-content'],
    ['p7', '- 間隔モード「自動」→ space-between'],
    ['s2', ''],
    ['h3', '# フレームのサイズ'],
    ['p8', '- hug = パディング + 要素 + 間隔'],
    ['p9', '- 方向を変えると、サイズもついてくる'],
    ['s3', ''],
    ['h4', '# まとめ'],
    ['p10', '- パネルを読んで、Flexbox を書く']
  ]);
  /* [label, width, height] in design px; drawn at K = 2 */
  var ITEMS = [['⚙', 24, 24], ['Filters', 64, 20], ['3', 28, 28]];
  var PX = 16, PY = 12, GP = 8, K = 2, FX = 30, FY = 84;
  var sum = function (i) { return ITEMS.reduce(function (s, it) { return s + it[i]; }, 0); };
  var max = function (i) { return Math.max.apply(null, ITEMS.map(function (it) { return it[i]; })); };
  var GAPS = GP * (ITEMS.length - 1);
  var ROW = [2 * PX + sum(1) + GAPS, 2 * PY + max(2)], COL = [2 * PX + max(1), 2 * PY + sum(2) + GAPS];
  if (ROW[0] !== 164 || ROW[1] !== 52 || COL[0] !== 96 || COL[1] !== 112) throw new Error('fd-auto-layout: data drifted');
  var LOOSE = { size: [180, 100], pos: [[22, 64], [74, 14], [142, 54]] };
  var place = function (mode, center) {
    var x = PX, y = PY;
    return ITEMS.map(function (it) {
      var p;
      if (mode === 'row') { p = [x, center ? PY + (max(2) - it[2]) / 2 : PY]; x += it[1] + GP; }
      else { p = [PX + (max(1) - it[1]) / 2, y]; y += it[2] + GP; }
      return p;
    });
  };
  var AL_CSS = ['.toolbar {', '  display: flex;', '  flex-direction: row;', '  gap: ' + GP + 'px;', '  padding: ' + PY + 'px ' + PX + 'px;',
    '  align-items: center;', '  width: fit-content;', '}'];
  var MG_Y = (PY + max(2) / 2) * K - 5;
  lesson({
    id: 'fd-auto-layout', title: 'オートレイアウトは Flexbox', pillar: 'レイアウト', file: 'auto-layout.md',
    tag: 'オートレイアウトの設定には、どれも <b>Flexbox</b> の双子がいます: 方向、間隔、パディング、配置。',
    n: alN,
    html:
      I('fgd2-al-fr', FX, FY, '<span class="fgd-flabel" id="fgd2-al-name">Toolbar</span>' +
        ITEMS.map(function (it, i) {
          return I('fgd2-al-i' + i, LOOSE.pos[i][0] * K, LOOSE.pos[i][1] * K, it[0], { w: it[1] * K, h: it[2] * K, cls: 'fgd2-it ' + ['blue', 'purple', 'amber'][i] });
        }).join('') +
        I('fgd2-al-mg', (PX + ITEMS[0][1]) * K, MG_Y, '<b>' + GP + '</b>', { w: GP * K, cls: 'fgd-mh hidden' }) +
        I('fgd2-al-mp', 0, MG_Y, '<b>' + PX + '</b>', { w: PX * K, cls: 'fgd-mh hidden' }) +
        I('fgd2-al-mt', (PX + ITEMS[0][1] + GP) * K + 70, 0, '<b>' + PY + '</b>', { h: PY * K, cls: 'fgd-mv hidden' }),
        { w: LOOSE.size[0] * K, h: LOOSE.size[1] * K, cls: 'fgd-art fgd2-frame hidden' }) +
      I('fgd2-al-dim', FX, 340, '', { cls: 'fgd-dim hidden' }) +
      I('fgd2-al-pn', 430, 44, '<div class="hd">オートレイアウト</div>' +
        '<div class="field" id="fgd2-al-f0"><i>方向</i><b id="fgd2-al-dir">→ 横</b></div>' +
        '<div class="field" id="fgd2-al-f1"><i>間隔</i><b>' + GP + '</b></div>' +
        '<div class="field" id="fgd2-al-f2"><i>パディング</i><b>' + PY + ' · ' + PX + '</b></div>' +
        '<div class="field" id="fgd2-al-f3"><i>配置</i><b id="fgd2-al-aln">左上</b></div>', { w: 350, cls: 'card purple fgd2-panel hidden' }) +
      I('fgd2-al-css', 430, 214, '<div class="hd">CSS</div><div class="fgd-code">' + lines('fgd2-al-c', AL_CSS) + '</div>', { w: 350, cls: 'card green hidden' }) +
      moral('fgd2-al-moral', 'オートレイアウトのパネルを読み、Flexbox を書く'),
    when: {
      'fgd2-al-fr': [0], 'fgd2-al-pn': [1], 'fgd2-al-css': [1], 'fgd2-al-mg': [3, 6], 'fgd2-al-mp': [4, 6], 'fgd2-al-mt': [4, 6],
      'fgd2-al-dim': [6], 'fgd2-al-moral': [8]
    },
    view: function (a, k) {
      var mode = k === 0 ? 'loose' : k >= 7 ? 'col' : 'row';
      var size = mode === 'loose' ? LOOSE.size : mode === 'row' ? ROW : COL;
      var pos = mode === 'loose' ? LOOSE.pos : place(mode, k >= 5);
      a.css('fgd2-al-fr', 'width', size[0] * K + 'px');
      a.css('fgd2-al-fr', 'height', size[1] * K + 'px');
      ITEMS.forEach(function (it, i) { a.move('fgd2-al-i' + i, pos[i][0] * K, pos[i][1] * K); });
      cls(a, 'fgd2-al-fr', 'fgd2-al', k >= 1);
      a.move('fgd2-al-dim', FX + size[0] * K / 2 - 40, FY + size[1] * K + 12);
      a.text('fgd2-al-dim', size[0] + ' × ' + size[1] + ' · hug');
      a.text('fgd2-al-dir', k >= 7 ? '↓ 縦' : '→ 横');
      a.text('fgd2-al-aln', k >= 5 ? '中央' : '左上');
      a.text('fgd2-al-c2', k >= 7 ? '  flex-direction: column;' : '  flex-direction: row;');
      var F = { 2: [0], 3: [1], 4: [2], 5: [3], 7: [0] };
      [0, 1, 2, 3].forEach(function (i) { cls(a, 'fgd2-al-f' + i, 'fgd-sel', (F[k] || []).indexOf(i) >= 0); });
      codeState(a, 'fgd2-al-c', [1, 1, 2, 3, 4, 5, 6, 1], { 1: [1], 2: [2], 3: [3], 4: [4], 5: [5], 6: [6], 7: [2] }, k);
    },
    steps: [
      { line: alN.at('h1', 'p1'), say: '3つの要素が普通のフレームに<b>手で</b>置かれています。ラベルを長くしても、何も動いて場所を空けてくれません。' },
      { line: alN.at('p2'), say: '<b>Shift + A</b> でフレームがオートレイアウトのフレームになります。要素が1列に並び、<b>display: flex</b> と同じになります。', wait: 3600 },
      { line: alN.at('h2', 'p3'), say: '方向<b>横</b>は <b>flex-direction: row</b>。縦なら column です。' },
      { line: alN.at('p4'), say: '要素の間のスペースは1つの数値、<b>間隔</b>: ' + GP + ' px。CSS ではただの <b>gap: ' + GP + 'px</b>。マージンはいりません。' },
      { line: alN.at('p5'), say: 'パディングはフレームの縁の内側のスペースです: 上下 <b>' + PY + '</b>、左右 <b>' + PX + '</b>。CSS の padding と同じです。' },
      { line: alN.at('p6', 'p7'), say: '配置を<b>中央</b>にすると、要素の真ん中がそろいます: <b>align-items: center</b>。間隔モード「自動」なら space-between です。', wait: 3800 },
      { line: alN.at('h3', 'p8'), say: 'フレームは中身に <b>hug</b> します: ' + PX + ' + ' + sum(1) + ' + ' + GAPS + ' + ' + PX + ' = <b>' + ROW[0] + '</b>（幅）。パネルの値と照らし合わせましょう。', wait: 3800 },
      { line: alN.at('p9'), say: '<b>縦</b>に切り替えると要素が積み重なり、フレームは ' + COL[0] + ' × ' + COL[1] + 'になります。変わった CSS は1行だけ。', wait: 3600 },
      { line: alN.at('h4', 'p10'), say: 'オートレイアウトのパネルを読んで、<b>Flexbox</b> を書きましょう。' }
    ]
  });

  /* ======================= 2. Hug, Fill and Fixed ======================= */
  var rzN = notes('fd-resizing', [
    ['h1', '# hug・fill・固定'],
    ['p1', 'オートレイアウトのフレームの子は、どれも'],
    ['p2', '幅と高さにリサイズのルールを持つ'],
    ['s1', ''],
    ['h2', '# 3つのルール'],
    ['p3', '- 固定: いつも同じサイズ'],
    ['p4', '- コンテンツを内包（hug）: 中身と同じ大きさ'],
    ['p5', '- コンテナに合わせて拡大（fill）: 残りを使う'],
    ['s2', ''],
    ['h3', '# CSS では'],
    ['p6', '- 固定 → width: 24px; flex: none'],
    ['p7', '- hug → width: auto（fit-content）'],
    ['p8', '- fill → flex: 1; min-width: 0'],
    ['p9', '- 最大幅 → max-width'],
    ['s3', ''],
    ['h4', '# 流れから外す'],
    ['p10', '- 絶対位置 → position: absolute'],
    ['p11', '- 制約で固定する（上、右）'],
    ['s4', ''],
    ['h5', '# まとめ'],
    ['p12', '- フレームをリサイズしてルールを知る']
  ]);
  var PAD = 8, GAP2 = 8, ICON = 24, BTN = 72, MAXW = 320, RX = 30, RY = 64;
  var FIXED = 2 * PAD + ICON + BTN + 2 * GAP2;
  var WIDTHS = [360, 360, 360, 360, 520, 520, 520, 360, 360];
  var fill = function (w, capped) { return capped ? Math.min(w - FIXED, MAXW) : w - FIXED; };
  if (FIXED !== 128 || fill(360) !== 232 || fill(520) !== 392 || fill(520, true) !== 320 || 520 - FIXED - MAXW !== 72) throw new Error('fd-resizing: data drifted');
  var MAP = [
    ['固定', 'width: 24px; flex: none;'], ['hug', 'width: auto; /* content */'], ['コンテナに合わせて拡大（fill）', 'flex: 1; min-width: 0;'],
    ['最大幅', 'max-width: 320px;'], ['絶対位置', 'position: absolute; top; right;']
  ];
  lesson({
    id: 'fd-resizing', title: 'hug・fill・固定', pillar: 'レイアウト', file: 'resizing.md',
    tag: '子はそれぞれ<b>固定</b>、<b>hug</b>、<b>fill</b> のどれかです。フレームをリサイズすると、ルールが信頼できる CSS になります。',
    n: rzN,
    html:
      I('fgd2-rz-fr', RX, RY, '<span class="fgd-flabel">SearchBar</span>' +
        I('fgd2-rz-k0', PAD, PAD, '⌕', { w: ICON, cls: 'fgd2-kid blue' }) +
        I('fgd2-rz-k1', PAD + ICON + GAP2, PAD, '旅行を検索…', { w: 232, cls: 'fgd2-kid fgd2-input green' }) +
        I('fgd2-rz-k2', 280, PAD, '検索', { w: BTN, cls: 'fgd2-kid purple' }) +
        I('fgd2-rz-lo', 440, PAD, '', { w: 72, cls: 'fgd2-left hidden' }) +
        I('fgd2-rz-x', 349, -11, '×', { cls: 'fgd2-x hidden' }) +
        I('fgd2-rz-t0', -6, 64, '<span class="fgd-tag blue">固定 24</span>', { cls: 'hidden' }) +
        I('fgd2-rz-t1', 120, 64, '<span class="fgd-tag green" id="fgd2-rz-tv">fill</span>', { cls: 'hidden' }) +
        I('fgd2-rz-t2', 276, 64, '<span class="fgd-tag purple">hug 72</span>', { cls: 'hidden' }),
        { w: 360, h: 56, cls: 'fgd-art fgd2-rz hidden' }) +
      I('fgd2-rz-dim', RX, RY - 46, '', { cls: 'fgd-dim hidden' }) +
      I('fgd2-rz-fm', 570, 50, '<div class="hd">fill の幅</div><div class="fgd2-big" id="fgd2-rz-fv"></div>' +
        '<div class="fgd1-cap">' + FIXED + ' = パディング ' + 2 * PAD + ' + アイコン ' + ICON + ' + ボタン ' + BTN + ' + 間隔 ' + 2 * GAP2 + '</div>', { w: 214, cls: 'card green hidden' }) +
      I('fgd2-rz-map', RX, 192, '<div class="hd">Figma → CSS</div>' +
        MAP.map(function (m, i) { return '<div class="field" id="fgd2-rz-m' + i + '"><i>' + m[0] + '</i><b>' + m[1] + '</b></div>'; }).join(''),
        { w: 520, cls: 'card gray fgd2-map hidden' }) +
      moral('fgd2-rz-moral', 'フレームをリサイズ: 見えるルールが、書く CSS'),
    when: {
      'fgd2-rz-fr': [0], 'fgd2-rz-dim': [0], 'fgd2-rz-t0': [1], 'fgd2-rz-t2': [2], 'fgd2-rz-t1': [3], 'fgd2-rz-fm': [3],
      'fgd2-rz-map': [1], 'fgd2-rz-x': [6], 'fgd2-rz-moral': [8]
    },
    view: function (a, k) {
      var W = WIDTHS[k], capped = k >= 5, f = fill(W, capped), left = W - FIXED - f;
      a.css('fgd2-rz-fr', 'width', W + 'px');
      a.css('fgd2-rz-k1', 'width', f + 'px');
      a.move('fgd2-rz-k2', PAD + ICON + GAP2 + f + GAP2, PAD);
      a.move('fgd2-rz-lo', PAD + ICON + GAP2 + f + GAP2 + BTN, PAD);
      a.css('fgd2-rz-lo', 'width', Math.max(left, 0) + 'px');
      if (k >= 5 && left > 0) a.show('fgd2-rz-lo'); else a.hide('fgd2-rz-lo');
      a.move('fgd2-rz-x', W - 11, -11);
      a.move('fgd2-rz-t1', PAD + ICON + GAP2 + f / 2 - 30, 64);
      a.move('fgd2-rz-t2', PAD + ICON + GAP2 + f + GAP2 - 2, 64);
      a.text('fgd2-rz-tv', 'fill ' + f);
      a.text('fgd2-rz-dim', 'フレーム ' + W);
      a.text('fgd2-rz-fv', capped && W - FIXED > MAXW ? '最大 ' + MAXW : W + ' − ' + FIXED + ' = ' + f);
      cls(a, 'fgd2-rz-fr', 'fgd-sel', k === 4 || k === 7);
      var M = { 1: [0], 2: [1], 3: [2], 4: [2], 5: [3], 6: [4], 7: [2, 3] };
      MAP.forEach(function (m, i) {
        cls(a, 'fgd2-rz-m' + i, 'fgd-off', k < [1, 2, 3, 5, 6][i]);
        cls(a, 'fgd2-rz-m' + i, 'fgd-sel', (M[k] || []).indexOf(i) >= 0);
      });
    },
    steps: [
      { line: rzN.at('h1', 'p1', 'p2'), say: '検索バー、幅 ' + WIDTHS[0] + ' px: アイコン、入力欄、ボタンが1列に並びます。子はそれぞれ<b>リサイズのルール</b>を持っています。' },
      { line: rzN.at('h2', 'p3', 'p6'), say: 'アイコンは<b>固定</b>で ' + ICON + ' px。大きくも小さくもなりません: <b>width: 24px; flex: none</b>。' },
      { line: rzN.at('p4', 'p7'), say: 'ボタンは中身に <b>hug</b> します: ラベル + パディングで、ここでは ' + BTN + ' px。CSS では自然な幅なので、何も指定しません。' },
      { line: rzN.at('p5', 'p8'), say: '入力欄は<b>コンテナに合わせて拡大</b>（fill）: 残りを使います。 ' + WIDTHS[0] + ' − ' + FIXED + ' = <b>' + fill(360) + ' px</b>。CSS では <b>flex: 1</b>。', wait: 3800 },
      { line: rzN.at('p5'), say: 'フレームを <b>' + WIDTHS[4] + '</b> まで広げます。大きくなるのは入力欄だけで、 ' + fill(520) + ' px になります。フレームのリサイズは、ルールを知る一番速い方法です。', wait: 3800 },
      { line: rzN.at('p9'), say: '入力欄には<b>最大幅</b> ' + MAXW + 'があります。そこで止まり、 ' + (520 - FIXED - MAXW) + ' px は末尾に空いたまま残ります: <b>max-width: ' + MAXW + 'px</b>.', wait: 3800 },
      { line: rzN.at('h4', 'p10', 'p11'), say: '赤い閉じるバッジは<b>絶対位置</b>で、右上に固定されています。流れから外れます: <b>position: absolute</b>。', wait: 3600 },
      { line: rzN.at('p8', 'p9'), say: '幅 ' + WIDTHS[7] + ': 入力欄は ' + fill(360, true) + ' に戻り（最大幅より小さい）、バッジは角についていきます。長いテキストが縮めるよう <b>min-width: 0</b> を付けましょう。', wait: 3800 },
      { line: rzN.at('h5', 'p12'), say: 'フレームをリサイズ: 見えるルールが、書く <b>CSS</b> です。' }
    ]
  });

  /* ======================= 3. Components, Variants and Props ======================= */
  var cpN = notes('fd-components', [
    ['h1', '# コンポーネント・バリアント・プロパティ'],
    ['p1', 'メインコンポーネント（◆）: 元になるもの'],
    ['p2', 'インスタンス（◇）: リンクされたコピー'],
    ['s1', ''],
    ['h2', '# ふるまい'],
    ['p3', '- メインを編集すると、すべてのインスタンスが更新'],
    ['p4', '- オーバーライド（テキスト、色）は残る'],
    ['p5', '- デタッチ = ただのフレーム。リンクは切れる'],
    ['s2', ''],
    ['h3', '# バリアント'],
    ['p6', '- 1つのコンポーネントにまとめたバージョンの集まり'],
    ['p7', '- プロパティ: Type、Size、State'],
    ['p8', '- 数 = 選択肢のかけ算'],
    ['s3', ''],
    ['h4', '# コンポーネントプロパティ'],
    ['p9', '- ブール値（アイコンを出す？）'],
    ['p10', '- テキスト（ラベル）'],
    ['p11', '- インスタンスの入れ替え（どのアイコン）'],
    ['s4', ''],
    ['h5', '# コードでは'],
    ['p12', '- プロパティはそのまま props']
  ]);
  var TYPES = ['primary', 'secondary'], SIZES = ['md', 'sm'], STATES = ['default', 'hover', 'disabled'];
  var V1 = TYPES.length * SIZES.length, V2 = V1 * STATES.length;
  if (V1 !== 4 || V2 !== 12) throw new Error('fd-components: data drifted');
  var LABELS = ['今すぐ支払う', 'カードを保存', 'キャンセル'];
  var CP_CODE = ['&lt;Button', '  variant="primary"', '  size="md"', '  icon={&lt;Lock /&gt;}', '&gt;', '  今すぐ支払う', '&lt;/Button&gt;'];
  lesson({
    id: 'fd-components', title: 'コンポーネント・バリアント・プロパティ', pillar: 'コンポーネント', file: 'components.md',
    tag: '<b>メインコンポーネント</b>がインスタンスを動かします。その<b>バリアントとプロパティ</b>が、コードのコンポーネントの props です。',
    n: cpN,
    html:
      I('fgd2-cp-main', 30, 34, '<div class="hd">◆ Button</div><div style="text-align:center;padding:10px 0"><span class="fgd2-btn" id="fgd2-cp-mb">Button</span></div>',
        { w: 220, cls: 'card purple fgd2-main hidden' }) +
      I('fgd2-cp-scr', 30, 170, '<span class="fgd-flabel">チェックアウト</span>' +
        LABELS.map(function (l, i) { return '<div class="fgd2-inst" id="fgd2-cp-r' + i + '"><span id="fgd2-cp-m' + i + '">◇</span><span class="fgd2-btn" id="fgd2-cp-b' + i + '">Button</span></div>'; }).join(''),
        { w: 220, h: 180, cls: 'fgd-art hidden', style: 'padding:8px 14px' }) +
      I('fgd2-cp-var', 276, 34, '<div class="hd">◆ Button · バリアント</div><div class="fgd2-grid">' +
        SIZES.map(function (s) { return TYPES.map(function (t) { return '<span class="fgd2-btn fgd2-v2' + (t === 'secondary' ? ' fgd2-sec' : '') + (s === 'sm' ? ' fgd2-sm' : '') + '">' + t + ' ' + s + '</span>'; }).join(''); }).join('') +
        '</div><div class="fgd2-count" id="fgd2-cp-cnt"></div>', { w: 252, cls: 'card purple fgd2-main hidden' }) +
      I('fgd2-cp-props', 276, 222, '<div class="hd">プロパティ</div>' +
        '<div class="field"><i>Type · Size</i><b>バリアント</b></div><div class="field"><i>Has icon</i><b>ブール値</b></div>' +
        '<div class="field"><i>Label</i><b>テキスト</b></div><div class="field"><i>Icon</i><b>インスタンスの入れ替え</b></div>', { w: 252, cls: 'card blue fgd2-props hidden' }) +
      I('fgd2-cp-code', 548, 48, '<div class="hd">Button.tsx の使い方</div><div class="fgd-code">' + lines('fgd2-cp-c', CP_CODE) + '</div>', { w: 236, cls: 'card green hidden' }) +
      I('fgd2-cp-det', 548, 250, '<span class="fgd-tag red">デタッチ済み</span><div class="fgd-note">「カードを保存」はただのフレームになりました。メインを編集しても、もう届きません。</div>', { w: 236, cls: 'hidden' }) +
      moral('fgd2-cp-moral', 'コンポーネントプロパティがそのまま props'),
    when: {
      'fgd2-cp-main': [0], 'fgd2-cp-scr': [1], 'fgd2-cp-var': [4], 'fgd2-cp-props': [6], 'fgd2-cp-code': [7], 'fgd2-cp-det': [8], 'fgd2-cp-moral': [9]
    },
    view: function (a, k) {
      var ids = ['fgd2-cp-mb', 'fgd2-cp-b0', 'fgd2-cp-b1', 'fgd2-cp-b2'];
      ids.forEach(function (id) { cls(a, id, 'fgd2-v2', k >= 2); });
      LABELS.forEach(function (l, i) { a.text('fgd2-cp-b' + i, k >= 3 ? l : 'Button'); });
      cls(a, 'fgd2-cp-b2', 'fgd2-sec', k >= 3);
      cls(a, 'fgd2-cp-r1', 'fgd2-det', k >= 8);
      cls(a, 'fgd2-cp-b1', 'fgd2-v2', k >= 2 && k < 8);
      a.text('fgd2-cp-m1', k >= 8 ? '▣' : '◇');
      cls(a, 'fgd2-cp-main', 'fgd-sel', k === 2);
      a.text('fgd2-cp-cnt', k >= 5 ? '+ 状態 3 つ: ' + TYPES.length + ' × ' + SIZES.length + ' × ' + STATES.length + ' = ' + V2 : TYPES.length + ' 種類 × ' + SIZES.length + ' サイズ = ' + V1);
      cls(a, 'fgd2-cp-cnt', 'fgd2-bad', k >= 5);
      CP_CODE.forEach(function (t, i) { cls(a, 'fgd2-cp-c' + i, 'fgd-on', k === 7 && i >= 1 && i <= 5); });
    },
    steps: [
      { line: cpN.at('h1', 'p1'), say: '<b>メインコンポーネント</b>（◆）は、ボタンの唯一の正解です。デザイナーは1か所で編集します。' },
      { line: cpN.at('p2'), say: 'チェックアウト画面は3つの<b>インスタンス</b>（◇）を使っています。描いたものではなく、リンクされたコピーです。', fx: function (a) { a.flash('fgd2-cp-scr'); } },
      { line: cpN.at('h2', 'p3'), say: 'デザイナーがメインのボタンを丸めて<b>ピル型</b>にします。React のコンポーネントを1つ変えたときのように、すべてのインスタンスが一度に更新されます。', wait: 3600 },
      { line: cpN.at('p4'), say: 'インスタンスにはそれぞれ<b>オーバーライド</b>があります: 自分のラベルと、「キャンセル」はセカンダリの見た目。オーバーライドはメインを編集しても残ります。', wait: 3600 },
      { line: cpN.at('h3', 'p6', 'p7'), say: '<b>バリアント</b>はバージョンを1つのセットにまとめます: ' + TYPES.length + ' 種類 × ' + SIZES.length + ' サイズ = <b>' + V1 + '</b> 個のボタン。', wait: 3600 },
      { line: cpN.at('p8'), say: '選択肢が ' + STATES.length + ' つある State を足すと <b>' + V2 + '</b> 個になります。ホバーや無効状態は、バリアントとして描くよりコードで扱うほうがよいことが多いです。', wait: 3800 },
      { line: cpN.at('h4', 'p9', 'p10', 'p11'), say: '残りは<b>コンポーネントプロパティ</b>で: アイコンを出すブール値、ラベル用のテキストプロパティ、アイコン用のインスタンスの入れ替え。', wait: 3800 },
      { line: cpN.at('h5', 'p12'), say: 'これを <b>props</b> として読みます: variant、size、icon、children。Figma とコードで名前をそろえると、ハンドオフが楽になります。', wait: 3600 },
      { line: cpN.at('p5'), say: '「カードを保存」は<b>デタッチ</b>されていました。今はただのフレームで、灰色で角ばっていて古いままです。特別扱いで作る前に確認しましょう。', wait: 3800 },
      { line: cpN.at('h5'), say: 'コンポーネントプロパティがそのまま <b>props</b> です。' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-auto-layout': {
      facts: [
        ['Shift + A', '選択中のフレームにオートレイアウトを追加する（または選択範囲をオートレイアウトで包む）'],
        ['間隔（gap）', 'すべての要素の間の1つの間隔値: CSS の gap'],
        ['間隔モード「自動」', '要素が端まで広がる: justify-content: space-between'],
        ['折り返し', '横方向のオートレイアウトは次の行に折り返せる: flex-wrap: wrap']
      ],
      pitfalls: [
        'フレームにすでに間隔があるのに、子にマージンを付ける。',
        'マイナスの間隔や絶対位置の子は、通常の流れと違う動きをすることを忘れる。',
        'フレームが中身に hug しているのに、固定幅で作る。'
      ],
      uses: [
        'ツールバー、ボタンの並び、カード、フォームの欄: ほぼすべての UI パーツ。',
        'デザインを素早く確認する: オートレイアウトを使っていれば、Flexbox はパネルにそのまま書いてある。'
      ],
      interview: [
        { q: 'Figma のオートレイアウトは CSS にどう対応しますか？', a: '方向は flex-direction、間隔は gap、パディングは padding、配置は align-items と justify-content、そして hug や fill が幅のルールを決めます。' },
        { q: '幅 24、64、28 の3要素を、パディング 16、間隔 8 で hug するフレームの幅は？', a: '16 + 24 + 64 + 28 + 8 + 8 + 16 = 164 px.' }
      ]
    },
    'fd-resizing': {
      facts: [
        ['固定', '何があっても同じサイズ: width と flex: none'],
        ['コンテンツを内包（hug）', 'サイズが中身に従う: 自然な幅、または fit-content'],
        ['コンテナに合わせて拡大（fill）', '空いたスペースを分け合う: flex: 1（min-width: 0 と一緒に）'],
        ['最小 / 最大幅', 'リサイズする子の上限・下限: CSS では min-width / max-width']
      ],
      pitfalls: [
        'min-width: 0 なしの fill。長いテキストが縮まずに、レイアウトを広げてしまう。',
        'fill の子の今の幅（232 px）を固定の仕様として読む。',
        '絶対位置の子を見落とし、流れの中に作ってしまう。'
      ],
      uses: [
        'どの幅でも動く必要がある検索バー、ヘッダー、表の行。',
        'コードを書く前に、フレームの端をドラッグしてデザインを試す。'
      ],
      interview: [
        { q: 'なぜ fill の子に min-width: 0 を付けるのですか？', a: 'flex アイテムの初期値は min-width: auto なので、長い中身は自分のサイズより小さくなれません。min-width: 0 なら縮んで省略表示できます。' },
        { q: 'デザインの幅の裏にある本当のルールはどう見つけますか？', a: 'パネルでリサイズの設定を確認し、フレームをリサイズして、どの子が変わるかを見ます。' }
      ]
    },
    'fd-components': {
      facts: [
        ['メインコンポーネント', '元になるもの。塗りつぶしたひし形のアイコンで表示される'],
        ['インスタンス', 'リンクされたコピー。メインの変更を受け取り、オーバーライドは残す'],
        ['バリアント', 'コンポーネントセット内の1つのバージョン。バリアントプロパティで選ぶ'],
        ['コンポーネントプロパティ', 'コンポーネントに付けるブール値、テキスト、インスタンスの入れ替え、バリアントのプロパティ']
      ],
      pitfalls: [
        'props を持つ1つのコンポーネントではなく、バリアントごとに別のコンポーネントを作る。',
        'デタッチされたインスタンスを見落とし、古い見た目をコピーする。',
        'Figma とコードで名前が違い、ハンドオフのたびに対応表が必要になる。'
      ],
      uses: [
        'Figma のプロパティから、React、Vue、SwiftUI のコンポーネントの props を考える。',
        'デザインシステムのライブラリとコードのライブラリをそろえておく。'
      ],
      interview: [
        { q: 'Figma のバリアントとプロパティは、開発者に何を教えてくれますか？', a: 'コンポーネントに必要な props と、その許される値です。たとえば variant: primary | secondary、size: sm | md。' },
        { q: 'バリアントの数が増えていくのが危険信号になりうるのはなぜですか？', a: '選択肢はかけ算で増えます: 2 × 2 × 3 = 12 バージョン。ホバーや無効のような状態は、ふつうは別のバリアントとして描かず、コードで扱います。' }
      ]
    }
  });
})();
