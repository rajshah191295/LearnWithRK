/* Regular Expressions track: Advanced lessons (level 'adv'): lookaround, catastrophic backtracking,
 * substitution / split / flags. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Matches and outputs on stage come from running the real pattern (helpers: window.TREGEX from core.js)
 * and are checked against the expected answer, so a drift throws. Every step paints its full end state.
 * Every class and id starts with tregex- (CSS: core.css + advanced.css). */
(function () {
  'use strict';
  var I = LL.item, RX = window.TREGEX;
  var S = [];
  var CW = 18, X0 = 40;
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Lookahead and lookbehind ======================= */
  var K = RX.pre('tregex-k-');
  var K_T = 'Pay $40 now, $125 later, 300 pts';
  var K_N = K_T.length;
  var K_RE = [/\d+/, /(?<=\$)\d+/, /\d+(?= pts)/, /(?<!\$)\b\d+/];
  var K_M = K_RE.map(function (re) { return RX.find(re, K_T); });
  RX.same([K_N].concat(K_M.map(RX.texts)), [32, ['40', '125', '300'], ['40', '125'], ['300'], ['300']], 'lookaround');
  /* the text each lookaround inspects (shown dashed, not part of the match) */
  var K_LOOK = [[], K_M[1].map(function (m) { return [m.s - 1, m.s, 'tregex-look', false]; }),
    K_M[2].map(function (m) { return [m.e, m.e + 4, 'tregex-look', false]; }), K_M[3].map(function (m) { return [m.s - 1, m.s, 'tregex-look', false]; })];
  var K_PW = ['sakura2026', 'Sakura2026', 'Sakura!', 'MINATO88'];
  var K_PRE = /^(?=.*\d)(?=.*[A-Z]).{8,}$/;
  var K_CHK = K_PW.map(function (p) { return [/\d/.test(p), /[A-Z]/.test(p), p.length >= 8, K_PRE.test(p)]; });
  var K_NUM = 1234567, K_COM = String(K_NUM).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  RX.same([K_CHK, K_COM], [[[true, false, true, false], [true, true, true, true], [false, true, false, false], [true, true, true, true]], '1,234,567'], 'lookaround-pw');
  var K_COLS = [['入力', 150], ['数字あり?', 90], ['A-Z?', 90], ['8 文字以上?', 110], ['マッチ', 90]];
  var kTab = '<div class="tr th">' + K_COLS.map(function (c) { return '<span class="td" style="width:' + c[1] + 'px">' + c[0] + '</span>'; }).join('') + '</div>' +
    K_PW.map(function (p, r) {
      return '<div class="tr" id="' + K('pw-r' + r) + '"><span class="td" style="width:150px">' + p + '</span>' +
        [1, 2, 3, 4].map(function (j) { return '<span class="td" id="' + K('pw-r' + r + '-c' + j) + '" style="width:' + K_COLS[j][1] + 'px">·</span>'; }).join('') + '</div>';
    }).join('');
  var kPaint = RX.paint(K('lbl row pat out forms pw com moral'));
  var kRow = function (a, k, extra) {
    kPaint(a, K('lbl row pat out') + (extra ? ' ' + extra : ''));
    a.text(K('pat'), RX.pyre(K_RE[k]));
    RX.mark(a, K('row'), K_N, RX.spans(K_M[k]).concat(K_LOOK[k]));
    a.text(K('out'), RX.card('findall → ' + K_M[k].length + (K_M[k].length === 1 ? ' 件' : ' 件'), RX.py(RX.texts(K_M[k]))));
  };
  var kPw = function (a, filled, extra) {
    kPaint(a, K('pat pw') + (extra ? ' ' + extra : ''));
    a.text(K('pat'), RX.pyre(K_PRE));
    K_PW.forEach(function (p, r) {
      [1, 2, 3, 4].forEach(function (j) {
        var v = K_CHK[r][j - 1];
        a.text(K('pw-r' + r + '-c' + j), filled ? (v ? '<span class="ok">✓</span>' : '<span class="no">✗</span>') : '·');
      });
      a.rm(K('pw-r' + r), 'hot');
      if (filled && !K_CHK[r][3]) a.add(K('pw-r' + r), 'hot');
    });
  };

  S.push({
    level: 'adv', id: 'lookaround', title: '先読みと後読み', pillar: '前後の文脈', file: 'lookaround.py',
    tag: '先読み・後読み(lookaround)は、マッチの<b>すぐ隣のテキストを確かめ</b>ますが、マッチには含めません。アンカーと同じく幅ゼロで、何を確かめるかは自分で決めます。',
    code: String.raw`import re
t = 'Pay $40 now, $125 later, 300 pts'
re.findall(r'\d+', t)           # all 3
re.findall(r'(?<=\$)\d+', t)    # after $
re.findall(r'\d+(?= pts)', t)   # pts next
re.findall(r'(?<!\$)\b\d+', t)  # no $
# lookarounds test, but do not consume
PW = r'^(?=.*\d)(?=.*[A-Z]).{8,}$'
re.match(PW, 'Sakura2026')      # match
re.sub(r'\B(?=(\d{3})+(?!\d))', ',',
       '1234567')       # '1,234,567'
# Python: lookbehind must be fixed width`,
    html:
      I(K('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(K('lbl'), X0, 66, '入力テキスト · ' + K_N + ' 文字', { cls: 'label hidden' }) +
      RX.row(K('row'), X0, 88, K_T, { cw: CW }) +
      I(K('out'), X0, 160, '', { w: 330, cls: 'card blue hidden' }) +
      I(K('forms'), 400, 160, '<div class="hd">4 種類の lookaround</div>' +
        '<div class="field"><i>(?=x)</i><b>次に x が来る</b></div><div class="field"><i>(?!x)</i><b>次に x が来ない</b></div>' +
        '<div class="field"><i>(?&lt;=x)</i><b>直前に x がある</b></div><div class="field"><i>(?&lt;!x)</i><b>直前に x がない</b></div>',
        { w: 360, cls: 'card green hidden' }) +
      I(K('pw'), X0, 80, kTab, { w: 530, cls: 'card gray tregex-tab hidden' }) +
      I(K('com'), X0, 268, '<div class="hd">先読みで 3 桁区切り</div>' +
        '<div class="tregex-code">' + K_NUM + ' → <b>' + K_COM + '</b></div>' +
        '<div class="tregex-small">\\B(?=(\\d{3})+(?!\\d)) は、数字の内側で、後ろに 3 の倍数個の数字が続く「すき間」にマッチします。 ' +
        'Python の後読みは固定幅でなければなりません。先読みは任意の長さで構いません。</div>', { w: 720, cls: 'card purple hidden' }) +
      RX.moral(K('moral'), 392, 'lookaround は隣を確かめるだけ · マッチ本体はきれいなまま'),
    steps: [
      { line: [1, 2], say: '数が 3 つあります。<code>\\d+</code> はすべて見つけますが、欲しいのは <b>価格</b>、つまり $ の後ろにある数だけです。', run: function (a) {
        kRow(a, 0);
      }, wait: 3400 },
      { line: [3], say: '<b>後読み</b> <code>(?&lt;=\\$)</code> は、直前に $ があるかを確かめます。$ は確認されます(破線)が、<b>マッチには含まれません</b>。', run: function (a) {
        kRow(a, 1);
      }, wait: 4000 },
      { line: [4], say: '<b>先読み</b> <code>(?= pts)</code> は次に来るものを確かめます。後ろに “ pts” が続くのは 300 だけです。', run: function (a) {
        kRow(a, 2);
      }, wait: 3600 },
      { line: [5], say: '否定形の <code>(?&lt;!\\$)</code> は「直前に $ がない」という意味です。<code>\\b</code> があるので、125 の中の 25 にはマッチしません。', run: function (a) {
        kRow(a, 3);
      }, wait: 4000 },
      { line: [6], say: '形は 4 つ。前か後ろか、肯定か否定かの組み合わせです。どれも<b>幅ゼロ</b>で、確かめた後もエンジンの位置は動きません。', run: function (a) {
        kRow(a, 3, K('forms'));
      }, wait: 4000 },
      { line: [7], say: '位置が動かないので、<code>^</code> に並べた複数の先読みが、それぞれ文字列<b>全体</b>を調べられます。ここでは「数字を含む」「大文字を含む」を確かめ、最後に 8 文字以上を求めます。', run: function (a) {
        kPw(a, false);
      }, wait: 4200 },
      { line: [7, 8], say: '3 つのチェックをすべて通るのは Sakura2026 と MINATO88 だけです。先読みはそれぞれ独立したルールなので、読みやすく、足すのも簡単です。', run: function (a) {
        kPw(a, true);
      }, wait: 4000 },
      { line: [9, 10, 11], say: 'lookaround は<b>空の位置</b>も見つけられます。re.sub は、後ろに 3 の倍数個の数字が続く場所すべてにカンマを入れます。', run: function (a) {
        kPw(a, true, K('com'));
      }, wait: 4200 },
      { say: '文脈でマッチが決まるけれど、その文脈を結果に入れたくないときに lookaround を使います。', run: function (a) {
        kRow(a, 1, K('forms moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Catastrophic backtracking ======================= */
  var B = RX.pre('tregex-bt-');
  var B_T = 'aaaa!';
  var B_BAD = /^(a+)+$/, B_GOOD = /^a+$/;
  /* every way (a+)+ can split n a's, in the order a backtracking engine tries them (longest first) */
  var splits = function (n) {
    if (!n) return [[]];
    var out = [];
    for (var k = n; k >= 1; k--) splits(n - k).forEach(function (rest) { out.push([k].concat(rest)); });
    return out;
  };
  var B_SP = splits(4);
  var B_GROW = [4, 10, 20, 30].map(function (n) { return [n, Math.pow(2, n - 1)]; });
  if (B_SP.length !== 8 || splits(10).length !== 512 || B_BAD.test(B_T) || B_GOOD.test(B_T) ||
    B_GROW.map(function (g) { return g[1]; }).join() !== '8,512,524288,536870912') throw new Error('catastrophic-backtracking: data');
  var spText = function (sp) { return sp.map(function (k) { return '(' + new Array(k + 1).join('a') + ')'; }).join(''); };
  var BW = 36;
  var bPaint = RX.paint(B('pat lbl row grow redos fix fix2 moral') + ' ' + B_SP.map(function (s, k) { return B('c' + k); }).join(' '));
  var bChips = function (a, n) {
    B_SP.forEach(function (sp, k) { if (k < n) a.show(B('c' + k)); });
  };
  var bRow = function (a, sp) { RX.mark(a, B('row'), B_T.length, sp); };
  var growMax = Math.log(B_GROW[B_GROW.length - 1][1]);

  S.push({
    level: 'adv', id: 'catastrophic-backtracking', title: '破滅的バックトラッキング', pillar: '性能', file: 'redos.py',
    tag: '<b>量指定子を入れ子</b>にしたパターンは、同じテキストに膨大な数の方法でマッチできます。マッチが失敗すると、エンジンはそのすべてを試します。',
    code: String.raw`import re
bad = re.compile(r'^(a+)+$')   # nested +
s = 'aaaa!'                    # almost
bad.match(s)     # None, after 8 splits
# 'a' * 30 + '!' -> 2**29 splits to try
good = re.compile(r'^a+$')     # one +
good.match(s)    # None, in one pass
# Python 3.11+: no giving back
re.compile(r'^(?>a+)+$')       # atomic
re.compile(r'^a++$')           # possessive`,
    html:
      I(B('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(B('lbl'), X0, 70, '入力: a が 4 つと !', { cls: 'label hidden' }) +
      RX.row(B('row'), X0, 92, B_T, { cw: BW }) +
      B_SP.map(function (sp, k) {
        return I(B('c' + k), 250 + (k % 3) * 172, 62 + Math.floor(k / 3) * 38, spText(sp) + ' ✗', { cls: 'chip red hidden' });
      }).join('') +
      I(B('grow'), X0, 190, '<div class="hd">a が n 個 + “!” で試す分け方の数</div>' +
        B_GROW.map(function (g) {
          return '<div class="tregex-grow"><span class="tregex-gn">n = ' + g[0] + '</span><span class="tregex-gb" style="width:' +
            Math.max(4, Math.round(200 * Math.log(g[1]) / growMax)) + 'px"></span><b>' + comma(g[1]) + '</b></div>';
        }).join('') + '<div class="tregex-small">棒は対数目盛です。a が 1 つ増えるごとに仕事量は 2 倍になります。</div>', { w: 400, cls: 'card red hidden' }) +
      I(B('redos'), 470, 190, '<div class="hd">ReDoS</div>訪問者が a を 30 個と ! を送ります。たった 1 回のリクエストで、サーバーのワーカーが何分も占有されることがあります。これが<b>正規表現によるサービス拒否</b>です。',
        { w: 290, cls: 'card amber hidden' }) +
      I(B('fix'), 470, 190, '<div class="hd">対策 1: 量指定子を 1 つに</div><b>^a+$</b> は同じ文字列にマッチしますが、マッチの仕方が 1 通りしかないので、1 回なぞるだけで失敗が分かります。',
        { w: 290, cls: 'card green hidden' }) +
      I(B('fix2'), X0, 190, '<div class="hd">対策 2: 道具</div>アトミックグループ <b>(?&gt;...)</b> と強欲な量指定子 <b>++ *+</b>(Python 3.11 以降)は、文字を返しません。 ' +
        'さらに入力の長さを制限し、ユーザーが書くパターンは RE2 のような線形時間を保証するエンジンで動かします。', { w: 400, cls: 'card blue hidden' }) +
      RX.moral(B('moral'), 400, '同じテキストにマッチしうる量指定子を入れ子にしない'),
    steps: [
      { line: [1, 2], say: '<code>^(a+)+$</code> は「a の並びが 1 つ以上、最後まで」と読めます。無害に見えます。テキストは a が 4 つと <b>!</b> です。', run: function (a) {
        bPaint(a, B('pat lbl row')); a.text(B('pat'), RX.pyre(B_BAD)); bRow(a, []);
      }, wait: 3600 },
      { line: [3], say: '最初の試み: グループが a を 4 つすべて取ります。次に <code>$</code> が ! に当たり、失敗します。', run: function (a) {
        bPaint(a, B('pat lbl row c0')); a.text(B('pat'), RX.pyre(B_BAD));
        bRow(a, [[0, 4, 'tregex-g1'], [4, 5, 'tregex-x']]);
      }, wait: 3400 },
      { line: [3], say: 'そこで<b>バックトラック</b>します。内側の <code>a+</code> が a を 1 つ返し、外側の <code>+</code> が 2 つ目のグループを始めます。やはり ! で失敗。次は別の分け方を…', run: function (a) {
        bPaint(a, B('pat lbl row')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, 4);
        bRow(a, [[0, 2, 'tregex-g1'], [2, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 4000 },
      { line: [3], say: 'a 4 つをグループに分ける方法は <b>' + B_SP.length + '</b> 通りあり、どの分け方も同じ ! で失敗します。そこまで試して、ようやく None を返します。', run: function (a) {
        bPaint(a, B('pat lbl row')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, B_SP.length);
        bRow(a, [[0, 1, 'tregex-g1'], [1, 2, 'tregex-g2'], [2, 3, 'tregex-g3'], [3, 4, 'tregex-g1'], [4, 5, 'tregex-x']]);
      }, wait: 4000 },
      { line: [4], say: 'a が n 個なら分け方は 2<sup>n-1</sup> 通り。a が 30 個なら ' + comma(B_GROW[3][1]) + ' 通りを、たった 1 つの短い文字列のために試します。', run: function (a) {
        bPaint(a, B('pat lbl row grow')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, B_SP.length);
        bRow(a, [[4, 5, 'tregex-x']]);
      }, wait: 4200 },
      { line: [4], say: 'ユーザーがこの入力を送れるなら、1 回のリクエストでワーカーが止まります。これを <b>ReDoS</b> と呼び、たった 1 つの悪いパターンから始まった実際の障害もあります。', run: function (a) {
        bPaint(a, B('pat lbl row grow redos')); a.text(B('pat'), RX.pyre(B_BAD)); bChips(a, B_SP.length);
        bRow(a, [[4, 5, 'tregex-x']]);
      }, wait: 4200 },
      { line: [5, 6], say: '対策 1: 入れ子をなくします。<code>^a+$</code> はまったく同じ文字列を受け入れますが、マッチの仕方は 1 通りだけなので、すぐに失敗します。', run: function (a) {
        bPaint(a, B('pat lbl row grow fix')); a.text(B('pat'), RX.pyre(B_GOOD));
        bRow(a, [[0, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 4000 },
      { line: [7, 8, 9], say: '対策 2: アトミックグループと強欲な量指定子(Python 3.11 以降)は、文字を返しません。入力の長さにも上限を設け、ユーザーが書くパターンには RE2 のような線形時間のエンジンを使います。', run: function (a) {
        bPaint(a, B('pat lbl row fix fix2')); a.text(B('pat'), RX.pyre(B_GOOD));
        bRow(a, [[0, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 4600 },
      { say: '量指定子の中の量指定子に注意します。どの文字も 1 通りでしかマッチしないように書きます。', run: function (a) {
        bPaint(a, B('pat lbl row fix fix2 moral')); a.text(B('pat'), RX.pyre(B_GOOD));
        bRow(a, [[0, 4, 'tregex-g2'], [4, 5, 'tregex-x']]);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Substitute, split, flags ======================= */
  var U = RX.pre('tregex-u-');
  var U_T = 'Due 12/25/2026, paid 01/08/2027';
  var U_RE = new RegExp('(\\d{2})/(\\d{2})/(\\d{4})');
  var U_NRE = new RegExp('(?<m>\\d{2})/(?<d>\\d{2})/(?<y>\\d{4})');
  var U_MS = RX.find(U_RE, U_T);
  /* build the output and remember where each group lands (year = group 3, month = 1, day = 2) */
  var U_OUT = '', U_SP = [], at = 0;
  U_MS.forEach(function (m) {
    U_OUT += U_T.slice(at, m.s);
    [3, 1, 2].forEach(function (g, j) {
      if (j) U_OUT += '-';
      U_SP.push([U_OUT.length, U_OUT.length + m.g[g - 1].length, 'tregex-g' + g, false]);
      U_OUT += m.g[g - 1];
    });
    at = m.e;
  });
  U_OUT += U_T.slice(at);
  var U_C = 'Card 9000-1234-5678-4242';
  var U_CRE = /\d{4}-(?=\d)/;
  var U_COUT = U_C.replace(new RegExp(U_CRE.source, 'g'), '****-');
  var U_ITEMS = 'tea, rice;miso;  nori', U_SPLIT = U_ITEMS.split(/[,;]\s*/);
  var U_ONE = U_T.replace(U_RE, '$3-$1-$2');
  RX.same([U_OUT, U_T.replace(new RegExp(U_RE.source, 'g'), '$3-$1-$2'), U_T.replace(new RegExp(U_NRE.source, 'g'), '$<y>-$<m>-$<d>'), U_COUT, U_SPLIT, U_ONE],
    ['Due 2026-12-25, paid 2027-01-08', 'Due 2026-12-25, paid 2027-01-08', 'Due 2026-12-25, paid 2027-01-08', 'Card ****-****-****-4242',
      ['tea', 'rice', 'miso', 'nori'], 'Due 2026-12-25, paid 01/08/2027'], 'sub-split-flags');
  var U_CM = RX.find(U_CRE, U_C);
  var uPaint = RX.paint(U('pat tpl lbl row lbl2 out crow cout split verbose comp moral'));
  var uDate = function (a, named, outOn, extra) {
    uPaint(a, U('pat lbl row') + (outOn ? ' ' + U('tpl lbl2 out') : '') + (extra ? ' ' + extra : ''));
    a.text(U('pat'), RX.pyre(named ? U_NRE : U_RE));
    a.text(U('tpl'), RX.esc(named ? "→ r'\\g<y>-\\g<m>-\\g<d>'" : "→ r'\\3-\\1-\\2'"));
    a.text(U('lbl'), '入力'); a.text(U('lbl2'), 're.sub の出力');
    RX.mark(a, U('row'), U_T.length, RX.spans(U_MS, true));
    RX.mark(a, U('out'), U_OUT.length, U_SP);
  };
  var uCard = function (a, extra) {
    uPaint(a, U('pat tpl lbl crow lbl2 cout') + (extra ? ' ' + extra : ''));
    a.text(U('pat'), RX.pyre(U_CRE)); a.text(U('tpl'), RX.esc("→ '****-'"));
    a.text(U('lbl'), '入力'); a.text(U('lbl2'), 're.sub の出力');
    RX.mark(a, U('crow'), U_C.length, RX.spans(U_CM).concat(U_CM.map(function (m) { return [m.e, m.e + 1, 'tregex-look', false]; })));
    RX.mark(a, U('cout'), U_COUT.length, U_CM.map(function (m) { return [m.s, m.e]; }));
  };

  S.push({
    level: 'adv', id: 'sub-split-flags', title: '置換・分割・フラグ', pillar: '変換', file: 'rewrite.py',
    tag: '<b>re.sub</b> はすべてのマッチを書き換え、取り込んだグループを再利用できます。<b>re.split</b> はパターンで切り分け、<b>フラグ</b>はパターンの読み方を変えます。',
    code: String.raw`import re
t = 'Due 12/25/2026, paid 01/08/2027'
US = r'(\d{2})/(\d{2})/(\d{4})'
re.sub(US, r'\3-\1-\2', t)
# 'Due 2026-12-25, paid 2027-01-08'
NM = (r'(?P<m>\d{2})/(?P<d>\d{2})/'
      r'(?P<y>\d{4})')
re.sub(NM, r'\g<y>-\g<m>-\g<d>', t)
c = 'Card 9000-1234-5678-4242'
re.sub(r'\d{4}-(?=\d)', '****-', c)
items = 'tea, rice;miso;  nori'
re.split(r'[,;]\s*', items)
p = re.compile(r'''
  (\d{2}) / (\d{2}) / (\d{4})  # MM/DD/YYYY
  ''', re.VERBOSE)
p.sub(r'\3-\1-\2', t, count=1)  # 1st only`,
    html:
      I(U('pat'), X0, 18, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(U('tpl'), 250, 134, '', { cls: 'chip green hidden' }) +
      I(U('lbl'), X0, 70, '入力', { cls: 'label hidden' }) +
      RX.row(U('row'), X0, 92, U_T, { cw: CW }) +
      RX.row(U('crow'), X0, 92, U_C, { cw: CW }) +
      I(U('lbl2'), X0, 144, 're.sub の出力', { cls: 'label hidden' }) +
      RX.row(U('out'), X0, 166, U_OUT, { cw: CW }) +
      RX.row(U('cout'), X0, 166, U_COUT, { cw: CW }) +
      I(U('split'), X0, 226, '<div class="hd">re.split(r\'[,;]\\s*\', items)</div><div class="tregex-code">' + RX.py(U_SPLIT) + '</div>' +
        '<div class="tregex-small">カンマかセミコロンと、その後の空白で切ります。</div>', { w: 340, cls: 'card blue hidden' }) +
      I(U('verbose'), 420, 226, '<div class="hd">re.VERBOSE</div>空白は無視され、# からはコメントになります。長いパターンを行ごとに並べて説明できます。' +
        '<div class="tregex-small">よく使う他のフラグ: re.I(大文字小文字を無視)、re.M(複数行)、re.S(ドットが改行にもマッチ)。</div>', { w: 340, cls: 'card purple hidden' }) +
      I(U('comp'), X0, 226, '<div class="hd">re.compile + count</div>一度コンパイルして何度も使います。<b>count=1</b> なら最初のマッチだけを置換します:' +
        '<div class="tregex-code">' + U_ONE + '</div>', { w: 340, cls: 'card green hidden' }) +
      RX.moral(U('moral'), 392, '一度取り込み、置換で並べ替える'),
    steps: [
      { line: [1, 2], say: '米国式の日付で、月が先です。3 つのグループが月・日・年を取り込みます。', run: function (a) {
        uDate(a, false, false);
      }, wait: 3400 },
      { line: [3], say: '置換文字列 <code>\\3-\\1-\\2</code> は、グループ 3、ダッシュ、グループ 1、ダッシュ、グループ 2 を書き出します。同じ部品が新しい順番で出てきます。', run: function (a) {
        uDate(a, false, true);
        if (!a.instant) U_MS[0].gi.forEach(function (g, j) { a.send(U('row-c' + g[0]), U('out-c' + U_SP[[1, 2, 0][j]][0]), U_MS[0].g[j]); });
      }, wait: 4000 },
      { line: [3, 4], say: 're.sub は<b>すべて</b>のマッチを書き換え、残りのテキストはそのままにします。2 つの日付が ISO 8601 の年-月-日になりました。', run: function (a) {
        uDate(a, false, true);
      }, wait: 3600 },
      { line: [5, 6, 7], say: '名前付きグループなら、置換文字列が意味を語ります: <code>\\g&lt;y&gt;-\\g&lt;m&gt;-\\g&lt;d&gt;</code>。出力は同じで、レビューしやすくなります。', run: function (a) {
        uDate(a, true, true);
      }, wait: 4000 },
      { line: [8, 9], say: 'カード番号のマスク: <b>後ろにまだ数字が続く</b> 4 桁のブロックを置換します(先読み)。最後のブロックだけが残ります。', run: function (a) {
        uCard(a);
      }, wait: 4000 },
      { line: [10, 11], say: '<code>re.split</code> はパターンがマッチした場所で切ります。ここではカンマかセミコロンと、その後の空白です。入力が乱れていても大丈夫です。', run: function (a) {
        uCard(a, U('split'));
      }, wait: 3800 },
      { line: [12, 13, 14], say: '<code>re.VERBOSE</code> は空白を無視しコメントを許すので、長いパターンをコードのように読めます。', run: function (a) {
        uCard(a, U('split verbose'));
      }, wait: 3800 },
      { line: [15], say: 'よく使うパターンはコンパイルしておきます。<code>count=1</code> で re.sub を最初のマッチだけに限定できます。', run: function (a) {
        uDate(a, false, true, U('comp verbose'));
      }, wait: 3800 },
      { say: '部品を一度取り込めば、置換で並べ替え、名前を付け、マスクできます。', run: function (a) {
        uDate(a, true, true, U('comp verbose moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lookaround': {
      facts: [
        ['(?=...) / (?!...)', '肯定 / 否定の先読み: 右側のテキストを確かめる'],
        ['(?&lt;=...) / (?&lt;!...)', '肯定 / 否定の後読み: 左側のテキストを確かめる'],
        ['幅ゼロ', 'lookaround は文字を消費しないので、マッチのテキストには含まれない'],
        ['固定幅', 'Python の re の後読みは固定長が必要。サードパーティの regex モジュールや JavaScript は可変長も使える']
      ],
      pitfalls: [
        'Python で <code>(?&lt;=\\$\\s*)</code> と書くこと。可変幅の後読みはエラーになります。',
        '境界を忘れて、<code>(?&lt;!\\$)\\d+</code> が $125 の末尾にマッチしてしまうこと。',
        '十数個のパスワードルールを 1 つのパターンに詰め込むこと。チェックを分けた方が、分かりやすいエラーメッセージを出せます。',
        'キャプチャグループの方が簡単な場面で lookaround を使うこと。'
      ],
      uses: [
        '通貨記号を除いて価格だけを取り出す。',
        'パスワードやコードのルール: 「数字を含む」を先読みで書く。',
        '計算した位置に区切りを入れる(re.sub)。'
      ],
      interview: [
        { q: '(?<=\\$)\\d+ と \\$(\\d+) はどう違いますか?', a: 'どちらも $ の後ろの数字を見つけます。後読みは $ をマッチ自体から外し、グループ版は $ をグループ 0 に含めて、数字をグループ 1 に入れます。' },
        { q: 'パスワードのルールで、^ に複数の先読みを並べるとうまくいくのはなぜですか?', a: 'どの先読みも同じ位置から動かずに調べるので、それぞれが自分の条件のために文字列全体を見渡せるからです。' }
      ]
    },
    'catastrophic-backtracking': {
      facts: [
        ['バックトラック型エンジン', 'Python の re、Java、JavaScript、.NET、PCRE は候補を 1 つずつ試し、失敗すると戻る'],
        ['危険な形', '入れ子や重なりのある量指定子: <code>(a+)+</code>、<code>(\\w|\\d)+</code>、<code>(.*a){10}</code>'],
        ['ReDoS', 'パターンを非常に長く走らせる入力によるサービス拒否'],
        ['線形時間のエンジン', 'RE2 や Rust の regex クレートはバックトラックしない。その代わり後方参照などの機能がない']
      ],
      pitfalls: [
        'マッチする入力だけでパターンをテストすること。遅くなるのは、最後で失敗する「惜しい」入力です。',
        'ユーザーから正規表現パターンを受け取り、時間や長さの制限なしに動かすこと。',
        'CSV のようなテキストを <code>(.*,)*</code> のようなパターンで解析すること。',
        'タイムアウトがあると思い込むこと。Python の re には組み込みのタイムアウトがありません。'
      ],
      uses: [
        'コードレビュー: 入力チェックや WAF ルールの中の入れ子の量指定子を指摘する。',
        'セキュリティテスト: 入力チェックに長い「惜しい」文字列を送る。',
        'ユーザーがパターンを書く場合は RE2(例: google-re2 パッケージ)を選ぶ。'
      ],
      interview: [
        { q: '"aaaa…a!" に対して ^(a+)+$ が遅いのはなぜですか?', a: 'a を内側と外側の量指定子に分ける方法が 2<sup>n-1</sup> 通りあるからです。最後の ! でどの分け方も失敗し、バックトラック型エンジンは諦める前にすべてを試します。' },
        { q: '破滅的バックトラッキングはどう直しますか?', a: 'どの文字も 1 通りでしかマッチしないように書き直す(入れ子をなくし、正確な文字クラスを使う)、アトミックグループや強欲な量指定子を使う、入力の長さを制限する、または線形時間のエンジンに切り替えます。' }
      ]
    },
    'sub-split-flags': {
      facts: [
        ['re.sub(p, repl, s)', 'すべてのマッチを置換。repl では \\1 や \\g&lt;name&gt; を使えるほか、マッチを受け取る関数も渡せる'],
        ['re.subn', 'sub と同じだが、置換した回数も返す'],
        ['re.split', 'マッチで分割。パターン内のキャプチャグループは結果に残る'],
        ['フラグ', 're.I 大文字小文字を無視 · re.M 複数行 · re.S ドットが改行にもマッチ · re.X verbose · re.A ASCII']
      ],
      pitfalls: [
        '置換文字列を r なしの <code>\'\\1\'</code> と書くこと。Python が \\1 を文字コード 1 の文字に変えてしまいます。',
        '\\10 と書いて「グループ 1 の後に 0」のつもりでいること。<code>\\g&lt;1&gt;0</code> と書きます。',
        'フラグを渡す位置を間違えること。<code>re.sub(p, r, s, re.I)</code> はフラグではなく count を設定します。<code>flags=re.I</code> を使います。',
        're.split でキャプチャグループを使うと、区切り文字もリストに入ることを忘れること。'
      ],
      uses: [
        'データ投入の前に日付・電話番号・ID の形をそろえる。',
        'ログがサーバーを出る前に個人データをマスクする。',
        'ユーザーが自由に入力したタグの一覧を分割する。'
      ],
      interview: [
        { q: 're.sub でマッチごとに関数を呼ぶにはどうしますか?', a: 'repl に関数を渡します。関数はマッチオブジェクトを受け取り、置換後の文字列を返します。例: <code>re.sub(r\'\\d+\', lambda m: str(int(m[0]) * 2), s)</code>。' },
        { q: 're.sub(p, r, s, re.IGNORECASE) の何が問題ですか?', a: '4 番目の位置引数は count なので、フラグの値が回数として使われます。<code>flags=re.IGNORECASE</code> とキーワードで渡します。' }
      ]
    }
  });
})();
