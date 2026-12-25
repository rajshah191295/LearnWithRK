/* Figma for Developers track: Advanced lessons (level 'adv'): variables, modes and tokens; responsive rules
 * from two frames; Dev Mode, compare changes and Code Connect. Stage is 800 x 450 px; NOTES panel on the right.
 * Notes rows are [key, text]; steps find their lines by key, so translations never drift.
 * Every step paints its full end state (`when` + view(a, k)), so a jump looks exactly like playback.
 * Classes and ids: fgd3-* (advanced.css); shared fgd-* pieces live in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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
      level: 'adv', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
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

  /* ======================= 1. Variables, Modes and Design Tokens ======================= */
  var vrN = notes('fd-variables', [
    ['h1', '# 変数・モード・デザイントークン'],
    ['p1', '変数は、名前の付いた再利用できる値です'],
    ['s1', ''],
    ['h2', '# 2つの層'],
    ['p2', '- プリミティブ: blue/600 = #2563EB'],
    ['p3', '- セマンティック: color/bg/brand → blue/600'],
    ['p4', '- レイヤーはセマンティック名を使う'],
    ['s2', ''],
    ['h3', '# モード'],
    ['p5', '- 1つの変数に、モードごとの値'],
    ['p6', '- ライト / ダーク、ブランド、言語'],
    ['s3', ''],
    ['h4', '# 型'],
    ['p7', '- カラー、数値、文字列、ブール値'],
    ['s4', ''],
    ['h5', '# コードへ'],
    ['p8', '- 変数は CSS カスタムプロパティになる'],
    ['p9', '- コード構文で、使う名前がわかる'],
    ['s5', ''],
    ['h6', '# まとめ'],
    ['p10', '- 16進コードではなく名前で作る']
  ]);
  var PRIM = [['blue/600', '#2563EB'], ['blue/300', '#93C5FD'], ['gray/900', '#111827'], ['white', '#FFFFFF']];
  var SEM = [['color/bg/brand', 'blue/600', 'blue/300'], ['color/text/on-brand', 'white', 'gray/900']];
  var hex = function (name) { for (var i = 0; i < PRIM.length; i++) if (PRIM[i][0] === name) return PRIM[i][1]; throw new Error('fd-variables: no primitive ' + name); };
  var resolve = function (sem, dark) { return hex(SEM[sem][dark ? 2 : 1]); };
  if (resolve(0, false) !== '#2563EB' || resolve(0, true) !== '#93C5FD' || resolve(1, true) !== '#111827') throw new Error('fd-variables: data drifted');
  var VR_CSS = [':root {', '  --color-bg-brand: var(--blue-600);', '}', '[data-theme="dark"] {', '  --color-bg-brand: var(--blue-300);', '}', '.btn { background: var(--color-bg-brand); }'];
  var sw = function (h) { return '<i class="fgd3-sw" style="background:' + h + '"></i> '; };
  lesson({
    id: 'fd-variables', title: '変数・モード・デザイントークン', pillar: 'トークン', file: 'variables.md',
    tag: 'プリミティブが値を持ち、<b>セマンティック変数</b>が意味を与え、<b>モード</b>が切り替えます。それがそのまま CSS カスタムプロパティになります。',
    n: vrN,
    html:
      I('fgd3-vr-pv', 30, 40, '<span class="fgd-flabel">プレビュー</span><div class="fgd3-pvbox"><span class="fgd3-mode" id="fgd3-vr-md">モード: ライト</span>' +
        '<span class="fgd3-btn" id="fgd3-vr-btn">今すぐ予約</span><span class="fgd-tag red" id="fgd3-vr-fill">#2563EB</span>' +
        '<span class="fgd-tag green" id="fgd3-vr-syn">var(--color-bg-brand)</span></div>', { w: 200, h: 170, cls: 'fgd-art fgd3-pv hidden' }) +
      I('fgd3-vr-prim', 250, 40, '<div class="hd">プリミティブ</div><div class="fgd3-var fgd3-one">' +
        PRIM.map(function (p, i) { return '<span id="fgd3-vr-p' + i + '">' + sw(p[1]) + p[0] + '</span><span>' + p[1] + '</span>'; }).join('') + '</div>', { w: 180, cls: 'card blue hidden' }) +
      I('fgd3-vr-sem', 450, 48, '<div class="hd">セマンティック</div><div class="fgd3-var" id="fgd3-vr-grid"><span class="fgd3-th">名前</span><span class="fgd3-th">ライト</span>' +
        '<span class="fgd3-th" id="fgd3-vr-dh">ダーク</span>' +
        SEM.map(function (s, i) {
          return '<span id="fgd3-vr-s' + i + '">' + s[0] + '</span><span id="fgd3-vr-l' + i + '">→ ' + s[1] + '</span><span id="fgd3-vr-d' + i + '">→ ' + s[2] + '</span>';
        }).join('') + '</div>', { w: 330, cls: 'card purple hidden' }) +
      I('fgd3-vr-css', 30, 222, '<div class="hd">CSS カスタムプロパティ</div><div class="fgd-code">' + lines('fgd3-vr-c', VR_CSS) + '</div>', { w: 380, cls: 'card green hidden' }) +
      I('fgd3-vr-types', 430, 222, '<div class="hd">変数の型</div><div class="fgd3-types">' +
        '<span class="chip purple">カラー</span><span class="chip blue">数値</span><span class="chip green">文字列</span><span class="chip amber">ブール値</span></div>' +
        '<div class="field"><i>radius/md</i><b>8</b></div><div class="field"><i>space/400</i><b>16</b></div>', { w: 350, cls: 'card gray hidden' }) +
      moral('fgd3-vr-moral', '16進コードではなく名前で作る'),
    when: {
      'fgd3-vr-pv': [0], 'fgd3-vr-prim': [1], 'fgd3-vr-sem': [2], 'fgd3-vr-types': [6], 'fgd3-vr-css': [7], 'fgd3-vr-moral': [9]
    },
    view: function (a, k) {
      var dark = k === 5 || k === 6;
      cls(a, 'fgd3-vr-pv', 'fgd3-dark', dark);
      a.text('fgd3-vr-md', dark ? 'モード: ダーク' : 'モード: ライト');
      a.css('fgd3-vr-btn', 'background', resolve(0, dark));
      a.css('fgd3-vr-btn', 'color', resolve(1, dark));
      a.text('fgd3-vr-fill', k >= 3 ? 'color/bg/brand' : '#2563EB');
      a.rm('fgd3-vr-fill', 'red purple'); a.add('fgd3-vr-fill', k >= 3 ? 'purple' : 'red');
      cls(a, 'fgd3-vr-syn', 'fgd-off', k < 8);
      cls(a, 'fgd3-vr-fill', 'fgd-off', k >= 8);
      cls(a, 'fgd3-vr-dh fgd3-vr-d0 fgd3-vr-d1', 'fgd-off', k < 4);
      cls(a, 'fgd3-vr-grid', 'fgd3-one', k < 4);
      cls(a, 'fgd3-vr-p0', 'fgd3-hit', k === 1 || k === 2 || k === 3);
      cls(a, 'fgd3-vr-p1', 'fgd3-hit', dark);
      cls(a, 'fgd3-vr-s0', 'fgd3-hit', k >= 2 && k <= 5);
      cls(a, 'fgd3-vr-l0', 'fgd3-hit', k === 2 || k === 3);
      cls(a, 'fgd3-vr-d0 fgd3-vr-d1', 'fgd3-hit', dark);
      VR_CSS.forEach(function (t, i) { cls(a, 'fgd3-vr-c' + i, 'fgd-on', (k === 7 && (i === 1 || i === 4)) || (k === 8 && i === 6)); });
    },
    steps: [
      { line: vrN.at('h1'), say: 'ボタンの塗りは <b>#2563EB</b> と直接入力されています。50画面後にブランドの青を変えるとなると、検索と置換の大仕事です。' },
      { line: vrN.at('p1', 'h2', 'p2'), say: '<b>プリミティブ変数</b>は生のパレットに名前を付けます。blue/600 は #2563EB です。これで値は1か所にまとまります。' },
      { line: vrN.at('p3'), say: '<b>セマンティック変数</b>は、その色が何のためかを表します。color/bg/brand は blue/600 を参照（エイリアス）します。', wait: 3600 },
      { line: vrN.at('p4'), say: 'ボタンは16進コードではなく <b>color/bg/brand</b> を使うようになりました。Dev Mode では変数名が見えます。実装に使うべきなのはこの名前です。', wait: 3800 },
      { line: vrN.at('h3', 'p5'), say: 'セマンティックのコレクションに<b>モード</b>を追加します: ライトとダーク。1つの変数に、モードごとの値が1つずつあります。' },
      { line: vrN.at('p6'), say: 'フレームを<b>ダーク</b>に切り替えると、ブランドの塗りは blue/300、ラベルは gray/900 になります。レイヤーは一切編集せず、変えたのはモードだけです。', wait: 3800 },
      { line: vrN.at('h4', 'p7'), say: '変数は色だけではありません。<b>数値</b>（角丸、余白）、<b>文字列</b>、<b>ブール値</b>もあります。radius/md = 8、space/400 = 16。', wait: 3600 },
      { line: vrN.at('h5', 'p8'), say: 'コードでは <b>CSS カスタムプロパティ</b>になります。モードごとにセレクターを用意し、同じプロパティに別の値を設定します。', wait: 3600 },
      { line: vrN.at('p9'), say: 'デザイナーは変数ごとに<b>コード構文</b>を設定できます。すると Dev Mode に <b>var(--color-bg-brand)</b> と、コードで使う名前そのものが表示されます。', wait: 3600 },
      { line: vrN.at('h6', 'p10'), say: '16進コードではなく<b>名前</b>で作りましょう。' }
    ]
  });

  /* ======================= 2. From Two Frames to Responsive Rules ======================= */
  var rsN = notes('fd-responsive', [
    ['h1', '# 2つのフレームからレスポンシブのルールへ'],
    ['p1', 'デザインが示す幅はいくつかだけ: 375 と 1440'],
    ['p2', 'その間のすべての幅を作るのは開発者'],
    ['s1', ''],
    ['h2', '# ルールを見つける'],
    ['p3', '- 調べる: カード幅、間隔、最大幅'],
    ['p4', '- 聞く: カードの最小幅は？'],
    ['s2', ''],
    ['h3', '# このグリッド'],
    ['p5', '- カードは最小 280、間隔 24、余白 24'],
    ['p6', '- コンテンツ幅は最大 1200'],
    ['p7', '- 列数 = コンテンツ幅 + 24 を 304 で割り、切り捨て'],
    ['s3', ''],
    ['h4', '# CSS では'],
    ['p8', '- グリッド: auto-fill の列、各列 minmax 280px〜1fr'],
    ['p9', '- オートレイアウトの折り返し = flex-wrap: wrap'],
    ['s4', ''],
    ['h5', '# まとめ'],
    ['p10', '- フレームを増やすより、ルールを聞く']
  ]);
  var MIN = 280, GAPR = 24, SIDE = 24, MAXC = 1200, SCV = 0.4;
  var content = function (w) { return Math.min(w - 2 * SIDE, MAXC); };
  var cols = function (w) { return Math.floor((content(w) + GAPR) / (MIN + GAPR)); };
  var VW = [375, 768, 1024, 1440];
  if (cols(375) !== 1 || cols(768) !== 2 || cols(1024) !== 3 || cols(1440) !== 4 || (MAXC - 3 * GAPR) / 4 !== 282) throw new Error('fd-responsive: data drifted');
  var STEP_W = [0, 0, 0, 375, 768, 1024, 1440, 1440, 1440, 1440];
  var RS_CSS = ['.grid {', '  display: grid; gap: 24px;', '  grid-template-columns:', '    repeat(auto-fill, minmax(280px, 1fr));', '  max-width: 1200px; padding: 0 24px;', '}'];
  lesson({
    id: 'fd-responsive', title: '2つのフレームからレスポンシブのルールへ', pillar: 'レスポンシブ', file: 'responsive.md',
    tag: '2つのフレームは2つの<b>サンプル</b>にすぎません。その裏にあるルールを見つければ、グリッドは<b>どの幅でも</b>動きます。',
    n: rsN,
    html:
      I('fgd3-rs-m', 30, 52, '<span class="fgd-flabel">モバイル 375</span><i></i><i></i><i></i>', { w: 44, h: 88, cls: 'fgd3-thumb hidden' }) +
      I('fgd3-rs-d', 116, 52, '<span class="fgd-flabel">デスクトップ 1440</span><i></i><i style="width:60%"></i>', { w: 136, h: 88, cls: 'fgd3-thumb hidden' }) +
      I('fgd3-rs-q', 266, 50, '768 では？ 1024 では？ ファイルには書いてありません。', { w: 330, cls: 'fgd3-bub hidden' }) +
      I('fgd3-rs-css', 264, 34, '<div class="hd">CSS</div><div class="fgd-code">' + lines('fgd3-rs-c', RS_CSS) + '</div>', { w: 344, cls: 'card green hidden' }) +
      I('fgd3-rs-vp', 30, 192, '<div class="fgd3-vpbar" id="fgd3-rs-bar"></div><div class="fgd3-cells" id="fgd3-rs-cells"></div>', { w: 150, h: 180, cls: 'fgd-art fgd3-vp hidden' }) +
      I('fgd3-rs-rule', 614, 48, '<div class="hd">ルール</div>' +
        '<div class="field"><i>カード最小</i><b>' + MIN + '</b></div><div class="field"><i>間隔 · 左右</i><b>' + GAPR + ' · ' + SIDE + '</b></div>' +
        '<div class="field"><i>最大</i><b>' + MAXC + '</b></div>', { w: 170, cls: 'card purple hidden' }) +
      I('fgd3-rs-tbl', 614, 206, '<div class="hd">幅 → 列数</div>' +
        VW.map(function (w, i) { return '<div class="field" id="fgd3-rs-t' + i + '"><i>' + w + '</i><b>' + cols(w) + '</b></div>'; }).join(''), { w: 170, cls: 'card blue fgd3-tbl hidden' }) +
      moral('fgd3-rs-moral', 'フレームを増やすより、ルールを聞こう'),
    when: {
      'fgd3-rs-m': [0], 'fgd3-rs-d': [0], 'fgd3-rs-q': [1, 6], 'fgd3-rs-rule': [2], 'fgd3-rs-vp': [3], 'fgd3-rs-tbl': [3], 'fgd3-rs-css': [7], 'fgd3-rs-moral': [9]
    },
    view: function (a, k) {
      var w = STEP_W[k] || 375, n = cols(w), c = content(w);
      a.css('fgd3-rs-vp', 'width', Math.round(w * SCV) + 'px');
      a.text('fgd3-rs-bar', 'ビューポート ' + w + ' · ' + n + (n === 1 ? ' 列' : ' 列'));
      var cells = '';
      for (var i = 0; i < n * 2; i++) cells += '<b></b>';
      a.text('fgd3-rs-cells', cells);
      a.css('fgd3-rs-cells', 'width', (c * SCV).toFixed(1) + 'px');
      a.css('fgd3-rs-cells', 'grid-template-columns', 'repeat(' + n + ', 1fr)');
      VW.forEach(function (v, i) {
        cls(a, 'fgd3-rs-t' + i, 'fgd-off', v > w);
        cls(a, 'fgd3-rs-t' + i, 'fgd-sel', v === w && k <= 6);
      });
      cls(a, 'fgd3-rs-d', 'fgd-sel', k === 2);
      RS_CSS.forEach(function (t, i) { cls(a, 'fgd3-rs-c' + i, 'fgd-on', k === 7 && (i === 3 || i === 4)); });
    },
    steps: [
      { line: rsN.at('h1', 'p1'), say: 'デザイナーから渡されたのは2つのフレーム: <b>モバイル 375</b> と <b>デスクトップ 1440</b>。ユーザーはその間のあらゆる幅で開きます。' },
      { line: rsN.at('p2'), say: '768 や 1024 ではどうなるべき？ 2つのフレームは<b>サンプル</b>にすぎません。その裏のルールを見つけるのが開発者の仕事です。' },
      { line: rsN.at('h2', 'p3', 'p4'), say: 'デスクトップを調べます: コンテンツは最大 <b>' + MAXC + '</b>、間隔 ' + GAPR + '、カードは ' + (MAXC - 3 * GAPR) / 4 + ' 幅。カードの最小幅をデザイナーに聞くと: <b>' + MIN + '</b>.', wait: 4000 },
      { line: rsN.at('h3', 'p5'), say: '<b>375</b> では: コンテンツは 375 − 48 = ' + content(375) + '。<b>1</b> 枚しか入りません（カード幅 ' + MIN + ' px）。' },
      { line: rsN.at('p7'), say: '<b>768</b> では: (' + content(768) + ' + 24) ÷ 304 = ' + ((content(768) + 24) / 304).toFixed(2) + '、つまり <b>2</b> 列。この幅はデザイナーも描いていません。', wait: 3800 },
      { line: rsN.at('p7'), say: '<b>1024</b> では: (' + content(1024) + ' + 24) ÷ 304 = ' + ((content(1024) + 24) / 304).toFixed(2) + '、つまり <b>3</b> 列。' },
      { line: rsN.at('p6', 'p7'), say: '<b>1440</b> ではコンテンツ幅が上限 ' + MAXC + ': (' + MAXC + ' + 24) ÷ 304 = ' + ((MAXC + 24) / 304).toFixed(2) + '、<b>4</b> 列。デスクトップのフレームとぴったり同じです。', wait: 3800 },
      { line: rsN.at('h4', 'p8'), say: 'この計算は CSS グリッドがやってくれます: <b>repeat(auto-fill, minmax(280px, 1fr))</b> と最大幅。1つのルールで、すべての幅に対応します。', wait: 3800 },
      { line: rsN.at('p9'), say: 'Figma では横方向のオートレイアウトを flex-wrap のように<b>折り返し</b>できます。デザイナーが使っていれば、ルールはもうファイルの中にあります。', wait: 3600 },
      { line: rsN.at('h5', 'p10'), say: 'フレームを増やすより、<b>ルール</b>を聞きましょう。' }
    ]
  });

  /* ======================= 3. Dev Mode, Compare Changes and Code Connect ======================= */
  var dmN = notes('fd-dev-mode', [
    ['h1', '# Dev Mode・変更の比較・Code Connect'],
    ['p1', 'Dev Mode は、ファイルの開発者向けビュー'],
    ['p2', 'Shift + D でオン・オフを切り替える'],
    ['s1', ''],
    ['h2', '# 何を作るかを知る'],
    ['p3', '- Ready for dev: この部分は完成'],
    ['p4', '- 他のエリアはまだ変わるかもしれない'],
    ['p5', '- 変更の比較: その後に何が変わったか'],
    ['s2', ''],
    ['h3', '# コードパネル'],
    ['p6', '- スニペットは1つのレイヤーを表すだけ'],
    ['p7', '- 固定幅はフレームのサイズから来ている'],
    ['p8', '- Code Connect は実際のコンポーネントを表示'],
    ['s3', ''],
    ['h4', '# ファイルの中で話す'],
    ['p9', '- 注釈（アノテーション）にルールや動きを書く'],
    ['p10', '- チケットにはレイヤーへのリンクを貼る'],
    ['s4', ''],
    ['h5', '# まとめ'],
    ['p11', '- 完成した部分から、自分たちのコンポーネントで作る']
  ]);
  var DIFF = [['パディング', '16', '20'], ['ラベル', '支払う', '今すぐ支払う'], ['塗り', '16進', 'color/bg/brand']];
  if (DIFF.length !== 3) throw new Error('fd-dev-mode: data drifted');
  var GEN = ['width: 343px;', 'height: 48px;', 'padding: 12px 20px;', 'border-radius: 8px;', 'background: var(--color-bg-brand);'];
  var CC = ['&lt;Button', '  variant="primary"', '  size="lg"', '  fullWidth', '&gt;今すぐ支払う&lt;/Button&gt;'];
  lesson({
    id: 'fd-dev-mode', title: 'Dev Mode・変更の比較・Code Connect', pillar: 'ハンドオフ', file: 'dev-mode.md',
    tag: '<b>Ready for dev</b> の部分だけを作り、何が変わったかを確認し、<b>Code Connect</b> で実際のコンポーネントを表示させましょう。',
    n: dmN,
    html:
      I('fgd3-dm-bar', 30, 14, '<div class="fgd3-modebar"><span id="fgd3-dm-m0">デザイン</span><span id="fgd3-dm-m1">Dev Mode</span></div>', { cls: 'hidden' }) +
      I('fgd3-dm-file', 30, 52, '<div class="hd">ページ: チェックアウト</div>' +
        '<div class="fgd3-sec" id="fgd3-dm-s0"><b>Checkout v2 <span class="fgd-tag green" id="fgd3-dm-rd">Ready for dev</span></b><div class="fgd3-mini"><i></i><i></i><i></i></div></div>' +
        '<div class="fgd3-sec" id="fgd3-dm-s1"><b>検討中の案</b><div class="fgd3-mini"><i></i><i></i></div></div>' +
        '<div class="fgd3-sec" id="fgd3-dm-s2"><b>アーカイブ</b><div class="fgd3-mini"><i></i></div></div>', { w: 230, cls: 'card gray hidden' }) +
      I('fgd3-dm-pin', 104, 120, 'フォームが有効になるまで無効にする', { w: 150, cls: 'fgd3-pin hidden' }) +
      I('fgd3-dm-diff', 285, 52, '<div class="hd">変更の比較</div>' +
        DIFF.map(function (d, i) { return '<div class="field" id="fgd3-dm-d' + i + '"><i>' + d[0] + '</i><b><s>' + d[1] + '</s> → <em>' + d[2] + '</em></b></div>'; }).join(''),
        { w: 245, cls: 'card amber fgd3-diff hidden' }) +
      I('fgd3-dm-gen', 548, 52, '<div class="hd">コード · CSS</div><div class="fgd-code">' + lines('fgd3-dm-g', GEN) + '</div>', { w: 234, cls: 'card blue hidden' }) +
      I('fgd3-dm-cc', 548, 52, '<div class="hd">Code Connect · React</div><div class="fgd-code">' + lines('fgd3-dm-k', CC) + '</div>', { w: 234, cls: 'card green hidden' }) +
      I('fgd3-dm-tk', 285, 236, '<div class="hd">チケット FE-214</div><div class="fgd-note">支払いボタン: パディング 20、ラベル「今すぐ支払う」</div>' +
        '<div class="fgd-code"><div class="fgd-ln">figma.com/design/…?node-id=12-345</div></div>', { w: 300, cls: 'card purple hidden' }) +
      moral('fgd3-dm-moral', '完成した部分から、本物のコンポーネントで作る'),
    when: {
      'fgd3-dm-bar': [0], 'fgd3-dm-file': [0], 'fgd3-dm-diff': [2], 'fgd3-dm-gen': [4, 5], 'fgd3-dm-cc': [6], 'fgd3-dm-pin': [7], 'fgd3-dm-tk': [8], 'fgd3-dm-moral': [9]
    },
    view: function (a, k) {
      cls(a, 'fgd3-dm-m0', 'fgd3-act', false);
      cls(a, 'fgd3-dm-m1', 'fgd3-act', true);
      cls(a, 'fgd3-dm-s0', 'fgd3-ready', k >= 1);
      cls(a, 'fgd3-dm-rd', 'fgd-off', k < 1);
      cls(a, 'fgd3-dm-s1 fgd3-dm-s2', 'fgd3-dim', k >= 1);
      DIFF.forEach(function (d, i) { cls(a, 'fgd3-dm-d' + i, 'fgd-sel', (k === 3 && i === 0) || (k === 8 && i < 2)); });
      cls(a, 'fgd3-dm-g0', 'fgd3-warn', k === 5);
      cls(a, 'fgd3-dm-g2', 'fgd-on', k === 4);
      CC.forEach(function (t, i) { cls(a, 'fgd3-dm-k' + i, 'fgd-on', k === 6 && i >= 1 && i <= 3); });
    },
    steps: [
      { line: dmN.at('h1', 'p1', 'p2'), say: '<b>Shift + D</b> を押すと、ファイルが <b>Dev Mode</b> に切り替わります。同じキャンバスが、調べてコードを書くための画面になります。' },
      { line: dmN.at('h2', 'p3', 'p4'), say: '<b>Ready for dev</b> になっているのは <b>Checkout v2</b> だけです。検討中の案やアーカイブはまだ変わるかもしれないので、作りません。', wait: 3800 },
      { line: dmN.at('p5'), say: 'あとでデザイナーが画面を少し直しました。<b>変更の比較</b>を使うと、Ready にした時点から何が変わったかが正確にわかります: ' + DIFF.length + ' 件の変更。', wait: 3600 },
      { line: dmN.at('p5'), say: 'パディングが <b>16 から 20</b> に変わりました。小さくて目では見落としやすい、まさに差分で見つけるべき変更です。' },
      { line: dmN.at('h3', 'p6'), say: 'ボタンを選ぶと、コードパネルにこのレイヤー1つ分の <b>CSS スニペット</b>が出ます。パディングや角丸はコピーすると便利です。' },
      { line: dmN.at('p7'), say: 'ただし <b>width: 343px</b> はモバイルのフレームから来ているだけです。スニペットはレイヤーを表したもので、レイアウトではありません。そのまま貼らないこと。', wait: 3800 },
      { line: dmN.at('p8'), say: '<b>Code Connect</b> を使うと、チームが Figma のコンポーネントとコードのコンポーネントを対応づけられます。パネルには実際の使い方が出ます: <b>&lt;Button variant="primary"&gt;</b>。', wait: 4000 },
      { line: dmN.at('h4', 'p9'), say: '<b>注釈</b>は、絵だけでは伝わらないことを伝えます:「フォームが有効になるまで無効にする」。見積もりの前に読みましょう。', wait: 3600 },
      { line: dmN.at('p10'), say: 'チケットには<b>レイヤーへのリンク</b>を貼ります。URL の node-id で、レビュアーはこのボタンを直接開けます。', wait: 3600 },
      { line: dmN.at('h5', 'p11'), say: '<b>完成した</b>部分から、本物のコンポーネントで作りましょう。' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-variables': {
      facts: [
        ['コレクション', '変数のグループ。複数のモード（例: ライトとダーク）を持てる'],
        ['エイリアス', '値として、生の値ではなく別の変数を参照する変数'],
        ['モード', 'コレクション内の値の1列。フレームごとにどのモードを使うかを選ぶ'],
        ['デザイントークン', '名前の付いたデザイン上の決定をデータとして保存したもの。JSON やコードに書き出されることが多い']
      ],
      pitfalls: [
        'コンポーネントでプリミティブ名（blue-600）を使い、テーマ変更のたびに全ファイルを直すことになる。',
        'Figma とコードで名前が違い、どのトークンがどれなのか誰にもわからない。',
        'レイヤーに変数が設定されているのに、インスペクトパネルの16進コードをコピーする。'
      ],
      uses: [
        '1セットのコンポーネントでライトとダークのテーマ。',
        'ホワイトラベル製品: ブランドごとに1つのモード。',
        'デザインとコードで共有する余白や角丸のスケール。'
      ],
      interview: [
        { q: 'なぜプリミティブとセマンティックの両方のトークンが必要なのですか？', a: 'プリミティブはパレットに、セマンティックは用途に名前を付けます。コンポーネントはセマンティックを使うので、テーマやブランドの変更はエイリアスの付け替えだけで済みます。' },
        { q: 'Figma のモードを CSS にするにはどうしますか？', a: 'セマンティック変数ごとにカスタムプロパティを1つ作り、モードごとのセレクター（ライトは :root、ダークは [data-theme="dark"] など）で新しい値を設定します。' }
      ]
    },
    'fd-responsive': {
      facts: [
        ['ブレークポイントのフレーム', 'ファイルでよくある幅: スマホは 375 か 390、タブレットは 768、デスクトップは 1440'],
        ['auto-fill + minmax', 'CSS グリッドが、最小幅以上の列を入るだけ作る'],
        ['コンテンツの最大幅', 'コンテンツは上限で大きくなるのを止め、広い画面では中央に寄る'],
        ['オートレイアウトの折り返し', '横方向のオートレイアウトは、要素を次の行に折り返せる']
      ],
      pitfalls: [
        'フレームごとに固定レイアウトを作り、ブレークポイントで切り替える。',
        '測ったカード幅（282）を、ルールの結果ではなく固定値として扱う。',
        '900 や 1100 のような、誰も描いていない幅をテストしない。'
      ],
      uses: [
        '商品グリッド、ダッシュボード、カード一覧。',
        'ハンドオフでより良い質問をする:「カードの最小幅は？」'
      ],
      interview: [
        { q: 'モバイルとデスクトップのデザインしかありません。タブレットのレイアウトはどう作りますか？', a: 'ルール（最小サイズ、間隔、最大幅）を見つけて柔軟な CSS で作り、その間の幅を確認し、気になるケースはデザイナーに確認します。' },
        { q: '1200 px に、間隔 24 px で 280 px の列はいくつ入りますか？', a: 'floor((1200 + 24) / 304) = 4 列、各列 282 px。' }
      ]
    },
    'fd-dev-mode': {
      facts: [
        ['Dev Mode', 'Figma ファイルの開発者向けビュー: インスペクト、コードスニペット、ステータス、変更'],
        ['Ready for dev', '作ってよい状態になったとき、デザイナーがセクションやフレームに付けるステータス'],
        ['変更の比較', 'Ready にした時点から、フレームの何が変わったかを表示する'],
        ['Code Connect', 'Figma のコンポーネントとコードのコンポーネントを結びつけ、Dev Mode に実際のコードの使い方を表示する']
      ],
      pitfalls: [
        '固定幅や絶対値の入った生成スニペットを、本番コードに貼り付ける。',
        'Ready になっていない検討案を作ってしまう。',
        '更新のたびに変更一覧を見ず、画面全体を目で見直す。'
      ],
      uses: [
        'スプリントのハンドオフ: 「Ready」のセクションだけがバックログに入る。',
        '各チケットに、node-id 付きの URL で該当レイヤーをリンクする。',
        'デザインシステムチームが Code Connect を使い、プロダクトチームが正しいコンポーネントをコピーできるようにする。'
      ],
      interview: [
        { q: 'Dev Mode のコードパネルから CSS をコピーしてよいですか？', a: 'パディング、角丸、色などの値には使えますが、レイアウトには使いません。固定幅や位置は1つのフレームを表したもので、レスポンシブなコンポーネントではないからです。' },
        { q: 'Code Connect は何を解決しますか？', a: '生成された CSS の代わりに、実際のコンポーネントと props を Dev Mode に表示します。開発者はデザインシステムを作り直さずに再利用できます。' }
      ]
    }
  });
})();
