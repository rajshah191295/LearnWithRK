/* TypeScript track: Real world lessons (level 'pro'). Uses the stage kit window.TSL from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tsl-. People, companies, incidents and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSL, I = K.I, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 13. Migrating a JS codebase gradually ======================= */
  var FILES13 = 180;
  var WEEK13 = [0, 18, 41, 70, 104, 139, 180];
  var EXP13 = [23, 4];   /* @ts-expect-error lines: at the peak, and when the last files are done */
  WEEK13.forEach(function (v, i) { if (i && v < WEEK13[i - 1]) throw new Error('gradual-migration: not monotonic'); });
  if (WEEK13[WEEK13.length - 1] !== FILES13) throw new Error('gradual-migration: data');
  var C13 = { code: {
    rows: [['pages/', ['booking', 'account']], ['services/', ['trips', 'pay', 'user']], ['utils/', ['fmt', 'date', 'http']]],
    cfg: 'tsconfig: allowJs · checkJs: false · noEmit', check: '// @ts-check + JSDoc', ts: '.ts', js: '.js'
  } };
  var X13 = [[80, 250], [20, 160, 300], [20, 160, 300]], Y13 = [36, 128, 220];
  var node13 = function (r, i) { return 'tsl-p1-n' + r + i; };
  var R13 = function (a, k) {
    K.on(a, 'tsl-p1-cfg', true);
    C13.code.rows.forEach(function (row, r) {
      K.on(a, 'tsl-p1-l' + r, true);
      row[1].forEach(function (n, i) {
        var id = node13(r, i);
        K.on(a, id, true);
        /* state: 0 = JavaScript, 1 = checked JS, 2 = TypeScript */
        var st = 0;
        if (r === 2 && k >= 2) st = 2;
        else if (r === 2 && i === 0 && k === 1) st = 1;
        if (r === 1 && k >= 3) st = 2;
        if (r === 0 && k >= 7) st = 2;
        a.text(id + 't', K.esc(n + (st === 2 ? C13.code.ts : C13.code.js)) + (st === 1 ? '<div class="tsl-sub">' + K.esc(C13.code.check) + '</div>' : ''));
        K.tone(a, id, st === 2 ? 'green' : st === 1 ? 'purple' : 'amber');
      });
    });
    K.on(a, 'tsl-p1-ex', k >= 4);
    a.text('tsl-p1-ext', String(k >= 7 ? EXP13[1] : EXP13[0]));
    K.on(a, 'tsl-p1-ci', k >= 5);
    K.on(a, 'tsl-p1-ch', k >= 6);
    WEEK13.forEach(function (v, i) { a.css('tsl-p1-c' + i, 'height', (k >= 6 ? Math.round(130 * v / FILES13) : 0) + 'px'); });
    K.on(a, 'tsl-p1-st', k >= 7);
    K.on(a, 'tsl-p1-moral', k >= 8);
  };
  var wires13 = '';
  [[1, 0, 0, 0], [1, 1, 0, 0], [1, 1, 0, 1], [1, 2, 0, 1], [2, 0, 1, 0], [2, 1, 1, 0], [2, 1, 1, 1], [2, 2, 1, 2], [2, 0, 1, 2]].forEach(function (e, n) {
    var x1 = X13[e[0]][e[1]] + 60, y1 = Y13[e[0]], x2 = X13[e[2]][e[3]] + 60, y2 = Y13[e[2]] + 44;
    wires13 += wire('tsl-p1-w' + n, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2, { cls: 'drawn', marker: 'none' });
  });
  S.push({
    level: 'pro', id: 'gradual-migration', title: 'JS コードベースを段階的に移行する', pillar: '移行', file: 'tsconfig.json',
    tag: '大規模な書き直しはしません。JavaScript と TypeScript を<b>共存</b>させ、<b>リーフモジュールから</b>変換し、JS のファイル数を決して増やしません。',
    code: [
      '// step 1: TypeScript accepts JavaScript',
      '{',
      '  "compilerOptions": {',
      '    "allowJs": true,   // .js and .ts together',
      '    "checkJs": false,  // old JS unchecked',
      '    "strict": false,   // tighten later',
      '    "noEmit": true     // the bundler builds',
      '  },',
      '  "include": ["src"]',
      '}',
      '',
      '// step 2: check a JS file before renaming it',
      '// @ts-check',
      '/** @param {number} yen @returns {string} */',
      'export function fmt(yen) {',
      '  return "¥" + yen.toLocaleString("ja-JP");',
      '}',
      '',
      '// step 3: rename leaf files first',
      '//   src/utils/fmt.js -> src/utils/fmt.ts',
      '',
      '// step 4: mark known gaps with a ticket',
      '// @ts-expect-error legacy string id (BK-212)',
      'bookTrip(legacyId);',
      '',
      '// step 5: CI blocks new .js files;',
      '//         strict flags one at a time'
    ].join('\n'),
    html: svg(wires13) +
      C13.code.rows.map(function (row, r) {
        return K.label('tsl-p1-l' + r, 20, Y13[r] - 18, row[0]) + row[1].map(function (n, i) {
          return I(node13(r, i), X13[r][i], Y13[r], '<div class="tsl-code" id="' + node13(r, i) + 't"></div>', { w: 124, cls: 'card amber hidden' });
        }).join('');
      }).join('') +
      K.chip('tsl-p1-cfg', 20, 312, K.esc(C13.code.cfg), 'blue') +
      K.chip('tsl-p1-ex', 20, 352, '@ts-expect-error の行数：<b id="tsl-p1-ext"></b>', 'amber') +
      K.chip('tsl-p1-ci', 250, 352, 'CI：新しい .js ファイルは禁止', 'purple') +
      I('tsl-p1-ch', 470, 20, '<div class="tsl-hd">Hanami Travel · TypeScript のファイル数</div><div style="display:flex;gap:10px;align-items:flex-end;height:140px">' +
        WEEK13.map(function (v, i) {
          return '<div style="width:30px;text-align:center"><div style="position:relative;height:130px"><i class="tsl-col" id="tsl-p1-c' + i + '"></i></div>' +
            '<div class="tsl-sub" style="margin-top:2px"><b>' + v + '</b></div></div>';
        }).join('') + '</div><div class="tsl-sub">W0 … W6 · ' + FILES13 + ' ファイル</div>', { w: 310, cls: 'card green hidden' }) +
      K.chip('tsl-p1-st', 470, 312, '次に：strict フラグを 1 つずつ', 'green') +
      K.moral('tsl-p1-moral', 'リーフから移行し、リリースを続け、JS を決して増やさない'),
    steps: K.steps(R13, [
      [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'Hanami Travel には <b>180 個の JavaScript ファイル</b>があり、書き直す時間はありません。ステップ 1：<b>allowJs</b> 付きの tsconfig で、JS と TS を共存させます。', 4200],
      [[11, 12, 13, 14, 15, 16], 'ファイル名を変える前に <b>// @ts-check</b> と JSDoc の型を追加します。チェッカーはそれを読み、ファイルは素の JavaScript のままです。', 4000, 'tsl-p1-n20'],
      [[18, 19], '<b>リーフモジュールから</b>変換します。utils はローカルの import がないので、変換した時点で型が完全になります。', 3800],
      [[18], '次に上へ進みます。services は型付きの utils を使い、各ステップで下の層から本物の型を得られます。', 3600],
      [[21, 22, 23], '既知の問題には <b>@ts-expect-error</b> とチケットを付けます。@ts-ignore と違い、エラーが消えると失敗するので、放置されません。', 4200, 'tsl-p1-ex'],
      [[25], '<b>CI が新しい .js ファイルをブロック</b>するので、JavaScript のファイル数は減る一方です。', 3400, 'tsl-p1-ci'],
      [[25], '週ごとの進捗：18、41、70、104、139、そして 6 週間で全 <b>180</b> ファイル。その間も機能のリリースは続きました。', 3800, 'tsl-p1-ch'],
      [[26], 'すべてのファイルを変換したら、strict のフラグを<b>1 つずつ</b>有効にします。チケットが閉じるにつれ、@ts-expect-error の行は 23 から 4 に減ります。', 4200, 'tsl-p1-st'],
      [[3], '移行とは、小さく安全なプルリクエストの積み重ねです。機能開発をすべて止めるプロジェクトではありません。', 3400]
    ])
  });

  /* ======================= 14. tsconfig choices ======================= */
  var HEAD14 = ['', 'Node API', 'Web アプリ', 'ライブラリ'], OUT14 = 'JS の出力';
  var C14 = { code: {
    rows: [['target', 'ES2022', 'ES2022', 'ES2020'], ['module', 'NodeNext', 'ESNext', 'NodeNext'], ['moduleResolution', 'NodeNext', 'Bundler', 'NodeNext'],
      ['', 'tsc → dist', 'noEmit', 'tsc → dist'], ['declaration', 'false', 'false', 'true'], ['strict', 'true', 'true', 'true']]
  } };
  var NUIA14 = 23, CHECK14 = [48, 31];
  var SAVE14 = Math.round(100 * (CHECK14[0] - CHECK14[1]) / CHECK14[0]);
  if (SAVE14 !== 35) throw new Error('tsconfig-choices: data');
  var CW14 = [170, 126, 126, 126];
  var cell14 = function (r, j, v) { if (r === 3 && j === 0) v = OUT14; return '<span class="tsl-cell' + (j ? ' m' : '') + '" id="tsl-p2-r' + r + 'c' + j + '" style="width:' + CW14[j] + 'px">' + K.esc(v) + '</span>'; };
  /* row r is visible from step SHOW14[r]; column highlighted in step k: COL14[k] */
  var SHOW14 = [0, 1, 1, 2, 3, 4], COL14 = [-1, 1, 2, 3, -1, -1, -1, -1, -1];
  var R14 = function (a, k) {
    K.on(a, 'tsl-p2-h', true);
    C14.code.rows.forEach(function (row, r) {
      K.on(a, 'tsl-p2-r' + r, k >= SHOW14[r]);
      for (var j = 1; j < 4; j++) K.cls(a, 'tsl-p2-r' + r + 'c' + j, 'tsl-on', COL14[k] === j);
      K.tone(a, 'tsl-p2-r' + r, r === 5 && k >= 4 ? 'green' : 'gray');
    });
    for (var j = 1; j < 4; j++) K.cls(a, 'tsl-p2-hc' + j, 'tsl-on', COL14[k] === j);
    K.on(a, 'tsl-p2-m0', k >= 5);
    K.on(a, 'tsl-p2-m1', k >= 6);
    a.css('tsl-p2-t0', 'width', (k >= 6 ? 100 : 0) + '%');
    a.css('tsl-p2-t1', 'width', (k >= 6 ? (100 * CHECK14[1] / CHECK14[0]).toFixed(1) : 0) + '%');
    K.on(a, 'tsl-p2-iso', k >= 7);
    K.on(a, 'tsl-p2-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'tsconfig-choices', title: 'tsconfig の選び方', pillar: '設定', file: 'tsconfig.json',
    tag: '最良の tsconfig は 1 つではありません。<b>コードのビルド方法と実行方法</b>で選びます：Node のサービス、バンドルする Web アプリ、またはライブラリ。',
    code: [
      '// tsconfig.json · Node API (tsc builds it)',
      '{',
      '  "compilerOptions": {',
      '    "target": "ES2022",',
      '    "module": "NodeNext",',
      '    "moduleResolution": "NodeNext",',
      '    "outDir": "dist",',
      '    "sourceMap": true,',
      '    "strict": true,',
      '    "noUncheckedIndexedAccess": true,',
      '    "skipLibCheck": true,',
      '    "isolatedModules": true',
      '  },',
      '  "include": ["src"]',
      '}',
      '// web app + bundler (Vite, webpack):',
      '//   "module": "ESNext",',
      '//   "moduleResolution": "Bundler",',
      '//   "noEmit": true',
      '// library: also "declaration": true'
    ].join('\n'),
    html:
      I('tsl-p2-h', 20, 16, HEAD14.map(function (h, j) {
        return '<span class="tsl-cell" id="tsl-p2-hc' + j + '" style="width:' + CW14[j] + 'px">' + (j ? h : '') + '</span>';
      }).join(''), { w: 560, h: 30, cls: 'tsl-row tsl-head hidden' }) +
      C14.code.rows.map(function (row, r) {
        return I('tsl-p2-r' + r, 20, 50 + r * 40, row.map(function (v, j) { return cell14(r, j, v); }).join(''), { w: 560, h: 34, cls: 'tsl-row card gray hidden' });
      }).join('') +
      K.box('tsl-p2-m0', 600, 16, 180, '<div class="tsl-hd">noUnchecked<wbr>IndexedAccess</div><div class="tsl-sub">list[i] は undefined の可能性あり</div>' +
        '<div style="font:700 22px/1.2 var(--mono)">' + NUIA14 + '</div><div class="tsl-sub">一度の監査で見つかった本物の抜け</div>', 'amber') +
      K.box('tsl-p2-m1', 600, 186, 180, '<div class="tsl-hd">skipLibCheck</div>' +
        '<div class="tsl-sub">オフ · ' + CHECK14[0] + ' s</div><div class="tsl-bar red"><i id="tsl-p2-t0"></i></div>' +
        '<div class="tsl-sub">オン · ' + CHECK14[1] + ' s (−' + SAVE14 + '%)</div><div class="tsl-bar green"><i id="tsl-p2-t1"></i></div>', 'blue') +
      K.note('tsl-p2-iso', 20, 300, 760, '<b>isolatedModules</b>：ファイル単位のコンパイラ（esbuild、SWC、Babel）が 1 ファイルずつでは扱えないコードを警告します。', 'purple') +
      K.moral('tsl-p2-moral', 'コードのビルドと実行の方法に合ったプロファイルを選ぶ'),
    steps: K.steps(R14, [
      [[3], '<b>target</b> は出力する JavaScript の構文を決めます。サポートする最も古いランタイムに合わせます。ライブラリは利用者のために少し低めにします。'],
      [[4, 5], '<b>module</b> と <b>moduleResolution</b> は import の動き方を決めます。Node のサービスは Node 自身のルール、<b>NodeNext</b> に従います。', 3800],
      [[15, 16, 17, 18], 'バンドラーを使う Web アプリは <b>Bundler</b> の解決方式と <b>noEmit</b> を使います。ビルドはバンドラー、tsc は型チェックだけです。', 3800],
      [[19], 'ライブラリは型も配布します。<b>declaration: true</b> で、各 .js ファイルの横に .d.ts が書き出されます。', 3400],
      [[8], 'どのプロファイルでも <b>strict: true</b>。最初から strict なら安く済み、後から有効にすると何週間もかかります。', 3400],
      [[9], '<b>noUncheckedIndexedAccess</b> は strict に含まれません。list[i] を undefined の可能性ありにし、1 回の監査で <b>23</b> 件の本物の抜けを見つけました。', 4000, 'tsl-p2-m0'],
      [[10], '<b>skipLibCheck</b> は node_modules の .d.ts ファイルの再チェックを省きます。チェックは 48 秒から 31 秒に短縮。リスクは、ライブラリの壊れた型に気づかないことです。', 4200, 'tsl-p2-m1'],
      [[11], '<b>isolatedModules</b> は、各ファイルが単独でコンパイルできることを保証します。高速なビルドツールはそれに頼っています。', 3600, 'tsl-p2-iso'],
      [[0], '各オプションを設定した理由を書き残しましょう。次に tsconfig.json を触る人が感謝します。', 3400]
    ])
  });

  /* ======================= 15. A bug types would have caught ======================= */
  var HOURS15 = ['10–11', '11–12', '12–13', '13–14'];
  var BAD15 = [480, 520, 610, 530];
  var TOT15 = BAD15.reduce(function (s, v) { return s + v; }, 0);
  if (TOT15 !== 2140) throw new Error('bug-types-catch: data');
  var MAX15 = Math.max.apply(null, BAD15);
  var EV15 = ['10:00 · API v2 をデプロイ', '13:40 · 最初の苦情', '14:05 · ロールバック'];
  var C15 = { code: {
    label: '〒undefined Shibuya', labelOk: '〒150-0002 Shibuya',
    addr: [['zip', 'string'], ['city', 'string']],
    err: "TS2339: Property 'postalCode' does not exist on type 'Address'."
  } };
  var R15 = function (a, k) {
    K.on(a, 'tsl-p3-e0 tsl-p3-ax', true);
    K.on(a, 'tsl-p3-lb', k >= 1);
    K.tone(a, 'tsl-p3-lb', k >= 2 ? 'red' : 'amber');
    a.text('tsl-p3-lbt', K.esc(k >= 7 ? C15.code.labelOk : C15.code.label));
    if (k >= 7) K.tone(a, 'tsl-p3-lb', 'green');
    BAD15.forEach(function (v, i) {
      K.on(a, 'tsl-p3-b' + i, k >= 2);
      a.css('tsl-p3-b' + i + 'i', 'height', (k >= 2 ? Math.round(56 * v / MAX15) : 0) + 'px');
    });
    K.on(a, 'tsl-p3-e1 tsl-p3-e2 tsl-p3-tot', k >= 3);
    K.on(a, 'tsl-p3-why', k === 4);
    K.on(a, 'tsl-p3-ty', k >= 5);
    K.on(a, 'tsl-p3-err', k >= 6);
    K.on(a, 'tsl-p3-act', k >= 7);
    K.on(a, 'tsl-p3-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'bug-types-catch', title: '型があれば防げたバグ', pillar: 'インシデント', file: 'shipping.ts',
    tag: 'API のフィールド名の変更で、2,140 枚の配送ラベルに黙って <b>〒undefined</b> と印刷されました。共有の型があれば、代わりに<b>ビルドが失敗</b>していました。',
    code: [
      '// Sakura Mart checkout (JavaScript, before)',
      '// API v2 renamed postalCode -> zip',
      'function shippingLabel(order) {',
      '  const a = order.address;',
      '  return `〒${a.postalCode} ${a.city}`;',
      '}',
      '// v2 data: {zip: "150-0002", city: "Shibuya"}',
      '// output: "〒undefined Shibuya" (no error!)',
      '',
      '// after: one shared type from the API schema',
      'interface Address {',
      '  zip: string;',
      '  city: string;',
      '}',
      'interface Order {id: number; address: Address}',
      '',
      'function shippingLabelTs(order: Order) {',
      '  const a = order.address;',
      '  return `〒${a.postalCode} ${a.city}`;',
      "  //  TS2339: Property 'postalCode' does not",
      "  //  exist on type 'Address'.",
      '}',
      '// the rename now fails the build everywhere'
    ].join('\n'),
    html: svg(wire('tsl-p3-ax', 'M 20 150 L 600 150', { marker: 'none' })) +
      K.chip('tsl-p3-e0', 20, 14, EV15[0], 'blue') +
      K.chip('tsl-p3-e1', 290, 14, EV15[1], 'amber') +
      K.chip('tsl-p3-e2', 560, 14, EV15[2], 'green') +
      BAD15.map(function (v, i) {
        return I('tsl-p3-b' + i, 30 + i * 140, 60, '<div style="position:relative;height:60px"><i class="tsl-col red" id="tsl-p3-b' + i + 'i"></i></div>' +
          '<div class="tsl-sub" style="text-align:center">' + HOURS15[i] + ' · <b>' + v + '</b></div>', { w: 120, cls: 'hidden' });
      }).join('') +
      K.chip('tsl-p3-tot', 620, 84, '誤ったラベル：<b>' + TOT15.toLocaleString('en-US') + '</b>', 'red') +
      I('tsl-p3-lb', 20, 176, '<div class="tsl-hd">配送ラベル · 注文 #A-1042</div><div class="tsl-code" id="tsl-p3-lbt" style="font-size:16px"></div>', { w: 330, cls: 'card amber hidden' }) +
      K.note('tsl-p3-why', 380, 176, 400, 'テストが通ったのはなぜ？ テストデータがまだ<b>古い</b>フィールド名を使っていたので、もう存在しない世界をテストしていたのです。', 'amber') +
      K.box('tsl-p3-ty', 380, 176, 190, '<div class="tsl-hd">interface Address</div>' +
        C15.code.addr.map(function (f, i) { return K.field('tsl-p3-ty' + i, f[0], f[1]); }).join('') + '<div class="tsl-sub">API スキーマから生成</div>', 'blue') +
      K.box('tsl-p3-err', 584, 176, 196, '<div class="tsl-hd">ビルド失敗</div><div class="tsl-code" style="font-size:11.5px">' + K.esc(C15.code.err) + '</div>', 'red') +
      K.note('tsl-p3-act', 20, 322, 760, 'アクション：<b>1</b> API スキーマから型を生成 · <b>2</b> 両サービスを CI で型チェック · <b>3</b> 境界でレスポンスを検証', 'green') +
      K.moral('tsl-p3-moral', 'フィールド名の変更で壊れるべきはビルドで、配送ラベルではない'),
    steps: K.steps(R15, [
      [[1], '金曜 10:00、Sakura Mart が API v2 をデプロイします。フィールド名が 1 つ変わりました：<b>postalCode</b> が <b>zip</b> になったのです。'],
      [[2, 3, 4, 5], 'チェックアウトのサービスは素の JavaScript で、まだ <b>a.postalCode</b> を読んでいます。JavaScript では存在しないプロパティはエラーではなく、ただの <b>undefined</b> です。', 4200, 'tsl-p3-lb'],
      [[6, 7], 'すべての配送ラベルが <b>〒undefined</b> で始まるようになりました。何もクラッシュしないので、アラートも鳴りません。', 3600],
      [[7], '13:40 に最初のお客様からの苦情、14:05 にチームがロールバック。その時点で <b>2,140</b> 枚のラベルが誤っていました。', 3800, 'tsl-p3-tot'],
      [[6], 'テストが通ったのはなぜ？ テストデータがまだ<b>古い</b>フィールド名を使っていたので、もう存在しない世界をテストしていたのです。', 4000, 'tsl-p3-why'],
      [[9, 10, 11, 12, 13, 14], 'ポストモーテムでの対策：API スキーマから生成し、両方のサービスで使う<b>共有の Address 型</b>を 1 つ用意します。', 3800, 'tsl-p3-ty'],
      [[16, 17, 18, 19, 20, 21], 'これで古いコードはコンパイルできません（TS2339）。名前の変更で、postalCode を読む<b>すべての</b>ファイルがデプロイ前にビルドエラーになります。', 4200, 'tsl-p3-err'],
      [[22], 'アクション：スキーマから型を生成し、両サービスを CI で型チェックし、境界でレスポンスを検証します。', 3800, 'tsl-p3-act'],
      [[22], '型は、静かなデータのバグを大きな音のビルド失敗に変えます。直すのに一番安いタイミングで。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gradual-migration': {
      facts: [['allowJs', '.js ファイルを TypeScript プロジェクトの一部にする'], ['checkJs / // @ts-check', 'JavaScript ファイルを型チェックする（全部、または 1 ファイルずつ）'],
        ['JSDoc の型', 'チェッカーが理解できる、コメントに書いた型'], ['@ts-expect-error', '次の行のエラーを抑制し、何も問題がなくなるとそれ自体がエラーになる']],
      pitfalls: ['機能開発を何か月も止める一括の書き直し。', 'ファイル名を .ts に変えて至る所に any を付けること。数字は良く見えても、安全性はゼロです。',
        'チケット付きの @ts-expect-error ではなく、黙って永遠に残る @ts-ignore を使うこと。'],
      uses: ['チームがリリースを続けながら、古い React や Node のコードベースを TypeScript に移行する。', '他社から JavaScript のシステムを引き継ぐ日本の SI 案件：段階的な計画でリスクが下がります。'],
      interview: [{ q: '大規模な JavaScript コードベースを TypeScript に移行するには？', a: 'まず allowJs、リーフモジュールから上へ小さなプルリクエストで変換し、CI で新しい .js ファイルをブロックし、残る抜けは @ts-expect-error とチケットで追跡し、最後に strict のフラグを厳しくします。' },
        { q: 'リーフモジュールから変換するのはなぜ？', a: 'ローカルの import がないので型がすぐに完全になり、その上のモジュールすべてがすぐに本物の型を得られるからです。' }]
    },
    'tsconfig-choices': {
      facts: [['target', 'tsc が出力する JavaScript の構文レベル'], ['module / moduleResolution', 'import の書き出し方と見つけ方（NodeNext、Bundler など）'],
        ['noEmit', '型チェックだけを行い、JavaScript は別のツールが生成する'], ['skipLibCheck', '.d.ts ファイル（主に node_modules 内）を型チェックしない'], ['extends', 'ベースの tsconfig を複数のプロジェクトで共有する']],
      pitfalls: ['種類の違うプロジェクト（Node サービスにバンドラー用の設定など）から tsconfig をコピーすること。', '最も古いランタイムより新しい target：本番で構文エラーになります。',
        'target がポリフィルも追加すると思い込むこと。変わるのは構文だけで、足りない API にはポリフィルか新しい lib が必要です。'],
      uses: ['tsconfig.base.json と、それを extends するパッケージごとの小さなファイルを持つモノレポ。', 'CI では高速な型チェックのステップとして tsc --noEmit を実行します。'],
      interview: [{ q: 'target と lib の違いは？', a: 'target は出力する構文を決め、lib はチェッカーが存在すると仮定する組み込み API を決めます。' },
        { q: 'バンドラーと一緒に noEmit を使うのはなぜ？', a: 'JavaScript はバンドラー（または esbuild / SWC）が生成し、tsc は型チェックだけに使うので、二重にビルドしなくて済みます。' }]
    },
    'bug-types-catch': {
      facts: [['サイレントな失敗', 'エラーなしの誤った出力。最も高くつくバグ'], ['共有の契約', '多くは OpenAPI などのスキーマから生成され、両側で使われる 1 つの型'],
        ['古いフィクスチャ', '本番のデータと合わなくなったテストデータ'], ['ブレームレスなポストモーテム', '責める人ではなく、仕組みの原因と対策を見つける']],
      pitfalls: ['クライアント側だけで型を手書きすること。テストデータと同じようにずれていきます。', '「エディターがエラーを表示するから」と CI の型チェックを省くこと。',
        '境界での検証なしに、外部データの型を信じること。'],
      uses: ['誤ったフィールドがお客様に届く EC、物流、決済のシステム。', '日本のチームは、このような事例を振り返りの場で、明確な再発防止策とともに発表することがよくあります。'],
      interview: [{ q: '型があれば防げたバグについて話してください。', a: 'フィールド、何もクラッシュしなかった理由、影響、そして対策（生成した共有の型、CI での型チェック、境界での検証）を説明します。' },
        { q: 'テストが名前の変更を見逃したのはなぜ？', a: 'フィクスチャが古いフィールド名を使っていたからです。フィクスチャと型を同じスキーマから生成すれば、正直に保てます。' }]
    }
  });
})();
