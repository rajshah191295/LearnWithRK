/* Medical Devices track — Advanced lessons (level 'adv'): risk management (ISO 14971), post-market surveillance and
 * field actions, and software, cybersecurity and AI. Notes panel; each step highlights note lines found by their text
 * (throws if missing). Every step paints its full end state (lesson() shows exactly the listed items and draws exactly
 * the listed wires). All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: advanced.css (every class and id prefixed tmedicaldev-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-a-';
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
  /* ======================= 1. Risk management ======================= */
  var riCode = [
    '# リスクマネジメントは製品の一生を通じて続く',
    '- ISO 14971：医療機器のリスクマネジメント規格',
    '- 計画 → 分析 → 評価 → コントロール → レビュー → 市場を見る',
    '',
    '# ハザードから危害まで',
    '- ハザード：危害の源（薬液の過剰投与）',
    '- 危険状態：患者がそれにさらされること',
    '- 危害：けがや健康への害',
    '',
    '# リスクを見積もる',
    '- リスクは危害の重大さと発生確率の組み合わせ',
    '- よくある採点：重大さ × 確率（各1〜5）',
    '- 過剰投与：重大さ 5 × 確率 3 = 15',
    '',
    '# この順番でコントロールする',
    '- 1 本質的に安全な設計',
    '- 2 機器や工程での防護手段',
    '- 3 安全のための情報（表示、教育）',
    '',
    '# コントロールの後',
    '- フリーフロー防止セット＋閉塞アラーム：確率 3 → 1',
    '- 残留リスク 5 × 1 = 5：受容可能、ベネフィットが上回る',
    '- コントロールが新しいリスクを生まないか確認（アラーム疲労）',
    '',
    '# まとめ',
    'まず設計でリスクを取り除く。警告は最後'
  ];
  var riAt = finder('md-risk', riCode);
  var RI_SEV = 5, RI_P0 = 3, RI_P1 = 1;
  var riZone = function (s) { return s >= 15 ? 'red' : s >= 8 ? 'amber' : 'green'; };
  var RI_S0 = RI_SEV * RI_P0, RI_S1 = RI_SEV * RI_P1;
  if (RI_S0 !== 15 || RI_S1 !== 5 || riZone(RI_S0) !== 'red' || riZone(RI_S1) !== 'green' || riZone(12) !== 'amber' || riZone(6) !== 'green') throw new Error('md-risk: data');
  var RI_CX = function (s) { return 200 + (s - 1) * 48; }, RI_CY = function (p) { return 60 + (5 - p) * 48; };
  var RI_CELLS = [];
  range(5).forEach(function (pi) { range(5).forEach(function (si) { RI_CELLS.push('m' + (pi + 1) + (si + 1)); }); });
  var RI_LOOP = ['計画', '分析', '評価', 'コントロール', 'レビュー', '市場を見る'];
  var RI_LXY = RI_LOOP.map(function (t, k) {
    var an = (-90 + k * 60) * Math.PI / 180;
    return [Math.round(225 + 160 * Math.cos(an) - 60), Math.round(196 + 120 * Math.sin(an) - 20)];
  });
  var RI_CH = [['ハザード', '薬液の過剰投与', 'red'], ['危険状態', 'フリーフローのラインにつながった患者', 'amber'], ['危害', '過量投与によるけが', 'red']];
  var RI_H = [['1 安全な設計', 'フリーフロー防止セット', 'green'], ['2 防護', '閉塞アラーム', 'blue'], ['3 情報', 'ラベルの警告', 'amber']];
  var RI_Z = [['赤：受容不可', 'red'], ['黄：さらに低減', 'amber'], ['緑：受容可能', 'green']];
  var RI_ALL = ['lp', 'ex', 'sx', 'py', 'mk', 'sc0', 'sc1', 'nr', 'side', 'moral']
    .concat(keys('l', 6), keys('hz', 3), RI_CELLS, keys('h', 3), keys('z', 3));
  var RI_W = ['ring', 'hw0', 'hw1'];
  var RI_M = RI_CELLS.concat(['sx', 'py']);
  var riMk = function (p) { return function (a) { a.move($('mk'), RI_CX(RI_SEV) - 3, RI_CY(p) - 3); }; };
  var ri = lesson(RI_ALL, RI_W, riAt, function (a) { mark(a, keys('h', 3), [], 'on'); });
  S.push({
    level: 'adv', id: 'md-risk', title: 'リスクマネジメント：ハザードから残留リスクまで', pillar: 'リスク', file: 'risk.md',
    tag: 'すべてのハザードを採点し、<b>決まった順番</b>でコントロールし、残ったリスクが受容可能になるまで確認し直します。',
    code: riCode.join('\n'),
    html: svg(wire($('ring'), 'M 65 196 A 160 120 0 1 1 385 196 A 160 120 0 1 1 65 196', { cls: 'dashed' }) +
        wire($('hw0'), 'M 150 128 L 170 128', {}) + wire($('hw1'), 'M 300 128 L 320 128', {})) +
      RI_LOOP.map(function (t, k) { return chip('l' + k, RI_LXY[k][0], RI_LXY[k][1], 120, 40, t, k === 5 ? 'amber' : 'blue'); }).join('') +
      node('lp', 160, 170, 130, 52, 'リスクファイル', '機器ごとに1つ', 'purple') +
      RI_CH.map(function (c, k) { return node('hz' + k, 20 + k * 150, 80, 130, 96, c[0], c[1], c[2]); }).join('') +
      tag('ex', 20, 210, 430, 'ハザードは、誰かがさらされたときに初めて害になる', 'gray') +
      range(5).map(function (pi) {
        return range(5).map(function (si) {
          var p = pi + 1, s = si + 1;
          return cell('m' + p + s, RI_CX(s), RI_CY(p), 44, 44, String(p * s), riZone(p * s));
        }).join('');
      }).join('') +
      hl('sx', 200, 302, 236, 22, '重大さ 1 → 5') + hl('py', 196, 34, 240, 22, '確率 1（下）→ 5（上）') +
      I($('mk'), RI_CX(RI_SEV) - 3, RI_CY(RI_P0) - 3, '', { w: 50, h: 50, cls: P + 'mk hidden' }) +
      RI_Z.map(function (z, k) { return tag('z' + k, 20, 80 + k * 44, 165, z[0], z[1]); }).join('') +
      RI_H.map(function (h, k) { return node('h' + k, 20, 64 + k * 80, 165, 66, h[0], h[1], h[2]); }).join('') +
      tag('sc0', 20, 334, 430, f('過剰投与：{0} × {1} = {2} · 受容不可', RI_SEV, RI_P0, RI_S0), 'red') +
      tag('sc1', 20, 334, 430, f('残留リスク：{0} × {1} = {2} · 受容可能', RI_SEV, RI_P1, RI_S1), 'green') +
      tag('nr', 20, 334, 430, '新たなリスク？ アラームが多すぎると無視されるようになる', 'amber') +
      side() + moral('まず設計でリスクを取り除く。警告は最後'),
    steps: [
      ri(['# リスクマネジメントは製品の一生を通じて続く', '- ISO 14971：医療機器のリスクマネジメント規格', '- 計画 → 分析 → 評価 → コントロール → レビュー → 市場を見る'],
        'リスクマネジメントは一度きりの書類ではありません。<b>ISO 14971</b> のもとで、最初の構想から最後の機器が使われなくなるまで続きます。',
        hd('ISO 14971') + li('医療機器のリスクマネジメント規格です。') + li('結果はすべて一つの<b>リスクマネジメントファイル</b>にまとめます。'),
        keys('l', 6).concat(['lp']), ['ring'], null, 4000),
      ri(['# ハザードから危害まで', '- ハザード：危害の源（薬液の過剰投与）', '- 危険状態：患者がそれにさらされること', '- 危害：けがや健康への害'],
        'リスクは<b>ハザード</b>から始まり、<b>危険状態</b>を通じて<b>危害</b>につながったときに人を傷つけます。',
        hd('ハザード → 危害') + li('例：輸液ポンプが薬液を過剰に送るおそれがあります。') + li('危害にはばく露が必要：ラインにつながった患者です。'),
        keys('hz', 3).concat(['ex']), ['hw0', 'hw1'], null, 4200),
      ri(['# リスクを見積もる', '- リスクは危害の重大さと発生確率の組み合わせ', '- よくある採点：重大さ × 確率（各1〜5）'],
        '各リスクに<b>重大さ</b>と<b>発生確率</b>の点数を付け、その組み合わせでリスクマトリクス上の位置が決まります。',
        hd('リスクマトリクス') + li('尺度とゾーンは、会社がリスクマネジメント計画で決めます。') + li('この1〜5の採点はよくある方法で、規格が定めるルールではありません。'),
        RI_M.concat(keys('z', 3)), [], null, 4200),
      ri(['- 過剰投与：重大さ 5 × 確率 3 = 15'],
        f('過剰投与：重大さ {0} × 確率 {1} = <b>{2}</b>。赤のゾーンなので、低減が必要です。', RI_SEV, RI_P0, RI_S0),
        hd('一つのリスクを採点する') + li('重大さ 5：死亡や重傷につながるおそれ。') + li('確率 3：コントロールがなければ時々起こりうる。'),
        RI_M.concat(keys('z', 3), ['mk', 'sc0']), [], riMk(RI_P0), 4000),
      ri(['# この順番でコントロールする', '- 1 本質的に安全な設計', '- 2 機器や工程での防護手段', '- 3 安全のための情報（表示、教育）'],
        'コントロールには決まった順番があります。<b>まず安全な設計</b>、次に防護手段、安全のための情報は最後です。',
        hd('コントロールの順番') + li('設計でハザードをなくすか、起こりにくくできます。') + li('警告だけでは、人が決して間違えないことが前提になります。'),
        RI_M.concat(keys('h', 3), ['mk', 'sc0']), [], riMk(RI_P0), 4200),
      ri(['- フリーフロー防止セット＋閉塞アラーム：確率 3 → 1'],
        f('フリーフロー防止セットと閉塞アラームで、確率は {0} から <b>{1}</b> に下がります。重大さは {2} のままです。', RI_P0, RI_P1, RI_SEV),
        hd('コントロールの効果') + li('コントロールは通常、確率を下げます。重大さはほとんど変わりません。') + li('各コントロールは<b>検証</b>します：毎回確実に働くか。'),
        RI_M.concat(keys('h', 3), ['mk']), [], function (a) { riMk(RI_P1)(a); mark(a, keys('h', 3), ['h0', 'h1'], 'on'); }, 4000),
      ri(['- 残留リスク 5 × 1 = 5：受容可能、ベネフィットが上回る'],
        f('残留リスク {0} × {1} = <b>{2}</b>：受容可能で、治療のベネフィットがそれを上回ります。', RI_SEV, RI_P1, RI_S1),
        hd('ベネフィット・リスク') + li('医療上のベネフィットが、残るリスクを上回る必要があります。') + li('残留リスクは添付文書・取扱説明書で開示します。'),
        RI_M.concat(keys('h', 3), ['mk', 'sc1']), [], function (a) { riMk(RI_P1)(a); mark(a, keys('h', 3), ['h0', 'h1'], 'on'); }, 4000),
      ri(['- 3 安全のための情報（表示、教育）', '- コントロールが新しいリスクを生まないか確認（アラーム疲労）'],
        'コントロール自体も確認します。<b>アラームが多すぎる</b>とスタッフが無視するようになり、それが新たなリスクです。',
        hd('コントロールが生む新たなリスク') + li('安全のための情報は最後ですが、それでも必要です。') + li('ユーザビリティエンジニアリングで、実際の使用者とアラームを試験します。'),
        RI_M.concat(keys('h', 3), ['mk', 'nr']), [], function (a) { riMk(RI_P1)(a); mark(a, keys('h', 3), ['h2'], 'on'); }, 4000),
      ri(['# まとめ', 'まず設計でリスクを取り除く。警告は最後'],
        'まず設計でリスクを取り除き、<b>警告は最後</b>です。市場のデータでリスクファイルを最新に保ちます。',
        hd('覚えておくこと') + li('苦情から、確率の見積もりが誤っていたとわかることがあります。') + li('そのときはリスクファイルとコントロールを更新します。'),
        RI_M.concat(['mk', 'sc1', 'moral']), [], riMk(RI_P1), 4200)
    ]
  });

  /* ======================= 2. Post-market surveillance and field actions ======================= */
  var pmCode = [
    '# 市場で機器を見守る',
    '- 情報源：苦情、サービス、文献、レジストリ',
    '',
    '# 苦情処理',
    '- すべての苦情を記録・評価し、報告対象かを判断する',
    '- 重大な不具合は期限内に規制当局へ報告する',
    '',
    '# シグナルの傾向を見る（架空の IP-3）',
    '- 月ごとのアラーム苦情：6 5 7 6 8 11 15 21',
    '- 基準値は月6件 · 警戒限界は12件',
    '- 7か月目に限界を超える：調査を開始',
    '',
    '# 市場での対応を決める',
    '- リスク評価：どれほど重大か、何台か',
    '- ファームウェア 3.8 は 12,000 台中 3,600 台で稼働',
    '- 選択肢：使用者への通知、ソフト修正、現地での改修、回収',
    '',
    '# ループを閉じる',
    '- CAPA で原因を直す · リスクファイルと設計を更新',
    '',
    '# まとめ',
    '傾向分析は、けが人が出る前に問題を見つける'
  ];
  var pmAt = finder('md-postmarket', pmCode);
  var PM_N = [6, 5, 7, 6, 8, 11, 15, 21];
  var PM_BASE = sum(PM_N.slice(0, 4)) / 4, PM_LIM = 2 * PM_BASE;
  var PM_FIRST = PM_N.findIndex(function (n) { return n > PM_LIM; });
  var PM_FLEET = 12000, PM_AFF = 3600, PM_PCT = 100 * PM_AFF / PM_FLEET;
  if (PM_BASE !== 6 || PM_LIM !== 12 || PM_FIRST !== 6 || PM_PCT !== 30) throw new Error('md-postmarket: data');
  var PM_PX = 8, PM_Y0 = 290, PM_CX = function (k) { return 110 + k * 42; };
  var PM_SRC = [['苦情', 'red'], ['サービス報告', 'amber'], ['文献', 'blue'], ['レジストリ', 'purple']];
  var PM_FL = [['記録', 'すべての苦情', 'gray'], ['評価', '何が起きた？', 'blue'], ['報告対象？', 'ルールに照らす', 'amber']];
  var PM_OPT = [['使用者への通知', '暫定措置', 'blue'], ['ソフト修正', 'ファームウェアを更新', 'green'],
    ['現地での改修', '病院で修理', 'amber'], ['回収', '機器を引き取る', 'red']];
  var PM_LOOP = [['市場のシグナル', 'red'], ['CAPA', 'amber'], ['設計とリスクファイル', 'blue'], ['市場で修正', 'green']];
  var PM_LXY = [[155, 46], [300, 146], [155, 246], [10, 146]];
  var PM_ALL = ['pms', 'f3', 'f4', 'bl', 'lim', 'inv', 'rk', 'ub0', 'ub1', 'side', 'moral']
    .concat(keys('sc', 4), keys('f', 3), keys('c', 8), keys('mo', 8), keys('o', 4), keys('lo', 4));
  var PM_W = ['fw0', 'fw1', 'fw2', 'fw3', 'wb', 'wl'].concat(keys('sw', 4), keys('lw', 4));
  var pmCols = function (n) { return keys('c', n).concat(keys('mo', n)); };
  var pm = lesson(PM_ALL, PM_W, pmAt, function (a) { mark(a, keys('o', 4), [], 'on'); });
  S.push({
    level: 'adv', id: 'md-postmarket', title: '市販後調査と市場での対応', pillar: '市販後', file: 'postmarket.md',
    tag: '発売後、メーカーは<b>市場のシグナルの傾向</b>を事前に決めた限界と比べ、患者が傷つく前に対応します。',
    code: pmCode.join('\n'),
    html: svg(PM_SRC.map(function (s, k) { return wire($('sw' + k), 'M 160 ' + (84 + k * 64) + ' C 225 ' + (84 + k * 64) + ' 225 190 290 190', {}); }).join('') +
        wire($('fw0'), 'M 150 105 L 170 105', {}) + wire($('fw1'), 'M 300 105 L 320 105', {}) + wire($('fw2'), 'M 385 140 L 385 210', {}) +
        wire($('fw3'), 'M 345 140 C 330 175 260 180 245 210', { cls: 'dashed' }) +
        wire($('wb'), 'M 104 ' + (PM_Y0 - PM_BASE * PM_PX) + ' L 444 ' + (PM_Y0 - PM_BASE * PM_PX), { cls: 'dashed' }) +
        wire($('wl'), 'M 104 ' + (PM_Y0 - PM_LIM * PM_PX) + ' L 444 ' + (PM_Y0 - PM_LIM * PM_PX), { cls: 'dashed' }) +
        wire($('lw0'), 'M 295 74 C 350 74 370 104 370 146', {}) + wire($('lw1'), 'M 370 202 C 370 256 340 274 295 274', {}) +
        wire($('lw2'), 'M 155 274 C 100 274 80 246 80 202', {}) + wire($('lw3'), 'M 80 146 C 80 100 110 74 155 74', {})) +
      PM_SRC.map(function (s, k) { return chip('sc' + k, 20, 60 + k * 64, 140, 48, s[0], s[1]); }).join('') +
      node('pms', 290, 150, 160, 80, '市販後調査', '製品ごとに1つの計画', 'purple') +
      PM_FL.map(function (s, k) { return node('f' + k, 20 + k * 150, 70, 130, 70, s[0], s[1], s[2]); }).join('') +
      node('f3', 320, 210, 130, 60, '当局へ報告', '重大な不具合', 'red') +
      node('f4', 170, 210, 130, 60, '記録して傾向分析', 'それ以外すべて', 'gray') +
      PM_N.map(function (n, k) {
        return I($('c' + k), PM_CX(k), PM_Y0 - n * PM_PX, '<span>' + n + '</span>', { w: 32, h: n * PM_PX, cls: P + 'col ' + (n > PM_LIM ? 'red' : 'blue') + ' hidden' }) +
          hl('mo' + k, PM_CX(k) - 4, PM_Y0 + 4, 40, 20, f('M{0}', k + 1));
      }).join('') +
      hl('bl', 16, PM_Y0 - PM_BASE * PM_PX - 11, 86, 22, f('基準値 {0}', PM_BASE)) +
      hl('lim', 16, PM_Y0 - PM_LIM * PM_PX - 11, 86, 22, f('限界 {0}', PM_LIM)) +
      tag('inv', 110, 40, 200, '調査を開始', 'red') +
      card('rk', 20, 40, 430, hd('リスク評価 · アラームの不具合') +
        '<div class="field"><i>重大さ</i><b>輸液が止まる。スタッフがアラームに疲れる</b></div>' +
        '<div class="field"><i>範囲</i><b>' + f('ファームウェア 3.8 のみ：{0} 台', num(PM_AFF)) + '</b></div>', 'amber') +
      bar('ub0', 20, 200, 430, 40, f('稼働中 {0} 台', num(PM_FLEET)), 'gray') +
      bar('ub1', 20, 252, Math.round(430 * PM_PCT / 100), 40, f('{0}%', PM_PCT), 'red') +
      PM_OPT.map(function (o, k) { return node('o' + k, 20, 50 + k * 64, 300, 52, o[0], o[1], o[2]); }).join('') +
      PM_LOOP.map(function (l, k) { return node('lo' + k, PM_LXY[k][0], PM_LXY[k][1], 140, 56, l[0], '', l[1]); }).join('') +
      side() + moral('傾向分析は、けが人が出る前に問題を見つける'),
    steps: [
      pm(['# 市場で機器を見守る', '- 情報源：苦情、サービス、文献、レジストリ'],
        '発売後もメーカーは、あらゆる情報源を使って<b>市場の機器を見守る</b>必要があります。',
        hd('市販後調査') + li('製品ごとに書面の計画：情報源、方法、誰がレビューするか。') + li('結果はリスクファイルと次の設計に活かします。'),
        keys('sc', 4).concat(['pms']), keys('sw', 4), null, 3800),
      pm(['# 苦情処理', '- すべての苦情を記録・評価し、報告対象かを判断する', '- 重大な不具合は期限内に規制当局へ報告する'],
        'すべての苦情を記録して評価し、<b>重大な不具合は期限内に規制当局へ報告</b>します。',
        hd('報告対象かどうか') + li('期限は市場と事象の重大さによって異なります。') + li('報告対象でなくても、記録して傾向を見ます。'),
        keys('f', 3).concat(['f3', 'f4']), ['fw0', 'fw1', 'fw2', 'fw3'], null, 4200),
      pm(['# シグナルの傾向を見る（架空の IP-3）', '- 月ごとのアラーム苦情：6 5 7 6 8 11 15 21', '- 基準値は月6件 · 警戒限界は12件'],
        f('IP-3 のアラーム苦情はおよそ<b>月 {0} 件</b>。これが基準値です。', PM_BASE),
        hd('傾向分析') + li('苦情1件で問題が証明されることはまれですが、傾向なら示せます。') + li('合計だけでなく、種類別・バージョン別に数えます。'),
        pmCols(4).concat(['bl']), ['wb'], null, 3800),
      pm(['- 基準値は月6件 · 警戒限界は12件'],
        f('5か月目と6か月目は {0} 件、{1} 件に増えますが、まだ<b>警戒限界 {2} 件</b>（基準値の2倍）未満です。', PM_N[4], PM_N[5], PM_LIM),
        hd('警戒限界') + li('限界は事前に決めておくので、後から議論になりません。') + li('増えているが限界未満：注意して見守ります。'),
        pmCols(6).concat(['bl', 'lim']), ['wb', 'wl'], null, 4000),
      pm(['- 7か月目に限界を超える：調査を開始'],
        f('{0}か月目は <b>{1} 件</b>で限界超え。同じ週に調査が始まります。', PM_FIRST + 1, PM_N[PM_FIRST]),
        hd('調査') + li('技術者が問う：どの機器？ どのバージョン？ どの設定？') + li('ここでは全件がファームウェア 3.8 でした。'),
        pmCols(7).concat(['bl', 'lim', 'inv']), ['wb', 'wl'], function (a) { a.flash($('c6')); }, 4000),
      pm(['# 市場での対応を決める', '- リスク評価：どれほど重大か、何台か', '- ファームウェア 3.8 は 12,000 台中 3,600 台で稼働'],
        f('8か月目は {0} 件。ファームウェア 3.8 は<b>{2} 台中 {1} 台</b>（{3}%）で稼働しており、これが対象です。', PM_N[7], num(PM_AFF), num(PM_FLEET), PM_PCT),
        hd('重大さと範囲') + li('誤アラームは輸液を止め、スタッフを疲れさせます。') + li('対象バージョンの機器だけが対応の対象です。'),
        ['rk', 'ub0', 'ub1'], [], null, 4200),
      pm(['- 選択肢：使用者への通知、ソフト修正、現地での改修、回収'],
        '対応はリスクに応じて決めます。Kumo は全面回収ではなく、<b>使用者への通知とソフト修正</b>を行います。',
        hd('市場での対応') + li('日本では、回収や現地での改修は当局へ報告します。') + li('リスクを確実に抑えられる、最小限の対応を目指します。'),
        keys('o', 4), [], function (a) { mark(a, keys('o', 4), ['o0', 'o1'], 'on'); }, 4200),
      pm(['# ループを閉じる', '- CAPA で原因を直す · リスクファイルと設計を更新'],
        'CAPA で原因を直し、市場から学んだことで<b>リスクファイルと設計を更新</b>します。',
        hd('ループを閉じる') + li('リスクファイルの確率は低すぎたので、修正します。') + li('有効性の確認：アラーム苦情は基準値まで下がったか？'),
        keys('lo', 4), keys('lw', 4), null, 4000),
      pm(['# まとめ', '傾向分析は、けが人が出る前に問題を見つける'],
        'データが正しくレビューされていれば、傾向分析は<b>けが人が出る前に</b>問題を見つけます。',
        hd('覚えておくこと') + li('限界は事前に決める。') + li('毎月、種類別・バージョン別に傾向をレビューする。'),
        pmCols(8).concat(['bl', 'lim', 'moral']), ['wb', 'wl'], null, 4200)
    ]
  });

  /* ======================= 3. Software, cybersecurity and AI ======================= */
  var dgCode = [
    '# ソフトウェアが機器そのものになるとき',
    '- SaMD：それ自体が医療機器であるソフトウェア',
    '- 機器に組み込まれたソフト：ポンプやモニタのファームウェア',
    '- IEC 62304：医療機器ソフトウェアのライフサイクルプロセス',
    '',
    '# ソフトウェア安全クラス（IEC 62304）',
    '- A：けがの可能性なし · B：重大でないけが · C：重傷または死亡',
    '- ポンプの投与量制御は誤れば死に至りうる：クラス C',
    '',
    '# つながることは、さらされること',
    '- 脅威：攻撃者がポンプの投与量上限を書き換える',
    '- コントロール：認証、署名付きアップデート、ネットワーク分離',
    '- SBOM：全ソフトウェア部品の一覧。脆弱性を追跡するため',
    '',
    '# 機器の中の AI（架空の心電図モデル）',
    '- テストセット：心房細動 200 例、正常 800 例',
    '- 感度 90.0% · 特異度 95.0%',
    '',
    '# 業務の中の AI',
    '- AI が苦情を分類し報告を下書き。判断は人',
    '',
    '# AI を管理下に置く',
    '- モデルを固定するか、先に当局と変更計画を合意する',
    '- 実環境での性能をドリフトがないか監視する',
    '',
    '# まとめ',
    'ソフトウェアと AI も機器の一部として、設計し、試験し、見守る'
  ];
  var dgAt = finder('md-digital', dgCode);
  var DG_AF = 200, DG_NO = 800, DG_TP = 180, DG_TN = 760;
  var DG_FN = DG_AF - DG_TP, DG_FP = DG_NO - DG_TN;
  var DG_SE = (100 * DG_TP / DG_AF).toFixed(1), DG_SP = (100 * DG_TN / DG_NO).toFixed(1);
  var DG_FTP = 168, DG_FSE = (100 * DG_FTP / DG_AF).toFixed(1);
  if (DG_FN !== 20 || DG_FP !== 40 || DG_SE !== '90.0' || DG_SP !== '95.0' || DG_FSE !== '84.0') throw new Error('md-digital: data');
  var DG_CL = [['クラス A', 'けがの可能性なし', 'green', 50, '基本'], ['クラス B', '重大でないけが', 'amber', 90, '多め'], ['クラス C', '重傷または死亡', 'red', 136, '最多']];
  var DG_CT = ['認証：既知のユーザーとシステムだけ', '署名付きアップデート：Kumo のファームウェアだけが動く', '分離：ポンプは専用ネットワークに'];
  var DG_SB = [['リアルタイム OS', '3.2'], ['TLS ライブラリ', '2.6'], ['Bluetooth スタック', '5.0'], ['UI ツールキット', '7.1']];
  var DG_CM = [['tp', 150, 80, f('{0} 件検出', DG_TP), 'green'], ['fn', 300, 80, f('{0} 件見逃し', DG_FN), 'red'],
    ['fp', 150, 160, f('誤アラーム {0} 件', DG_FP), 'amber'], ['tn', 300, 160, f('{0} 件正解', DG_TN), 'green']];
  var DG_BK = [['報告対象の可能性', 'red'], ['製品の不具合', 'amber'], ['質問・不具合なし', 'gray']];
  var DG_V = [['モデル v1.0', '固定', 'blue'], ['変更計画', '事前に合意', 'purple'], ['モデル v1.1', '計画の範囲で再学習', 'green']];
  var DG_ALL = ['sa', 'si', 'iec', 'pc', 'np', 'nn', 'ns', 'na', 'th', 'bk', 'sb', 'sv', 'cha', 'chn', 'rha', 'rhn', 'se', 'sp',
    'ib', 'ai', 'hu', 'ai2', 'df', 'side', 'moral']
    .concat(keys('k', 3), keys('d', 3), keys('ct', 3), DG_CM.map(function (c) { return c[0]; }), keys('b', 3), keys('v', 3));
  var DG_W = ['nw0', 'nw1', 'nw2', 'aw0', 'aw1', 'aw2', 'aw3', 'aw4', 'vw0', 'vw1'];
  var DG_NET = ['np', 'nn', 'ns', 'na'];
  var DG_CMI = DG_CM.map(function (c) { return c[0]; }).concat(['cha', 'chn', 'rha', 'rhn']);
  var dg = lesson(DG_ALL, DG_W, dgAt, function (a) { mark(a, keys('k', 3), [], 'on'); });
  S.push({
    level: 'adv', id: 'md-digital', title: 'ソフトウェア、サイバーセキュリティ、AI', pillar: 'デジタル', file: 'digital.md',
    tag: 'ソフトウェアは機器そのものになりえます。つながれば<b>守る</b>必要があり、AI は<b>試験し、見守る</b>必要があります。',
    code: dgCode.join('\n'),
    html: svg(wire($('nw0'), 'M 150 222 L 170 222', {}) + wire($('nw1'), 'M 290 212 C 305 170 305 130 320 122', {}) +
        wire($('nw2'), 'M 320 318 C 300 290 300 250 290 232', { cls: 'dashed' }) +
        wire($('aw0'), 'M 150 112 L 170 112', {}) +
        range(3).map(function (k) { return wire($('aw' + (k + 1)), 'M 290 112 C 305 112 305 ' + (68 + k * 70) + ' 320 ' + (68 + k * 70), {}); }).join('') +
        wire($('aw4'), 'M 385 236 L 385 258', {}) +
        wire($('vw0'), 'M 150 95 L 170 95', {}) + wire($('vw1'), 'M 300 95 L 320 95', {})) +
      node('sa', 20, 70, 200, 100, 'HeartScan アプリ', 'SaMD：ソフト単体', 'purple') +
      node('si', 240, 70, 210, 100, 'IP-3 ポンプのファームウェア', '機器に組み込まれたソフト', 'blue') +
      tag('iec', 20, 200, 430, 'どちらも IEC 62304 に従う', 'gray') +
      DG_CL.map(function (c, k) {
        return node('k' + k, 20 + k * 146, 50, 136, 140, c[0], c[1], c[2]) + bar('d' + k, 20 + k * 146, 206, c[3], 32, c[4], c[2]);
      }).join('') +
      node('pc', 312, 270, 136, 56, 'IP-3 の投与量制御', 'クラス C', 'red') +
      DG_CT.map(function (t, k) { return tag('ct' + k, 20, 40 + k * 46, 290, t, 'green'); }).join('') +
      node('np', 20, 190, 130, 64, 'IP-3 ポンプ', '病棟で使用', 'blue') +
      node('nn', 170, 190, 120, 64, '病院ネットワーク', '', 'gray') +
      node('ns', 320, 90, 130, 64, '薬剤ライブラリサーバ', '投与量上限', 'purple') +
      node('na', 320, 290, 130, 56, '攻撃者', '', 'red') +
      tag('th', 20, 356, 430, '脅威：誰も気づかないうちに投与量上限が変わる', 'red') +
      tag('bk', 296, 250, 80, '遮断', 'gray') +
      card('sb', 20, 40, 430, hd('SBOM · IP-3 ファームウェア 4.2（架空）') +
        DG_SB.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''), 'blue') +
      tag('sv', 20, 250, 430, 'TLS ライブラリ 2.6 に新たな欠陥 → リスク評価 → 4.3 で修正', 'red') +
      hl('cha', 150, 50, 140, 24, 'モデルの判定：心房細動') + hl('chn', 300, 50, 140, 24, 'モデルの判定：正常') +
      blab('rha', 20, 80, 120, 70, '実際は心房細動') + blab('rhn', 20, 160, 120, 70, '実際は正常') +
      DG_CM.map(function (c) { return cell(c[0], c[1], c[2], 140, 70, c[3], c[4]); }).join('') +
      tag('se', 20, 256, 210, f('感度 {0} ÷ {1} = {2}%', DG_TP, DG_AF, DG_SE), 'green') +
      tag('sp', 240, 256, 210, f('特異度 {0} ÷ {1} = {2}%', DG_TN, DG_NO, DG_SP), 'green') +
      node('ib', 20, 80, 130, 64, '新しい苦情', '', 'gray') + node('ai', 170, 80, 120, 64, 'AI トリアージ', '分類と下書き', 'purple') +
      DG_BK.map(function (b, k) { return node('b' + k, 320, 40 + k * 70, 130, 56, b[0], '', b[1]); }).join('') +
      node('hu', 170, 258, 280, 52, '品質保証の担当者が確認して判断', '', 'green') +
      tag('ai2', 20, 326, 430, '下書きは AI、判断は人。すべての判断を記録', 'blue') +
      DG_V.map(function (v, k) { return node('v' + k, 20 + k * 150, 60, 130, 70, v[0], v[1], v[2]); }).join('') +
      tag('df', 20, 170, 430, f('市場での確認：新しいセンサーで感度 {0}% → 調査', DG_FSE), 'amber') +
      side() + moral('ソフトウェアと AI も機器の一部として、設計し、試験し、見守る'),
    steps: [
      dg(['# ソフトウェアが機器そのものになるとき', '- SaMD：それ自体が医療機器であるソフトウェア', '- 機器に組み込まれたソフト：ポンプやモニタのファームウェア', '- IEC 62304：医療機器ソフトウェアのライフサイクルプロセス'],
        'ソフトウェアは単体で機器になる（<b>SaMD</b>）ことも、ポンプのファームウェアのように機器の中で動くこともあります。どちらも <b>IEC 62304</b> に従います。',
        hd('医療機器ソフトウェア') + li('SaMD の例：心電図を解析するアプリ。') + li('IEC 62304 は、医療機器ソフトの計画・開発・試験・保守の進め方を定めます。'),
        ['sa', 'si', 'iec'], [], null, 4200),
      dg(['# ソフトウェア安全クラス（IEC 62304）', '- A：けがの可能性なし · B：重大でないけが · C：重傷または死亡'],
        'IEC 62304 は、寄与しうる最悪の危害に応じてソフトウェアを<b>安全クラス A、B、C</b> に分けます。',
        hd('安全クラス') + li('クラスが高いほど、設計・試験・レビューの文書化が増えます。') + li('ソフトの外にあるリスクコントロールで、クラスを下げられることがあります。'),
        keys('k', 3).concat(keys('d', 3)), [], null, 4000),
      dg(['- ポンプの投与量制御は誤れば死に至りうる：クラス C'],
        'ポンプの投与量制御は故障すれば死亡につながりうるため<b>クラス C</b>。最も厳格なプロセスです。',
        hd('クラス C の作業') + li('ソフトウェアユニットまでの詳細設計。') + li('ユニットテスト、結合テスト、完全なトレーサビリティ。'),
        keys('k', 3).concat(keys('d', 3), ['pc']), [], function (a) { mark(a, keys('k', 3), ['k2'], 'on'); }, 3800),
      dg(['# つながることは、さらされること', '- 脅威：攻撃者がポンプの投与量上限を書き換える'],
        'ネットワーク接続のポンプは薬剤ライブラリサーバと通信します。ネットワーク上の攻撃者が<b>投与量上限を書き換える</b>おそれがあります。',
        hd('サイバー脅威 = 安全リスク') + li('サイバーセキュリティのリスクも、他のハザードと同じくリスクファイルに入れます。') + li('病院では多くの古い機器が共有ネットワーク上で動いています。'),
        DG_NET.concat(['th']), ['nw0', 'nw1', 'nw2'], null, 4000),
      dg(['- コントロール：認証、署名付きアップデート、ネットワーク分離'],
        '何層ものコントロールで攻撃を防ぎます：<b>認証、署名付きアップデート、ポンプ専用ネットワーク</b>。',
        hd('多層防御') + li('一つのコントロールだけでは足りません。') + li('セキュリティは設計に組み込み、侵入テストも含めて試験します。'),
        DG_NET.concat(keys('ct', 3), ['bk']), ['nw0', 'nw1'], null, 4200),
      dg(['- SBOM：全ソフトウェア部品の一覧。脆弱性を追跡するため'],
        '<b>SBOM</b> はファームウェアの全部品を一覧にしたもの。新たに公表された欠陥をすぐ見つけて修正できます。',
        hd('SBOM') + li('ソフトウェア部品表：全部品の名前とバージョン。') + li('現在、多くの規制当局が申請時に提出を求めています。'),
        ['sb', 'sv'], [], null, 4000),
      dg(['# 機器の中の AI（架空の心電図モデル）', '- テストセット：心房細動 200 例、正常 800 例', '- 感度 90.0% · 特異度 95.0%'],
        f('心電図モデルは心房細動 {1} 例中 {0} 例を検出（<b>感度 {2}%</b>）し、正常 {4} 例中 {3} 例を正しく正常と判定します（{5}%）。', DG_TP, DG_AF, DG_SE, DG_TN, DG_NO, DG_SP),
        hd('臨床性能') + li('見逃し（偽陰性）と誤アラームでは、生じる害が異なります。') + li('テストセットは想定する患者に合っている必要があります。'),
        DG_CMI.concat(['se', 'sp']), [], null, 4400),
      dg(['# 業務の中の AI', '- AI が苦情を分類し報告を下書き。判断は人'],
        'AI は社内でも役立ちます。<b>苦情を分類して報告を下書き</b>し、担当者が判断します。',
        hd('QMS の中の AI') + li('AI ツールも、他の品質システムソフトと同じく用途に応じてバリデーションします。') + li('報告要否の判断の責任は人が持ち続けます。'),
        ['ib', 'ai', 'hu', 'ai2'].concat(keys('b', 3)), ['aw0', 'aw1', 'aw2', 'aw3', 'aw4'], null, 4200),
      dg(['# AI を管理下に置く', '- モデルを固定するか、先に当局と変更計画を合意する', '- 実環境での性能をドリフトがないか監視する', '# まとめ', 'ソフトウェアと AI も機器の一部として、設計し、試験し、見守る'],
        f('モデルを固定するか事前に<b>変更計画</b>を合意し、市場を見守ります。ここでは新しいセンサーで感度が {0}% に下がりました。', DG_FSE),
        hd('ドリフト') + li('新しいセンサー、患者、病院で性能が変わることがあります。') + li('監視によって、患者に害が及ぶ前にドリフトを見つけます。'),
        keys('v', 3).concat(['df', 'moral']), ['vw0', 'vw1'], null, 4400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-risk': {
      facts: [['ISO 14971', '医療機器にリスクマネジメントを適用するための国際規格'],
        ['ハザード / 危険状態 / 危害', '危害の源 / それへのばく露 / けがそのもの'],
        ['リスク', '危害の発生確率とその重大さの組み合わせ'],
        ['コントロールの順番', '本質的に安全な設計、次に防護手段、最後に安全のための情報'],
        ['残留リスク', 'コントロール後に残るリスク。機器のベネフィットと比べて判断する']],
      pitfalls: ['設計変更ができたのに、警告ラベルを最初のコントロールにする。',
        '受容可能に見せるために重大さの点数を下げる。コントロールで変わるのは通常、確率。',
        '発売時にリスクファイルを閉じ、市場のデータで更新しない。'],
      uses: ['新しいポンプ機能の FMEA ワークショップを進める。', 'ALM ツールで、各リスクコントロールを要求事項と試験にひも付ける。'],
      interview: [{ q: 'コントロールの順番で、ラベルや教育が最後なのはなぜですか？', a: '人が毎回読んで従うことに頼るからです。設計変更や防護手段は人が間違えても働くので、先に検討します。' },
        { q: 'ハザードと危険状態の違いは何ですか？', a: 'ハザードは薬液の過剰投与のような危害の潜在的な源です。危険状態は、フリーフローのラインにつながった患者のように、人がそれにさらされている状態です。' }]
    },
    'md-postmarket': {
      facts: [['市販後調査', '機器が使われる限り、市場のデータを集めてレビューすること'],
        ['苦情', '市販中の機器が品質、安全性、性能で不十分だったという報告すべて'],
        ['不具合報告（ビジランス）', '重大な不具合を期限内に規制当局へ報告すること'],
        ['市場での安全是正措置', 'リスクを下げるための市場での対応：通知、ソフト修正、改修、回収'],
        ['警戒限界', '事前に決めておき、超えたら調査を始める傾向のしきい値']],
      pitfalls: ['苦情の合計だけを見て、増えている一つの種類を見逃す。',
        'データが出てから警戒限界を決める。',
        '一つのバージョンだけの問題で全数回収する、あるいは回収の費用を嫌って対応が不十分になる。'],
      uses: ['種類別・バージョン別・拠点別の月次苦情傾向レポートを作る。', 'UDI とサービスデータで、影響を受けた機器をすべて見つける。'],
      interview: [{ q: 'ソフト修正と回収のどちらにするか、どう決めますか？', a: 'リスクで決めます。危害の重大さ、起こりやすさ、台数、そして暫定措置と修正でリスクを確実に抑えられるか。リスクを確実に抑えられる最小限の対応を選び、理由を記録します。' },
        { q: '警戒限界を事前に決めるのはなぜですか？', a: '調査開始の判断を客観的にし、後から議論にならないようにするためです。傾向分析が体系的に行われていることを監査員に示すことにもなります。' }]
    },
    'md-digital': {
      facts: [['SaMD', 'Software as a Medical Device：ハードウェアの一部ではなく、それ自体が医療機器であるソフトウェア'],
        ['IEC 62304', '医療機器ソフトウェアのライフサイクルプロセス。安全クラス A、B、C'],
        ['SBOM', 'ソフトウェア部品表：全部品とバージョン。脆弱性の追跡に使う'],
        ['感度 / 特異度', '本当の症例を見つけた割合 / 症例でないものを正しく除外した割合'],
        ['AI の変更計画', '米国：事前変更管理計画（PCCP）。日本にも計画した変更を事前に確認する制度がある']],
      pitfalls: ['サイバーセキュリティを、リスクファイル上の患者安全リスクではなく IT 部門の問題として扱う。',
        '想定する患者やセンサーに合わないデータで AI モデルを試験する。',
        '人の確認もバリデーションもなしに、AI ツールに報告要否を判断させる。'],
      uses: ['ファームウェアのバージョンごとに SBOM を保守し、脆弱性情報を監視する。', 'AI モデルの実環境での性能を、施設別・センサー種類別に監視する。'],
      interview: [{ q: 'ポンプの投与量制御ソフトがクラス C なのはなぜですか？', a: '故障すれば死亡や重傷に寄与するおそれがあり、そのリスクがソフトの外で十分に抑えられていないため、IEC 62304 は最も厳格なプロセスを求めます。' },
        { q: 'モデルのドリフトとは何で、どう見つけますか？', a: '実環境のデータが変わる（新しいセンサー、患者、施設）ことで性能が変化することです。市場での性能指標を計画的に監視し、バリデーション時の値と比べて見つけます。' }]
    }
  });
})();
