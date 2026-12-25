/* Medical Devices track — Intermediate lessons (level 'mid'): the quality system and design controls, the IT systems
 * and data flow (sample architecture), and the KPIs that matter. Notes panel; each step highlights note lines found by
 * their text (throws if missing). Every step paints its full end state (lesson() shows exactly the listed items and
 * draws exactly the listed wires). All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: intermediate.css (every class and id prefixed tmedicaldev-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-m-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('medical-devices ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function () { return I($('side'), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (text) { return I($('moral'), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t, st) {
    return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden', style: st });
  };
  var tag = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: P + 'tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, html) { return I($(k), x, y, html, { w: w, cls: P + 'cap hidden' }); };
  var chip = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'pchip ' + (t || 'gray') + ' hidden' }); };
  var cell = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'cell ' + (t || 'gray') + ' hidden' }); };
  var hl = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'hl hidden' }); };
  var blab = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'blab hidden' }); };
  var bar = function (k, x, y, w, h, html, t) { return I($(k), x, y, '<span>' + html + '</span>', { w: w, h: h, cls: P + 'bar ' + (t || 'gray') + ' hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  /* lesson(all, W, at, reset) returns a step maker:
     st([note lines], say, side html, [shown keys], [drawn wires], extra(a), wait).
     Every step resets the lesson, shows exactly `shown` (+ the side card) and draws exactly `drawn`. */
  var lesson = function (all, W, at, reset) {
    return function (lines, say, sideHtml, on, ws, fx, wait) {
      return { line: at.apply(null, lines), say: say, run: function (a) {
        if (reset) reset(a);
        if (sideHtml) a.text($('side'), sideHtml);
        paint(a, all, sideHtml ? on.concat(['side']) : on);
        wires(a, W, ws || []);
        if (fx) fx(a);
      }, wait: wait || 3800 };
    };
  };

  var S = [];
  /* ======================= 1. The quality system and design controls ======================= */
  var qmCode = [
    '# 品質システム',
    '機器の一生のあらゆる段階で、文書化された仕事の進め方',
    '- ISO 13485：医療機器の国際 QMS 規格',
    '- 日本の QMS 省令も米国の QMSR もこれを土台にしている',
    '',
    '# 設計管理',
    '- ユーザーニーズ → 設計インプット → 設計アウトプット',
    '- 検証：アウトプットがインプットを満たす',
    '- バリデーション：機器がユーザーニーズを満たす',
    '- 設計移管：設計を生産に引き渡す',
    '',
    '# よく耳にする3つの記録',
    '- DHF：設計がどう作られたか',
    '- DMR：どう作るか（レシピ）',
    '- DHR：各ロット・各個体がどう作られたか',
    '',
    '# CAPA：是正処置と予防処置',
    '- 問題 → 根本原因 → 対策 → 効いたか確認',
    '- Kumo IP-3（架空）：開始 6 · 有効で完了 4 · 未完了 2',
    '',
    '# まとめ',
    '記録がなければ、やっていないのと同じ'
  ];
  var qmAt = finder('md-qms', qmCode);
  var QM_PROC = [['文書', 'gray'], ['教育訓練', 'blue'], ['設計', 'purple'], ['購買', 'amber'],
    ['生産', 'blue'], ['苦情', 'red'], ['CAPA', 'green'], ['監査', 'gray']];
  var QM_DC = [['ユーザーニーズ', 'ユーザーが達成すべきこと', 'green'], ['設計インプット', '測定可能な要求事項', 'blue'],
    ['設計プロセス', '開発、試作、レビュー', 'gray'], ['設計アウトプット', '図面、コード、仕様', 'blue'], ['医療機器', '完成した製品', 'purple']];
  var QM_REC = [['DHF', '設計履歴ファイル · 設計の経緯', '設計ごとに1つ', 'purple'],
    ['DMR', '機器マスタ記録 · 作り方', 'モデルごとに1つ', 'blue'],
    ['DHR', '機器履歴記録 · 各ロットの作られ方', 'ロットまたは個体ごと', 'green']];
  var QM_CAPA = [['問題', 'red'], ['根本原因', 'amber'], ['対策', 'blue'], ['効いたか確認', 'green']];
  var QM_OPEN = 6, QM_CLOSED = 4, QM_LEFT = 2;
  if (QM_OPEN !== QM_CLOSED + QM_LEFT || QM_DC.length !== 5 || QM_PROC.length !== 8) throw new Error('md-qms: data');
  var QM_DY = function (k) { return 50 + k * 62; };
  var QM_CP = [[155, 46], [300, 146], [155, 246], [10, 146]];
  var QM_ALL = ['qs', 'iso', 'jp', 'us', 'vft', 'vdt', 'tt', 'rc', 'co', 'cc', 'cp', 'side', 'moral']
    .concat(keys('p', 8), keys('b', 5), keys('r', 3), keys('rt', 3), keys('c', 4));
  var QM_W = ['vf', 'vd'].concat(keys('dw', 4), keys('cw', 4));
  var QM_P = ['qs'].concat(keys('p', 8));
  var QM_C = keys('c', 4), QM_CW = keys('cw', 4);
  var qm = lesson(QM_ALL, QM_W, qmAt, null);
  S.push({
    level: 'mid', id: 'md-qms', title: '品質システムと設計管理', pillar: '品質', file: 'qms.md',
    tag: '機器は<b>品質システム</b>の中で作られます。設計管理が正しさを証明し、記録が実施を証明します。',
    code: qmCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire($('dw' + k), 'M 130 ' + (QM_DY(k) + 46) + ' L 130 ' + QM_DY(k + 1), {}); }).join('') +
        wire($('vf'), 'M 232 259 C 290 259 290 135 232 135', { cls: 'dashed' }) +
        wire($('vd'), 'M 232 321 C 430 321 430 73 232 73', { cls: 'dashed' }) +
        wire($('cw0'), 'M 295 74 C 350 74 370 104 370 146', {}) + wire($('cw1'), 'M 370 202 C 370 256 340 274 295 274', {}) +
        wire($('cw2'), 'M 155 274 C 100 274 80 246 80 202', {}) + wire($('cw3'), 'M 80 146 C 80 100 110 74 155 74', {})) +
      cap('qs', 20, 34, 430, '一つの品質システム、多くのプロセス') +
      QM_PROC.map(function (p, k) { return chip('p' + k, 20 + (k % 4) * 108, 70 + Math.floor(k / 4) * 72, 100, 56, p[0], p[1]); }).join('') +
      tag('iso', 20, 236, 430, 'ISO 13485 · 共通の規格', 'blue') +
      tag('jp', 20, 280, 210, '日本：QMS 省令', 'red') + tag('us', 240, 280, 210, '米国：QMSR', 'purple') +
      QM_DC.map(function (d, k) { return node('b' + k, 30, QM_DY(k), 200, 46, d[0], d[1], d[2]); }).join('') +
      tag('vft', 236, 184, 120, '検証', 'purple') + tag('vdt', 330, 234, 120, 'バリデーション', 'green') +
      tag('tt', 30, 352, 200, '設計移管 → 生産', 'amber') +
      QM_REC.map(function (r, k) {
        return node('r' + k, 20 + k * 146, 60, 136, 140, r[0], r[1], r[3]) + tag('rt' + k, 20 + k * 146, 214, 136, r[2], r[3]);
      }).join('') +
      cap('rc', 20, 280, 430, '新しい規則では別の名前だが、監査員は今も3つすべてを求める') +
      QM_CAPA.map(function (c, k) { return node('c' + k, QM_CP[k][0], QM_CP[k][1], 140, 56, c[0], '', c[1]); }).join('') +
      tag('co', 155, 120, 140, f('開始：{0}', QM_OPEN), 'gray') + tag('cc', 155, 156, 140, f('有効で完了：{0}', QM_CLOSED), 'green') +
      tag('cp', 155, 204, 140, f('未完了：{0}', QM_LEFT), 'amber') +
      side() + moral('記録がなければ、やっていないのと同じ'),
    steps: [
      qm(['# 品質システム', '機器の一生のあらゆる段階で、文書化された仕事の進め方'],
        '<b>品質マネジメントシステム</b>（QMS）は、会社の文書化された仕事の進め方です。設計、購買、製造、苦情、そのすべてです。',
        hd('QMS をひとことで') + li('文書化された手順、訓練された人、実施を証明する<b>記録</b>。') + li('規制当局と監査員が確認します。'),
        QM_P, [], null, 3800),
      qm(['- ISO 13485：医療機器の国際 QMS 規格', '- 日本の QMS 省令も米国の QMSR もこれを土台にしている'],
        '<b>ISO 13485</b> が共通の QMS 規格です。日本の QMS 省令も米国の QMSR もこれを土台にしています。',
        hd('一つの規格、各国のルール') + li('よくできた QMS は、各国の追加要求を加えて多くの市場に使えます。') + li('監査は定期的にあり、指摘は是正が必要です。'),
        QM_P.concat(['iso', 'jp', 'us']), [], function (a) { a.flash($('iso')); }, 4000),
      qm(['# 設計管理', '- ユーザーニーズ → 設計インプット → 設計アウトプット'],
        '設計管理は<b>ユーザーニーズ</b>を測定可能な<b>設計インプット</b>に、設計作業を<b>アウトプット</b>（図面、コード、仕様）に変えます。',
        hd('インプットとアウトプット') + li('インプットは試験できるもの：「正確」ではなく「流量精度 ±5%」。') + li('各段階は文書化された<b>デザインレビュー</b>で締めくくります。'),
        keys('b', 4), keys('dw', 3), null, 4000),
      qm(['- 検証：アウトプットがインプットを満たす'],
        '<b>検証</b>は、アウトプットがインプットを満たすかを確認します：ベンチ試験、ソフトウェア試験、測定。',
        hd('正しく作ったか？') + li('すべてのインプットに、それを証明する試験が必要です。') + li('<b>トレーサビリティマトリクス</b>が各インプットと試験を結びます。'),
        keys('b', 4).concat(['vft']), keys('dw', 3).concat(['vf']), null, 3800),
      qm(['- バリデーション：機器がユーザーニーズを満たす'],
        '<b>バリデーション</b>は、完成した機器をユーザーニーズと照らし、実際または模擬の環境で実際の使用者とともに確認します。',
        hd('正しいものを作ったか？') + li('ユーザビリティ試験と臨床評価はここに入ります。') + li('バリデーションには量産同等品を使います。'),
        keys('b', 5).concat(['vft', 'vdt']), keys('dw', 4).concat(['vf', 'vd']), null, 3800),
      qm(['- 設計移管：設計を生産に引き渡す'],
        '<b>設計移管</b>で実証済みの設計を生産に渡し、どの1台も同じように作られるようにします。',
        hd('設計移管') + li('製造仕様、試験方法、サプライヤー管理。') + li('移管が弱いと、後で工場の不良として表れます。'),
        keys('b', 5).concat(['vft', 'vdt', 'tt']), keys('dw', 4).concat(['vf', 'vd']), function (a) { a.flash($('tt')); }, 3800),
      qm(['# よく耳にする3つの記録', '- DHF：設計がどう作られたか', '- DMR：どう作るか（レシピ）', '- DHR：各ロット・各個体がどう作られたか'],
        '機器には3つの記録がついて回ります：<b>DHF</b>（どう設計したか）、<b>DMR</b>（どう作るか）、<b>DHR</b>（各ロットがどう作られたか）。',
        hd('記憶ではなく記録') + li('名前は米国の旧規則に由来し、今も日常的に使われます。') + li('監査員は一つのロットを選び、その記録を設計までたどります。'),
        keys('r', 3).concat(keys('rt', 3), ['rc']), [], null, 4200),
      qm(['# CAPA：是正処置と予防処置', '- 問題 → 根本原因 → 対策 → 効いたか確認'],
        '<b>CAPA</b> は問題を根本から直します。原因を見つけて対策し、<b>対策が効いたことを証明</b>します。',
        hd('CAPA') + li('是正：再発を防ぐ。予防：そもそも起こさない。') +
          li('有効性の確認なしに CAPA を閉じるのは、典型的な監査指摘です。'),
        QM_C, QM_CW, null, 4000),
      qm(['- Kumo IP-3（架空）：開始 6 · 有効で完了 4 · 未完了 2', '# まとめ', '記録がなければ、やっていないのと同じ'],
        f('Kumo は今年 {0} 件の CAPA を開始し、{1} 件が有効で完了、{2} 件が未完了です。<b>記録が各段階を証明します。</b>', QM_OPEN, QM_CLOSED, QM_LEFT),
        hd('覚えておくこと') + li('未完了の CAPA は経営層がレビューします。') + li('書かれていなければ、監査員はやっていないとみなします。'),
        QM_C.concat(['co', 'cc', 'cp', 'moral']), QM_CW, null, 4200)
    ]
  });

  /* ======================= 2. IT systems and data flow ======================= */
  var syCode = [
    '# 6つのシステム、1つの機器',
    '- PLM：設計データ、部品表、図面、設計履歴',
    '- eQMS：文書、教育訓練、変更、CAPA、苦情',
    '- MES：作業指示、検査、機器履歴記録',
    '- ERP：受注、在庫、ロット、出荷',
    '- CRM とサービス：インストールベース、訪問、苦情',
    '- RIM：国ごとの申請と登録',
    '',
    '# そろっていなければならないデータ',
    '- 設計から出荷まで一つの品番と一つの UDI',
    '- PLM での変更が eQMS の変更管理を開始させる',
    '',
    '# ロットを追跡する（架空）',
    '- ロット S2407：輸液セット 1,200 本',
    '- 5病院に出荷',
    '- 数日ではなく数分で判明',
    '',
    '# バリデーション済みのシステム',
    '- 品質記録を持つソフトウェアは用途に応じてバリデーションする',
    '',
    '# まとめ',
    'トレーサビリティは医療機器 IT の背骨'
  ];
  var syAt = finder('md-systems', syCode);
  /* systems: [key, name, data, x, y, tone] */
  var SY_SYS = [['PLM', '設計データ、DHF', 20, 60, 'purple'], ['eQMS', 'CAPA、苦情', 170, 60, 'green'], ['RIM', '登録', 320, 60, 'red'],
    ['MES', '作業指示、DHR', 20, 210, 'blue'], ['ERP', '受注、在庫、ロット', 170, 210, 'amber'], ['CRM', 'インストールベース、サービス', 320, 210, 'gray']];
  /* lot S2407: [hospital, sets] */
  var SY_H = [['あおぞら', 400], ['みなと', 300], ['ひかり', 250], ['さくら', 150], ['川辺', 100]];
  var SY_LOT = 1200, SY_HT = sum(SY_H.map(function (h) { return h[1]; }));
  if (SY_HT !== SY_LOT || SY_H.length !== 5) throw new Error('md-systems: data');
  var SY_ALL = ['l2', 'l5', 'one', 'val', 'lot', 'tr', 'side', 'moral'].concat(keys('s', 6), keys('h', 5));
  var SY_W = keys('w', 6).concat(keys('tw', 5));
  var SY_FULL = keys('s', 6).concat(['l2', 'l5']), SY_FW = keys('w', 6);
  var SY_TR = ['lot'].concat(keys('h', 5)), SY_TW = keys('tw', 5);
  var sy = lesson(SY_ALL, SY_W, syAt, null);
  S.push({
    level: 'mid', id: 'md-systems', title: 'IT システムとデータの流れ', pillar: 'システム', file: 'systems.md',
    tag: '6つのシステムが機器を設計から病院まで運び、<b>トレーサビリティ</b>がそれらを結びます。',
    code: syCode.join('\n'),
    html: svg(wire($('w0'), 'M 140 96 L 170 96', {}) + wire($('w1'), 'M 290 96 L 320 96', {}) + wire($('w2'), 'M 80 132 L 80 210', {}) +
        wire($('w3'), 'M 140 246 L 170 246', {}) + wire($('w4'), 'M 290 246 L 320 246', {}) +
        wire($('w5'), 'M 380 210 C 380 172 262 172 252 132', { cls: 'dashed' }) +
        SY_H.map(function (h, k) { return wire($('tw' + k), 'M 150 190 C 205 190 205 ' + (71 + k * 64) + ' 260 ' + (71 + k * 64), {}); }).join('')) +
      SY_SYS.map(function (s, k) { return node('s' + k, s[2], s[3], 120, 72, s[0], s[1], s[4]); }).join('') +
      hl('l2', 86, 158, 80, 24, 'レシピ') + hl('l5', 318, 150, 110, 22, '苦情') +
      tag('one', 20, 320, 430, '設計から出荷まで、一つの品番と一つの UDI', 'blue') +
      tag('val', 20, 320, 430, '用途に応じてバリデーション済み、監査証跡つき', 'purple') +
      node('lot', 20, 150, 130, 80, 'ロット S2407', f('輸液セット {0} 本', num(SY_LOT)), 'amber') +
      SY_H.map(function (h, k) { return node('h' + k, 260, 46 + k * 64, 190, 50, f('{0}病院', h[0]), f('{0} 本', h[1]), 'blue'); }).join('') +
      tag('tr', 20, 250, 130, f('{0} 病院 · {1} 本 · 不明 0', SY_H.length, num(SY_HT)), 'green') +
      side() + moral('トレーサビリティは医療機器 IT の背骨'),
    steps: [
      sy(['# 6つのシステム、1つの機器', '- PLM：設計データ、部品表、図面、設計履歴'],
        '医療機器メーカーはいくつかの基幹システムで動いています。<b>PLM</b> は設計を持ちます：部品、図面、ソフトのバージョン、設計履歴。',
        hd('PLM · 製品ライフサイクル管理') + li('「製品とは何か」の唯一の正しい情報源。') + li('すべての変更は管理された変更指示を通ります。'),
        ['s0'], [], null, 3800),
      sy(['- eQMS：文書、教育訓練、変更、CAPA、苦情'],
        '<b>eQMS</b>（電子 QMS）は文書、教育訓練、変更、CAPA、苦情を扱います。',
        hd('eQMS') + li('PLM での設計変更が eQMS の<b>変更管理</b>を開始させます。') + li('承認には電子署名と監査証跡がつきます。'),
        ['s0', 's1'], ['w0'], null, 3800),
      sy(['- MES：作業指示、検査、機器履歴記録', '- ERP：受注、在庫、ロット、出荷'],
        '<b>MES</b> は工場の現場を動かし機器履歴記録を作成し、<b>ERP</b> は受注、在庫、ロットを管理します。',
        hd('MES と ERP') + li('MES は各工程を PLM からのレシピと照合します。') + li('ERP はどのロットがどの顧客に行ったかを知っています。'),
        ['s0', 's1', 's3', 's4', 'l2'], ['w0', 'w2', 'w3'], null, 4000),
      sy(['- CRM とサービス：インストールベース、訪問、苦情'],
        '<b>CRM とサービス</b>はインストールベースを知っています。どの機器がどの病院にあり、訪問と苦情の履歴はどうか。',
        hd('CRM とサービス') + li('不具合に触れたサービスコールは<b>苦情</b>であり、eQMS に届かなければなりません。') + li('ここでの引き継ぎ漏れは、よくある監査指摘です。'),
        ['s0', 's1', 's3', 's4', 's5', 'l2', 'l5'], ['w0', 'w2', 'w3', 'w4', 'w5'], null, 4000),
      sy(['- RIM：国ごとの申請と登録'],
        '<b>RIM</b>（薬事情報管理）は、国ごとの申請と登録を管理します。',
        hd('RIM') + li('どのバージョンがどの国で承認されているか？') + li('一つの変更で、ある国では新たな申請が必要になり、別の国では不要なこともあります。'),
        SY_FULL, SY_FW, function (a) { a.flash($('s2')); }, 3800),
      sy(['# そろっていなければならないデータ', '- 設計から出荷まで一つの品番と一つの UDI', '- PLM での変更が eQMS の変更管理を開始させる'],
        'システム同士が一致している必要があります。<b>一つの品番と一つの UDI</b> が設計からラベル、出荷まで流れます。',
        hd('マスターデータ') + li('マスターデータの不一致はトレーサビリティを壊します。') + li('連携プロジェクトの時間の大半はここに費やされます。'),
        SY_FULL.concat(['one']), SY_FW, function (a) { a.send($('s0'), $('s3'), '品番'); }, 4000),
      sy(['# ロットを追跡する（架空）', '- ロット S2407：輸液セット 1,200 本', '- 5病院に出荷'],
        f('サプライヤーからロット S2407（輸液セット {0} 本）について警告が届きます。ERP を見ると、<b>{1} 病院</b>に出荷されています。', num(SY_LOT), SY_H.length),
        hd('ロット追跡') + li('ラベルのロット番号 → ERP の出荷記録 → 顧客。') + li('倉庫に残っている分は出荷を保留します。'),
        SY_TR, SY_TW, null, 4000),
      sy(['- 数日ではなく数分で判明'],
        'システムが連携していれば追跡は<b>数日ではなく数分</b>で終わり、病院にすぐ知らせられます。',
        hd('スピードが大事') + li('紙やばらばらの表計算では遅く、間違いも起きやすい。') + li('模擬回収で、年に1〜2回追跡を試します。'),
        SY_TR.concat(['tr']), SY_TW, function (a) { a.flash($('tr')); }, 3800),
      sy(['# バリデーション済みのシステム', '- 品質記録を持つソフトウェアは用途に応じてバリデーションする', '# まとめ', 'トレーサビリティは医療機器 IT の背骨'],
        '品質記録を持つシステムは、リスクに基づく試験と記録により<b>用途に応じてバリデーション</b>します。',
        hd('システムのバリデーション') + li('設定して使うクラウド（SaaS）ツールも含みます。') + li('データインテグリティ：完全、正確、追跡可能で、監査証跡つき。'),
        SY_FULL.concat(['val', 'moral']), SY_FW, null, 4200)
    ]
  });

  /* ======================= 3. KPIs that matter ======================= */
  var kpCode = [
    '# 品質、工場、供給、市場を測る',
    '',
    '# 品質',
    '- 苦情率 = 苦情件数 ÷ 販売数 × 1,000,000',
    '- 2,000,000 本で苦情 90 件 = 100万本あたり 45',
    '- CAPA サイクルタイム：開始から有効で完了までの日数',
    '',
    '# 工場',
    '- 直行率 = 一回で合格した数 ÷ 製造数',
    '- 5,000 台中 4,750 台 = 95.0%',
    '',
    '# 供給',
    '- 納期遵守率 = 期日どおりの注文 ÷ 全注文',
    '- 2,000 件中 1,880 件 = 94.0%',
    '',
    '# 市場',
    '- 市場故障率 = 故障数 ÷ 稼働台数（年間）',
    '- 12,000 台中 180 台 = 1.5%',
    '',
    '# KPI を合わせて読む',
    '- それぞれ目標と比べる：緑は達成、黄は要注意',
    '- 苦情率が下がったのは、不具合ではなく報告が減っただけかもしれない',
    '',
    '# まとめ',
    'KPI は少数に絞り、定義は一度決め、毎月傾向を見る'
  ];
  var kpAt = finder('md-kpis', kpCode);
  var KP_SETS = 2000000, KP_CMP = 90, KP_RATE = KP_CMP / KP_SETS * 1000000;
  var KP_CAPA = [40, 55, 62, 70, 85, 108], KP_CT = sum(KP_CAPA) / KP_CAPA.length, KP_CMAX = 90;
  var KP_COVER = KP_CAPA.filter(function (d) { return d > KP_CMAX; }).length;
  var KP_BUILT = 5000, KP_PASS = 4750, KP_FPY = (100 * KP_PASS / KP_BUILT).toFixed(1);
  var KP_ORD = 2000, KP_ONT = 1880, KP_OTD = (100 * KP_ONT / KP_ORD).toFixed(1);
  var KP_BASE = 12000, KP_FAIL = 180, KP_FFR = (100 * KP_FAIL / KP_BASE).toFixed(1);
  /* tiles: [label, value, note, met?] */
  var KP_T = [
    ['苦情率', String(KP_RATE), '100万あたり · 目標 ≤ 50', KP_RATE <= 50],
    ['CAPA サイクルタイム', f('{0} 日', KP_CT), f('平均 · 目標 ≤ {0}', KP_CMAX), KP_CT <= KP_CMAX],
    ['直行率', KP_FPY + '%', '目標 ≥ 97%', +KP_FPY >= 97],
    ['納期遵守率', KP_OTD + '%', '目標 ≥ 95%', +KP_OTD >= 95],
    ['市場故障率', KP_FFR + '%', '年間 · 目標 ≤ 2%', +KP_FFR <= 2]];
  var KP_MET = KP_T.filter(function (t) { return t[3]; }).length;
  if (KP_RATE !== 45 || KP_CT !== 70 || KP_COVER !== 1 || KP_FPY !== '95.0' || KP_OTD !== '94.0' || KP_FFR !== '1.5' || KP_MET !== 3) throw new Error('md-kpis: data');
  var KP_C = [
    f('苦情 {0} 件 ÷ {1} 本 × 1,000,000 = 100万あたり {2}', KP_CMP, num(KP_SETS), KP_RATE),
    f('({0}) ÷ {1} = {2} 日 · {4} 日超の CAPA は {3} 件', KP_CAPA.join('+'), KP_CAPA.length, KP_CT, KP_COVER, KP_CMAX),
    f('一回で合格 {0} ÷ 製造 {1} = {2}%', num(KP_PASS), num(KP_BUILT), KP_FPY),
    f('期日どおり {0} ÷ 注文 {1} = {2}%', num(KP_ONT), num(KP_ORD), KP_OTD),
    f('故障 {0} ÷ 稼働 {1} 台 = 年 {2}%', KP_FAIL, num(KP_BASE), KP_FFR)];
  var KP_XY = [[20, 60], [166, 60], [312, 60], [20, 176], [166, 176]];
  var KP_CAT = [['品質', 'purple'], ['工場', 'blue'], ['供給', 'green'], ['市場', 'amber']];
  var tile = function (k, x, y, t) {
    return I($(k), x, y, '<div class="' + P + 'tl">' + t[0] + '</div><div class="' + P + 'big">' + t[1] + '<small>' + t[2] + '</small></div>',
      { w: 136, h: 104, cls: 'card gray ' + P + 'tile hidden' });
  };
  var KP_ALL = ['kc', 'tg', 'wn', 'side', 'moral'].concat(keys('k', 4), keys('t', 5), keys('c', 5));
  var KP_TILES = keys('t', 5);
  var kpTone = function (a) { KP_T.forEach(function (t, k) { tone(a, 't' + k, t[3] ? 'green' : 'amber'); }); };
  var kp = lesson(KP_ALL, [], kpAt, function (a) { KP_TILES.forEach(function (k) { tone(a, k, 'gray'); }); });
  S.push({
    level: 'mid', id: 'md-kpis', title: '本当に大事な KPI', pillar: 'KPIs', file: 'kpis.md',
    tag: '<b>品質、工場、供給、市場</b>にわたる、よく定義された少数の KPI で、医療機器事業の状態がわかります。',
    code: kpCode.join('\n'),
    html: cap('kc', 20, 30, 430, 'Kumo IP-3 製品ライン、1年間（架空）') +
      KP_CAT.map(function (c, k) { return chip('k' + k, 20 + k * 110, 70, 100, 50, c[0], c[1]); }).join('') +
      KP_T.map(function (t, k) { return tile('t' + k, KP_XY[k][0], KP_XY[k][1], t); }).join('') +
      tag('tg', 312, 196, 136, '緑：目標達成 · 黄：要注意', 'gray') +
      KP_C.map(function (c, k) { return tag('c' + k, 20, 300, 430, c, 'blue'); }).join('') +
      tag('wn', 20, 300, 430, '窓口を閉じたら苦情が減った？ まず報告経路を確認', 'amber') +
      side() + moral('KPI は少数に絞り、定義は一度決め、毎月傾向を見る'),
    steps: [
      kp(['# 品質、工場、供給、市場を測る'],
        '医療機器メーカーは4つの領域を見ます：<b>品質、工場、供給、市場</b>。グラフの壁より、少数の明確な KPI です。',
        hd('KPI') + li('重要業績評価指標：計算式、責任者、目標を持つ数値。') + li('毎月傾向を見て、傾向に基づいて動きます。'),
        ['kc'].concat(keys('k', 4)), [], null, 3800),
      kp(['# 品質', '- 苦情率 = 苦情件数 ÷ 販売数 × 1,000,000', '- 2,000,000 本で苦情 90 件 = 100万本あたり 45'],
        f('苦情率：{1} 本で苦情 {0} 件は、販売数<b>100万あたり {2}</b>です。', KP_CMP, num(KP_SETS), KP_RATE),
        hd('苦情率') + li('100万あたりにすると、小さな率も読みやすくなります。') + li('苦情の種類別に分けます。合計より、増えている一つの種類の方が重要です。'),
        ['kc', 't0', 'c0'], [], null, 4000),
      kp(['- CAPA サイクルタイム：開始から有効で完了までの日数'],
        f('<b>CAPA サイクルタイム</b>は平均 {0} 日。{2} 日の目標を超えた CAPA が {1} 件あります。', KP_CT, KP_COVER, KP_CMAX),
        hd('CAPA サイクルタイム') + li('遅い CAPA は、わかっている問題を放置することになります。') + li('平均だけでなく、最も古い未完了のものを見ます。'),
        ['kc', 't0', 't1', 'c1'], [], null, 4000),
      kp(['# 工場', '- 直行率 = 一回で合格した数 ÷ 製造数', '- 5,000 台中 4,750 台 = 95.0%'],
        f('<b>直行率</b>：{1} 台中 {0} 台が一回ですべての試験に合格、{2}% です。', num(KP_PASS), num(KP_BUILT), KP_FPY),
        hd('直行率') + li('手直しはコストとリスクを隠します。') + li('直行率の低下は、サプライヤーや工程の変化の兆しであることが多い。'),
        ['kc', 't0', 't1', 't2', 'c2'], [], null, 4000),
      kp(['# 供給', '- 納期遵守率 = 期日どおりの注文 ÷ 全注文', '- 2,000 件中 1,880 件 = 94.0%'],
        f('<b>納期遵守率</b>：{1} 件中 {0} 件が期日どおりに届き、{2}% です。', num(KP_ONT), num(KP_ORD), KP_OTD),
        hd('納期遵守率') + li('病院は消耗品を毎日使います。') + li('セットが遅れると治療が遅れることもあり、供給は安全の問題でもあります。'),
        ['kc', 't0', 't1', 't2', 't3', 'c3'], [], null, 4000),
      kp(['# 市場', '- 市場故障率 = 故障数 ÷ 稼働台数（年間）', '- 12,000 台中 180 台 = 1.5%'],
        f('<b>市場故障率</b>：稼働中の {1} 台で故障 {0} 件、年 {2}% です。', KP_FAIL, num(KP_BASE), KP_FFR),
        hd('市場故障率') + li('サービスデータは、販売後に機器がどう振る舞うかを示します。') + li('故障の増加は市販後調査に反映します。'),
        ['kc', 'c4'].concat(KP_TILES), [], null, 4000),
      kp(['# KPI を合わせて読む', '- それぞれ目標と比べる：緑は達成、黄は要注意'],
        f('目標と比べると、{0} つの KPI は達成、{1} つは要注意です：<b>直行率と納期</b>。', KP_MET, KP_T.length - KP_MET),
        hd('目標') + li('目標は実績、契約、リスクから決めます。') + li('黄は「よく見る」の意味で、慌てる必要はありません。'),
        ['kc', 'tg'].concat(KP_TILES), [], kpTone, 4000),
      kp(['- 苦情率が下がったのは、不具合ではなく報告が減っただけかもしれない'],
        'KPI は合わせて読みます：<b>苦情率の低下は報告が減っただけ</b>で、不具合が減ったとは限りません。',
        hd('数字の裏を見る') + li('喜ぶ前に報告経路を確認します。') + li('苦情率はサービスや市場のデータと組み合わせて見ます。'),
        ['kc', 'tg', 'wn'].concat(KP_TILES), [], kpTone, 4000),
      kp(['# まとめ', 'KPI は少数に絞り、定義は一度決め、毎月傾向を見る'],
        '各 KPI は計算式と責任者を一度だけ定義し、<b>毎月傾向を見ます</b>。',
        hd('覚えておくこと') + li('すべての拠点、すべてのシステムで同じ定義を使います。') + li('KPI は QMS のマネジメントレビューに使われます。'),
        ['kc', 'tg', 'moral'].concat(KP_TILES), [], kpTone, 4200)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-qms': {
      facts: [['QMS', '品質マネジメントシステム：機器の一生を通じた手順、人、記録'],
        ['ISO 13485', '医療機器の国際 QMS 規格。現行版は2016年版'],
        ['設計管理', 'ユーザーニーズ → インプット → アウトプット。レビュー、検証、バリデーション、移管を伴う'],
        ['トレーサビリティマトリクス', '各要求事項を設計アウトプットと試験に結びつける表'],
        ['CAPA', '是正処置と予防処置：根本原因を見つけ、直し、効いたか確認する']],
      pitfalls: ['試験できないインプットを書く（「使いやすい」「正確」）。',
        '検証をバリデーションとみなす：ベンチ試験の合格は、ユーザーニーズを満たす証明にならない。',
        '対策を入れた時点で、効いたか確認せずに CAPA を閉じる。'],
      uses: ['Jira や ALM ツールを設定し、要求事項、試験、リスクを監査に向けてひも付けておく。',
        'ISO 13485 認証や当局の QMS 調査に備える。'],
      interview: [{ q: '設計インプットとユーザーニーズの違いは何ですか？', a: 'ユーザーニーズは、ユーザーが達成すべきことを本人の言葉で表したものです。設計インプットはそれを、技術者が設計し検証できる測定可能な要求事項に変えたものです。' },
        { q: '有効な CAPA の条件は何ですか？', a: '根本原因が証明されていること、症状ではなく原因に対処する対策、そして問題が再発していないことをデータで示す有効性の確認です。' }]
    },
    'md-systems': {
      facts: [['PLM', '製品ライフサイクル管理：部品、図面、ソフトのバージョン、変更指示'],
        ['eQMS', '電子 QMS：文書、教育訓練、変更管理、CAPA、苦情、監査'],
        ['MES', '製造実行システム：作業指示、工程内検査、機器履歴記録'],
        ['RIM', '薬事情報管理：国ごとの申請と登録'],
        ['コンピュータ化システムバリデーション', 'リスクに基づく試験と記録で、ソフトウェアが用途どおりに動くことを示すこと']],
      pitfalls: ['各システムに別々の製品マスターを持たせ、品番や UDI がずれていく。',
        '本当は eQMS で扱うべき苦情であるサービスコールを CRM に置いたままにする。',
        'ベンダーが試験したから SaaS ツールにバリデーションは不要だと思い込む。'],
      uses: ['苦情が決して失われないよう、CRM と eQMS の連携を設計する。',
        '模擬回収を行い、ロットを顧客までどれだけ速く追跡できるか測る。'],
      interview: [{ q: '不良ロットを顧客までどう追跡しますか？', a: 'ロット番号から始め、MES で機器履歴記録を、ERP でそのロットの出荷を見つけ、顧客と数量を一覧にし、残りの在庫を保留にします。システムが連携していれば数分で終わります。' },
        { q: '設計変更がこれほど多くのシステムに及ぶのはなぜですか？', a: '変更は PLM で始まり、eQMS での変更管理と場合によってはバリデーションが必要で、MES のレシピや ERP の部品が変わることもあり、RIM で管理する新たな申請が必要になることもあるからです。' }]
    },
    'md-kpis': {
      facts: [['苦情率', '苦情件数 ÷ 販売数 × 1,000,000（100万あたり）'],
        ['CAPA サイクルタイム', 'CAPA を開始してから有効で完了するまでの日数'],
        ['直行率', '一回ですべての試験に合格した数 ÷ 製造数'],
        ['納期遵守率', '期日どおりに届いた注文 ÷ 全注文'],
        ['市場故障率', '市場での故障数 ÷ 稼働台数（1年間）']],
      pitfalls: ['報告が減っていないか確かめずに、苦情率の低下を喜ぶ。',
        '拠点やシステムごとに KPI の定義が違い、数字を比べられない。',
        '平均だけを追い、非常に古い未完了の CAPA を見逃す。'],
      uses: ['マネジメントレビュー用の月次品質ダッシュボードを作る。', '新しい eQMS や MES プロジェクトの価値を示す KPI を選ぶ。'],
      interview: [{ q: '医療機器メーカーの経営層に最初に見せる KPI は何ですか？', a: '領域ごとに少数を：種類別の苦情率、CAPA サイクルタイムと未完了 CAPA の経過日数、直行率、納期遵守率、市場故障率。それぞれ目標と月次の傾向をつけます。' },
        { q: '苦情率を100万あたりで表すのはなぜですか？', a: '大量に売れる消耗品の率は百分率ではごく小さくなります。100万あたりにすると読みやすく、製品や月の間で比べやすくなります。' }]
    }
  });
})();
