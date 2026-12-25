/* Rust Basics track: Real world lessons (level 'pro'). Uses the stage kit window.RSK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in Japanese.
 * Every class and id starts with rs- (CSS: realworld.css).
 * Kitsune Pay, Minato Ticket, Naniwa Freight, their people and all their figures are fictional examples. */
(function () {
  'use strict';
  var K = window.RSK, I = K.I, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 10. Cargo and CI on a team ======================= */
  var P1 = { DEBUG_S: 9.6, RELEASE_S: 0.8, TESTS: 38 };
  P1.SPEEDUP = Math.round(P1.DEBUG_S / P1.RELEASE_S);
  K.check(P1.SPEEDUP === 12, 'cargo-team-workflow');
  var CP1 = { code: {
    tree: ['fare-api/', '  Cargo.toml', '  src/main.rs'].join('\n'),
    dep: 'fare-rules = "1.2"', vers: [['1.1.9', 0], ['1.2.0', 1], ['1.7.3', 1], ['2.0.0', 0]],
    lock: 'Cargo.lock → fare-rules 1.7.3 (exact)', pr: 'PR #42',
    gates: ['cargo fmt', 'cargo clippy', 'cargo test', 'build --release'],
    lint: 'warning: unneeded `return` statement', tests: P1.TESTS + ' passed',
    dbg: 'debug   ' + P1.DEBUG_S + ' s', rel: 'release ' + P1.RELEASE_S + ' s'
  } };
  var RP1 = function (a, k) {
    K.vis(a, k, {
      'rs-p1-tree': 0, 'rs-p1-dep': 1, 'rs-p1-lock': 2,
      'rs-p1-pr rs-p1-g0 rs-p1-g1 rs-p1-g2 rs-p1-g3 rs-p1-w0 rs-p1-w1 rs-p1-w2 rs-p1-w3': 3,
      'rs-p1-lint': [5, 5], 'rs-p1-n6': [6, 6], 'rs-p1-perf': 7, 'rs-p1-moral': 8
    });
    var g = [k >= 4 ? 'green' : 'gray', k === 5 ? 'red' : k >= 6 ? 'green' : 'gray', k >= 6 ? 'green' : 'gray', k >= 7 ? 'green' : 'gray'];
    g.forEach(function (t, i) { K.tone(a, 'rs-p1-g' + i, t); K.wtone(a, 'rs-p1-w' + i, t === 'green' ? 'rs-ok' : t === 'red' ? 'rs-bad' : ''); });
    a.text('rs-p1-g2s', k >= 6 ? K.esc(CP1.code.tests) : '');
    K.tone(a, 'rs-p1-pr', k === 5 ? 'red' : k >= 8 ? 'green' : 'purple');
    a.text('rs-p1-prs', k === 5 ? 'ブロック中' : k >= 8 ? 'マージ可能' : 'チェック待ち');
  };
  S.push({
    level: 'pro', id: 'cargo-team-workflow', title: 'チームで動かす Rust サービス: Cargo と CI', pillar: 'ツール', file: 'terminal', lang: 'shell',
    tag: 'Kitsune Pay（福岡の架空のスタートアップ）は運賃 API を Rust で出荷しています。<b>Cargo</b> と短い CI パイプラインが 6 人の開発者の足並みをそろえます。',
    code: [
      '# Kitsune Pay (fictional), Fukuoka: fare-api',
      '$ cargo new fare-api && cd fare-api',
      '# Cargo.toml',
      '#   edition = "2024"          (Rust 1.85+)',
      '#   [dependencies]',
      '#   fare-rules = "1.2"        # >=1.2.0, <2.0.0',
      '# Cargo.lock pins exact versions: commit it',
      '$ cargo fmt --check            # one code style',
      '$ cargo clippy -- -D warnings  # lints = errors',
      '$ cargo test                   # unit + doc tests',
      '$ cargo build --release        # optimised',
      '# CI runs lines 8-10 on every pull request'
    ].join('\n'),
    html: svg([0, 1, 2, 3].map(function (i) { return wire('rs-p1-w' + i, 'M ' + (i === 0 ? 120 : 172 + (i - 1) * 150 + 128) + ' 252 L ' + (166 + i * 150) + ' 252'); }).join('')) +
      K.box('rs-p1-tree', 30, 30, 220, K.hd('プロジェクト') + K.code(CP1.code.tree), 'gray') +
      K.box('rs-p1-dep', 280, 24, 490, K.hd(CP1.code.dep) + '<div class="rs-cells">' +
        CP1.code.vers.map(function (v) { return '<span class="' + (v[1] ? 'green' : 'red') + '">' + v[0] + (v[1] ? ' ✓' : ' ✗') + '</span>'; }).join('') + '</div>' +
        K.sub('キャレットのルール: 1.2.0 以上の互換な 1.x リリースならどれでも可、2.0 は不可'), 'blue') +
      K.box('rs-p1-lock', 280, 134, 490, K.code(CP1.code.lock) + K.sub('どの PC でも CI でも同じバージョン。'), 'purple') +
      I('rs-p1-pr', 30, 228, '<div class="rs-hd">' + K.esc(CP1.code.pr) + '</div><div class="rs-sub" id="rs-p1-prs"></div>', { w: 90, cls: 'card purple hidden' }) +
      CP1.code.gates.map(function (t, i) {
        return K.box('rs-p1-g' + i, 170 + i * 150, 228, 130, K.code(t) + '<div class="rs-sub" id="rs-p1-g' + i + 's"></div>');
      }).join('') +
      K.err('rs-p1-lint', 170, 306, 600, K.esc(CP1.code.lint) + K.sub('-D warnings ではすべての警告がビルドを失敗させるので、直すまで PR は止まります。')) +
      K.note('rs-p1-n6', 170, 306, 600, '修正は 1 行です。整形、リント、テストが通ったので、レビューする人はスタイルではなく設計に集中できます。', 'green') +
      K.box('rs-p1-perf', 170, 300, 600, '<div class="rs-hd">運賃 1,000,000 件の計算（チームのベンチマーク）</div>' +
        '<div class="rs-row"><b style="width:130px">' + K.esc(CP1.code.dbg) + '</b><span class="rs-pbar" style="width:396px"></span></div>' +
        '<div class="rs-row"><b style="width:130px">' + K.esc(CP1.code.rel) + '</b><span class="rs-pbar green" style="width:33px"></span></div>', 'green') +
      K.moral('rs-p1-moral', '退屈なルールはツールに任せ、レビューは設計に集中する'),
    steps: K.steps(RP1, [
      [[1], '<b>cargo new</b> はプロジェクトを作ります。設定と依存関係は Cargo.toml、コードは src/main.rs。1 つのツールでビルド、テスト、ドキュメント作成ができます。', 3800],
      [[3, 4, 5], '<b>"1.2"</b> のような依存関係はキャレット範囲です。1.2.0 以上の 1.x なら受け入れ、2.0.0 は受け入れません。メジャーバージョンが上がると API が壊れうるからです。', 4200],
      [[6], '<b>Cargo.lock</b> は選ばれた正確なバージョンを記録します。アプリケーションではコミットし、どのビルドも同じコードを使うようにします。', 3600],
      [[11], 'プルリクエスト #42 が届きます。CI は 4 つのゲートを順に実行し、すべて緑になるまでマージボタンは灰色のままです。', 3400],
      [[7], '<b>cargo fmt --check</b>: rustfmt がチーム全体のコードスタイルを 1 つにするので、レビューでスタイルが話題になりません。', 3400],
      [[8], '<b>cargo clippy</b> が不要な return を見つけます。<b>-D warnings</b> では警告でビルドが失敗し、PR は止まります。', 3800, 'rs-p1-lint'],
      [[9], '1 行直したあと、<b>cargo test</b> がドキュメントコメントの例も含めて 38 個のテストをすべて実行します。', 3600],
      [[10], 'デバッグビルドは開発用に速くコンパイルでき、<b>--release</b> は最適化を有効にします。チームのベンチマークでは 9.6 s 対 0.8 s、約 12 倍速です。', 4200],
      [[3], '<b>2024</b> のようなエディション（Rust 1.85 以降）のおかげで、古いクレートを壊さずに言語が進化できます。エディションはクレートごとに選びます。', 3800]
    ])
  });

  /* ======================= 11. Incident: the unwrap() that stopped ticketing ======================= */
  var P2 = { ERR: [0, 0, 0, 4, 31, 58, 62, 60, 12, 1], FLAG_AT: 8 };
  P2.PEAK = Math.max.apply(null, P2.ERR);
  K.check(P2.PEAK === 62 && P2.ERR.indexOf(P2.PEAK) === 6, 'incident-unwrap');
  var CP2 = { code: {
    ok: '"3500"', bad: '"¥3,500"', free: '"free"', panic: 'panic: ParseIntError',
    good: 'Ok(3500)', q: 'Err(BadPrice("free"))',
    test: ['test feed_prices ... ok', 'test result: ok. 1 passed'],
    times: P2.ERR.map(function (_, i) { return '10:0' + i; })
  } };
  var LB2 = { feed: 'パートナーのフィード', worker: '価格同期ワーカー', co: 'チェックアウト' };
  var PM2 = [['CI で clippy::unwrap_used を deny にする', '佐藤'], ['パートナーとの契約テスト', 'リン'], ['1 分に 3 回を超える再起動でアラート', '森']];
  var BARX = function (i) { return 60 + i * 70; };
  var BARH = function (v) { return Math.round(v * 1.6); };
  var RP2 = function (a, k) {
    var chart = k === 3 || k === 4;
    K.vis(a, k, {
      'rs-p2-feed rs-p2-wk rs-p2-co rs-p2-l0 rs-p2-l1': function () { return !chart && k <= 6; },
      'rs-p2-in': function () { return k >= 1 && k <= 2; }, 'rs-p2-pan rs-p2-loop': [2, 2],
      'rs-p2-ax': function () { return chart; }, 'rs-p2-peak': function () { return chart; },
      'rs-p2-flag': [4, 4], 'rs-p2-fixin rs-p2-good rs-p2-freein rs-p2-qq': [5, 6], 'rs-p2-tests': [6, 6],
      'rs-p2-pm': 7, 'rs-p2-moral': 8
    });
    P2.ERR.forEach(function (v, i) {
      K.on(a, 'rs-p2-b' + i + ' rs-p2-t' + i, chart && (i < P2.FLAG_AT || k === 4));
    });
    a.text('rs-p2-in', K.esc(k === 2 ? CP2.code.bad : CP2.code.ok));
    K.tone(a, 'rs-p2-in', k === 2 ? 'red' : 'green');
    K.tone(a, 'rs-p2-wk', k === 2 ? 'red' : k >= 5 ? 'green' : 'blue');
    K.wtone(a, 'rs-p2-l0 rs-p2-l1', k === 2 ? 'rs-bad' : k === 1 || k >= 5 ? 'rs-ok' : '');
  };
  S.push({
    level: 'pro', id: 'incident-unwrap', title: '障害: unwrap() 1 つがチケット販売を止める', pillar: '障害対応', file: 'feed.rs',
    tag: 'Minato Ticket（東京の架空の会社）で、パートナーが価格を "¥3,500" という形で送ってきました。<b>unwrap()</b> 1 つが、販売当日に不正な入力を障害に変えました。',
    code: [
      '// before: price from a partner feed',
      'fn price_yen(raw: &str) -> u32 {',
      '    raw.parse().unwrap()   // "¥3,500" panics',
      '}',
      '',
      '// after: bad input is a value, not a crash',
      '#[derive(Debug, PartialEq)]',
      'enum FeedError { BadPrice(String) }',
      '',
      'fn price_yen_safe(raw: &str)',
      '    -> Result<u32, FeedError> {',
      "    let s = raw.trim().trim_start_matches('¥')",
      "        .replace(',', \"\");",
      '    s.parse()',
      '        .map_err(|_| FeedError::BadPrice(raw.into()))',
      '}',
      '#[test]',
      'fn feed_prices() {',
      '    assert_eq!(price_yen_safe("¥3,500"), Ok(3500));',
      '    assert!(price_yen_safe("free").is_err());',
      '}',
      '// lib.rs: #![deny(clippy::unwrap_used)]'
    ].join('\n'),
    html: svg(wire('rs-p2-l0', 'M 192 66 L 296 66') + wire('rs-p2-l1', 'M 502 66 L 596 66') +
        wire('rs-p2-ax', 'M 40 282 L 760 282', { marker: 'none' })) +
      K.box('rs-p2-feed', 30, 40, 160, K.hd(LB2.feed) + K.sub('価格はテキスト'), 'gray') +
      K.box('rs-p2-wk', 300, 40, 200, K.hd(LB2.worker) + K.sub('Rust のサービス'), 'blue') +
      K.box('rs-p2-co', 600, 40, 170, K.hd(LB2.co) + K.sub('販売開始 10:00 JST'), 'gray') +
      K.chip('rs-p2-in', 30, 130, '', 'green') +
      K.chip('rs-p2-pan', 300, 130, K.esc(CP2.code.panic), 'red') +
      K.note('rs-p2-loop', 300, 176, 470, 'ワーカーは再起動して<b>同じ項目</b>を読み直し、またパニックします。クラッシュループです。価格がチェックアウトに届きません。', 'red') +
      P2.ERR.map(function (v, i) {
        return I('rs-p2-b' + i, BARX(i), 282 - BARH(v), '', { w: 40, h: Math.max(BARH(v), 2), cls: 'rs-barv ' + (i >= P2.FLAG_AT ? 'green' : 'red') + ' hidden' }) +
          I('rs-p2-t' + i, BARX(i) - 4, 290, '<span>' + CP2.code.times[i] + '</span><b>' + v + '%</b>', { w: 48, cls: 'rs-tick hidden' });
      }).join('') +
      K.chip('rs-p2-peak', 30, 40, '1 分あたりのチェックアウトエラー · ピーク ' + P2.PEAK + '%', 'red') +
      K.note('rs-p2-flag', 360, 80, 410, '<b>10:08</b>: 機能フラグでパートナーのフィードを止める。まず影響を抑え、修正はそのあと。', 'green') +
      K.chip('rs-p2-fixin', 30, 136, K.esc(CP2.code.bad), 'amber') + K.chip('rs-p2-good', 600, 136, K.esc(CP2.code.good), 'green') +
      K.chip('rs-p2-freein', 30, 186, K.esc(CP2.code.free), 'amber') + K.chip('rs-p2-qq', 300, 186, K.esc(CP2.code.q) + ' <span>→ 隔離リストへ</span>', 'red') +
      K.box('rs-p2-tests', 300, 240, 470, CP2.code.test.map(function (t) { return K.code(t); }).join(''), 'green') +
      K.box('rs-p2-pm', 110, 150, 580, '<div class="rs-hd">責任を問わないポストモーテム: アクション</div>' +
        PM2.map(function (r, i) { return K.field('rs-p2-a' + i, (i + 1) + '. ' + r[0], r[1]); }).join(''), 'purple') +
      K.moral('rs-p2-moral', 'サービスではパニックは障害。不正な入力はクラッシュではなく値にする'),
    steps: K.steps(RP2, [
      [[0], 'Minato Ticket の販売当日です。パートナーのフィードが価格をテキストで送り、Rust のワーカーが解析し、チェックアウトは <b>10:00 JST</b> に開きます。', 3800],
      [[1, 2], '何か月も、価格はいつも <b>"3500"</b> の形でした。parse() は成功し、unwrap() は黙って数値を取り出します。', 3400],
      [[2], '10:03、パートナーが <b>"¥3,500"</b> を送ります。parse() は Err を返し、unwrap() がパニックし、ワーカーは何度も落ちます。', 4000, 'rs-p2-pan'],
      [[2], 'チェックアウトのエラーは 4 分以内にリクエストの <b>62%</b> まで上がります。お客さまは買えないセールに並んでいます。', 3800, 'rs-p2-peak'],
      [[2], '10:08、オンコールのエンジニアがフラグでパートナーのフィードを止めます。エラーはすぐに下がります。<b>まず影響を抑え</b>、それから直します。', 4000, 'rs-p2-flag'],
      [[6, 7, 9, 10, 11, 12, 13, 14], '修正版は <b>Result</b> を返します。"¥" とカンマを取り除き、それでも読めないものは Err(BadPrice) にして、パニックではなく隔離リストへ送ります。', 4400],
      [[16, 17, 18, 19], 'テストで両方のケースを固定します。"¥3,500" は Ok(3500)、"free" はエラー。この障害が黙って戻ってくることはもうありません。', 3800, 'rs-p2-tests'],
      [[21], 'ポストモーテムは<b>責任を問わない</b>形で行います。問うのは、なぜシステムがこれを許したかです。アクション（リント、契約テスト、アラート）には担当者を付けます。', 4200],
      [[2], 'unwrap() はテストや手早いスクリプトなら問題ありません。サービスでは、制御できない入力はすべて Result として扱います。', 3600]
    ])
  });

  /* ======================= 12. Rewrite in Rust? Start with the hot path ======================= */
  var P3 = { P99: 420, SLO: 200, HOT: 0.7, HOT_NEW: 34, W: [4, 3, 2, 1],
    OPT: [[2, 5, 5, 5], [4, 4, 4, 3], [5, 1, 1, 2]] };
  P3.SCORE = P3.OPT.map(function (o) { return o.reduce(function (s, v, i) { return s + v * P3.W[i]; }, 0); });
  P3.REST = Math.round(P3.P99 * (1 - P3.HOT));
  P3.NEW = P3.REST + P3.HOT_NEW;
  K.check(P3.SCORE.join() === '38,39,27' && P3.REST === 126 && P3.NEW === 160 && P3.NEW < P3.SLO, 'rewrite-hotpath');
  var CP3 = { code: { svc: 'route-pricer (Python)', mod: 'fastprice (Rust, PyO3)', fn: 'price_routes()' } };
  var OPT3 = ['A · Python をチューニング', 'B · ホットパスだけ Rust に', 'C · すべて Rust で書き直す'];
  var CRIT3 = ['速度の向上', '納品リスク', '出荷までの時間', 'チームのスキル'];
  var R3 = function (a, k) {
    K.vis(a, k, {
      'rs-p3-svc': function () { return k === 0 || k === 4 || k === 5; }, 'rs-p3-prof': [0, 0], 'rs-p3-slo': function () { return k === 0 || k === 5; },
      'rs-p3-o0 rs-p3-o1 rs-p3-o2': function () { return k >= 1 && k <= 3; }, 'rs-p3-crit': [2, 3],
      'rs-p3-mod': [4, 5], 'rs-p3-cost': [6, 6], 'rs-p3-ringi': 7, 'rs-p3-moral': 8
    });
    [0, 1, 2].forEach(function (i) {
      a.text('rs-p3-o' + i + 's', k >= 3 ? (P3.SCORE[i] / 10).toFixed(1) + ' / 5' : '');
      a.text('rs-p3-o' + i + 'd', k >= 3 ? P3.OPT[i].join(' · ') : '');
      K.tone(a, 'rs-p3-o' + i, k === 3 ? (i === 1 ? 'green' : 'gray') : 'blue');
    });
    a.text('rs-p3-p99', (k === 5 ? P3.NEW : P3.P99) + ' ms');
    K.tone(a, 'rs-p3-slo', k === 5 ? 'green' : 'red');
    a.css('rs-p3-sb', 'width', Math.round((k === 5 ? P3.NEW : P3.P99) / P3.P99 * 100) + '%');
  };
  S.push({
    level: 'pro', id: 'rewrite-hotpath', title: 'Rust で書き直す？まずはホットパスから', pillar: 'アーキテクチャ', file: 'fastprice.rs',
    tag: 'Naniwa Freight（大阪の架空の会社）には遅い Python の料金計算サービスがあります。チームは測定し、選択肢を比べ、<b>ホットパスだけ</b>を Rust に移します。',
    code: [
      '// Naniwa Freight (fictional), Osaka',
      '// profiler: price_routes = 70% of time',
      'use pyo3::prelude::*;',
      '',
      '#[pyfunction]',
      'fn price_routes(km: Vec<f64>, yen_per_km: f64)',
      '    -> Vec<u64> {',
      '    km.iter()',
      '        .map(|d| (d * yen_per_km).round() as u64)',
      '        .collect()',
      '}',
      '',
      '#[pymodule]',
      "fn fastprice(m: &Bound<'_, PyModule>) -> PyResult<()> {",
      '    m.add_function(wrap_pyfunction!(price_routes, m)?)?;',
      '    Ok(())',
      '}',
      '// Python: from fastprice import price_routes'
    ].join('\n'),
    html:
      K.box('rs-p3-svc', 30, 30, 360, K.hd(CP3.code.svc) + K.sub('Web サイト向けに配送料金を見積もる'), 'blue') +
      K.box('rs-p3-prof', 410, 30, 360, '<div class="rs-hd">時間の使われ方（プロファイラー）</div>' +
        '<div class="rs-stack"><i class="red" style="width:70%">price_routes 70%</i><i class="gray" style="width:18%">DB</i><i class="purple" style="width:12%"></i></div>' +
        K.sub('1 つの関数で 70%: はっきりしたホットパス'), 'gray') +
      K.box('rs-p3-slo', 30, 300, 740, '<div class="rs-row"><b style="width:130px">p99 latency</b><span class="rs-bar" style="flex:1"><i id="rs-p3-sb" style="width:100%"></i></span><b id="rs-p3-p99" style="width:70px;text-align:right"></b></div>' +
        K.sub('目標（SLO）: ' + P3.SLO + ' ms'), 'red') +
      OPT3.map(function (t, i) { return K.box('rs-p3-o' + i, 30 + i * 250, 30, 230, '<div class="rs-hd" style="white-space:normal">' + t + '</div><div class="rs-big" id="rs-p3-o' + i + 's"></div><div class="rs-sub" id="rs-p3-o' + i + 'd"></div>', 'blue'); }).join('') +
      K.box('rs-p3-crit', 30, 150, 740, '<div class="rs-hd">評価基準と重み</div><div class="rs-cells">' +
        CRIT3.map(function (c, i) { return '<span>' + c + ' ×' + P3.W[i] + '</span>'; }).join('') + '</div>' +
        K.sub('選択肢ごとに 1〜5 で採点し、重みを掛けます。A は完璧にチューニングしても 200 ms の目標に届きません。'), 'purple') +
      K.box('rs-p3-mod', 70, 120, 300, K.hd(CP3.code.mod) + K.code(CP3.code.fn) + K.sub('ふつうのモジュールのように Python から呼ばれる'), 'amber') +
      K.box('rs-p3-cost', 30, 30, 740, '<div class="rs-hd">かかるコスト</div>' +
        K.field('rs-p3-c0', 'ビルド', 'maturin が CI で wheel をビルド') +
        K.field('rs-p3-c1', '人', 'Rust を知るエンジニアは 6 人中 2 人: ペアで書き、レビュー') +
        K.field('rs-p3-c2', '運用', '新しいモジュールの手順書とダッシュボード'), 'gray') +
      K.box('rs-p3-ringi', 110, 30, 580, '<div class="rs-hd">承認のための稟議の要約</div>' +
        K.field('rs-p3-r0', 'お願い', '6 週間、エンジニア 2 人') +
        K.field('rs-p3-r1', '効果', 'p99 ' + P3.P99 + ' → ' + P3.NEW + ' ms（パイロット）') +
        K.field('rs-p3-r2', 'リスク', 'パイプラインに新しいツールチェーン') +
        K.field('rs-p3-r3', '戻し方', 'フラグで数分以内に Python の経路へ'), 'green') +
      K.moral('rs-p3-moral', '測る、ホットパスを移す、戻し方を残す、残りはデータで決める'),
    steps: K.steps(R3, [
      [[0, 1], 'Naniwa Freight は配送料金を見積もります。p99 レイテンシーは目標 200 ms に対して <b>420 ms</b> で、プロファイラーによると時間の <b>70%</b> が 1 つの関数で使われています。', 4200],
      [[0], '選択肢は 3 つです。Python をチューニングする、ホットパスだけ Rust に移す、サービス全体を書き直す。', 3600],
      [[0], 'チームは採点の<b>前に</b>評価基準に合意します。速度の向上が一番重く、次に納品リスク、出荷までの時間、チームのスキルです。', 3800],
      [[0], '重み付きスコア: A 3.8、B <b>3.9</b>、C 2.7。A と B は僅差ですが、A は目標を満たせないので <b>B</b> に決まります。', 4200, 'rs-p3-o1'],
      [[4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15], '<b>PyO3</b> を使うと、price_routes は Python のコードがふつうのモジュールのように import できる Rust の関数になります。サービスの残りは Python のままです。', 4200, 'rs-p3-mod'],
      [[17], 'パイロットの結果: ホットパスは 294 ms から 34 ms に、p99 は <b>160 ms</b> に下がりました。残りの 126 ms はデータベースとネットワークで、Rust では直りません。', 4400, 'rs-p3-slo'],
      [[2], 'ただではありません。CI に Rust のツールチェーン、Rust を知るエンジニアは 6 人中 2 人だけ、そして運用する新しいモジュールが増えます。', 3800],
      [[0], '承認のため、リーダーは<b>稟議</b>の要約を書きます。お願いしたいこと、測定した効果、リスク、戻し方。決裁者は宣伝文句ではなく事実を見ます。', 4200],
      [[17], 'パイロットが本番でも持ちこたえたら、チームは同じデータで次の一歩を決めます。全面的な書き直しは選択肢の 1 つであって、当然の前提ではありません。', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cargo-team-workflow': {
      facts: [['Cargo.toml', 'パッケージの設定、エディション、依存関係'],
        ['Cargo.lock', '解決された正確なバージョン。バイナリやサービスではコミットする'],
        ['キャレット指定', '"1.2" は >=1.2.0, <2.0.0 の意味（セマンティックバージョニング）'],
        ['rustfmt / clippy', '公式のフォーマッターとリンター: cargo fmt、cargo clippy'],
        ['エディション', '2015、2018、2021、2024。クレートごとに選ぶ']],
      pitfalls: ['デバッグビルドでベンチマークして、Rust は遅いと結論すること。',
        'サービスで Cargo.lock をコミットせず、CI と本番で違うバージョンが解決されること。',
        'clippy のリントグループを一度に全部有効にすること。デフォルトから始めて、意図してリントを足します。'],
      uses: ['プルリクエストごとに fmt、clippy、test、build を実行する CI パイプライン。',
        '関連する複数のクレート（API、ワーカー、共有ライブラリ）をまとめてビルドするワークスペース。'],
      interview: [{ q: 'CI での cargo clippy -- -D warnings は何をしますか？', a: 'clippy リンターを実行し、すべての警告をエラーとして扱うので、リント警告のあるコードはマージできません。' },
        { q: 'アプリケーションで Cargo.lock をコミットするのはなぜですか？', a: '依存関係の正確なバージョンを固定するので、どの開発者も、どの CI の実行も、本番のビルドも同じコードをコンパイルします。' }]
    },
    'incident-unwrap': {
      facts: [['クラッシュループ', '同じ入力で再起動と失敗を繰り返すプロセス'],
        ['影響の抑制（ミティゲーション）', 'まず被害を止め（フラグ、ロールバック）、それから根本原因を探す'],
        ['隔離（デッドレター）キュー', '不正なメッセージの行き先。残りは流れ続ける'],
        ['clippy::unwrap_used', 'Option と Result へのすべての unwrap() を指摘する、明示的に有効にするリント'],
        ['責任を問わないポストモーテム', '誰のせいかではなく、システムがどう失敗したかを振り返る']],
      pitfalls: ['パーサーは直したのにクラッシュループは直さないこと。不正なメッセージ 1 つで、まだキューが止まりえます。',
        'エラーを黙って飲み込み（unwrap_or(0)）、お客さまに 0 円で請求すること。',
        'アクションに担当者も期日もないポストモーテムを書くこと。'],
      uses: ['パートナーが乱雑なデータを送ってくる決済、チケット、物流のフィード。',
        '大きなローンチ前の、販売当日に向けた準備レビュー。'],
      interview: [{ q: 'Rust のサービスがパートナーの不正な入力でパニックしています。まず何をしますか？', a: '影響を抑えます。フラグで不正な入力を止めるかロールバックして、お客さまが買えるようにします。それからコードを直して Result を返し、不正な項目を隔離し、テストを追加し、責任を問わないポストモーテムを書きます。' },
        { q: 'unwrap() はいつも間違いですか？', a: 'いいえ。テスト、プロトタイプ、本当に失敗しえないケースなら問題ありません。サービスでは、制御できない入力に使うべきではなく、Result を返すか扱います。' }]
    },
    'rewrite-hotpath': {
      facts: [['p99 latency', 'リクエストの 99% が終わる時間'],
        ['ホットパス', '時間のほとんどが使われる、コードのごく一部'],
        ['PyO3', 'Python の拡張モジュールを書くための Rust のライブラリ'],
        ['maturin', 'PyO3 のコードを Python の wheel にパッケージするビルドツール'],
        ['稟議（ringi）', '提案書を回覧して承認を得る、日本の意思決定の仕組み']],
      pitfalls: ['プロファイルを取る前に書き直すこと。遅いのは言語ではなくデータベースかもしれません。',
        '古い経路へ戻る方法のない、一気の全面書き直し。',
        '新しい言語のための研修とオンコール体制の準備を甘く見ること。'],
      uses: ['小さな Rust 拡張で、Python のデータ処理や料金計算を速くする。',
        'トラフィックの多いマイクロサービスを 1 つずつ、SLO と比べながら置き換える。'],
      interview: [{ q: 'チームがサービスを Rust で書き直したがっています。どう判断しますか？', a: 'まず測ります。ホットパスと目標を見つけ、合意した重みで選択肢を比べ、目標を満たせる最小の変更でパイロットし、ロールバックを残し、測定結果で次の手を決めます。' },
        { q: 'パイロットで、Rust がレイテンシーをすべて直さなかったのはなぜですか？', a: 'Rust に移したのは CPU を使うホットパスだけです。データベースやネットワークを待つ時間は、どの言語から呼んでも変わりません。' }]
    }
  });
})();
