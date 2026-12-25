/* Semiconductors & Electronics track — Foundations (level 'core'): the five business models, the flow from
 * design to board, and why yield rules cost (dies per wafer × yield, checked below).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * SEMI.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * window.SEMI holds small helpers shared by every level file of this track (classes smc-*, CSS in core.css).
 * People, companies and figures are fictional examples (Kitsune Logic, Hoshi Foundry, Minami Test & Pack and
 * Aozora Devices are not real companies); prices are example prices. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  /* a tiny deterministic random generator, so every wafer picture is the same on every visit */
  var lcg = function (seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  var SEMI = window.SEMI = {
    TONES: TONES,
    /* at('full line', 'full line') -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, id) { return '<div class="smc-li' + (id ? ' hidden" id="' + id : '') + '">' + html + '</div>'; },
    field: function (label, value, id) {
      return '<div class="field' + (id ? ' hidden" id="' + id : '') + '"><i>' + label + '</i><b>' + value + '</b></div>';
    },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw) {
      return '<div class="smc-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="smc-btr"><i class="smc-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    pct: function (v, max) { return (Math.round(v / max * 1000) / 10) + '%'; },
    num: function (n) { return n.toLocaleString('en-US'); },
    usd: function (n, dp) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 }); },
    chips: function (list) {
      return '<div class="smc-chips">' + list.map(function (c) { return '<span class="chip ' + c[1] + '">' + c[0] + '</span>'; }).join('') + '</div>';
    },
    /* a wafer as SVG: full dies (smc-df), partial edge dies (smc-de), bad dies (smc-db), defect dots (smc-dt).
       o.dots: random defects (dies under a dot turn bad); o.bad(nx, ny, rnd): a pattern (nx, ny in -1..1).
       Wrapper classes show the stages: smc-w-done (dies printed), smc-w-edge, smc-w-def, smc-w-probe.
       Returns { svg, gross, bad }; the picture is an illustration, not the real die count of a lesson. */
    wafer: function (size, cell, o) {
      o = o || {};
      var c = size / 2, r = size / 2 - 3, rnd = lcg(o.seed || 7), m = Math.ceil(r / cell);
      var pts = [];
      for (var d = 0; d < (o.dots || 0); d++) {
        var x, y;
        do { x = (rnd() * 2 - 1) * r; y = (rnd() * 2 - 1) * r; } while (x * x + y * y > (r - 6) * (r - 6));
        pts.push([c + x, c + y]);
      }
      var rects = '', gross = 0, bad = 0;
      for (var i = -m; i < m; i++) {
        for (var j = -m; j < m; j++) {
          var x0 = c + i * cell, y0 = c + j * cell, inside = 0;
          [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p) {
            var dx = x0 + p[0] * cell - c, dy = y0 + p[1] * cell - c;
            if (dx * dx + dy * dy <= r * r) inside++;
          });
          if (!inside) continue;
          var cls = inside === 4 ? 'smc-df' : 'smc-de';
          if (inside === 4) {
            gross++;
            var nx = (x0 + cell / 2 - c) / r, ny = (y0 + cell / 2 - c) / r;
            var hit = pts.some(function (p) { return p[0] >= x0 && p[0] < x0 + cell && p[1] >= y0 && p[1] < y0 + cell; });
            if (hit || (o.bad && o.bad(nx, ny, rnd))) { cls += ' smc-db'; bad++; }
          }
          rects += '<rect class="' + cls + '" x="' + (x0 + 1) + '" y="' + (y0 + 1) + '" width="' + (cell - 2) + '" height="' + (cell - 2) + '" rx="1.5"/>';
        }
      }
      var dots = pts.map(function (p) { return '<circle class="smc-dt" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2"/>'; }).join('');
      var s = '<svg class="smc-wafer" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-hidden="true">' +
        '<defs><clipPath id="' + (o.clip || 'smc-clip') + '"><circle cx="' + c + '" cy="' + c + '" r="' + r + '"/></clipPath></defs>' +
        '<circle class="smc-wc" cx="' + c + '" cy="' + c + '" r="' + r + '"/>' +
        '<g clip-path="url(#' + (o.clip || 'smc-clip') + ')">' + rects + '</g>' + dots +
        '<circle class="smc-notch" cx="' + c + '" cy="' + (size - 3) + '" r="5"/></svg>';
      return { svg: s, gross: gross, bad: bad };
    }
  };
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, usd = SEMI.usd;

  var S = [];

  /* ======================= 1. Who Makes a Chip: Five Business Models ======================= */
  var bmL = [
    '# チップを作るのは誰か',
    'Kitsune Logic はカメラ用チップを売っているが、工場を持たない',
    '',
    '# 5 つのビジネスモデル',
    '- ファブレス：チップを設計して売る。ファブは持たない（Kitsune Logic）',
    '- EDA / IP ベンダー：設計ソフトとライセンス用の回路ブロックを売る',
    '- ファウンドリ：他社のためにウェーハを作る（Hoshi Foundry）',
    '- OSAT：チップをテストしてパッケージする（Minami Test & Pack）',
    '- IDM：すべて自社で行う（Aozora Devices）',
    '',
    '# お金の流れ（チップ 1 個を $20 で販売、例）',
    '- ファウンドリからのウェーハ：$6',
    '- テストとパッケージ：$2',
    '- EDA と IP のロイヤルティ：$1',
    '- Kitsune の粗利は $11（55%）',
    '',
    '# なぜチェーンを分けるのか？',
    '- 最先端のファブには数百億ドルかかる',
    '- ファブレス企業はその分を設計に投じる',
    '- IDM は自社の工程を握る：メモリ、パワー、アナログに多い'
  ];
  var bmAt = SEMI.finder(bmL, 'semi-business-models');
  var PRICE = 20, WAFER = 6, TESTPK = 2, ROY = 1, KEEP = PRICE - WAFER - TESTPK - ROY;
  if (KEEP !== 11 || Math.round(KEEP / PRICE * 100) !== 55) throw new Error('semi-business-models: data drifted');
  var BM = [
    ['EDA / IP', '設計ツールとライセンス回路', 'purple'],
    ['ファブレス', 'Kitsune Logic · 設計', 'blue'],
    ['ファウンドリ', 'Hoshi Foundry · ウェーハ', 'green'],
    ['OSAT', 'Minami Test &amp; Pack', 'amber'],
    ['顧客', 'カメラメーカー', 'gray']
  ];
  var BMX = function (k) { return 10 + k * 158; };
  var bmNodes = BM.map(function (b, k) {
    return I('smc1-bm-n' + k, BMX(k), 34, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', { w: 140, h: 70, cls: 'card smc-node ' + b[2] + ' hidden' });
  }).join('');
  var bmWires = svg([0, 1, 2, 3].map(function (k) {
    return wire('smc1-bm-w' + k, 'M' + (BMX(k) + 142) + ' 69 L' + (BMX(k + 1) - 2) + ' 69', {});
  }).join(''));
  var MONEY = [['smc-k1', 'ウェーハ（ファウンドリ）', WAFER], ['smc-k2', 'テスト + パッケージ（OSAT）', TESTPK], ['smc-k3', 'EDA + IP ロイヤルティ', ROY], ['smc-k4', 'Kitsune の粗利', KEEP]];
  S.push({
    level: 'core', id: 'semi-business-models', title: 'チップを作るのは誰か：5 つのビジネスモデル', pillar: 'ビジネス', file: 'business-models.md',
    tag: '1 つのチップは複数の企業を通ります。<b>ファブレス</b>の設計会社、<b>ファウンドリ</b>、<b>OSAT</b>、ツールベンダー、あるいはすべてを行う 1 社の <b>IDM</b> です。',
    code: bmL.join('\n'),
    html:
      bmWires + bmNodes +
      I('smc1-bm-idm', BMX(1), 124, hd('IDM · Aozora Devices') + '<div class="smc-txt">設計、製造、テスト、パッケージを 1 社の中で行います。メモリ、パワー半導体、アナログに多い形です。</div>',
        { w: 456, cls: 'card red hidden' }) +
      I('smc1-bm-money', 20, 130, hd('KL-7 チップ 1 個を $20 で販売（例）') +
        '<div class="smc-stack">' + MONEY.map(function (m, k) { return '<i class="' + m[0] + '" id="smc1-bm-s' + k + '"></i>'; }).join('') + '</div>' +
        MONEY.map(function (m, k) {
          return '<div class="field hidden" id="smc1-bm-r' + k + '"><i><span class="smc-key ' + m[0] + '"></span>' + m[1] + '</i><b>' + usd(m[2]) + '</b></div>';
        }).join(''),
        { w: 430, cls: 'card gray hidden' }) +
      I('smc1-bm-why', 470, 130, hd('なぜチェーンを分けるのか？') +
        li('最先端のファブには<b>数百億</b>ドルかかります。') +
        li('ファブレス企業はその分を<b>設計</b>に使います。') +
        li('IDM は<b>工程の管理</b>を自社に残します：メモリ、パワー、アナログ。'),
        { w: 310, cls: 'card purple hidden' }) +
      moral('smc1-bm-moral', '誰が設計し、誰が作り、誰がパッケージし、誰が利益を得るかを知る'),
    steps: [
      { line: bmAt('# チップを作るのは誰か', 'Kitsune Logic はカメラ用チップを売っているが、工場を持たない'),
        say: '架空のチップ企業 Kitsune Logic は、<b>カメラメーカー</b>に画像処理チップを売っています。それなのに工場を 1 つも持っていません。',
        run: function (a) { a.show('smc1-bm-n1 smc1-bm-n4'); }, wait: 3400 },
      { line: bmAt('# 5 つのビジネスモデル', '- ファブレス：チップを設計して売る。ファブは持たない（Kitsune Logic）'),
        say: 'つまり Kitsune は<b>ファブレス</b>です。チップを設計し、販売し、顧客を支援しますが、製造は他社にお金を払って任せます。',
        run: function (a) { a.flash('smc1-bm-n1'); a.add('smc1-bm-n1', 'smc-on'); }, wait: 3600 },
      { line: bmAt('- EDA / IP ベンダー：設計ソフトとライセンス用の回路ブロックを売る'),
        say: '設計には <b>EDA</b> ソフト（電子設計自動化）と、プロセッサコアなどのライセンス用 <b>IP</b> ブロックが必要で、ベンダーから購入します。',
        run: function (a) { a.rm('smc1-bm-n1', 'smc-on'); a.show('smc1-bm-n0'); a.draw('smc1-bm-w0'); a.send('smc1-bm-n0', 'smc1-bm-n1', 'ツール'); }, wait: 3800 },
      { line: bmAt('- ファウンドリ：他社のためにウェーハを作る（Hoshi Foundry）'),
        say: '完成したレイアウトは<b>ファウンドリ</b>の Hoshi Foundry に渡ります。ファウンドリは同じ製造ラインで多くの顧客のウェーハを作ります。',
        run: function (a) { a.show('smc1-bm-n2'); a.draw('smc1-bm-w1'); a.send('smc1-bm-n1', 'smc1-bm-n2', 'レイアウト'); }, wait: 3800 },
      { line: bmAt('- OSAT：チップをテストしてパッケージする（Minami Test & Pack）'),
        say: '<b>OSAT</b>（半導体の後工程受託会社）がウェーハを切断し、チップをパッケージし、出荷前にテストします。',
        run: function (a) {
          a.show('smc1-bm-n3'); a.draw('smc1-bm-w2 smc1-bm-w3'); a.send('smc1-bm-n2', 'smc1-bm-n3', 'ウェーハ');
          a.later(800, function () { a.send('smc1-bm-n3', 'smc1-bm-n4', 'チップ', 'ok'); });
        }, wait: 4000 },
      { line: bmAt('- IDM：すべて自社で行う（Aozora Devices）'),
        say: 'Aozora Devices のような <b>IDM</b>（垂直統合型デバイスメーカー）は、設計、製造、テスト、パッケージを自社で行います。メモリやパワー半導体によく見られる形です。',
        run: function (a) { a.show('smc1-bm-idm'); }, wait: 4000 },
      { line: bmAt('# お金の流れ（チップ 1 個を $20 で販売、例）', '- ファウンドリからのウェーハ：$6', '- テストとパッケージ：$2', '- EDA と IP のロイヤルティ：$1', '- Kitsune の粗利は $11（55%）'),
        say: '<b>$20</b> のチップ 1 個を追ってみます。$6 はウェーハの取り分、$2 はテストとパッケージ、$1 はロイヤルティです。Kitsune には <b>$11</b>、粗利 55% が残り、これで設計費をまかないます。',
        run: function (a) {
          a.hide('smc1-bm-idm'); a.show('smc1-bm-money');
          MONEY.forEach(function (m, k) {
            a.later(250 * k, function () { a.show('smc1-bm-r' + k); a.css('smc1-bm-s' + k, 'width', (m[2] / PRICE * 100) + '%'); });
          });
        }, wait: 4600 },
      { line: bmAt('# なぜチェーンを分けるのか？', '- 最先端のファブには数百億ドルかかる', '- ファブレス企業はその分を設計に投じる', '- IDM は自社の工程を握る：メモリ、パワー、アナログに多い'),
        say: 'なぜ仕事を分けるのでしょう？ 最先端のファブには<b>数百億ドル</b>かかります。1 つのファブを多くの設計会社で共有すれば、そのコストを分け合えます。',
        run: function (a) { a.show('smc1-bm-why'); }, wait: 4000 },
      { say: '誰が<b>設計し</b>、誰が<b>作り</b>、誰が<b>パッケージし</b>、誰が利益を得るかを知りましょう。',
        run: function (a) { a.show('smc1-bm-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. From Design to Board ======================= */
  var flL = [
    '# 設計からボードまで',
    'Kitsune の画像処理チップ KL-7 を、構想から製品まで追う',
    '',
    '# 1. 設計（約 18 か月、例）',
    '- 仕様 → RTL コード → 検証 → 物理レイアウト',
    '- 成果物：レイアウトファイルとフォトマスク一式',
    '',
    '# 2. ウェーハ製造 · 前工程（多くは 2〜4 か月）',
    '- 300 mm のシリコンウェーハ上にトランジスタと配線を作る',
    '- 数百の工程：成膜、パターン形成、エッチングを層ごとに繰り返す',
    '',
    '# 3. ウェーハテスト（プローブ）',
    '- すべてのダイをウェーハ上でテストし、不良ダイに印を付ける',
    '',
    '# 4. 後工程：パッケージと最終テスト',
    '- ウェーハを切断し、良品ダイを搭載し、接続し、封止する',
    '- 再びテストし、リールかトレイで出荷する',
    '',
    '# 5. ボードと製品（EMS）',
    '- EMS 企業がチップをボードにはんだ付けする',
    '- ボードが顧客のカメラに組み込まれる',
    '',
    '# 重要用語',
    '- ダイ、ウェーハ、前工程、後工程、プローブ、パッケージ、EMS'
  ];
  var flAt = SEMI.finder(flL, 'semi-flow');
  var STN = [['設計', 'blue'], ['ウェーハ製造', 'green'], ['ウェーハテスト', 'amber'], ['後工程', 'purple'], ['ボード · EMS', 'gray']];
  var FLW = SEMI.wafer(220, 22, { seed: 11, bad: function (nx, ny, rnd) { return rnd() < 0.1; }, clip: 'smc1-fl-clip' });
  if (FLW.gross !== 52 || FLW.bad !== 6) throw new Error('semi-flow: wafer picture drifted');
  var stnNodes = STN.map(function (s, k) {
    return I('smc1-fl-s' + k, BMX(k), 22, '<small>' + (k + 1) + '</small><b>' + s[0] + '</b>', { w: 140, cls: 'card smc-stn ' + s[1] + ' hidden' });
  }).join('');
  var stnWires = svg([0, 1, 2, 3].map(function (k) {
    return wire('smc1-fl-w' + k, 'M' + (BMX(k) + 142) + ' 48 L' + (BMX(k + 1) - 2) + ' 48', {});
  }).join(''));
  /* a stylised layout: coloured polygons on a die */
  var LAY = '<svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">' +
    '<rect class="smc-lay-bg" x="2" y="2" width="196" height="196" rx="6"/>' +
    [[20, 20, 70, 60, 'b'], [110, 20, 70, 30, 'g'], [110, 60, 70, 30, 'g'], [20, 100, 160, 22, 'p'], [20, 132, 50, 48, 'a'], [80, 132, 100, 48, 'b']].map(function (r) {
      return '<rect class="smc-lay-' + r[4] + '" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="3"/>';
    }).join('') +
    [30, 50, 70].map(function (x) { return '<path class="smc-lay-ln" d="M' + x + ' 82 L' + x + ' 100"/>'; }).join('') +
    '<path class="smc-lay-ln" d="M145 50 L145 60 M145 90 L145 100 M45 122 L45 132 M130 122 L130 132"/></svg>';
  S.push({
    level: 'core', id: 'semi-flow', title: '設計からボードまで', pillar: 'バリューチェーン', file: 'design-to-board.md',
    tag: 'チップは<b>設計</b>され、<b>前工程</b>でウェーハ上に作られ、<b>後工程</b>で切断とパッケージを経て、ボードにはんだ付けされます。',
    code: flL.join('\n'),
    html:
      stnWires + stnNodes +
      I('smc1-fl-lay', 110, 140, LAY, { w: 200, h: 200, cls: 'hidden' }) +
      I('smc1-fl-mask', 300, 160, '<i></i><i></i><i></i><span>マスク</span>', { w: 110, h: 140, cls: 'smc-masks hidden' }) +
      I('smc1-fl-waf', 100, 130, FLW.svg, { w: 220, h: 220, cls: 'smc-wf hidden' }) +
      I('smc1-fl-pkg', 130, 150, '<div class="smc-pkg"><i></i></div><span class="chip green smc-pass hidden" id="smc1-fl-pass">PASS</span>', { w: 160, h: 200, cls: 'hidden' }) +
      I('smc1-fl-brd', 40, 140, '<div class="smc-board"><i class="smc-bp"></i><i class="smc-c1"></i><i class="smc-c2"></i><i class="smc-c3"></i><i class="smc-c4"></i><span>カメラ基板</span></div>', { w: 340, h: 200, cls: 'hidden' }) +
      I('smc1-fl-card', 440, 130, '', { w: 340, cls: 'card gray smc-detail hidden' }) +
      moral('smc1-fl-moral', '設計 → 前工程 → プローブ → 後工程 → ボード'),
    steps: [
      { line: flAt('# 設計からボードまで', 'Kitsune の画像処理チップ KL-7 を、構想から製品まで追う'),
        say: 'Kitsune の画像処理チップ <b>KL-7</b> を、構想から完成したカメラまで 5 つの段階で追ってみましょう。',
        run: function (a) {
          STN.forEach(function (s, k) { a.later(150 * k, function () { a.show('smc1-fl-s' + k); }); });
          a.later(700, function () { a.draw('smc1-fl-w0 smc1-fl-w1 smc1-fl-w2 smc1-fl-w3'); });
        }, wait: 3400 },
      { line: flAt('# 1. 設計（約 18 か月、例）', '- 仕様 → RTL コード → 検証 → 物理レイアウト'),
        say: 'エンジニアはチップを <b>RTL</b> コードで書き、何か月もシミュレーションで検証し、それを<b>物理レイアウト</b>、つまり各層の形に変換します。',
        run: function (a) {
          a.add('smc1-fl-s0', 'smc-on'); a.show('smc1-fl-lay smc1-fl-card'); tone(a, 'smc1-fl-card', 'blue');
          a.text('smc1-fl-card', hd('1 · 設計') + li('仕様 → RTL → 検証 → レイアウト') + li('新しいチップのコストの大半は<b>人件費と EDA ツール</b>です。'));
        }, wait: 4000 },
      { line: flAt('- 成果物：レイアウトファイルとフォトマスク一式'),
        say: 'レイアウトは<b>フォトマスク</b>一式になります。パターンを作る層ごとに 1 枚で、回路を焼き付けるための型紙のような役割です。',
        run: function (a) {
          a.show('smc1-fl-mask');
          a.text('smc1-fl-card', hd('1 · 設計') + li('仕様 → RTL → 検証 → レイアウト') + li('成果物：<b>レイアウトファイル</b> + <b>フォトマスク一式</b>'));
        }, wait: 3600 },
      { line: flAt('# 2. ウェーハ製造 · 前工程（多くは 2〜4 か月）', '- 300 mm のシリコンウェーハ上にトランジスタと配線を作る'),
        say: '<b>前工程</b>では、ファブが <b>300 mm</b> のシリコンウェーハ上にトランジスタと配線を作ります。1 枚のウェーハにチップが数百個並びます。',
        run: function (a) {
          a.rm('smc1-fl-s0', 'smc-on'); a.add('smc1-fl-s1', 'smc-on'); a.hide('smc1-fl-lay smc1-fl-mask'); a.show('smc1-fl-waf');
          tone(a, 'smc1-fl-card', 'green');
          a.text('smc1-fl-card', hd('2 · ウェーハ製造（前工程）') + li('300 mm シリコンウェーハ') + li('サイクルタイム：多くは <b>2〜4 か月</b>'));
        }, wait: 4000 },
      { line: flAt('- 数百の工程：成膜、パターン形成、エッチングを層ごとに繰り返す'),
        say: '数百の工程で膜を付け、パターンを焼き付け、エッチングします。これを<b>層ごとに</b>繰り返します。ウェーハ上のチップ 1 個分が<b>ダイ</b>です。',
        run: function (a) {
          a.add('smc1-fl-waf', 'smc-w-done');
          a.text('smc1-fl-card', hd('2 · ウェーハ製造（前工程）') + li('300 mm シリコンウェーハ') + li('成膜 → パターン形成 → エッチング → <b>繰り返し</b>') + li('結果：<b>ダイ</b>の格子'));
        }, wait: 4000 },
      { line: flAt('# 3. ウェーハテスト（プローブ）', '- すべてのダイをウェーハ上でテストし、不良ダイに印を付ける'),
        say: '<b>ウェーハテスト</b>では、プローブカードがすべてのダイに触れます。不良ダイには<b>印</b>が付くので、それをパッケージする費用はかかりません。',
        run: function (a) {
          a.rm('smc1-fl-s1', 'smc-on'); a.add('smc1-fl-s2', 'smc-on'); a.add('smc1-fl-waf', 'smc-w-probe');
          tone(a, 'smc1-fl-card', 'amber');
          a.text('smc1-fl-card', hd('3 · ウェーハテスト（プローブ）') + field('このウェーハのダイ数', FLW.gross) + field('不良の印', FLW.bad));
        }, wait: 4200 },
      { line: flAt('# 4. 後工程：パッケージと最終テスト', '- ウェーハを切断し、良品ダイを搭載し、接続し、封止する'),
        say: '<b>後工程</b>ではウェーハをダイに切り分け、良品ダイを<b>パッケージ</b>に搭載し、端子と接続して樹脂で封止します。',
        run: function (a) {
          a.rm('smc1-fl-s2', 'smc-on'); a.add('smc1-fl-s3', 'smc-on'); a.hide('smc1-fl-waf'); a.show('smc1-fl-pkg');
          tone(a, 'smc1-fl-card', 'purple');
          a.text('smc1-fl-card', hd('4 · 後工程') + li('切断 → 搭載 → 接続 → 封止') + li('多くは <b>OSAT</b> が担当'));
        }, wait: 4000 },
      { line: flAt('- 再びテストし、リールかトレイで出荷する'),
        say: 'パッケージした各チップを<b>もう一度</b>テストします。パッケージの工程で良品ダイが壊れることがあるからです。合格したチップはリールかトレイで出荷されます。',
        run: function (a) {
          a.show('smc1-fl-pass');
          a.text('smc1-fl-card', hd('4 · 後工程') + li('切断 → 搭載 → 接続 → 封止') + li('最終テスト → <b>リールかトレイ</b>'));
        }, wait: 3800 },
      { line: flAt('# 5. ボードと製品（EMS）', '- EMS 企業がチップをボードにはんだ付けする', '- ボードが顧客のカメラに組み込まれる'),
        say: '<b>EMS</b> 企業（電子機器受託製造サービス）が、チップをほかの部品とともに回路基板にはんだ付けします。基板はカメラに組み込まれます。',
        run: function (a) {
          a.rm('smc1-fl-s3', 'smc-on'); a.add('smc1-fl-s4', 'smc-on'); a.hide('smc1-fl-pkg'); a.show('smc1-fl-brd');
          tone(a, 'smc1-fl-card', 'gray');
          a.text('smc1-fl-card', hd('5 · ボード（EMS）') + li('チップ + メモリ + 部品を 1 枚の基板に') + li('基板 → <b>カメラ</b>'));
        }, wait: 4000 },
      { line: flAt('# 重要用語', '- ダイ、ウェーハ、前工程、後工程、プローブ、パッケージ、EMS'),
        say: '重要用語：<b>ウェーハ</b>と<b>ダイ</b>、<b>前工程</b>（製造）と<b>後工程</b>（パッケージ）、<b>プローブ</b>、<b>パッケージ</b>、<b>EMS</b>。',
        run: function (a) {
          a.rm('smc1-fl-s4', 'smc-on');
          a.text('smc1-fl-card', hd('重要用語') + SEMI.chips([['ウェーハ', 'green'], ['ダイ', 'green'], ['前工程', 'green'], ['プローブ', 'amber'], ['後工程', 'purple'], ['パッケージ', 'purple'], ['EMS', 'gray']]));
          a.show('smc1-fl-moral');
        }, wait: 3800 }
    ]
  });

  /* ======================= 3. Yield Rules Cost ======================= */
  var yrL = [
    '# 歩留まりがコストを決める',
    'Hoshi Foundry は 300 mm ウェーハ 1 枚に $10,000 を請求する（例）',
    '',
    '# ステップ 1 · ウェーハあたりのダイ数',
    '- KL-7 のダイ：10 × 10 mm = 100 mm²',
    '- DPW ≈ π·r²/S − π·d/√(2·S)',
    '- = 706.9 − 66.6 → 総ダイ数 640',
    '',
    '# ステップ 2 · 歩留まり',
    '- 欠陥密度 D0 = 1 cm² あたり 0.1',
    '- ポアソンモデル：Y = e^(−D0·A) = e^(−0.1) = 90.5%',
    '- 640 × 90.5% → 良品ダイ 579',
    '',
    '# ステップ 3 · 良品ダイ 1 個あたりのコスト',
    '- $10,000 ÷ 579 = $17.27',
    '- D0 が 0.5 に上がると：良品ダイ 388 → $25.77',
    '',
    '# 大きなダイは二重に不利',
    '- 400 mm² のダイ：総数 143、歩留まり 67.0% → 良品 95',
    '- $10,000 ÷ 95 = 良品ダイ 1 個あたり $105.26',
    '- 面積 4 倍で、コストは約 6 倍'
  ];
  var yrAt = SEMI.finder(yrL, 'semi-yield-cost');
  /* the worked example, computed here and checked: d = wafer diameter (mm), s = die area (mm²), d0 per cm² */
  var WPRICE = 10000, DIAM = 300;
  var dpwParts = function (s) { return [Math.PI * Math.pow(DIAM / 2, 2) / s, Math.PI * DIAM / Math.sqrt(2 * s)]; };
  var dpw = function (s) { var p = dpwParts(s); return Math.floor(p[0] - p[1]); };
  var yieldOf = function (s, d0) { return Math.exp(-d0 * s / 100); };
  var good = function (s, d0) { return Math.floor(dpw(s) * yieldOf(s, d0)); };
  var cpd = function (s, d0) { return Math.round(WPRICE / good(s, d0) * 100) / 100; };
  var P100 = dpwParts(100);
  var Y_A = yieldOf(100, 0.1), Y_C = yieldOf(400, 0.1);
  var CASES = [[100, 0.1], [100, 0.5], [400, 0.1]].map(function (c) { return { s: c[0], d0: c[1], gross: dpw(c[0]), good: good(c[0], c[1]), cost: cpd(c[0], c[1]) }; });
  if (P100[0].toFixed(1) !== '706.9' || P100[1].toFixed(1) !== '66.6' || CASES[0].gross !== 640 || (Y_A * 100).toFixed(1) !== '90.5' ||
      CASES[0].good !== 579 || CASES[0].cost !== 17.27 || CASES[1].good !== 388 || CASES[1].cost !== 25.77 ||
      CASES[2].gross !== 143 || (Y_C * 100).toFixed(1) !== '67.0' || CASES[2].good !== 95 || CASES[2].cost !== 105.26 ||
      Math.round(CASES[2].cost / CASES[0].cost) !== 6) throw new Error('semi-yield-cost: data drifted');
  var YW = SEMI.wafer(250, 25, { seed: 5, dots: 9, clip: 'smc1-yr-clip' });
  var CMAX = CASES[2].cost;
  var CLAB = ['100 mm² · D0 0.1', '100 mm² · D0 0.5', '400 mm² · D0 0.1'];
  S.push({
    level: 'core', id: 'semi-yield-cost', title: '歩留まりがコストを決める', pillar: '経済性', file: 'yield-cost.md',
    tag: 'チップ 1 個のコスト = ウェーハ価格 ÷ <b>良品ダイ数</b>。分母を決めるのはウェーハあたりのダイ数と<b>歩留まり</b>です。',
    code: yrL.join('\n'),
    html:
      I('smc1-yr-waf', 30, 40, YW.svg, { w: 250, h: 250, cls: 'smc-wf hidden' }) +
      I('smc1-yr-wl', 30, 300, '', { w: 250, cls: 'smc-cap smc-center hidden' }) +
      I('smc1-yr-calc', 310, 24, hd('300 mm ウェーハ 1 枚の KL-7') +
        field('ウェーハ価格（例）', usd(WPRICE)) +
        field('ダイサイズ', '10 × 10 mm = 100 mm²', 'smc1-yr-f1') +
        field('総ダイ数（706.9 − 66.6）', CASES[0].gross, 'smc1-yr-f2') +
        field('D0 = 0.1 / cm² での歩留まり', (Y_A * 100).toFixed(1) + '%', 'smc1-yr-f3') +
        field('良品ダイ', CASES[0].good, 'smc1-yr-f4') +
        field('良品ダイ 1 個のコスト', usd(CASES[0].cost, 2), 'smc1-yr-f5'),
        { w: 470, cls: 'card blue hidden' }) +
      I('smc1-yr-cmp', 310, 262, hd('良品ダイ 1 個のコスト') +
        CASES.map(function (c, k) { return '<div class="hidden" id="smc1-yr-c' + k + '">' + SEMI.bar('smc1-yr-b' + k, CLAB[k], ['green', 'amber', 'red'][k], 140) + '</div>'; }).join(''),
        { w: 470, cls: 'card gray hidden' }) +
      moral('smc1-yr-moral', '欠陥が少なくダイが小さいほど、チップは安くなる'),
    steps: [
      { line: yrAt('# 歩留まりがコストを決める', 'Hoshi Foundry は 300 mm ウェーハ 1 枚に $10,000 を請求する（例）'),
        say: 'Hoshi Foundry は Kitsune に、加工済みの 300 mm ウェーハ 1 枚あたり約 <b>$10,000</b>（例の価格）を請求します。チップ 1 個はいくらになるでしょう？',
        run: function (a) { a.show('smc1-yr-waf smc1-yr-calc'); }, wait: 3400 },
      { line: yrAt('# ステップ 1 · ウェーハあたりのダイ数', '- KL-7 のダイ：10 × 10 mm = 100 mm²'),
        say: 'KL-7 のダイは <b>10 × 10 mm</b> なので、面積 S は 100 mm² です。ファブはウェーハ全体にダイを格子状に焼き付けます。',
        run: function (a) { a.add('smc1-yr-waf', 'smc-w-done'); a.show('smc1-yr-f1'); }, wait: 3600 },
      { line: yrAt('- DPW ≈ π·r²/S − π·d/√(2·S)', '- = 706.9 − 66.6 → 総ダイ数 640'),
        say: 'ウェーハ面積 ÷ ダイ面積は 706.9 ですが、四角いダイは丸い縁に収まりません。第 2 項がその<b>縁の損失</b>を差し引き、総ダイ数は <b>640</b> になります。',
        run: function (a) {
          a.add('smc1-yr-waf', 'smc-w-edge'); a.show('smc1-yr-f2 smc1-yr-wl');
          a.text('smc1-yr-wl', '灰色：縁で失われる欠けたダイ');
        }, wait: 4400 },
      { line: yrAt('# ステップ 2 · 歩留まり', '- 欠陥密度 D0 = 1 cm² あたり 0.1'),
        say: '微小な<b>欠陥</b>はランダムに発生します。パーティクル、傷、パターン不良などです。Hoshi の欠陥密度 D0 は <b>1 cm² あたり 0.1</b> です。',
        run: function (a) { a.add('smc1-yr-waf', 'smc-w-def'); a.text('smc1-yr-wl', '赤い点：ランダムなキラー欠陥'); }, wait: 3800 },
      { line: yrAt('- ポアソンモデル：Y = e^(−D0·A) = e^(−0.1) = 90.5%'),
        say: 'ダイが良品になるのは、欠陥が<b>1 つも</b>乗らないときだけです。面積 A = 1 cm² なら、単純なポアソンモデルで Y = e^(−0.1) = <b>90.5%</b> です。',
        run: function (a) { a.add('smc1-yr-waf', 'smc-w-probe'); a.show('smc1-yr-f3'); a.text('smc1-yr-wl', '欠陥が乗ったダイは不良'); }, wait: 4200 },
      { line: yrAt('- 640 × 90.5% → 良品ダイ 579', '# ステップ 3 · 良品ダイ 1 個あたりのコスト', '- $10,000 ÷ 579 = $17.27'),
        say: '640 × 90.5% で良品ダイは <b>579</b> 個。ウェーハのコストは良品ダイだけで分け合うので、$10,000 ÷ 579 = 1 個 <b>$17.27</b> です。',
        run: function (a) { a.show('smc1-yr-f4 smc1-yr-f5'); a.flash('smc1-yr-f5'); }, wait: 4200 },
      { line: yrAt('- D0 が 0.5 に上がると：良品ダイ 388 → $25.77'),
        say: '工程がもっと汚れて D0 = 0.5 になると、良品は <b>388</b> 個だけで、1 個 <b>$25.77</b> になります。同じウェーハで、チップ 1 個あたり 49% 高くなります。',
        run: function (a) {
          a.show('smc1-yr-cmp smc1-yr-c0 smc1-yr-c1');
          [0, 1].forEach(function (k) { a.css('smc1-yr-b' + k + '-f', 'width', SEMI.pct(CASES[k].cost, CMAX)); a.text('smc1-yr-b' + k + '-v', usd(CASES[k].cost, 2)); });
        }, wait: 4200 },
      { line: yrAt('# 大きなダイは二重に不利', '- 400 mm² のダイ：総数 143、歩留まり 67.0% → 良品 95', '- $10,000 ÷ 95 = 良品ダイ 1 個あたり $105.26', '- 面積 4 倍で、コストは約 6 倍'),
        say: '400 mm² のダイは二重に不利です。<b>143</b> 個しか収まらず、1 個ごとに欠陥を拾いやすいので歩留まりは 67% に下がります。良品 95 個で 1 個 <b>$105.26</b>。面積 4 倍でコストは約 6 倍です。',
        run: function (a) {
          a.show('smc1-yr-c2'); a.css('smc1-yr-b2-f', 'width', '100%'); a.text('smc1-yr-b2-v', usd(CASES[2].cost, 2));
        }, wait: 4800 },
      { say: '欠陥が少なく<b>ダイが小さい</b>ほど、チップは安くなります。だからファブは歩留まりを 1 ポイントでも上げようとします。',
        run: function (a) { a.show('smc1-yr-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-business-models': {
      facts: [
        ['ファブレス', 'チップを設計して販売し、ウェーハはファウンドリから買う'],
        ['ファウンドリ', '他社の設計どおりにウェーハを作る。専業（ピュアプレイ）型は自社チップを売らない'],
        ['OSAT', '半導体の後工程受託：切断、パッケージ、最終テスト'],
        ['IDM', '垂直統合型デバイスメーカー：自社チップを設計し製造する'],
        ['EDA / IP', '設計ソフトと、プロセッサコアやインターフェースなどのライセンス用回路ブロック']
      ],
      pitfalls: [
        'チップ企業をすべて「メーカー」と呼ぶ：ファブレス企業は物理的なものを作っていない。',
        'IDM を時代遅れと考える：メモリ、パワー、アナログのチップは、社内に持つ工程のノウハウに支えられている。',
        'ファウンドリの顧客は、発注したチップの在庫リスクを自分で負うことを忘れる。'
      ],
      uses: [
        'チップ企業の年次報告書を読む：粗利、設備投資、ウェーハ購入はビジネスモデルで変わる。',
        'チップの買い手のためにサプライヤーを洗い出す：ファブが止まったら誰が影響を受けるか？',
        'IT の作業範囲を決める：ファブには MES と装置連携が、ファブレス企業には設計とサプライチェーンのシステムが必要。'
      ],
      interview: [
        { q: 'ファブレス企業の粗利がファウンドリより高くなりうるのはなぜですか？', a: '設計の価値を売り、ファブを持たないので、売上原価は主に購入したウェーハとパッケージです。ファウンドリはファブの巨額の固定費を売上原価に抱えます。' },
        { q: '企業が IDM のままでいるのはどんなときですか？', a: 'メモリ、パワー、アナログのチップのように工程そのものが強みであるとき、または品質と供給を厳しく管理する必要があるときです。' }
      ]
    },
    'semi-flow': {
      facts: [
        ['ウェーハ', '非常に純度の高いシリコンの薄い円板。新しいファブの多くは 300 mm、成熟したファブの多くは 200 mm'],
        ['ダイ', 'ウェーハ上のチップ 1 個分'],
        ['前工程', 'ウェーハ製造：トランジスタと配線を作ること'],
        ['後工程', '切断、パッケージ、最終テスト'],
        ['プローブテスト', '切断する前に、ウェーハ上の各ダイを電気的にテストすること'],
        ['EMS', '電子機器受託製造サービス：ブランド企業のためにボードや製品を作る']
      ],
      pitfalls: [
        'ファブの会議で「フロントエンド」を Web 開発の意味で使う：ファブではウェーハ製造のこと。',
        'テープアウトで設計が終わったと考える：最初のシリコンには修正と新しいマスク一式が必要になることが多い。',
        'パッケージを軽く見る：最近のチップはダイと同じくらいパッケージで不良になったり速くなったりする。'
      ],
      uses: [
        '新しいチップ注文のリードタイムを見積もる：製造、テスト、パッケージの時間を足すと数か月になる。',
        '市場不良を、パッケージロット、ウェーハロット、製造工程へとさかのぼって追跡する。',
        '今日注文したチップが数か月届かない理由を自動車メーカーに説明する。'
      ],
      interview: [
        { q: 'ウェーハテストと最終テストの違いは何ですか？', a: 'ウェーハ（プローブ）テストは切断前に各ダイを確認し、不良ダイがパッケージされないようにします。最終テストはパッケージ後の部品を確認します。パッケージによって壊れたり変化したりすることがあるからです。' },
        { q: 'EMS 企業はチェーンの中で何をしますか？', a: 'ブランド企業のためにボードや製品を組み立てます。チップなどの部品を購入または支給され、ボードにはんだ付けし、出来上がりをテストします。' }
      ]
    },
    'semi-yield-cost': {
      facts: [
        ['ウェーハあたりの総ダイ数', '近似式 π·r²/S − π·d/√(2·S)。d = ウェーハ直径、S = ダイ面積'],
        ['欠陥密度（D0）', '1 cm² あたりのキラー欠陥の数。工程の成熟度を示す重要な指標'],
        ['ポアソン歩留まり', 'Y = e^(−D0·A)。単純で、大きなダイには悲観的'],
        ['ほかのモデル', 'マーフィーモデルや負の二項モデルは欠陥が固まると仮定し、大きなダイの歩留まりを高めに出す'],
        ['良品ダイ 1 個のコスト', 'ウェーハコスト ÷ 良品ダイ数。チップ 1 個のコストにはテストとパッケージを加える']
      ],
      pitfalls: [
        'ウェーハコストを良品ダイ数でなく総ダイ数で割る。',
        'e^(−D0·A) で mm² と cm² を混ぜる：D0 はふつう cm² あたり。',
        '歩留まりを固定と考える：新しい工程が成熟すると歩留まりは上がり、チップ 1 個のコストは下がる。'
      ],
      uses: [
        '新しいチップの価格を見積もり、ダイサイズを決める。',
        '大きな設計をチップレットに分けるか判断する。',
        '歩留まり 1 ポイントがいくらの価値かを経営層に示す。'
      ],
      interview: [
        { q: 'ダイ面積を 2 倍にすると、良品ダイのコストが 2 倍より大きくなるのはなぜですか？', a: 'ウェーハに収まるダイが減り（縁の損失も増え）、各ダイが欠陥を拾いやすくなるので歩留まりも下がります。2 つの効果が掛け算で効きます。' },
        { q: 'ウェーハ 1 枚 $10,000 で良品ダイが 579 個です。良品ダイ 1 個のコストはいくらですか？', a: '$10,000 ÷ 579 ≈ $17.27（テストとパッケージは含まない）。' }
      ]
    }
  });
})();
