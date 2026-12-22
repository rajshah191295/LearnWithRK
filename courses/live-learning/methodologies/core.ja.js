/* Software Development Methodologies track — Foundations lessons (level 'core'):
 * what an SDLC is, Waterfall, the V-Model, iterative & incremental development.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or fast-forward lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. CSS: core.css (every class and id prefixed sm1-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral sm1-moral hidden' }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="sm1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) {
    return '<span class="sm1-jp">' + j + '</span> <span class="sm1-ro">' + r + '</span>' + (e ? ' <span class="sm1-en">· ' + e + '</span>' : '');
  };

  /* step line lookup: at('text a', 'text b') -> index (or array) of the first note line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('methodologies core ' + name + ': note line not found: ' + arguments[k]);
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
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  /* a simple schematic person (lesson 4) */
  var FIG = '<svg class="sm1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="sm1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="sm1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="sm1-eye" cx="27" cy="18.5" r="1.8"/><circle class="sm1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="sm1-mo" d="M26 27 Q32 24 38 27"/></svg>';

  var S = [];

  /* ======================= 1. What a Software Development Life Cycle is ======================= */
  var lcCode = [
    '# SDLC · ソフトウェア開発ライフサイクル',
    'すべてのソフトウェア製品がたどる工程',
    'その順序とリズムを決めるのが開発手法',
    '',
    '# 6 つの基本工程',
    '1. 計画：なぜ作るのか？予算、チーム、日程',
    '2. 要件：何をしなければならないか？',
    '3. 設計：どう動かすか？',
    '4. 製造：コードを書いてレビューする',
    '5. テスト：合意どおりに動くか？',
    '6. デプロイと保守：リリース、運用、改善',
    '',
    '# 各工程は成果物を次の工程へ渡す',
    '計画書 → 仕様書 → 設計書 → コード → テスト報告書 → リリース',
    '',
    '# 工数はどこにかかるか',
    '- 初回リリース：製造とテストが最も多い',
    '- 年月がたつと、保守のほうが高くつくことが多い',
    '',
    '# 同じ工程、異なる手法',
    'ウォーターフォール：各工程を順番に 1 回ずつ',
    '反復型 / アジャイル：すべての工程を短いサイクルで繰り返す',
    '',
    '# 日本の SI プロジェクトでは',
    '要件定義 youken teigi · requirements definition',
    '設計 sekkei · design · 製造 seizou · build',
    'テスト tesuto · test · 運用保守 unyou hoshu · maintenance'
  ];
  var lcAt = finder('what-is-sdlc', lcCode);
  /* [name, question, output, kanji, reading, tone, short name] */
  var LC = [
    ['Plan（計画）', 'なぜ？予算、日程', '企画書', '企画', 'kikaku', 'purple', 'Plan（計画）'],
    ['要件定義', '何をすべきか？', '要件定義書', '要件定義', 'youken teigi', 'blue', '要件'],
    ['設計', 'どう動かすか？', '設計書', '設計', 'sekkei', 'amber', '設計'],
    ['製造', 'コードを書く', 'レビュー済みのコード', '製造', 'seizou', 'green', '製造'],
    ['テスト', '合意どおり動くか？', 'test report', 'テスト', 'tesuto', 'red', 'テスト'],
    ['デプロイと保守', 'リリース・運用・修正', '本番リリース', '運用保守', 'unyou hoshu', 'gray', 'デプロイ']
  ];
  /* ShopCo first release: effort per stage in person-weeks */
  var LC_EFF = [2, 6, 8, 14, 8, 2];
  var LC_TOTAL = sum(LC_EFF);
  var LC_MAX = LC_EFF.indexOf(Math.max.apply(null, LC_EFF));
  var LC_BT = Math.round(100 * (LC_EFF[3] + LC_EFF[4]) / LC_TOTAL);
  /* lifetime: first build + yearly maintenance */
  var LC_YEARS = 5, LC_PER_YEAR = 12, LC_MAINT = LC_YEARS * LC_PER_YEAR, LC_LIFE = LC_TOTAL + LC_MAINT;
  var LC_MPCT = Math.round(100 * LC_MAINT / LC_LIFE);
  if (LC.length !== 6 || LC_TOTAL !== 40 || LC_MAX !== 3 || LC_BT !== 55 || LC_LIFE !== 100 || LC_MPCT !== 60) throw new Error('what-is-sdlc: data');

  /* ring geometry: an ellipse of 6 nodes, first at the top, clockwise */
  var LC_C = { x: 232, y: 226 }, LC_RX = 176, LC_RY = 152, LC_W = 136, LC_H = 52;
  var lcPt = function (deg) { var t = deg * Math.PI / 180; return { x: LC_C.x + LC_RX * Math.cos(t), y: LC_C.y + LC_RY * Math.sin(t) }; };
  var LC_BOX = LC.map(function (s, k) { var p = lcPt(-90 + 60 * k); return { x: Math.round(p.x - LC_W / 2), y: Math.round(p.y - LC_H / 2), w: LC_W, h: LC_H }; });
  var lcIn = function (p, b, m) { return p.x > b.x - m && p.x < b.x + b.w + m && p.y > b.y - m && p.y < b.y + b.h + m; };
  /* arrow k: along the ellipse from node k to node k+1, starting and ending just outside the boxes */
  var LC_ARC = LC.map(function (s, k) {
    var d = -90 + 60 * k, e = d + 60;
    while (lcIn(lcPt(d), LC_BOX[k], 3)) d += 0.5;
    while (lcIn(lcPt(e), LC_BOX[(k + 1) % 6], 7)) e -= 0.5;
    if (e - d < 4) throw new Error('what-is-sdlc: ring too tight');
    var p = lcPt(d), q = lcPt(e);
    return 'M ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' A ' + LC_RX + ' ' + LC_RY + ' 0 0 1 ' + q.x.toFixed(1) + ' ' + q.y.toFixed(1);
  });
  var LC_N = ids('sm1-a-n', 6), LC_W_ = ids('sm1-a-w', 6);
  var LC_RING = LC_N.join(' ') + ' sm1-a-mid';
  var LC_EB = ids('sm1-a-eb', 6), LC_EL = ids('sm1-a-el', 6);
  var LC_ALL = LC_N.concat(LC_EB, LC_EL, ['sm1-a-mid', 'sm1-a-side', 'sm1-a-eh', 'sm1-a-et', 'sm1-a-lh', 'sm1-a-lb', 'sm1-a-lm', 'sm1-a-lt',
    'sm1-a-cw', 'sm1-a-ci', 'sm1-a-moral']);
  /* node text: mode 'q' (question), 'out' (output) or 'jp' (Japanese SI name) */
  var lcNodes = function (a, mode, on) {
    LC.forEach(function (s, k) {
      var sub = mode === 'out' ? '→ ' + s[2] : mode === 'jp' ? jp(s[3], s[4]) : s[1];
      a.text('sm1-a-n' + k, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + sub + '</small>');
    });
    mark(a, LC_N, on.map(function (k) { return 'sm1-a-n' + k; }), 'sm1-on');
  };
  var lcMid = function (a, html) { a.text('sm1-a-mid', html); };
  var LC_PX = 18;
  S.push({
    level: 'core', id: 'what-is-sdlc', title: 'ソフトウェア開発ライフサイクルとは', pillar: 'SDLC', file: 'sdlc.md',
    tag: 'すべての製品は同じ<b>工程</b>をたどります。その順序とリズムを決めるのが開発手法です。',
    code: lcCode.join('\n'),
    html: svg(LC_ARC.map(function (d, k) { return wire('sm1-a-w' + k, d, {}); }).join('')) +
      LC.map(function (s, k) {
        var b = LC_BOX[k];
        return I('sm1-a-n' + k, b.x, b.y, '', { w: b.w, h: b.h, cls: 'sm1-node ' + s[5] + ' hidden' });
      }).join('') +
      I('sm1-a-mid', LC_C.x - 80, LC_C.y - 30, '', { w: 160, h: 60, cls: 'sm1-mid hidden' }) +
      I('sm1-a-side', 458, 56, '', { w: 322, cls: 'card gray sm1-side hidden' }) +
      /* effort chart */
      I('sm1-a-eh', 30, 60, 'ShopCo v1 · 工程別の工数（人週）', { w: 410, cls: 'sm1-cap hidden' }) +
      LC.map(function (s, k) {
        return I('sm1-a-el' + k, 20, 96 + k * 44, s[6], { w: 92, h: 30, cls: 'sm1-blab hidden' }) +
          I('sm1-a-eb' + k, 122, 96 + k * 44, '<span>' + LC_EFF[k] + '</span>', { w: LC_EFF[k] * LC_PX, h: 30, cls: 'sm1-bar ' + s[5] + ' hidden' });
      }).join('') +
      I('sm1-a-et', 30, 368, '合計 ' + LC_TOTAL + ' 人週 · 製造 + テスト = ' + LC_BT + '%', { w: 410, cls: 'sm1-tag blue hidden' }) +
      /* lifetime cost */
      I('sm1-a-lh', 30, 100, 'ShopCo · ' + LC_YEARS + ' 年間のコスト（人週）', { w: 410, cls: 'sm1-cap hidden' }) +
      I('sm1-a-lb', 30, 140, '<span>初回開発</span><b>' + LC_TOTAL + '</b>', { w: Math.round(LC_TOTAL * 3.9), h: 62, cls: 'sm1-seg blue hidden' }) +
      I('sm1-a-lm', 30 + Math.round(LC_TOTAL * 3.9), 140, '<span>保守 · ' + LC_YEARS + ' 年 × ' + LC_PER_YEAR + '</span><b>' + LC_MAINT + '</b>', { w: Math.round(LC_MAINT * 3.9), h: 62, cls: 'sm1-seg amber hidden' }) +
      I('sm1-a-lt', 30, 230, LC_MPCT + '% は初回リリース後に発生（生涯コストに占める割合）', { w: 390, cls: 'sm1-tag amber hidden' }) +
      /* same stages, different methods */
      I('sm1-a-cw', 24, 60, hd('ウォーターフォール · 1 回の通し') +
        '<div class="row">' + LC.map(function (s, k) { return '<span class="chip ' + s[5] + '">' + s[6] + '</span>' + (k < 5 ? '<i class="sm1-arr">→</i>' : ''); }).join('') + '</div>' +
        li('リリースは最後に 1 回'), { w: 416, cls: 'card blue hidden' }) +
      I('sm1-a-ci', 24, 230, hd('反復型 / アジャイル · 短いループを何度も') +
        '<div class="row">' + range(3).map(function (n) {
          return '<span class="sm1-loop">' + LC.slice(1, 5).map(function (s) { return '<i class="' + s[5] + '">' + s[6].charAt(0) + '</i>'; }).join('') + '<b>↻ ' + (n + 1) + '</b></span>';
        }).join('') + '<span class="sm1-arr">…</span></div>' +
        li('ループのたびに動くソフトウェア'), { w: 416, cls: 'card green hidden' }) +
      moral('sm1-a-moral', 440, 392, 360, '同じ工程 — リズムを決めるのは手法'),
    steps: [
      { line: lcAt('# SDLC', 'すべてのソフトウェア製品'), say: '<b>ソフトウェア開発ライフサイクル</b>（SDLC）とは、すべての製品がアイデアから廃止までにたどる工程の集まりです。', run: function (a) {
        lcNodes(a, 'q', []); lcMid(a, '<b>SDLC</b><small>ShopCo のオンラインショップ</small>');
        a.text('sm1-a-side', hd('SDLC') + li('仕事がたどる<b>工程</b>：アイデアから動くソフトウェアへ。そして次のバージョンのために、また最初へ戻ります。') +
          li('例：<b>ShopCo</b> は、顧客がオンラインで注文できるようにしたいと考えています。サイクルを一周たどってみましょう。'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
      }, wait: 3600 },
      { line: lcAt('1. 計画', '2. 要件'), say: 'まず<b>計画</b>（なぜ作るのか、予算、日程）、次に<b>要件定義</b>で、具体的に何をしなければならないかを決めます。', run: function (a) {
        lcNodes(a, 'q', [0, 1]); lcMid(a, '<b>SDLC</b><small>ShopCo のオンラインショップ</small>');
        a.text('sm1-a-side', hd('1–2 · 計画 → 要件定義') +
          li('<b>計画</b>：目標は「オンライン販売」、チームは 4 人、春にリリース。') +
          li('<b>要件定義</b>：顧客が商品を検索し、カートに入れ、カードで支払えること。'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        a.send('sm1-a-n0', 'sm1-a-n1', '目標');
      }, wait: 3600 },
      { line: lcAt('3. 設計', '4. 製造'), say: '<b>設計</b>でどう動かすかを決め、<b>製造</b>で設計をレビュー済みのコードにします。', run: function (a) {
        lcNodes(a, 'q', [2, 3]); lcMid(a, '<b>SDLC</b><small>ShopCo のオンラインショップ</small>');
        a.text('sm1-a-side', hd('3–4 · 設計 → 製造') +
          li('<b>設計</b>：画面、データベースのテーブル、各部品のやり取りの方法。') +
          li('<b>製造</b>：開発者がコードを書き、変更ごとにチームメイトがレビューします。'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        a.send('sm1-a-n2', 'sm1-a-n3', '設計');
      }, wait: 3600 },
      { line: lcAt('5. テスト', '6. デプロイ'), say: '<b>テスト</b>で合意どおりに動くかを確かめ、<b>デプロイ</b>して運用・保守します。そしてフィードバックが次のサイクルを始めます。', run: function (a) {
        lcNodes(a, 'q', [4, 5]); lcMid(a, '<b>v2</b><small>フィードバックが次のサイクルを始める</small>');
        a.text('sm1-a-side', hd('5–6 · テスト → デプロイと保守') +
          li('<b>テスト</b>：決済で本当に正しい金額が請求されるか？') +
          li('<b>デプロイと保守</b>：本番公開し、監視し、バグを直し、機能を追加する。') +
          li('ユーザーのフィードバックが<b>次の計画</b>につながります。だからサイクルなのです。'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        a.send('sm1-a-n5', 'sm1-a-n0', 'フィードバック');
      }, wait: 3800 },
      { line: lcAt('# 各工程は成果物を', '計画書 → 仕様書'), say: '各工程は<b>成果物</b>（計画書、仕様書、設計書、コード）を作り、次の工程はそれをもとに作業します。', run: function (a) {
        lcNodes(a, 'out', range(6)); lcMid(a, '<b>成果物</b><small>それぞれが次の工程へ</small>');
        a.text('sm1-a-side', hd('成果物（デリバラブル）') +
          li('明確な成果物があれば、次の工程は推測せずに始められます。') +
          li('成果物の欠落や曖昧さこそ、多くのプロジェクトがつまずく原因です。') +
          li('手法の違いは<b>どこまで</b>文書に書くかであって、これらの工程があるかどうかではありません。'));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side');
        wires(a, LC_W_, LC_W_.join(' '));
        range(5).forEach(function (k) { a.later(k * 380, function () { a.send('sm1-a-n' + k, 'sm1-a-n' + (k + 1), '▪'); }); });
      }, wait: 4000 },
      { line: lcAt('# 工数はどこにかかるか', '- 初回リリース'), say: 'ShopCo の初回リリースでは、<b>製造</b>が最大の工程です（' + LC_EFF[3] + ' / ' + LC_TOTAL + ' 人週）。製造とテストの合計は ' + LC_BT + '%.', run: function (a) {
        a.text('sm1-a-side', hd('工数（初回リリース）') +
          li('<b>人週</b> = 1 人が 1 週間働く量。') +
          li('製造 ' + LC_EFF[3] + ' + テスト ' + LC_EFF[4] + ' = ' + (LC_EFF[3] + LC_EFF[4]) + ' / ' + LC_TOTAL + ' (' + LC_BT + '%).') +
          li('要件定義と設計は小さいけれど、その後のすべてを方向づけます。'));
        paint(a, LC_ALL, LC_EB.concat(LC_EL).join(' ') + ' sm1-a-eh sm1-a-et sm1-a-side');
        wires(a, LC_W_, '');
        a.flash('sm1-a-eb' + LC_MAX);
      }, wait: 4000 },
      { line: lcAt('- 年月がたつと'), say: 'しかしソフトウェアは何年も使われます。 ' + LC_YEARS + ' 年間の保守に ShopCo は ' + LC_MAINT + ' 人週を費やしました。全体の ' + LC_MPCT + '% です。', run: function (a) {
        a.text('sm1-a-side', hd('長く続くコスト') +
          li('バグ修正、セキュリティ更新、新機能、新しいブラウザへの対応…') +
          li('システムの生涯で見ると、保守が<b>最大</b>のコストになることがよくあります。') +
          li('だから変更に備えて設計します：わかりやすいコード、テスト、後で誰かが読める文書。'));
        paint(a, LC_ALL, 'sm1-a-lh sm1-a-lb sm1-a-lm sm1-a-lt sm1-a-side');
        wires(a, LC_W_, '');
      }, wait: 3800 },
      { line: lcAt('# 同じ工程', 'ウォーターフォール：', '反復型 / アジャイル'), say: '手法は<b>同じ工程</b>を異なるリズムで回します。ウォーターフォールは各工程を 1 回ずつ、反復型の手法は何度もループします。', run: function (a) {
        a.text('sm1-a-side', hd('開発手法 = リズム') +
          li('<b>ウォーターフォール</b>：長い通しを 1 回。次のレッスンで扱います。') +
          li('<b>反復型 / アジャイル</b>：小さなループ。毎回、動くソフトウェアで終わります。') +
          li('どちらが常に優れているわけではありません。プロジェクト次第です。'));
        paint(a, LC_ALL, 'sm1-a-cw sm1-a-ci sm1-a-side');
        wires(a, LC_W_, '');
      }, wait: 4000 },
      { line: lcAt('# 日本の SI', '要件定義', '設計 sekkei', 'テスト tesuto'), say: '日本の SI（システムインテグレーション）プロジェクトでは、同じ工程がこれらの名前で登場します。', run: function (a) {
        lcNodes(a, 'jp', []); lcMid(a, '<b>開発工程</b><small>kaihatsu koutei · dev process</small>');
        a.text('sm1-a-side', hd('日本の SI での呼び名') +
          li(jp('企画', 'kikaku', '企画・計画')) +
          li(jp('要件定義', 'youken teigi', 'システムに求めることを決める')) +
          li(jp('設計', 'sekkei', '設計（基本設計 + 詳細設計）')) +
          li(jp('製造', 'seizou', '製造 / コーディング')) +
          li(jp('運用保守', 'unyou hoshu', '運用と保守')));
        paint(a, LC_ALL, LC_RING + ' sm1-a-side sm1-a-moral');
        wires(a, LC_W_, LC_W_.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Waterfall ======================= */
  var wfCode = [
    '# ウォーターフォール · フェーズを 1 つずつ順に',
    '各フェーズは次が始まる前に完了する',
    '名前の由来は Royce（1970）のカスケード図',
    'Royce 自身、1 回きりの通しは危険だと警告した',
    '',
    '# ShopCo 受注システム · 26 週間の計画',
    '要件定義 → 設計 → 製造 → テスト → デプロイ',
    '',
    '# ゲート（フェーズ間の関門）',
    '- レビューと承認：各フェーズの最後に',
    '- 承認済みの文書がベースラインになる',
    '- 承認後の変更 → 変更要求',
    '',
    '# 遅い変更のコスト',
    '- 遅い変更は前のすべての成果物に及ぶ',
    '- 見つかるのが遅いほど、コストは高くなる',
    '',
    '# 強み',
    '✓ 範囲・予算・日程が最初から明確',
    '✓ 文書が充実し、監査や引き継ぎがしやすい',
    '',
    '# 弱み',
    '✗ ユーザーが動くソフトウェアを見られるのは終盤だけ',
    '✗ フィードバックが遅く、変更は高くつく',
    '',
    '# 向いているケース',
    '安定した要件、固定契約、規制のある業務'
  ];
  var wfAt = finder('waterfall', wfCode);
  /* [phase, weeks, tone, output] */
  var WF = [['要件定義', 4, 'blue', 'requirements spec'], ['設計', 5, 'purple', 'design document'], ['製造', 9, 'green', 'code'],
    ['テスト', 6, 'amber', 'test report'], ['デプロイ', 2, 'gray', 'release']];
  var WF_WEEKS = sum(WF.map(function (p) { return p[1]; }));
  var WF_CR = 20;                                   /* week the change request arrives */
  var WF_RW = [0.5, 1, 1.5];                        /* rework weeks on requirements, design, build */
  var WF_EXTRA = sum(WF_RW);
  var WF_SLIP = Math.round(100 * WF_EXTRA / WF_WEEKS);
  /* cost to make one change, by the phase it is found in (illustrative ratios) */
  var WF_COST = [['要件定義', 1], ['設計', 3], ['製造', 7], ['テスト', 15], ['リリース後', 40]];
  /* start week of each phase, with `extra` weeks added to Test */
  var wfStarts = function (extra) {
    var s = [], t = 0;
    WF.forEach(function (p, k) { s.push(t); t += p[1] + (k === 3 ? extra : 0); });
    return s;
  };
  var WF_S0 = wfStarts(0);
  if (WF_WEEKS !== 26 || WF_EXTRA !== 3 || WF_SLIP !== 12 || !(WF_CR >= WF_S0[3] && WF_CR < WF_S0[3] + WF[3][1]) ||
    WF_COST[3][1] !== 15 || wfStarts(WF_EXTRA)[4] + WF[4][1] !== 29) throw new Error('waterfall: data');
  /* Gantt geometry */
  var WF_X0 = 170, WF_PX = 20, WF_Y0 = 96, WF_DY = 46, WF_BH = 30;
  var wfX = function (w) { return WF_X0 + w * WF_PX; };
  var wfY = function (k) { return WF_Y0 + k * WF_DY; };
  var WF_TICKS = [0, 4, 8, 12, 16, 20, 24, 28];
  var WF_CS = ids('sm1-b-c', 5), WF_CA = ids('sm1-b-ca', 4), WF_GL = ids('sm1-b-l', 5), WF_GB = ids('sm1-b-b', 5),
    WF_GG = ids('sm1-b-g', 5), WF_RWI = ids('sm1-b-r', 3), WF_TK = ids('sm1-b-k', WF_TICKS.length);
  var WF_GANTT = WF_GL.concat(WF_GB, WF_TK).join(' ') + ' sm1-b-wk';
  var WF_ALL = WF_CS.concat(WF_GL, WF_GB, WF_GG, WF_RWI, WF_TK, ['sm1-b-royce', 'sm1-b-wk', 'sm1-b-bot', 'sm1-b-cr', 'sm1-b-ch',
    'sm1-b-cn', 'sm1-b-cy', 'sm1-b-pro', 'sm1-b-con', 'sm1-b-fit', 'sm1-b-moral']);
  var WF_WIRES = WF_CA.concat(['sm1-b-ax', 'sm1-b-back', 'sm1-b-curve']);
  /* lay the Gantt out with `extra` weeks of rework added to Test */
  var wfPlan = function (a, extra) {
    var st = wfStarts(extra);
    WF.forEach(function (p, k) {
      var len = p[1] + (k === 3 ? extra : 0);
      a.move('sm1-b-b' + k, wfX(st[k]), wfY(k));
      a.css('sm1-b-b' + k, 'width', (len * WF_PX) + 'px');
      a.move('sm1-b-g' + k, wfX(st[k] + len) - 9, wfY(k) + 6);
    });
  };
  /* cost bars */
  var WF_CU = 6, WF_CB = 372;
  var wfCx = function (k) { return 120 + k * 124; };
  S.push({
    level: 'core', id: 'waterfall', title: 'ウォーターフォール：フェーズ、ゲート、遅い変更のコスト', pillar: 'ウォーターフォール', file: 'waterfall.md',
    tag: '各フェーズを終えて<b>承認</b>し、次へ進みます。明快で予測しやすい一方、遅い変更は高くつきます。',
    code: wfCode.join('\n'),
    html: svg(
      WF.slice(0, 4).map(function (p, k) {
        var x = 30 + k * 150, y = 56 + k * 64;
        return wire('sm1-b-ca' + k, 'M ' + (x + 140) + ' ' + (y + 23) + ' L ' + (x + 182) + ' ' + (y + 23) + ' L ' + (x + 182) + ' ' + (y + 62), {});
      }).join('') +
      wire('sm1-b-ax', 'M ' + wfX(0) + ' 86 L ' + wfX(29) + ' 86', { marker: 'none' }) +
      wire('sm1-b-back', 'M ' + wfX(WF_CR) + ' ' + (wfY(3) - 2) + ' L ' + wfX(WF_CR) + ' ' + (wfY(0) + 2), { cls: 'sm1-wr' }) +
      wire('sm1-b-curve', 'M ' + WF_COST.map(function (c, k) { return (wfCx(k) + 38) + ' ' + (WF_CB - c[1] * WF_CU - 34); }).join(' L '), { cls: 'sm1-wr', marker: 'none' })) +
      /* cascade */
      WF.map(function (p, k) {
        return I('sm1-b-c' + k, 30 + k * 150, 56 + k * 64, '<b>' + p[0] + '</b><small>→ ' + p[3] + '</small>', { w: 140, h: 46, cls: 'sm1-node sm1-on ' + p[2] + ' hidden' });
      }).join('') +
      I('sm1-b-royce', 24, 300, hd('名前の由来') +
        li('W. W. Royce の 1970 年の論文は、フェーズを<b>カスケード（滝）</b>として描きました。「ウォーターフォール」という名前は後から付いたものです。') +
        li('Royce は、1 回きりの通しは「失敗を招く」と述べ、フィードバックと、重要な部分を 2 回作ることを勧めました。'), { w: 420, cls: 'card purple hidden' }) +
      /* Gantt */
      I('sm1-b-wk', 30, 70, '週', { w: 120, cls: 'sm1-ax sm1-r hidden' }) +
      WF_TICKS.map(function (w, k) { return I('sm1-b-k' + k, wfX(w) - 15, 66, String(w), { w: 30, cls: 'sm1-ax sm1-c hidden' }); }).join('') +
      WF.map(function (p, k) {
        return I('sm1-b-l' + k, 20, wfY(k), p[0], { w: 136, h: WF_BH, cls: 'sm1-blab hidden' }) +
          I('sm1-b-b' + k, wfX(WF_S0[k]), wfY(k), '<span>' + p[1] + 'w</span>', { w: p[1] * WF_PX, h: WF_BH, cls: 'sm1-bar sm1-gbar ' + p[2] + ' hidden' }) +
          I('sm1-b-g' + k, wfX(WF_S0[k] + p[1]) - 9, wfY(k) + 6, '', { w: 18, h: 18, cls: 'sm1-gate ' + p[2] + ' hidden' });
      }).join('') +
      WF_RW.map(function (r, k) {
        return I('sm1-b-r' + k, wfX(WF_CR) + 8, wfY(k) + 3, '↺ やり直し ' + WF[k][3].split(' ')[0] + ' +' + r + 'w', { w: 192, cls: 'sm1-tag red hidden' });
      }).join('') +
      I('sm1-b-cr', wfX(WF_S0[3]) - 262, wfY(3) + 3, '週 ' + WF_CR + '：「ギフト包装を追加」→', { w: 254, cls: 'sm1-tag red hidden' }) +
      I('sm1-b-bot', 24, 336, '', { w: 752, cls: 'card gray sm1-side hidden' }) +
      /* cost of change */
      I('sm1-b-ch', 40, 52, '1 回の変更にかかる相対コスト（発見されたフェーズ別）', { w: 600, cls: 'sm1-cap hidden' }) +
      I('sm1-b-cn', 120, 412, '説明用の比率 — 実際の数値はプロジェクトにより異なるが、傾向は同じ', { w: 560, cls: 'sm1-ax sm1-c hidden' }) +
      I('sm1-b-cy', 0, 0, '<div class="sm1-cols">' + WF_COST.map(function (c, k) {
        var h = c[1] * WF_CU;
        return '<div class="sm1-col' + (k === 3 ? ' sm1-hot' : '') + '" style="left:' + wfCx(k) + 'px;top:' + (WF_CB - h) + 'px;height:' + h + 'px">' +
          '<b>' + c[1] + '×</b><small>' + c[0] + '</small></div>';
      }).join('') + '</div>', { w: 800, h: 450, cls: 'sm1-colwrap hidden' }) +
      /* strengths / weaknesses / fit */
      I('sm1-b-pro', 24, 60, hd('強み') + li('✓ 範囲・予算・日程が最初から明確', 'sm1-yes') +
        li('✓ 文書が充実：監査や引き継ぎがしやすい', 'sm1-yes') + li('✓ 進捗が見えやすい：今どのフェーズにいるか？', 'sm1-yes'), { w: 364, cls: 'card green hidden' }) +
      I('sm1-b-con', 412, 60, hd('弱み') + li('✗ ユーザーが動くソフトウェアを見られるのは終盤だけ', 'sm1-no') +
        li('✗ フィードバックが遅く、変更は高くつく', 'sm1-no') + li('✗ 何か月も「90% 完了」：進捗を証明しにくい', 'sm1-no'), { w: 364, cls: 'card red hidden' }) +
      I('sm1-b-fit', 24, 250, hd('ウォーターフォールが向いているのは…') + '<div class="row">' +
        ['要件が安定している', '固定価格の契約', '規制 / 安全関連の業務', 'ハードウェアなど動かせない日程', '同じものを作った経験のあるチーム']
          .map(function (t, k) { return '<span class="chip ' + ['blue', 'purple', 'amber', 'gray', 'green'][k] + '">' + t + '</span>'; }).join('') + '</div>', { w: 752, cls: 'card blue hidden' }) +
      moral('sm1-b-moral', 0, 392, 800, 'しっかり計画して承認する — そして遅い変更のコストを知っておく'),
    steps: [
      { line: wfAt('# ウォーターフォール', '各フェーズは次が始まる前に完了'), say: '<b>ウォーターフォール</b>：各フェーズは、次のフェーズが始まる前に完了します。階段を流れ落ちる水のように。', run: function (a) {
        paint(a, WF_ALL, WF_CS.join(' '));
        wires(a, WF_WIRES, WF_CA.join(' '));
      }, wait: 3400 },
      { line: wfAt('名前の由来は', 'Royce 自身'), say: 'この図は<b>1970 年の Royce の論文</b>に由来します。その Royce 自身が、1 回きりの通しは危険だと警告していました。', run: function (a) {
        paint(a, WF_ALL, WF_CS.join(' ') + ' sm1-b-royce');
        wires(a, WF_WIRES, WF_CA.join(' '));
      }, wait: 3800 },
      { line: wfAt('# ShopCo 受注システム', '要件定義 → 設計'), say: 'ShopCo は新しい受注システムを <b>' + WF_WEEKS + '週間</b>のガントチャートで計画します。フェーズごとに 1 本のバーを、端から端まで並べます。', run: function (a) {
        wfPlan(a, 0);
        a.text('sm1-b-bot', hd('ShopCo 受注システム · ' + WF_WEEKS + ' 週間') + li(WF.map(function (p) { return p[0] + ' ' + p[1] + 'w'; }).join(' → ') + ' = ' + WF_WEEKS + ' 週間'));
        paint(a, WF_ALL, WF_GANTT + ' sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax');
      }, wait: 3600 },
      { line: wfAt('# ゲート', '- レビューと承認', '- 承認済みの文書'), say: '各フェーズは<b>ゲート</b>、つまりレビューと承認で終わります。承認された成果物は、次のフェーズの土台となる<b>ベースライン</b>になります。', run: function (a) {
        wfPlan(a, 0);
        a.text('sm1-b-bot', hd('ゲート ◆ · レビュー → 承認 → ベースライン') + '<div class="row">' + WF.map(function (p, k) {
          return '<span class="chip ' + p[2] + '">◆ 週 ' + (WF_S0[k] + p[1]) + ' · ' + p[3] + ' ✓</span>';
        }).join('') + '</div>');
        paint(a, WF_ALL, WF_GANTT + ' ' + WF_GG.join(' ') + ' sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax');
        WF_GG.forEach(function (g, k) { a.later(200 + k * 260, function () { a.flash(g); }); });
      }, wait: 4000 },
      { line: wfAt('- 承認後の変更', '- 遅い変更'), say: '第 ' + WF_CR + '週、テストの最中に「ギフト包装を追加してほしい」という依頼。<b>変更要求</b>によって、仕様書、設計書、コードが再び開かれます。', run: function (a) {
        wfPlan(a, 0);
        a.text('sm1-b-bot', hd('変更要求 · CR-07') + li('仕様書、設計書、コードはすべて承認済みです。それぞれを開き直し、再レビュー・再テストしなければなりません：+' +
          WF_RW.join('w, +') + 'w = <b>+' + WF_EXTRA + ' 週間</b>。'));
        paint(a, WF_ALL, WF_GANTT + ' ' + WF_GG.join(' ') + ' ' + WF_RWI.join(' ') + ' sm1-b-cr sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax sm1-b-back');
      }, wait: 4200 },
      { line: wfAt('- 見つかるのが遅いほど'), say: '変更は見つかるのが遅いほど高くつきます。テストで見つかった ShopCo の変更には、要件定義の時点と比べて約 <b>' + WF_COST[3][1] + '×</b> のコストがかかります。', run: function (a) {
        paint(a, WF_ALL, 'sm1-b-ch sm1-b-cn sm1-b-cy');
        wires(a, WF_WIRES, 'sm1-b-curve');
      }, wait: 4200 },
      { line: wfAt('# ShopCo 受注システム'), say: '計画は ' + WF_WEEKS + ' → <b>' + (WF_WEEKS + WF_EXTRA) + ' 週間</b> に延びます（+' + WF_SLIP + '%）。テストが長くなり、リリースが後ろにずれます。', run: function (a) {
        wfPlan(a, WF_EXTRA);
        a.text('sm1-b-bot', hd('新しい計画： ' + WF_WEEKS + ' → ' + (WF_WEEKS + WF_EXTRA) + ' 週間 (+' + WF_SLIP + '%)') +
          li('テストは週 ' + (wfStarts(WF_EXTRA)[4]) + 'まで延び、リリースは週 ' + (WF_WEEKS + WF_EXTRA) + 'になります。変更自体は小さなものでした。遅く見つかったことで大きくなったのです。'));
        paint(a, WF_ALL, WF_GANTT + ' ' + WF_GG.join(' ') + ' sm1-b-bot');
        wires(a, WF_WIRES, 'sm1-b-ax');
        a.flash('sm1-b-b3 sm1-b-b4');
      }, wait: 4000 },
      { line: wfAt('# 強み', '✓ 範囲', '# 弱み', '✗ ユーザーが'), say: '強みは<b>予測しやすさ</b>と充実した文書。弱みは<b>遅いフィードバック</b>と高くつく変更です。', run: function (a) {
        wfPlan(a, 0);
        paint(a, WF_ALL, 'sm1-b-pro sm1-b-con');
        wires(a, WF_WIRES, '');
      }, wait: 4000 },
      { line: wfAt('# 向いているケース', '安定した要件'), say: '要件が<b>安定</b>していてよく理解されているなら、ウォーターフォールは今でも適した選択です。プロジェクト次第です。', run: function (a) {
        wfPlan(a, 0);
        paint(a, WF_ALL, 'sm1-b-pro sm1-b-con sm1-b-fit sm1-b-moral');
        wires(a, WF_WIRES, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The V-Model ======================= */
  var vmCode = [
    '# V 字モデル',
    'ウォーターフォールを V 字に折り曲げたもの',
    '左側を下りながら：定義と設計',
    '最下部：コードを書く',
    '右側を上りながら：テスト',
    '',
    '# 各テストレベルは設計レベルと対になる',
    '要件 ↔ 受入テスト',
    'システム設計 ↔ 総合テスト',
    '詳細な設計 ↔ 結合テスト',
    'モジュール設計 ↔ 単体テスト',
    '',
    '# 下りながらテストを計画する',
    '- 各テスト計画は、対応する設計が終わった時点で書く',
    '- すべての要件はそのテストまで追跡できる',
    '',
    '# 2 つの問い',
    '検証：正しく作ったか？（仕様に照らして）',
    '妥当性確認：正しいものを作ったか？（実際のニーズに照らして）',
    '',
    '# 日本の SI でも同じ V',
    '要件定義 youken teigi ↔ 受入テスト ukeire tesuto',
    '基本設計 kihon sekkei ↔ 総合テスト sougou tesuto',
    '詳細設計 shousai sekkei ↔ 結合テスト ketsugou tesuto',
    'プログラム設計 ↔ 単体テスト tantai tesuto',
    '製造 seizou · コーディング（V の最下部）'
  ];
  var vmAt = finder('v-model', vmCode);
  /* level: [design, kanji, reading, test, kanji, reading, tone, design example, test example] */
  var VM_TAX = 0.10, VM_PRICE = 1000, VM_GROSS = Math.round(VM_PRICE * (1 + VM_TAX));
  var VM = [
    ['要件定義', '要件定義', 'youken teigi', '受入テスト', '受入テスト', 'ukeire tesuto', 'blue',
      '顧客がカードで支払える。', '実際のユーザーがテスト用カードでマグカップを買う。'],
    ['システム設計', '基本設計', 'kihon sekkei', '総合テスト', '総合テスト', 'sougou tesuto', 'purple',
      '注文ページが 2 秒未満で応答する。', '200 ユーザーで負荷をかけ、全ページが 2 秒未満か？'],
    ['詳細設計', '詳細設計', 'shousai sekkei', '結合テスト', '結合テスト', 'ketsugou tesuto', 'amber',
      'カートが決済サービスを呼び出す。', 'カート + 決済を一緒に動かして：注文は支払い済みになるか？'],
    ['モジュール設計', 'プログラム設計', 'puroguramu sekkei', '単体テスト', '単体テスト', 'tantai tesuto', 'green',
      'price() は ' + Math.round(VM_TAX * 100) + '% の税を加算する。', 'price(' + VM_PRICE + ') の戻り値は ' + VM_GROSS + '.']
  ];
  /* traceability: requirement → number of test cases */
  var VM_TR = [['REQ-1', 'カードで支払い', 4], ['REQ-2', '商品を検索', 3], ['REQ-3', 'ページが 2 秒未満', 2], ['REQ-4', '注文確認メール', 3]];
  var VM_TC = sum(VM_TR.map(function (r) { return r[2]; }));
  var VM_COV = VM_TR.filter(function (r) { return r[2] > 0; }).length;
  if (VM.length !== 4 || VM_GROSS !== 1100 || VM_TC !== 12 || VM_COV !== 4) throw new Error('v-model: data');
  var VM_BW = 150, VM_BH = 46;
  var vmL = function (k) { return { x: 30 + k * 62, y: 56 + k * 76 }; };
  var vmR = function (k) { return { x: 620 - k * 62, y: 56 + k * 76 }; };
  var VM_BOT = { x: 325, y: 362 };
  var VM_LB = ids('sm1-c-l', 4), VM_RB = ids('sm1-c-r', 4), VM_BOX = VM_LB.concat(VM_RB, ['sm1-c-bot']);
  var VM_DW = ids('sm1-c-dw', 4), VM_UW = ids('sm1-c-uw', 4), VM_LK = ids('sm1-c-k', 4);
  var VM_ALL = VM_BOX.concat(['sm1-c-ex1', 'sm1-c-ex2', 'sm1-c-tr', 'sm1-c-val', 'sm1-c-ver', 'sm1-c-moral']);
  var VM_WIRES = VM_DW.concat(VM_UW, VM_LK);
  var VM_V = VM_BOX.join(' ');
  var vmBox = function (id, p, en, j, r, t) {
    return I(id, p.x, p.y, '<b>' + en + '</b><small>' + jp(j, r) + '</small>', { w: VM_BW, h: VM_BH, cls: 'sm1-node sm1-vbox ' + t + ' hidden' });
  };
  /* level highlight + Japanese labels + dim */
  var vmMode = function (a, on, jpOn, dim) {
    mark(a, VM_BOX, on.reduce(function (o, k) { return o.concat(k === 'b' ? ['sm1-c-bot'] : ['sm1-c-l' + k, 'sm1-c-r' + k]); }, []), 'sm1-on');
    mark(a, VM_BOX, jpOn ? VM_BOX : [], 'sm1-j');
    mark(a, VM_BOX, dim ? VM_BOX : [], 'sm1-dim');
  };
  var vmEx = function (a, t1, h1, t2, h2, c1, c2) {
    a.text('sm1-c-ex1', hd(t1) + h1); a.text('sm1-c-ex2', hd(t2) + h2);
    tone(a, 'sm1-c-ex1', c1); tone(a, 'sm1-c-ex2', c2);
  };
  var vmPair = function (k) { return li('<b>設計：</b> ' + VM[k][7]); };
  var vmTest = function (k) { return li('<b>テスト：</b> ' + VM[k][8]); };
  S.push({
    level: 'core', id: 'v-model', title: 'V 字モデル', pillar: 'V 字モデル', file: 'v-model.md',
    tag: 'ウォーターフォールを <b>V</b> 字に折り曲げます。左側の各設計レベルに、右側で対応するテストレベルが付きます。',
    code: vmCode.join('\n'),
    html: svg(
      range(4).map(function (k) {
        var p = vmL(k), q = k < 3 ? vmL(k + 1) : null, cx = p.x + VM_BW / 2;
        var d = q ? 'M ' + (cx + 14) + ' ' + (p.y + VM_BH) + ' L ' + (q.x + VM_BW / 2 - 14) + ' ' + (q.y - 2)
          : 'M ' + (cx + 14) + ' ' + (p.y + VM_BH) + ' L ' + (VM_BOT.x + 30) + ' ' + (VM_BOT.y - 2);
        return wire('sm1-c-dw' + k, d, {});
      }).join('') +
      range(4).map(function (k) {
        var p = vmR(k), cx = p.x + VM_BW / 2, q = k < 3 ? vmR(k + 1) : null;
        var d = q ? 'M ' + (q.x + VM_BW / 2 + 14) + ' ' + q.y + ' L ' + (cx - 14) + ' ' + (p.y + VM_BH + 2)
          : 'M ' + (VM_BOT.x + VM_BW - 30) + ' ' + VM_BOT.y + ' L ' + (cx - 14) + ' ' + (p.y + VM_BH + 2);
        return wire('sm1-c-uw' + k, d, {});
      }).join('') +
      range(4).map(function (k) {
        var p = vmL(k), q = vmR(k);
        return wire('sm1-c-k' + k, 'M ' + (p.x + VM_BW + 4) + ' ' + (p.y + VM_BH / 2) + ' L ' + (q.x - 4) + ' ' + (q.y + VM_BH / 2), { cls: 'dashed sm1-wl', marker: 'none' });
      }).join('')) +
      VM.map(function (v, k) { return vmBox('sm1-c-l' + k, vmL(k), v[0], v[1], v[2], v[6]); }).join('') +
      VM.map(function (v, k) { return vmBox('sm1-c-r' + k, vmR(k), v[3], v[4], v[5], v[6]); }).join('') +
      vmBox('sm1-c-bot', VM_BOT, 'コーディング', '製造', 'seizou', 'gray') +
      I('sm1-c-ex1', 12, 342, '', { w: 294, cls: 'card sm1-bc hidden' }) +
      I('sm1-c-ex2', 494, 342, '', { w: 294, cls: 'card sm1-bc hidden' }) +
      I('sm1-c-tr', 200, 92, hd('トレーサビリティ · ShopCo') + '<table class="sm1-tbl"><tr><th>要件</th><th>内容</th><th>テスト</th></tr>' +
        VM_TR.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><b>' + r[2] + '</b></td></tr>'; }).join('') +
        '</table>' + li(VM_COV + ' / ' + VM_TR.length + ' 件の要件をカバー · ' + VM_TC + ' 件のテストケース ✓', 'sm1-yes'), { w: 400, cls: 'card blue sm1-front hidden' }) +
      I('sm1-c-val', 230, 18, '妥当性確認 · ユーザーにとって正しいものか？', { w: 340, cls: 'sm1-tag green hidden' }) +
      I('sm1-c-ver', 262, 174, '検証 · 仕様どおりに作ったか？', { w: 276, cls: 'sm1-tag amber hidden' }) +
      moral('sm1-c-moral', 150, 12, 500, 'レベルを設計したら — すぐにそのテストを計画する'),
    steps: [
      { line: vmAt('# V 字モデル', 'ウォーターフォールを V 字に折り曲げ', '左側'), say: '<b>V 字モデル</b>は、ウォーターフォールを V 字に折り曲げたものです。左側を下りながら、定義と設計をどんどん詳しくしていきます。', run: function (a) {
        vmMode(a, [], false, false);
        paint(a, VM_ALL, VM_LB.join(' '));
        wires(a, VM_WIRES, VM_DW.slice(0, 3).join(' '));
      }, wait: 3600 },
      { line: vmAt('最下部：', '右側'), say: '最下部で<b>コードを書きます</b>。次に右側を上りながら、より大きな単位を<b>テスト</b>していきます。', run: function (a) {
        vmMode(a, [], false, false);
        paint(a, VM_ALL, VM_V);
        wires(a, VM_WIRES, VM_DW.concat(VM_UW).join(' '));
      }, wait: 3600 },
      { line: vmAt('# 各テストレベル', '要件 ↔'), say: '各テストレベルは設計レベルと<b>対</b>になっています。要件は<b>受入テスト</b>で確認します。', run: function (a) {
        vmMode(a, [0], false, false);
        vmEx(a, '要件の記述', vmPair(0), '受入テストの確認内容', vmTest(0), 'blue', 'blue');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW).join(' ') + ' sm1-c-k0');
      }, wait: 3800 },
      { line: vmAt('システム設計 ↔'), say: '<b>システム設計</b>（性能、画面、インターフェース）は<b>総合テスト</b>で確認します。', run: function (a) {
        vmMode(a, [1], false, false);
        vmEx(a, 'システム設計の記述', vmPair(1), '総合テストの確認内容', vmTest(1), 'purple', 'purple');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW).join(' ') + ' sm1-c-k0 sm1-c-k1');
      }, wait: 3800 },
      { line: vmAt('詳細な設計 ↔', 'モジュール設計 ↔'), say: '詳細設計 ↔ <b>結合テスト</b>（部品同士が一緒に動くか？）、モジュール設計 ↔ <b>単体テスト</b>（1 つの部品が動くか？）。', run: function (a) {
        vmMode(a, [2, 3], false, false);
        vmEx(a, '結合テスト', vmPair(2) + vmTest(2), '単体テスト', vmPair(3) + vmTest(3), 'amber', 'green');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
      }, wait: 4200 },
      { line: vmAt('# 下りながらテストを計画', '- 各テスト計画は'), say: 'ポイント：各<b>テスト計画</b>は、V を下りながら、対応する設計が終わったらすぐに書きます。コーディングの後ではありません。', run: function (a) {
        vmMode(a, [], false, false);
        vmEx(a, '下りながら', li('要件定義が完了 → 受入テストの計画を書く。') + li('設計が完了 → 総合テストの計画を書く。'),
          'なぜ早く？', li('テストを書くと、曖昧な設計や抜けている設計が見つかる。') + li('コードが届いた時点でテスターの準備ができている。'), 'blue', 'green');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
        range(4).forEach(function (k) { a.later(k * 420, function () { a.send('sm1-c-l' + k, 'sm1-c-r' + k, 'テスト計画'); }); });
      }, wait: 4400 },
      { line: vmAt('- すべての要件はそのテストまで追跡'), say: '<b>トレーサビリティ</b>：すべての要件が、それを証明するテストにつながっているので、何も漏れません。', run: function (a) {
        vmMode(a, [], false, true);
        paint(a, VM_ALL, VM_V + ' sm1-c-tr');
        wires(a, VM_WIRES, '');
      }, wait: 4000 },
      { line: vmAt('# 2 つの問い', '検証：', '妥当性確認：'), say: '<b>検証</b>：正しく作ったか（仕様どおりか）？ <b>妥当性確認</b>：実際のユーザーにとって正しいものを作ったか？', run: function (a) {
        vmMode(a, [0], false, false);
        vmEx(a, '検証', li('各レベルを、それ自身の設計と照らし合わせる。') + li('「price() は仕様に従っているか？」'),
          '妥当性確認', li('製品を実際のニーズと照らし合わせる。') + li('「顧客は実際にマグカップを買えるか？」'), 'amber', 'green');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2 sm1-c-val sm1-c-ver');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
      }, wait: 4200 },
      { line: vmAt('# 日本の SI でも同じ V', '要件定義', '基本設計', '詳細設計', 'プログラム設計', '製造 seizou'), say: '日本の SI プロジェクトも同じ V を使います。これらの名前はあらゆる計画書や契約書に登場します。対応関係は会社によって少し異なります。', run: function (a) {
        vmMode(a, [], true, false);
        vmEx(a, '日本の SI', li(jp('受入テスト', 'ukeire tesuto', '顧客が実施')) + li('合格 → ' + jp('検収', 'kenshuu', 'sign-off')),
          'V 字モデルの限界', li('依然として 1 回の通し：ユーザーが見るのは遅い。') + li('要件が安定しているときに最適。'), 'blue', 'red');
        paint(a, VM_ALL, VM_V + ' sm1-c-ex1 sm1-c-ex2 sm1-c-moral');
        wires(a, VM_WIRES, VM_DW.concat(VM_UW, VM_LK).join(' '));
      }, wait: 4400 }
    ]
  });

  /* ======================= 4. Iterative & incremental development ======================= */
  var itCode = [
    '# 2 つの考え方：組み合わせて使う',
    '反復型：作り、フィードバックを得て、改善し、繰り返す',
    '漸増型：システムをスライスごとに届ける',
    '',
    '# プロダクトを育てる 2 つの方法',
    '漸増型：1 スライスずつ完成させる',
    '反復型：まず全体の粗い版を作り、それを磨く',
    '多くのチームは両方を組み合わせる',
    '',
    '# ShopCo：4 週間のイテレーションを 4 回',
    '各イテレーション：計画 → 設計 → 製造 → テスト',
    '各回の終わりに、ユーザーが試せる動くソフトウェアができる',
    '',
    '# フィードバックが次のイテレーションを導く',
    '- ユーザーが試し、おかしな点や足りない点を伝える',
    '- チームはコードだけでなく計画も変える',
    '',
    '# 価値が早く届く',
    '- 一括リリース：16 週目まで価値はゼロ',
    '- インクリメント：4 週目から価値が出る',
    '',
    '# ルーツ',
    'スパイラルモデル（Boehm、1986）· 統一プロセス（1990 年代）',
    '→ アジャイル（2001）はこれらの考え方を土台にしている',
    '',
    '# トレードオフ',
    '✓ 早いフィードバック、早い価値、リスクの早期発見',
    '✗ 時間を割いてくれるユーザーと、拡張できる設計が必要'
  ];
  var itAt = finder('iterative-incremental', itCode);
  /* features: [name, value points, tone] */
  var IT_F = [['カタログ', 30, 'blue'], ['カート', 30, 'purple'], ['支払い', 25, 'amber'], ['トラッキング', 15, 'green']];
  var IT_N = 4, IT_LEN = 4, IT_WEEKS = IT_N * IT_LEN;
  var IT_CUM = []; IT_F.reduce(function (s, f) { var v = s + f[1]; IT_CUM.push(v); return v; }, 0);
  if (sum(IT_F.map(function (f) { return f[1]; })) !== 100 || IT_WEEKS !== 16 || IT_CUM.join() !== '30,60,85,100') throw new Error('iterative-incremental: data');
  var IT_ST = ['未着手', 'ラフスケッチ', '動く（基本）', '完成'];
  var IT_TI = ids('sm1-d-a', 4), IT_TJ = ids('sm1-d-b', 4);
  /* grid state after n iterations: incremental (one slice finished per iteration) vs iterative (everything improves) */
  var itGrid = function (a, n) {
    IT_F.forEach(function (f, k) {
      var si = k < n ? 3 : 0, sj = Math.min(n, 3);
      [['sm1-d-a' + k, si], ['sm1-d-b' + k, sj]].forEach(function (p) {
        a.rm(p[0], 'sm1-s0 sm1-s1 sm1-s2 sm1-s3'); a.add(p[0], 'sm1-s' + p[1]);
        a.text(p[0], '<b>' + f[0] + '</b><small>' + IT_ST[p[1]] + '</small>');
      });
    });
    a.text('sm1-d-gn', '完了：イテレーション ' + n + ' / ' + IT_N);
  };
  var IT_CW = 172, IT_CX = function (k) { return 30 + k * 188; };
  var IT_CARDS = ids('sm1-d-c', 4), IT_REL = ids('sm1-d-r', 4), IT_WK = ids('sm1-d-w', 5);
  /* value chart geometry */
  var IT_X0 = 120, IT_PX = 34, IT_Y0 = 362, IT_PY = 2.5;
  var itX = function (w) { return IT_X0 + w * IT_PX; };
  var itY = function (v) { return IT_Y0 - v * IT_PY; };
  var IT_INC = 'M ' + itX(0) + ' ' + itY(0) + IT_CUM.map(function (v, k) { return ' H ' + itX((k + 1) * IT_LEN) + ' V ' + itY(v); }).join('');
  var IT_BIG = 'M ' + itX(0) + ' ' + (itY(0) - 3) + ' H ' + (itX(IT_WEEKS) + 4) + ' V ' + itY(100);
  var IT_VL = ids('sm1-d-v', 4), IT_VX = ids('sm1-d-x', 5);
  var IT_ROOTS = [['1970', 'Royce', 'フェーズを順に — さらに反復の助言も', 'gray'], ['1986', 'スパイラルモデル', 'Boehm：ループし、最大のリスクから取り組む', 'purple'],
    ['1990s', '統一プロセス', 'フェーズの中にイテレーション', 'blue'], ['2001', 'アジャイルソフトウェア開発宣言', '短いイテレーション、動くソフトウェア', 'green']];
  var IT_RT = ids('sm1-d-t', 4);
  var IT_ALL = IT_TI.concat(IT_TJ, IT_CARDS, IT_REL, IT_WK, IT_VL, IT_VX, IT_RT, ['sm1-d-def1', 'sm1-d-def2', 'sm1-d-gh1', 'sm1-d-gh2', 'sm1-d-gn', 'sm1-d-both',
    'sm1-d-fig', 'sm1-d-bub', 'sm1-d-fx', 'sm1-d-plan', 'sm1-d-vh', 'sm1-d-lg1', 'sm1-d-lg2', 'sm1-d-call', 'sm1-d-pro', 'sm1-d-con', 'sm1-d-rn', 'sm1-d-moral']);
  var IT_WIRES = ['sm1-d-tl', 'sm1-d-vax', 'sm1-d-vay', 'sm1-d-vinc', 'sm1-d-vbig', 'sm1-d-rl'];
  var IT_GRID = IT_TI.concat(IT_TJ).join(' ') + ' sm1-d-gh1 sm1-d-gh2 sm1-d-gn';
  var IT_TIME = IT_CARDS.concat(IT_WK).join(' ');
  var IT_CHART = IT_VL.concat(IT_VX).join(' ') + ' sm1-d-vh sm1-d-lg1 sm1-d-lg2 sm1-d-call';
  var tile = function (id, x, y, t) { return I(id, x, y, '', { w: 140, h: 84, cls: 'sm1-tile ' + t + ' hidden' }); };
  S.push({
    level: 'core', id: 'iterative-incremental', title: '反復型・漸増型開発', pillar: '反復型', file: 'iterations.md',
    tag: '<b>スライス</b>ごとに届け、毎回学び、改善しながら進みます。アジャイルのルーツです。',
    code: itCode.join('\n'),
    html: svg(
      wire('sm1-d-tl', 'M 30 206 L ' + (IT_CX(3) + IT_CW + 4) + ' 206', { marker: 'none' }) +
      wire('sm1-d-vax', 'M ' + itX(0) + ' ' + itY(0) + ' L ' + (itX(IT_WEEKS) + 30) + ' ' + itY(0), { marker: 'none' }) +
      wire('sm1-d-vay', 'M ' + itX(0) + ' ' + itY(0) + ' L ' + itX(0) + ' ' + (itY(100) - 20), { marker: 'none' }) +
      wire('sm1-d-vbig', IT_BIG, { cls: 'sm1-wr sm1-thick', marker: 'none' }) +
      wire('sm1-d-vinc', IT_INC, { cls: 'sm1-wg sm1-thick', marker: 'none' }) +
      wire('sm1-d-rl', 'M 40 140 L 770 140', { marker: 'none' })) +
      /* definitions */
      I('sm1-d-def1', 30, 90, hd('反復型 ↻') + li('サイクルを繰り返す：作る → 見せる → 学ぶ → 改善する。') +
        li('回すたびにプロダクトが<b>良く</b>なります。') + '<div class="row">' +
        ['v1 · スケッチ', 'v2 · 基本', 'v3 · 仕上げ'].map(function (t, k) { return (k ? '<i class="sm1-arr">→</i>' : '') + '<span class="chip purple">' + t + '</span>'; }).join('') + '</div>',
        { w: 350, cls: 'card purple hidden' }) +
      I('sm1-d-def2', 420, 90, hd('漸増型 ▤') + li('システムをスライスに分け、1 スライスずつ届ける。') +
        li('スライスごとにプロダクトが<b>大きく</b>なります。') + '<div class="row">' +
        ['▤', '▤▤', '▤▤▤'].map(function (t, k) { return (k ? '<i class="sm1-arr">→</i>' : '') + '<span class="chip blue">' + t + ' ' + (k + 1) + ' slice' + (k ? 's' : '') + '</span>'; }).join('') + '</div>',
        { w: 350, cls: 'card blue hidden' }) +
      /* the two grids */
      I('sm1-d-gh1', 60, 62, '漸増型 · 1 スライスずつ', { w: 300, cls: 'sm1-cap sm1-c hidden' }) +
      I('sm1-d-gh2', 440, 62, '反復型 · 全体を作ってから磨く', { w: 300, cls: 'sm1-cap sm1-c hidden' }) +
      IT_F.map(function (f, k) {
        var dx = (k % 2) * 150, dy = Math.floor(k / 2) * 94;
        return tile('sm1-d-a' + k, 60 + dx, 96 + dy, f[2]) + tile('sm1-d-b' + k, 440 + dx, 96 + dy, f[2]);
      }).join('') +
      I('sm1-d-gn', 250, 296, '', { w: 300, cls: 'sm1-tag gray hidden' }) +
      I('sm1-d-both', 90, 344, '多くのチームは両方を組み合わせる：各イテレーションでスライスを追加<b>しつつ</b>、以前の部分も改善', { w: 620, cls: 'sm1-tag purple hidden' }) +
      /* iterations on a timeline */
      range(4).map(function (k) {
        return I('sm1-d-c' + k, IT_CX(k), 60, hd('イテレーション ' + (k + 1)) + '<div class="sm1-mini">' +
          ['計画', '設計', '製造', 'テスト'].map(function (s, j) { return '<span class="chip ' + ['purple', 'amber', 'green', 'red'][j] + '">' + s + '</span>'; }).join('') +
          '<b>↻</b></div>', { w: IT_CW, h: 130, cls: 'card gray hidden' }) +
          I('sm1-d-r' + k, IT_CX(k) + 6, 234, '▲ v0.' + (k + 1) + ' · ' + IT_F[k][0], { w: IT_CW - 12, cls: 'sm1-tag green hidden' });
      }).join('') +
      range(5).map(function (k) { return I('sm1-d-w' + k, (k < 4 ? IT_CX(k) : IT_CX(3) + IT_CW) - 22, 210, '週 ' + k * IT_LEN, { w: 44, cls: 'sm1-ax sm1-c hidden' }); }).join('') +
      I('sm1-d-fx', IT_CX(1) + 10, 158, '+ 検索をわかりやすく', { w: IT_CW - 20, cls: 'sm1-tag amber hidden' }) +
      I('sm1-d-fig', 50, 316, FIG + '<b>Mei</b><small>顧客</small>', { w: 64, cls: 'sm1-fig blue hidden' }) +
      I('sm1-d-bub', 130, 336, '「検索ボックスが見つからない！」', { w: 260, cls: 'sm1-bub blue hidden' }) +
      I('sm1-d-plan', 420, 320, hd('イテレーション 2 の計画（更新版）') + li('+ 検索をわかりやすく（フィードバックより）') + li('カートは予定どおり · 決済はイテレーション 3 へ移動'), { w: 360, cls: 'card amber hidden' }) +
      /* value chart */
      I('sm1-d-vh', 120, 46, 'ShopCo · 計画した価値のうちユーザーの手に届いた割合', { w: 560, cls: 'sm1-cap hidden' }) +
      IT_CUM.map(function (v, k) { return I('sm1-d-v' + k, itX((k + 1) * IT_LEN) - 64, itY(v) - 13, v + '%', { w: 52, cls: 'sm1-tag green hidden' }); }).join('') +
      range(5).map(function (k) { return I('sm1-d-x' + k, itX(k * IT_LEN) - 25, IT_Y0 + 8, '週 ' + k * IT_LEN, { w: 50, cls: 'sm1-ax sm1-c hidden' }); }).join('') +
      I('sm1-d-lg1', 150, 80, '— インクリメント（4 週ごとにスライス 1 つ）', { w: 300, cls: 'sm1-tag green hidden' }) +
      I('sm1-d-lg2', 150, 112, '— 一括リリース：週 ' + IT_WEEKS, { w: 300, cls: 'sm1-tag red hidden' }) +
      I('sm1-d-call', 480, 300, '8 週目： ' + IT_CUM[1] + '% 対 0%', { w: 190, cls: 'sm1-tag amber hidden' }) +
      /* roots */
      IT_ROOTS.map(function (r, k) {
        return I('sm1-d-t' + k, 30 + k * 188, 160, '<div class="sm1-yr">' + r[0] + '</div>' + hd(r[1]) + li(r[2]), { w: 172, cls: 'card ' + r[3] + ' sm1-root hidden' });
      }).join('') +
      I('sm1-d-rn', 130, 330, 'ウォーターフォールと同じ工程を、短いループで回し、その間にフィードバックをはさむ', { w: 540, cls: 'sm1-tag purple hidden' }) +
      I('sm1-d-pro', 24, 70, hd('強み') + li('✓ ユーザーが早く、何度もフィードバックできる', 'sm1-yes') + li('✓ 最初のスライスから価値が届く', 'sm1-yes') +
        li('✓ リスクが早く、安く直せるうちに見つかる', 'sm1-yes'), { w: 364, cls: 'card green hidden' }) +
      I('sm1-d-con', 412, 70, hd('注意点') + li('✗ ユーザーが毎イテレーション時間を割く必要がある', 'sm1-no') + li('✗ 設計が拡張に耐えないと手戻りが積み上がる', 'sm1-no') +
        li('✗ 範囲固定 + 価格固定の約束は難しくなる', 'sm1-no'), { w: 364, cls: 'card red hidden' }) +
      moral('sm1-d-moral', 0, 270, 800, '小さなスライス、本物のフィードバック、着実な改善'),
    steps: [
      { line: itAt('# 2 つの考え方', '反復型：作り', '漸増型：システムを'), say: '2 つの考え方：<b>反復型</b>（繰り返して改善する）と<b>漸増型（インクリメンタル）</b>（スライスで届ける）。両者は別物ですが、一緒に使うとうまく機能します。', run: function (a) {
        paint(a, IT_ALL, 'sm1-d-def1 sm1-d-def2');
        wires(a, IT_WIRES, '');
      }, wait: 3800 },
      { line: itAt('# プロダクトを育てる', '漸増型：1 スライスずつ', '反復型：まず全体の粗い版'), say: 'イテレーション 1 後の ShopCo：<b>漸増型</b>では 1 つのスライスが完成し、<b>反復型</b>では全体の粗い版ができています。', run: function (a) {
        itGrid(a, 1);
        paint(a, IT_ALL, IT_GRID);
        wires(a, IT_WIRES, '');
      }, wait: 4000 },
      { line: itAt('多くのチームは両方を組み合わせ'), say: 'イテレーション 2 後：左は完成したスライスが 2 つ、右は全体が「動く（基本）」。多くのチームは<b>両方を組み合わせます</b>。', run: function (a) {
        itGrid(a, 2);
        paint(a, IT_ALL, IT_GRID + ' sm1-d-both');
        wires(a, IT_WIRES, '');
        IT_TI.concat(IT_TJ).forEach(function (t) { a.flash(t); });
      }, wait: 4200 },
      { line: itAt('# ShopCo：4 週間のイテレーション', '各イテレーション：'), say: 'ShopCo は <b>' + IT_N + ' 回のイテレーション（各 ' + IT_LEN + ' 週間）</b>を計画します。どのイテレーションでも、計画・設計・製造・テストのすべての工程を行います。', run: function (a) {
        paint(a, IT_ALL, IT_TIME);
        wires(a, IT_WIRES, 'sm1-d-tl');
      }, wait: 3800 },
      { line: itAt('各回の終わりに'), say: '各イテレーションは<b>動くソフトウェア</b>で終わります。v0.1 にはカタログがあり、v0.2 でカートが加わり、以降も同様です。', run: function (a) {
        paint(a, IT_ALL, IT_TIME + ' ' + IT_REL.join(' '));
        wires(a, IT_WIRES, 'sm1-d-tl');
        IT_REL.forEach(function (r, k) { a.later(k * 300, function () { a.flash(r); }); });
      }, wait: 3800 },
      { line: itAt('# フィードバックが次の', '- ユーザーが試し', '- チームは'), say: 'ユーザーが v0.1 を試し、検索が難しいと感じました。チームは<b>計画を変更</b>し、イテレーション 2 に検索の改善を加えます。', run: function (a) {
        paint(a, IT_ALL, IT_TIME + ' ' + IT_REL.join(' ') + ' sm1-d-fig sm1-d-bub sm1-d-fx sm1-d-plan');
        wires(a, IT_WIRES, 'sm1-d-tl');
        a.send('sm1-d-bub', 'sm1-d-fx', 'フィードバック');
      }, wait: 4200 },
      { line: itAt('# 価値が早く', '- 一括リリース', '- インクリメント'), say: 'インクリメントなら、 ' + IT_CUM[0] + '% の価値が週 ' + IT_LEN + ' まで、' + IT_CUM[1] + '% が週 8 までにユーザーの手に届きます。一括リリースでは、価値が届くのは週 ' + IT_WEEKS + '.', run: function (a) {
        paint(a, IT_ALL, IT_CHART);
        wires(a, IT_WIRES, 'sm1-d-vax sm1-d-vay sm1-d-vinc sm1-d-vbig');
      }, wait: 4400 },
      { line: itAt('# ルーツ', 'スパイラルモデル', '→ アジャイル'), say: 'これらの考え方は昔からあります。<b>スパイラル</b>モデル（1986）や<b>統一プロセス</b>（1990 年代）も反復を行い、アジャイル（2001）はそれらを土台にしています。', run: function (a) {
        paint(a, IT_ALL, IT_RT.join(' ') + ' sm1-d-rn');
        wires(a, IT_WIRES, 'sm1-d-rl');
      }, wait: 4000 },
      { line: itAt('# トレードオフ', '✓ 早いフィードバック', '✗ 時間を割いてくれるユーザー'), say: '強みは早いフィードバックと早い価値。ただし、<b>時間を割いてくれるユーザー</b>と、拡張できる設計が必要です。', run: function (a) {
        paint(a, IT_ALL, 'sm1-d-pro sm1-d-con sm1-d-moral');
        wires(a, IT_WIRES, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-sdlc': {
      facts: [
        ['SDLC', 'ソフトウェア開発ライフサイクル：アイデアから廃止までの工程。計画、要件定義、設計、製造、テスト、デプロイ、保守'],
        ['開発手法', 'それらの工程の進め方：順序、各ループの長さ、誰が決めるか、何を文書に残すか'],
        ['成果物', 'ある工程の出力（計画書、仕様書、設計書、コード、テスト報告書）。次の工程はそれをもとに作業する'],
        ['人週', '1 人が 1 週間働く量。工数やコストの見積もりでよく使う単位'],
        ['保守', 'リリース後のバグ修正、更新、新機能。長く使われるシステムでは、コストの最大の割合を占めることが多い']
      ],
      pitfalls: [
        'プロジェクトはリリースで終わると考えること。運用と保守の予算も確保しましょう。',
        '「必要なものはみんな知っている」と言って要件定義を省くこと。',
        '開発手法を宗教のように扱うこと。工程はどの手法にもあり、変わるのはリズムだけです。',
        '誰も読まない文書を作ること。各成果物は次の工程の役に立つべきです。'
      ],
      uses: [
        'プロジェクトが今どこにいて、次に何が来るかを顧客に説明する。',
        '最初の見積もりを作る：工程ごとの工数を出し、リスク分を足す。',
        '抜けを見つける：例えば、テストや保守の担当者がいない。'
      ],
      interview: [
        { q: 'SDLC とは何ですか？', a: 'ソフトウェアがたどる工程の集まりです（計画、要件定義、設計、製造、テスト、デプロイ、保守）。ウォーターフォールやスクラムなどの開発手法が、それらの工程をどの順序で、どう繰り返すかを決めます。' },
        { q: '計画時に保守が重要なのはなぜですか？', a: 'ソフトウェアは何年も使われます。リリース後の修正、更新、新機能は最初の構築より高くつくことが多いため、設計、コード品質、文書は変更しやすいものにしておくべきです。' }
      ]
    },

    'waterfall': {
      facts: [
        ['ウォーターフォール', '逐次型のライフサイクル：各フェーズを完了・承認してから次のフェーズを始める'],
        ['Royce（1970）', '「Managing the Development of Large Software Systems」でカスケードを描いた。さらにフィードバックループと、最初にパイロットを作ることを推奨した'],
        ['フェーズゲート', 'フェーズ終了時のレビュー。通過すれば成果物が承認されたことになる'],
        ['ベースライン', '承認済みの文書のバージョン。以降の変更は変更管理を通す'],
        ['変更要求（CR）', 'ベースライン化されたスコープを変更する正式な要求。コストとスケジュールへの影響を伴う']
      ],
      pitfalls: [
        '長いプロジェクトで要件が変わらないと思い込むこと。',
        '見せられる動くソフトウェアがないまま、何か月も「90% 完了」と報告すること。',
        '前のフェーズが遅れたときにテストを削ること。',
        '本当のレビューをせず、ゲートを書類仕事としてしか使わないこと。'
      ],
      uses: [
        '強力な文書化が求められる、規制対象や安全関連のシステム。',
        '要件が固定されていてよく理解されており、請負契約（固定価格）で進めるプロジェクト。',
        'ハードウェア、法律、固定された外部の期日に結びついた仕事。'
      ],
      interview: [
        { q: 'ウォーターフォールを選ぶのはどんなときですか？', a: '要件が安定していてよく理解されており、文書化と監査が重要で、契約でスコープと価格が固定されているときです。たとえば規制対象のシステムや、振る舞いがわかっている既存システムの置き換えです。' },
        { q: '遅い変更が高くつくのはなぜですか？', a: 'それ以前の承認済み成果物をすべて開き直すことになるからです。仕様書、設計書、コード、テストをすべて変更し、レビューし、再テストしなければならず、スケジュールもずれます。' }
      ]
    },

    'v-model': {
      facts: [
        ['V 字モデル', '逐次型のモデル。左側の各設計レベルが右側のテストレベルと対になる'],
        ['階層', '単体 → 結合 → 総合 → 受入テスト。それぞれモジュール設計 → 詳細設計 → システム設計 → 要件と対になる'],
        ['検証', '製品を仕様と照らし合わせて確認すること：「正しく作ったか？」'],
        ['妥当性確認', '実際のユーザーニーズと照らし合わせて確認すること：「正しいものを作ったか？」'],
        ['トレーサビリティ', '各要件から、それをカバーする設計とテストケースへのリンク']
      ],
      pitfalls: [
        'コーディングの後でテスト計画を書くこと。V 字モデル最大の利点が失われます。',
        'テストできない要件（「速い」「使いやすい」）。測定可能にしましょう。',
        'テストに合格したことを、ユーザー満足の証拠とみなすこと。妥当性確認には実際のユーザーが必要です。',
        'V 字モデルが頻繁な変更に対応できると期待すること。あくまで 1 回の通しです。'
      ],
      uses: [
        '組み込み、自動車、医療など、すべての要件をテストしなければならない安全関連の仕事。',
        '日本の SI プロジェクト：要件定義 / 基本設計 / 詳細設計 と 受入 / 総合 / 結合 / 単体 テストの対応。',
        '監査のために、要件とテストの対応表が明確に必要なプロジェクト。'
      ],
      interview: [
        { q: '検証と妥当性確認の違いは何ですか？', a: '検証は、仕様に照らして正しく作ったかを確認します（レビュー、単体テスト、総合テストなど）。妥当性確認は、実際のニーズに照らして正しいものを作ったかを確認します（通常はユーザーによる受入テスト）。' },
        { q: 'システム設計を確認するのはどのテストレベルですか？', a: '総合テストです。システム全体を、性能などの非機能要件も含めて、システム設計に照らしてエンドツーエンドでテストします。' }
      ]
    },

    'iterative-incremental': {
      facts: [
        ['反復型', '開発サイクルを繰り返し、フィードバックをもとに毎回プロダクトを改善すること'],
        ['漸増型（インクリメンタル）', '使える機能のスライス単位で、システムを作って届けること'],
        ['イテレーション', '固定のタイムボックス（多くは 1–4 週間）。動作しテスト済みのソフトウェアで終わる'],
        ['スパイラルモデル', 'Boehm（1986）：ループを繰り返し、毎回最大のリスクから着手する'],
        ['統一プロセス', '1990 年代のプロセス。4 つのフェーズがそれぞれイテレーションで構成される。アジャイルの先駆け']
      ],
      pitfalls: [
        '間でフィードバックを誰もしないのに、「ミニウォーターフォール」をイテレーションと呼ぶこと。',
        '使える機能単位ではなく、層ごと（データベースが先、UI が最後）にスライスすること。',
        'リファクタリングをしないため、インクリメントを追加するたびに難しくなること。',
        '最初の計画を固定とみなすこと。肝心なのは学んで調整することです。'
      ],
      uses: [
        'ユーザーのニーズがまだはっきりしない新製品。',
        '最小限使えるバージョンを早くリリースし、育てていく。',
        'リスクを減らす：最もリスクの高い部分（例：決済連携）を早いイテレーションで作る。'
      ],
      interview: [
        { q: '反復型と漸増型の違いは何ですか？', a: '漸増型は機能のスライスを 1 つずつ追加し、反復型は繰り返しのサイクルでプロダクト全体を見直して改善します。現代の多くのチームは両方を行っています。' },
        { q: 'なぜインクリメントで届けるのですか？', a: 'ユーザーが価値を早く得られ、変更がまだ安いうちにフィードバックが届き、リスクが終盤ではなく早い段階で見えてくるからです。' }
      ]
    }
  });
})();
