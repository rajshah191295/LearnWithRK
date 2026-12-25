/* C# & .NET track: Real-world lessons (level 'pro'). Uses the stage kit window.CSD from core.js.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in the Japanese copy.
 * Every class and id starts with tcsharpdotn-. People, companies and figures are fictional examples.
 * Tax content is general education, not tax advice: check the official National Tax Agency guidance. */
(function () {
  'use strict';
  var K = window.CSD, I = K.I, P = K.P, esc = K.esc;
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 10. Incident: sync over async ======================= */
  var RATE10 = 400, CALL10 = 0.3, POOL10 = 8;
  var NEED10 = Math.round(RATE10 * CALL10);
  if (NEED10 !== 120 || NEED10 <= POOL10) throw new Error('incident-sync-over-async: data');
  var M10 = {
    0: ['9,000 ms', '20%', '240', '8'], 1: ['9,000 ms', '20%', '240', '8'], 2: ['9,000 ms', '20%', '240', '8'], 3: ['9,000 ms', '20%', '240', '11'],
    4: ['9,000 ms', '20%', '240', '11'], 5: ['140 ms', '35%', '0', '8'], 6: ['140 ms', '35%', '0', '8'], 7: ['140 ms', '35%', '0', '8'], 8: ['140 ms', '35%', '0', '8']
  };
  var C10 = { code: {
    bad: 'var stock = http\n  .GetStringAsync(url)\n  .Result;   // blocks',
    good: 'var level = await stock\n  .GetLevelAsync(id, ct);\n// thread freed while waiting',
    ll: RATE10 + ' req/s x ' + CALL10 + ' s = ' + NEED10
  } };
  var NAMES10 = ['p95 レイテンシ', 'CPU', '待ち行列のリクエスト', 'プールのスレッド数'];
  var R10 = function (a, k) {
    var m = M10[k], fixed = k >= 5;
    K.on(a, 'l10met', true);
    [0, 1, 2, 3].forEach(function (i) { K.txt(a, 'l10f' + i + 'v', m[i]); });
    K.cls(a, 'l10f0', 'fbad', !fixed); K.cls(a, 'l10f0', 'fok', fixed);
    K.cls(a, 'l10f1', 'fhot', k === 1);
    K.cls(a, 'l10f2', 'fbad', k === 3 || k === 4); K.cls(a, 'l10f2', 'fok', k === 6);
    K.tone(a, 'l10met', k === 6 ? 'green' : fixed ? 'blue' : 'red');
    K.on(a, 'l10n1', k === 1);
    K.on(a, 'l10pool', k >= 2 && k <= 6);
    for (var t = 0; t < POOL10; t++) {
      var id = 'l10t' + t;
      K.on(a, id, k >= 2 && k <= 6);
      K.tone(a, id, fixed ? (t < 2 ? 'blue' : 'green') : 'red');
      K.txt(a, id + 'b', fixed ? (t < 2 ? '実行中' : '空き') : 'ブロック中');
    }
    K.on(a, 'l10ll', k === 3 || k === 4);
    K.on(a, 'l10code', k >= 4 && k <= 6);
    K.tone(a, 'l10code', fixed ? 'green' : 'red');
    K.ctxt(a, 'l10codet', fixed ? C10.code.good : C10.code.bad);
    K.txt(a, 'l10codeh', fixed ? '修正' : '根本原因');
    K.cls(a, 'l10code', 'hot', k === 4 || k === 5);
    K.on(a, 'l10fu', k === 7);
    K.on(a, 'l10moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'incident-sync-over-async', title: '障害対応：sync over async', pillar: '障害', file: 'Program.cs',
    tag: 'セール中、CPU は空いているのに注文 API が <b>9 秒</b>まで遅くなります。1 つの <b>.Result</b> がスレッドプールをブロックしています。',
    code: [
      '// Sakura Tea (fictional) order API · New Year sale, 12:00',
      '// before: blocks a thread-pool thread for the whole call',
      'app.MapGet("/orders/{id}", (int id, HttpClient http) =>',
      '{',
      '    var stock = http.GetStringAsync($"/stock/{id}").Result;   // blocks',
      '    return Results.Ok(new { id, stock });',
      '});',
      '',
      '// after: async all the way down',
      'app.MapGet("/orders/{id}", async (int id, IStockClient stock, CancellationToken ct) =>',
      '{',
      '    var level = await stock.GetLevelAsync(id, ct);   // thread is free while waiting',
      '    return Results.Ok(new { id, level });',
      '});',
      'builder.Services.AddHttpClient<IStockClient, StockClient>(c =>',
      '{',
      '    c.BaseAddress = new Uri("https://stock.internal.example/");',
      '    c.Timeout = TimeSpan.FromSeconds(3);',
      '});',
      '',
      '// check: dotnet-counters monitor -n OrderApi --counters System.Runtime',
      '// watch thread pool queue length and thread count during a load test'
    ].join('\n'),
    html:
      K.box('l10met', 20, 16, 250, K.hd('注文 API · 12:05') + NAMES10.map(function (n, i) { return K.field('l10f' + i, n, ''); }).join(''), 'red', P + 'sm') +
      K.note('l10n1', 290, 16, 490, '<b>CPU が低い</b>のに遅延が大きい：リクエストは働いているのではなく<b>待っている</b>のです。ブロックしているものを探しましょう。', 'amber') +
      K.region('l10pool', 290, 16, 490, 170, 'スレッドプール') +
      Array.apply(null, { length: POOL10 }).map(function (_, t) {
        return K.cell('l10t' + t, 306 + (t % 4) * 116, 50 + Math.floor(t / 4) * 62, 106, 52, '<span>T' + (t + 1) + '</span><small id="' + P + 'l10t' + t + 'b"></small>', 'red');
      }).join('') +
      K.box('l10ll', 290, 200, 490, K.hd('リトルの法則：スレッドはいくつ必要？') + K.code(C10.code.ll) + K.sub('これが同時にブロックされるスレッドの数です。 ' + 'プールは CPU のコア数ほどで始まり、枯渇するとゆっくりスレッドを足します。'), 'amber') +
      I(P + 'l10code', 20, 200, '<div class="' + P + 'hd" id="' + P + 'l10codeh"></div>' + '<div class="' + P + 'code" id="' + P + 'l10codet"></div>', { w: 250, cls: 'card red hidden' }) +
      K.box('l10fu', 20, 200, 760, K.hd('ブレームレスなポストモーテムからのフォローアップ') +
        K.sub('1. コードから .Result と .Wait() を探して取り除く。 2. IHttpClientFactory を 3 秒のタイムアウトで使う。 3. CancellationToken を渡し、放棄されたリクエストを止める。 4. 次のキャンペーンの前に、想定セールトラフィックの 2 倍で負荷テストをする。'), 'blue') +
      K.moral('l10moral', '遅延が大きく CPU が低いならブロッキングを探す。async は最後まで。'),
    steps: K.steps(R10, [
      [[0], '初売りセールが 12:00 に始まります。12:05 には p95 レイテンシが <b>9,000 ms</b>（通常は 120 ms）になり、お客様が購入を完了できません。', 3800, 'l10met'],
      [[0], 'CPU はたった <b>20%</b> です。サーバーは忙しくありません。リクエストは何かを<b>待っている</b>のです。', 3600],
      [[4], 'メモリダンプを見ると、スレッドプールのすべてのスレッドが <b>.Result</b> の中で在庫サービスを待って止まっています。', 3800, 'l10pool'],
      [[2, 4], '毎秒 400 リクエスト、在庫呼び出し 1 回 0.3 秒なら、待つだけで約 <b>120 スレッド</b>が必要です。プールはゆっくりしか増えないので、行列が膨れ上がります。', 4200, 'l10ll'],
      [[4], '根本原因：<b>sync over async</b>。GetStringAsync は非同期ですが、.Result がそれをブロッキング呼び出しに戻してしまいます。', 3800, 'l10code'],
      [[9, 10, 11, 12], '修正：ハンドラーを <b>async</b> にして <b>await</b> します。在庫呼び出しの間、スレッドは使われません。', 3800, 'l10code'],
      [[14, 15, 16, 17, 18], 'ホットフィックスの後、p95 は <b>140 ms</b> になり、行列は空になりました。今は少しのスレッドがすべてのリクエストをさばいています。', 3800, 'l10met'],
      [[20, 21], 'チームは担当者付きの明確なフォローアップを含む<b>ブレームレスなポストモーテム</b>を書き、スレッドプールの指標をダッシュボードに加えます。', 4000],
      [[11], 'ホットパスにあるたった 1 つのブロッキング呼び出しが、速いサービスを止めることがあります。async は最後まで貫きましょう。', 3400]
    ])
  });

  /* ======================= 11. Client project: invoices for Japan ======================= */
  var L11 = [['煎茶 100g', 1245, 3, 8], ['抹茶菓子', 645, 3, 8], ['急須', 4800, 1, 10], ['湯のみ', 1355, 2, 10]];
  var byRate = function (r) { return L11.filter(function (l) { return l[3] === r; }).reduce(function (s, l) { return s + l[1] * l[2]; }, 0); };
  var NET8 = byRate(8), NET10 = byRate(10);
  var TAX8 = Math.floor(NET8 * 8 / 100), TAX10 = Math.floor(NET10 * 10 / 100);
  var LINE8 = L11.filter(function (l) { return l[3] === 8; }).reduce(function (s, l) { return s + Math.floor(l[1] * l[2] * 8 / 100); }, 0);
  var SUB11 = NET8 + NET10, TAX11 = TAX8 + TAX10, TOT11 = SUB11 + TAX11;
  var UTC11 = Date.UTC(2026, 11, 24, 23, 30), JST11 = new Date(UTC11 + 9 * 3600 * 1000);
  var dstr = function (d) { return d.toISOString().slice(0, 16).replace('T', ' '); };
  if (NET8 !== 5670 || NET10 !== 7510 || TAX8 !== 453 || TAX10 !== 751 || LINE8 !== 452 || TOT11 !== 14384 || dstr(JST11) !== '2026-12-25 08:30') throw new Error('invoice-japan: data');
  var C11 = { code: {
    lines: L11.map(function (l) { return [l[0] + ' x' + l[2] + ' (' + l[3] + '%)', fmt(l[1] * l[2])]; }),
    dbl: '0.1 + 0.2 == 0.3       // double:  False\n0.1m + 0.2m == 0.3m    // decimal: True',
    net8: fmt(NET8), tax8: fmt(TAX8), net10: fmt(NET10), tax10: fmt(TAX10),
    cmp: 'per line: floor(298.8) + floor(154.8) = ' + LINE8 + '\nper rate: floor(5,670 x 0.08) = floor(453.6) = ' + TAX8,
    sub: fmt(SUB11), tax: fmt(TAX11), tot: fmt(TOT11) + ' yen',
    reg: 'T1234567890123', re: '^T\\d{13}$',
    utc: dstr(new Date(UTC11)) + ' UTC', jst: dstr(JST11) + ' JST'
  } };
  var R11 = function (a, k) {
    K.on(a, 'l11brief', k === 0);
    K.on(a, 'l11inv', k >= 1);
    K.on(a, 'l11dbl', k === 2);
    K.on(a, 'l11g8 l11g10', k >= 3);
    K.cls(a, 'l11g8t l11g10t', 'fhot', k === 4);
    K.on(a, 'l11cmp', k === 5);
    K.cls(a, 'l11g8t', 'fbad', k === 5);
    K.on(a, 'l11tot', k >= 6); K.cls(a, 'l11tot', 'hot', k === 6);
    K.on(a, 'l11reg', k === 7);
    K.on(a, 'l11dt', k === 8);
    K.on(a, 'l11moral', k >= 9);
  };
  S.push({
    level: 'pro', id: 'invoice-japan', title: '顧客プロジェクト：日本向け請求書', pillar: '日本', file: 'InvoiceService.cs',
    tag: '日本向けの卸売請求書 API：お金は <b>decimal</b>、適格請求書等保存方式に沿って税は<b>税率ごと</b>、そして<b>内部は UTC、表示は JST</b>。',
    code: [
      '// Sakura Tea (fictional) · invoices for a cafe chain in Kyoto',
      '// General education only: check the official National Tax Agency guidance.',
      'public record Line(string Item, decimal UnitYen, int Qty, decimal Rate);',
      '',
      'var lines = new[] {',
      '    new Line("Sencha 100g",   1245m, 3, 0.08m),',
      '    new Line("Matcha sweets",  645m, 3, 0.08m),',
      '    new Line("Teapot",        4800m, 1, 0.10m),',
      '    new Line("Cup",           1355m, 2, 0.10m),',
      '};',
      '',
      '// qualified invoice: net and tax per rate, rounded once per rate',
      'var byRate = lines.GroupBy(l => l.Rate).Select(g => new {',
      '    Rate = g.Key,',
      '    Net  = g.Sum(l => l.UnitYen * l.Qty),',
      '    Tax  = Math.Floor(g.Sum(l => l.UnitYen * l.Qty) * g.Key)  // our rule: floor',
      '}).ToList();',
      '// 8%: net 5,670 tax 453    10%: net 7,510 tax 751',
      '// total 13,180 + 1,204 = 14,384 yen',
      '',
      'const string RegNo = "T1234567890123";   // T + 13 digits (example)',
      'var jst = TimeZoneInfo.FindSystemTimeZoneById("Asia/Tokyo");  // UTC+9, no DST',
      'var issuedJst = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, jst);'
    ].join('\n'),
    html:
      K.note('l11brief', 20, 16, 760, '<b>顧客の要望。</b> 京都のカフェチェーンが、お茶と茶器を卸で仕入れます。請求書は<b>適格請求書等保存方式</b>（インボイス制度、2023 年 10 月開始）に合わせる必要があります：売り手の登録番号、<b>税率ごと</b>の合計と税額（軽減 8%、標準 10%）、日本時間の日付。<br><br>一般的な学習用の内容で、税務の助言ではありません。国税庁の公式情報を確認してください。', 'blue') +
      K.box('l11inv', 20, 16, 360, K.hd('請求明細（税抜）') + C11.code.lines.map(function (l, i) { return K.field('l11l' + i, esc(l[0]), l[1]); }).join(''), 'gray', P + 'sm') +
      K.note('l11dbl', 400, 16, 380, '<b>お金は decimal、double は使わない。</b><div class="' + P + 'code">' + esc(C11.code.dbl).replace('\n', '<br>') + '</div>', 'amber') +
      K.box('l11g8', 400, 16, 380, K.hd('8% の品目（軽減税率）') + K.field('l11g8n', '税抜', C11.code.net8) + K.field('l11g8t', '税額', C11.code.tax8), 'green', P + 'sm') +
      K.box('l11g10', 400, 130, 380, K.hd('10% の品目（標準税率）') + K.field('l11g10n', '税抜', C11.code.net10) + K.field('l11g10t', '税額', C11.code.tax10), 'blue', P + 'sm') +
      K.note('l11cmp', 400, 250, 380, '<div class="' + P + 'code">' + esc(C11.code.cmp).replace('\n', '<br>') + '</div><div class="' + P + 'sub">行ごとに丸めると 452：インボイスのルールから 1 円ずれます。</div>', 'red') +
      K.box('l11tot', 20, 220, 360, K.hd('合計') + K.field('l11ts', '小計', C11.code.sub) + K.field('l11tt', '消費税', C11.code.tax) + K.field('l11tg', '総額', esc(C11.code.tot)), 'purple', P + 'sm') +
      K.box('l11reg', 400, 250, 380, K.hd('登録番号') + K.field('l11rn', '売り手', C11.code.reg) + K.code('Regex.IsMatch(no, @"' + C11.code.re + '")'), 'amber', P + 'sm') +
      K.box('l11dt', 400, 250, 380, K.hd('発行日') + K.field('l11du', '保存', esc(C11.code.utc)) + K.field('l11dj', '印字', esc(C11.code.jst)), 'amber', P + 'sm') +
      K.moral('l11moral', 'お金は decimal、税は税率ごと、内部は UTC、紙は JST'),
    steps: K.steps(R11, [
      [[0, 1], '要望：日本の<b>適格請求書等保存方式</b>に合った、京都のカフェチェーン向け卸売請求書。この種のルールは変わるので、チームは公式の案内を手元に置いています。', 4200],
      [[2, 4, 5, 6, 7, 8, 9], '明細は 4 行：お茶とお菓子は食品で<b>軽減税率 8%</b>、急須と湯のみは<b>標準税率 10%</b>です。', 3800, 'l11inv'],
      [[2], 'お金には <b>decimal</b> を使います。double は 2 進の浮動小数点なので、0.1 + 0.2 はちょうど 0.3 にならず、円の合計がずれていきます。', 3800, 'l11dbl'],
      [[12, 13, 14], '税率で <b>GroupBy</b> すると、税率ごとの税抜金額が 1 つずつ出ます：8% が 5,670 円、10% が 7,510 円。', 3600],
      [[15, 17], '税は<b>税率ごとに 1 回</b>計算し、1 回だけ丸めます：453 円と 751 円。丸め方は売り手が選べ、この顧客は切り捨てです。', 4000],
      [[15], 'よくあるバグは、行ごとに丸めてから足すことです。ここでは 453 ではなく 452 になり、お客様の経理担当が気付く 1 円のずれになります。', 4200, 'l11cmp'],
      [[18], '請求書は <b>13,180</b> 円に税 <b>1,204</b> 円、総額 <b>14,384</b> 円で、税は税率ごとに表示します。', 3600, 'l11tot'],
      [[20], '適格請求書には売り手の<b>登録番号</b>が載ります：T と 13 桁の数字です。印字の前に検証しましょう。', 3600, 'l11reg'],
      [[21, 22], '時刻は <b>UTC</b> で保存し、紙には <b>Asia/Tokyo</b>（UTC+9、夏時間なし）に変換します。12 月 24 日 23:30 UTC は、日本ではもう <b>12 月 25 日</b>です。', 4200, 'l11dt'],
      [[11, 12], 'ルールはテスト済みの 1 つのサービスにまとめ、顧客が確認済みの実際の請求書からテストケースを作りましょう。', 3400]
    ])
  });

  /* ======================= 12. Migrating .NET Framework to modern .NET ======================= */
  var RT12 = ['/api/orders', '/api/stock', '/api/prices', '/api/customers', '/login', '/reports', '/export', '/admin'];
  var MOVED12 = { 4: 0, 5: 1, 6: 5, 7: 8, 8: 8, 9: 8 };
  if (RT12.length !== 8 || MOVED12[7] !== RT12.length) throw new Error('modernize-dotnet: data');
  var C12 = { code: {
    ctx: ['2014', 'MVC 5 · WCF · Web Forms', '.NET Framework 4.8', '14']
  } };
  var CTX12 = ['構築', '構成', 'ランタイム', 'プロジェクト数'];
  var pos12 = function (i, moved) {
    if (i < moved) return [532 + (i % 2) * 122, 232 + Math.floor(i / 2) * 34];
    return [242 + (i % 2) * 120, 232 + Math.floor(i / 2) * 34];
  };
  var R12 = function (a, k) {
    var moved = MOVED12[k] || 0;
    K.on(a, 'l12ctx', true);
    K.on(a, 'l12why', k === 1);
    K.on(a, 'l12inv', k === 2);
    K.on(a, 'l12lib', k === 3);
    K.on(a, 'l12auth', k === 6);
    K.on(a, 'l12cmp', k >= 8);
    var str = k >= 4;
    K.on(a, 'l12px l12old l12new l12w0 l12prog', str);
    K.txt(a, 'l12prog', '移行済み： ' + moved + ' / ' + RT12.length);
    K.tone(a, 'l12prog', moved === RT12.length ? 'green' : 'amber');
    K.cls(a, 'l12old', 'off', k >= 7);
    RT12.forEach(function (r, i) {
      var p = pos12(i, moved);
      K.on(a, 'l12r' + i, str);
      K.mv(a, 'l12r' + i, p[0], p[1]);
      K.tone(a, 'l12r' + i, i < moved ? 'green' : i === 7 ? 'red' : 'gray');
    });
    K.on(a, 'l12moral', k >= 9);
  };
  S.push({
    level: 'pro', id: 'modernize-dotnet', title: '.NET Framework から最新の .NET への移行', pillar: '移行', file: 'OrderSystem.Web.csproj',
    tag: '2014 年の .NET Framework システムを、プロキシの後ろで<b>ルートごとに</b>最新の .NET へ移し、業務を止めません。',
    code: [
      '// Kanazawa Parts (fictional) order system: migration plan',
      '// 1. Inventory: projects, NuGet packages, Windows-only APIs',
      '// 2. Shared libraries first: netstandard2.0 or multi-target',
      '// 3. Put a YARP reverse proxy in front of the old site',
      '// 4. Move routes one by one to the new ASP.NET Core app',
      '// 5. Retire the old app when no route is left',
      '',
      '<!-- before: old-style project -->',
      '<TargetFrameworkVersion>v4.8</TargetFrameworkVersion>',
      '',
      '<!-- after: SDK-style project -->',
      '<Project Sdk="Microsoft.NET.Sdk.Web">',
      '  <PropertyGroup>',
      '    <TargetFramework>net10.0</TargetFramework>',
      '    <Nullable>enable</Nullable>',
      '    <ImplicitUsings>enable</ImplicitUsings>',
      '  </PropertyGroup>',
      '</Project>'
    ].join('\n'),
    html: K.svg(K.wire('l12w0', 'M 172 296 L 226 296')) +
      K.box('l12ctx', 20, 16, 360, K.hd('金沢パーツの受注システム') + C12.code.ctx.map(function (r, i) { return K.field('l12c' + i, CTX12[i], esc(r)); }).join(''), 'gray', P + 'sm') +
      K.note('l12why', 400, 16, 380, '<b>なぜ移す？</b> .NET Framework 4.8.1 は最後のバージョンです。Windows の一部としてサポートされますが、新機能はありません。最新の .NET は Linux コンテナーで動き、速く、毎年リリースされます。', 'blue') +
      K.box('l12inv', 400, 16, 380, K.hd('棚卸し：各部分に必要なこと') +
        K.field('l12i0', 'クラスライブラリ', 'ターゲット変更') + K.field('l12i1', 'MVC 5 コントローラー', '移植') +
        K.field('l12i2', 'WCF サービス', 'CoreWCF か gRPC') + K.field('l12i3', 'Web Forms の管理画面', '書き直し'), 'amber', P + 'sm') +
      K.note('l12lib', 400, 16, 380, '<b>ステップ 1。</b> 共有クラスライブラリを <b>netstandard2.0</b>（または net48 と net10.0 のマルチターゲット）に移し、古いアプリと新しいアプリの両方で使えるようにします。', 'green') +
      K.note('l12auth', 400, 16, 380, '<b>ログインの共有。</b> 古いアプリと新しいアプリが同じサインイン Cookie やトークンを受け付けるので、ユーザーはどちらが応答したか気付きません。', 'purple') +
      K.note('l12cmp', 400, 16, 380, '<b>ビッグバン</b>：長い凍結期間の後に、リスクの高い一斉切り替え。<b>段階的</b>：小さなリリースで、それぞれ簡単に戻せる。このチームは段階的を選びました。', 'blue') +
      K.box('l12px', 20, 262, 150, K.hd('YARP プロキシ') + K.sub('各ルートを古いアプリか新しいアプリへ送る'), 'purple') +
      K.chip('l12prog', 20, 214, '', 'amber') +
      K.region('l12old', 230, 200, 260, 180, '古いアプリ · .NET Framework 4.8') +
      K.region('l12new', 520, 200, 260, 180, '新しいアプリ · .NET 10') +
      RT12.map(function (r, i) { return K.chip('l12r' + i, pos12(i, 0)[0], pos12(i, 0)[1], esc(r), 'gray'); }).join('') +
      K.moral('l12moral', '古いシステムは一度にではなく、ルートごとに絞め殺す'),
    steps: K.steps(R12, [
      [[0], '顧客：2014 年に <b>.NET Framework 4.8</b> で作られた受注システムで、MVC 5、WCF サービス、Web Forms の管理画面があります。止めずに動かし続ける必要があります。', 3800],
      [[0], '移す理由：4.8.1 は最後の .NET Framework です。Windows とともにセキュリティ修正は届きますが、新機能も Linux もコンテナーもありません。', 4000],
      [[1], 'まずは<b>棚卸し</b>。ライブラリと MVC コントローラーは移植しやすく、WCF サーバーには CoreWCF か gRPC が必要です。<b>Web Forms</b> は最新の .NET にないので、書き直すしかありません。', 4200],
      [[2, 7, 8], '共有ライブラリを最初に <b>netstandard2.0</b> かマルチターゲットに移し、両方のアプリが同じビジネスコードを使えるようにします。', 3800],
      [[3], '<b>YARP</b> のリバースプロキシを前に置きます。最初はすべてのルートを古いアプリへ送るので、ユーザーには何も変わりません。', 3800, 'l12px'],
      [[4, 10, 11, 12, 13], '<b>/api/orders</b> を ASP.NET Core（net10.0）で作り直し、プロキシはそのルートを新しいアプリへ送るようになります。', 3800, 'l12r0'],
      [[4], 'ルートごとに 5 つを移しました。古いアプリと新しいアプリはサインインを共有するので、ユーザーはログインし直さずに行き来できます。', 4000],
      [[5], '最後のルート、Web Forms の管理画面を書き直します。8 つのルートがすべて移ったので、古いアプリを停止します。', 3800, 'l12prog'],
      [[5], 'ビッグバン方式の書き直しと比べ、各ステップは小さく、本番で検証され、簡単に戻せました。', 3600],
      [[0], 'これが<b>ストラングラーフィグ</b>パターンです：古いものが何も残らなくなるまで、新しいシステムが古いシステムを包むように育ちます。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incident-sync-over-async': {
      facts: [['Sync over async', '.Result や .Wait() で非同期呼び出しをブロックすること'], ['スレッドプールの枯渇', 'プールのスレッドがすべてブロックされ、新しい仕事が行列で待つこと'],
        ['p95 レイテンシ', 'リクエストの 95% がこの値より速い'], ["リトルの法則", 'システム内の数 = 到着率 x 1 件がシステム内にいる時間'], ['dotnet-counters', 'スレッドプールのサイズなど、実行中のランタイム指標を表示する CLI ツール']],
      pitfalls: ['ブロッキング呼び出しを探さずにサーバーを増やす。次の障害を先送りするだけです。', '「修正」としてスレッドの最小数を上げる。問題を隠し、メモリを食います。',
        'リクエストごとに新しい HttpClient を作る。ソケットが枯渇することがあります。IHttpClientFactory を使いましょう。'],
      uses: ['トラフィックが普段を大きく超えるセール日やキャンペーン。', '同期 API から非同期 API に移した古いコードのレビュー。'],
      interview: [{ q: '遅延は大きいのに CPU は低い。何を疑う？', a: '働いているのではなく待っている：ブロックされたスレッド、ロック競合、遅い依存先、接続プールの上限。.NET ならスレッドプールの待ち行列の長さを確認し、.Result や .Wait() を探します。' },
        { q: '良いポストモーテムには何を書く？', a: 'タイムライン、影響、根本原因、うまくいったこと、担当者と期日付きのフォローアップ。人を責めずに書きます。' }]
    },
    'invoice-japan': {
      facts: [['適格請求書等保存方式', '消費税に関する日本のインボイスのルール。2023 年 10 月 1 日開始（公式の情報源を確認してください）'], ['税率', '標準 10%。軽減 8% はほとんどの飲食料品（酒類と外食を除く）と一部の新聞'],
        ['登録番号', 'T と 13 桁の数字'], ['decimal', 'お金用の 10 進数の型。円や銭も正確'], ['Asia/Tokyo', '日本の IANA タイムゾーン ID：UTC+9、夏時間なし']],
      pitfalls: ['請求書で税率ごとに 1 回ではなく、行ごとに税を丸める。', 'お金に double や float を使う。',
        'オフセットなしで現地時刻を保存し、深夜のバッチが違う日付になる。'],
      uses: ['日本の企業に販売する B2B 請求システムや EC プラットフォーム。', '合計が顧客自身の計算と一致しなければならない会計データの出力。'],
      interview: [{ q: 'C# でお金に decimal を使うのはなぜ？', a: 'decimal は 10 進数なので 0.1 のような値が正確で、合計がずれません。double は 2 進数で、ほとんどの小数を正確に保存できません。' },
        { q: '日本の請求システムでタイムゾーンをどう扱う？', a: '瞬間は UTC（DateTimeOffset）で保存し、表示や請求日のような日付ベースのルールでは Asia/Tokyo に変換し、深夜前後をテストします。' }]
    },
    'modernize-dotnet': {
      facts: [['ストラングラーフィグ', 'ルーティング層の後ろでシステムを少しずつ置き換えること'], ['YARP', 'Yet Another Reverse Proxy：Microsoft の .NET 向けリバースプロキシライブラリ'],
        ['netstandard2.0', '.NET Framework 4.6.1 以降と最新の .NET の両方が使えるターゲット'], ['SDK 形式のプロジェクト', '最新の .NET が使う短い csproj 形式'], ['CoreWCF', 'WCF のサーバー機能を最新の .NET に移植したコミュニティ版']],
      pitfalls: ['長い機能凍結を伴うビッグバン方式の書き直し。作り直している間にも業務は変わり続けます。', 'Windows 専用の依存（レジストリ、COM、Linux 上の System.Drawing）に遅くまで気付かない。',
        'テストなしでコードを移す。移す前に、各ルートの周りに特性テストを書きましょう。'],
      uses: ['製造、金融、公共部門の長年使われてきた基幹業務システム。', 'オンプレミスの Windows サーバーからクラウドのコンテナーへの移行。'],
      interview: [{ q: '大きな .NET Framework アプリをどう移行する？', a: 'まず棚卸しをし、共有ライブラリを netstandard2.0 に移し、前にリバースプロキシを置き、テスト付きでルートを 1 つずつ ASP.NET Core に移し、最後に古いアプリを廃止します。' },
        { q: 'そのまま移植できないものは？', a: 'Web Forms と WCF のサーバーホスティングは最新の .NET にありません。Web Forms は書き直し（たとえば Razor Pages や Blazor で）、WCF サービスは CoreWCF、gRPC、REST に移します。' }]
    }
  });
})();
