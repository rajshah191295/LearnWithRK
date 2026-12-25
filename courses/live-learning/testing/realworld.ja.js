/* Software Testing track: Real world lessons (level 'pro'): a flaky-test incident, a test strategy for a
 * Japanese client project, and CI test time budgets.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one render(a, k) that paints the full end state of step k. Numbers come from fixed data
 * with a check that throws if it drifts. Every class and id starts with tst-p- (CSS: realworld.css + core.css).
 * People, companies and figures are fictional examples. Japan practices are described as common practice, not rules. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var vis = function (a, all, on) {
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var F = function (s) {
    var args = arguments;
    return s.replace(/\{(\d)\}/g, function (m, i) { return args[+i + 1]; });
  };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tst-note hidden' }); };
  var setNote = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var st = function (render, k, line, say, wait) {
    return { line: line, say: say, run: function (a) { render(a, k); }, wait: wait || 3600 };
  };

  var S = [];

  /* ======================= 1. Incident: the flaky test that hid a bug ======================= */
  var FI_N = 60, FI_FAIL = [7, 23, 41];                  /* CI runs in March, which ones failed */
  /* CI runs per start hour (JST, 0..23) */
  var FI_H = [0, 0, 0, 0, 0, 0, 0, 1, 2, 6, 7, 6, 4, 6, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0];
  var FI_JST = 9;                                         /* UTC+9: before 09:00 JST the UTC date is yesterday */
  var FI_EARLY = sum(FI_H.slice(0, FI_JST));
  var FI_TXN = 1240;
  if (sum(FI_H) !== FI_N || FI_EARLY !== FI_FAIL.length || FI_FAIL.length / FI_N !== 0.05 || (7 + 24 - FI_JST) % 24 !== 22) throw new Error('flaky-incident: data');
  var FI_EV = [['3月3日', 'test_sales_by_business_day が 60 回中 3 回失敗。「再実行すればいい」'],
    ['3月5日', 'CI に <code>--reruns 2</code> を設定。ビルドはまたグリーンに。'],
    ['4月1日', '00:30 JST に新しい夜間バッチが始まる。'],
    ['4月2日', F('加盟店に誤った日次合計が表示される: {0} 件の決済が前日の日付に。', comma(FI_TXN))]];
  var fiE = range(4).map(function (i) { return 'tst-p-f-e' + i; });
  var fiHc = range(24).map(function (i) { return 'tst-p-f-h' + i; });
  var FI_ALL = fiE.concat(['tst-p-f-runs', 'tst-p-f-hist', 'tst-p-f-root', 'tst-p-f-pol', 'tst-p-f-n', 'tst-p-f-moral']);
  var FI_MAXH = Math.max.apply(null, FI_H);

  var fiRender = function (a, k) {
    var on = ['tst-p-f-runs', 'tst-p-f-n'];
    var ne = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 2 : 4;
    on = on.concat(fiE.slice(0, ne));
    if (k >= 4 && k <= 6) on.push('tst-p-f-hist', 'tst-p-f-root');
    if (k >= 7) on.push('tst-p-f-pol');
    if (k >= 9) on.push('tst-p-f-moral');
    vis(a, FI_ALL, on);
    FI_FAIL.forEach(function (r) { tone(a, 'tst-p-f-r' + r, k === 2 || k === 3 ? 'amber' : 'red'); });
    a.text('tst-p-f-runsh', k === 2 || k === 3 ? F('CI 実行 {0} 回 · 失敗は再実行で成功するので、グリーンに見える', FI_N) : F('3 月の CI 実行 {0} 回 · {1} 回失敗', FI_N, FI_FAIL.length));
    fiE.forEach(function (id, i) { tone(a, id, i === 3 ? 'red' : i === 1 ? 'amber' : 'gray'); });
    if (k === 3) a.add('tst-p-f-e3', 'glow'); else a.rm('tst-p-f-e3', 'glow');
    fiHc.forEach(function (id, h) {
      a.css(id, 'height', k >= 4 ? (100 * FI_H[h] / FI_MAXH) + '%' : '0%');
      tone(a, id, h < FI_JST && FI_H[h] ? 'red' : 'blue');
    });
    a.text('tst-p-f-roott', k === 4 ? F('{0} 回の失敗はすべて 09:00 JST より前に開始。それ以降の {1} 回はすべて成功。', FI_FAIL.length, FI_N - FI_FAIL.length) :
      k === 5 ? 'サーバーの時計は UTC。07:30 JST の <code>date.today()</code> は、UTC ではまだ<b>昨日</b>（22:30）。' :
        '修正: 時刻を引数で受け取り、<code>Asia/Tokyo</code> に変換し、00:30 や 08:59 JST のような固定の時点でテストする。');
    tone(a, 'tst-p-f-root', k === 6 ? 'green' : k === 5 ? 'red' : 'amber');
    a.text('tst-p-f-polt', k === 7 ?
      '<b>不安定なテストのルール</b><br>· 黙って再実行しない: 再実行はすべて報告する<br>· 不安定なテストは担当者と 5 日の期限をつけて隔離する<br>· CI は開始時刻、タイムゾーン、乱数シードを記録する<br>· ダッシュボードにテストごとの不安定率を表示する' :
      '<b>ブレームレスな振り返り</b><br>· 間違いを起こしやすくしたもの: 再実行が信号を隠し、テストが本物の時計を読んでいた<br>· 何が見つけたか: 4 週間後の加盟店<br>· 対策（それぞれ担当者と期日つき）: 時計の注入、ルール、ダッシュボード');
    tone(a, 'tst-p-f-pol', k === 7 ? 'green' : 'blue');
    var notes = [
      ['blue', '決済会社の Mirai Pay は、加盟店向けの日次レポートのために決済を<b>業務日</b>ごとにまとめています。あるテストがときどき失敗しますが、誰も再現できません。'],
      ['amber', '3 月には 60 回中 3 回（5%）失敗します。そのたびに誰かが「再実行」を押すと成功します。チームは「不安定」と名前をつけて先に進みます。'],
      ['amber', '雑音を止めるため、CI に自動再実行を入れます。ダッシュボードはグリーンになります。3 回の失敗は消えたのではなく、<b>見えなく</b>なっただけです。'],
      ['red', F('00:30 JST に新しい夜間バッチが動きます。翌朝、加盟店から合計がおかしいと報告が入ります。{0} 件の決済が前日の日付になっていました。インシデントです。', comma(FI_TXN))],
      ['amber', '調査で、失敗した実行を開始時刻ごとに並べます。<b>ランダムではありません</b>。すべて日本時間の早朝に始まっていました。'],
      ['red', '根本原因: コードはサーバーの日付を使っており、サーバーは UTC で動いていました。00:00 から 09:00 JST の間、UTC の日付は前日です。「不安定な」テストはずっと本当のことを言っていたのです。'],
      ['green', '修正で時刻を入力にします。<code>business_date(now)</code> は Asia/Tokyo に変換し、テストは深夜すぎの危ない時間帯を含む正確な時点を固定します。'],
      ['green', 'プロセスも直します。不安定なテストは<b>信号</b>です。記録し、担当者をつけて直し、決して黙ってリトライで消しません。'],
      ['blue', '<b>ブレームレス</b>な振り返りでは、誰を責めるかではなく、何が間違いを起こしやすくし、何があればもっと早く見つけられたかを問います。どの対策にも担当者と期日をつけます。'],
      ['blue', '「ランダムに」失敗するテストは、まだ見つけていない理由で失敗していることがよくあります。パターンを探しましょう。']
    ];
    setNote(a, 'tst-p-f-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'pro', id: 'flaky-incident', title: 'インシデント: バグを隠した不安定なテスト', pillar: 'インシデント', file: 'business_date.py',
    tag: '20 回に 1 回「ランダムに」失敗するテストが、リトライで消されました。それは本物の<b>タイムゾーンのバグ</b>で、本番に届きました。不安定なテストは雑音ではなく<b>信号</b>として扱いましょう。',
    code: [
      '# Mirai Pay · business date (the fix)',
      'from datetime import datetime',
      'from zoneinfo import ZoneInfo',
      'JST = ZoneInfo("Asia/Tokyo")',
      'UTC = ZoneInfo("UTC")',
      '',
      '# before: the server clock is UTC',
      '#   return date.today()',
      '',
      'def business_date(now=None):',
      '    now = now or datetime.now(JST)',
      '    return now.astimezone(JST).date()',
      '',
      'def test_0030_jst_is_that_day():',
      '    t = datetime(2026, 4, 2, 0, 30,',
      '                 tzinfo=JST)',
      '    d = business_date(t)',
      '    assert str(d) == "2026-04-02"',
      '',
      'def test_utc_evening_is_next_jst_day():',
      '    t = datetime(2026, 4, 1, 22, 30,',
      '                 tzinfo=UTC)',
      '    d = business_date(t)',
      '    assert str(d) == "2026-04-02"',
      '',
      '# CI: no silent reruns; flaky test ->',
      '#   quarantine, owner, 5-day deadline'
    ].join('\n'),
    html:
      I('tst-p-f-runs', 20, 16, '<div class="tst-sm" id="tst-p-f-runsh"></div><div class="tst-p-runs">' + range(FI_N).map(function (r) {
        return '<i id="tst-p-f-r' + r + '"' + (FI_FAIL.indexOf(r) >= 0 ? '' : ' class="green"') + '></i>';
      }).join('') + '</div>', { w: 760, cls: 'tst-box hidden' }) +
      FI_EV.map(function (e, i) {
        return I(fiE[i], 20 + i * 192, 92, '<b>' + e[0] + '</b>' + e[1], { w: 184, h: 92, cls: 'tst-p-ev hidden' });
      }).join('') +
      I('tst-p-f-hist', 20, 196, '<div class="tst-sm">開始時刻（JST）ごとの CI 実行回数</div><div class="tst-p-hist" style="height:70px">' + FI_H.map(function (n, h) {
        return '<span class="tst-p-col"><i id="' + fiHc[h] + '"></i></span>';
      }).join('') + '</div><div class="tst-p-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>', { w: 440, cls: 'tst-box hidden' }) +
      I('tst-p-f-root', 480, 196, '<div class="hd">根本原因</div><div id="tst-p-f-roott"></div>', { w: 300, cls: 'tst-box hidden' }) +
      I('tst-p-f-pol', 20, 196, '<div id="tst-p-f-polt"></div>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-p-f-n', 20, 330, 760) +
      moral('tst-p-f-moral', '「ランダムな」失敗は、まだ見つけていないバグ'),
    steps: [
      st(fiRender, 0, [0], 'あるテストが<b>ときどき</b>失敗し、わざと失敗させることは誰にもできません。'),
      st(fiRender, 1, [0], '60 回中 3 回失敗。チームは<b>不安定</b>と呼び、再実行します。'),
      st(fiRender, 2, [25], '自動<b>再実行</b>でビルドはグリーンに。信号は消えただけで、直ってはいません。'),
      st(fiRender, 3, [6, 7], '1 か月後、深夜のバッチが 1,240 件の決済を<b>間違った日</b>にします。'),
      st(fiRender, 4, [6, 7], '失敗を開始時刻で並べると、すべて <b>09:00 JST より前</b>に起きていました。'),
      st(fiRender, 5, [6, 7], 'サーバーは日本より 9 時間遅れの <b>UTC</b> で動いています。テストはずっと正しかったのです。'),
      st(fiRender, 6, [9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23], '時刻を引数で渡し、深夜前後の<b>正確な時点</b>をテストします。'),
      st(fiRender, 7, [25, 26], '新しいルール: 不安定なテストは<b>担当者をつけ、記録し、直す</b>。黙ってリトライしない。'),
      st(fiRender, 8, [25, 26], '<b>ブレームレス</b>な振り返りで、バグを通してしまった仕組みを直します。'),
      st(fiRender, 9, [9], '不安定なテストは<b>信号</b>です。再実行を押す前にパターンを探しましょう。', 3800)
    ]
  });

  /* ======================= 2. Test strategy for a client project (Japan) ======================= */
  var CS_LV = [['単体テスト', 'UT · 単体', 1800, 1800], ['結合テスト', 'IT · 結合', 420, 300], ['総合テスト', 'ST · システム', 160, 30], ['受入テスト', 'UAT · クライアント', 60, 0]];
  var CS_RISK = [['配達ステータスの更新', 3, 3], ['請求書の出力', 3, 2], ['ドライバー情報の編集', 1, 2], ['お知らせバナー', 1, 1]];
  var csDepth = function (s) { return s >= 6 ? '深く: 境界、エラー、自動化' : s >= 3 ? '標準' : 'スモークのみ'; };
  var CS_WEEK = [12, 18, 14, 8, 4, 2];
  var CS_CUM = CS_WEEK.map(function (v, i) { return sum(CS_WEEK.slice(0, i + 1)); });
  var CS_KLOC = 25, CS_IT = CS_LV[1][2], CS_BUGS = CS_CUM[CS_CUM.length - 1];
  var CS_AUTO = sum(CS_LV.map(function (l) { return l[3]; })), CS_ALLC = sum(CS_LV.map(function (l) { return l[2]; }));
  if (CS_CUM.join() !== '12,30,44,52,56,58' || CS_IT / CS_KLOC !== 16.8 || CS_BUGS / CS_KLOC !== 2.32 || CS_AUTO !== 2130 || CS_ALLC !== 2440 ||
    CS_RISK.map(function (r) { return r[1] * r[2]; }).join() !== '9,6,2,1') throw new Error('client-test-strategy: data');
  var CS_DEV = [['要件定義', '要件'], ['基本設計', '基本設計'], ['詳細設計', '詳細設計']];
  var CS_VM_R = [2, 1, 0];                          /* right box i pairs with left box CS_VM_R[i]: UT-detail, IT-basic, ST-req */
  var csDv = range(3).map(function (i) { return 'tst-p-c-d' + i; });
  var csTv = range(3).map(function (i) { return 'tst-p-c-v' + i; });
  var csVw = range(3).map(function (i) { return 'tst-p-c-vw' + i; });
  var csP = ['tst-p-c-sheet', 'tst-p-c-risk', 'tst-p-c-auto', 'tst-p-c-trace', 'tst-p-c-curve', 'tst-p-c-met', 'tst-p-c-comm'];
  var CS_ALL = csDv.concat(csTv, csP, ['tst-p-c-code', 'tst-p-c-n', 'tst-p-c-moral']);
  var CS_MAXC = CS_CUM[CS_CUM.length - 1];

  var csRender = function (a, k) {
    var on = ['tst-p-c-n'];
    if (k <= 1) on = on.concat(csDv, csTv, ['tst-p-c-code']);
    if (k >= 2 && k <= 8) on.push(csP[k - 2]);
    if (k === 9) on.push('tst-p-c-comm', 'tst-p-c-moral');
    vis(a, CS_ALL, on);
    if (k <= 1) a.draw(csVw); else a.rm(csVw, 'drawn');
    csTv.forEach(function (id) { tone(a, id, k === 1 ? 'green' : 'gray'); });
    CS_LV.forEach(function (l, i) { a.css('tst-p-c-ab' + i, 'width', (100 * l[3] / l[2]) + '%'); });
    CS_CUM.forEach(function (c, i) { a.css('tst-p-c-cb' + i, 'height', k >= 6 ? (100 * c / CS_MAXC) + '%' : '0%'); });
    var notes = [
      ['blue', '日本の配送会社 Sakura Logistics が、IT ベンダーに荷物追跡システムを発注します。日本のクライアントの多くは <b>V モデル</b>でテストを計画します。設計の各段階に、対応するテストレベルがあります。'],
      ['green', 'よく使われる名前: <b>単体テスト</b>、<b>結合テスト</b>、<b>総合テスト</b>、そしてクライアントによる<b>受入テスト</b>。計画書や報告書では、すべてクライアントの言葉を使いましょう。'],
      ['purple', 'クライアントは<b>テスト仕様書</b>を期待します。テストケース 1 件につき 1 行のスプレッドシートで、手順、期待結果、結果（OK/NG）、そしてスクリーンショットやログなどの証拠である<b>エビデンス</b>を書きます。NG の行は障害票につながります。'],
      ['amber', 'すべての機能に同じ深さが必要なわけではありません。<b>影響 × 発生しやすさ</b>で点数をつけ、失敗したときに一番痛いところに力を注ぎます。'],
      ['blue', F('効果のあるところを自動化します。単体テストはすべて、API の結合テストの大半、システムの流れのいくつか。{1} ケース中 {0} ケースを自動化し、人は業務の流れと受入テストの支援に集中します。', comma(CS_AUTO), comma(CS_ALLC))],
      ['green', 'すべてをつなぎます: 要件 → 仕様書の行 → 自動テスト。pytest のマーカーが仕様書 ID を持ち、JUnit XML レポートが結果欄を埋めるので、実行のたびにエビデンスが作られます。'],
      ['amber', '多くのクライアントは<b>バグ収束曲線</b>を求めます。週ごとの累積バグ数です。平らになれば新しいバグが見つかりにくくなっているということで、重大なバグがすべて解決していれば、終了判断の根拠になります。'],
      ['blue', F('品質報告には、KLOC（1,000 行）あたりの<b>テスト密度</b>と<b>バグ密度</b>がよく含まれます。普遍的な数字ではなく、クライアントや自社の過去のプロジェクトと比べましょう。')],
      ['green', 'キックオフでルールを合意します。仕様書の形式、エビデンスのレベル、重要度の基準、各レベルを誰がレビューし承認するか、週次報告。受入（検収）での驚きは、一番高くつく種類のものです。'],
      ['blue', 'クライアントのテストの言葉で話し、エビデンスは自動で作り、リスクの高いところを一番深くテストしましょう。']
    ];
    setNote(a, 'tst-p-c-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'pro', id: 'client-test-strategy', title: 'クライアント案件のテスト戦略（日本）', pillar: 'クライアント', file: 'test_it_status.py',
    tag: '日本のクライアントは、V モデルに沿ったテストレベル、エビデンスつきの<b>テスト仕様書</b>、バグ曲線を期待することがよくあります。その期待に応え、<b>自動化とリスク</b>でうまく進めましょう。',
    code: [
      '# Sakura Logistics · IT phase',
      '# pytest.ini: markers = case, req',
      'import pytest',
      '',
      '@pytest.mark.case("IT-0142")  # spec row',
      '@pytest.mark.req("REQ-012")',
      'def test_status_update_to_delivered(api):',
      '    r = api.post("/deliveries/88/status",',
      '                 json={"status": "delivered"})',
      '    assert r.status_code == 200',
      '    d = api.get("/deliveries/88").json()',
      '    assert d["status"] == "delivered"',
      '',
      '# $ pytest --junitxml=it-results.xml',
      '# -> result + evidence columns filled',
      '',
      'KLOC = 25',
      'IT_CASES, IT_BUGS = 420, 58',
      'print(IT_CASES / KLOC)  # 16.8 cases/KLOC',
      'print(IT_BUGS / KLOC)   # 2.32 bugs/KLOC',
      'NEW_BUGS = [12, 18, 14, 8, 4, 2]  # weekly'
    ].join('\n'),
    html: svg(csVw.map(function (id, i) {
      var l = CS_VM_R[i], ly = 20 + l * 64 + 24, ry = 20 + (2 - i) * 64 + 24;
      return wire(id, 'M ' + (30 + l * 40 + 200) + ' ' + ly + ' L ' + (540 - (2 - i) * 40 + 40 * 0) + ' ' + ry, { cls: 'dashed', marker: 'none' });
    }).join('')) +
      CS_DEV.map(function (d, i) {
        return I(csDv[i], 30 + i * 40, 20 + i * 64, d[0] + '<small>' + d[1] + '</small>', { w: 200, h: 50, cls: 'tst-p-vm blue hidden' });
      }).join('') +
      I('tst-p-c-code', 300, 212, '実装<small>コード</small>', { w: 200, h: 50, cls: 'tst-p-vm purple hidden' }) +
      range(3).map(function (i) {
        var lv = CS_LV[i];
        return I(csTv[i], 540 - (2 - i) * 40 + 40 * 0 + (2 - i) * 0, 20 + (2 - i) * 64, lv[0] + '<small>' + lv[1] + (i === 2 ? ' · その後 ' + CS_LV[3][0] + ' UAT' : '') + '</small>', { w: 240, h: 50, cls: 'tst-p-vm hidden' });
      }).join('') +
      I('tst-p-c-sheet', 20, 20, '<div class="hd">テスト仕様書 · 結合テスト</div><table class="tst-p-sheet"><tr><th>No.</th><th>項目</th><th>手順</th><th>期待結果</th><th>結果</th><th>エビデンス</th></tr>' +
        '<tr><td>IT-0142</td><td>ステータス → 配達完了</td><td>1. ドライバーがログイン<br>2. 荷物 88 を開く<br>3. 配達完了をタップ</td><td>ステータスが配達完了になり、お客さまにメールが届く</td><td><b class="tst-st green">OK</b></td><td>IT-0142.png</td></tr>' +
        '<tr><td>IT-0143</td><td>キャンセル後のステータス</td><td>1. 荷物 89 をキャンセル<br>2. 配達完了を試す</td><td>エラーが表示され、ステータスは変わらない</td><td><b class="tst-st red">NG</b></td><td>障害票 #57</td></tr></table>', { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-risk', 20, 20, '<div class="hd">リスク = 影響 × 発生しやすさ（1–3）</div>' + CS_RISK.map(function (r) {
        var s = r[1] * r[2];
        return '<div class="tst-row ' + (s >= 6 ? 'red' : s >= 3 ? 'amber' : 'green') + '"><span>' + r[0] + '</span><span class="tst-m">' + r[1] + ' × ' + r[2] + ' = <b>' + s + '</b> · ' + csDepth(s) + '</span></div>';
      }).join(''), { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-auto', 20, 20, '<div class="hd">レベルごとのケース数 · 自動化の割合</div>' + CS_LV.map(function (l, i) {
        return '<div class="tst-m" style="margin-top:6px">' + l[0] + ' (' + l[1] + ') · ' + comma(l[3]) + ' / ' + comma(l[2]) + '</div><span class="tst-bar green"><i id="tst-p-c-ab' + i + '"></i></span>';
      }).join(''), { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-trace', 20, 60, '<div class="tst-chips" style="justify-content:center">' +
        ['REQ-012', '→', 'IT-0142', '→', 'test_status_update_to_delivered', '→', 'it-results.xml', '→', 'OK + エビデンス'].map(function (c, i) {
          return c === '→' ? '<span class="tst-m">→</span>' : '<span class="tst-chip ' + ['blue', '', 'purple', '', 'green', '', 'amber', '', 'green'][i] + '">' + c + '</span>';
        }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('tst-p-c-curve', 20, 20, '<div class="hd">結合テスト · 週ごとの累積バグ数</div><div class="tst-p-hist" style="height:150px">' + CS_CUM.map(function (c, i) {
        return '<span class="tst-p-col"><span class="tst-m" style="text-align:center">' + c + '</span><i id="tst-p-c-cb' + i + '" class="amber"></i></span>';
      }).join('') + '</div><div class="tst-p-axis">' + CS_CUM.map(function (c, i) { return '<span>W' + (i + 1) + '</span>'; }).join('') + '</div>', { w: 440, cls: 'tst-box hidden' }) +
      I('tst-p-c-met', 20, 20, '<div class="hd">品質の数字 · 結合テスト</div>' +
        '<div class="tst-row blue"><span>規模</span><b class="tst-m">' + CS_KLOC + ' KLOC</b></div>' +
        '<div class="tst-row blue"><span>テスト密度（ケース数 ÷ KLOC）</span><b class="tst-m">' + CS_IT + ' ÷ ' + CS_KLOC + ' = ' + (CS_IT / CS_KLOC) + '</b></div>' +
        '<div class="tst-row amber"><span>バグ密度（バグ数 ÷ KLOC）</span><b class="tst-m">' + CS_BUGS + ' ÷ ' + CS_KLOC + ' = ' + (CS_BUGS / CS_KLOC) + '</b></div>', { w: 760, cls: 'tst-box hidden' }) +
      I('tst-p-c-comm', 20, 20, '<div class="hd">キックオフで合意</div>' +
        ['仕様書の形式と列（テスト仕様書）', 'エビデンスのレベル: スクリーンショット、ログ、レポート', '障害票の項目と重要度の基準', '各レベルを誰がレビューし、誰が承認するか', '週次報告: 進捗、バグ、曲線、リスク'].map(function (t) {
          return '<div class="tst-row green"><span>✓ ' + t + '</span></div>';
        }).join(''), { w: 760, cls: 'tst-box hidden' }) +
      note('tst-p-c-n', 20, 300, 760) +
      moral('tst-p-c-moral', 'クライアントのテストの言葉で話し、エビデンスは自動で作る'),
    steps: [
      st(csRender, 0, [0], '日本のクライアントの多くは <b>V モデル</b>でテストを計画します。設計の各段階に対応するテストレベルがあります。'),
      st(csRender, 1, [0], 'レベルにはクライアントの呼び方を使います: <b>単体・結合・総合・受入</b>。'),
      st(csRender, 2, [4, 6], '<b>テスト仕様書</b>には、各ケースの手順、期待結果、OK/NG、エビデンスを並べます。'),
      st(csRender, 3, [5], '機能を<b>リスク</b>で順位づけし、危ないものほど深くテストします。'),
      st(csRender, 4, [6, 7, 8, 9, 10, 11], '単体テストと結合テストの大半を<b>自動化</b>し、人は業務の流れを担当します。'),
      st(csRender, 5, [4, 5, 13, 14], '<b>トレーサビリティ</b>: 要件 → 仕様書の行 → テスト → レポートを、実行のたびに生成します。'),
      st(csRender, 6, [20], 'テストで新しいバグが見つかりにくくなると、<b>バグ収束曲線</b>は平らになります。'),
      st(csRender, 7, [16, 17, 18, 19], 'KLOC あたりの<b>テスト密度とバグ密度</b>を、過去のプロジェクトと比べます。'),
      st(csRender, 8, [1], '形式、エビデンス、承認は、受入のときではなく<b>キックオフで</b>合意します。'),
      st(csRender, 9, [4, 13], 'クライアントの期待に応え、<b>自動化とリスク</b>でうまく応えましょう。', 3800)
    ]
  });

  /* ======================= 3. CI test time budgets ======================= */
  var CI_NAMES = ['install', 'lint', 'unit', 'integration', 'e2e'];
  var CI_STATE = [
    [4, 2, 6, 11, 15], [4, 2, 6, 11, 15], [4, 2, 6, 11, 15],
    [4, 2, 6, 7, 15], [1, 2, 6, 7, 15], [1, 2, 1.8, 2.2, 15],
    [1, 2, 1.8, 2.2, 2], [1, 2, 1.8, 2.2, 2], [1, 2, 1.8, 2.2, 2], [1, 2, 1.8, 2.2, 2]
  ];
  var CI_MAIN = [1, 2, 1.8, 2.2, 5];
  var CI_BUDGET = 10, CI_PX = 19, CI_X = 20;
  var CI_TOT = CI_STATE.map(function (s) { return Math.round(10 * sum(s)) / 10; });
  var CI_SLOW = [['test_export_big_csv', 48], ['test_monthly_report_pdf', 35], ['test_sync_all_stores', 31], ['test_import_catalog', 22], ['test_search_reindex', 18]];
  if (CI_TOT[0] !== 38 || CI_TOT[3] !== 34 || CI_TOT[4] !== 31 || CI_TOT[5] !== 22 || CI_TOT[9] !== 9 || !(CI_TOT[9] <= CI_BUDGET) ||
    Math.round(10 * sum(CI_MAIN)) / 10 !== 12 || 40 * CI_PX > 760) throw new Error('ci-time-budget: data');
  var CI_TONE = ['gray', 'purple', 'green', 'blue', 'red'];
  var ciS = range(5).map(function (i) { return 'tst-p-t-s' + i; });
  var ciM = range(5).map(function (i) { return 'tst-p-t-m' + i; });
  var CI_ALL = ciS.concat(ciM, ['tst-p-t-lbl', 'tst-p-t-tot', 'tst-p-t-bud', 'tst-p-t-budl', 'tst-p-t-mlbl', 'tst-p-t-leg', 'tst-p-t-det', 'tst-p-t-n', 'tst-p-t-moral']);
  var mm = function (v) { return (v % 1 ? v.toFixed(1) : String(v)); };
  var place = function (a, ids, vals, y) {
    var x = CI_X;
    ids.forEach(function (id, i) {
      a.move(id, x, y);
      a.css(id, 'width', (vals[i] * CI_PX) + 'px');
      a.text(id, mm(vals[i]));
      x += vals[i] * CI_PX;
    });
  };

  var ciRender = function (a, k) {
    var on = ciS.concat(['tst-p-t-lbl', 'tst-p-t-tot', 'tst-p-t-leg', 'tst-p-t-n']);
    if (k >= 1) on.push('tst-p-t-bud', 'tst-p-t-budl');
    if (k >= 1 && k <= 8) on.push('tst-p-t-det');
    if (k >= 6) on = on.concat(ciM, ['tst-p-t-mlbl']);
    if (k >= 9) on.push('tst-p-t-moral');
    vis(a, CI_ALL, on);
    place(a, ciS, CI_STATE[k], 44);
    place(a, ciM, CI_MAIN, 110);
    a.draw('tst-p-t-bud');
    var tot = CI_TOT[k];
    a.text('tst-p-t-tot', F('{0} 分', mm(tot)));
    tone(a, 'tst-p-t-tot', tot <= CI_BUDGET ? 'green' : 'red');
    var det = {
      1: '<b>予算</b> · プルリクエストの確認は 10 分以内 · マージ後は 20 分以内 · 夜間: スイート全体、制限なし',
      2: '<b>pytest --durations=5</b><br>' + CI_SLOW.map(function (t) { return t[0] + ' ' + t[1] + ' s'; }).join(' · '),
      3: '<b>一番遅いテストを直す</b>: テストデータを小さくし、読み取り専用のデータベースを session ごとに 1 つ共有する。結合 11 → 7 分。',
      4: '実行の間で<b>依存パッケージをキャッシュ</b>する（ロックファイルをキーにした pip キャッシュ）。インストール 4 → 1 分。',
      5: 'pytest-xdist で<b>並列実行</b>（<code>-n 4</code>）。単体 6 → 1.8、結合 7 → 2.2 分。4 倍速くはなりません。起動と共有フィクスチャーに時間がかかります。',
      6: '<b>スイートを分ける</b>: プルリクエストではスモーク E2E を 3 件（2 分）。E2E スイート全体はマージ後に 3 台のランナーに分けて実行（5 分）。',
      7: '<b>予算を守る</b>: 週ごとの中央値をグラフにし、10 分を超えたら警告し、新しい遅いテストを PR に表示する。将来は変更の影響を受けるテストだけを実行する。',
      8: F('<b>結果</b>: プルリクエスト {0} → <b>{1} 分</b> · マージ後 {2} 分 · 夜間: すべて', CI_TOT[0], mm(CI_TOT[9]), mm(Math.round(10 * sum(CI_MAIN)) / 10))
    };
    if (det[k]) a.text('tst-p-t-dett', det[k]);
    tone(a, 'tst-p-t-det', k === 8 ? 'green' : k === 1 || k === 7 ? 'amber' : 'blue');
    var hi = { 3: 3, 4: 0, 6: 4 };
    ciS.forEach(function (id, i) {
      if (hi[k] === i || (k === 5 && (i === 2 || i === 3))) a.add(id, 'glow'); else a.rm(id, 'glow');
    });
    var notes = [
      ['red', F('Hanabi Retail のプルリクエストのパイプラインは <b>{0} 分</b>かかります。開発者は待つ間に別の作業を始め、変更をまとめ、大きくて危ない差分をマージします。', CI_TOT[0])],
      ['amber', F('性能目標のように、チームで合意した<b>予算</b>を決めます。プルリクエストの確認は {0} 分以内。今は {1} 分超えています。', CI_BUDGET, CI_TOT[0] - CI_BUDGET)],
      ['blue', '何かを変える前に測ります。<code>pytest --durations</code> は一番遅いテストを並べます。少数のテストが時間の大部分を占めていることがよくあります。'],
      ['blue', F('最悪のものから直します。パイプラインは {0} 分に下がります。', mm(CI_TOT[3]))],
      ['blue', F('変わらないものはキャッシュします。{0} 分。', mm(CI_TOT[4]))],
      ['blue', F('pytest-xdist でテストを CPU コアに分散させます。そのためにはテストが独立している必要があります。{0} 分。', mm(CI_TOT[5]))],
      ['green', F('すべての確認がすべてのプルリクエストを止める必要はありません。PR ではスモーク E2E、E2E 全体はマージ後に: <b>{0} 分</b>で予算内です。', mm(CI_TOT[6]))],
      ['amber', '予算は遅いテスト 1 つずつ崩れていきます。推移を追い、新しい遅いテストがレビューで見えるようにしましょう。'],
      ['green', F('プルリクエストごとに {0} 分から {1} 分へ。削除したものはありません。すべてのテストはまだ、ふさわしいタイミングで実行されます。', CI_TOT[0], mm(CI_TOT[9]))],
      ['blue', 'CI の時間は予算として扱います。測り、一番遅いものを直し、並列化し、フィードバックが必要な時期で分けましょう。']
    ];
    setNote(a, 'tst-p-t-n', notes[k][0], notes[k][1]);
  };

  S.push({
    level: 'pro', id: 'ci-time-budget', title: 'CI のテスト時間予算', pillar: 'CI/CD', file: 'ci_budget.py',
    tag: '遅いパイプラインは人を待たせ、変更をまとめさせ、テストを飛ばさせます。<b>時間の予算</b>を決め、測り、一番遅いテストを直し、<b>並列</b>で実行し、答えが必要な時期でスイートを分けましょう。',
    code: [
      '# Hanabi Retail · CI test budget (minutes)',
      'STAGES = {"install": 4, "lint": 2,',
      '          "unit": 6, "integration": 11,',
      '          "e2e": 15}',
      'print(sum(STAGES.values()))     # 38',
      'BUDGET_PR = 10',
      '',
      '# 1. find the slow tests',
      '#    pytest --durations=5',
      '# 2. fix 3 slowest: integration 11 -> 7',
      '# 3. cache dependencies: install 4 -> 1',
      '# 4. parallel: pytest -n 4 (pytest-xdist)',
      '#    unit 6 -> 1.8, integration 7 -> 2.2',
      '# 5. PR: e2e smoke only (-m smoke): 2',
      '#    after merge: full e2e, 3 shards: 5',
      'PR = {"install": 1, "lint": 2,',
      '      "unit": 1.8, "integration": 2.2,',
      '      "e2e": 2}',
      'pr = round(sum(PR.values()), 1)',
      'assert pr <= BUDGET_PR, pr     # 9.0'
    ].join('\n'),
    html: svg(wire('tst-p-t-bud', 'M ' + (CI_X + CI_BUDGET * CI_PX) + ' 34 L ' + (CI_X + CI_BUDGET * CI_PX) + ' 156', { cls: 'dashed', marker: 'none' })) +
      I('tst-p-t-lbl', CI_X, 18, 'pull request pipeline', { cls: 'label hidden' }) +
      I('tst-p-t-budl', CI_X + CI_BUDGET * CI_PX + 6, 18, '予算 10 分', { cls: 'label hidden' }) +
      I('tst-p-t-tot', 560, 12, '', { w: 180, cls: 'tst-st red hidden', style: 'text-align:center;font-size:14px' }) +
      ciS.map(function (id, i) { return I(id, CI_X, 44, '', { h: 34, cls: 'tst-p-seg ' + CI_TONE[i] + ' hidden' }); }).join('') +
      I('tst-p-t-mlbl', CI_X, 88, 'after merge', { cls: 'label hidden' }) +
      ciM.map(function (id, i) { return I(id, CI_X, 110, '', { h: 34, cls: 'tst-p-seg ' + CI_TONE[i] + ' hidden' }); }).join('') +
      I('tst-p-t-leg', CI_X, 156, '<div class="tst-chips">' + CI_NAMES.map(function (n, i) {
        return '<span class="tst-chip ' + CI_TONE[i] + '">' + n + '</span>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('tst-p-t-det', CI_X, 200, '<span id="tst-p-t-dett"></span>', { w: 760, cls: 'tst-box hidden' }) +
      note('tst-p-t-n', 20, 306, 760) +
      moral('tst-p-t-moral', '測り、一番遅いものを直し、並列化し、答えが必要な時期で分ける'),
    steps: [
      st(ciRender, 0, [1, 2, 3, 4], 'どのプルリクエストも、確認に <b>38 分</b>待っています。'),
      st(ciRender, 1, [5], '<b>予算</b>を合意します: プルリクエストの確認は 10 分以内。'),
      st(ciRender, 2, [7, 8], 'まず<b>測ります</b>: --durations で時間の行き先がわかります。'),
      st(ciRender, 3, [9], 'まず<b>一番遅いテスト</b>を速くします: 38 → 34 分。'),
      st(ciRender, 4, [10], '依存パッケージを<b>キャッシュ</b>: 34 → 31 分。'),
      st(ciRender, 5, [11, 12], 'pytest-xdist で<b>並列</b>実行: 31 → 22 分。'),
      st(ciRender, 6, [13, 14], 'スイートを<b>分ける</b>: PR ではスモーク E2E、E2E 全体はマージ後。9 分。'),
      st(ciRender, 7, [5, 19], '予算を<b>守りましょう</b>。さもないと少しずつ元に戻ります。'),
      st(ciRender, 8, [15, 16, 17, 18, 19], '38 分から <b>9 分</b>へ。それでもすべてのテストが実行されます。'),
      st(ciRender, 9, [19], '速いフィードバックはパイプラインの<b>機能</b>です。予算を立てましょう。', 3800)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'flaky-incident': {
      facts: [
        ['不安定率', 'コードを変えていないのにテストが失敗する実行の割合。'],
        ['再実行プラグイン', 'pytest-rerunfailures（--reruns N）は失敗したテストを再実行します。再実行が報告される場合にだけ役立ちます。'],
        ['zoneinfo', 'Python 標準のタイムゾーンモジュール（3.9 以降）: ZoneInfo("Asia/Tokyo")。'],
        ['JST', '日本標準時。UTC+9 で、夏時間はありません。'],
        ['時計の注入', '「現在時刻」（または時計の関数）を外から渡し、テストで時刻を固定できるようにすること。'],
        ['ブレームレス・ポストモーテム', '人を責めるのではなく、仕組みの原因と対策に注目するインシデントの振り返り。']
      ],
      pitfalls: [
        'パターン（時刻、順番、データ、マシン）を探さずに、失敗を「不安定」と呼ぶこと。',
        '誰も見直さない、全体にかけた自動リトライ。',
        '業務ロジックの奥深くで、システムの時計やタイムゾーンを直接読むコード。',
        '担当者も期日もないポストモーテムの対策。何も変わりません。'
      ],
      uses: [
        'ローカルのタイムゾーンで日の締めがある、決済、請求、レポートのシステム。',
        '失敗を開始時刻、ランナー、テストの順番でまとめる、不安定さのダッシュボード。'
      ],
      interview: [
        { q: 'テストが 5% の確率で失敗します。どうしますか？', a: '違うと証明されるまでバグとして扱います。状況（時刻、シード、順番、ランナー）つきで失敗を集め、パターンを探し、再現させ、原因を直します。その間は黙ったリトライではなく、担当者をつけて隔離します。' },
        { q: '日付のロジックをテストできるようにするには？', a: '時計を注入します。now や時計の関数を引数で渡し、業務のタイムゾーンに明示的に変換し、深夜やその他の締めの前後の固定した時点でテストを書きます。' }
      ]
    },
    'client-test-strategy': {
      facts: [
        ['単体テスト (UT)', '単体テスト。ふつう開発者が詳細設計に対して行います。'],
        ['結合テスト (IT)', 'モジュール間や外部システムとの結合テスト。基本設計に対して行います。'],
        ['総合テスト (ST)', '要件に対するシステム全体のテスト。非機能テストを含むことも多いです。'],
        ['受入テスト (UAT)', '検収の前にクライアントが行う受け入れのテスト。'],
        ['テスト仕様書', 'テスト仕様書: 手順、期待結果、結果を書いたテストケース。スプレッドシートで作ることが多いです。'],
        ['エビデンス', 'テストを実行して成功したことの証拠: スクリーンショット、ログ、レポート。']
      ],
      pitfalls: [
        'クライアントがレビューできる仕様書とエビデンスなしに、「自動テストがあります」で受け入れてもらえると思い込むこと。',
        'リスクの低いケースを数千件書き、危ない流れのカバーが浅いままになること。',
        'ケースごとにスクリーンショットを手で貼り、何日もかかること。できるところはエビデンスを自動で作りましょう。',
        '似たプロジェクトの基準値なしに、バグ密度をよい・悪いと読むこと。'
      ],
      uses: [
        '正式なフェーズゲートのある、日本の企業や公共部門向けの SI 案件。',
        '組み合わせの計画: 自動化した UT と API テストが仕様書に結果を入れ、ST と UAT の業務の流れは手動で。'
      ],
      interview: [
        { q: 'Excel のテスト仕様書を期待するクライアントに、テスト自動化をどう取り入れますか？', a: '仕様書は共通の見える形として残しつつ、各行に自動テストが持つ ID（例: pytest のマーカー）をつけ、結果とエビデンスはテストレポートから埋めます。クライアントはいつもの形式を受け取り、チームは繰り返せるテストを手に入れます。' },
        { q: '平らになっていくバグ曲線は何を教え、何を教えないのですか？', a: '週ごとに見つかる新しいバグが減っていることで、重大なバグが解決済みならフェーズ終了を支える根拠になります。それだけで品質は証明できません。テストが遅れているだけでも曲線は平らになるので、テストの進捗も一緒に確かめましょう。' }
      ]
    },
    'ci-time-budget': {
      facts: [
        ['pytest --durations=N', '実行後に、最も遅い N 個のテストの段階（準備、呼び出し、後片付け）を並べます。'],
        ['pytest-xdist', 'テストを並列のワーカープロセスで実行します: pytest -n 4 または -n auto。'],
        ['シャーディング', 'スイートを、同時に動く複数の CI マシンに分けること。'],
        ['マーカー', '-m smoke で @pytest.mark.smoke のついたテストを選び、速い一部だけを実行します。'],
        ['テスト影響分析', '変更したファイルの影響を受けるテストだけを実行すること。'],
        ['依存パッケージのキャッシュ', 'ロックファイルをキーにして、ダウンロードしたパッケージを CI の実行間で再利用すること。']
      ],
      pitfalls: [
        '状態を共有するテストを並列化すること。ランダムに失敗するようになります。',
        '遅いテストを後の段階に移さずに削除すること。',
        '何もキーにしないキャッシュで、古い依存パッケージが本当のインストールの問題を隠すこと。',
        'パイプラインの速さに担当者がおらず、1 分ずつ遅くなっていくこと。'
      ],
      uses: [
        '開発者が集中を保てるよう、約 10 分以内に保ったプルリクエストのパイプライン。',
        '複数のブラウザーとデータベースで夜間に全体を実行し、結果をチームのチャンネルに投稿する。'
      ],
      interview: [
        { q: 'うちの CI は 40 分かかります。どこから始めますか？', a: '測ります。どの段階とどのテストに時間がかかっているかを見つけます。それから一番遅いテストを直し、依存パッケージをキャッシュし、独立したテストを並列化し、プルリクエストを止める必要のない遅いスイートはマージ後や夜間に移します。予算を合意し、追いかけます。' },
        { q: 'なぜ pytest -n 4 でスイートが 4 倍速くならないのですか？', a: 'ワーカーの起動、テストの長さのばらつき、ワーカーごとに作られる session フィクスチャー、データベースのような共有資源が、すべてオーバーヘッドになります。一番遅い 1 つのテストも下限になります。' }
      ]
    }
  });
})();
