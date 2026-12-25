/* Mobile Apps track: Real-world lessons (level 'pro'). Uses the stage kit window.TMA from core.js.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tmobileapps- (shared CSS: core.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.TMA, I = K.I;
  var S = [];

  /* ======================= 10. Shipping to the stores ======================= */
  (function () {
    var p = K.P + 'r1-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var PHASES = [1, 2, 5, 10, 20, 50, 100];                      // Apple phased release, one step per day
    var GATE = 99.5, CF = [99.82, 99.79, 99.81, 99.8, 99.78, 99.8, 99.81];
    if (PHASES.length !== 7 || CF.some(function (c) { return c < GATE; })) throw new Error('mobile-apps store-release: data drifted');
    var code = [
      '# PocketPantry 2.4.0 · release checklist',
      '',
      '# 1. bump versions (app.json)',
      '#    version: "2.4.0"   ← what users see',
      '#    ios.buildNumber / android.versionCode: +1 every upload',
      '',
      '# 2. build and sign in the cloud',
      'eas build --platform all --profile production',
      '#    iOS: distribution certificate + provisioning profile',
      '#    Android: upload key; Google re-signs (Play App Signing)',
      '',
      '# 3. testers first',
      'eas submit --platform ios       # → TestFlight',
      'eas submit --platform android   # → Play internal testing',
      '',
      '# 4. store review: screenshots, privacy details, demo login',
      '',
      '# 5. roll out gradually',
      '#    iOS phased release: 1% 2% 5% 10% 20% 50% 100% (7 days)',
      '#    Play staged rollout: you pick the % (e.g. 5 → 20 → 50 → 100)',
      '#    gate each step: crash-free users ≥ 99.5%'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var STG = ['Version', 'Build + sign', 'Testers', 'Review', 'Rollout'];
    var ACT = [0, 0, 1, 1, 2, 3, 4, 4, 4, 5];
    var NOTE = ['', 'Two numbers: <b>2.4.0</b> is the version users see; the <b>build number</b> must grow on every upload, or the store rejects it.',
      'EAS Build compiles both apps on cloud machines. You do not need a Mac on your desk for the iOS build.',
      'Every binary is <b>signed</b>. Lose the keys and you cannot update the app, so let a managed service store them.',
      'Testers get it first: <b>TestFlight</b> on iOS, <b>internal testing</b> on Google Play.',
      'Store review checks crashes, privacy answers, payments and that reviewers can log in. Give them a demo account.',
      'Approved. Release to <b>1%</b> of users first, not to everyone.', '', 'Each step waits for the numbers: crash-free users must stay at or above <b>99.5%</b>.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'nt': [1, 8], 'g0 g1 g2 g3 g4 g5 g6 rule ax': [6, 8], 'moral': [9] });
      for (var i = 0; i < 5; i++) {
        K.on(a, n('st' + i), k <= 8);
        K.tone(a, n('st' + i), ACT[k] > i ? 'green' : ACT[k] === i && k > 0 ? 'amber' : 'gray');
        if (i < 4) { K.on(a, n('w' + i), k <= 8); K.wtone(a, n('w' + i), ACT[k] > i ? 'tmobileapps-ok' : ''); }
      }
      K.on(a, n('ver'), k >= 1 && k <= 5);
      K.on(a, n('keys'), k === 3);
      var shown = k === 6 ? 1 : k === 7 ? 4 : 7;
      for (var j = 0; j < 7; j++) {
        a.css(n('g' + j), '--v', (k >= 6 && j < shown ? PHASES[j] : 0) + '%');
        a.text(n('gl' + j), j < shown || k < 6 ? PHASES[j] + '%' : '');
      }
      K.on(a, n('gl0 gl1 gl2 gl3 gl4 gl5 gl6'), k >= 6 && k <= 8);
      a.text(n('nt'), k === 7 ? 'Day 4: <b>10%</b> of users. Crash-free users ' + CF[3] + '%, above the gate, so it continues.' : (NOTE[k] || NOTE[1]));
      K.on(a, n('cf'), k >= 6 && k <= 8);
      a.text(n('cfv'), String(CF[k === 6 ? 0 : k === 7 ? 3 : 6]) + '%');
    };
    var GX = 360, GW = 50, GH = 150, GB = 360;
    S.push({
      level: 'pro', id: 'store-release', title: 'Shipping to the Stores', pillar: 'Release', file: 'RELEASE.md', lang: 'shell',
      tag: 'A release is a pipeline: <b>version, build and sign, testers, review, gradual rollout</b>. Each gate catches problems before all users meet them.',
      code: code,
      html: K.svg([0, 1, 2, 3].map(function (i) { return K.wire(n('w' + i), 'M ' + (150 + i * 158) + ' 50 L ' + (166 + i * 158) + ' 50'); }).join('')) +
        STG.map(function (t, i) { return K.blk(n('st' + i), 20 + i * 158, 28, 130, 44, t, 'gray'); }).join('') +
        K.box(n('ver'), 20, 96, 260, K.field('', 'version', '2.4.0') + K.field('', 'iOS buildNumber', '57') + K.field('', 'versionCode', '57'), 'blue') +
        K.chip(n('keys'), 300, 110, 'certificate · profile · upload key', 'purple') +
        K.note(n('nt'), 20, 240, 300, '', 'amber') +
        I(n('ax'), GX, GB, '', { w: 7 * (GW + 8), h: 2, cls: 'tmobileapps-rule hidden', style: 'border-top-style:solid;--c:var(--line-strong);' }) +
        PHASES.map(function (v, j) {
          return K.col(n('g' + j), GX + j * (GW + 8), GB - GH, GW, GH, 'green') +
            I(n('gl' + j), GX + j * (GW + 8), GB + 6, PHASES[j] + '%', { w: GW, cls: 'label hidden', style: 'text-align:center;' });
        }).join('') +
        I(n('rule'), GX, GB - GH, '<span>100% of users</span>', { w: 7 * (GW + 8), cls: 'tmobileapps-rule hidden', style: '--c:var(--muted);' }) +
        K.box(n('cf'), 20, 322, 300, '<div class="hd">Crash-free users</div><div class="tmobileapps-sub"><b id="' + n('cfv') + '">99.82%</b> · gate 99.5%</div>', 'green') +
        K.moral(n('moral'), 'Ship in small steps, watch the numbers, keep the keys safe'),
      steps: K.steps(R, [
        [L('# PocketPantry 2.4.0'), 'Releasing a mobile app is not a deploy button. It is a <b>pipeline</b> with five gates.', 3400],
        [L('# 1. bump', '#    version', '#    ios.buildNumber'), 'Set the <b>version</b> users see, and raise the <b>build number</b> for every upload.', 3800, n('ver')],
        [L('# 2. build', 'eas build'), '<b>eas build</b> makes signed iOS and Android binaries on cloud machines.', 3400, n('st1')],
        [L('#    iOS: distribution', '#    Android: upload key'), 'Signing proves the app comes from you. iOS uses a certificate and profile; Android an upload key.', 3800, n('keys')],
        [L('# 3. testers', 'eas submit --platform ios', 'eas submit --platform android'), '<b>eas submit</b> sends the builds to TestFlight and Play internal testing for real-device checks.', 3800, n('st2')],
        [L('# 4. store review'), 'Then <b>store review</b>. Rejections often come from missing privacy details or a login reviewers cannot pass.', 3800, n('st3')],
        [L('# 5. roll out', '#    iOS phased release'), 'Release to <b>1%</b> on day one. A bad bug now reaches few people.', 3600, n('g0')],
        [L('#    gate each step'), 'Day by day the share grows: 1, 2, 5, then <b>10%</b>, while you watch crash reports and reviews.', 3800, n('cf')],
        [L('#    Play staged rollout', '#    gate each step'), 'Seven days later: <b>100%</b>. On Google Play you choose the steps yourself, and can halt at any time.', 3800, n('g6')],
        [L('# PocketPantry 2.4.0'), 'Gates are cheap insurance: most bad releases are stopped at 1–5%.', 3400]
      ])
    });
  })();

  /* ======================= 11. Incident: a crash after release ======================= */
  (function () {
    var p = K.P + 'r2-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var SESSIONS = 20000, CR_BAD = 420, CR_OK = 40;
    var pct = function (c) { return Math.round((1 - c / SESSIONS) * 1000) / 10; };
    var BAD = pct(CR_BAD), OK = pct(CR_OK);
    if (BAD !== 97.9 || OK !== 99.8) throw new Error('mobile-apps crash-incident: data drifted');
    var LINE = [99.8, 99.8, 99.7, 97.9, 97.9, 97.9, 98.6, 99.8, 99.8, 99.8];   // crash-free sessions per hour
    var code = [
      '// 09:00  PocketPantry 2.5.0 to 5% of Android users',
      '// 11:00  crash-free sessions: 99.8% → 97.9%',
      '//        (420 crashes in 20,000 sessions)',
      '',
      '// 1. stop the bleeding: halt the staged rollout in Play Console',
      '',
      '// 2. read the stack trace in the crash reporter',
      "// TypeError: Cannot read property 'yen' of null",
      '//   at PriceTag (PriceTag.tsx:14)',
      '',
      '// cause: the API now sends price: null for sold-out items',
      'function PriceTag({ item }: { item: Item }) {',
      '  return <Text>¥{item.price.yen}</Text>;          // before',
      '  return <Text>{item.price ? `¥${item.price.yen}` : "Sold out"}</Text>;',
      '}',
      '',
      '// 3. JS-only fix → over-the-air update to the same runtime',
      "eas update --branch production --message 'PriceTag: handle null price'",
      '',
      '// 4. after: a test for null prices, a typed API (price: Price | null),',
      '//    and a blameless postmortem'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var X0 = 40, DX = 52, TOP = 40, HGT = 200, LO = 97, HI = 100;
    var yOf = function (v) { return Math.round(TOP + (HI - v) / (HI - LO) * HGT); };
    var NOTE = ['', '', '<b>420</b> crashes in <b>20,000</b> sessions: crash-free falls to <b>97.9%</b>, below the 99.5% gate.',
      'First, <b>halt the rollout</b>. Users who have 2.5.0 keep it, but no new users get it.',
      'The crash reporter groups crashes by stack trace: one error explains almost all of them.',
      'The cause: the server started sending <b>price: null</b> for sold-out items, and the app assumed a price.',
      'The fix is <b>JavaScript only</b>, so it can go out as an over-the-air update instead of a new store build.',
      'Phones download the update and use it at the next launch. Crash-free returns to <b>99.8%</b>.',
      'Afterwards: a test for null, a type that admits null, and a <b>blameless postmortem</b>.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'chart gate': [0, 8], 'nt': [2, 8], 'halt': [3, 8], 'trace': [4, 5], 'ota': [6, 8], 'post': [8, 8], 'moral': [9] });
      var upto = k <= 1 ? 2 + k : Math.min(9, k + 1);
      for (var i = 0; i < 10; i++) {
        var on = k <= 8 && i < upto;
        K.on(a, n('d' + i), on);
        a.move(n('d' + i), X0 + i * DX, yOf(LINE[i]) - 6);
        K.tone(a, n('d' + i), LINE[i] < 99.5 ? 'red' : 'green');
      }
      K.on(a, n('rel'), k <= 8);
      a.text(n('rel'), k >= 3 ? '2.5.0 · halted at 5%' : '2.5.0 · 5% of Android');
      K.tone(a, n('rel'), k >= 3 ? 'red' : 'blue');
      a.text(n('nt'), NOTE[k] || NOTE[2]);
      K.cls(a, n('trace'), 'tmobileapps-hot', k === 5);
      K.tone(a, n('ota'), k >= 7 ? 'green' : 'amber');
      a.text(n('otav'), k >= 7 ? 'update downloaded · applied at next launch' : 'eas update → same runtime version');
    };
    S.push({
      level: 'pro', id: 'crash-incident', title: 'Incident: A Crash After Release', pillar: 'Operations', file: 'incident-2.5.0.ts',
      tag: 'When crash-free drops after a release: <b>halt the rollout</b>, read the <b>stack trace</b>, fix, ship (over the air if JS-only), then <b>learn</b>.',
      code: code,
      html: I(n('chart'), X0 - 10, TOP - 10, '', { w: 9 * DX + 30, h: HGT + 20, cls: 'tmobileapps-strip hidden' }) +
        I(n('gate'), X0 - 10, yOf(99.5), '<span>gate 99.5%</span>', { w: 9 * DX + 30, cls: 'tmobileapps-rule hidden' }) +
        LINE.map(function (v, i) { return I(n('d' + i), X0 + i * DX, yOf(v) - 6, '', { w: 12, h: 12, cls: 'tmobileapps-blk tmobileapps-dot green hidden', style: 'border-radius:50%;padding:0;' }); }).join('') +
        K.chip(n('rel'), 30, 260, '', 'blue') +
        K.chip(n('halt'), 260, 260, 'Rollout halted', 'red') +
        K.box(n('trace'), 560, 30, 220, K.mono("TypeError: Cannot read property 'yen' of null\n  at PriceTag (PriceTag.tsx:14)"), 'red') +
        K.box(n('ota'), 560, 170, 220, '<div class="hd">OTA update</div><div class="tmobileapps-sub" id="' + n('otav') + '"></div>', 'amber') +
        K.box(n('post'), 560, 30, 220, '<div class="hd">Postmortem</div><div class="tmobileapps-sub">Timeline · cause · test for null · API contract check · no blame</div>', 'purple') +
        K.note(n('nt'), 30, 304, 750, '', 'blue') +
        K.moral(n('moral'), 'Stop the spread, fix the cause, learn without blame'),
      steps: K.steps(R, [
        [L('// 09:00'), 'Version 2.5.0 goes to <b>5%</b> of Android users. The chart shows crash-free sessions per hour.', 3600],
        [L('// 09:00'), 'The first hours look normal, around 99.8%.', 3000],
        [L('// 11:00', '//        (420 crashes'), 'Then a sharp drop. The alert fires because the line crossed the <b>gate</b>.', 3800, n('d3')],
        [L('// 1. stop the bleeding'), 'Step one is not debugging. It is <b>stopping the spread</b>: halt the staged rollout.', 3800, n('halt')],
        [L('// 2. read the stack trace', "// TypeError", '//   at PriceTag'), 'The crash reporter shows one stack trace: <b>PriceTag.tsx line 14</b>.', 3800, n('trace')],
        [L('// cause', '  return <Text>¥{item.price.yen}'), 'Sold-out items now arrive with <b>price: null</b>. Reading .yen of null crashes the screen.', 3800],
        [L('  return <Text>{item.price ?', "eas update --branch"), 'Show "Sold out" when price is null. Because only JavaScript changed, ship it with <b>eas update</b>.', 4000, n('ota')],
        [L('// 3. JS-only fix'), 'The update reaches phones running the same <b>runtime version</b>. Native changes would need a new store build.', 3800, n('ota')],
        [L('// 4. after', '//    and a blameless'), 'Then the follow-up: a test, a type that says price can be null, and a <b>postmortem</b> that fixes the process.', 4000, n('post')],
        [L('// 1. stop the bleeding'), 'Halt, diagnose, fix, verify, learn. The staged rollout kept this to 5% of users.', 3400]
      ])
    });
  })();

  /* ======================= 12. Building for Japan ======================= */
  (function () {
    var p = K.P + 'r3-', n = function (s) { return s.split(' ').map(function (x) { return p + x; }).join(' '); };
    var NET = 2300, RATE = 0.08, GROSS = Math.floor(NET * (1 + RATE) + 1e-9);   // food: reduced rate 8%
    if (GROSS !== 2484) throw new Error('mobile-apps japan-market: data drifted');
    var yenFmt = function (v) { return '¥' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var code = [
      "import { getLocales } from 'expo-localization';",
      "import { I18n } from 'i18n-js';",
      '',
      'const i18n = new I18n({',
      "  en: { add: 'Add to cart', soldOut: 'Sold out' },",
      "  ja: { add: 'カートに入れる', soldOut: '売り切れ' },",
      '});',
      'i18n.locale = getLocales()[0].languageCode ?? "en";   // "ja" on a Japanese phone',
      'i18n.enableFallback = true;',
      '',
      '// money: yen has no decimals; show the tax-included price',
      "const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });",
      'yen.format(2484);                    // "￥2,484"',
      '// rice 2,300 + 8% (reduced rate for food) = 2,484',
      '',
      '// dates: 2026年12月25日, or the Japanese era',
      "new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' }).format(d);",
      "new Intl.DateTimeFormat('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric' }).format(d); // 令和8年",
      '',
      '// layout: no fixed widths for labels; let text wrap',
      '// payments: offer what people use (cards, QR pay, konbini)'
    ].join('\n');
    var L = function () { return K.at.apply(null, [code].concat([].slice.call(arguments))); };
    var JA = function (k) { return k >= 2; };
    var NOTE = ['', '', 'The phone language is Japanese, so <b>i18n</b> picks the ja strings. Missing keys fall back to English.',
      'Yen has <b>no decimal places</b>. Intl formats it; never build prices by joining strings.',
      'Prices shown to consumers in Japan must <b>include consumption tax</b>. Food is at the reduced 8% rate: ¥2,300 becomes ¥2,484. (Education only: check the official source.)',
      'Dates read <b>year, month, day</b>. Some forms, such as government or insurance ones, use the Japanese era: 令和8年 is 2026.',
      'カートに入れる needs more room than the English label. Give buttons room and let labels <b>wrap</b> instead of fixing widths.',
      'Payment habits differ: cards, <b>QR code payments</b> and paying at a <b>konbini</b> are all common for physical goods.',
      'App store payment rules for digital goods are changing in Japan under the <b>Mobile Software Competition Act</b>. Check the official source before you design payments.', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'phE': [0, 0], 'ph': [1, 8], 'lng': [1, 8], 'nt': [2, 8], 'pr': [1, 8], 'tax': [4, 4], 'dt': [5, 8], 'pay': [7, 7], 'law': [8, 8], 'moral': [9] });
      a.text(n('lng'), k >= 2 ? 'Phone language: 日本語' : 'Phone language: English');
      a.text(n('title'), JA(k) ? 'お米 5kg' : 'Rice 5 kg');
      a.text(n('pr'), k >= 3 ? yenFmt(GROSS) + (JA(k) ? '（税込）' : ' (tax incl.)') : '2484.00 JPY');
      K.tone(a, n('pr'), k >= 3 ? 'green' : 'red');
      a.text(n('btn'), JA(k) ? 'カートに入れる' : 'Add to cart');
      a.text(n('dt'), k >= 5 ? '2026年12月25日 · 令和8年' : '');
      a.css(n('btn'), 'width', k >= 6 ? '150px' : '100px');
      K.cls(a, n('btn'), 'tmobileapps-hot', k === 6);
      a.text(n('nt'), NOTE[k] || NOTE[2]);
      K.on(a, n('title btn'), k >= 1 && k <= 8);
    };
    S.push({
      level: 'pro', id: 'japan-market', title: 'Building for Japan', pillar: 'Localization', file: 'i18n.ts',
      tag: 'A Japan launch is more than translation: <b>strings</b>, <b>yen and tax-included prices</b>, <b>dates and eras</b>, roomy layouts and local <b>payment habits</b>.',
      code: code,
      html: K.box(n('phE'), 20, 30, 360, '<div class="hd">PocketPantry Japan launch</div><div class="tmobileapps-sub">Client: Kitano Foods (fictional), a supermarket chain. Goal: the same app, ready for Japanese shoppers.</div>', 'blue') +
        K.phone(n('ph'), 20, 16, 200, 372) +
        I(n('title'), 34, 70, 'Rice 5 kg', { w: 172, cls: 'label tmobileapps-ja hidden', style: 'font-size:16px;color:var(--text);font-weight:700;' }) +
        K.blk(n('pr'), 34, 110, 172, 40, '', 'green', 'tmobileapps-ja') +
        K.blk(n('dt'), 34, 160, 172, 40, '', 'blue', 'tmobileapps-ja') +
        I(n('btn'), 34, 300, 'Add to cart', { w: 100, h: 44, cls: 'tmobileapps-blk amber tmobileapps-ja hidden' }) +
        K.chip(n('lng'), 250, 20, '', 'purple') +
        K.note(n('nt'), 250, 70, 530, '', 'blue') +
        K.box(n('tax'), 250, 200, 300, K.field('', 'Price before tax', yenFmt(NET)) + K.field('', 'Tax (food, 8%)', yenFmt(GROSS - NET)) + K.field('', 'Shown price', yenFmt(GROSS)), 'green') +
        K.box(n('pay'), 250, 200, 300, K.field('', 'Credit card', 'common') + K.field('', 'QR code payment', 'common') + K.field('', 'Konbini payment', 'common'), 'amber') +
        K.box(n('law'), 250, 200, 420, '<div class="hd">Check before you build payments</div><div class="tmobileapps-sub">Apple and Google rules for Japan, the Act on Promotion of Competition for Mobile Software, and your legal team.</div>', 'red') +
        K.moral(n('moral'), 'Localize money, dates, layout and payments, not just words'),
      steps: K.steps(R, [
        [L("import { getLocales }"), 'A Japanese supermarket chain wants the grocery app for its shoppers. Translation is only the start.', 3600, n('phE')],
        [L("const i18n = new I18n", "  en: {"), 'Today the screen is hard-wired to English, and the price is a raw string: <b>2484.00 JPY</b>.', 3600, n('pr')],
        [L("  ja: {", 'i18n.locale', 'i18n.enableFallback'), 'Move every label into a <b>string table</b> per language, and pick the table from the phone\'s locale.', 3800, n('lng')],
        [L("const yen = new Intl.NumberFormat", 'yen.format(2484)'), '<b>Intl.NumberFormat</b> with ja-JP and JPY gives ¥2,484: a yen sign, commas, no decimals.', 3800, n('pr')],
        [L('// money:', '// rice 2,300'), 'Show the <b>tax-included</b> price. Food uses the reduced rate of 8%, so 2,300 becomes 2,484.', 4200, n('tax')],
        [L('// dates:', "new Intl.DateTimeFormat('ja-JP',", "ja-JP-u-ca-japanese"), 'Dates come out as <b>2026年12月25日</b>, and the Japanese calendar gives <b>令和8年</b> where a form expects the era.', 4200, n('dt')],
        [L('// layout:'), 'Japanese labels need different space. Remove fixed widths and let the button grow.', 3600, n('btn')],
        [L('// payments:'), 'Plan payments around local habits: cards, QR code apps and konbini payment.', 3600, n('pay')],
        [L('// payments:'), 'Rules for in-app purchases in Japan are changing. Treat this as a legal question, not only a coding one.', 4000, n('law')],
        [L("import { getLocales }"), 'Strings, money, dates, layout, payments: test each one with Japanese users before launch.', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'store-release': {
      facts: [['Version vs build number', 'User-facing version; build number / versionCode must increase on every upload'],
        ['TestFlight', 'Apple\'s beta testing service'],
        ['Play testing tracks', 'Internal, closed and open testing before production'],
        ['Phased release (iOS)', 'Automatic 7-day ramp: 1, 2, 5, 10, 20, 50, 100%'],
        ['Staged rollout (Play)', 'You choose the percentage and can halt or resume']],
      pitfalls: ['Reusing a build number, so the upload is rejected at the last minute.',
        'No demo account for reviewers when the app needs a login.',
        'Keeping signing keys on one laptop; lose it and you cannot update the app.'],
      uses: ['A fortnightly release train with a fixed cut-off day.', 'A bank app rolling out to 1% first and watching complaints.'],
      interview: [{ q: 'Why roll out gradually instead of to everyone?', a: 'A bug that only shows on some devices or data reaches few users, you can watch crash-free rates and reviews, and halt before most users are affected. Mobile users cannot be rolled back as easily as a server.' }]
    },
    'crash-incident': {
      facts: [['Crash-free sessions', '1 − crashes ÷ sessions; 420 in 20,000 = 97.9%'],
        ['Halt rollout', 'Stop new users getting a version; existing installs keep it'],
        ['OTA update', 'New JavaScript and assets downloaded by the app (for example EAS Update)'],
        ['Runtime version', 'Which native build an OTA update is compatible with'],
        ['Blameless postmortem', 'A write-up of what happened and how to prevent it, without blaming people']],
      pitfalls: ['Debugging first while the bad version keeps spreading.',
        'Shipping native changes over the air; they need a new store build.',
        'Trusting API data: a field that "never" changes to null eventually does.'],
      uses: ['A weekend crash after a backend change to product data.', 'A payment button that fails on one Android version only.'],
      interview: [{ q: 'A new release crashes for 2% of sessions. What do you do in the first hour?', a: 'Halt the staged rollout, check the crash reporter for the top stack traces and affected versions, communicate status, decide on fix path (server rollback, OTA update or new binary), then verify the crash-free rate recovers.' }]
    },
    'japan-market': {
      facts: [['Intl.NumberFormat', 'Formats currency; JPY has no decimal places'],
        ['Tax-included display', 'Consumer prices in Japan must show the tax-included total'],
        ['Reduced rate', '8% for food and drink (not dining in); standard rate 10%'],
        ['Japanese era', 'Reiwa began in 2019; Reiwa 8 is 2026'],
        ['expo-localization', 'Reads the device locale, region and calendar']],
      pitfalls: ['Concatenating strings for sentences: word order differs in Japanese.',
        'Fixed-width buttons that clip longer labels.',
        'Copying payment flows from another country without checking local rules and habits.'],
      uses: ['A supermarket app launching in Japan.', 'A global SaaS app adding Japanese for a large client.'],
      interview: [{ q: 'What besides translation do you check when launching an app in Japan?', a: 'Number, currency and date formats (including era where needed), tax-included prices, text length and wrapping, fonts, local payment methods, store and legal rules, and testing with native speakers.' }]
    }
  });
})();
