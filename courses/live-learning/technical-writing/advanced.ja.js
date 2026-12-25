/* Technical Writing track: Advanced lessons (level 'adv'): design docs, architecture decision records,
 * docs as code.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by key with `N.at('key', ...)` (throws if missing).
 * Steps build on each other; the player replays them on a jump, so deep links match playback.
 * Every class and id starts with tw- (CSS: advanced.css + the shared toolkit in core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var who = function (id, x, y, name, role, t) {
    return I(id, x, y, '<i class="tw-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 100, cls: 'tw-who ' + t + ' hidden' });
  };
  var mark = function (a, id, m) { a.rm(id, 'tw-ok tw-bad'); if (m) a.add(id, 'tw-' + m); };
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var meter = function (id, label, t) {
    return '<div class="tw-mrow"><span>' + label + '</span><div class="tw-bar"><i class="tw-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.set(id + '-v', val); };
  var rows = function (list) {
    return list.map(function (r) { return '<div class="tw-ln ' + (r[1] || '') + '" id="' + r[0] + '">' + r[2] + '</div>'; }).join('');
  };

  var S = [];

  /* ======================= 1. Design Docs ======================= */
  var DD = notes('design-docs', [
    ['h', '# 設計ドキュメント'],
    ['l1', '作る前に、紙の上で考える'],
    ['', ''],
    ['h2', '# 構成'],
    ['s1', '- 背景：問題と、なぜ今か'],
    ['s2', '- ゴールと非ゴール'],
    ['s3', '- 提案：どう動くか'],
    ['s4', '- 検討した代替案'],
    ['s5', '- リスクと未解決の問題'],
    ['', ''],
    ['h3', '# 書面でレビューする'],
    ['r1', '- レビュアーはドキュメントに直接コメントする'],
    ['r2', '- 非ゴールがスコープの膨張を防ぐ'],
    ['', ''],
    ['h4', '# 決めて、記録する'],
    ['d1', '- 選択肢を数字で比べる'],
    ['d2', '- 決定とその理由を書き残す']
  ]);
  /* options: monthly cost (¥ thousand), build effort (weeks), p95 upload wait (tenths of a second) */
  var DD_OPT = [
    { id: 'big', name: 'A · サーバーを増強', cost: 480, weeks: 1, wait: 60 },
    { id: 'queue', name: 'B · キュー + ワーカー', cost: 120, weeks: 3, wait: 8 },
    { id: 'saas', name: 'C · 画像サービス', cost: 300, weeks: 2, wait: 12 }
  ];
  var DD_NOW = 90;
  var ddMin = function (k) { return DD_OPT.reduce(function (b, o) { return o[k] < b[k] ? o : b; }); };
  if (ddMin('cost').id !== 'queue' || ddMin('wait').id !== 'queue' || DD_NOW / DD_OPT[1].wait <= 10) throw new Error('design-docs: data drifted');
  var sec = function (t) { return (t / 10).toFixed(1) + ' s'; };
  var DD_ROWS = [
    ['tw-dd-ctx', 'tw-off', '<b>背景</b> アップロードの待ち時間は ' + sec(DD_NOW) + ' (p95)：リクエストの中でサムネイルを作っているため。'],
    ['tw-dd-goal', 'tw-off', '<b>ゴール</b> アップロードは 1 秒未満で応答。サムネイルは 10 秒以内に完成。'],
    ['tw-dd-non', 'tw-off', '<b>非ゴール</b> 動画のサムネイル。新しい画像形式。'],
    ['tw-dd-prop', 'tw-off', '<b>提案</b> ジョブをキューに入れ、ワーカーがサムネイルを作る。'],
    ['tw-dd-alt', 'tw-off', '<b>代替案</b> A・B・C を右の表で比較 →'],
    ['tw-dd-risk', 'tw-off', '<b>リスク</b> ワーカー停止 → キューが溜まる。1,000 件でアラート、代わりの画像を表示。'],
    ['tw-dd-dec', 'tw-off', '<b>決定</b> B：最も安く、最も速い。作業は 3 週間。']
  ];
  var DD_FLOW = ['アップロード API', 'キュー', 'ワーカー', 'ストレージ'];
  var ddFlow = DD_FLOW.map(function (n, k) {
    return I('tw-dd-f' + k, 364 + k * 108, 34, n, { w: 88, cls: 'tw-box blue hidden' });
  }).join('') + LL.svg([0, 1, 2].map(function (k) {
    var x = 364 + k * 108 + 88;
    return wire('tw-dd-w' + k, 'M ' + (x + 2) + ' 50 L ' + (x + 18) + ' 50');
  }).join(''));
  var ddTable = '<table class="tw-tb"><tr><th>案</th><th>¥k / 月</th><th>週</th><th>p95 待ち</th></tr>' + DD_OPT.map(function (o) {
    return '<tr id="tw-dd-o-' + o.id + '"><td>' + o.name + '</td><td>' + o.cost + '</td><td>' + o.weeks + '</td><td>' + sec(o.wait) + '</td></tr>';
  }).join('') + '</table>';
  var ddRow = function (a, id) { a.rm(id, 'tw-off'); a.add(id, 'tw-hi'); DD_ROWS.forEach(function (r) { if (r[0] !== id) a.rm(r[0], 'tw-hi'); }); };
  S.push({
    level: 'adv', id: 'design-docs', title: '設計ドキュメント', pillar: '設計', file: 'design-docs.md',
    tag: '設計ドキュメントは問題・ゴール・提案・<b>代替案</b>をまとめ、誰かが作り始める前にレビュアーが計画を良くできるようにします。',
    code: DD.code,
    html:
      I('tw-dd-doc', 14, 18, '<div class="hd">設計：サムネイルの非同期化 · Daichi</div>' + rows(DD_ROWS), { w: 330, cls: 'card gray tw-doc tw-dd hidden' }) +
      ddFlow +
      I('tw-dd-tbl', 364, 96, '<div class="hd">検討した代替案</div>' + ddTable, { w: 420, cls: 'card amber hidden' }) +
      I('tw-dd-c1', 364, 248, '<b>Emi · SRE：</b>ワーカーが止まったらどうなりますか？', { w: 420, cls: 'tw-bub red hidden' }) +
      I('tw-dd-c2', 364, 302, '<b>Taku · PM：</b>動画のサムネイルも追加できますか？', { w: 420, cls: 'tw-bub purple hidden' }) +
      moral('tw-dd-moral', '作る前に書き残す'),
    steps: [
      { line: DD.at('h', 'l1'), say: 'Hoshi Photos ではアップロードが遅いです。コードを書く前に、Daichi は<b>設計ドキュメント</b>を書きます。システムより紙の方が安く直せるからです。', run: function (a) {
        a.show('tw-dd-doc');
      }, wait: 3600 },
      { line: DD.at('h2', 's1'), say: 'まずは<b>背景</b>：問題を数字で。アップロードの待ち時間は ' + sec(DD_NOW) + ' です。リクエストの中でサムネイルを作っているためです。', run: function (a) {
        ddRow(a, 'tw-dd-ctx');
      }, wait: 3600 },
      { line: DD.at('s2'), say: '<b>ゴール</b>は成功の条件を示します。<b>非ゴール</b>は、このプロジェクトが意図的にやらないことを示します。', run: function (a) {
        a.rm('tw-dd-goal', 'tw-off'); ddRow(a, 'tw-dd-non'); a.add('tw-dd-goal', 'tw-hi');
      }, wait: 3800 },
      { line: DD.at('s3'), say: '<b>提案</b>：アップロードはジョブをキューに入れてすぐに応答し、サムネイルは後からワーカーが作ります。', run: function (a) {
        a.rm('tw-dd-goal', 'tw-hi'); ddRow(a, 'tw-dd-prop');
        DD_FLOW.forEach(function (n, k) { a.later(220 * k, function () { a.show('tw-dd-f' + k); if (k) a.draw('tw-dd-w' + (k - 1)); }); });
      }, wait: 3800 },
      { line: DD.at('s4', 'd1'), say: '<b>検討した代替案</b>を数字で：月額コスト、作業週数、ユーザーが感じる待ち時間。', run: function (a) {
        ddRow(a, 'tw-dd-alt'); a.show('tw-dd-tbl');
      }, wait: 4000 },
      { line: DD.at('h3', 'r1', 's5'), say: 'レビュアーは<b>ドキュメント上で</b>コメントします。Emi がワーカー停止時のことを尋ねたので、Daichi は<b>リスク</b>とその対策を追記します。', run: function (a) {
        a.show('tw-dd-c1'); a.later(700, function () { ddRow(a, 'tw-dd-risk'); });
      }, wait: 4000 },
      { line: DD.at('r2'), say: 'Taku は動画も求めます。答えはもう書いてあります。動画は<b>非ゴール</b>です。スコープは小さいままです。', run: function (a) {
        a.show('tw-dd-c2'); ddRow(a, 'tw-dd-non'); a.flash('tw-dd-non');
      }, wait: 3800 },
      { line: DD.at('h4', 'd2'), say: '決定：<b>案 B</b>。最も安く（月 ¥' + DD_OPT[1].cost + 'k）、最も速い（' + sec(DD_OPT[1].wait) + '）案です。理由もドキュメントに残します。', run: function (a) {
        ddRow(a, 'tw-dd-dec'); a.add('tw-dd-o-queue', 'tw-win'); tone(a, 'tw-dd-tbl', 'green'); tone(a, 'tw-dd-doc', 'green');
      }, wait: 4000 },
      { say: '作る前に<b>書き残す</b>。', run: function (a) {
        a.show('tw-dd-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. Architecture Decision Records ======================= */
  var AD = notes('adrs', [
    ['h', '# アーキテクチャ決定記録（ADR）'],
    ['l1', '「なぜ」を残す短いファイル'],
    ['', ''],
    ['h2', '# 問題'],
    ['p1', '- 1 年後には、誰も理由を覚えていない'],
    ['p2', '- 理由は古いチャットに埋もれている'],
    ['', ''],
    ['h3', '# 1 つの ADR に 1 つの決定'],
    ['a1', '- タイトル：「ADR-003: 注文に PostgreSQL を使う」'],
    ['a2', '- ステータス：提案中、承認済み、置き換え済み'],
    ['a3', '- 背景：当時の前提や制約'],
    ['a4', '- 決定：何をするか'],
    ['a5', '- 結果：良い面と悪い面'],
    ['', ''],
    ['h4', '# 記録は増えるだけ'],
    ['g1', '- 承認済みの ADR は書き換えない'],
    ['g2', '- 新しい ADR が古いものを置き換える']
  ]);
  var AD_LOG = [
    { n: 1, t: '決定は ADR に記録する' },
    { n: 2, t: '請求書は夜間バッチで送る' },
    { n: 3, t: '注文に PostgreSQL を使う' },
    { n: 4, t: '公開 API は REST' },
    { n: 5, t: '請求書は注文イベントごとに送る' }
  ];
  var AD_X = function (k) { return 14 + k * 154; };
  var adId = function (n) { return 'ADR-' + ('00' + n).slice(-3); };
  var adChips = AD_LOG.map(function (d, k) {
    return I('tw-ad-c' + d.n, AD_X(k), 46, '<b>' + adId(d.n) + '</b>' + d.t, { w: 142, cls: 'tw-adr-chip gray hidden' });
  }).join('');
  if (adId(3) !== 'ADR-003' || AD_LOG.length !== 5) throw new Error('adrs: data drifted');
  S.push({
    level: 'adv', id: 'adrs', title: 'アーキテクチャ決定記録（ADR）', pillar: '意思決定', file: 'adrs.md',
    tag: 'ADR は 1 つの決定につき 1 つの短い番号付きファイルです：<b>背景・決定・結果</b>。古いものは書き換えず、置き換えます。',
    code: AD.code,
    html:
      I('tw-ad-lbl', 14, 18, 'docs/adr/ · リポジトリ内、コードのすぐ隣', { w: 500, cls: 'tw-sub hidden' }) +
      adChips +
      LL.svg(wire('tw-ad-sup', 'M ' + (AD_X(4) + 50) + ' 46 C ' + (AD_X(4) + 20) + ' 18, ' + (AD_X(1) + 110) + ' 18, ' + (AD_X(1) + 90) + ' 44', { cls: 'tw-ad-w' })) +
      I('tw-ad-card', 14, 120, '<div class="hd">ADR-003: 注文に PostgreSQL を使う</div>' +
        '<div class="field tw-off" id="tw-ad-st"><i>ステータス</i><span>承認済み · 2024-03-12</span></div>' +
        '<div class="field tw-off" id="tw-ad-cx"><i>背景</i><span>注文は 1 回の処理で 3 つのテーブルを更新する。チームは SQL に詳しい。データは約 40 GB。</span></div>' +
        '<div class="field tw-off" id="tw-ad-de"><i>決定</i><span>PostgreSQL を使い、注文の変更はすべてトランザクションで行う。</span></div>' +
        '<div class="field tw-off" id="tw-ad-co"><i>結果</i><span>+ 複数テーブルを安全に更新、結合できる · − スキーマ変更にはマイグレーションが必要</span></div>',
        { w: 470, cls: 'card gray tw-adr hidden' }) +
      who('tw-ad-ayu', 504, 120, 'Ayumi', '新しいエンジニア', 'blue') +
      I('tw-ad-q', 610, 126, '「なぜ PostgreSQL で、ドキュメント DB ではないのですか？」', { w: 174, cls: 'tw-bub blue hidden' }) +
      I('tw-ad-chat', 504, 226, '<div class="hd">#orders-dev · 「postgres」で検索</div>' +
        '<div class="tw-ln">312 件…</div><div class="tw-ln">「とりあえずそれで行こう」</div><div class="tw-ln">「通話メモを見て」（リンク切れ）</div>',
        { w: 280, cls: 'card gray tw-chat hidden' }) +
      moral('tw-ad-moral', '「なぜ」をコードの隣に記録する'),
    steps: [
      { line: AD.at('h2', 'p1'), say: 'Ayumi が Kumo Orders チームに加わりました。なぜ注文が PostgreSQL にあるのかを尋ねますが、決めた人たちは<b>昨年退職</b>しています。', run: function (a) {
        a.show('tw-ad-ayu tw-ad-q'); mark(a, 'tw-ad-ayu', 'bad');
      }, wait: 3800 },
      { line: AD.at('p2'), say: 'チームのチャットを検索すると <b>312 件</b>。途中で終わったスレッドとリンク切ればかりで、理由は失われています。', run: function (a) {
        a.show('tw-ad-chat'); tone(a, 'tw-ad-chat', 'red');
      }, wait: 3800 },
      { line: AD.at('h', 'l1'), say: '解決策は<b>アーキテクチャ決定記録（ADR）</b>です。1 つの決定につき短い番号付きファイルを 1 つ、コードの隣のリポジトリに置きます。', run: function (a) {
        a.hide('tw-ad-chat'); a.show('tw-ad-lbl');
        [1, 2, 3, 4].forEach(function (n, k) { a.later(180 * k, function () { a.show('tw-ad-c' + n); }); });
      }, wait: 3800 },
      { line: AD.at('h3', 'a1', 'a2'), say: 'Ayumi は <b>ADR-003</b> を開きます。明確なタイトルと<b>ステータス</b>：日付付きで承認済み。', run: function (a) {
        tone(a, 'tw-ad-c3', 'blue'); a.show('tw-ad-card'); tone(a, 'tw-ad-card', 'blue'); a.rm('tw-ad-st', 'tw-off');
      }, wait: 3600 },
      { line: AD.at('a3'), say: '<b>背景</b>：当時の前提や制約です。注文は一度に 3 つのテーブルを更新し、チームは SQL に詳しかった。', run: function (a) {
        a.rm('tw-ad-cx', 'tw-off'); a.flash('tw-ad-cx');
      }, wait: 3600 },
      { line: AD.at('a4', 'a5'), say: '<b>決定</b>と、その<b>結果</b>（良い面と悪い面）。これで Ayumi は理由とコストがわかります。', run: function (a) {
        a.rm('tw-ad-de tw-ad-co', 'tw-off'); mark(a, 'tw-ad-ayu', 'ok'); a.set('tw-ad-q', '「わかりました。テーブルをまたぐトランザクションのためですね。」');
      }, wait: 3800 },
      { line: AD.at('h4', 'g1'), say: 'その後、チームは請求書を夜間ではなく注文ごとに送りたくなりました。ADR-002 は<b>書き換えません</b>。当時としては正しかったからです。', run: function (a) {
        tone(a, 'tw-ad-c3 tw-ad-card', null); tone(a, 'tw-ad-c2', 'amber'); a.flash('tw-ad-c2');
      }, wait: 3800 },
      { line: AD.at('g2', 'a2'), say: 'チームは <b>ADR-005</b> を書き、これが ADR-002 を置き換えます。ADR-002 のステータスは「ADR-005 により置き換え」に変わり、経緯は読めるまま残ります。', run: function (a) {
        a.show('tw-ad-c5'); tone(a, 'tw-ad-c5', 'green'); a.draw('tw-ad-sup');
        a.text('tw-ad-c2', '<b>ADR-002</b>ADR-005 により置き換え'); a.add('tw-ad-c2', 'tw-old');
      }, wait: 4000 },
      { say: '<b>「なぜ」</b>を、コードの隣に記録する。', run: function (a) {
        a.show('tw-ad-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Docs as Code ======================= */
  var DC = notes('docs-as-code', [
    ['h', '# Docs as Code'],
    ['l1', 'コードと同じリポジトリ、同じレビュー、同じパイプライン'],
    ['', ''],
    ['h2', '# ドキュメントがずれる理由'],
    ['d1', '- ドキュメントがコードから離れた場所にある'],
    ['d2', '- 変更と一緒にレビューされない'],
    ['', ''],
    ['h3', '# パイプライン'],
    ['p1', '- Markdown をリポジトリのコードの隣に置く'],
    ['p2', '- コードとドキュメントを同じプルリクエストで'],
    ['p3', '- CI：文体チェック、リンクチェック、ビルド'],
    ['p4', '- レビュアー向けのプレビューサイト'],
    ['p5', '- マージするとドキュメントが公開される'],
    ['', ''],
    ['h4', '# ずれを見張る'],
    ['m1', '- PR テンプレートに「ドキュメント更新済み？」の欄'],
    ['m2', '- 動作を変えたのにドキュメントを更新しない PR を数える']
  ]);
  /* share of behavior-changing PRs that also updated docs, one quarter before and after (fictional) */
  var DC_PR = [[14, 40], [36, 40]];
  var dcPct = DC_PR.map(function (p) { return Math.round(p[0] / p[1] * 100); });
  if (dcPct[0] !== 35 || dcPct[1] !== 90) throw new Error('docs-as-code: data drifted');
  var DC_ST = ['執筆', 'プルリクエスト', '文体チェック', 'リンクチェック', 'ビルド', 'プレビュー'];
  var dcSt = DC_ST.map(function (n, k) {
    return I('tw-dc-s' + k, 14 + k * 130, 168, n, { w: 112, cls: 'tw-box tw-dc-st gray hidden' });
  }).join('') + LL.svg([0, 1, 2, 3, 4].map(function (k) {
    var x = 14 + k * 130 + 112;
    return wire('tw-dc-w' + k, 'M ' + (x + 2) + ' 184 L ' + (x + 16) + ' 184');
  }).join(''));
  var dcRun = function (a, k, t) { tone(a, 'tw-dc-s' + k, t); a.add('tw-dc-s' + k, 'tw-run'); DC_ST.forEach(function (n, j) { if (j !== k) a.rm('tw-dc-s' + j, 'tw-run'); }); };
  S.push({
    level: 'adv', id: 'docs-as-code', title: 'Docs as Code', pillar: 'ツール', file: 'docs-as-code.md',
    tag: 'ドキュメントをリポジトリに置き、コードと一緒に出荷します：<b>同じプルリクエスト、同じレビュー、CI でチェック</b>。',
    code: DC.code,
    html:
      I('tw-dc-wiki', 14, 18, '<div class="hd">旧 wiki · 「CLI フラグ」</div><div class="tw-ln tw-bad">最終更新は 14 か月前</div><div class="tw-ln">--dry-run：記載なし</div>',
        { w: 230, cls: 'card red hidden' }) +
      I('tw-dc-repo', 264, 18, '<div class="hd">リポジトリ：kumo-cli</div><div class="tw-dc-dir blue">src/cli.py</div><div class="tw-dc-dir green tw-off" id="tw-dc-docs">docs/usage.md · docs/setup.md</div>',
        { w: 240, cls: 'card blue hidden' }) +
      I('tw-dc-pr', 524, 18, '<div class="hd">PR #482 · --dry-run を追加</div><div class="tw-ln tw-mono">M src/cli.py</div><div class="tw-ln tw-mono tw-good">M docs/usage.md</div>',
        { w: 260, cls: 'card purple hidden' }) +
      dcSt +
      I('tw-dc-res', 14, 232, '<div class="hd">チェック</div><div class="tw-ln tw-off" id="tw-dc-r0">usage.md:12 · 文体：「simply（単に）」を避ける</div>' +
        '<div class="tw-ln tw-off" id="tw-dc-r1">usage.md:30 · リンク setup.md#tokens → 該当する見出しなし</div>' +
        '<div class="tw-ln tw-off" id="tw-dc-r2">プレビュー：pr-482.docs.example.com · ライターとエンジニアが承認</div>',
        { w: 470, cls: 'card gray tw-dc-res hidden' }) +
      I('tw-dc-pub', 504, 232, '<div class="hd">マージ</div>✓ v2.6 とともにドキュメント公開', { w: 280, cls: 'card green hidden' }) +
      I('tw-dc-m', 504, 304, '<div class="hd">ドキュメントも更新した PR</div>' + meter('tw-dc-m0', '導入前', 'red') + meter('tw-dc-m1', '導入後', 'green'),
        { w: 280, cls: 'card gray hidden' }) +
      moral('tw-dc-moral', 'ドキュメントはコードと一緒に出す。さもないとずれる'),
    steps: [
      { line: DC.at('h2', 'd1', 'd2'), say: 'Kumo CLI のドキュメントは <b>wiki</b> にありました。コードは毎週変わるのに、フラグのページの最終更新は 14 か月前でした。', run: function (a) {
        a.show('tw-dc-wiki tw-dc-repo'); a.flash('tw-dc-wiki');
      }, wait: 3800 },
      { line: DC.at('h', 'l1', 'p1'), say: 'Docs as Code：ドキュメントは Markdown ファイルとして<b>同じリポジトリ</b>に移り、説明するコードのすぐ隣に置かれます。', run: function (a) {
        a.add('tw-dc-wiki', 'dim'); a.rm('tw-dc-docs', 'tw-off'); a.flash('tw-dc-docs'); a.show('tw-dc-s0'); dcRun(a, 0, 'blue');
      }, wait: 3800 },
      { line: DC.at('p2'), say: 'Ren が <b>--dry-run</b> フラグを追加します。コードとドキュメントは<b>同じプルリクエスト</b>で変わるので、レビュアーは両方を見られます。', run: function (a) {
        a.show('tw-dc-pr tw-dc-s1'); a.draw('tw-dc-w0'); dcRun(a, 1, 'purple'); a.send('tw-dc-repo', 'tw-dc-pr', 'PR');
      }, wait: 3800 },
      { line: DC.at('p3'), say: 'CI がチームのルールで<b>文体リンター</b>を実行します。読み手に「自分は遅い」と感じさせる「simply（単に）」を指摘します。', run: function (a) {
        a.show('tw-dc-s2 tw-dc-res'); a.draw('tw-dc-w1'); dcRun(a, 2, 'amber'); a.rm('tw-dc-r0', 'tw-off'); a.add('tw-dc-r0', 'tw-hi');
      }, wait: 3800 },
      { line: DC.at('p3'), say: '<b>リンクチェック</b>が、もう存在しない見出しへのリンクを見つけます。読み手が踏む前に Ren が直します。', run: function (a) {
        a.show('tw-dc-s3'); a.draw('tw-dc-w2'); dcRun(a, 3, 'red'); a.rm('tw-dc-r1', 'tw-off'); a.add('tw-dc-r1', 'tw-bad');
        a.later(900, function () { tone(a, 'tw-dc-s3', 'green'); a.rm('tw-dc-r1', 'tw-bad'); a.add('tw-dc-r1', 'tw-strike'); a.rm('tw-dc-r0', 'tw-hi'); a.add('tw-dc-r0', 'tw-strike'); tone(a, 'tw-dc-s2', 'green'); });
      }, wait: 4000 },
      { line: DC.at('p4'), say: 'サイトが<b>ビルド</b>され、<b>プレビュー</b>が公開されます。ライターとエンジニアは生の Markdown ではなく、実際のページをレビューします。', run: function (a) {
        a.show('tw-dc-s4 tw-dc-s5'); a.draw('tw-dc-w3 tw-dc-w4'); tone(a, 'tw-dc-s4', 'green'); dcRun(a, 5, 'green');
        a.rm('tw-dc-r2', 'tw-off'); a.add('tw-dc-r2', 'tw-good');
      }, wait: 3800 },
      { line: DC.at('p5'), say: '<b>マージ</b>すると、新しいドキュメントがリリースと同時に公開されます。「wiki を更新する」という忘れがちな別作業はありません。', run: function (a) {
        a.show('tw-dc-pub'); a.send('tw-dc-s5', 'tw-dc-pub', '✓', 'ok'); tone(a, 'tw-dc-s0 tw-dc-s1', 'green'); a.rm('tw-dc-s5', 'tw-run');
      }, wait: 3600 },
      { line: DC.at('h4', 'm1', 'm2'), say: 'ずれを見張る：動作を変えた PR のうちドキュメントも更新した割合は、1 四半期で <b>' + dcPct[0] + '%</b> から <b>' + dcPct[1] + '%</b> になりました。', run: function (a) {
        a.show('tw-dc-m'); fill(a, 'tw-dc-m0', dcPct[0], dcPct[0] + '%'); fill(a, 'tw-dc-m1', dcPct[1], dcPct[1] + '%');
      }, wait: 4000 },
      { say: 'ドキュメントは<b>コードと一緒に出す</b>。さもないとずれる。', run: function (a) {
        a.show('tw-dc-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'design-docs': {
      facts: [
        ['設計ドキュメント', '計画しているシステム変更とその理由を、作る前に書いた文書'],
        ['非ゴール', 'プロジェクトが意図的にやらないこと。スコープを絞るために書き残す'],
        ['検討した代替案', 'ほかの選択肢と、それが選ばれなかった理由。よく考えて選んだことを示す'],
        ['RFC', '「Request for comments（コメント募集）」：レビューに開かれた設計ドキュメントをこう呼ぶチームも多い']
      ],
      pitfalls: [
        'コードが完成してからドキュメントを書くため、レビューで何も変えられない。',
        '代替案を数字なしで並べるため、好みで選んだように見える。',
        '小さな変更に 30 ページのドキュメント。長さはリスクに合わせる。'
      ],
      uses: [
        '新しいサービス、大きな移行、複数チームが依存する変更。',
        '明確な計画を添えて、予算や人員を求めるとき。',
        'オンボーディング：古い設計ドキュメントがシステムの成り立ちを説明してくれる。'
      ],
      interview: [
        { q: '設計ドキュメントに非ゴールを書くのはなぜですか？', a: 'プロジェクトの境界を決めるためです。もっと欲しいと言われても答えはすでに合意済みなので、スコープの膨張を防げます。' },
        { q: '設計レビューを効率よく進めるには？', a: '早めにドキュメントを共有し、会議の前にドキュメント上でコメントしてもらい、会議は未解決の問題だけに使います。' }
      ]
    },
    'adrs': {
      facts: [
        ['ADR', 'アーキテクチャ決定記録：重要な決定を 1 つ記録する短いファイル'],
        ['Nygard 形式', 'タイトル、ステータス、背景、決定、結果。Michael Nygard が 2011 年に紹介した形式'],
        ['置き換え済み（Superseded）', 'より新しい ADR に置き換えられたことを示すステータス'],
        ['決定ログ', 'すべての ADR を番号順に置いたフォルダー。多くはリポジトリの docs/adr/']
      ],
      pitfalls: [
        '古い ADR を今に合わせて書き換え、経緯を消してしまう。',
        '小さな選択まで ADR にして、重要なものが埋もれる。',
        '悪い結果を書かず、記録が売り込み文句のようになる。'
      ],
      uses: [
        'データベース、フレームワーク、クラウドサービス、API の方式を選ぶとき。',
        '新しいメンバーに、一見おかしなコードの理由を説明するとき。',
        '監査や引き継ぎなど、理由を示す必要があるとき。'
      ],
      interview: [
        { q: 'ADR には何を書きますか？', a: 'タイトル、ステータス、当時の背景と制約、決定そのもの、そして良い面と悪い面の両方の結果です。' },
        { q: '決定が変わったらどうしますか？', a: '古いものを置き換える新しい ADR を書き、古い ADR のステータスを新しい番号による「置き換え」にします。古い本文はそのまま残します。' }
      ]
    },
    'docs-as-code': {
      facts: [
        ['Docs as Code', 'ドキュメントをプレーンテキストのファイルでバージョン管理し、コードのようにビルド・チェックすること'],
        ['静的サイトジェネレーター', 'Markdown ファイルを Web サイトに変換するツール'],
        ['文章リンター', '文章をスタイルルールに照らしてチェックするツール。例：Vale'],
        ['プレビューデプロイ', 'プルリクエストから作る一時的なサイト。レビュアーが実際のページを見られる']
      ],
      pitfalls: [
        'ドキュメントをリポジトリに移しても、レビューの流れには入れない。',
        'リンターのルールが多すぎて、みんながリンターを止めてしまう。',
        'Git に慣れていないライターを、支援も研修もなく締め出してしまう。'
      ],
      uses: [
        'API、SDK、コマンドラインツールの開発者向けドキュメント。',
        '対象のサービスの隣に置く社内ランブック。',
        '誰でも修正を送れるオープンソースプロジェクト。'
      ],
      interview: [
        { q: 'Docs as Code の利点は？', a: 'ドキュメントがコードと同じプルリクエストで変わり、レビューされ、文体やリンク切れが自動でチェックされ、リリースごとにバージョン管理されます。' },
        { q: 'ドキュメントのずれをどう測りますか？', a: '動作を変えたプルリクエストのうち、ドキュメントも更新したものの割合を追い、説明対象のコードよりずっと古いページに印を付けます。' }
      ]
    }
  });
})();
