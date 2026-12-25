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
    var STG = ['バージョン', 'ビルド + 署名', 'テスター', '審査', '段階的公開'];
    var ACT = [0, 0, 1, 1, 2, 3, 4, 4, 4, 5];
    var NOTE = ['', '数字は2つ: <b>2.4.0</b> はユーザーに見えるバージョン。<b>ビルド番号</b>はアップロードのたびに増やさないと、ストアに拒否されます。',
      'EAS Build はクラウドのマシンで両方のアプリをコンパイルします。iOS のビルドのために手元に Mac は要りません。',
      'すべてのバイナリは<b>署名</b>されます。鍵をなくすとアプリを更新できないので、管理されたサービスに保管させます。',
      'まずテスターが受け取ります。iOS は <b>TestFlight</b>、Google Play は<b>内部テスト</b>。',
      'ストアの審査では、クラッシュ、プライバシーの回答、決済、審査担当者がログインできるかを確認します。デモアカウントを渡します。',
      '承認されました。まずは全員ではなく <b>1%</b> のユーザーに公開します。', '', '各段階は数字を待ちます。クラッシュフリーユーザーは <b>99.5%</b> 以上を保つ必要があります。', ''];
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
      a.text(n('nt'), k === 7 ? '4日目: ユーザーの <b>10%</b>。クラッシュフリーユーザーは ' + CF[3] + '%で基準より上なので、続けます。' : (NOTE[k] || NOTE[1]));
      K.on(a, n('cf'), k >= 6 && k <= 8);
      a.text(n('cfv'), String(CF[k === 6 ? 0 : k === 7 ? 3 : 6]) + '%');
    };
    var GX = 360, GW = 50, GH = 150, GB = 360;
    S.push({
      level: 'pro', id: 'store-release', title: 'ストアへの公開', pillar: 'リリース', file: 'RELEASE.md', lang: 'shell',
      tag: 'リリースはパイプラインです: <b>バージョン、ビルドと署名、テスター、審査、段階的公開</b>。各ゲートが、全ユーザーに届く前に問題を捕まえます。',
      code: code,
      html: K.svg([0, 1, 2, 3].map(function (i) { return K.wire(n('w' + i), 'M ' + (150 + i * 158) + ' 50 L ' + (166 + i * 158) + ' 50'); }).join('')) +
        STG.map(function (t, i) { return K.blk(n('st' + i), 20 + i * 158, 28, 130, 44, t, 'gray'); }).join('') +
        K.box(n('ver'), 20, 96, 260, K.field('', 'version', '2.4.0') + K.field('', 'iOS buildNumber', '57') + K.field('', 'versionCode', '57'), 'blue') +
        K.chip(n('keys'), 300, 110, '証明書 · プロファイル · アップロード鍵', 'purple') +
        K.note(n('nt'), 20, 240, 300, '', 'amber') +
        I(n('ax'), GX, GB, '', { w: 7 * (GW + 8), h: 2, cls: 'tmobileapps-rule hidden', style: 'border-top-style:solid;--c:var(--line-strong);' }) +
        PHASES.map(function (v, j) {
          return K.col(n('g' + j), GX + j * (GW + 8), GB - GH, GW, GH, 'green') +
            I(n('gl' + j), GX + j * (GW + 8), GB + 6, PHASES[j] + '%', { w: GW, cls: 'label hidden', style: 'text-align:center;' });
        }).join('') +
        I(n('rule'), GX, GB - GH, '<span>ユーザーの 100%</span>', { w: 7 * (GW + 8), cls: 'tmobileapps-rule hidden', style: '--c:var(--muted);' }) +
        K.box(n('cf'), 20, 322, 300, '<div class="hd">クラッシュフリーユーザー</div><div class="tmobileapps-sub"><b id="' + n('cfv') + '">99.82%</b> · 基準 99.5%</div>', 'green') +
        K.moral(n('moral'), '小さく出し、数字を見て、鍵を守る'),
      steps: K.steps(R, [
        [L('# PocketPantry 2.4.0'), 'モバイルアプリのリリースはデプロイボタン1つではありません。5つのゲートを持つ<b>パイプライン</b>です。', 3400],
        [L('# 1. bump', '#    version', '#    ios.buildNumber'), 'ユーザーに見える<b>バージョン</b>を決め、アップロードのたびに<b>ビルド番号</b>を上げます。', 3800, n('ver')],
        [L('# 2. build', 'eas build'), '<b>eas build</b> はクラウドのマシンで署名済みの iOS と Android のバイナリを作ります。', 3400, n('st1')],
        [L('#    iOS: distribution', '#    Android: upload key'), '署名は、アプリがあなたから来たことを証明します。iOS は証明書とプロファイル、Android はアップロード鍵を使います。', 3800, n('keys')],
        [L('# 3. testers', 'eas submit --platform ios', 'eas submit --platform android'), '<b>eas submit</b> はビルドを TestFlight と Play の内部テストに送り、実機で確認できるようにします。', 3800, n('st2')],
        [L('# 4. store review'), '次に<b>ストアの審査</b>。却下の多くは、プライバシーの詳細の不足や、審査担当者が通れないログインが原因です。', 3800, n('st3')],
        [L('# 5. roll out', '#    iOS phased release'), '初日は <b>1%</b> に公開します。ひどいバグがあっても届くのはわずかな人です。', 3600, n('g0')],
        [L('#    gate each step'), '日ごとに割合が増えます: 1、2、5、そして <b>10%</b>。その間にクラッシュレポートとレビューを見ます。', 3800, n('cf')],
        [L('#    Play staged rollout', '#    gate each step'), '7日後: <b>100%</b>。Google Play では段階を自分で選び、いつでも停止できます。', 3800, n('g6')],
        [L('# PocketPantry 2.4.0'), 'ゲートは安い保険です。悪いリリースの多くは 1〜5% で止まります。', 3400]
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
    var NOTE = ['', '', '<b>20,000</b> セッションで <b>420</b> 回のクラッシュ: クラッシュフリーは <b>97.9%</b> に下がり、基準の 99.5% を割り込みます。',
      'まず<b>公開を停止</b>します。2.5.0 を持っているユーザーはそのままですが、新しいユーザーには届きません。',
      'クラッシュレポーターはスタックトレースごとにクラッシュをまとめます。1つのエラーでほぼすべてが説明できます。',
      '原因: サーバーが売り切れの商品に <b>price: null</b> を送り始め、アプリは価格があると思い込んでいました。',
      '修正は <b>JavaScript だけ</b>なので、新しいストアビルドではなく OTA アップデートで出せます。',
      'スマホはアップデートをダウンロードし、次の起動で使います。クラッシュフリーは <b>99.8%</b> に戻ります。',
      'その後: null のテスト、null を認める型、そして<b>ブレームレスなポストモーテム</b>。', ''];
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
      a.text(n('rel'), k >= 3 ? '2.5.0 · 5% で停止' : '2.5.0 · Android の 5%');
      K.tone(a, n('rel'), k >= 3 ? 'red' : 'blue');
      a.text(n('nt'), NOTE[k] || NOTE[2]);
      K.cls(a, n('trace'), 'tmobileapps-hot', k === 5);
      K.tone(a, n('ota'), k >= 7 ? 'green' : 'amber');
      a.text(n('otav'), k >= 7 ? 'アップデート取得済み · 次の起動で適用' : 'eas update → 同じランタイムバージョン');
    };
    S.push({
      level: 'pro', id: 'crash-incident', title: 'インシデント: リリース後のクラッシュ', pillar: '運用', file: 'incident-2.5.0.ts',
      tag: 'リリース後にクラッシュフリーが下がったら: <b>公開を停止</b>し、<b>スタックトレース</b>を読み、直して出し(JS だけなら OTA で)、そして<b>学びます</b>。',
      code: code,
      html: I(n('chart'), X0 - 10, TOP - 10, '', { w: 9 * DX + 30, h: HGT + 20, cls: 'tmobileapps-strip hidden' }) +
        I(n('gate'), X0 - 10, yOf(99.5), '<span>基準 99.5%</span>', { w: 9 * DX + 30, cls: 'tmobileapps-rule hidden' }) +
        LINE.map(function (v, i) { return I(n('d' + i), X0 + i * DX, yOf(v) - 6, '', { w: 12, h: 12, cls: 'tmobileapps-blk tmobileapps-dot green hidden', style: 'border-radius:50%;padding:0;' }); }).join('') +
        K.chip(n('rel'), 30, 260, '', 'blue') +
        K.chip(n('halt'), 260, 260, '公開を停止', 'red') +
        K.box(n('trace'), 560, 30, 220, K.mono("TypeError: Cannot read property 'yen' of null\n  at PriceTag (PriceTag.tsx:14)"), 'red') +
        K.box(n('ota'), 560, 170, 220, '<div class="hd">OTA アップデート</div><div class="tmobileapps-sub" id="' + n('otav') + '"></div>', 'amber') +
        K.box(n('post'), 560, 30, 220, '<div class="hd">ポストモーテム</div><div class="tmobileapps-sub">時系列 · 原因 · null のテスト · API 契約の確認 · 責めない</div>', 'purple') +
        K.note(n('nt'), 30, 304, 750, '', 'blue') +
        K.moral(n('moral'), '広がりを止め、原因を直し、責めずに学ぶ'),
      steps: K.steps(R, [
        [L('// 09:00'), 'バージョン 2.5.0 が Android ユーザーの <b>5%</b> に届きます。グラフは1時間ごとのクラッシュフリーセッションです。', 3600],
        [L('// 09:00'), '最初の数時間は普通で、99.8% 前後です。', 3000],
        [L('// 11:00', '//        (420 crashes'), 'そして急に落ちます。線が<b>基準</b>を割ったのでアラートが鳴ります。', 3800, n('d3')],
        [L('// 1. stop the bleeding'), '最初の一歩はデバッグではありません。<b>広がりを止める</b>こと、つまり段階的公開の停止です。', 3800, n('halt')],
        [L('// 2. read the stack trace', "// TypeError", '//   at PriceTag'), 'クラッシュレポーターには1つのスタックトレース: <b>PriceTag.tsx の 14 行目</b>。', 3800, n('trace')],
        [L('// cause', '  return <Text>¥{item.price.yen}'), '売り切れの商品が <b>price: null</b> で届くようになりました。null の .yen を読んで画面がクラッシュします。', 3800],
        [L('  return <Text>{item.price ?', "eas update --branch"), 'price が null なら「売り切れ」と表示します。変わったのは JavaScript だけなので、<b>eas update</b> で出します。', 4000, n('ota')],
        [L('// 3. JS-only fix'), 'アップデートは同じ<b>ランタイムバージョン</b>で動くスマホに届きます。ネイティブの変更なら新しいストアビルドが必要です。', 3800, n('ota')],
        [L('// 4. after', '//    and a blameless'), 'そしてフォローアップ: テスト、price が null になりうると示す型、プロセスを直す<b>ポストモーテム</b>。', 4000, n('post')],
        [L('// 1. stop the bleeding'), '止める、診断する、直す、確かめる、学ぶ。段階的公開のおかげで影響はユーザーの 5% で済みました。', 3400]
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
    var NOTE = ['', '', '端末の言語が日本語なので、<b>i18n</b> は ja の文字列を選びます。足りないキーは英語に戻ります。',
      '円には<b>小数点以下がありません</b>。Intl にフォーマットさせ、価格を文字列の連結で作らないこと。',
      '日本で消費者に見せる価格は<b>消費税込み</b>でなければなりません。食品は軽減税率 8% で、¥2,300 は ¥2,484 になります。(学習用です。公式の情報源を確認してください。)',
      '日付は<b>年、月、日</b>の順です。役所や保険などの一部の書式では和暦を使い、令和8年は 2026 年です。',
      'カートに入れる は英語のラベルとは違う幅が必要です。幅を固定せず、ボタンに余裕を持たせ、ラベルを<b>折り返し</b>させます。',
      '支払いの習慣は違います。物の購入では、カード、<b>QR コード決済</b>、<b>コンビニ払い</b>がどれもよく使われます。',
      'デジタル商品のアプリストア決済のルールは、日本では<b>スマホソフトウェア競争促進法</b>のもとで変わりつつあります。決済を設計する前に公式の情報源を確認してください。', ''];
    var R = function (a, k) {
      K.vis(a, k, p, { 'phE': [0, 0], 'ph': [1, 8], 'lng': [1, 8], 'nt': [2, 8], 'pr': [1, 8], 'tax': [4, 4], 'dt': [5, 8], 'pay': [7, 7], 'law': [8, 8], 'moral': [9] });
      a.text(n('lng'), k >= 2 ? '端末の言語: 日本語' : '端末の言語: English');
      a.text(n('title'), JA(k) ? 'お米 5kg' : 'Rice 5 kg');
      a.text(n('pr'), k >= 3 ? yenFmt(GROSS) + (JA(k) ? '（税込）' : ' (tax incl.)') : '2484.00 JPY');
      K.tone(a, n('pr'), k >= 3 ? 'green' : 'red');
      a.text(n('btn'), JA(k) ? 'カートに入れる' : 'カートに入れる');
      a.text(n('dt'), k >= 5 ? '2026年12月25日 · 令和8年' : '');
      a.css(n('btn'), 'width', k >= 6 ? '150px' : '100px');
      K.cls(a, n('btn'), 'tmobileapps-hot', k === 6);
      a.text(n('nt'), NOTE[k] || NOTE[2]);
      K.on(a, n('title btn'), k >= 1 && k <= 8);
    };
    S.push({
      level: 'pro', id: 'japan-market', title: '日本向けに作る', pillar: 'ローカライズ', file: 'i18n.ts',
      tag: '日本での公開は翻訳だけではありません: <b>文字列</b>、<b>円と税込価格</b>、<b>日付と和暦</b>、余裕のあるレイアウト、そして地域の<b>支払いの習慣</b>。',
      code: code,
      html: K.box(n('phE'), 20, 30, 360, '<div class="hd">PocketPantry の日本公開</div><div class="tmobileapps-sub">クライアント: スーパーマーケットチェーンのキタノフーズ(架空)。目標: 同じアプリを日本の買い物客向けに整える。</div>', 'blue') +
        K.phone(n('ph'), 20, 16, 200, 372) +
        I(n('title'), 34, 70, 'Rice 5 kg', { w: 172, cls: 'label tmobileapps-ja hidden', style: 'font-size:16px;color:var(--text);font-weight:700;' }) +
        K.blk(n('pr'), 34, 110, 172, 40, '', 'green', 'tmobileapps-ja') +
        K.blk(n('dt'), 34, 160, 172, 40, '', 'blue', 'tmobileapps-ja') +
        I(n('btn'), 34, 300, 'カートに入れる', { w: 100, h: 44, cls: 'tmobileapps-blk amber tmobileapps-ja hidden' }) +
        K.chip(n('lng'), 250, 20, '', 'purple') +
        K.note(n('nt'), 250, 70, 530, '', 'blue') +
        K.box(n('tax'), 250, 200, 300, K.field('', '税抜価格', yenFmt(NET)) + K.field('', '税(食品 8%)', yenFmt(GROSS - NET)) + K.field('', '表示価格', yenFmt(GROSS)), 'green') +
        K.box(n('pay'), 250, 200, 300, K.field('', 'クレジットカード', 'common') + K.field('', 'QR コード決済', 'common') + K.field('', 'コンビニ払い', 'common'), 'amber') +
        K.box(n('law'), 250, 200, 420, '<div class="hd">決済を作る前に確認</div><div class="tmobileapps-sub">Apple と Google の日本向けルール、スマホソフトウェア競争促進法、そして法務チーム。</div>', 'red') +
        K.moral(n('moral'), '言葉だけでなく、お金、日付、レイアウト、決済をローカライズする'),
      steps: K.steps(R, [
        [L("import { getLocales }"), '日本のスーパーマーケットチェーンが、買い物客向けに食料品アプリを求めています。翻訳はスタートにすぎません。', 3600, n('phE')],
        [L("const i18n = new I18n", "  en: {"), '今の画面は英語に固定され、価格は生の文字列 <b>2484.00 JPY</b> です。', 3600, n('pr')],
        [L("  ja: {", 'i18n.locale', 'i18n.enableFallback'), 'すべてのラベルを言語ごとの<b>文字列テーブル</b>に移し、端末のロケールからテーブルを選びます。', 3800, n('lng')],
        [L("const yen = new Intl.NumberFormat", 'yen.format(2484)'), 'ja-JP と JPY を指定した <b>Intl.NumberFormat</b> で ¥2,484 になります。円記号、カンマ、小数なし。', 3800, n('pr')],
        [L('// money:', '// rice 2,300'), '<b>税込</b>価格を表示します。食品は軽減税率 8% なので、2,300 は 2,484 になります。', 4200, n('tax')],
        [L('// dates:', "new Intl.DateTimeFormat('ja-JP',", "ja-JP-u-ca-japanese"), '日付は <b>2026年12月25日</b> と出て、書式が和暦を求める場面では和暦の暦で <b>令和8年</b> になります。', 4200, n('dt')],
        [L('// layout:'), '日本語のラベルには違う幅が要ります。固定の幅をなくし、ボタンを広げます。', 3600, n('btn')],
        [L('// payments:'), '決済は地域の習慣に合わせて計画します: カード、QR コードのアプリ、コンビニ払い。', 3600, n('pay')],
        [L('// payments:'), '日本のアプリ内課金のルールは変わりつつあります。コーディングだけでなく、法務の問題として扱います。', 4000, n('law')],
        [L("import { getLocales }"), '文字列、お金、日付、レイアウト、決済。公開前にそれぞれを日本のユーザーと試します。', 3400]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'store-release': {
      facts: [['バージョンとビルド番号', 'ユーザーに見えるバージョン。ビルド番号 / versionCode はアップロードのたびに増やす'],
        ['TestFlight', 'Apple のベータテストのサービス'],
        ['Play のテストトラック', '本番前の内部テスト、クローズドテスト、オープンテスト'],
        ['段階的リリース(iOS)', '自動の7日間の段階: 1、2、5、10、20、50、100%'],
        ['段階的公開(Play)', '割合を自分で選び、停止や再開ができる']],
      pitfalls: ['ビルド番号を使い回し、土壇場でアップロードを拒否される。',
        'ログインが必要なアプリなのに、審査担当者用のデモアカウントがない。',
        '署名の鍵を1台のノートパソコンに置く。なくすとアプリを更新できない。'],
      uses: ['締め切り日が決まった2週間ごとのリリーストレイン。', 'まず 1% に公開して苦情を見守る銀行アプリ。'],
      interview: [{ q: '全員ではなく段階的に公開するのはなぜですか?', a: '一部の端末やデータでしか出ないバグが少数のユーザーにしか届かず、クラッシュフリー率やレビューを見て、大半のユーザーに影響する前に止められるからです。モバイルのユーザーはサーバーのように簡単にはロールバックできません。' }]
    },
    'crash-incident': {
      facts: [['クラッシュフリーセッション', '1 − クラッシュ ÷ セッション。20,000 中 420 なら 97.9%'],
        ['公開の停止', '新しいユーザーにそのバージョンを配らない。既存のインストールはそのまま'],
        ['OTA アップデート', 'アプリがダウンロードする新しい JavaScript とアセット(例: EAS Update)'],
        ['ランタイムバージョン', 'OTA アップデートがどのネイティブビルドと互換かを表す'],
        ['ブレームレスなポストモーテム', '人を責めずに、何が起きてどう防ぐかを書いた文書']],
      pitfalls: ['悪いバージョンが広がり続けている間に、先にデバッグする。',
        'ネイティブの変更を OTA で出す。新しいストアビルドが必要。',
        'API のデータを信じる。「絶対に」null にならないフィールドも、いつかは null になる。'],
      uses: ['商品データのバックエンド変更の後、週末に起きたクラッシュ。', 'ある Android バージョンでだけ失敗する決済ボタン。'],
      interview: [{ q: '新しいリリースがセッションの 2% でクラッシュしています。最初の1時間で何をしますか?', a: '段階的公開を止め、クラッシュレポーターで上位のスタックトレースと影響するバージョンを確認し、状況を共有し、修正の道(サーバーのロールバック、OTA アップデート、新しいバイナリ)を決め、クラッシュフリー率が戻ることを確かめます。' }]
    },
    'japan-market': {
      facts: [['Intl.NumberFormat', '通貨をフォーマットする。JPY に小数はない'],
        ['税込表示', '日本の消費者向け価格は税込の総額を表示する'],
        ['軽減税率', '飲食料品は 8%(店内飲食を除く)。標準税率は 10%'],
        ['和暦', '令和は 2019 年に始まった。令和8年は 2026 年'],
        ['expo-localization', '端末のロケール、地域、暦を読む']],
      pitfalls: ['文を文字列の連結で作る。日本語は語順が違う。',
        '長いラベルが切れる固定幅のボタン。',
        '地域のルールや習慣を確認せずに、他の国の決済の流れをまねる。'],
      uses: ['日本で公開するスーパーマーケットのアプリ。', '大口顧客のために日本語を加えるグローバルな SaaS アプリ。'],
      interview: [{ q: '日本でアプリを公開するとき、翻訳以外に何を確認しますか?', a: '数値、通貨、日付の書式(必要なら和暦も)、税込価格、文字の長さと折り返し、フォント、地域の決済手段、ストアと法律のルール、そしてネイティブ話者とのテストです。' }]
    }
  });
})();
