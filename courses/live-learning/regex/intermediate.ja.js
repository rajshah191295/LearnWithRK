/* Regular Expressions track: Intermediate lessons (level 'mid'): anchors and word boundaries, groups and
 * captures, greedy vs lazy. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Matches on stage come from running the real pattern (helpers: window.TREGEX from core.js) and are
 * checked against the expected answer, so a drift throws. Every step paints its full end state.
 * Every class and id starts with tregex- (CSS: core.css + intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, RX = window.TREGEX;
  var S = [];
  var CW = 18, X0 = 40;
  var cx = function (k) { return X0 + k * CW; };

  /* ======================= 1. Anchors and word boundaries ======================= */
  var D = RX.pre('tregex-d-');
  var D_T = 'cat concat cat. scatter cat';
  var D_N = D_T.length;
  var D_RE = [/cat/, /\bcat\b/, /^cat/, /cat$/];
  var D_M = D_RE.map(function (re) { return RX.find(re, D_T); });
  var D_BD = RX.find(/\b/, D_T).map(function (m) { return m.s; });
  var D_LOG = ['ERROR disk full', 'INFO ERROR count=0', 'ERROR timeout'];
  var D_JOIN = D_LOG.join('\n');
  var D_LRE = [/^ERROR/, /^ERROR/m];
  /* map a match offset in the joined log to [line, column] */
  var D_START = D_LOG.map(function (l, k) { return D_LOG.slice(0, k).join('\n').length + (k ? 1 : 0); });
  var dLine = function (off) { var k = D_START.length - 1; while (D_START[k] > off) k--; return [k, off - D_START[k]]; };
  var D_LM = D_LRE.map(function (re) { return RX.find(re, D_JOIN).map(function (m) { return dLine(m.s); }); });
  var D_FULL = ['2026', '20261'].map(function (x) { return /^\d{4}$/.test(x); });
  RX.same([D_N, D_M.map(function (m) { return m.map(function (x) { return x.s; }); }), D_BD.length, D_LM, D_FULL],
    [27, [[0, 7, 11, 17, 24], [0, 11, 24], [0], [24]], 10, [[[0, 0]], [[0, 0], [2, 0]]], [true, false]], 'anchors-boundaries');
  var dPaint = RX.paint(D('lbl row bd pat out l0 l1 l2 llbl full moral'));
  var dRow = function (a, k, extra) {
    dPaint(a, D('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(D('pat'), RX.pyre(D_RE[k]));
    RX.mark(a, D('row'), D_N, RX.spans(D_M[k]));
    a.text(D('out'), RX.card('findall → ' + D_M[k].length + (D_M[k].length === 1 ? ' 件' : ' 件'),
      '位置 ' + D_M[k].map(function (m) { return m.s; }).join(', ')));
  };
  var dLog = function (a, k, extra) {
    dPaint(a, D('llbl l0 l1 l2 pat out') + (extra ? ' ' + extra : ''));
    a.text(D('pat'), RX.pyre(D_LRE[k]) + (k ? ', re.M' : ''));
    D_LOG.forEach(function (l, j) {
      var hit = D_LM[k].filter(function (p) { return p[0] === j; });
      RX.mark(a, D('l' + j), l.length, hit.map(function (p) { return [p[1], p[1] + 5]; }));
    });
    a.text(D('out'), RX.card('findall → ' + D_LM[k].length + (D_LM[k].length === 1 ? ' 件' : ' 件'),
      '行 ' + D_LM[k].map(function (p) { return p[0] + 1; }).join(', ')));
  };

  S.push({
    level: 'mid', id: 'anchors-boundaries', title: 'アンカーと単語境界', pillar: '位置', file: 'anchors.py',
    tag: '<b>^ $ \\b</b> は文字ではなく<b>位置</b>にマッチします。先頭、末尾、単語の端です。幅は 0 文字です。',
    code: String.raw`import re
s = 'cat concat cat. scatter cat'
re.findall(r'cat', s)       # 5, in words too
re.findall(r'\bcat\b', s)   # whole words
re.findall(r'^cat', s)      # start of text
re.findall(r'cat$', s)      # end of text
log = '''ERROR disk full
INFO ERROR count=0
ERROR timeout'''
re.findall(r'^ERROR', log)          # 1
re.findall(r'^ERROR', log, re.M)    # 2
re.fullmatch(r'\d{4}', '2026')      # match
re.fullmatch(r'\d{4}', '20261')     # None`,
    html:
      I(D('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(D('lbl'), X0, 66, '入力テキスト · ' + D_N + ' 文字', { cls: 'label hidden' }) +
      RX.row(D('row'), X0, 88, D_T, { cw: CW }) +
      I(D('bd'), X0, 82, D_BD.map(function (k) { return '<span class="tregex-bar" style="left:' + (k * CW - 1) + 'px"></span>'; }).join(''),
        { w: D_N * CW, h: 44, cls: 'tregex-bds hidden' }) +
      I(D('llbl'), X0, 66, '3 行のログ', { cls: 'label hidden' }) +
      D_LOG.map(function (l, j) { return RX.row(D('l' + j), X0, 88 + j * 42, l, { cw: CW }); }).join('') +
      I(D('out'), 420, 160, '', { w: 340, cls: 'card blue hidden' }) +
      I(D('full'), X0, 240, '<div class="hd">文字列全体のチェック</div>' +
        '<div class="field"><i>fullmatch(r\'\\d{4}\', \'2026\')</i><b>' + (D_FULL[0] ? 'マッチ' : 'None') + '</b></div>' +
        '<div class="field"><i>fullmatch(r\'\\d{4}\', \'20261\')</i><b>' + (D_FULL[1] ? 'マッチ' : 'None') + '</b></div>' +
        '<div class="tregex-small">fullmatch は文字列全体を覆う必要があります。$ は末尾の改行の直前にもマッチするので、^...$ より安全です。</div>',
        { w: 720, cls: 'card green hidden' }) +
      RX.moral(D('moral'), 392, 'アンカーは文字ではなく位置にマッチする'),
    steps: [
      { line: [1, 2], say: 'ただの <code>cat</code> は ' + D_M[0].length + ' 個マッチします。<b>concat</b> や <b>scatter</b> の中の cat も含みます。普通は単語全体だけが欲しいはずです。', run: function (a) {
        dRow(a, 0);
      }, wait: 3600 },
      { line: [3], say: '<code>\\b</code> は<b>単語境界</b>です。単語文字と単語以外の文字の間、またはテキストの端の位置です。赤い線がそのすべてを示します。数: ' + D_BD.length + '.', run: function (a) {
        dRow(a, 0, D('bd'));
      }, wait: 4000 },
      { line: [3], say: '<code>\\bcat\\b</code> は両側に境界が必要なので、マッチするのは単語全体の ' + D_M[1].length + ' 個だけです。境界は文字を消費しません。', run: function (a) {
        dRow(a, 1, D('bd'));
      }, wait: 3600 },
      { line: [4], say: '<code>^</code> は<b>テキストの先頭</b>にマッチします。そこにあるのは最初の cat だけです。', run: function (a) {
        dRow(a, 2);
      }, wait: 3200 },
      { line: [5], say: '<code>$</code> は<b>テキストの末尾</b>にマッチするので、最後の cat だけがマッチします。', run: function (a) {
        dRow(a, 3);
      }, wait: 3200 },
      { line: [6, 7, 8, 9], say: '3 行のログです。フラグなしでは <code>^</code> は文字列全体の先頭なので、数えられるのは 1 行目だけです。', run: function (a) {
        dLog(a, 0);
      }, wait: 3600 },
      { line: [10], say: '<code>re.M</code>(MULTILINE)を付けると、<code>^</code> と <code>$</code> は各行でもマッチします。1 行目と 3 行目は ERROR で始まり、2 行目は途中に ERROR があるので数えません。', run: function (a) {
        dLog(a, 1);
      }, wait: 4200 },
      { line: [11, 12], say: '値<b>全体</b>をチェックするには <code>re.fullmatch</code> を使います。<code>\\d{4}</code> だけでは 20261 の中の 2026 を見つけてしまいます。', run: function (a) {
        dLog(a, 1, D('full'));
      }, wait: 4000 },
      { say: 'アンカーと境界は、文字を消費せずにパターンを場所に固定します。', run: function (a) {
        dRow(a, 1, D('full moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Groups and captures ======================= */
  var G = RX.pre('tregex-g-');
  var G_T = 'Ship 2026-12-25, return 2027-01-08';
  var G_F = 'logo.png cat.jpg notes.txt icon.PNG';
  var G_W = 'the the plan is is done';
  var G_RE = [/\d{4}-\d{2}-\d{2}/, /(\d{4})-(\d{2})-(\d{2})/, /(?<y>\d{4})-(?<m>\d{2})-(?<d>\d{2})/];
  var G_FRE = [/\w+\.(?:png|jpg)/, /\w+\.(png|jpg)/];
  var G_WRE = /\b(\w+) \1\b/;
  var G_M = G_RE.map(function (re) { return RX.find(re, G_T); });
  var G_FM = G_FRE.map(function (re) { return RX.find(re, G_F); });
  var G_WM = RX.find(G_WRE, G_W);
  var G_NAMES = ['y', 'm', 'd'];
  RX.same([RX.findall(G_M[0]), RX.findall(G_M[1]), G_M[2][0].g, RX.findall(G_FM[0]), RX.findall(G_FM[1]), RX.texts(G_WM), RX.findall(G_WM)],
    [['2026-12-25', '2027-01-08'], [['2026', '12', '25'], ['2027', '01', '08']], ['2026', '12', '25'], ['logo.png', 'cat.jpg'],
      ['png', 'jpg'], ['the the', 'is is'], ['the', 'is']], 'groups-captures');
  var gPaint = RX.paint(G('lbl row frow wrow pat out dict moral'));
  var gDate = function (a, k, groups, out, extra) {
    gPaint(a, G('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(G('lbl'), '入力テキスト · ' + G_T.length + ' 文字');
    a.text(G('pat'), RX.pyre(G_RE[k]));
    RX.mark(a, G('row'), G_T.length, RX.spans(groups === 1 ? G_M[k].slice(0, 1) : G_M[k], !!groups));
    a.text(G('out'), out);
  };
  var gTable = function (k, named) {
    var m = G_M[k][0];
    return RX.card('最初のマッチ', '<div class="field"><i>group(0)</i><b>' + m.t + '</b></div>' +
      m.g.map(function (v, j) {
        return '<div class="field tregex-gf' + (j + 1) + '"><i>' + (named ? 'group(\'' + G_NAMES[j] + '\')' : 'group(' + (j + 1) + ')') + '</i><b>' + v + '</b></div>';
      }).join(''));
  };
  var DICT = '{' + G_NAMES.map(function (n, j) { return '\'' + n + '\': \'' + G_M[2][0].g[j] + '\''; }).join(', ') + '}';

  S.push({
    level: 'mid', id: 'groups-captures', title: 'グループとキャプチャ', pillar: '構造', file: 'groups.py',
    tag: 'かっこには 2 つの役目があります。トークンを<b>まとめて</b>量指定子や <b>|</b> を全体に効かせること、そしてマッチしたテキストを<b>取り込む</b>ことです。',
    code: String.raw`import re
s = 'Ship 2026-12-25, return 2027-01-08'
re.findall(r'\d{4}-\d{2}-\d{2}', s)
DATE = r'(\d{4})-(\d{2})-(\d{2})'
m = re.search(DATE, s)
m.group(1), m.group(2), m.group(3)
re.findall(DATE, s)    # list of tuples
NAMED = (r'(?P<y>\d{4})-'
         r'(?P<m>\d{2})-(?P<d>\d{2})')
re.search(NAMED, s).groupdict()
f = 'logo.png cat.jpg notes.txt icon.PNG'
re.findall(r'\w+\.(?:png|jpg)', f)
re.findall(r'\w+\.(png|jpg)', f)  # groups!
w = 'the the plan is is done'
re.findall(r'\b(\w+) \1\b', w)  # repeats`,
    html:
      I(G('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(G('lbl'), X0, 66, '', { cls: 'label hidden' }) +
      RX.row(G('row'), X0, 88, G_T, { cw: CW }) +
      RX.row(G('frow'), X0, 88, G_F, { cw: CW }) +
      RX.row(G('wrow'), X0, 88, G_W, { cw: CW }) +
      I(G('out'), X0, 150, '', { w: 340, cls: 'card blue hidden' }) +
      I(G('dict'), 420, 150, '<div class="hd">groupdict()</div><div class="tregex-code">' + DICT + '</div>' +
        '<div class="tregex-small">名前を付けるとコードが読みやすくなります: m.group(1) ではなく m[\'y\']。</div>', { w: 340, cls: 'card green hidden' }) +
      RX.moral(G('moral'), 392, 'まとめて繰り返す・選ぶ · 取り込んで値を取り出す'),
    steps: [
      { line: [1, 2], say: '日付を探します。かっこがなければ、各マッチは 1 つのテキストです: <code>' + RX.texts(G_M[0]).join('</code> and <code>') + '</code>.', run: function (a) {
        gDate(a, 0, 0, RX.card('findall → ' + G_M[0].length + ' 件', RX.py(RX.findall(G_M[0]))));
      }, wait: 3400 },
      { line: [3, 4, 5], say: '各部分をかっこで囲みます。マッチは同じですが、<b>グループ 1、2、3</b> に年・月・日が入ります。', run: function (a) {
        gDate(a, 1, 1, gTable(1));
      }, wait: 3800 },
      { line: [6], say: 'グループがあると <code>findall</code> の返す値が変わります。テキスト全体ではなく、マッチごとに<b>グループのタプル</b>を 1 つ返します。', run: function (a) {
        gDate(a, 1, 2, RX.card('findall → タプルのリスト', RX.py(RX.findall(G_M[1]))));
      }, wait: 3800 },
      { line: [7, 8], say: '<code>(?P&lt;name&gt;...)</code> はグループに<b>名前</b>を付けます。Python は P を付けて書き、JavaScript や .NET は <code>(?&lt;name&gt;...)</code> と書きます。', run: function (a) {
        gDate(a, 2, 1, gTable(2, true));
      }, wait: 4000 },
      { line: [9], say: '<code>groupdict()</code> は名前付きグループを辞書で返します。そのまま保存したり、日付に変換したりできます。', run: function (a) {
        gDate(a, 2, 1, gTable(2, true), G('dict'));
        G_NAMES.forEach(function (n, j) { a.send(G('row-c' + (G_M[2][0].gi[j][0] + 1)), G('dict'), G_M[2][0].g[j], 'ok'); });
      }, wait: 3800 },
      { line: [10, 11], say: '<code>|</code> は「または」です。<code>(?:png|jpg)</code> は選択肢を<b>取り込まずに</b>まとめるので、findall はファイル名全体を返します。icon.PNG は失敗します。大文字と小文字を区別するからです。', run: function (a) {
        gPaint(a, G('lbl frow pat out'));
        a.text(G('lbl'), 'ファイル名'); a.text(G('pat'), RX.pyre(G_FRE[0]));
        RX.mark(a, G('frow'), G_F.length, RX.spans(G_FM[0]));
        a.text(G('out'), RX.card('findall → マッチ全体', RX.py(RX.findall(G_FM[0]))));
      }, wait: 4200 },
      { line: [12], say: '<code>?:</code> を外すと、グループは再び取り込みます。すると findall はグループだけを返します: <code>' + RX.findall(G_FM[1]).join(', ') + '</code>。よくある落とし穴です。', run: function (a) {
        gPaint(a, G('lbl frow pat out'));
        a.text(G('lbl'), 'ファイル名'); a.text(G('pat'), RX.pyre(G_FRE[1]));
        RX.mark(a, G('frow'), G_F.length, RX.spans(G_FM[1], true));
        a.text(G('out'), RX.card('findall → グループ 1 だけ', RX.py(RX.findall(G_FM[1]))));
      }, wait: 4000 },
      { line: [13, 14], say: '<b>後方参照</b> <code>\\1</code> は、グループ 1 が取り込んだのと同じテキストにマッチします。重複した単語が見つかります: ' + RX.texts(G_WM).join(', ') + '.', run: function (a) {
        gPaint(a, G('lbl wrow pat out'));
        a.text(G('lbl'), '誤字のある文'); a.text(G('pat'), RX.pyre(G_WRE));
        RX.mark(a, G('wrow'), G_W.length, RX.spans(G_WM, true));
        a.text(G('out'), RX.card('finditer → group(0)', RX.py(RX.texts(G_WM))));
      }, wait: 4000 },
      { say: 'かっこはまとめ、取り込み、名前を付けます。まとめるだけでよいときは <code>(?:...)</code> を使います。', run: function (a) {
        gDate(a, 2, 1, gTable(2, true), G('dict moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Greedy vs lazy ======================= */
  var L = RX.pre('tregex-l-');
  var L_T = 'A <b>Sale</b> or <i>new</i>!';
  var L_N = L_T.length;
  var L_RE = [/<.+>/, /<.+?>/, /<[^>]+>/];
  var L_M = L_RE.map(function (re) { return RX.find(re, L_T); });
  var L_LT = L_T.indexOf('<'), L_GT = L_T.lastIndexOf('>');
  RX.same([L_N, RX.texts(L_M[0]), RX.texts(L_M[1]), RX.texts(L_M[2]), L_LT, L_GT],
    [28, ['<b>Sale</b> or <i>new</i>'], ['<b>', '</b>', '<i>', '</i>'], ['<b>', '</b>', '<i>', '</i>'], 2, 26], 'greedy-lazy');
  var lPaint = RX.paint(L('lbl row cur pat out tips moral'));
  var lOut = function (k, head, tone) { return RX.card(head, RX.py(RX.texts(L_M[k]))); };
  var lShow = function (a, k, sp, head, curAt, extra) {
    lPaint(a, L('lbl row pat out') + (curAt >= 0 ? ' ' + L('cur') : '') + (extra ? ' ' + extra : ''));
    a.text(L('pat'), RX.pyre(L_RE[k]));
    RX.mark(a, L('row'), L_N, sp);
    if (curAt >= 0) a.move(L('cur'), cx(curAt), 126);
    a.text(L('out'), head);
  };

  S.push({
    level: 'mid', id: 'greedy-lazy', title: '貪欲と怠惰', pillar: 'マッチング', file: 'tags.py',
    tag: '貪欲な量指定子は<b>取れるだけ取り</b>、必要になったときだけ返します。<b>?</b> を付けると怠惰(lazy)になり、<b>できるだけ少なく</b>取ります。',
    code: String.raw`import re
html = 'A <b>Sale</b> or <i>new</i>!'
re.findall(r'<.+>', html)     # greedy
# ['<b>Sale</b> or <i>new</i>']
re.findall(r'<.+?>', html)    # lazy
# ['<b>', '</b>', '<i>', '</i>']
re.findall(r'<[^>]+>', html)  # no > inside
# lazy forms: *?  +?  ??  {2,5}?
# real HTML: use an HTML parser`,
    html:
      I(L('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(L('lbl'), X0, 66, '目標: HTML タグを 1 つずつ取り出す', { cls: 'label hidden' }) +
      RX.row(L('row'), X0, 88, L_T, { cw: CW }) +
      I(L('cur'), cx(0), 126, '▲', { w: CW, cls: 'tregex-caret hidden' }) +
      I(L('out'), X0, 160, '', { w: 400, cls: 'card blue hidden' }) +
      I(L('tips'), 480, 160, '<div class="hd">怠惰な形</div>' +
        '<div class="field"><i>*?  +?</i><b>できるだけ少なく</b></div>' +
        '<div class="field"><i>??  {2,5}?</i><b>少ない回数を優先</b></div>' +
        '<div class="tregex-small">本物の HTML には Python の html.parser のようなパーサーを使います。正規表現では入れ子のタグを確実に追えません。</div>',
        { w: 280, cls: 'card green hidden' }) +
      RX.moral(L('moral'), 392, '貪欲は最大、怠惰は最小 · 狭い文字クラスならどちらも不要'),
    steps: [
      { line: [0, 1], say: '欲しいのは各タグ <code>&lt;b&gt;</code>、<code>&lt;/b&gt;</code> などです。最初の案: <code>&lt;.+&gt;</code>、つまり「&lt;、何文字か、&gt;」。', run: function (a) {
        lShow(a, 0, [], RX.card('目標', 'タグ 4 つ'), -1);
      }, wait: 3600 },
      { line: [2], say: '<code>&lt;</code> は位置 ' + L_LT + 'でマッチします。次に <code>.+</code> は<b>貪欲</b>なので、テキストの最後まで進みます。', run: function (a) {
        lShow(a, 0, [[L_LT, L_LT + 1, 'tregex-m'], [L_LT + 1, L_N, 'tregex-g1']], RX.card('エンジン', '.+ が取ったのは ' + (L_N - L_LT - 1) + ' 文字'), L_N - 1);
      }, wait: 3800 },
      { line: [2], say: '今度は <code>&gt;</code> がマッチする文字が残っていません。エンジンは<b>バックトラック</b>し、<code>.+</code> は後ろに &gt; が来るまで 1 文字ずつ返します。', run: function (a) {
        lShow(a, 0, [[L_LT, L_LT + 1, 'tregex-m'], [L_LT + 1, L_GT, 'tregex-g1'], [L_GT, L_GT + 1, 'tregex-m'], [L_GT + 1, L_N, 'tregex-x']],
          RX.card('エンジン', '' + (L_N - L_GT - 1) + ' 文字を返して &gt; を発見'), L_GT);
      }, wait: 4000 },
      { line: [2, 3], say: '結果: 最初の &lt; から<b>最後の</b> &gt; までの<b>1 つ</b>のマッチ。貪欲は頼んだとおりに動いただけで、望んだとおりではありませんでした。', run: function (a) {
        lShow(a, 0, RX.spans(L_M[0], false, 'tregex-x'), lOut(0, 'findall → 1 マッチ(取りすぎ)'), -1);
      }, wait: 3800 },
      { line: [4], say: '怠惰な <code>.+?</code> はまず<b>1 文字</b>だけ取り、<code>&gt;</code> を試します。失敗したらもう 1 文字。<code>b</code> の後で &gt; が合います: <code>&lt;b&gt;</code>。', run: function (a) {
        lShow(a, 1, [[L_M[1][0].s, L_M[1][0].s + 1, 'tregex-m'], [L_M[1][0].s + 1, L_M[1][0].e - 1, 'tregex-g1'], [L_M[1][0].e - 1, L_M[1][0].e, 'tregex-m']],
          RX.card('エンジン', '最初のマッチ: ' + RX.esc(L_M[1][0].t)), L_M[1][0].e - 1);
      }, wait: 4000 },
      { line: [4, 5], say: '検索はそこから続き、タグをすべて見つけます。数: ' + L_M[1].length + ' 個です。', run: function (a) {
        lShow(a, 1, RX.spans(L_M[1]), lOut(1, 'findall → ' + L_M[1].length + ' 件'), -1);
      }, wait: 3200 },
      { line: [6], say: '多くの場合もっと良い方法: 何が<b>来てはいけないか</b>を書きます。<code>[^&gt;]+</code> は &gt; を越えられないので、返すものがありません。答えは同じで、仕事は少なくて済みます。', run: function (a) {
        lShow(a, 2, RX.spans(L_M[2]), lOut(2, 'findall → ' + L_M[2].length + ' 件'), -1);
      }, wait: 4000 },
      { line: [7, 8], say: 'どの量指定子にも怠惰な形があります。そして本物の Web ページには HTML パーサーを使います。タグは入れ子になり、属性に &gt; が含まれることもあります。', run: function (a) {
        lShow(a, 2, RX.spans(L_M[2]), lOut(2, 'findall → ' + L_M[2].length + ' 件'), -1, L('tips'));
      }, wait: 4000 },
      { say: '貪欲は最大、怠惰は最小を取ります。狭い文字クラスなら、どちらも不要になることが多いです。', run: function (a) {
        lShow(a, 2, RX.spans(L_M[2]), lOut(2, 'findall → ' + L_M[2].length + ' 件'), -1, L('tips moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'anchors-boundaries': {
      facts: [
        ['^ and $', 'テキストの先頭と末尾。<code>re.M</code> なら各行の先頭と末尾も'],
        ['\\A and \\Z', 'フラグに関係なく、テキスト全体の先頭と末尾(Python の \\Z は本当の末尾)'],
        ['\\b and \\B', '単語境界と、単語境界ではない任意の位置'],
        ['re.fullmatch', 'パターンが文字列全体を覆うときだけ成功する']
      ],
      pitfalls: [
        '<code>re.search(r\'\\d{4}\', s)</code> で入力チェックすること。20261 も abc2026xyz も通ってしまいます。',
        '<code>$</code> が末尾の改行の直前にもマッチするのを忘れること。<code>\'2026\\n\'</code> が <code>^\\d{4}$</code> を通ります。',
        '複数行のテキストに <code>re.M</code> なしで <code>^</code> を使い、1 行目しかマッチしない理由に悩むこと。',
        '<code>\\b</code> で日本語の単語を区切れると期待すること。空白がないので、文字の並び全体が 1 つの「単語」になります。'
      ],
      uses: [
        '単語単位の検索と置換。例: 長い名前に触れずに変数名を変える。',
        'ERROR や WARN などのレベルで始まるログ行を選ぶ。',
        '<code>fullmatch</code> によるフォームの入力チェック。'
      ],
      interview: [
        { q: 'アンカーが幅ゼロと呼ばれるのはなぜですか?', a: '位置を確かめるだけで文字を消費しないからです。マッチのテキストに含まれず、次のトークンは同じ位置から始まります。' },
        { q: '各行の先頭の ERROR だけにマッチさせるには?', a: '<code>re.findall(r\'^ERROR\', text, re.M)</code> です。MULTILINE がなければ、^ はテキストのいちばん先頭にしかマッチしません。' }
      ]
    },
    'groups-captures': {
      facts: [
        ['( ... )', 'キャプチャグループ: トークンをまとめてテキストを記憶する。開きかっこの順に 1 から番号が付く'],
        ['(?: ... )', '非キャプチャグループ: まとめるだけ'],
        ['(?P&lt;name&gt; ... )', 'Python の名前付きグループ。<code>m[\'name\']</code> や <code>groupdict()</code> で読む'],
        ['\\1 / (?P=name)', '後方参照: グループが取り込み済みのテキストと同じもの']
      ],
      pitfalls: [
        'findall のパターンにキャプチャグループを足して、マッチ全体ではなくグループだけが返ってくること。',
        '<code>a|b c</code> と書いて <code>(a|b) c</code> のつもりでいること。選択(|)の優先順位はいちばん低いです。',
        'パターンを編集した後にグループの番号を数え間違えること。名前付きグループなら防げます。',
        '通常の文字列で <code>\\1</code> を使い、文字コード 1 の文字になってしまうこと。raw 文字列を使います。'
      ],
      uses: [
        '日付・バージョン番号・住所を部品に分ける。',
        'ログ行からフィールドを取り出して辞書にし、DataFrame にする。',
        '文章チェックで重複した単語や繰り返し文字を見つける。'
      ],
      interview: [
        { q: '(...) ではなく (?:...) を使うのはどんなときですか?', a: '量指定子や選択のためにまとめたいが、値は要らないときです。グループ番号が安定し、findall の出力も単純なままです。' },
        { q: 'パターンにグループが 2 つあるとき、re.findall は何を返しますか?', a: 'タプルのリストです。マッチごとに、2 つのグループの値を持つタプルが 1 つずつ入ります。' }
      ]
    },
    'greedy-lazy': {
      facts: [
        ['貪欲', '<code>* + ? {n,m}</code> はできるだけ多く取り、後でバックトラックする'],
        ['怠惰', '<code>*? +? ?? {n,m}?</code> はできるだけ少なく取り、後で伸ばす'],
        ['否定クラス', '<code>[^&gt;]+</code> はバックトラックなしで最初の &gt; で止まる'],
        ['結果は同じ?', '怠惰でも貪欲でも同じマッチになることがある。違うのは、エンジンが最初に試す場所']
      ],
      pitfalls: [
        'タグが 2 つある行で <code>&lt;.*&gt;</code> を使い、間のすべてを飲み込むこと。',
        'どこでも怠惰な <code>.*?</code> を使うこと。それでも遅くなることがあり、正確な文字クラスの方が分かりやすいです。',
        '怠惰とは「テキスト中で最短のマッチ」だと思い込むこと。エンジンが返すのは、あくまでいちばん左のマッチです。',
        'パーサーではなく正規表現で入れ子の HTML や JSON を解析すること。'
      ],
      uses: [
        '<code>"[^"]*"</code> で行から引用符付きの文字列を取り出す。',
        '短く信頼できるテキストから簡単なマークアップを取り除く。',
        '<code>START(.*?)END</code> で 2 つの決まった目印の間のテキストを取る。'
      ],
      interview: [
        { q: '"<a><b>" に対して <.+> は何を返しますか?', a: '<code>&lt;a&gt;&lt;b&gt;</code> という 1 つのマッチです。貪欲な .+ が最後まで進み、最後の &gt; までしか戻らないからです。' },
        { q: '引用符付き文字列に .*? より [^"]* を選ぶのはなぜですか?', a: '許す文字を正確に書けて、閉じ引用符を越えず、バックトラックも避けられるからです。分かりやすく、たいてい速くなります。' }
      ]
    }
  });
})();
