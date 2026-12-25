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
  var NAMES10 = ['p95 latency', 'CPU', 'Queued requests', 'Pool threads'];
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
      K.txt(a, id + 'b', fixed ? (t < 2 ? 'Running' : 'Free') : 'Blocked');
    }
    K.on(a, 'l10ll', k === 3 || k === 4);
    K.on(a, 'l10code', k >= 4 && k <= 6);
    K.tone(a, 'l10code', fixed ? 'green' : 'red');
    K.ctxt(a, 'l10codet', fixed ? C10.code.good : C10.code.bad);
    K.txt(a, 'l10codeh', fixed ? 'The fix' : 'Root cause');
    K.cls(a, 'l10code', 'hot', k === 4 || k === 5);
    K.on(a, 'l10fu', k === 7);
    K.on(a, 'l10moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'incident-sync-over-async', title: 'Incident: Sync over Async', pillar: 'Incident', file: 'Program.cs',
    tag: 'At a sale, the order API slows to <b>9 seconds</b> while the CPU sits idle. One <b>.Result</b> is blocking the thread pool.',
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
      K.box('l10met', 20, 16, 250, K.hd('Order API · 12:05') + NAMES10.map(function (n, i) { return K.field('l10f' + i, n, ''); }).join(''), 'red', P + 'sm') +
      K.note('l10n1', 290, 16, 490, 'High latency with <b>low CPU</b>: requests are <b>waiting</b>, not working. Look for something that blocks.', 'amber') +
      K.region('l10pool', 290, 16, 490, 170, 'Thread pool') +
      Array.apply(null, { length: POOL10 }).map(function (_, t) {
        return K.cell('l10t' + t, 306 + (t % 4) * 116, 50 + Math.floor(t / 4) * 62, 106, 52, '<span>T' + (t + 1) + '</span><small id="' + P + 'l10t' + t + 'b"></small>', 'red');
      }).join('') +
      K.box('l10ll', 290, 200, 490, K.hd('Little\'s law: how many threads would we need?') + K.code(C10.code.ll) + K.sub('That is how many threads would be blocked at the same time. ' + 'The pool starts near the CPU core count and adds threads slowly when it is starved.'), 'amber') +
      I(P + 'l10code', 20, 200, '<div class="' + P + 'hd" id="' + P + 'l10codeh"></div>' + '<div class="' + P + 'code" id="' + P + 'l10codet"></div>', { w: 250, cls: 'card red hidden' }) +
      K.box('l10fu', 20, 200, 760, K.hd('Follow-ups from the blameless postmortem') +
        K.sub('1. Search the code for .Result and .Wait() and remove them.  2. Use IHttpClientFactory with a 3-second timeout.  3. Pass CancellationToken so abandoned requests stop.  4. Load-test at 2x the expected sale traffic before the next campaign.'), 'blue') +
      K.moral('l10moral', 'High latency, low CPU: look for blocking. Async all the way.'),
    steps: K.steps(R10, [
      [[0], 'The New Year sale starts at 12:00. By 12:05, p95 latency is <b>9,000 ms</b> (normally 120 ms) and customers cannot check out.', 3800, 'l10met'],
      [[0], 'CPU is only <b>20%</b>. The servers are not busy; requests are <b>waiting</b> for something.', 3600],
      [[4], 'A memory dump shows every thread-pool thread parked inside <b>.Result</b>, waiting for the stock service.', 3800, 'l10pool'],
      [[2, 4], 'At 400 requests a second and 0.3 s per stock call, about <b>120 threads</b> are needed just to wait. The pool grows slowly, so the queue explodes.', 4200, 'l10ll'],
      [[4], 'Root cause: <b>sync over async</b>. GetStringAsync is async, but .Result turns it back into a blocking call.', 3800, 'l10code'],
      [[9, 10, 11, 12], 'The fix: make the handler <b>async</b> and <b>await</b>. While the stock call is in flight, no thread is used.', 3800, 'l10code'],
      [[14, 15, 16, 17, 18], 'After the hotfix, p95 is <b>140 ms</b> and the queue is empty. A few threads now serve all requests.', 3800, 'l10met'],
      [[20, 21], 'The team writes a <b>blameless postmortem</b> with clear follow-ups and owners, and adds thread-pool metrics to the dashboard.', 4000],
      [[11], 'One blocking call in a hot path can take down a fast service. Async must go all the way down.', 3400]
    ])
  });

  /* ======================= 11. Client project: invoices for Japan ======================= */
  var L11 = [['Sencha 100g', 1245, 3, 8], ['Matcha sweets', 645, 3, 8], ['Teapot', 4800, 1, 10], ['Cup', 1355, 2, 10]];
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
    level: 'pro', id: 'invoice-japan', title: 'Client Project: Invoices for Japan', pillar: 'Japan', file: 'InvoiceService.cs',
    tag: 'A wholesale invoice API for Japan: <b>decimal</b> money, tax <b>per rate</b> under the qualified invoice system, and <b>UTC inside, JST outside</b>.',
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
      K.note('l11brief', 20, 16, 760, '<b>Client brief.</b> A cafe chain in Kyoto buys tea and teaware wholesale. Invoices must meet the <b>qualified invoice system</b> (in force since October 2023): the seller\'s registration number, totals and tax <b>for each rate</b> (8% reduced, 10% standard), and dates in Japan time.<br><br>General education only, not tax advice: check the official National Tax Agency guidance.', 'blue') +
      K.box('l11inv', 20, 16, 360, K.hd('Invoice lines (before tax)') + C11.code.lines.map(function (l, i) { return K.field('l11l' + i, esc(l[0]), l[1]); }).join(''), 'gray', P + 'sm') +
      K.note('l11dbl', 400, 16, 380, '<b>Money is decimal, never double.</b><div class="' + P + 'code">' + esc(C11.code.dbl).replace('\n', '<br>') + '</div>', 'amber') +
      K.box('l11g8', 400, 16, 380, K.hd('8% items (reduced rate)') + K.field('l11g8n', 'Net', C11.code.net8) + K.field('l11g8t', 'Tax', C11.code.tax8), 'green', P + 'sm') +
      K.box('l11g10', 400, 130, 380, K.hd('10% items (standard rate)') + K.field('l11g10n', 'Net', C11.code.net10) + K.field('l11g10t', 'Tax', C11.code.tax10), 'blue', P + 'sm') +
      K.note('l11cmp', 400, 250, 380, '<div class="' + P + 'code">' + esc(C11.code.cmp).replace('\n', '<br>') + '</div><div class="' + P + 'sub">Rounding every line gives 452: one yen off the invoice rule.</div>', 'red') +
      K.box('l11tot', 20, 220, 360, K.hd('Totals') + K.field('l11ts', 'Subtotal', C11.code.sub) + K.field('l11tt', 'Consumption tax', C11.code.tax) + K.field('l11tg', 'Total', esc(C11.code.tot)), 'purple', P + 'sm') +
      K.box('l11reg', 400, 250, 380, K.hd('Registration number') + K.field('l11rn', 'Seller', C11.code.reg) + K.code('Regex.IsMatch(no, @"' + C11.code.re + '")'), 'amber', P + 'sm') +
      K.box('l11dt', 400, 250, 380, K.hd('Issue date') + K.field('l11du', 'Stored', esc(C11.code.utc)) + K.field('l11dj', 'Printed', esc(C11.code.jst)), 'amber', P + 'sm') +
      K.moral('l11moral', 'decimal money, tax per rate, UTC inside, JST on paper'),
    steps: K.steps(R11, [
      [[0, 1], 'The brief: wholesale invoices for a Kyoto cafe chain that meet Japan\'s <b>qualified invoice system</b>. Rules like these change, so the team keeps the official guidance at hand.', 4200],
      [[2, 4, 5, 6, 7, 8, 9], 'Four lines: tea and sweets are food at the <b>8% reduced rate</b>; the teapot and cups are at the <b>10% standard rate</b>.', 3800, 'l11inv'],
      [[2], 'Money uses <b>decimal</b>. double is binary floating point: 0.1 + 0.2 is not exactly 0.3, and yen totals would drift.', 3800, 'l11dbl'],
      [[12, 13, 14], '<b>GroupBy</b> rate gives one net amount per rate: 5,670 yen at 8% and 7,510 yen at 10%.', 3600],
      [[15, 17], 'Tax is calculated <b>once per rate</b> and rounded once: 453 and 751 yen. The rounding direction is the seller\'s choice; this client floors.', 4000],
      [[15], 'A common bug is rounding each line, then adding. Here that gives 452 instead of 453: a one-yen mismatch the customer\'s accountant will find.', 4200, 'l11cmp'],
      [[18], 'The invoice shows <b>13,180</b> yen plus <b>1,204</b> yen tax, <b>14,384</b> yen in total, with tax shown per rate.', 3600, 'l11tot'],
      [[20], 'A qualified invoice carries the seller\'s <b>registration number</b>: T followed by 13 digits. Validate it before printing.', 3600, 'l11reg'],
      [[21, 22], 'Store times in <b>UTC</b>; convert to <b>Asia/Tokyo</b> (UTC+9, no daylight saving) for the paper. 23:30 UTC on 24 Dec is already <b>25 Dec</b> in Japan.', 4200, 'l11dt'],
      [[11, 12], 'Keep the rules in one tested service, with test cases taken from real invoices the client has already checked.', 3400]
    ])
  });

  /* ======================= 12. Migrating .NET Framework to modern .NET ======================= */
  var RT12 = ['/api/orders', '/api/stock', '/api/prices', '/api/customers', '/login', '/reports', '/export', '/admin'];
  var MOVED12 = { 4: 0, 5: 1, 6: 5, 7: 8, 8: 8, 9: 8 };
  if (RT12.length !== 8 || MOVED12[7] !== RT12.length) throw new Error('modernize-dotnet: data');
  var C12 = { code: {
    ctx: ['2014', 'MVC 5 · WCF · Web Forms', '.NET Framework 4.8', '14']
  } };
  var CTX12 = ['Built', 'Stack', 'Runtime', 'Projects'];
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
    K.txt(a, 'l12prog', 'Moved: ' + moved + ' / ' + RT12.length);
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
    level: 'pro', id: 'modernize-dotnet', title: 'Migrating .NET Framework to Modern .NET', pillar: 'Migration', file: 'OrderSystem.Web.csproj',
    tag: 'Move a 2014 .NET Framework system to modern .NET <b>route by route</b> behind a proxy, so the business never stops.',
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
      K.box('l12ctx', 20, 16, 360, K.hd('Kanazawa Parts order system') + C12.code.ctx.map(function (r, i) { return K.field('l12c' + i, CTX12[i], esc(r)); }).join(''), 'gray', P + 'sm') +
      K.note('l12why', 400, 16, 380, '<b>Why move?</b> .NET Framework 4.8.1 is the last version: it is supported as part of Windows but gets no new features. Modern .NET runs in Linux containers, is faster, and gets yearly releases.', 'blue') +
      K.box('l12inv', 400, 16, 380, K.hd('Inventory: what each part needs') +
        K.field('l12i0', 'Class libraries', 'Retarget') + K.field('l12i1', 'MVC 5 controllers', 'Port') +
        K.field('l12i2', 'WCF services', 'CoreWCF or gRPC') + K.field('l12i3', 'Web Forms admin', 'Rewrite'), 'amber', P + 'sm') +
      K.note('l12lib', 400, 16, 380, '<b>Step 1.</b> Move shared class libraries to <b>netstandard2.0</b> (or multi-target net48 and net10.0), so the old and new apps can both use them.', 'green') +
      K.note('l12auth', 400, 16, 380, '<b>Shared login.</b> Old and new apps accept the same sign-in cookie or token, so users never notice which app answered.', 'purple') +
      K.note('l12cmp', 400, 16, 380, '<b>Big bang</b>: one risky cut-over after a long freeze. <b>Incremental</b>: small releases, each easy to roll back. This team chose incremental.', 'blue') +
      K.box('l12px', 20, 262, 150, K.hd('YARP proxy') + K.sub('Sends each route to the old or the new app'), 'purple') +
      K.chip('l12prog', 20, 214, '', 'amber') +
      K.region('l12old', 230, 200, 260, 180, 'Old app · .NET Framework 4.8') +
      K.region('l12new', 520, 200, 260, 180, 'New app · .NET 10') +
      RT12.map(function (r, i) { return K.chip('l12r' + i, pos12(i, 0)[0], pos12(i, 0)[1], esc(r), 'gray'); }).join('') +
      K.moral('l12moral', 'Strangle the old system route by route, never all at once'),
    steps: K.steps(R12, [
      [[0], 'The client: an order system built in 2014 on <b>.NET Framework 4.8</b>, with MVC 5, WCF services and a Web Forms admin. It must keep running.', 3800],
      [[0], 'Why move: 4.8.1 is the final .NET Framework. It still gets security fixes with Windows, but no new features, no Linux and no containers.', 4000],
      [[1], 'First, an <b>inventory</b>. Libraries and MVC controllers port well; WCF servers need CoreWCF or gRPC; <b>Web Forms</b> does not exist in modern .NET and must be rewritten.', 4200],
      [[2, 7, 8], 'Shared libraries go first, to <b>netstandard2.0</b> or multi-targeting, so both apps can use the same business code.', 3800],
      [[3], 'A <b>YARP</b> reverse proxy goes in front. At first it sends every route to the old app: users see no change.', 3800, 'l12px'],
      [[4, 10, 11, 12, 13], '<b>/api/orders</b> is rebuilt on ASP.NET Core (net10.0) and the proxy now sends that route to the new app.', 3800, 'l12r0'],
      [[4], 'Route by route, five are moved. Old and new apps share sign-in, so a user can cross between them without logging in again.', 4000],
      [[5], 'The last route, the Web Forms admin, is rewritten. With all 8 routes moved, the old app is switched off.', 3800, 'l12prog'],
      [[5], 'Compared with a big-bang rewrite, each step was small, tested in production, and easy to roll back.', 3600],
      [[0], 'This is the <b>strangler fig</b> pattern: the new system grows around the old one until nothing of the old is left.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incident-sync-over-async': {
      facts: [['Sync over async', 'Blocking on an async call with .Result or .Wait()'], ['Thread pool starvation', 'All pool threads are blocked, so new work waits in a queue'],
        ['p95 latency', '95% of requests are faster than this value'], ["Little's law", 'Items in a system = arrival rate x time each spends inside'], ['dotnet-counters', 'A CLI tool that shows live runtime metrics, such as thread pool size']],
      pitfalls: ['Adding more servers instead of finding the blocking call; it only delays the next outage.', 'Raising the minimum thread count as the "fix"; it hides the problem and costs memory.',
        'Creating a new HttpClient per request, which can exhaust sockets; use IHttpClientFactory.'],
      uses: ['Sale days and campaigns, when traffic jumps far above normal.', 'Reviewing old code that was moved from synchronous APIs to async ones.'],
      interview: [{ q: 'Latency is high but CPU is low. What do you suspect?', a: 'Waiting, not working: blocked threads, lock contention, a slow dependency or connection pool limits. In .NET, check thread pool queue length and look for .Result or .Wait().' },
        { q: 'What goes into a good postmortem?', a: 'A timeline, impact, root cause, what went well, and follow-up actions with owners and dates, written without blaming people.' }]
    },
    'invoice-japan': {
      facts: [['Qualified invoice system', 'Japan\'s invoice rules for consumption tax, in force since 1 October 2023 (check the official source)'], ['Rates', '10% standard; 8% reduced for most food and drink (not alcohol or dining in) and some newspapers'],
        ['Registration number', 'T followed by 13 digits'], ['decimal', 'Base-10 type for money; exact for yen and sen'], ['Asia/Tokyo', 'IANA time zone id for Japan: UTC+9, no daylight saving']],
      pitfalls: ['Rounding tax per line instead of once per rate on the invoice.', 'Using double or float for money.',
        'Storing local time without an offset, so a midnight batch lands on the wrong day.'],
      uses: ['B2B billing systems and EC platforms selling to Japanese businesses.', 'Accounting exports where totals must match the customer\'s own calculation.'],
      interview: [{ q: 'Why decimal for money in C#?', a: 'decimal is base-10, so values like 0.1 are exact and sums do not drift. double is binary and cannot store most decimal fractions exactly.' },
        { q: 'How do you handle time zones in a Japanese billing system?', a: 'Store instants in UTC (DateTimeOffset), convert to Asia/Tokyo for display and for date-based rules such as the invoice date, and test around midnight.' }]
    },
    'modernize-dotnet': {
      facts: [['Strangler fig', 'Replace a system piece by piece behind a routing layer'], ['YARP', 'Yet Another Reverse Proxy: a Microsoft reverse-proxy library for .NET'],
        ['netstandard2.0', 'A target that both .NET Framework 4.6.1+ and modern .NET can use'], ['SDK-style project', 'The short csproj format used by modern .NET'], ['CoreWCF', 'A community port of WCF server features to modern .NET']],
      pitfalls: ['A big-bang rewrite with a long feature freeze; the business keeps changing while you rebuild.', 'Forgetting Windows-only dependencies (registry, COM, System.Drawing on Linux) until late.',
        'Moving code without tests; add characterization tests around each route before you move it.'],
      uses: ['Long-lived line-of-business systems in manufacturing, finance and the public sector.', 'Moving from on-premises Windows servers to containers in the cloud.'],
      interview: [{ q: 'How would you migrate a large .NET Framework app?', a: 'Inventory first, move shared libraries to netstandard2.0, put a reverse proxy in front, then move routes one by one to ASP.NET Core with tests, and retire the old app at the end.' },
        { q: 'What cannot be ported directly?', a: 'Web Forms and WCF server hosting are not part of modern .NET. Web Forms is rewritten (for example in Razor Pages or Blazor); WCF services move to CoreWCF, gRPC or REST.' }]
    }
  });
})();
