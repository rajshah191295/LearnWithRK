/* Software Development Methodologies — Advanced lessons (level 'adv'): Lean & the 7 wastes, scaling agile,
 * hybrid & Water-Scrum-Fall, DevOps & continuous delivery.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; a missing text throws).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * All numbers come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. CSS: advanced.css (every class and id prefixed sm3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('methodologies ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    all.forEach(function (k) { if (on.indexOf(k) !== -1) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var pct = function (p, w) { return Math.round(100 * p / w); };

  var S = [];

  /* ======================= 1. Lean & the 7 wastes ======================= */
  var lnCode = [
    '# リーン · トヨタ生産方式から',
    '価値 = 顧客がお金を払ってもよいもの',
    'ムダ（無駄 muda）= それ以外のすべて',
    '',
    '# 7 つのムダ・ソフトウェア版（Poppendieck）',
    '1 未完成の作業 · 2 余分な機能',
    '3 再学習 · 4 引き継ぎ',
    '5 遅延 · 6 タスクの切り替え · 7 欠陥',
    '',
    '# バリューストリームマップ（VSM）',
    '- 1 つの要求をアイデアから顧客まで追う',
    '- 作業時間：誰かが実際に手を動かしている',
    '- 待ち時間：キューの中で待っている',
    'フロー効率 = 作業時間 ÷ リードタイム',
    '',
    '# フローを改善する',
    '- 最大の待ちから先に攻める',
    '- バッチを小さく、引き継ぎを少なく',
    '- 品質を作り込む：止めて直す（自働化 jidoka）',
    '- 繰り返す：改善 kaizen · 継続的改善'
  ];
  var lnAt = finder(lnCode, 'lean');
  /* [software waste, factory waste, example, tone] */
  var LN_W = [
    ['未完成の作業', '工場：在庫', '数週間前にマージしたのに、まだリリースされていないコード。', 'amber'],
    ['余分な機能', '工場：作りすぎ', 'リリース以来、誰も開いていないレポート画面。', 'amber'],
    ['再学習', '工場：加工そのもの', '誰も書き残さなかった決定を、もう一度調べ直す。', 'purple'],
    ['引き継ぎ', '工場：運搬', 'アナリスト → 開発者 → テスター → 運用：ステップごとに知識が漏れていく。', 'purple'],
    ['遅延', '工場：手待ち', 'テスト環境や承認を 5 日間待つ。', 'red'],
    ['タスクの切り替え', '工場：動作', '1 人の開発者が 4 つのプロジェクトに分散している。', 'red'],
    ['欠陥', '工場：不良', '本番で見つかったバグは、レビューで見つかったバグよりはるかに高くつく。', 'red']
  ];
  /* value stream for one ShopCo request, in days: [step, work, wait before (now), wait before (after kaizen), fix] */
  var LN_VSM = [
    ['分析', 2, 12, 4, 'バックログを小さくし、仕掛り作業を制限'],
    ['製造', 4, 6, 6, ''],
    ['テスト', 2, 5, 1, 'テスターがチームに参加'],
    ['リリース', 1, 9, 1, '自動デプロイ、平日ならいつでも']
  ];
  var lnSum = function (i) { return LN_VSM.reduce(function (s, r) { return s + r[i]; }, 0); };
  var LN_WORK = lnSum(1), LN_Q0 = lnSum(2), LN_Q1 = lnSum(3);
  var LN_LT0 = LN_WORK + LN_Q0, LN_LT1 = LN_WORK + LN_Q1;
  var LN_FE0 = pct(LN_WORK, LN_LT0), LN_FE1 = pct(LN_WORK, LN_LT1);
  if (LN_W.length !== 7 || LN_WORK !== 9 || LN_LT0 !== 41 || LN_LT1 !== 21 || LN_FE0 !== 22 || LN_FE1 !== 43) throw new Error('lean: data');
  /* the two biggest waits are the ones attacked first */
  var LN_BIG = LN_VSM.map(function (r, k) { return [r[2], k]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 2).map(function (p) { return p[1]; });
  if (LN_BIG.join() !== '0,3') throw new Error('lean: biggest waits');
  /* geometry: [wait triangle][process box] x 4 */
  var LN_TW = 56, LN_BW = 118, LN_X0 = 20, LN_STEP = LN_TW + 10 + LN_BW + 10;
  var lnTx = function (k) { return LN_X0 + k * LN_STEP; };
  var lnBx = function (k) { return lnTx(k) + LN_TW + 10; };
  var LN_HI = 214, LN_LO = 244;
  var lnLadder = (function () {
    var d = 'M ' + (lnTx(0) - 4) + ' ' + LN_HI;
    LN_VSM.forEach(function (r, k) {
      d += ' H ' + (lnTx(k) + LN_TW + 5) + ' V ' + LN_LO + ' H ' + (lnBx(k) + LN_BW + 5) + (k < LN_VSM.length - 1 ? ' V ' + LN_HI : '');
    });
    return d;
  })();
  var TRI = function (k) {
    return '<svg viewBox="0 0 56 48" aria-hidden="true"><polygon points="28,3 53,45 3,45"/><text x="28" y="39">' + (k + 1) + '</text></svg>';
  };
  var lnTot = function (after) {
    var q = after ? LN_Q1 : LN_Q0, lt = after ? LN_LT1 : LN_LT0, fe = after ? LN_FE1 : LN_FE0;
    return '<div class="hd">' + (after ? '改善（kaizen）後 · ' : '') + 'リードタイム <b>' + lt + ' 日</b></div>' +
      '<div class="sm3-bar"><i class="sm3-bw" style="width:' + (100 * LN_WORK / lt) + '%"></i><i class="sm3-bq" style="width:' + (100 * q / lt) + '%"></i></div>' +
      '<div class="sm3-li">作業 <b>' + LN_WORK + ' 日</b> + 待ち <b>' + q + ' 日</b> → フロー効率 <b>' + LN_WORK + ' ÷ ' + lt + ' = ' + fe + '%</b></div>';
  };
  var lnWaits = function (a, after) {
    LN_VSM.forEach(function (r, k) { a.text('sm3-l-wl' + k, '待ち ' + (after ? r[3] : r[2]) + ' d'); });
  };
  var LN_TILES = ids('sm3-l-t', 7);
  var lnLit = function (a, on) {
    a.rm(LN_TILES, 'sm3-on');
    on.forEach(function (k) { a.add('sm3-l-t' + k, 'sm3-on'); });
    a.text('sm3-l-ex', '<div class="hd">ShopCo ではこうなる…</div>' + on.map(function (k) {
      return '<div class="sm3-li"><b>' + (k + 1) + ' ' + LN_W[k][0] + ':</b> ' + LN_W[k][2] + '</div>';
    }).join(''));
  };
  var LN_VS = ids('sm3-l-b', 4).concat(ids('sm3-l-r', 4), ids('sm3-l-pl', 4));
  var LN_ALL = ['sm3-l-hd', 'sm3-l-val', 'sm3-l-wst', 'sm3-l-req', 'sm3-l-ex', 'sm3-l-tot', 'sm3-l-moral']
    .concat(LN_TILES, LN_VS, ids('sm3-l-wl', 4));
  var lnVsm = function (a, waits, after) {
    a.text('sm3-l-hd', 'バリューストリームマップ · ShopCo の要求「チェックアウトでギフト包装」<small>アイデア → 分析 → 開発 → テスト → リリース → 顧客</small>');
    paint(a, LN_ALL, 'sm3-l-hd ' + LN_VS.join(' ') + (waits ? ' ' + ids('sm3-l-wl', 4).join(' ') : '') + (after === undefined ? '' : ' sm3-l-tot'));
    if (waits) { a.draw('sm3-l-lad'); lnWaits(a, after); } else a.rm('sm3-l-lad', 'drawn');
    tone(a, ids('sm3-l-r', 4), 'gray');
  };
  S.push({
    level: 'adv', id: 'lean', title: 'リーンと 7 つのムダ', pillar: 'リーン', file: 'lean.md',
    tag: 'プロセスを<b>バリューストリーム</b>として見ましょう。要求が過ごす時間の大半は、作業ではなく待ちです。',
    code: lnCode.join('\n'),
    html: svg(wire('sm3-l-lad', lnLadder, { cls: 'sm3-lad green', marker: 'none' })) +
      I('sm3-l-hd', 60, 12, '', { w: 580, cls: 'sm3-strip hidden' }) +
      I('sm3-l-val', 60, 92, '<div class="hd">価値 ✓</div><div class="sm3-li">顧客が実際に使うコード</div>' +
        '<div class="sm3-li">頼まれたものの修正</div><div class="sm3-li">顧客が本当に必要なものを学ぶこと</div>', { w: 320, cls: 'card green hidden' }) +
      I('sm3-l-wst', 420, 92, '<div class="hd">ムダ ✗（muda）</div><div class="sm3-li">キューに滞留する作業</div>' +
        '<div class="sm3-li">後から見つかったバグの手戻り</div><div class="sm3-li">誰も使わない機能</div>', { w: 320, cls: 'card red hidden' }) +
      I('sm3-l-req', 110, 280, 'リーンはどのステップにも問う：顧客が得る価値は増えるか？', { w: 580, cls: 'sm3-tag blue hidden' }) +
      LN_W.map(function (w, k) {
        var x = k < 4 ? 30 + k * 182 : 121 + (k - 4) * 182, y = k < 4 ? 76 : 164;
        return I('sm3-l-t' + k, x, y, '<b><i>' + (k + 1) + '</i>' + w[0] + '</b><small>' + w[1] + '</small>', { w: 170, h: 76, cls: 'sm3-tile ' + w[3] + ' hidden' });
      }).join('') +
      I('sm3-l-ex', 60, 254, '', { w: 680, cls: 'card gray hidden' }) +
      LN_VSM.map(function (r, k) {
        return I('sm3-l-r' + k, lnTx(k), 118, TRI(k), { w: LN_TW, cls: 'sm3-tri gray hidden' }) +
          I('sm3-l-b' + k, lnBx(k), 108, '<b>' + r[0] + '</b><small>作業 ' + r[1] + ' d</small>', { w: LN_BW, h: 64, cls: 'sm3-box blue hidden' }) +
          I('sm3-l-wl' + k, lnTx(k) - 12, LN_HI - 24, '', { w: LN_TW + 24, cls: 'sm3-lab sm3-c gray hidden' }) +
          I('sm3-l-pl' + k, lnBx(k), LN_LO + 6, r[1] + ' d', { w: LN_BW, cls: 'sm3-lab sm3-c green hidden' });
      }).join('') +
      I('sm3-l-tot', 60, 284, '', { w: 680, cls: 'card green sm3-tot hidden' }) +
      moral('sm3-l-moral', '作業を流そう：取り除くのは待ちであって、人ではない'),
    steps: [
      { line: lnAt('# リーン', '価値 =', 'ムダ'), say: '<b>リーン</b>はトヨタ生産方式から生まれました。すべての活動を<b>価値</b>と<b>ムダ</b>（muda）に分けます。', run: function (a) {
        a.text('sm3-l-hd', 'リーン思考<small>価値を決めるのは顧客。それ以外はすべてムダ</small>');
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-val sm3-l-wst sm3-l-req');
        a.rm('sm3-l-lad', 'drawn'); a.rm(LN_TILES, 'sm3-on');
      }, wait: 3600 },
      { line: lnAt('# 7 つのムダ', '1 未完成'), say: '工場の 7 つのムダには、ソフトウェア版があります。<b>未完成の作業</b>は在庫、<b>余分な機能</b>は作りすぎにあたります。', run: function (a) {
        a.text('sm3-l-hd', 'ソフトウェアの 7 つのムダ<small>どれも工場の古典的なムダに対応</small>');
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-ex ' + LN_TILES.join(' '));
        a.rm('sm3-l-lad', 'drawn');
        lnLit(a, [0, 1]);
      }, wait: 3800 },
      { line: lnAt('3 再学習'), say: '<b>再学習</b>と<b>引き継ぎ</b>：知識が失われ、同じ作業を 2 回することになります。', run: function (a) {
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-ex ' + LN_TILES.join(' '));
        lnLit(a, [2, 3]);
      }, wait: 3600 },
      { line: lnAt('5 遅延'), say: '<b>遅延</b>、<b>タスクの切り替え</b>、<b>欠陥</b>。フローを最も損なうムダです。', run: function (a) {
        paint(a, LN_ALL, 'sm3-l-hd sm3-l-ex ' + LN_TILES.join(' '));
        lnLit(a, [4, 5, 6]);
      }, wait: 3800 },
      { line: lnAt('# バリューストリーム', '- 1 つの要求', '- 作業時間'), say: '<b>バリューストリームマップ</b>は 1 つの要求を最初から最後まで追います。まず各ステップの実際の<b>作業</b>時間です。', run: function (a) {
        lnVsm(a, false);
      }, wait: 3600 },
      { line: lnAt('- 待ち時間'), say: '次に<b>待ち</b>を加えます。要求はどのステップの前でもキューで待っています。階段状の線は、上が待ち、下が作業です。', run: function (a) {
        lnVsm(a, true, undefined);
        LN_VSM.forEach(function (r, k) { a.later(200 + k * 250, function () { a.flash('sm3-l-wl' + k); }); });
      }, wait: 4000 },
      { line: lnAt('フロー効率'), say: 'リードタイムは <b>' + LN_LT0 + ' 日</b>ですが、作業はそのうち <b>' + LN_WORK + '</b> 日だけです。フロー効率はわずか <b>' + LN_FE0 + '%</b>.', run: function (a) {
        lnVsm(a, true, false);
        a.text('sm3-l-tot', lnTot(false)); tone(a, 'sm3-l-tot', 'amber');
      }, wait: 4200 },
      { line: lnAt('- 最大の待ち', '- バッチを小さく', '- 品質を作り込む'), say: '<b>最大の待ち</b>から先に攻めます。バックログのキューと月 1 回のリリース枠です。人のスピードではありません。', run: function (a) {
        lnVsm(a, true, false);
        tone(a, LN_BIG.map(function (k) { return 'sm3-l-r' + k; }), 'red');
        a.text('sm3-l-tot', '<div class="hd">改善計画 · 最大の待ちから</div>' + LN_VSM.map(function (r, k) {
          return r[4] ? '<div class="sm3-li">待ち ' + (k + 1) + ' (' + r[2] + ' d → ' + r[3] + ' d): ' + r[4] + '</div>' : '';
        }).join(''));
        tone(a, 'sm3-l-tot', 'red');
      }, wait: 4200 },
      { line: lnAt('- 繰り返す'), say: '作業は同じで待ちが減ると、リードタイムは <b>' + LN_LT1 + ' 日</b>に縮み、フロー効率は <b>' + LN_FE1 + '%</b> に上がります。そして繰り返します。', run: function (a) {
        lnVsm(a, true, true);
        a.text('sm3-l-tot', lnTot(true)); tone(a, 'sm3-l-tot', 'green');
        tone(a, ids('sm3-l-r', 4), 'green');
        a.show('sm3-l-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Scaling agile ======================= */
  var scCode = [
    '# なぜスケールは難しいか',
    '- 1 つのスクラムチーム：10 人以下',
    '- チームが増える → 同期すべき経路が増える',
    'n チーム間の経路数 = n × (n − 1) ÷ 2',
    '',
    '# 価値を中心に組織する',
    '- コンポーネントチーム：UI、API、DB → 引き継ぎ',
    '- フィーチャーチーム：1 チームで端から端まで',
    '- 1 つのプロダクトバックログ、1 人のプロダクトオーナー（LeSS）',
    '',
    '# 一緒に計画し、同期する',
    '- 共通のケイデンス：スプリントを同時に始める',
    '- 合同計画（例：PI プランニング（SAFe））',
    '- プログラムボード：フィーチャー + 依存関係の糸',
    '- スクラム・オブ・スクラムズ：チーム間の短い同期',
    '- 1 回のレビュー / システムデモでプロダクト全体を見せる',
    '',
    '# 調整する前に減らす',
    '- まず依存関係を取り除く（チーム再編、疎結合化）',
    '- プロセスを足すのは残った部分だけ'
  ];
  var scAt = finder(scCode, 'scaling-agile');
  var paths = function (n) { return n * (n - 1) / 2; };
  if (paths(4) !== 6 || paths(8) !== 28) throw new Error('scaling-agile: paths');
  /* teams: [name, people, tone] */
  var SC_T = [['チェックアウト', 7, 'blue'], ['カタログ', 6, 'green'], ['決済', 7, 'amber'], ['モバイルアプリ', 6, 'purple']];
  var SC_TP = [[90, 84], [530, 84], [90, 246], [530, 246]];
  var SC_TW = 180, SC_TH = 64;
  var scTc = function (k) { return [SC_TP[k][0] + SC_TW / 2, SC_TP[k][1] + SC_TH / 2]; };
  var SC_PAIRS = [];
  range(4).forEach(function (i) { range(4).forEach(function (j) { if (i < j) SC_PAIRS.push([i, j]); }); });
  if (SC_PAIRS.length !== paths(4)) throw new Error('scaling-agile: pairs');
  var ppl = function (n) { return '<span class="sm3-ppl">' + range(n).map(function () { return '<i></i>'; }).join('') + '</span>'; };
  var scTeam = function (t) { return '<b>' + t[0] + '</b><small>' + t[1] + ' 人</small>' + ppl(t[1]); };
  /* program board: 4 teams x 4 sprints; cards [key, team, sprint before, sprint after, label] */
  var SC_F = [
    ['gift', 0, 2, 2, 'ギフト包装 UI'],
    ['fee', 2, 3, 1, 'ギフト料金 API'],
    ['img', 1, 1, 1, '包装画像'],
    ['app', 3, 3, 3, 'アプリでギフト'],
    ['srch', 1, 2, 2, '検索フィルター'],
    ['tok', 2, 1, 2, 'カードトークン'],
    ['ord', 0, 4, 4, '注文履歴']
  ];
  var scF = {}; SC_F.forEach(function (f, k) { scF[f[0]] = k; });
  /* dependencies [consumer, provider, removable once Checkout owns gift-wrap end to end] */
  var SC_D = [['gift', 'fee', 1], ['gift', 'img', 1], ['app', 'gift', 0], ['app', 'tok', 0], ['ord', 'fee', 1]];
  var scBad = function (col) {
    return SC_D.map(function (d, k) { return SC_F[scF[d[1]]][col] >= SC_F[scF[d[0]]][col] ? k : -1; }).filter(function (k) { return k >= 0; });
  };
  var scClash = function (col) {
    var seen = {};
    return SC_F.some(function (f) { var key = f[1] + ':' + f[col]; if (seen[key]) return true; seen[key] = 1; return false; });
  };
  var SC_BAD = scBad(2);
  var SC_KEEP = SC_D.filter(function (d) { return !d[2]; }).length;
  if (SC_BAD.join() !== '0' || scBad(3).length || scClash(2) || scClash(3) || SC_D.length !== 5 || SC_KEEP !== 2) throw new Error('scaling-agile: board data');
  var SC_BX = 170, SC_BY = 94, SC_CW = 140, SC_RH = 54, SC_FW = 128, SC_FH = 42;
  var scPos = function (k, col) { var f = SC_F[k]; return [SC_BX + (f[col] - 1) * SC_CW + 6, SC_BY + f[1] * SC_RH + 6]; };
  var scWire = function (id, d, col, cls) {
    var p = scPos(scF[d[1]], col), c = scPos(scF[d[0]], col);
    return wire(id, 'M ' + (p[0] + SC_FW / 2) + ' ' + (p[1] + SC_FH / 2) + ' L ' + (c[0] + SC_FW / 2) + ' ' + (c[1] + SC_FH / 2), { cls: cls, marker: 'none' });
  };
  var SC_DW = ids('sm3-s-d', SC_D.length), SC_EW = ids('sm3-s-e', SC_D.length);
  var SC_TWI = ids('sm3-s-tw', SC_PAIRS.length), SC_PW = ids('sm3-s-pw', 4), SC_CWI = ids('sm3-s-cw', 3);
  var SC_WALL = SC_DW.concat(SC_EW, SC_TWI, SC_PW, SC_CWI);
  var SC_BOARD = ['sm3-s-bh', 'sm3-s-grid'].concat(ids('sm3-s-bc', 4), ids('sm3-s-bt', 4), ids('sm3-s-f', SC_F.length));
  var SC_ALL = ['sm3-s-hd', 'sm3-s-one', 'sm3-s-c1', 'sm3-s-cnt', 'sm3-s-feat', 'sm3-s-ft', 'sm3-s-info', 'sm3-s-po', 'sm3-s-sync', 'sm3-s-moral']
    .concat(ids('sm3-s-tm', 4), ids('sm3-s-k', 3), ids('sm3-s-h', 2), ids('sm3-s-q', 4), SC_BOARD);
  var scHd = function (a, t, s) { a.text('sm3-s-hd', t + '<small>' + s + '</small>'); };
  var scBoard = function (a, col, extra, wireOn) {
    SC_F.forEach(function (f, k) { var p = scPos(k, col); a.move('sm3-s-f' + k, p[0], p[1]); });
    a.rm(ids('sm3-s-f', SC_F.length), 'sm3-warn');
    paint(a, SC_ALL, 'sm3-s-hd ' + SC_BOARD.join(' ') + ' ' + extra);
    wires(a, SC_WALL, wireOn);
  };
  S.push({
    level: 'adv', id: 'scaling-agile', title: '多数のチームでアジャイルをスケールする', pillar: 'スケーリング',
    file: 'scaling.md',
    tag: '多数のチームで 1 つのプロダクトを作るなら、<b>価値</b>を中心に組織し、一緒に計画し、プロセスを足す前に<b>依存関係を断ち切り</b>ます。',
    code: scCode.join('\n'),
    html: svg(
      SC_PAIRS.map(function (p, k) {
        var a0 = scTc(p[0]), b0 = scTc(p[1]);
        return wire('sm3-s-tw' + k, 'M ' + a0[0] + ' ' + a0[1] + ' L ' + b0[0] + ' ' + b0[1], { cls: 'sm3-path', marker: 'none' });
      }).join('') +
      wire('sm3-s-cw0', 'M 192 146 L 256 146') + wire('sm3-s-cw1', 'M 392 146 L 416 146') + wire('sm3-s-cw2', 'M 552 146 L 576 146') +
      range(4).map(function (k) { return wire('sm3-s-pw' + k, 'M 272 170 L 466 ' + (96 + k * 64)); }).join('') +
      SC_D.map(function (d, k) { return scWire('sm3-s-d' + k, d, 2, SC_BAD.indexOf(k) >= 0 ? 'sm3-bad' : 'sm3-str'); }).join('') +
      SC_D.map(function (d, k) { return scWire('sm3-s-e' + k, d, 3, 'sm3-str'); }).join('')) +
      I('sm3-s-hd', 60, 12, '', { w: 580, cls: 'sm3-strip hidden' }) +
      I('sm3-s-one', 300, 120, scTeam(SC_T[0]), { w: 200, cls: 'sm3-team blue hidden' }) +
      I('sm3-s-c1', 100, 230, '<span class="chip blue">1 チーム</span><span class="chip green">バックログ 1 つ</span><span class="chip amber">プロダクトオーナー 1 人</span><span class="chip purple">全員が毎日話す</span>', { w: 600, cls: 'sm3-row hidden' }) +
      SC_T.map(function (t, k) { return I('sm3-s-tm' + k, SC_TP[k][0], SC_TP[k][1], scTeam(t), { w: SC_TW, h: SC_TH, cls: 'sm3-team ' + t[2] + ' hidden' }); }).join('') +
      I('sm3-s-cnt', 150, 340, '<div class="sm3-cols"><div class="sm3-li">4 チーム → <b>' + paths(4) + '</b> 経路</div><div class="sm3-li">8 チーム → <b>' + paths(8) + '</b> 経路</div></div>', { w: 500, cls: 'card gray hidden' }) +
      /* component vs feature teams */
      I('sm3-s-feat', 40, 114, '<b>フィーチャー</b><small>ギフト包装</small>', { w: 150, h: 64, cls: 'sm3-team amber hidden' }) +
      ['UI チーム', 'API チーム', 'DB チーム'].map(function (n, k) {
        return I('sm3-s-k' + k, 260 + k * 160, 114, '<b>' + n + '</b><small>独自のバックログ</small>', { w: 130, h: 64, cls: 'sm3-team gray hidden' });
      }).join('') +
      range(2).map(function (k) { return I('sm3-s-h' + k, 336 + k * 160, 190, '引き継ぎ + 待ち', { w: 136, cls: 'sm3-tag red hidden' }); }).join('') +
      I('sm3-s-ft', 260, 104, '<b>チェックアウトのフィーチャーチーム</b><small>バックログ 1 つ · 顧客に届ける</small><div class="sm3-row">' +
        ['UI', 'API', 'DB', 'テスト', '運用'].map(function (c) { return '<span class="chip blue">' + c + '</span>'; }).join('') + '</div>', { w: 450, cls: 'sm3-team blue hidden' }) +
      I('sm3-s-info', 40, 250, '', { w: 720, cls: 'card gray hidden' }) +
      /* one product owner, one backlog */
      I('sm3-s-po', 40, 84, '<div class="hd">プロダクトオーナー · バックログ 1 つ</div>' +
        ['1 · ギフト包装', '2 · カードトークン', '3 · 検索フィルター', '4 · 注文履歴'].map(function (b) { return '<div class="sm3-li">' + b + '</div>'; }).join(''), { w: 230, cls: 'card amber hidden' }) +
      SC_T.map(function (t, k) {
        return I('sm3-s-q' + k, 470, 70 + k * 64, '<b>' + t[0] + '</b><small>フィーチャーチーム · 同じバックログ</small>', { w: 290, h: 52, cls: 'sm3-team ' + t[2] + ' hidden' });
      }).join('') +
      /* program board */
      I('sm3-s-bh', 40, 66, 'PI · 4 スプリント', { w: 124, cls: 'sm3-lab hidden' }) +
      range(4).map(function (k) { return I('sm3-s-bc' + k, SC_BX + k * SC_CW, 66, 'スプリント ' + (k + 1), { w: SC_FW + 12, cls: 'sm3-lab sm3-c hidden' }); }).join('') +
      I('sm3-s-grid', SC_BX, SC_BY, '', { w: SC_CW * 4, h: SC_RH * 4, cls: 'region hidden' }) +
      SC_T.map(function (t, k) { return I('sm3-s-bt' + k, 40, SC_BY + k * SC_RH + 6, t[0], { w: 122, h: SC_FH, cls: 'sm3-rl ' + t[2] + ' hidden' }); }).join('') +
      SC_F.map(function (f, k) { var p = scPos(k, 2); return I('sm3-s-f' + k, p[0], p[1], f[4], { w: SC_FW, h: SC_FH, cls: 'sm3-fc ' + SC_T[f[1]][2] + ' hidden' }); }).join('') +
      I('sm3-s-sync', 40, 318, '', { w: 720, cls: 'card gray hidden' }) +
      moral('sm3-s-moral', '依存関係を減らしてスケールする。会議を増やすのではなく'),
    steps: [
      { line: scAt('# なぜスケール', '- 1 つのスクラムチーム'), say: 'スクラムチームが 1 つならうまく回ります。<b>10 人以下</b>、バックログ 1 つ、プロダクトオーナー 1 人、毎日の短い会話です。', run: function (a) {
        scHd(a, '1 チーム', 'ShopCo のチェックアウトチーム：話すだけで同期できる小ささ');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-one sm3-s-c1');
        wires(a, SC_WALL, []);
      }, wait: 3400 },
      { line: scAt('- チームが増える', 'チーム間の経路'), say: 'ShopCo は 4 チームに成長しました。どのペアも同期が必要になりえます：<b>' + paths(4) + ' 経路</b>。8 チームなら <b>' + paths(8) + '</b>.', run: function (a) {
        scHd(a, '4 チーム、1 つのプロダクト', 'n チーム間の経路数 = n × (n − 1) ÷ 2');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-cnt ' + ids('sm3-s-tm', 4).join(' '));
        wires(a, SC_WALL, []);
        SC_TWI.forEach(function (w, k) { a.later(150 + k * 160, function () { a.draw(w); }); });
      }, wait: 4000 },
      { line: scAt('- コンポーネントチーム'), say: '<b>コンポーネントチーム</b>はレイヤーを担当します。1 つのフィーチャーが 3 チームを通る必要があり、引き継ぎが 2 回、そろえるべきバックログが 3 つになります。', run: function (a) {
        scHd(a, 'コンポーネントチーム', '各チームがシステムの 1 レイヤーを担当');
        a.text('sm3-s-info', '<div class="sm3-cols"><div class="sm3-li sm3-no">3 チーム、バックログ 3 つ</div><div class="sm3-li sm3-no">引き継ぎ 2 回 + 待ち</div><div class="sm3-li sm3-no">フィーチャー全体に責任を持つ人がいない</div></div>');
        tone(a, 'sm3-s-info', 'red');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-feat sm3-s-k0 sm3-s-k1 sm3-s-k2 sm3-s-h0 sm3-s-h1 sm3-s-info');
        wires(a, SC_WALL, SC_CWI);
      }, wait: 4000 },
      { line: scAt('- フィーチャーチーム'), say: '<b>フィーチャーチーム</b>は必要なスキルをすべて持ち、フィーチャーを端から端まで運びます。引き継ぎはありません。', run: function (a) {
        scHd(a, 'フィーチャーチーム', '各チームが全レイヤーにまたがって顧客向けフィーチャーを担当');
        a.text('sm3-s-info', '<div class="sm3-cols"><div class="sm3-li sm3-yes">1 チーム、バックログ 1 つ</div><div class="sm3-li sm3-yes">引き継ぎ 0 回</div><div class="sm3-li sm3-yes">完了 = 顧客の手に届いたとき</div></div>');
        tone(a, 'sm3-s-info', 'green');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-feat sm3-s-ft sm3-s-info');
        wires(a, SC_WALL, ['sm3-s-cw0']);
      }, wait: 3800 },
      { line: scAt('- 1 つのプロダクトバックログ'), say: 'LeSS はシンプルです。全チームでプロダクトオーナーは <b>1 人</b>、プロダクトバックログは <b>1 つ</b>です。', run: function (a) {
        scHd(a, '1 つのプロダクト、1 つのバックログ', 'チームは次に価値の高いアイテムを取る');
        paint(a, SC_ALL, 'sm3-s-hd sm3-s-po ' + ids('sm3-s-q', 4).join(' '));
        wires(a, SC_WALL, SC_PW);
      }, wait: 3800 },
      { line: scAt('# 一緒に計画', '- 共通のケイデンス', '- 合同計画'), say: 'チームは<b>ケイデンス</b>（開発のリズム）をそろえ、一緒に計画します。SAFe ではこれが <b>PI プランニング</b>です。全チームが次の数スプリントを 1 枚のボードに配置します。', run: function (a) {
        scHd(a, '合同計画 · プログラムボード', '全チームが同じ部屋（または通話）、同じスプリント');
        a.text('sm3-s-sync', '<div class="sm3-cols"><div class="sm3-li">スプリントは同時に始まり同時に終わる</div><div class="sm3-li">各チームが自分のフィーチャーを配置</div><div class="sm3-li">リスクを声に出して挙げる</div></div>');
        tone(a, 'sm3-s-sync', 'gray');
        scBoard(a, 2, 'sm3-s-sync', []);
      }, wait: 4000 },
      { line: scAt('- プログラムボード'), say: '糸は<b>依存関係</b>を表します。1 つが逆順です：スプリント 2 のギフト包装 UI が、スプリント 3 に予定された料金 API を必要としています。', run: function (a) {
        a.text('sm3-s-sync', '<div class="hd">' + SC_D.length + ' 件の依存関係 · 1 件が逆順</div><div class="sm3-li sm3-no">ギフト包装 UI（スプリント 2）がギフト料金 API（スプリント 3）を必要としている。スプリント 3 ではなく、計画の場で発見。</div>');
        tone(a, 'sm3-s-sync', 'red');
        scBoard(a, 2, 'sm3-s-sync', SC_DW);
        SC_BAD.forEach(function (k) { a.add('sm3-s-f' + scF[SC_D[k][0]] + ' sm3-s-f' + scF[SC_D[k][1]], 'sm3-warn'); });
      }, wait: 4400 },
      { line: scAt('- スクラム・オブ・スクラムズ', '- 1 回のレビュー'), say: '決済チームが 2 つのフィーチャーを入れ替えたので、すべての糸が前向きになりました。短い<b>スクラム・オブ・スクラムズ</b>と 1 回の<b>システムデモ</b>でこの状態を保ちます。', run: function (a) {
        a.text('sm3-s-sync', '<div class="sm3-cols"><div class="sm3-li sm3-yes">料金 API → スプリント 1 · カードトークン → スプリント 2</div><div class="sm3-li">スクラム・オブ・スクラムズ：各チーム 1 人、15 分</div><div class="sm3-li">スプリントごとにシステムデモを 1 回</div></div>');
        tone(a, 'sm3-s-sync', 'green');
        scBoard(a, 3, 'sm3-s-sync', SC_EW);
      }, wait: 4400 },
      { line: scAt('# 調整する前に', '- まず依存関係', '- プロセスを足す'), say: 'さらに良いのは、チェックアウトチームにギフト包装を端から端まで任せることです。依存関係が <b>' + SC_D.length + '</b> → <b>' + SC_KEEP + '</b> に減り、調整することが少なくなります。', run: function (a) {
        a.text('sm3-s-sync', '<div class="hd">依存関係 ' + SC_D.length + ' → ' + SC_KEEP + '</div><div class="sm3-li">チェックアウトチームがギフト料金と包装画像を自分で作る。他チームを待つのはアプリの作業だけ。</div>');
        tone(a, 'sm3-s-sync', 'green');
        scBoard(a, 3, 'sm3-s-sync sm3-s-moral', SC_D.map(function (d, k) { return d[2] ? '' : 'sm3-s-e' + k; }).filter(Boolean));
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Hybrid & Water-Scrum-Fall ======================= */
  var hyCode = [
    '# Water-Scrum-Fall',
    'Water: 大がかりな事前の要件定義、計画、予算',
    'Scrum: 開発チームの中でスプリント',
    'Fall: 最後に長いテスト、承認、リリース',
    '',
    '# 何がまずいのか',
    '- ユーザーは最後の最後まで何も見られない',
    '- フィードバックが遅すぎてスコープを変えられない',
    '- 「完了」なのに未リリースの作業がたまる',
    '',
    '# うまくいくハイブリッド',
    '- 事前準備は軽く：ビジョン、リスク、予算の幅',
    '- 数スプリントごとにパイロットグループへリリース',
    '- ステージゲートは文書ではなく成果を確認する',
    '',
    '# 部分ごとに選ぶ（会社単位ではなく）',
    '- 変更コストが高い → 事前に多めに計画',
    '- ニーズが不確か → 反復して学ぶ',
    '- 多くのプロジェクトは意図的に両方を混ぜる'
  ];
  var hyAt = finder(hyCode, 'hybrid');
  /* ShopCo loyalty programme, in weeks */
  var HY_SPR = 2, HY_VEL = 5;                    /* sprint length (weeks), stories finished per sprint */
  var HY_A = { water: 8, sprints: 6, fall: 8 };  /* Water-Scrum-Fall */
  var HY_B = { plan: 2, sprints: 10, every: 2 }; /* hybrid: pilot release every 2 sprints */
  var HY_AS = HY_A.water, HY_AE = HY_AS + HY_A.sprints * HY_SPR, HY_AR = HY_AE + HY_A.fall;
  var HY_BE = HY_B.plan + HY_B.sprints * HY_SPR;
  var HY_PIL = range(HY_B.sprints / HY_B.every).map(function (k) { return HY_B.plan + (k + 1) * HY_B.every * HY_SPR; });
  var HY_UNREL = HY_A.sprints * HY_VEL;
  if (HY_AE !== 20 || HY_AR !== 28 || HY_BE !== 22 || HY_PIL.join() !== '6,10,14,18,22' || HY_UNREL !== 30) throw new Error('hybrid: timeline data');
  var HY_X0 = 120, HY_PX = 22.5;
  var hx = function (w) { return HY_X0 + w * HY_PX; };
  if (hx(HY_AR) > 760) throw new Error('hybrid: axis too wide');
  var HY_YA = 94, HY_YB = 226, HY_H = 46;
  /* parts of the project: [name, cost of change 0..1, uncertainty 0..1, approach, tone] */
  var HY_P = [
    ['店舗のカードリーダー（ハードウェア）', 0.82, 0.22, '事前に計画、発注日は固定', 'gray'],
    ['ポイントと税のルール（監査対象）', 0.72, 0.62, 'ステージゲート + スプリント', 'purple'],
    ['ポイントエンジン API', 0.38, 0.46, 'スプリント、安定したリリース', 'blue'],
    ['モバイルアプリの画面', 0.2, 0.84, '短いスプリント、パイロットユーザー', 'green']
  ];
  var HY_Q = { x: 50, y: 40, w: 340, h: 330 };
  var hqx = function (c) { return HY_Q.x + 15 + c * (HY_Q.w - 60); };
  var hqy = function (u) { return HY_Q.y + 15 + (1 - u) * (HY_Q.h - 60); };
  /* each part must sit in the quadrant its approach belongs to: 0 iterate, 1 gates, 2 either, 3 plan */
  var HY_QK = [3, 1, 2, 0];
  HY_P.forEach(function (p, k) {
    var q = p[2] >= 0.5 ? (p[1] >= 0.5 ? 1 : 0) : (p[1] >= 0.5 ? 3 : 2);
    if (p[1] < 0 || p[1] > 1 || p[2] < 0 || p[2] > 1 || q !== HY_QK[k]) throw new Error('hybrid: part data');
  });
  var HY_AI = ['sm3-h-wa', 'sm3-h-fa'].concat(ids('sm3-h-a', HY_A.sprints));
  var HY_BI = ['sm3-h-in'].concat(ids('sm3-h-b', HY_B.sprints));
  var HY_AX = ['sm3-h-ra'].concat(ids('sm3-h-x', 8));
  var HY_ALL = ['sm3-h-rb', 'sm3-h-rel', 'sm3-h-inv', 'sm3-h-info', 'sm3-h-g0', 'sm3-h-g1', 'sm3-h-qd', 'sm3-h-side', 'sm3-h-moral']
    .concat(HY_AI, HY_BI, HY_AX, ids('sm3-h-p', HY_PIL.length), ids('sm3-h-d', HY_P.length));
  var hyInfo = function (a, html, t) { a.text('sm3-h-info', html); tone(a, 'sm3-h-info', t); };
  var hySprintsA = function (a, unrel) {
    range(HY_A.sprints).forEach(function (k) { a.text('sm3-h-a' + k, 'S' + (k + 1) + (unrel ? '<small>' + (k + 1) * HY_VEL + '</small>' : '')); });
  };
  S.push({
    level: 'adv', id: 'hybrid', title: 'ハイブリッドと Water-Scrum-Fall', pillar: 'ハイブリッド', file: 'hybrid.md',
    tag: '途中だけスプリントにしても不十分です。<b>早く本物のフィードバック</b>を得て、プロジェクトの<b>部分ごとに</b>手法を選びましょう。',
    code: hyCode.join('\n'),
    html: svg(wire('sm3-h-axl', 'M ' + hx(0) + ' 84 L ' + hx(HY_AR) + ' 84', { marker: 'none' })) +
      range(8).map(function (k) { return I('sm3-h-x' + k, hx(k * 4) - 20, 64, 'w' + k * 4, { w: 40, cls: 'sm3-tick hidden' }); }).join('') +
      I('sm3-h-ra', 10, HY_YA + 6, 'Water-Scrum-Fall<small>' + HY_AR + ' 週間</small>', { w: 102, cls: 'sm3-rlab hidden' }) +
      I('sm3-h-wa', hx(0), HY_YA, 'Water<small>要件 · 計画</small>', { w: hx(HY_AS) - hx(0) - 2, h: HY_H, cls: 'sm3-gb gray hidden' }) +
      range(HY_A.sprints).map(function (k) {
        return I('sm3-h-a' + k, hx(HY_AS + k * HY_SPR), HY_YA, 'S' + (k + 1), { w: HY_SPR * HY_PX - 3, h: HY_H, cls: 'sm3-gb sm3-sp blue hidden' });
      }).join('') +
      I('sm3-h-fa', hx(HY_AE), HY_YA, 'Fall<small>テスト · UAT · リリース</small>', { w: hx(HY_AR) - hx(HY_AE), h: HY_H, cls: 'sm3-gb gray hidden' }) +
      I('sm3-h-rel', hx(HY_AR) - 200, HY_YA + HY_H + 8, '🚩 初回フィードバック · w' + HY_AR, { w: 200, cls: 'sm3-tag red hidden' }) +
      I('sm3-h-inv', hx(HY_AS), HY_YA + HY_H + 8, '未リリース： ' + HY_UNREL + ' 件のストーリー', { w: HY_A.sprints * HY_SPR * HY_PX - 24, cls: 'sm3-tag amber hidden' }) +
      I('sm3-h-rb', 10, HY_YB + 6, 'ハイブリッド<small>' + HY_BE + ' 週間</small>', { w: 102, cls: 'sm3-rlab hidden' }) +
      I('sm3-h-in', hx(0), HY_YB, 'Plan（計画）', { w: HY_B.plan * HY_PX - 3, h: HY_H, cls: 'sm3-gb purple hidden' }) +
      range(HY_B.sprints).map(function (k) {
        return I('sm3-h-b' + k, hx(HY_B.plan + k * HY_SPR), HY_YB, 'S' + (k + 1), { w: HY_SPR * HY_PX - 3, h: HY_H, cls: 'sm3-gb sm3-sp blue hidden' });
      }).join('') +
      I('sm3-h-g0', hx(HY_B.plan) - 20, HY_YB - 36, '<i></i>G1', { w: 40, cls: 'sm3-gate purple hidden' }) +
      I('sm3-h-g1', hx(HY_BE) - 20, HY_YB - 36, '<i></i>G2', { w: 40, cls: 'sm3-gate purple hidden' }) +
      HY_PIL.map(function (w, k) {
        return I('sm3-h-p' + k, hx(w) - 34, HY_YB + HY_H + 8, (k === 0 ? '🚩 w' + w : 'w' + w), { w: 68, cls: 'sm3-tag green hidden' });
      }).join('') +
      I('sm3-h-info', HY_X0, 312, '', { w: hx(HY_AR) - HY_X0, cls: 'card gray hidden' }) +
      /* choose per part */
      I('sm3-h-qd', HY_Q.x, HY_Q.y, '<span class="sm3-ql green" style="left:10px;top:8px">反復 · アジャイル</span>' +
        '<span class="sm3-ql purple" style="right:10px;top:8px;text-align:right">ゲート + スプリント</span>' +
        '<span class="sm3-ql blue" style="left:10px;bottom:24px">どちらでも可</span>' +
        '<span class="sm3-ql gray" style="right:10px;bottom:24px;text-align:right">事前に計画</span>' +
        '<span class="sm3-ax" style="position:absolute;left:0;right:0;bottom:5px;text-align:center">変更コスト →</span>' +
        '<span class="sm3-ax sm3-vax">ニーズの不確かさ →</span>', { w: HY_Q.w, h: HY_Q.h, cls: 'sm3-quad hidden' }) +
      HY_P.map(function (p, k) { return I('sm3-h-d' + k, hqx(p[1]) - 15, hqy(p[2]) - 15, String(k + 1), { cls: 'sm3-dot ' + p[4] + ' hidden' }); }).join('') +
      I('sm3-h-side', 420, 56, '<div class="hd">ShopCo ロイヤルティプログラム · 部分ごと</div>' + HY_P.map(function (p, k) {
        return '<div class="sm3-li ' + p[4] + '"><span class="sm3-n">' + (k + 1) + '</span><b>' + p[0] + '</b><br>→ ' + p[3] + '</div>';
      }).join(''), { w: 350, cls: 'card gray hidden' }) +
      moral('sm3-h-moral', '意図して手法を混ぜ、本物のユーザーを早く招き入れよう'),
    steps: [
      { line: hyAt('# Water-Scrum-Fall', 'Water:'), say: 'ShopCo のロイヤルティプログラムは「いつもの」やり方で始まります：<b>' + HY_A.water + ' 週間</b>かけて、事前に要件、計画、予算を固めます。', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' sm3-h-wa');
        a.draw('sm3-h-axl');
      }, wait: 3600 },
      { line: hyAt('Scrum:'), say: '次にチームは 2 週間スプリントを <b>' + HY_A.sprints + ' 回</b>実施します。アジャイルに見えます。ただし、チームの中だけです。', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' sm3-h-wa ' + ids('sm3-h-a', HY_A.sprints).join(' '));
        a.draw('sm3-h-axl');
      }, wait: 3600 },
      { line: hyAt('Fall:'), say: '続いて「fall」：<b>' + HY_A.fall + ' 週間</b>の総合テスト、UAT、承認。リリースは <b>w' + HY_AR + '</b>.', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel');
        a.draw('sm3-h-axl');
      }, wait: 3800 },
      { line: hyAt('- ユーザーは', '- フィードバックが'), say: '実際のユーザーは第 <b>' + HY_AR + '</b> 週まで何も見られません。その頃にはスコープは固まり、予算も使い切っています。', run: function (a) {
        hySprintsA(a, false);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li sm3-no">ユーザーの初回フィードバック：週 ' + HY_AR + '</div><div class="sm3-li sm3-no">スコープを変える時間が残っていない</div></div>', 'red');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-info');
        a.draw('sm3-h-axl');
      }, wait: 3800 },
      { line: hyAt('- 「完了」'), say: '各スプリントで ' + HY_VEL + ' 件のストーリーが完了しますが、ユーザーには 1 件も届きません：<b>' + HY_UNREL + ' 件のストーリー</b>が隠れた在庫として fall を待っています。', run: function (a) {
        hySprintsA(a, true);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li sm3-no">' + HY_UNREL + ' 件の「完了」ストーリー、リリースは 0 件</div><div class="sm3-li sm3-no">バグが見つかるのは数週間後</div></div>', 'red');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-inv sm3-h-info');
        a.draw('sm3-h-axl');
      }, wait: 4000 },
      { line: hyAt('# うまくいく', '- 事前準備は軽く'), say: 'より良いハイブリッドでも計画はします。ただし<b>軽く</b>： ' + HY_B.plan + ' 週間でビジョン、リスク、予算の幅を決め、その後スプリントに入ります。', run: function (a) {
        hySprintsA(a, false);
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-rb ' + HY_BI.join(' '));
        a.draw('sm3-h-axl');
      }, wait: 3800 },
      { line: hyAt('- 数スプリントごとに'), say: '作業は ' + HY_B.every + ' スプリントごとに、実際の会員からなる<b>パイロットグループ</b>に届きます。初回フィードバックは <b>w' + HY_PIL[0] + '</b>。従来は w' + HY_AR + '.', run: function (a) {
        hySprintsA(a, false);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li sm3-yes">初回フィードバック：週 ' + HY_PIL[0] + '</div><div class="sm3-li sm3-yes">' + HY_PIL.length + ' 回のパイロットリリース</div><div class="sm3-li sm3-yes">本格ローンチ：週 ' + HY_BE + '</div></div>', 'green');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-rb sm3-h-info ' + HY_BI.join(' ') + ' ' + ids('sm3-h-p', HY_PIL.length).join(' '));
        a.draw('sm3-h-axl');
        HY_PIL.forEach(function (w, k) { a.later(200 + k * 220, function () { a.flash('sm3-h-p' + k); }); });
      }, wait: 4200 },
      { line: hyAt('- ステージゲート'), say: '経営層は引き続き管理できます：<b>ステージゲート</b> G1 と G2 です。ただし確認するのは成果（パイロット結果、欠陥）で、ページ数ではありません。', run: function (a) {
        hySprintsA(a, false);
        hyInfo(a, '<div class="sm3-cols"><div class="sm3-li"><b>G1 (w' + HY_B.plan + '):</b> ビジョン、リスク、予算の幅 → 進める？</div><div class="sm3-li"><b>G2 (w' + HY_BE + '):</b> パイロットの利用状況、未解決の欠陥 → ローンチ？</div></div>', 'purple');
        paint(a, HY_ALL, HY_AX.join(' ') + ' ' + HY_AI.join(' ') + ' sm3-h-rel sm3-h-rb sm3-h-info sm3-h-g0 sm3-h-g1 ' + HY_BI.join(' ') + ' ' + ids('sm3-h-p', HY_PIL.length).join(' '));
        a.draw('sm3-h-axl');
      }, wait: 4200 },
      { line: hyAt('# 部分ごとに', '- 変更コストが高い', '- ニーズが不確か', '- 多くのプロジェクト'), say: '<b>部分ごとに</b>選びます：カードリーダーは変更コストが高いので計画し、アプリは不確かなので反復します。', run: function (a) {
        a.rm('sm3-h-axl', 'drawn');
        paint(a, HY_ALL, 'sm3-h-qd sm3-h-side sm3-h-moral ' + ids('sm3-h-d', HY_P.length).join(' '));
      }, wait: 4600 }
    ]
  });

  /* ======================= 4. DevOps & continuous delivery ======================= */
  var dvCode = [
    '# DevOps：一緒に作り、一緒に運用する',
    '- 開発と運用は 1 つの目標を共有する：安全に価値を届ける',
    '- 「作った人が運用する」（You build it, you run it）',
    '- CALMS：Culture（文化）、Automation（自動化）、Lean（リーン）、',
    '  Measurement（測定）、Sharing（共有）',
    '',
    '# 継続的デリバリー（CD）',
    '- すべての変更が 1 本のパイプラインを通る',
    '- 失敗したチェックがラインを止める',
    '- メインブランチは常にリリース可能',
    '- 小さなバッチ：リリースごとのリスクが小さい',
    '継続的デプロイ = 本番まで手動ステップなし',
    '',
    '# DORA の 4 つの主要指標',
    'デプロイ頻度 · どれくらいの頻度でリリースするか',
    '変更のリードタイム · コミット → 本番',
    '変更失敗率 · 失敗するデプロイの %',
    '復旧時間 · どれだけ速く回復するか',
    '',
    '# 数字を上手に使う',
    '- 測るのはシステム。人を順位付けしない',
    '- スピードと安定性は一緒に向上する'
  ];
  var dvAt = finder(dvCode, 'devops-cd');
  /* ShopCo, one quarter, before and after: same 120 changes */
  var DV_CH = 120;
  var DV = {
    before: { deploys: 3, failed: 1, leadDays: 21, restoreH: 18 },
    after: { deploys: 60, failed: 3, leadDays: 1, restoreH: 1 }
  };
  var dvBatch = function (s) { return DV_CH / DV[s].deploys; };
  var dvCfr = function (s) { return pct(DV[s].failed, DV[s].deploys); };
  if (dvBatch('before') !== 40 || dvBatch('after') !== 2 || dvCfr('before') !== 33 || dvCfr('after') !== 5) throw new Error('devops-cd: data');
  /* four keys: [name, kind, tone, value(before|after)] */
  var DV_K = [
    ['デプロイ頻度', 'スピード', 'blue', function (s) { return DV[s].deploys + ' / 四半期'; }, function (s) { return s === 'before' ? '≈ 月 1 回' : '≈ 毎日'; }],
    ['変更のリードタイム', 'スピード', 'blue', function (s) { return DV[s].leadDays + (DV[s].leadDays === 1 ? ' 日' : ' 日'); }, function () { return 'コミット → 本番'; }],
    ['変更失敗率', '安定性', 'purple', function (s) { return dvCfr(s) + '%'; }, function (s) { return DV[s].failed + ' / ' + DV[s].deploys + ' 回のデプロイ'; }],
    ['復旧時間', '安定性', 'purple', function (s) { return DV[s].restoreH + ' h'; }, function () { return 'インシデントあたりの平均'; }]
  ];
  var DV_ST = [['コミット', 'git push'], ['製造', 'コンパイル + パッケージ化'], ['テスト', '単体 + API'], ['ステージング', 'デプロイ + スモーク'], ['本番運用', '顧客']];
  var DV_SX = function (k) { return 40 + k * 150; };
  var DV_SY = 150;
  var FIG = '<svg class="sm3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="sm3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="sm3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="sm3-eye" cx="27" cy="18.5" r="1.8"/><circle class="sm3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="sm3-mo sm3-mo-ok" d="M27 26.5 L37 26.5"/><path class="sm3-mo sm3-mo-hap" d="M26 25 Q32 31 38 25"/></svg>';
  var DV_P = [['Aiko', '開発', 90, 'blue'], ['Ben', '開発', 180, 'blue'], ['Chen', '運用', 560, 'amber'], ['Dana', '運用', 650, 'amber']];
  var dvKeys = function (a, s) {
    DV_K.forEach(function (k, i) {
      a.text('sm3-d-k' + i, '<em>' + k[1] + '</em><small>' + k[0] + '</small><b class="' + (s === 'after' ? 'sm3-good' : '') + '">' + k[3](s) + '</b><span>' + k[4](s) + '</span>');
    });
  };
  var dvBlocks = function (s, t) {
    var n = DV[s].deploys, b = dvBatch(s), w = s === 'before' ? 200 : 9;
    return '<div class="sm3-blks ' + t + '">' + range(n).map(function () { return '<i style="width:' + w + 'px">' + (s === 'before' ? b : '') + '</i>'; }).join('') + '</div>';
  };
  var DV_PIPE = ids('sm3-d-s', 5);
  var DV_PW = ids('sm3-d-pw', 4);
  var DV_PEOPLE = ids('sm3-d-f', 4);
  var DV_ALL = ['sm3-d-hd', 'sm3-d-wall', 'sm3-d-b0', 'sm3-d-b1', 'sm3-d-goal', 'sm3-d-calms', 'sm3-d-stop', 'sm3-d-info', 'sm3-d-gate', 'sm3-d-bt', 'sm3-d-moral']
    .concat(DV_PIPE, DV_PEOPLE, ids('sm3-d-k', 4));
  var dvHd = function (a, t, s) { a.text('sm3-d-hd', t + '<small>' + s + '</small>'); };
  var dvPipe = function (a, failAt, extra) {
    tone(a, DV_PIPE, 'green');
    a.rm(DV_PIPE, 'sm3-fail');
    if (failAt >= 0) { tone(a, 'sm3-d-s' + failAt, 'red'); a.add('sm3-d-s' + failAt, 'sm3-fail'); tone(a, DV_PIPE.slice(failAt + 1), 'gray'); }
    paint(a, DV_ALL, 'sm3-d-hd ' + DV_PIPE.join(' ') + ' ' + extra);
    wires(a, DV_PW, DV_PW);
  };
  var dvRun = function (a, upto, label, cls) {
    range(upto).forEach(function (k) { a.later(150 + k * 520, function () { a.send('sm3-d-s' + k, 'sm3-d-s' + (k + 1), label, cls); }); });
  };
  S.push({
    level: 'adv', id: 'devops-cd', title: 'DevOps と継続的デリバリー', pillar: 'DevOps', file: 'devops.md',
    tag: '1 つのチームがソフトウェアを作り、<b>そして</b>運用します。小さな変更が 1 本のパイプラインを流れ、4 つの数字がその出来を示します。',
    code: dvCode.join('\n'),
    html: svg(range(4).map(function (k) {
      return wire('sm3-d-pw' + k, 'M ' + (DV_SX(k) + 122) + ' ' + (DV_SY + 35) + ' L ' + (DV_SX(k + 1) - 2) + ' ' + (DV_SY + 35));
    }).join('')) +
      I('sm3-d-hd', 60, 12, '', { w: 580, cls: 'sm3-strip hidden' }) +
      DV_P.map(function (p, k) { return I('sm3-d-f' + k, p[2], 220, FIG + '<b>' + p[0] + ' · ' + p[1] + '</b>', { w: 58, cls: 'sm3-fig ' + p[3] + ' hidden' }); }).join('') +
      I('sm3-d-wall', 380, 100, '<span>混乱の壁</span>', { w: 40, h: 210, cls: 'sm3-wall hidden' }) +
      I('sm3-d-b0', 40, 96, '「リリース 4.2 は完了。自分のマシンでは動くよ！」<br><small>目標：変更を速く出す</small>', { w: 300, cls: 'sm3-bub blue hidden' }) +
      I('sm3-d-b1', 460, 96, '「また金曜の夜に大きなリリースか…」<br><small>目標：システムを安定させる</small>', { w: 300, cls: 'sm3-bub amber hidden' }) +
      I('sm3-d-goal', 230, 110, '<div class="hd center">1 つのチーム · 1 つの目標</div><div class="sm3-li" style="text-align:center">顧客に価値を<b>安全に</b>届ける</div>', { w: 340, cls: 'card green hidden' }) +
      I('sm3-d-calms', 40, 336, '<span class="chip blue"><b>C</b>ulture 文化</span><span class="chip green"><b>A</b>utomation 自動化</span><span class="chip amber"><b>L</b>ean リーン</span><span class="chip purple"><b>M</b>easurement 測定</span><span class="chip gray"><b>S</b>haring 共有</span>', { w: 720, cls: 'sm3-row sm3-calms hidden' }) +
      DV_ST.map(function (s, k) { return I('sm3-d-s' + k, DV_SX(k), DV_SY, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 120, h: 70, cls: 'sm3-st green hidden' }); }).join('') +
      I('sm3-d-stop', 200, 236, '■ ラインを止める：何よりも先に直す', { w: 400, cls: 'sm3-tag red hidden' }) +
      I('sm3-d-gate', DV_SX(4) - 70, DV_SY - 50, '', { w: 160, cls: 'sm3-tag amber hidden' }) +
      I('sm3-d-info', 40, 284, '', { w: 720, cls: 'card gray hidden' }) +
      I('sm3-d-bt', 40, 76, '<div class="hd">同じ ' + DV_CH + ' 件の変更を 1 四半期で</div>' +
        '<div class="sm3-li"><b>以前：</b> ' + DV.before.deploys + ' 回の大きなリリース × ' + dvBatch('before') + ' 件の変更。障害がどれに潜むか、候補は ' + dvBatch('before') + '</div>' + dvBlocks('before', 'red') +
        '<div class="sm3-li" style="margin-top:12px"><b>以後：</b> ' + DV.after.deploys + ' 回の小さなデプロイ × ' + dvBatch('after') + ' 件の変更。見つけやすく、戻しやすい</div>' + dvBlocks('after', 'green'),
        { w: 720, cls: 'card gray hidden' }) +
      DV_K.map(function (k, i) { return I('sm3-d-k' + i, 30 + i * 188, 76, '', { w: 176, h: 156, cls: 'sm3-key ' + k[2] + ' hidden' }); }).join('') +
      moral('sm3-d-moral', '小さく、頻繁に、安全な変更を。チームとして測ろう'),
    steps: [
      { line: dvAt('# DevOps'), say: '多くの会社では、開発は変化を求め、運用は安定を求めます。作業は<b>混乱の壁</b>越しに投げ渡されます。', run: function (a) {
        dvHd(a, 'DevOps 以前', '2 つのチーム、2 つの目標、1 回の大きな引き渡し');
        a.rm(DV_PEOPLE, 'sm3-hap');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-wall sm3-d-b0 sm3-d-b1 ' + DV_PEOPLE.join(' '));
        wires(a, DV_PW, []);
        a.later(500, function () { a.send('sm3-d-f1', 'sm3-d-f2', 'リリース 4.2', 'bad'); });
      }, wait: 3800 },
      { line: dvAt('- 開発と運用は', '- 「作った人が', '- CALMS', 'Measurement（測定）、Sharing（共有）'), say: '<b>DevOps</b> は壁を取り払います。1 つのチーム、1 つの目標、「作った人が運用する」。<b>CALMS</b> はその 5 つの要素を表します。', run: function (a) {
        dvHd(a, 'DevOps', '働き方であって、職種名でもツールでもない');
        a.add(DV_PEOPLE, 'sm3-hap');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-goal sm3-d-calms ' + DV_PEOPLE.join(' '));
        wires(a, DV_PW, []);
      }, wait: 4000 },
      { line: dvAt('# 継続的デリバリー', '- すべての変更'), say: '<b>継続的デリバリー</b>：すべての変更が、コミットから本番リリース可能なビルドまで、同じ自動化された道を通ります。', run: function (a) {
        dvHd(a, 'すべての変更に 1 本のパイプライン', '毎回同じステップを、自動で');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li">特別な「リリースモード」はない</div><div class="sm3-li">すべてのステップが自動化され記録される</div><div class="sm3-li">数週間ではなく数分</div></div>');
        tone(a, 'sm3-d-info', 'green');
        dvPipe(a, -1, 'sm3-d-info');
        dvRun(a, 4, '変更 #117', 'ok');
      }, wait: 4200 },
      { line: dvAt('- 失敗したチェック', '- メインブランチ'), say: 'テストが失敗すると、ラインは<b>止まり</b>、チームはまずそれを直します。こうしてメインブランチを<b>常にリリース可能</b>に保ちます。', run: function (a) {
        dvHd(a, 'ラインを止める', 'トヨタの工場のアンドンの紐のように');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li sm3-no">変更 #118 がチェックアウトのテストを壊す</div><div class="sm3-li sm3-yes">20 分で修正、main は再びグリーン</div></div>');
        tone(a, 'sm3-d-info', 'red');
        dvPipe(a, 2, 'sm3-d-stop sm3-d-info');
        dvRun(a, 2, '変更 #118', 'bad');
      }, wait: 4200 },
      { line: dvAt('- 小さなバッチ'), say: '同じ ' + DV_CH + ' 件の変更を四半期で：<b>' + DV.before.deploys + '</b> 回のリリースで各 ' + dvBatch('before') + ' 件、または <b>' + DV.after.deploys + '</b> 回のデプロイで各 ' + dvBatch('after') + '件。小さなバッチはリスクも小さくなります。', run: function (a) {
        dvHd(a, '小さなバッチ', 'リリースの大きさはリスクのダイヤル');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-bt');
        wires(a, DV_PW, []);
      }, wait: 4400 },
      { line: dvAt('継続的デプロイ'), say: '継続的<b>デリバリー</b>では人がボタンを押します。継続的<b>デプロイ</b>では、グリーンになった変更がすべて自動で本番に出ます。', run: function (a) {
        dvHd(a, 'デリバリーとデプロイの違い', '違いは最後のステップだけ');
        a.text('sm3-d-gate', '✋ ボタン → ✓ 自動');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li"><b>デリバリー：</b>常に準備済み。いつ出すかは人が決める</div><div class="sm3-li"><b>デプロイ：</b>手動ステップなし。テストが決める</div></div>');
        tone(a, 'sm3-d-info', 'amber');
        dvPipe(a, -1, 'sm3-d-gate sm3-d-info');
        dvRun(a, 4, '変更 #119', 'ok');
      }, wait: 4400 },
      { line: dvAt('# DORA', 'デプロイ頻度', '変更のリードタイム', '変更失敗率', '復旧時間'), say: '<b>DORA の 4 つの主要指標</b>：2 つはスピード、2 つは安定性の指標です。以前の ShopCo は月 1 回のリリース、リードタイム 21 日、リリースの 3 回に 1 回が失敗していました。', run: function (a) {
        dvHd(a, 'DORA の 4 つの主要指標 · ShopCo 以前', '1 四半期、同じチーム');
        dvKeys(a, 'before');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li"><b>スピード：</b>価値がどれだけ速くユーザーに届くか</div><div class="sm3-li"><b>安定性：</b>どれだけ壊れ、どれだけ速く治るか</div></div>');
        tone(a, 'sm3-d-info', 'gray');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-info ' + ids('sm3-d-k', 4).join(' '));
        wires(a, DV_PW, []);
      }, wait: 4600 },
      { line: dvAt('- スピードと安定性'), say: 'CD を 1 年続けた後：デプロイ回数 ' + DV.before.deploys + ' → ' + DV.after.deploys + '、失敗率 ' + dvCfr('before') + '% → ' + dvCfr('after') + '%。スピードと安定性は<b>一緒に向上</b>しました。', run: function (a) {
        dvHd(a, 'DORA の 4 つの主要指標 · ShopCo 以後', '同じチーム、同じ四半期の長さ');
        dvKeys(a, 'after');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li sm3-yes">より速く： ' + DV.before.leadDays + ' 日 → ' + DV.after.leadDays + ' 日のリードタイム</div><div class="sm3-li sm3-yes">より安全に： ' + DV.before.restoreH + ' h → ' + DV.after.restoreH + ' 時間で復旧</div></div>');
        tone(a, 'sm3-d-info', 'green');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-info ' + ids('sm3-d-k', 4).join(' '));
        wires(a, DV_PW, []);
        range(4).forEach(function (k) { a.later(150 + k * 200, function () { a.flash('sm3-d-k' + k); }); });
      }, wait: 4600 },
      { line: dvAt('# 数字を', '- 測るのはシステム'), say: '指標は<b>システム</b>の改善に使い、決して人の順位付けには使いません。さもないと数字がごまかされます。', run: function (a) {
        dvHd(a, '数字を上手に使う', '数か月単位の傾向を、レトロスペクティブで話し合う');
        dvKeys(a, 'after');
        a.text('sm3-d-info', '<div class="sm3-cols"><div class="sm3-li sm3-yes">チームの傾向 → 「何が私たちを遅くしている？」</div><div class="sm3-li sm3-no">開発者ランキング表 → ごまかし</div></div>');
        tone(a, 'sm3-d-info', 'purple');
        paint(a, DV_ALL, 'sm3-d-hd sm3-d-info sm3-d-moral ' + ids('sm3-d-k', 4).join(' '));
        wires(a, DV_PW, []);
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lean': {
      facts: [
        ['起源', 'トヨタ生産方式（大野耐一）。「リーン」という言葉は、1980 年代後半の MIT による自動車メーカー研究から生まれた'],
        ['リーンソフトウェア開発', 'Mary と Tom の Poppendieck 夫妻（2003）が、製造業の 7 つのムダをソフトウェアの言葉に置き換えた'],
        ['バリューストリームマップ', '1 つの要求の全ステップを、作業時間と待ち時間とともに描く。ほとんどのチームは待ちが大半を占めると気づく'],
        ['フロー効率', '作業時間 ÷ リードタイム。15〜40% はよくある値なので、速く働くよりキューを減らすほうが通常は効果が大きい'],
        ['自働化 jidoka · 改善 kaizen', '品質を作り込み（問題があれば止める）、小さく継続的なステップで改善する']
      ],
      pitfalls: [
        'プロセスを見る代わりに、「ムダ」を人を責めるために使う。',
        '実際の要求を追わずに、記憶でプロセスを描く。',
        '大きな待ち（リリース承認）を残したまま、1 つのステップ（コーディングの速さ）だけを最適化する。',
        '学習活動（スパイク、ユーザーリサーチ）を「ムダ」として削る。これらは価値を生む。'
      ],
      uses: [
        '最近の機能を 1 つ選び、チームとホワイトボードにマップする：ステップ、作業時間、待ち時間。',
        '最大の待ちを 1 つ選び、4 週間の実験でそれを縮める。',
        '毎月、アイテムごとのリードタイムを追跡し、変更が本当に効いているか確かめる。'
      ],
      interview: [
        { q: 'フロー効率とは何で、なぜ重要ですか？', a: '作業時間をリードタイムで割った値です。低ければアイテムはほとんど待っているので、人に速く働くよう求めるより、キューや引き継ぎを取り除くほうがデリバリーは速くなります。' },
        { q: 'ソフトウェアの 7 つのムダのうち 2 つを、例とともに挙げてください。', a: '未完成の作業：マージ済みだがリリースされていないコードです。引き継ぎ：アナリストが仕様を書き、開発者が読み直し、テスターが学び直し、そのたびに詳細が失われます。' }
      ]
    },
    'scaling-agile': {
      facts: [
        ['スクラムガイド 2020', 'スクラムチームは通常 10 人以下'],
        ['SAFe', 'Scaled Agile Framework：チームの集まりである Agile Release Train が、PI（Program Increment）プランニングで一緒に計画する。多くは 8〜12 週ごと'],
        ['LeSS', 'Large-Scale Scrum：最大約 8 チームに対して、プロダクトオーナー 1 人とプロダクトバックログ 1 つ。フィーチャーチームで構成'],
        ['Nexus · Scrum@Scale', 'スクラムを土台にした他のフレームワーク。Nexus は 3〜9 のスクラムチームに統合チームを加える'],
        ['コミュニケーション経路', 'n × (n − 1) ÷ 2：4 チームなら 6 ペア、8 チームなら 28 ペア']
      ],
      pitfalls: [
        '依存関係を取り除こうとする前に、大きなフレームワークを導入する。',
        'コンポーネントチームがそれぞれ「自分の担当分」を終えても、完了したフィーチャーが 1 つもない。',
        '多数のプロダクトオーナーと多数のバックログがあり、単一の優先順位がない。',
        'スクラム・オブ・スクラムズが長い進捗報告会議になる。'
      ],
      uses: [
        '次の四半期のチーム間の依存関係を描き、取り除くべき上位 3 つを選ぶ。',
        '何よりも先に、チーム間でスプリントの開始日と終了日をそろえる。',
        'チームごとのスライドではなく、プロダクト全体をデモする合同レビューを 1 回開く。'
      ],
      interview: [
        { q: 'フィーチャーチームとコンポーネントチーム、どちらにすべきですか？', a: '基本はフィーチャーチームです。少ない引き継ぎで顧客価値を端から端まで届けられます。非常に専門的なプラットフォームではコンポーネントチームが理にかなうこともありますが、その場合は依存関係を明示的に管理する必要があります。' },
        { q: 'PI プランニングでは何が行われますか？', a: 'リリーストレイン上の全チームが、次のインクリメントを一緒に計画します。フィーチャーをスプリントに配置し、依存関係をプログラムボード上で見える化し、リスクを挙げ、目標に合意します。' }
      ]
    },
    'hybrid': {
      facts: [
        ['Water-Scrum-Fall', '2011 年の Forrester のアナリストレポートで生まれた名前。事前計画と長いリリースフェーズの間にスプリントが押し込まれた状態を指す'],
        ['ハイブリッド', '意図的な組み合わせ：変更コストが高いところは計画駆動、ニーズが不確かなところは反復型'],
        ['ステージゲート', 'Go / No-Go の判断ポイント。良いハイブリッドでは、パイロット結果などの証拠をレビューする'],
        ['パイロットリリース', '少数のユーザーへの本物のリリース。本格ローンチよりずっと前にフィードバックが得られる'],
        ['よく見られる場面', 'ハードウェア、規制当局、固定契約、多くの外部パートナーが関わるプロジェクト']
      ],
      pitfalls: [
        '開発者がデイリースタンドアップをしているから、アジャイルだと呼ぶ。',
        'どのユーザーも触れたことのない「完了」ストーリーを数える。',
        '製品が動くかではなく、文書が存在するかを確認するゲート。',
        '混在したプロジェクトのすべての部分に 1 つの手法を押しつける。'
      ],
      uses: [
        '本物のユーザーが動くソフトウェアを初めて見る時点を計画に書き込み、それを前倒しする。',
        'プロジェクトを部分に分け、部分ごとの進め方をスポンサーと合意する。',
        '最後のテストフェーズを、各スプリント内の継続的なテストに変える。'
      ],
      interview: [
        { q: 'Water-Scrum-Fall とは何で、主なリスクは何ですか？', a: '重い事前計画、途中のスプリント、最後の長いテストとリリースのフェーズです。主なリスクはフィードバックの遅れです。ユーザーが製品を見るのは最後だけで、その時点ではスコープの変更に大きなコストがかかります。' },
        { q: 'アジャイルプロジェクトで、計画駆動の部分を残すのはどんなときですか？', a: '変更コストが高い作業や、外部で決まった日付がある作業です。ハードウェアの発注、規制当局への申請、切り替え日が決まったデータ移行、パートナーとの契約などです。' }
      ]
    },
    'devops-cd': {
      facts: [
        ['DevOps', 'この名前は 2009 年ごろに広まった。開発と運用を 1 つの共有責任にまとめる'],
        ['CALMS', 'Culture（文化）、Automation（自動化）、Lean（リーン）、Measurement（測定）、Sharing（共有）'],
        ['継続的デリバリー', 'Jez Humble と David Farley（2010）：ソフトウェアは常にリリース可能な状態にある'],
        ['DORA の 4 つの主要指標', 'デプロイ頻度、変更のリードタイム、変更失敗率、復旧時間。最近の DORA レポートでは、最後の指標を「failed deployment recovery time（デプロイ失敗からの復旧時間）」と呼ぶ'],
        ['スピードと安定性', 'DORA の研究によると、ハイパフォーマーは一方を犠牲にするのではなく、両方で優れている傾向がある']
      ],
      pitfalls: [
        '運用チームを「DevOps チーム」に改名しただけで、ほかは何も変えない。',
        '赤いパイプラインを無視して、さらに変更を積み重ねる。',
        '個々の開発者をデプロイ回数で順位付けする。',
        '遅い手作業のプロセスを、先に簡素化せずに自動化する。'
      ],
      uses: [
        '何かを変える前に、1 つのサービスについて 4 つの指標を 1 か月測る。',
        'メインブランチが赤なら全員の最優先事項だと、チームで合意する。',
        'フィーチャーフラグを使い、機能をオンにする前にコードをデプロイできるようにする。'
      ],
      interview: [
        { q: '継続的デリバリーと継続的デプロイの違いは？', a: 'どちらも自動化されたパイプラインで、すべての変更をリリース可能に保ちます。デリバリーではいつリリースするかを人が決め、デプロイではパイプラインを通過した変更がすべて自動で本番に出ます。' },
        { q: '小さなバッチはなぜリスクを減らすのですか？', a: '各リリースに含まれる変更が少ないので、障害を見つけて切り戻すのが簡単で、変更ごとのフィードバックも早く得られます。' }
      ]
    }
  });
})();
