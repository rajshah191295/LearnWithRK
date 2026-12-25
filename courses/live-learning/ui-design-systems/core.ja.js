/* UI Design & Design Systems track: Foundations lessons (level 'core'):
 * visual hierarchy, spacing scales and the grid, type scale and colour contrast.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights note lines found by a
 * fixed key (notes() rows are [key, text]; keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or a jump lands on the same picture as playback. Every number on stage comes from the fixed
 * data below, with checks that throw if it drifts (contrast ratios use the WCAG 2.x formula).
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with uds1-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds1-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, t) { return I(id, 0, 396, '<span>' + t + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes rows are [key, text]; at('key', ...) returns the 0-indexed lines */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('ui-design-systems core ' + name + ': no note ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* set exactly the mode classes in `on` among `all` on one element */
  var modes = function (a, id, all, on) {
    all.forEach(function (c) { if (on.indexOf(c) >= 0) a.add(id, c); else a.rm(id, c); });
  };
  /* WCAG 2.x relative luminance and contrast ratio */
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; })
      .map(function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (fg, bg) {
    var x = lum(fg), y = lum(bg);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };

  var S = [];

  /* ======================= 1. Visual hierarchy ======================= */
  var N1 = notes('hierarchy', [
    ['h', '# 視覚的な階層 · 目が最初に行く場所'],
    ['why', 'ユーザーは流し見する。すべての言葉は読まない'],
    ['flat', 'すべて同じ → 何も目立たない'],
    ['', ''],
    ['tools', '# 要素に順位を付ける 4 つの道具'],
    ['size', '- サイズ：大きいものが先に読まれる'],
    ['weight', '- 太さと色：太字、塗り、高いコントラスト'],
    ['space', '- 余白：関係するものをまとめ、それ以外を離す'],
    ['order', '- 位置：左から右へ読む UI では左上が最初'],
    ['', ''],
    ['check', '# 確認する'],
    ['squint', '- 目を細めるテスト：画面をぼかすと何が残る？'],
    ['one', '- 1 画面に主要アクションは 1 つ'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', '何がいちばん大事かを決め、それが伝わる見た目にする']
  ]);
  /* type sizes on the card, in px: title, price, body, button */
  var H_SIZE = [24, 20, 14, 14];
  var H_RATIO = Math.round(100 * H_SIZE[0] / H_SIZE[2]) / 100;
  if (H_SIZE.length !== 4 || H_RATIO !== 1.71) throw new Error('hierarchy: data');
  var H_MODES = ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord', 'uds1-blur', 'uds1-two'];
  var H_ALL = ['uds1-a-mock', 'uds1-a-side', 'uds1-a-moral'];
  var hMock = function (a, on) { modes(a, 'uds1-a-mock', H_MODES, on); };
  var hNum = function (n) { return '<i class="uds1-n">' + n + '</i>'; };
  S.push({
    level: 'core', id: 'uids-hierarchy', title: '視覚的な階層：目はどこへ行くか', pillar: '階層', file: 'hierarchy.md',
    tag: 'サイズ・太さ・色・余白が、<b>最初に何を読むか</b>を目に伝えます。',
    code: N1.code,
    html:
      I('uds1-a-mock', 40, 34, '<div class="uds1-img"></div>' +
        '<div class="uds1-t">' + hNum(1) + 'Kumo Coffee Box</div>' +
        '<div class="uds1-p">' + hNum(2) + '¥2,400 / 月</div>' +
        '<div class="uds1-d">小さな焙煎所の新鮮な豆を、2 週間ごとにお届け。</div>' +
        '<div class="uds1-acts"><span class="uds1-b1">' + hNum(3) + '定期購入する</span><span class="uds1-b2">' + hNum(4) + 'ギフトとして贈る</span></div>',
        { w: 320, cls: 'uds1-mock hidden' }) +
      I('uds1-a-side', 400, 34, '', { w: 370, cls: 'card blue uds1-side hidden' }) +
      moral('uds1-a-moral', '何がいちばん大事かを決め、それが伝わる見た目にする'),
    steps: [
      { line: N1.at('h', 'why', 'flat'), say: 'ここではすべての要素が同じサイズ・太さ・色です。目には<b>どこから見ればよいかの手がかりがなく</b>、そのまま読み飛ばされます。', run: function (a) {
        hMock(a, []);
        a.text('uds1-a-side', hd('平坦なカード') + li('タイトル、価格、本文、ボタンがすべて同じに見える。') + li('ユーザーは数秒で画面を<b>流し見</b>します。最初に見るものがはっきりしないと、オファーを見逃します。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('tools', 'size'), say: '<b>サイズ</b>は最も強い合図です。タイトルを ' + H_SIZE[0] + ' px、価格を ' + H_SIZE[1] + ' px に大きくし、本文は ' + H_SIZE[2] + ' px のままにします。', run: function (a) {
        hMock(a, ['uds1-sz']);
        a.text('uds1-a-side', hd('1 · サイズ') + li('タイトル <b>' + H_SIZE[0] + ' px</b> · 価格 <b>' + H_SIZE[1] + ' px</b> · 本文 <b>' + H_SIZE[2] + ' px</b>') +
          li('タイトルは本文の ' + H_RATIO + '× の大きさ。はっきりした段差で、小さすぎない。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
        a.flash('uds1-a-mock');
      }, wait: 3800 },
      { line: N1.at('weight'), say: '<b>太さと色</b>でアクションに順位を付けます。主ボタンは塗りつぶし、2 つ目は控えめなテキストリンクにします。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt']);
        a.text('uds1-a-side', hd('2 · 太さと色') + li('ブランド色で<b>塗りつぶした</b>ボタンは「これが主なアクション」と伝える。') +
          li('ギフトの選択肢は残すが、軽いリンクにする。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('space'), say: '<b>余白</b>でまとまりを作ります。タイトルと価格は近づけ、ボタンには下に専用のエリアを与えます。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp']);
        a.text('uds1-a-side', hd('3 · 余白（近接）') + li('<b>近く</b>にあるものは関係があるように見える。') +
          li('グループの<b>内側</b>より<b>間</b>に余白を多く取る。カードがはっきり 3 つの部分に分かれた。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('order'), say: 'これで読む順番がはっきりしました：<b>1 タイトル、2 価格、3 主なアクション、4 2 つ目のアクション</b>。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord']);
        a.text('uds1-a-side', hd('4 · 位置と順序') + li('左から右へ読む言語では、目は<b>左上</b>から始まり下へ動く。') +
          li('いちばん大事なものを、目が最初に止まる場所に置く。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('check', 'squint'), say: '<b>目を細めるテスト</b>：デザインをぼかしてみます。それでもタイトルと主ボタンが目立てば、階層はうまくいっています。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-blur']);
        a.text('uds1-a-side', hd('目を細めるテスト') + li('画面をぼかす（または離れて目を細める）。') +
          li('それでも見えるべきもの：<b>見出し 1 つ</b>、<b>強いボタン 1 つ</b>、落ち着いた本文。') + li('全体が灰色にぼやけるなら、コントラストを足す。', 'uds1-warn'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3800 },
      { line: N1.at('one'), say: '塗りつぶしボタンが 2 つあると<b>競合</b>します。どちらを押せばいい？ 目が行ったり来たりします。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-two']);
        a.text('uds1-a-side', hd('競合するアクション') + li('「定期購入する」と「ギフトとして贈る」が同じくらい重要に見える。', 'uds1-warn') +
          li('すべてが目立てば、何も目立たない。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
        a.flash('uds1-a-mock', 'shake');
      }, wait: 3600 },
      { line: N1.at('one'), say: '<b>1 画面に主要アクションは 1 つ</b>。ほかのアクションは控えめなスタイルにします。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord']);
        a.text('uds1-a-side', hd('主要アクションは 1 つ') + li('主要：塗りつぶし · 副次：アウトラインかテキストリンク。', 'uds1-ok') +
          li('チームに聞く：<b>ここで多くの人にしてほしいことは何？</b> それに塗りつぶしのスタイルを与える。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('take', 'take1'), say: '階層は<b>まず決断</b>（何がいちばん大事か？）、スタイルはその次です。', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord']);
        a.text('uds1-a-side', hd('まとめ') + li('サイズ → 太さと色 → 余白 → 位置。') + li('目を細めるテストで確認する。') + li('1 画面に主要アクションは 1 つ。'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side uds1-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Spacing scale and grid ======================= */
  var N2 = notes('spacing', [
    ['h', '# 余白のスケール · 使ってよい間隔の短いリスト'],
    ['scale', '4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 px'],
    ['why', '選択肢が少ない → 作業が速く、ページが落ち着く'],
    ['', ''],
    ['prox', '# 近接のルール'],
    ['inside', '- グループ内の間隔 < グループ間の間隔'],
    ['', ''],
    ['grid', '# 12 カラムグリッド'],
    ['parts', 'コンテナ 1200 · 12 列 · ガター 24'],
    ['col', '列の幅 = (1200 − 11 × 24) ÷ 12 = 78'],
    ['span', '- スパン = n 列 + (n − 1) ガター'],
    ['twelve', '- 12 は 1, 2, 3, 4, 6, 12 等分できる'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', '間隔はスケールから、幅はグリッドから選ぶ']
  ]);
  var SCALE = [4, 8, 12, 16, 24, 32, 48, 64];
  var G = { W: 1200, COLS: 12, GUT: 24 };
  var G_COL = (G.W - (G.COLS - 1) * G.GUT) / G.COLS;
  var span = function (n) { return n * G_COL + (n - 1) * G.GUT; };
  if (G_COL !== 78 || span(3) !== 282 || span(9) !== 894 || span(3) + G.GUT + span(9) !== G.W || span(4) !== 384 ||
    4 * span(3) + 3 * G.GUT !== G.W || SCALE.length !== 8) throw new Error('spacing: data');
  /* form: three rows (label + input) and a button. gaps inside rows / between rows / before the button */
  var F_MESSY = { inner: [3, 13, 9], between: [7, 22], btn: 15 };
  var F_TIDY = { inner: [8, 8, 8], between: [24, 24], btn: 32 };
  if (sum(F_TIDY.inner) !== 24 || [8, 24, 32].some(function (v) { return SCALE.indexOf(v) < 0; })) throw new Error('spacing: form');
  var F_LAB = 18, F_IN = 34, F_TOP = 84, F_X = 60;
  /* y of each row and of the button for a set of gaps */
  var fLayout = function (g) {
    var y = F_TOP, rows = [];
    g.inner.forEach(function (gi, k) { rows.push(y); y += F_LAB + gi + F_IN + (k < 2 ? g.between[k] : g.btn); });
    return { rows: rows, btn: y };
  };
  var F_ROWS = ids('uds1-b-r', 3), F_TAGS = ids('uds1-b-g', 6), SC_BARS = ids('uds1-b-s', SCALE.length);
  var G_COLS = ids('uds1-b-c', G.COLS);
  var GX = 100, GPX = 0.5, GY = 92, GH = 210;
  var gx = function (col) { return GX + col * (G_COL + G.GUT) * GPX; };
  var CARD4 = ids('uds1-b-k', 4);
  var F_LABELS = ['氏名', 'メール', '会社名'];
  var SP_ALL = F_ROWS.concat(F_TAGS, SC_BARS, G_COLS, CARD4, ['uds1-b-frame', 'uds1-b-btn', 'uds1-b-sh', 'uds1-b-side', 'uds1-b-gh',
    'uds1-b-sb', 'uds1-b-mn', 'uds1-b-f', 'uds1-b-moral']);
  var FORM = F_ROWS.concat(['uds1-b-frame', 'uds1-b-btn']).join(' ');
  /* place the form rows, the button and the six gap tags for a set of gaps; `good` colours the tags */
  var fForm = function (a, g, good) {
    var L = fLayout(g);
    F_ROWS.forEach(function (id, k) { a.move(id, F_X, L.rows[k]); a.css(id, '--g', g.inner[k] + 'px'); });
    a.move('uds1-b-btn', F_X, L.btn);
    var tags = [];
    g.inner.forEach(function (v, k) { tags.push([L.rows[k] + F_LAB + v / 2, v, 'in']); });
    g.between.forEach(function (v, k) { tags.push([L.rows[k] + F_LAB + g.inner[k] + F_IN + v / 2, v, 'out']); });
    tags.push([L.btn - g.btn / 2, g.btn, 'out']);
    tags.forEach(function (t, k) {
      var id = F_TAGS[k];
      a.move(id, 306, Math.round(t[0] - 11));
      a.text(id, t[1] + ' px');
      tone(a, id, good === 'prox' ? (t[2] === 'in' ? 'green' : 'blue') : good ? 'green' : (SCALE.indexOf(t[1]) < 0 ? 'red' : 'amber'));
    });
  };
  S.push({
    level: 'core', id: 'uids-spacing-grid', title: '余白のスケールと 12 カラムグリッド', pillar: 'レイアウト', file: 'spacing.md',
    tag: '短い<b>余白のスケール</b>と<b>カラムグリッド</b>があれば、勘に頼る作業がいくつかの明快なルールに変わります。',
    code: N2.code,
    html:
      I('uds1-b-frame', 40, 60, '', { w: 316, h: 330, cls: 'uds1-frame hidden' }) +
      F_ROWS.map(function (id, k) {
        return I(id, F_X, F_TOP, '<div class="uds1-lab">' + F_LABELS[k] + '</div><div class="uds1-in"></div>', { w: 230, cls: 'uds1-row hidden' });
      }).join('') +
      I('uds1-b-btn', F_X, 300, '送信', { w: 110, h: 34, cls: 'uds1-btn hidden' }) +
      F_TAGS.map(function (id) { return I(id, 306, 100, '', { w: 62, cls: 'uds1-gap hidden' }); }).join('') +
      I('uds1-b-sh', 430, 46, '余白のスケール（px）', { w: 320, cls: 'uds1-cap hidden' }) +
      SCALE.map(function (v, k) {
        return I(SC_BARS[k], 430, 76 + k * 36, '<b>' + v + '</b><i style="width:' + v * 3 + 'px"></i>', { w: 320, h: 26, cls: 'uds1-sbar hidden' });
      }).join('') +
      I('uds1-b-side', 420, 60, '', { w: 350, cls: 'card blue uds1-side hidden' }) +
      I('uds1-b-gh', GX, 46, 'コンテナ ' + G.W + ' px · ' + G.COLS + ' 列 · ガター ' + G.GUT + ' px（半分の大きさで表示）', { w: 600, cls: 'uds1-cap uds1-c hidden' }) +
      G_COLS.map(function (id, k) { return I(id, gx(k), GY, '', { w: G_COL * GPX, h: GH, cls: 'uds1-col hidden' }); }).join('') +
      I('uds1-b-sb', GX, GY + 20, '<b>サイドバー · 3 列</b><small>' + span(3) + ' px</small>', { w: span(3) * GPX, h: 170, cls: 'uds1-span purple hidden' }) +
      I('uds1-b-mn', gx(3), GY + 20, '<b>メイン · 9 列</b><small>' + span(9) + ' px</small>', { w: span(9) * GPX, h: 170, cls: 'uds1-span blue hidden' }) +
      CARD4.map(function (id, k) {
        return I(id, gx(3 * k), GY + 40, '<b>3 列</b><small>' + span(3) + ' px</small>', { w: span(3) * GPX, h: 130, cls: 'uds1-span green hidden' });
      }).join('') +
      I('uds1-b-f', 150, 318, '', { w: 500, cls: 'uds1-formula hidden' }) +
      moral('uds1-b-moral', '間隔はスケールから、幅はグリッドから'),
    steps: [
      { line: N2.at('h'), say: 'このフォームは「ちょうどよく見えた」間隔をそのまま使っています：<b>3, 13, 9, 7, 22, 15 px</b>。どれも重ならず、ページは落ち着きません。', run: function (a) {
        fForm(a, F_MESSY, false);
        a.text('uds1-b-side', hd('でたらめな間隔') + li('デザイナーも開発者も、それぞれ自分で数字を選んだ。') + li('赤いタグ：どのスケールにもない値。', 'uds1-warn') +
          li('結果：小さくてランダムな違いがあちこちに。'));
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-side');
      }, wait: 3800 },
      { line: N2.at('scale', 'why'), say: '<b>余白のスケール</b>は、使ってよい間隔の短いリストです。多くのチームは 4 px か 8 px を基準に作ります。', run: function (a) {
        fForm(a, F_MESSY, false);
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-sh ' + SC_BARS.join(' '));
      }, wait: 3600 },
      { line: N2.at('scale'), say: 'これで間隔はすべてスケールからです：行の中は <b>8 px</b>、行と行の間は <b>24 px</b>、ボタンの前は <b>32 px</b>。', run: function (a) {
        fForm(a, F_TIDY, true);
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-sh ' + SC_BARS.join(' '));
        [1, 4, 5].forEach(function (k) { a.flash(SC_BARS[k]); });
      }, wait: 3800 },
      { line: N2.at('prox', 'inside'), say: '<b>近接のルール</b>：グループ内の間隔（緑）は、グループ間の間隔（青）より小さくします。これでどのラベルがどの入力欄のものか、はっきりしました。', run: function (a) {
        fForm(a, F_TIDY, 'prox');
        a.text('uds1-b-side', hd('近接') + li('グループの<b>内側</b>：8 px（ラベル → 入力欄）。', 'uds1-ok') + li('グループの<b>間</b>：24 px 以上。') +
          li('2 つの間隔が近いと、どのラベルがどの入力欄のものか分からなくなる。'));
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-side');
      }, wait: 4000 },
      { line: N2.at('grid', 'parts'), say: '幅は<b>グリッド</b>から決めます。よくある Web のグリッド： ' + G.W + ' px のコンテナ、 ' + G.COLS + ' 列、 ' + G.GUT + ' px のガター。', run: function (a) {
        a.text('uds1-b-f', '列 ＋ ガター ＝ コンテナ全体');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f ' + G_COLS.join(' '));
      }, wait: 3600 },
      { line: N2.at('col'), say: '列の幅 = (コンテナ − ガター 11 本) ÷ 12 = (' + G.W + ' − ' + (G.COLS - 1) * G.GUT + ') ÷ 12 = <b>' + G_COL + ' px</b>.', run: function (a) {
        a.text('uds1-b-f', '(' + G.W + ' − 11 × ' + G.GUT + ') ÷ 12 = <b>' + G_COL + ' px</b>');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f ' + G_COLS.join(' '));
        a.flash('uds1-b-f');
      }, wait: 3800 },
      { line: N2.at('span'), say: 'ブロックは列単位で幅を取ります：3 列 = ' + span(3) + ' px、9 列 = ' + span(9) + ' px。間にガターを 1 本はさむと、ちょうどこの幅になります： ' + G.W + ' px のままにします。', run: function (a) {
        a.text('uds1-b-f', span(3) + ' + ' + G.GUT + ' + ' + span(9) + ' = <b>' + G.W + ' px</b>');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f uds1-b-sb uds1-b-mn ' + G_COLS.join(' '));
      }, wait: 3800 },
      { line: N2.at('twelve'), say: '12 は 1, 2, 3, 4, 6, 12 等分できます。<b>3 列</b>のカードを 4 枚並べると、行がぴったり埋まります。', run: function (a) {
        a.text('uds1-b-f', '4 × ' + span(3) + ' + 3 × ' + G.GUT + ' = <b>' + G.W + ' px</b>');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f ' + CARD4.join(' ') + ' ' + G_COLS.join(' '));
        CARD4.forEach(function (id, k) { a.later(k * 200, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: N2.at('take', 'take1'), say: '小さなルールが 2 つ：<b>間隔はスケールから</b>、<b>幅はグリッドから</b>。レビューは好みの話ではなく、「システムに沿っているか？」になります。', run: function (a) {
        fForm(a, F_TIDY, 'prox');
        a.text('uds1-b-side', hd('まとめ') + li('余白のスケール： ' + SCALE.join(' · ') + ' px') + li('グループ内 < グループ間。') +
          li('グリッド： ' + G.COLS + ' 列、各 ' + G_COL + ' px、ガター ' + G.GUT + ' px のままにします。'));
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-side uds1-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Type scale and colour contrast ======================= */
  var N3 = notes('type-colour', [
    ['h', '# タイプスケール · 1 つの比率から作るサイズ'],
    ['ratio', '基準 16 px × 1 段ごとに 1.25 → 16 · 20 · 25 · 31 · 39'],
    ['roles', '- 各サイズに役割を：本文、h3、h2、h1、ディスプレイ'],
    ['measure', '- 本文：1 行あたり約 45〜75 文字（英語の場合）'],
    ['lh', '- 英語の本文の行の高さは約 1.5'],
    ['', ''],
    ['c', '# 色のコントラスト（WCAG 2.x）'],
    ['formula', '比率 = (明るい方 + 0.05) ÷ (暗い方 + 0.05)、1:1〜21:1'],
    ['aa', '- AA：通常の文字は 4.5:1、大きな文字は 3:1'],
    ['ui', '- アイコン、枠線、フォーカスリングは 3:1'],
    ['alone', '- 色だけで意味を伝えない'],
    ['', ''],
    ['take', '# まとめ'],
    ['take1', '小さなタイプスケールと、確認済みの色の組']
  ]);
  var T_BASE = 16, T_R = 1.25, T_ROLES = ['本文', 'h3', 'h2', 'h1', 'ディスプレイ'];
  var T_SIZES = T_ROLES.map(function (r, k) { return Math.round(T_BASE * Math.pow(T_R, k)); });
  if (T_SIZES.join(',') !== '16,20,25,31,39') throw new Error('type-colour: scale');
  /* contrast pairs: [text colour, background, label] */
  var PAIRS = [['#999999', '#FFFFFF', '白地にグレー #999'], ['#767676', '#FFFFFF', '白地にグレー #767676'],
    ['#FFFFFF', '#60A5FA', '水色 #60A5FA に白'], ['#FFFFFF', '#2563EB', '青 #2563EB に白']];
  var P_R = PAIRS.map(function (p) { return Math.round(100 * ratio(p[0], p[1])) / 100; });
  var AA = 4.5, AA_LARGE = 3;
  if (P_R.join(',') !== '2.85,4.54,2.54,5.17' || Math.round(ratio('#000000', '#FFFFFF')) !== 21) throw new Error('type-colour: contrast');
  var P_OK = P_R.map(function (r) { return r >= AA; });
  var T_LINES = ids('uds1-c-t', 5), P_TILES = ids('uds1-c-p', 4), P_MK = ids('uds1-c-m', 4);
  var MX = 60, MW = 680, MY = 312;
  var mx = function (r) { return MX + Math.round((r - 1) / 20 * MW); };
  var TC_ALL = T_LINES.concat(P_TILES, P_MK, ['uds1-c-side', 'uds1-c-wide', 'uds1-c-narrow', 'uds1-c-bar', 'uds1-c-q3', 'uds1-c-q45',
    'uds1-c-pal', 'uds1-c-note', 'uds1-c-e1', 'uds1-c-e2', 'uds1-c-moral']);
  var PARA = 'よい本文は、行の終わりから次の行の始まりへ目で追いやすいもの。長すぎる行では目が位置を見失い、短すぎる行ではリズムが途切れます。';
  var tLines = function (a, roles) {
    T_LINES.forEach(function (id, k) {
      a.text(id, '<b style="font-size:' + T_SIZES[k] + 'px">Aa</b><span>' + T_SIZES[k] + ' px' + (roles ? ' · ' + T_ROLES[k] : '') + '</span>');
    });
  };
  var METER = P_MK.join(' ') + ' uds1-c-bar uds1-c-q3 uds1-c-q45';
  S.push({
    level: 'core', id: 'uids-type-colour', title: 'タイプスケールと色のコントラスト', pillar: '文字と色', file: 'type-colour.md',
    tag: 'サイズは<b>1 つの比率</b>から作り、色の組はリリース前に<b>コントラストを確認</b>します。',
    code: N3.code,
    html:
      T_LINES.map(function (id, k) {
        var y = 40 + sum(T_SIZES.slice(0, k).map(function (s) { return s + 22; }));
        return I(id, 50, y, '', { w: 300, cls: 'uds1-tl hidden' });
      }).join('') +
      I('uds1-c-side', 420, 40, '', { w: 350, cls: 'card blue uds1-side hidden' }) +
      I('uds1-c-wide', 30, 56, '<small>幅が広すぎる</small><p>' + PARA + '</p>', { w: 740, cls: 'uds1-para uds1-bad hidden' }) +
      I('uds1-c-narrow', 30, 170, '<small>読みやすい幅</small><p>' + PARA + '</p>', { w: 380, cls: 'uds1-para uds1-good hidden' }) +
      I('uds1-c-note', 440, 170, '', { w: 330, cls: 'card green uds1-side hidden' }) +
      I('uds1-c-pal', 40, 46, ['blue', 'gray', 'green', 'amber', 'red'].map(function (t, k) {
        return '<span class="uds1-sw ' + t + '"><i></i>' + ['プライマリ', 'ニュートラル', '成功', '警告', '危険'][k] + '</span>';
      }).join(''), { w: 720, cls: 'uds1-pal hidden' }) +
      PAIRS.map(function (p, k) {
        return I(P_TILES[k], 40 + k * 182, 112, '<div class="uds1-sam" style="color:' + p[0] + ';background:' + p[1] + '">今すぐ予約</div>' +
          '<small><i class="uds1-tn">' + (k + 1) + '</i> ' + p[2] + '</small><b>' + P_R[k] + ' : 1</b>', { w: 170, cls: 'uds1-tile hidden' });
      }).join('') +
      I('uds1-c-bar', MX, MY, '', { w: MW, h: 10, cls: 'uds1-mbar hidden' }) +
      I('uds1-c-q3', mx(AA_LARGE) - 112, MY + 18, '3 : 1 大きな文字', { w: 110, cls: 'uds1-th uds1-r hidden' }) +
      I('uds1-c-q45', mx(AA) + 2, MY + 18, '4.5 : 1 通常の文字', { w: 130, cls: 'uds1-th hidden' }) +
      PAIRS.map(function (p, k) {
        return I(P_MK[k], mx(P_R[k]) - 9, MY - 28 - (k >= 2 ? 24 : 0), '<b>' + (k + 1) + '</b>', { w: 18, h: 18, cls: 'uds1-mk hidden' });
      }).join('') +
      I('uds1-c-e1', 60, 120, '<div class="uds1-lab">メール</div><div class="uds1-in uds1-err"></div>', { w: 280, cls: 'uds1-row hidden' }) +
      I('uds1-c-e2', 60, 230, '<div class="uds1-lab">メール</div><div class="uds1-in uds1-err"></div><div class="uds1-emsg">⚠ name@example.com のような形式で入力してください</div>', { w: 300, cls: 'uds1-row hidden' }) +
      moral('uds1-c-moral', '小さなタイプスケールと、確認済みの色の組'),
    steps: [
      { line: N3.at('h', 'ratio'), say: '<b>タイプスケール</b>は、基準サイズに 1 つの比率を掛けていくものです。 ' + T_BASE + ' px × ' + T_R + ' から ' + T_SIZES.join(', ') + ' px のままにします。', run: function (a) {
        tLines(a, false);
        a.text('uds1-c-side', hd('タイプスケール') + li('基準 <b>' + T_BASE + ' px</b>、比率 <b>' + T_R + '</b>（整数のピクセルに丸める）。') + li('5 つのサイズでほぼすべての画面をまかなえる。'));
        paint(a, TC_ALL, T_LINES.join(' ') + ' uds1-c-side');
        T_LINES.forEach(function (id, k) { a.later(k * 220, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: N3.at('roles'), say: '各サイズに<b>役割</b>を与えるので、誰も 17 px や 22 px を目分量で選びません。', run: function (a) {
        tLines(a, true);
        a.text('uds1-c-side', hd('数字ではなく役割') + li('デザイナーは「25 px」ではなく「h2」を選ぶ。') + li('コードも同じ名前を使うので、デザインと実装が一致する。') +
          li('サイズを足すのは、本当に必要な役割があるときだけ。'));
        paint(a, TC_ALL, T_LINES.join(' ') + ' uds1-c-side');
      }, wait: 3600 },
      { line: N3.at('measure', 'lh'), say: '行の長さも大切です。長すぎる行は目を疲れさせます。英語なら 1 行あたり<b>約 45〜75 文字</b>、行の高さは<b>1.5</b> 前後を目安にします。', run: function (a) {
        a.text('uds1-c-note', hd('行の長さ') + li('狭い列：1 行あたり約 60 文字。', 'uds1-ok') + li('広い画面でも、テキストのブロックには<b>最大幅</b>を設定する。'));
        paint(a, TC_ALL, 'uds1-c-wide uds1-c-narrow uds1-c-note');
      }, wait: 3800 },
      { line: N3.at('c'), say: '色にも<b>役割</b>を与えます：プライマリ、ニュートラル、成功、警告、危険。どの役割も背景の上で読めなければなりません。', run: function (a) {
        paint(a, TC_ALL, 'uds1-c-pal');
        a.flash('uds1-c-pal');
      }, wait: 3400 },
      { line: N3.at('formula', 'aa'), say: 'WCAG は<b>コントラスト</b>を 1:1〜21:1 で測ります。通常の文字は少なくとも <b>4.5:1</b>（レベル AA）、大きな文字は 3:1 が必要です。', run: function (a) {
        P_TILES.forEach(function (id) { a.rm(id, 'uds1-pass uds1-fail'); });
        paint(a, TC_ALL, 'uds1-c-pal ' + P_TILES.join(' ') + ' uds1-c-bar uds1-c-q3 uds1-c-q45');
      }, wait: 3800 },
      { line: N3.at('aa'), say: '白地の薄いグレー <b>#999</b> はわずか ' + P_R[0] + ':1 で不合格。濃い <b>#767676</b> なら ' + P_R[1] + ':1 で合格です。', run: function (a) {
        P_TILES.forEach(function (id, k) { a.rm(id, 'uds1-pass uds1-fail'); if (k < 2) a.add(id, P_OK[k] ? 'uds1-pass' : 'uds1-fail'); });
        paint(a, TC_ALL, 'uds1-c-pal ' + P_TILES.join(' ') + ' ' + METER.replace(P_MK[2], '').replace(P_MK[3], ''));
      }, wait: 4000 },
      { line: N3.at('aa', 'ui'), say: 'ボタンの文字も同じです。水色に白は ' + P_R[2] + ':1（不合格）、<b>#2563EB</b> なら ' + P_R[3] + ':1（合格）。アイコンと枠線は 3:1 が必要です。', run: function (a) {
        P_TILES.forEach(function (id, k) { a.rm(id, 'uds1-pass uds1-fail'); a.add(id, P_OK[k] ? 'uds1-pass' : 'uds1-fail'); });
        paint(a, TC_ALL, 'uds1-c-pal ' + P_TILES.join(' ') + ' ' + METER);
      }, wait: 4000 },
      { line: N3.at('alone'), say: '赤い枠線だけでは、赤が見分けにくい人に伝わりません。<b>アイコンとテキストのメッセージ</b>を加えます。', run: function (a) {
        a.text('uds1-c-side', hd('色だけに頼らない') + li('上：枠線が赤くなるだけ。', 'uds1-warn') + li('下：アイコン＋メッセージで、何が悪くどう直すかを伝える。', 'uds1-ok'));
        paint(a, TC_ALL, 'uds1-c-e1 uds1-c-e2 uds1-c-side');
      }, wait: 3800 },
      { line: N3.at('take', 'take1'), say: 'スケールは<b>小さく</b>保ち、すべてのサイズと色に役割を与え、コントラストツールで<b>組ごとに確認</b>します。', run: function (a) {
        tLines(a, true);
        a.text('uds1-c-side', hd('まとめ') + li('文字： ' + T_SIZES.join(' · ') + ' px') + li('文字のコントラスト ≥ 4.5:1 · 大きな文字と UI ≥ 3:1') + li('意味は色＋アイコン＋言葉で。'));
        paint(a, TC_ALL, T_LINES.join(' ') + ' uds1-c-side uds1-c-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-hierarchy': {
      facts: [['視覚的な階層', '要素に目が気づく順番。サイズ・太さ・色・余白・位置で決まる'],
        ['主要アクション', 'その画面で多くの人に取ってほしい 1 つのアクション。いちばん強いスタイルを与える'],
        ['近接', '近くに置かれた要素は 1 つのグループに見える（ゲシュタルトの原則）'],
        ['目を細めるテスト', 'デザインをぼかし、最も重要な部分だけがまだ目立つかを確かめる']],
      pitfalls: ['すべてを太字や鮮やかな色にする：すべてが目立てば、何も目立たない。',
        '塗りつぶしボタンを 2〜3 個並べ、ユーザーを迷わせる。',
        '気づかないほど小さなサイズの差を使う（例：14 px と 15 px）。'],
      uses: ['公開前のランディングページのレビュー：訪問者に最初に気づいてほしいものは？',
        '1 画面に主要アクションは 1 つ、と合意してデザインの議論をまとめる。'],
      interview: [{ q: '色を増やさずに 1 つの要素を目立たせるには？', a: 'サイズ・太さ・余白を使う：大きく、または太くし、周りに余白を取り、目が最初に止まる場所へ移す。周りを控えめにすることでも目立つ。' },
        { q: '目を細めるテストとは？', a: '画面をぼかすか、目を細めて見る。見出しと主なアクションがまだ目立てば階層はうまくいっている。全体が同じ灰色になるなら、うまくいっていない。' }]
    },
    'uids-spacing-grid': {
      facts: [['余白のスケール', '使ってよい間隔の短いリスト。4 px か 8 px を基準にすることが多い'],
        ['ガター', 'グリッドの列と列の間の固定の間隔'],
        ['列のスパン', 'n 列 + (n − 1) ガター'],
        ['12 列', '1, 2, 3, 4, 6, 12 等分できる。広く使われている理由']],
      pitfalls: ['「もう 1 つだけ」と値（10 px や 18 px など）を足し続け、スケールが意味を失う。',
        'グループ内とグループ間の間隔が同じで、ラベルが入力欄の間に浮いてしまう。',
        'デザインファイルにはグリッドを描くのに、コードでは同じ数字を使わない。'],
      uses: ['space-2 = 8 px のような余白トークンを、デザインツールと CSS の両方で使う。',
        'カードが 3、4、6 列分の幅を取るダッシュボードのレイアウト。'],
      interview: [{ q: '自由な値ではなく余白のスケールを使うのはなぜ？', a: '選択肢が少ないほど作業は速く、ページは一貫する。レビューも好みの議論ではなく「スケールに沿っているか？」を確認すればよい。' },
        { q: '1200 px のコンテナに 12 列、ガター 24 px。1 列の幅は？', a: '(1200 − 11 × 24) ÷ 12 = 78 px.' }]
    },
    'uids-type-colour': {
      facts: [['タイプスケール', '基準サイズに 1 つの比率を掛けて作るサイズ（例：16 px × 1.25）'],
        ['コントラスト比', '(明るい方の輝度 + 0.05) ÷ (暗い方の輝度 + 0.05)。1:1〜21:1'],
        ['WCAG AA の文字', '通常の文字は 4.5:1 以上、大きな文字（約 24 px、または太字で 18.66 px）は 3:1 以上'],
        ['テキスト以外のコントラスト', 'アイコン、入力欄の枠線、フォーカス表示は、隣り合う色に対して 3:1 以上が必要']],
      pitfalls: ['コントラストが足りない、薄いグレーのプレースホルダーや補足テキスト。',
        '先にブランド色を決め、後からその上の白文字が不合格だと気づく。',
        'エラーを枠線の赤だけで示す。'],
      uses: ['パレットのすべての文字と背景の組を、トークンにする前に確認する。',
        'デザインとコードの両方で使う文字の役割（本文、h1〜h3、キャプション）を決める。'],
      interview: [{ q: 'WCAG AA では、通常の本文にどれだけのコントラストが必要？', a: '背景に対して 4.5:1 以上。大きな文字と、アイコンやフォーカスリングなど意味を持つテキスト以外の要素は 3:1 以上。' },
        { q: 'チームがモジュラーなタイプスケールを使うのはなぜ？', a: 'はっきりした段差を持つ少数のサイズが手に入り、階層が見えやすく、誰も中途半端なサイズを作らなくなるから。' }]
    }
  });
})();
