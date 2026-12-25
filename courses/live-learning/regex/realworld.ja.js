/* Regular Expressions track: Real world lessons (level 'pro'): parsing logs in an incident, Japanese form
 * data (full-width digits, NFKC, katakana), validation trade-offs on a client project.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every result on stage comes from running the real pattern (helpers: window.TREGEX from core.js) and is
 * checked against the expected answer, so a drift throws. Every step paints its full end state.
 * Hoshizora Mart, Minato Denki and Kumo Travel are fictional companies; every log line and id is made up.
 * Every class and id starts with tregex- (CSS: core.css + realworld.css). */
(function () {
  'use strict';
  var I = LL.item, RX = window.TREGEX;
  var S = [];
  var X0 = 40;
  var OK = '<span class="ok">✓</span>', NO = '<span class="no">✗</span>';
  var yn = function (v) { return v ? OK : NO; };
  var full = function (re, s) { return new RegExp('^(?:' + re.source + ')$', re.flags.replace(/[gd]/g, '')).exec(s); };
  /* table: cols = [[head, width]], rows = [[cell html]]; cell ids <id>-r<k>-c<j>, row ids <id>-r<k> */
  var tab = function (id, cols, rows) {
    return '<div class="tr th">' + cols.map(function (c) { return '<span class="td" style="width:' + c[1] + 'px">' + c[0] + '</span>'; }).join('') + '</div>' +
      rows.map(function (r, k) {
        return '<div class="tr" id="' + id + '-r' + k + '">' + r.map(function (v, j) {
          return '<span class="td" id="' + id + '-r' + k + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
        }).join('') + '</div>';
      }).join('');
  };
  var setCol = function (a, id, n, j, vals) { for (var k = 0; k < n; k++) a.text(id + '-r' + k + '-c' + j, vals ? vals[k] : '·'); };
  var hot = function (a, id, n, flags) { for (var k = 0; k < n; k++) { a.rm(id + '-r' + k, 'hot'); if (flags && flags[k]) a.add(id + '-r' + k, 'hot'); } };

  /* ======================= 1. Parsing logs in an incident ======================= */
  var P = RX.pre('tregex-p-');
  var P_LOG = [
    '10.0.4.21 GET /cart 200 84ms',
    '10.0.4.37 POST /pay 503 2410ms',
    '10.0.4.21 GET /item/77 200 61ms',
    '10.0.4.52 POST /pay 503 2390ms',
    'healthcheck ok',
    '10.0.4.37 POST /pay 200 230ms',
    '10.0.4.60 POST /pay 504 3005ms'
  ];
  var P_RE = /^(?<ip>\S+) (?<verb>[A-Z]+) (?<path>\S+) (?<status>\d{3}) (?<ms>\d+)ms$/;
  var P_QRE = / 5\d\d /;
  var P_M = P_LOG.map(function (l) { return RX.find(P_RE, l); });
  var P_Q = P_LOG.map(function (l) { return RX.find(P_QRE, l); });
  var P_ROWS = [], P_BAD = [];
  P_M.forEach(function (m, k) { if (m.length) P_ROWS.push(m[0].g); else P_BAD.push(P_LOG[k]); });
  var P_ERR = P_ROWS.filter(function (r) { return r[3].charAt(0) === '5'; });
  var P_OKR = P_ROWS.filter(function (r) { return r[3].charAt(0) === '2'; });
  var P_BY = {};
  P_ERR.forEach(function (r) { P_BY[r[2]] = (P_BY[r[2]] || 0) + 1; });
  var avg = function (rs) { return Math.round(rs.reduce(function (s, r) { return s + Number(r[4]); }, 0) / rs.length); };
  var P_AERR = avg(P_ERR), P_AOK = avg(P_OKR);
  RX.same([P_ROWS.length, P_BAD, P_ERR.length, P_BY, P_AERR, P_AOK, P_Q.filter(function (q) { return q.length; }).length],
    [6, ['healthcheck ok'], 3, { '/pay': 3 }, 2602, 125, 3], 'log-parsing');
  var PCW = 11, PY = 80;
  var pTab = tab(P('t'), [['パス', 100], ['ステータス', 100], ['ms', 60]], P_ROWS.map(function (r) {
    return [r[2], r[3].charAt(0) === '5' ? '<span class="no">' + r[3] + '</span>' : r[3], r[4]];
  }));
  var pPaint = RX.paint(P('pat lbl alert t bad cnt find moral') + ' ' + P_LOG.map(function (l, k) { return P('l' + k); }).join(' '));
  var pRows = function () { return P_LOG.map(function (l, k) { return P('l' + k); }).join(' '); };
  var pMark = function (a, mode) {
    P_LOG.forEach(function (l, k) {
      var sp = [];
      if (mode === 'q') sp = RX.spans(P_Q[k]);
      if (mode === 'one' && k === 0) sp = RX.spans(P_M[k], true);
      if (mode === 'all') sp = P_M[k].length ? RX.spans(P_M[k], true) : [[0, l.length, 'tregex-x']];
      RX.mark(a, P('l' + k), l.length, sp);
    });
  };
  var pShow = function (a, mode, shown) {
    pPaint(a, P('lbl') + ' ' + pRows() + ' ' + shown);
    a.text(P('pat'), mode === 'q' ? RX.pyre(P_QRE) : RX.pyre(P_RE));
    pMark(a, mode);
  };

  S.push({
    level: 'pro', id: 'log-parsing', title: 'インシデント中のログ解析', pillar: '運用', file: 'triage.py',
    tag: '02:10 JST、決済のエラーが急増します。まずはざっと検索してパターンを見つけ、<b>名前付きグループ</b>で生の行を数えられる項目に変えます。',
    code: String.raw`import re
from collections import Counter
LINE = re.compile(
    r'^(?P<ip>\S+) (?P<verb>[A-Z]+) '
    r'(?P<path>\S+) (?P<status>\d{3}) '
    r'(?P<ms>\d+)ms$')
rows, bad = [], []
for line in open('access.log'):
    m = LINE.match(line.rstrip('\n'))
    if m: rows.append(m.groupdict())
    else: bad.append(line)
errs = [r for r in rows
        if r['status'].startswith('5')]
Counter(r['path'] for r in errs)
# Counter({'/pay': 3})
len(bad)                 # 1 unparsed`,
    html:
      I(P('pat'), X0, 16, '', { cls: 'chip purple tregex-pat tregex-pat-sm hidden' }) +
      I(P('lbl'), X0, 56, 'access.log · Hoshizora Mart · ' + P_LOG.length + ' 行', { cls: 'label hidden' }) +
      P_LOG.map(function (l, k) { return RX.row(P('l' + k), X0, PY + k * 30, l, { cw: PCW, cls: 'sm' }); }).join('') +
      I(P('alert'), 430, 70, '<div class="hd">02:10 JST · アラート</div>決済のエラー率が 5% を超えました。あなたがオンコール担当です。 ' +
        '最初の問い: <b>どのリクエストが、どう失敗しているか?</b>', { w: 330, cls: 'card red hidden' }) +
      I(P('t'), 430, 70, pTab, { w: 300, cls: 'card gray tregex-tab hidden' }) +
      I(P('bad'), X0, 304, '<div class="hd">未解析: ' + P_BAD.length + '</div>“' + P_BAD[0] + '” はマッチしませんでした。こうした行は数えましょう。黙って捨ててはいけません。',
        { w: 230, cls: 'card amber hidden' }) +
      I(P('cnt'), 285, 304, '<div class="hd">パス別の 5xx</div>' + Object.keys(P_BY).map(function (k) {
        return '<div class="field"><i>' + k + '</i><b>' + P_BY[k] + ' / ' + P_ERR.length + '</b></div>';
      }).join(''), { w: 220, cls: 'card blue hidden' }) +
      I(P('find'), 520, 304, '<div class="hd">分かったこと</div>5xx はすべて POST /pay で、平均 ' + P_AERR.toLocaleString('en-US') + ' ms(2xx は ' + P_AOK +
        ' ms)。決済サービスへのタイムアウトのようです。', { w: 240, cls: 'card green hidden' }) +
      RX.moral(P('moral'), 400, '名前付きグループで解析 · マッチしなかったものも数える'),
    steps: [
      { line: [7], say: '02:10 JST のアラート: 架空のネットショップ Hoshizora Mart で決済エラーが増えています。アクセスログの一部を見てみましょう。', run: function (a) {
        pShow(a, 'none', P('alert'));
      }, wait: 3600 },
      { say: 'まずは grep のような簡単な検索です。<code> 5\\d\\d </code> で 5xx のステータスコードを探します。該当は ' + P_Q.filter(function (q) { return q.length; }).length + ' 行。便利ですが、まだ数えたり並べ替えたりはできません。', run: function (a) {
        pShow(a, 'q', P('pat alert'));
      }, wait: 4000 },
      { line: [2, 3, 4, 5], say: '<b>名前付きグループ</b>を項目ごとに 1 つ使った完全なパターンです: ip、verb、path、status、ms。1 行目はきれいに分かれます。', run: function (a) {
        pShow(a, 'one', P('pat alert'));
      }, wait: 4000 },
      { line: [7, 8, 9, 10], say: 'すべての行に適用します。解析できたのは ' + P_ROWS.length + ' 行。ヘルスチェックの行は形式に合いません(赤)。', run: function (a) {
        pShow(a, 'all', P('pat alert'));
      }, wait: 3800 },
      { line: [9], say: '<code>groupdict()</code> で各行が 1 件のレコードになります。これでログは、絞り込んだり数えたりできる<b>表</b>です。', run: function (a) {
        pShow(a, 'all', P('pat t'));
        if (!a.instant) a.send(P('l1'), P('t-r1'), 'groupdict()', 'ok');
      }, wait: 3800 },
      { line: [10, 15], say: 'マッチしなかった行も残して数えます。デプロイでログ形式が変わったとき、黙って捨てていると問題が隠れてしまいます。', run: function (a) {
        pShow(a, 'all', P('pat t bad'));
      }, wait: 4000 },
      { line: [11, 12, 13, 14], say: '5xx の行を絞り込み、パス別に数えます。 ' + P_ERR.length + ' 件すべてが <code>/pay</code> です。', run: function (a) {
        pShow(a, 'all', P('pat t bad cnt'));
      }, wait: 3600 },
      { line: [11, 12], say: '失敗した呼び出しは平均 ' + P_AERR.toLocaleString('en-US') + ' ms かかっていて、成功したものは ' + P_AOK + ' ms です。決済サービスへのタイムアウトが疑われます。これは手がかりなので、次にそのサービスのメトリクスで確かめます。', run: function (a) {
        pShow(a, 'all', P('pat t bad cnt find'));
      }, wait: 4600 },
      { say: '見回すには検索、数えるには解析。そして、パターンにマッチしなかったものも必ず数えましょう。', run: function (a) {
        pShow(a, 'all', P('pat t moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Japanese form data ======================= */
  var J = RX.pre('tregex-j-');
  var J_IN = ['150-0001', '〒150-0001', '１５０－０００１', '1500001', '150ー0001'];
  var J_N = J_IN.length;
  /* Python's \d also matches full-width digits; emulate that for the patterns that use \d */
  var pyD = function (re) { return new RegExp(re.source.replace(/\\d/g, '[0-9０-９]'), re.flags); };
  var J_NAIVE = /\d{3}-\d{4}/, J_BETTER = /〒?(\d{3})-?(\d{4})/, J_ZIP = /〒?([0-9]{3})[-ー‐−]?([0-9]{4})/;
  var J_NORM = J_IN.map(function (s) { return s.normalize('NFKC'); });
  var J_R1 = J_IN.map(function (s) { return !!full(pyD(J_NAIVE), s); });
  var J_R2 = J_NORM.map(function (s) { return !!full(pyD(J_BETTER), s); });
  var J_R3 = J_NORM.map(function (s) { return full(J_ZIP, s); });
  var J_OUT = J_R3.map(function (m) { return m ? m[1] + '-' + m[2] : '—'; });
  var J_KT = 'ミナト電機 サポート窓口';
  var J_KRE = /[ァ-ヶー]+/;
  var J_KM = RX.find(J_KRE, J_KT);
  RX.same([J_NORM, J_R1, J_R2, J_OUT, RX.texts(J_KM), !!full(pyD(/\d+/), '１５０')],
    [['150-0001', '〒150-0001', '150-0001', '1500001', '150ー0001'], [true, false, false, false, false], [true, true, true, true, false],
      ['150-0001', '150-0001', '150-0001', '150-0001', '150-0001'], ['ミナト', 'サポート'], true], 'japanese-text');
  var J_COLS = [['入力値', 150], ['NFKC', 120], ['素朴', 66], ['改良', 66], ['最終', 66], ['保存値', 110]];
  var jTab = tab(J('t'), J_COLS, J_IN.map(function (s) { return [s, '·', '·', '·', '·', '·']; }));
  var jPaint = RX.paint(J('pat t ctx trap klbl krow uni moral'));
  var jShow = function (a, upTo, pat, shown) {
    jPaint(a, J('t pat') + (shown ? ' ' + shown : ''));
    a.text(J('pat'), pat);
    setCol(a, J('t'), J_N, 1, upTo >= 2 ? J_NORM : null);
    setCol(a, J('t'), J_N, 2, upTo >= 1 ? J_R1.map(yn) : null);
    setCol(a, J('t'), J_N, 3, upTo >= 3 ? J_R2.map(yn) : null);
    setCol(a, J('t'), J_N, 4, upTo >= 4 ? J_R3.map(function (m) { return yn(!!m); }) : null);
    setCol(a, J('t'), J_N, 5, upTo >= 4 ? J_OUT : null);
    hot(a, J('t'), J_N, upTo === 1 ? J_R1.map(function (v) { return !v; }) : upTo === 3 ? J_R2.map(function (v) { return !v; }) : null);
  };

  S.push({
    level: 'pro', id: 'japanese-text', title: '日本語フォームデータの正規表現', pillar: '日本', file: 'postal.py',
    tag: '日本の顧客は郵便番号を全角でも半角でも、〒付きでもハイフンなしでも入力します。<b>まず正規化</b>し、それから小さく明示的なパターンでマッチさせます。',
    code: String.raw`import re, unicodedata
codes = ['150-0001', '〒150-0001',
         '１５０－０００１', '1500001',
         '150ー0001']
naive = r'\d{3}-\d{4}'
[re.fullmatch(naive, c) for c in codes]
re.fullmatch(r'\d+', '１５０')  # matches!
norm = [unicodedata.normalize('NFKC', c)
        for c in codes]
BETTER = r'〒?(\d{3})-?(\d{4})'
ZIP = r'〒?([0-9]{3})[-ー‐−]?([0-9]{4})'
for c in norm:
    m = re.fullmatch(ZIP, c)
    print(f'{m[1]}-{m[2]}')   # 150-0001
name = 'ミナト電機 サポート窓口'
re.findall(r'[ァ-ヶー]+', name)
# ['ミナト', 'サポート']`,
    html:
      I(J('pat'), X0, 16, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(J('t'), X0, 66, jTab, { w: 620, cls: 'card gray tregex-tab tregex-jt hidden' }) +
      I(J('ctx'), X0, 290, '<div class="hd">ミナト電機 · Web フォーム</div>同じ郵便番号を、実際の顧客が 5 通りに入力しています。 ' +
        'データベースには 1 つの形で保存したい: <b>150-0001</b>。', { w: 720, cls: 'card blue hidden' }) +
      I(J('trap'), X0, 290, '<div class="hd">落とし穴: Python 3 の \\d は Unicode</div><b>re.fullmatch(r\'\\d+\', \'１５０\')</b> はマッチします。 ' +
        'つまり \\d では全角数字がデータに入り込みます。0-9 だけのつもりなら [0-9] と書くか re.ASCII を付けます。', { w: 720, cls: 'card amber hidden' }) +
      I(J('klbl'), X0, 278, '会社名の中のカタカナ', { cls: 'label hidden' }) +
      RX.row(J('krow'), X0, 300, J_KT, { cw: 24, cls: 'jp' }) +
      I(J('uni'), 380, 280, '<div class="hd">文字種の範囲</div>カタカナ [ァ-ヶー]、ひらがな [ぁ-ゖ]。 ' +
        'Python の re には \\p{...} がありません。サードパーティの regex モジュールなら \\p{Katakana} や \\p{Han} が使えます。', { w: 380, cls: 'card green hidden' }) +
      RX.moral(J('moral'), 404, 'まず正規化(NFKC)、次に小さく明示的なパターン'),
    steps: [
      { line: [1, 2, 3], say: '架空の電機メーカー、ミナト電機は Web フォームで郵便番号を集めています。顧客は同じ番号を 5 通りに入力します。', run: function (a) {
        jShow(a, 0, 'fullmatch', J('ctx'));
      }, wait: 4000 },
      { line: [4, 5], say: '素朴なパターン <code>\\d{3}-\\d{4}</code> と fullmatch では、最初の 1 つしか通りません。〒、全角ハイフン、ハイフンなしはすべて失敗します。', run: function (a) {
        jShow(a, 1, RX.pyre(J_NAIVE));
      }, wait: 4200 },
      { line: [6], say: '落とし穴: Python 3 の <code>\\d</code> は、全角の １５０ を含む<b>あらゆる</b> Unicode の数字にマッチします。気を付けないと、全角と半角の混ざった数字がデータベースに入ります。', run: function (a) {
        jShow(a, 1, RX.pyre(J_NAIVE), J('trap'));
      }, wait: 4200 },
      { line: [7, 8], say: '<b>NFKC 正規化</b>は、全角数字と全角ハイフンを通常の ASCII に変えます。〒 と長音記号 ー はそのまま残ります。', run: function (a) {
        jShow(a, 2, 'unicodedata.normalize(\'NFKC\', c)');
      }, wait: 4400 },
      { line: [9], say: '正規化したテキストに対し、〒 とハイフンを省略可能にすると 5 つ中 4 つが通ります。最後の 1 つは、ダッシュに見えるカタカナの長音記号 ー を使っていました。', run: function (a) {
        jShow(a, 3, RX.pyre(J_BETTER));
      }, wait: 4600 },
      { line: [10, 11, 12, 13], say: '最終パターンはダッシュに似た文字も受け入れ、<code>[0-9]</code> で明示的に書きます。すべての行が通り、グループから 1 つのきれいな形 150-0001 を組み立て直せます。', run: function (a) {
        jShow(a, 4, RX.pyre(J_ZIP));
      }, wait: 4600 },
      { line: [14, 15, 16], say: 'Unicode の範囲で文字種を選べます。<code>[ァ-ヶー]+</code> は会社名の中のカタカナの並びを見つけます。', run: function (a) {
        jShow(a, 4, RX.pyre(J_KRE), J('klbl krow'));
        RX.mark(a, J('krow'), Array.from(J_KT).length, RX.spans(J_KM));
      }, wait: 3800 },
      { line: [15], say: 'Python の組み込み re には <code>\\p{Katakana}</code> がありません。範囲を使うか、文字種のクラスが必要ならサードパーティの <code>regex</code> モジュールを使います。', run: function (a) {
        jShow(a, 4, RX.pyre(J_KRE), J('klbl krow uni'));
        RX.mark(a, J('krow'), Array.from(J_KT).length, RX.spans(J_KM));
      }, wait: 4200 },
      { say: '日本語の入力には、どのパターンよりも先に正規化の手順が必要です。そのうえでパターンは小さく明示的に保ちます。', run: function (a) {
        jShow(a, 4, RX.pyre(J_ZIP), J('moral'));
        RX.mark(a, J('krow'), Array.from(J_KT).length, []);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Validation trade-offs ======================= */
  var V = RX.pre('tregex-v-');
  var V_IN = ['KT-204816', 'kt-204816', 'XKT-2048160', 'KT-20481', ' KT-204816 '];
  var V_N = V_IN.length;
  var V_LOOSE = /KT-\d{6}/, V_STRICT = /KT-[0-9]{6}/;
  var V_R1 = V_IN.map(function (s) { return V_LOOSE.test(s); });
  var V_R2 = V_IN.map(function (s) { return !!full(V_STRICT, s.trim().toUpperCase()); });
  var V_EMAIL = /[^@\s]+@[^@\s]+\.[^@\s]+/;
  var V_EIN = ['yui@example.jp', 'yui@@example.jp', 'yui example.jp', 'yui@localhost'];
  var V_ER = V_EIN.map(function (s) { return !!full(V_EMAIL, s); });
  var V_D = '2026-02-30';
  var V_DM = !!full(/\d{4}-\d{2}-\d{2}/, V_D);
  var V_DAYS = new Date(2026, 2, 0).getDate();
  var V_DOK = Number(V_D.slice(8)) <= V_DAYS;
  RX.same([V_R1, V_R2, V_ER, V_DM, V_DAYS, V_DOK],
    [[true, false, true, false, true], [true, true, false, false, true], [true, false, false, false], true, 28, false], 'validation-tradeoffs');
  var vis = function (s) { return RX.esc(s).replace(/ /g, '<span class="tregex-dot">·</span>'); };
  var vTab = tab(V('t'), [['入力', 150], ['ゆるい', 80], ['厳密', 80]], V_IN.map(function (s) { return [vis(s), '·', '·']; }));
  var vPaint = RX.paint(V('pat t ctx why email date parse tests moral'));
  var vShow = function (a, upTo, pat, shown) {
    vPaint(a, V('t pat') + (shown ? ' ' + shown : ''));
    a.text(V('pat'), pat);
    setCol(a, V('t'), V_N, 1, upTo >= 1 ? V_R1.map(yn) : null);
    setCol(a, V('t'), V_N, 2, upTo >= 2 ? V_R2.map(yn) : null);
    hot(a, V('t'), V_N, upTo === 1 ? [false, false, true, false, false] : null);
  };

  S.push({
    level: 'pro', id: 'validation-tradeoffs', title: '受託案件での入力チェックのトレードオフ', pillar: '判断', file: 'validate.py',
    tag: '<b>見つける</b>パターンと<b>検証する</b>パターンは別物です。固定し、入力を正規化し、パーサーや本物のチェックの方が向いている場面を見極めます。',
    code: String.raw`import re
from datetime import datetime
ids = ['KT-204816', 'kt-204816',
       'XKT-2048160', 'KT-20481',
       ' KT-204816 ']
def loose(s):                 # a bug
    return re.search(r'KT-\d{6}', s)
def strict(s):
    s = s.strip().upper()
    return re.fullmatch(r'KT-[0-9]{6}', s)
EMAIL = r'[^@\s]+@[^@\s]+\.[^@\s]+'
re.fullmatch(EMAIL, 'yui@example.jp')
d = '2026-02-30'
re.fullmatch(r'\d{4}-\d{2}-\d{2}', d)  # ok
datetime.strptime(d, '%Y-%m-%d')
# ValueError: no 30 February
# keep good and bad examples as tests`,
    html:
      I(V('pat'), 450, 16, '', { cls: 'chip big purple tregex-pat hidden' }) +
      I(V('t'), X0, 16, vTab, { w: 360, cls: 'card gray tregex-tab hidden' }) +
      I(V('ctx'), 450, 70, '<div class="hd">Kumo Travel · 予約フォーム</div>顧客の説明では、注文 ID は <b>KT-</b> と 6 桁の数字です。 ' +
        'サポート担当がメールから貼り付けるので、空白や小文字も来ると考えます。', { w: 310, cls: 'card blue hidden' }) +
      I(V('why'), 450, 70, '<div class="hd">なぜバグ?</div><b>re.search</b> はパターンを<b>どこでも</b>見つけるので、XKT-2048160 は正しそうな ID を含んでいることになります。 ' +
        '検証には strip() と upper() の後の <b>re.fullmatch</b> が必要です。', { w: 310, cls: 'card red hidden' }) +
      I(V('email'), X0, 222, '<div class="hd">メールはゆるく</div>' +
        V_EIN.map(function (s, k) { return '<div class="field tregex-tight"><i>' + s + '</i><b>' + yn(V_ER[k]) + '</b></div>'; }).join(''),
        { w: 350, cls: 'card purple hidden' }) +
      I(V('date'), 410, 222, '<div class="hd">形は意味ではない</div>' +
        '<div class="field"><i>regex ' + V_D + '</i><b>' + yn(V_DM) + '</b></div>' +
        '<div class="field"><i>strptime ' + V_D + '</i><b>' + yn(V_DOK) + '</b></div>' +
        '<div class="tregex-small">2026 年 2 月は ' + V_DAYS + ' 日まで。正規表現は数字を、datetime はカレンダーを確かめます。</div>', { w: 350, cls: 'card amber hidden' }) +
      I(V('parse'), 450, 70, '<div class="hd">代わりにパーサーを</div>' +
        '<div class="field"><i>HTML</i><b>html.parser</b></div><div class="field"><i>JSON</i><b>json</b></div>' +
        '<div class="field"><i>CSV</i><b>csv</b></div><div class="field"><i>日付</i><b>datetime</b></div>', { w: 310, cls: 'card green hidden' }) +
      I(V('tests'), X0, 222, '<div class="hd">テストで固める</div>この表の例は良いものも悪いものもすべて、テストの一覧(例: pytest.mark.parametrize)に残します。 ' +
        '後で誰かがパターンを「改善」したとき、何が変わったかをテストが正確に示します。', { w: 720, cls: 'card blue hidden' }) +
      RX.moral(V('moral'), 400, 'fullmatch で検証 · まず正規化 · 意味は本物のコードで確かめる'),
    steps: [
      { line: [2, 3, 4], say: '架空の顧客 Kumo Travel は、予約フォームで注文 ID(KT- と 6 桁の数字)をチェックしたいと考えています。現実的な入力が 5 つあります。', run: function (a) {
        vShow(a, 0, 'KT- + 6 桁', V('ctx'));
      }, wait: 3800 },
      { line: [5, 6], say: '最初の版は <code>re.search</code> を使っています。7 桁で余分な X も付いた XKT-2048160 を受け入れてしまいます。レビューをすり抜けた本物のバグです。', run: function (a) {
        vShow(a, 1, RX.pyre(V_LOOSE), V('ctx'));
      }, wait: 4200 },
      { line: [6], say: '<code>search</code> は文字列の<b>どこでも</b>探すので、正しい ID を<b>含む</b>テキストなら何でも通ります。検証は値全体を覆う必要があります。', run: function (a) {
        vShow(a, 1, RX.pyre(V_LOOSE), V('why'));
      }, wait: 4000 },
      { line: [7, 8, 9], say: '修正: 空白を除き、大文字にしてから <code>fullmatch</code>。空白付きで貼り付けた ID と小文字の ID は通り、間違った 2 つの ID は失敗します。', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('why'));
      }, wait: 4200 },
      { line: [10, 11], say: 'メールでは、規格全体を正規表現で書こうとしないこと。大まかな形を確かめ、確認メールを送ります。それが唯一の本当の証拠です。', run: function (a) {
        vShow(a, 2, RX.pyre(V_EMAIL), V('why email'));
      }, wait: 4200 },
      { line: [12, 13, 14, 15], say: '正規表現が確かめるのは<b>形</b>で、<b>意味</b>ではありません。2026-02-30 は数字の形は正しいのに、datetime は拒否します。2026 年 2 月は ' + V_DAYS + ' 日までです。', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('why email date'));
      }, wait: 4400 },
      { line: [14], say: '構造のある形式には、どんなパターンよりパーサーが安全です。html.parser、json、csv、datetime が端のケースを処理してくれます。', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('parse email date'));
      }, wait: 4000 },
      { line: [16], say: '例はすべてテストにします。後でパターンが変わったとき、何がマッチし始め、何がマッチしなくなったかをテストが示します。', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('parse tests'));
      }, wait: 4000 },
      { say: '検証は fullmatch で固定し、まず正規化し、意味は本物のコードに確かめさせます。', run: function (a) {
        vShow(a, 2, RX.pyre(V_STRICT), V('parse moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'log-parsing': {
      facts: [
        ['re.compile', 'ループの外で一度コンパイルする。モジュールも最近のパターンをキャッシュするが、明示した方が分かりやすい'],
        ['groupdict()', '名前付きグループ → 行ごとの辞書。csv、JSON、pandas にそのまま渡せる'],
        ['マッチしなかった行', 'パターンに失敗した行を数え、サンプルを見る。形式の変更はまずここに現れる'],
        ['構造化ログ', '自分のサービスなら JSON でログを出せば、後で誰も正規表現を書かずに済む']
      ],
      pitfalls: [
        '項目の間に <code>.*</code> を使うこと。パスに空白があると次の項目まで飲み込むことがあります。',
        '未解析の行を黙って捨て、新しいログ形式がトラフィックの減少に見えてしまうこと。',
        '空白や境界なしの <code>5\\d\\d</code> でステータスコードを探し、1503 ms のような数にもマッチすること。',
        'ログの一部を証拠として扱うこと。動く前にメトリクスで手がかりを確かめます。'
      ],
      uses: [
        'インシデントの切り分け: どのエンドポイントか、どのステータスか、いつからか。',
        'Web サーバーやアプリのログを、ポストモーテム用の表にする。',
        'パーサーが名前付きグループの正規表現になっているログパイプライン(例: Fluent Bit の regex パーサー)。'
      ],
      interview: [
        { q: 'Python でアクセスログをどう解析しますか?', a: '項目ごとに名前付きグループを 1 つ持つパターンをコンパイルし、各行に match() を呼び、groupdict() の結果を集め、マッチしなかった行の数も数えます。' },
        { q: 'マッチしなかった行を数えるのはなぜですか?', a: '形式の変更、途中で切れた行、攻撃が分かるからです。数えなければ、欠けたデータが普通のデータに見えてしまいます。' }
      ]
    },
    'japanese-text': {
      facts: [
        ['NFKC', '<code>unicodedata.normalize(\'NFKC\', s)</code> は全角の ASCII を半角に、半角カタカナを全角に変える'],
        ['Python 3 の \\d', 'str のパターンでは任意の Unicode の 10 進数字にマッチ。0-9 だけなら [0-9] か re.ASCII'],
        ['似た文字', 'ー(長音記号)、‐(ハイフン)、−(マイナス)、-(ハイフンマイナス)はすべて別の文字'],
        ['文字種のクラス', '組み込みの re: [ァ-ヶー] のような範囲。サードパーティの regex モジュール: \\p{Katakana}、\\p{Han}']
      ],
      pitfalls: [
        '正規化の前に検証し、全角の番号を拒否したり、\\d を使って全角のまま保存したりすること。',
        'NFKC ですべてのダッシュが直ると思い込むこと。ー はダッシュではなく文字(長音記号)なので残ります。',
        '日本語のテキストに \\b を使うこと。空白がないので単語の端が見つかりません。単語には MeCab や Sudachi のような形態素解析器を使います。',
        '名前や住所を何も考えずに正規化すること。NFKC は人が大事にしている文字を変えることがあるので、元の値も残します。'
      ],
      uses: [
        '日本語の Web フォームから届く郵便番号・電話番号・会員番号をきれいにする。',
        'カタログの文章からカタカナの商品名を取り出す。',
        'フリガナ(名前の読み)のような、かなだけの欄をチェックする。'
      ],
      interview: [
        { q: '日本語のフォームに "１５０－０００１" が届きました。どう検証しますか?', a: 'NFKC で正規化して "150-0001" にし、<code>〒?([0-9]{3})-?([0-9]{4})</code> のような明示的なパターンで fullmatch して、グループから組み立てた正規の形で保存します。' },
        { q: '\\d が予想外の入力を受け入れることがあるのはなぜですか?', a: 'Python 3 の str のパターンでは、\\d が全角数字などあらゆる Unicode の 10 進数字にマッチするからです。[0-9] か re.ASCII フラグを使います。' }
      ]
    },
    'validation-tradeoffs': {
      facts: [
        ['search と fullmatch', 'search はどこかでマッチを見つける。fullmatch は文字列全体を求める'],
        ['$ vs \\Z', '$ は末尾の改行の直前にもマッチする。fullmatch と \\Z はしない'],
        ['形と意味', '正規表現が確かめるのは文字。日付、チェックディジット、存在の確認には本物のコードが要る'],
        ['テストの一覧', 'パラメータ化したテストの良い例・悪い例が、パターンの意味を記録する']
      ],
      pitfalls: [
        'search や match で検証し、文字列の終わりを忘れること。',
        '本物のアドレスを拒否する巨大なメール用正規表現を書くこと。',
        '日付を正規表現だけでチェックし、2026-02-30 が入り込むこと。',
        'ブラウザーだけで検証すること。サーバーでも必ず同じチェックを繰り返します。'
      ],
      uses: [
        'ID、コード、電話番号のフォーム入力チェック。',
        'データがデータベースに届く前の、API の境界での入力チェック。',
        'ETL ジョブで不正な値に印を付けるデータ品質ルール。'
      ],
      interview: [
        { q: 're.search が検証に向かないのはなぜですか?', a: 'パターンがどこかに現れれば成功するので、"XKT-2048160" が KT-\\d{6} のチェックを通ります。値全体が合う必要がある re.fullmatch を使います。' },
        { q: '実務でメールアドレスをどう検証しますか?', a: 'ゆるい形のチェック(何か@何か.何か)の後に確認メールを送ります。アドレスが使えることを証明できるのは配信だけです。' }
      ]
    }
  });
})();
