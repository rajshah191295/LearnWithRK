/* Next.js track: Intermediate lessons (level 'mid'). Uses the stage kit window.TNX from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tnextjs-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNX, I = K.I, svg = K.svg, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 4. Fetching data on the server ======================= */
  var MS4 = { user: 120, orders: 300, points: 180 };
  var SEQ4 = MS4.user + MS4.orders + MS4.points;
  var PAR4 = Math.max(MS4.user, MS4.orders, MS4.points);
  var DEP4 = Math.max(MS4.user + MS4.orders, MS4.points);
  if (SEQ4 !== 600 || PAR4 !== 300 || DEP4 !== 420 || (SEQ4 - PAR4) / SEQ4 !== 0.5) throw new Error('nx-data-fetching: data');
  var X4 = function (ms) { return 190 + Math.round(ms * 0.8); };
  var W4 = function (a, b) { return X4(b) - X4(a); };
  var C4 = { code: { u: 'getUser()', o: 'getOrders()', p: 'getPoints()', of: 'getOrdersFor(id)' } };
  var R4 = function (a, k) {
    var $ = K.at(a);
    $.on('q0 q1 q2', true);
    $.on('h1 a0', k >= 1); $.on('a1', k >= 2); $.on('a2 t1', k >= 3);
    $.on('h2 b0 b1 b2 t2', k >= 4);
    $.on('sv', k >= 5);
    $.on('h3 d0 d1 d2 t3', k === 6);
    $.on('memo', k >= 7);
    $.on('ax tk0 tk1 tk2 tk3', k >= 1 && k <= 6);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'nx-data-fetching', title: 'サーバーでのデータ取得', pillar: 'データ', file: 'app/account/page.tsx',
    tag: 'Server Component は <b>async</b> にでき、データを直接取得できます。独立したリクエストは<b>同時に</b>始めましょう。そうしないと、各 await が前の処理を待ちます。',
    code: [
      '// app/account/page.tsx · Server Component',
      "import { getUser, getOrders, getPoints } from '@/lib/api';",
      '',
      'export default async function Account() {',
      '  // ✗ one await after another (a waterfall)',
      '  const user = await getUser();       // 120 ms',
      '  const orders = await getOrders();   // 300 ms',
      '  const points = await getPoints();   // 180 ms',
      '  // total ≈ 120 + 300 + 180 = 600 ms',
      '',
      '  // ✓ independent calls: start them together',
      '  const [u, o, p] = await Promise.all([',
      '    getUser(), getOrders(), getPoints(),',
      '  ]);                                 // total ≈ 300 ms',
      '',
      '  // dependent: orders need the user id',
      '  const pointsP = getPoints();        // start now',
      '  const me = await getUser();',
      '  const mine = await getOrdersFor(me.id);',
      '  const pts = await pointsP;          // total ≈ 420 ms',
      '  return <Summary user={u} orders={o} points={p} />;',
      '}',
      '',
      '// lib/api.ts · same call twice in one render = one request',
      "import { cache } from 'react';",
      'export const getUser = cache(async () => {',
      "  const res = await fetch('https://api.kumo.example/me');",
      '  return res.json();',
      '});'
    ].join('\n'),
    html: K.chip('q0', 20, 6, C4.code.u + ' · ' + MS4.user + ' ms', 'blue') +
      K.chip('q1', 230, 6, C4.code.o + ' · ' + MS4.orders + ' ms', 'purple') +
      K.chip('q2', 460, 6, C4.code.p + ' · ' + MS4.points + ' ms', 'green') +
      K.label('h1', 20, 52, '<b>1. await を</b><br>1 つずつ') +
      K.seg('a0', X4(0), 48, W4(0, 120), 'ユーザー', 'blue') +
      K.seg('a1', X4(120), 78, W4(120, 420), '注文', 'purple') +
      K.seg('a2', X4(420), 108, W4(420, 600), 'ポイント', 'green') +
      K.chip('t1', X4(SEQ4) + 8, 107, SEQ4 + ' ms', 'red') +
      K.label('h2', 20, 154, '<b>2. Promise.all</b><br>まとめて同時に') +
      K.seg('b0', X4(0), 150, W4(0, 120), 'ユーザー', 'blue') +
      K.seg('b1', X4(0), 180, W4(0, 300), '注文', 'purple') +
      K.seg('b2', X4(0), 210, W4(0, 180), 'ポイント', 'green') +
      K.chip('t2', X4(PAR4) + 8, 179, PAR4 + ' ms', 'green') +
      K.chip('sv', 470, 196, (SEQ4 - PAR4) + ' ms 短縮（50%）', 'green') +
      K.label('h3', 20, 260, '<b>3. 早く始めて</b><br>遅く await') +
      K.seg('d0', X4(0), 256, W4(0, 120), 'ユーザー', 'blue') +
      K.seg('d1', X4(120), 286, W4(120, 420), C4.code.of, 'purple') +
      K.seg('d2', X4(0), 316, W4(0, 180), 'ポイント', 'green') +
      K.chip('t3', X4(DEP4) + 8, 285, DEP4 + ' ms', 'amber') +
      K.note('memo', 20, 256, 760, '<b>リクエストのメモ化：</b>レイアウトとページの両方が getUser() を呼びます。React の <b>cache()</b> で包むと、同じレンダリング内の 2 回目は 1 回目の結果を使い回します。リクエストは 2 回ではなく <b>1 回</b>です。', 'blue') +
      K.axis('ax', 190, 352, 560) +
      [0, 200, 400, 600].map(function (ms, i) { return K.tick('tk' + i, X4(ms), 360, ms + ' ms'); }).join('') +
      K.moral('moral', 'データは使う場所で取得し、独立したリクエストは同時に始める'),
    steps: K.steps(R4, [
      [[1], 'アカウントページには<b>ユーザー</b>、その<b>注文</b>、<b>ポイント</b>の 3 つが必要です。Server Component ならそのまま await できます。', 3800],
      [[4, 5], '素直に書くと、最初の await が<b>止めてしまいます</b>。getUser の 120 ms が終わるまで、ほかは何も始まりません。', 3400, 'a0'],
      [[6], 'getOrders はユーザーが届いてから始まり、さらに 300 ms かかります。', 3200, 'a1'],
      [[7, 8], '続いてポイント。この階段が<b>ウォーターフォール</b>です：120 + 300 + 180 = <b>600 ms</b>。', 3600, 't1'],
      [[10, 11, 12, 13], '3 つの呼び出しは互いに依存しないので、<b>Promise.all</b> で同時に始めます。待つのはいちばん遅いものだけ、<b>300 ms</b> です。', 4000, 't2'],
      [[13], '同じデータで待ち時間は半分。独立した await が並んでいたら要注意です。遅いページのいちばんよくある原因です。', 3400, 'sv'],
      [[15, 16, 17, 18, 19], 'ある呼び出しが別の結果を必要とするときは、独立したものを<b>先に</b>始めて<b>最後に</b> await します：max(120 + 300, 180) = <b>420 ms</b>。', 4200, 't3'],
      [[23, 24, 25, 26, 27, 28], '重複呼び出しを避けるためにデータを受け渡す必要はありません。<b>cache()</b> を使えば、1 回のレンダリング内の同じ呼び出しは<b>1 回</b>しか実行されません。', 4000, 'memo'],
      [[10], 'データは使う場所の近くで取得し、独立したリクエストを順番待ちさせないこと。', 3400]
    ])
  });

  /* ======================= 5. Static, dynamic and revalidation ======================= */
  var REVAL5 = 60, CHANGE5 = 30, REQ5 = [10, 45, 70, 75, 130];
  var sim5 = (function () {
    var gen = 0, ver = 1, data = 'old', out = [], vers = [[0, 'old']];
    REQ5.forEach(function (t) {
      var served = { t: t, ver: ver, data: data, regen: false };
      if (t - gen >= REVAL5) {          /* window passed: serve the stale page, regenerate in the background */
        served.regen = true;
        gen = t; ver += 1; data = t >= CHANGE5 ? 'new' : 'old';
        vers.push([t, data]);
      }
      served.correct = served.data === (t >= CHANGE5 ? 'new' : 'old');
      out.push(served);
    });
    return { out: out, vers: vers };
  })();
  if (sim5.out.map(function (r) { return r.data; }).join() !== 'old,old,old,new,new' ||
      sim5.out.map(function (r) { return r.correct ? 1 : 0; }).join('') !== '10011' ||
      sim5.vers.map(function (v) { return v[0]; }).join() !== '0,70,130') throw new Error('nx-caching: data');
  var X5 = function (t) { return 60 + Math.round(t * 4.6); };
  var PRICE5 = { old: '¥1,200', neu: '¥980' };
  var R5 = function (a, k) {
    var $ = K.at(a);
    $.on('m0 m1 m2', true);
    $.cls('m0', 'glow', k === 1); $.cls('m1', 'glow', k === 2); $.cls('m2', 'glow', k >= 3 && k <= 7);
    $.on('ax tk0 tk1 tk2 tk3 tk4 tk5 v0 win', k >= 3);
    $.on('chg chgc', k >= 4);
    $.on('v1', k >= 6); $.on('v2', k >= 7);
    var vis = [4, 5, 6, 7, 7];
    REQ5.forEach(function (t, i) { $.on('r' + i, k >= vis[i]); });
    $.on('stale', k === 5 || k === 6);
    $.on('od', k >= 8);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'nx-caching', title: '静的・動的・再検証', pillar: 'キャッシュ', file: 'app/prices/page.tsx',
    tag: 'ページは<b>一度だけ</b>作る、<b>リクエストごとに</b>描画する、一度作って N 秒ごとに<b>更新</b>する、のどれかにできます。データに必要な鮮度で選びます。',
    code: [
      '// 1) Static: nothing request-specific → built once',
      'export default function About() {',
      '  return <h1>About Kumo Books</h1>;',
      '}',
      '',
      '// 2) Dynamic: reads the request → rendered every time',
      "import { cookies } from 'next/headers';",
      'export default async function Cart() {',
      "  const cartId = (await cookies()).get('cart')?.value;",
      '  return <CartView id={cartId} />;',
      '}',
      '',
      '// 3) Revalidate: static, refreshed at most every 60 s',
      'export const revalidate = 60;',
      'export default async function Prices() {',
      "  const res = await fetch('https://api.kumo.example/prices', {",
      '    next: { revalidate: 60 },',
      '  });',
      '  return <PriceTable rows={await res.json()} />;',
      '}',
      '',
      '// Since Next.js 15, fetch is not cached by default.',
      "// Opt in with cache: 'force-cache' or next.revalidate.",
      '',
      '// 4) On demand: refresh right after the data changes',
      "import { revalidatePath } from 'next/cache';",
      "revalidatePath('/prices');"
    ].join('\n'),
    html: K.box('m0', 20, 10, 240, '<div class="tnextjs-hd">静的</div><div class="tnextjs-sub">next build で一度だけ作り、CDN から配信</div>', 'blue') +
      K.box('m1', 280, 10, 240, '<div class="tnextjs-hd">動的</div><div class="tnextjs-sub">リクエストごとに描画（Cookie、ヘッダー、検索）</div>', 'purple') +
      K.box('m2', 540, 10, 240, '<div class="tnextjs-hd">60 秒で再検証</div><div class="tnextjs-sub">静的。60 秒より古くなるとバックグラウンドで作り直す</div>', 'green') +
      K.seg('v0', X5(0), 160, X5(70) - X5(0), 'v1: ' + PRICE5.old, 'gray') +
      K.seg('v1', X5(70), 160, X5(130) - X5(70), 'v2: ' + PRICE5.neu, 'green') +
      K.seg('v2', X5(130), 160, X5(150) - X5(130), 'v3', 'green') +
      K.chip('win', X5(0), 122, '← 60 秒の期間 →', 'gray') +
      K.mark('chg', X5(CHANGE5), 150, 70, 'red') + K.chip('chgc', X5(CHANGE5) + 64, 122, '価格 → ' + PRICE5.neu + ' （DB）', 'red') +
      K.axis('ax', 60, 220, 700) +
      [0, 30, 60, 90, 120, 150].map(function (t, i) { return K.tick('tk' + i, X5(t), 228, t + ' s'); }).join('') +
      sim5.out.map(function (r, i) {
        var txt = 't=' + r.t + ' → v' + r.ver + ' ' + (r.data === 'old' ? PRICE5.old : PRICE5.neu) + (r.regen ? ' ↻' : '');
        return K.chip('r' + i, X5(r.t) - 20, 252 + (i % 2) * 36, txt, r.correct ? 'green' : 'amber');
      }).join('') +
      K.note('stale', 440, 330, 340, '期間内は、価格が変わってもキャッシュ済みのページが配信されます。t=70 の訪問者も一度は v1 を受け取り、<b>↻</b> がバックグラウンドで作り直します。', 'amber') +
      K.note('od', 440, 330, 340, '価格が変わった？保存するコードから <b>revalidatePath(\'/prices\')</b> を呼べば、次の訪問者は新しいページを受け取ります。', 'blue') +
      K.moral('moral', '「十分新しい」なら時間ベース、「今すぐ正確に」ならオンデマンドで再検証'),
    steps: K.steps(R5, [
      [[0, 5, 12], 'Next.js はルートを 3 通りのどれかでレンダリングします。<b>ページが何を使っているか</b>とキャッシュ設定から決まります。', 3600],
      [[0, 1, 2, 3], '<b>静的：</b>リクエストに依存するものがないので、HTML は <b>next build</b> で一度だけ作られ、ファイルとして配信されます。', 3600, 'm0'],
      [[5, 6, 7, 8, 9, 10], '<b>動的：</b>Cookie、ヘッダー、検索パラメータを読むとリクエストごとに内容が変わるので、<b>毎回</b>描画します。', 3800, 'm1'],
      [[12, 13, 14, 15, 16, 17, 18, 19], '<b>再検証：</b>ページは静的ですが、<b>60 秒</b>より古くなると作り直されます。t=0 のビルドで旧価格の v1 ができます。', 3800, 'v0'],
      [[13], 't=10 の訪問者は v1 を受け取り、これは正しい内容です。t=30 にデータベースの価格が <b>¥980</b> に下がります。', 3600, 'chgc'],
      [[13], 't=45 ではページはまだ 45 秒しか経っていないので、訪問者には <b>¥1,200</b> が表示されます。これがキャッシュの代償です。', 3600, 'r1'],
      [[16], 't=70 で期間が過ぎました。この訪問者も v1 を受け取り（待ち時間なし）、Next.js はバックグラウンドでページを<b>作り直します</b>。', 4000, 'v1'],
      [[16], 't=75 からは全員が <b>¥980</b> を見ます。t=130 で同じことが起き、v3 を作る間は v2 がもう一度配信されます。', 3600, 'r3'],
      [[21, 22, 24, 25, 26], '古いデータが許されないときは、変更の直後に<b>オンデマンド</b>で再検証します。なお Next.js 15 以降、fetch の結果は明示しない限りキャッシュされません。', 4200, 'od']
    ])
  });

  /* ======================= 6. Forms with Server Actions ======================= */
  var TITLE6 = '米を買う', MAX6 = 80;
  var TASKS6 = ['歯医者を予約', '請求書を送る'];
  if (TITLE6.length < 1 || TITLE6.length > MAX6 || TASKS6.length + 1 !== 3) throw new Error('nx-server-actions: data');
  var CHK6 = ['ログイン済み？', 'タイトルは 1〜80 文字？', 'データベースに保存', "revalidatePath('/tasks')"];
  var R6 = function (a, k) {
    var $ = K.at(a);
    $.on('br t0 t1', true);
    $.on('t2', k >= 6 && k !== 7 || k === 8);
    $.text('btn', k >= 2 && k <= 5 ? '保存中…' : 'タスクを追加');
    $.text('inp', k === 7 ? '""' : TITLE6);
    $.on('act', k >= 1);
    $.on('ep', k === 1);
    $.on('w0', k >= 2);
    $.wtone('w0', k === 7 ? 'tnextjs-bad' : 'tnextjs-ok');
    CHK6.forEach(function (c, i) {
      var done = k === 7 ? i <= 1 : k >= 3 + i;
      $.cls('c' + i, 'tnextjs-good', done && !(k === 7 && i === 1));
      $.cls('c' + i, 'tnextjs-bad', k === 7 && i === 1);
      $.cls('c' + i, 'tnextjs-off', k === 7 && i >= 2);
      $.text('c' + i + 'v', k === 7 && i === 1 ? '✗' : done ? '✓' : '');
    });
    $.on('db d0 d1', k >= 1);
    $.on('d2', k >= 5 && k !== 7 || k === 8);
    $.on('w1', k >= 5 && k !== 7);
    $.on('pk', k === 2);
    $.on('atk', k === 7);
    $.on('rej', k === 7);
    $.on('moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'nx-server-actions', title: 'Server Action を使ったフォーム', pillar: 'データ更新', file: 'app/tasks/actions.ts',
    tag: '<b>Server Action</b> は <b>\'use server\'</b> を付けた async 関数で、フォームから直接呼べます。API ルートは不要ですが、API と同じく<b>認証と検証</b>をします。',
    code: [
      '// app/tasks/actions.ts',
      "'use server';",
      "import { revalidatePath } from 'next/cache';",
      "import { db } from '@/lib/db';",
      "import { getSession } from '@/lib/auth';",
      '',
      'export async function addTask(formData: FormData) {',
      '  const session = await getSession();',
      "  if (!session) throw new Error('Not signed in');",
      '',
      "  const title = String(formData.get('title') ?? '').trim();",
      '  if (title.length < 1 || title.length > 80) return; // reject',
      '',
      '  await db.task.create({',
      '    data: { title, userId: session.userId },',
      '  });',
      "  revalidatePath('/tasks');   // fresh list on next render",
      '}',
      '',
      '// app/tasks/page.tsx · a Server Component',
      "import { addTask } from './actions';",
      '<form action={addTask}>',
      '  <input name="title" required maxLength={80} />',
      '  <SubmitButton />   {/* client: useFormStatus → "Saving…" */}',
      '</form>'
    ].join('\n'),
    html: svg(K.wire('w0', 'M 272 80 L 316 80') + K.wire('w1', 'M 548 150 L 576 150')) +
      I(P + 'br', 20, 20, '<div class="tnextjs-hd">ブラウザ · /tasks</div>' +
        '<div class="field"><i>title</i><b id="' + P + 'inp"></b></div>' +
        '<div class="field"><i>button</i><b id="' + P + 'btn"></b></div>', { w: 250, h: 270, cls: 'card blue hidden' }) +
      TASKS6.concat([TITLE6]).map(function (t, i) { return K.row('t' + i, 32, 150 + i * 34, 226, '☐ ' + esc(t), '', 'blue'); }).join('') +
      K.box('act', 318, 20, 230, '<div class="tnextjs-hd">Server Action · addTask</div>' +
        CHK6.map(function (c, i) { return '<div class="tnextjs-row green" id="' + P + 'c' + i + '"><span>' + esc(c) + '</span><i id="' + P + 'c' + i + 'v"></i></div>'; }).join('<div style="height:5px"></div>'), 'green') +
      I(P + 'db', 578, 20, '<div class="tnextjs-hd">tasks table</div>', { w: 202, h: 166, cls: 'card purple hidden' }) +
      TASKS6.concat([TITLE6]).map(function (t, i) { return K.row('d' + i, 590, 60 + i * 38, 178, esc(t), 'id ' + (i + 1), 'purple'); }).join('') +
      K.chip('pk', 286, 112, 'POST · title=' + TITLE6, 'amber') +
      K.note('ep', 318, 236, 462, 'Next.js は Action に隠れた <b>POST エンドポイント</b>を用意します。フォームはそこへ送信し、JavaScript の読み込み前でも動きます。', 'green') +
      K.note('atk', 318, 236, 462, '誰かがフォームを使わず、<b>空のタイトル</b>で POST をエンドポイントに直接送ります。', 'red') +
      K.chip('rej', 318, 316, 'サーバーで拒否 · データベースは変更なし', 'red') +
      K.moral('moral', 'Server Action は公開エンドポイント：中で認証と検証を行う'),
    steps: K.steps(R6, [
      [[19, 20, 21, 22, 23, 24], 'タスクページは普通の <b>form</b> を持つ Server Component です。その <b>action</b> は URL ではなく関数です。', 3600, 'br'],
      [[0, 1, 6], "<b>'use server'</b> で addTask は <b>Server Action</b> になります。ブラウザから呼ばれても、必ずサーバーで動きます。", 3800, 'ep'],
      [[21, 23], 'Aiko が「米を買う」と入力して送信します。フォームは <b>FormData</b> を送り、ボタンは useFormStatus で<b>保存中…</b>と表示します。', 3800, 'pk'],
      [[7, 8], '最初の防御線：<b>セッション</b>はあるか？Action はリクエストを送れる人なら誰でも呼べます。', 3400, 'c0'],
      [[10, 11], '次にサーバーで<b>検証</b>します。HTML の maxLength はユーザーの助けになりますが、セキュリティではありません。', 3400, 'c1'],
      [[13, 14, 15], 'Action はデータベースに直接書き込みます。API ルートも fetch のコードも JSON の解析も不要です。', 3400, 'd2'],
      [[16], '<b>revalidatePath(\'/tasks\')</b> で一覧が古いことを Next.js に伝え、新しいタスク付きでページを再描画します。', 3800, 't2'],
      [[11], '空のタイトルの直接 POST はチェックで弾かれ、何も保存されません。チェックがなければ保存されていました。', 3800, 'rej'],
      [[6, 7, 8, 9, 10, 11], 'Server Action は多くの配管作業を省きますが、1 つ 1 つが公開エンドポイントです。誰が呼び、何を送ったかを確認します。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'nx-data-fetching': {
      facts: [['async な Server Component', 'async で宣言し、サーバーで描画しながらデータを await するコンポーネント'], ['ウォーターフォール', '同時に実行できるのに、1 つずつ順番に実行されるリクエスト'],
        ['Promise.all', '複数の Promise を始めて、すべて終わるまで待つ'], ['React の cache()', '1 回のサーバーレンダリングの間、関数の結果をメモ化し、繰り返しの呼び出しで結果を共有する']],
      pitfalls: ['独立した呼び出しを 1 つずつ await する。ページはいちばん遅いものではなく合計を待ちます。',
        'Server Component から自分の Route Handler を呼ぶ。データ取得の関数を直接呼べます。',
        'Promise.all は 1 つ失敗すると全体が失敗します。一部のデータでもよいときは Promise.allSettled を使います。'],
      uses: ['ユーザー、請求、利用状況のデータをまとめるダッシュボード。', '商品、在庫、価格を別々のサービスから読む商品ページ。'],
      interview: [{ q: 'Server Component でデータのウォーターフォールを避けるには？', a: '独立したリクエストを同時に始め（Promise.all、または先に Promise を作って後で await）、遅い部分は Suspense でストリーミングします。' },
        { q: 'getUser() をレイアウトとページの両方で呼んでよいのはなぜ？', a: 'React の cache で包んでいれば（または同一の fetch なら）、1 回のレンダリング内の繰り返し呼び出しは 1 回のリクエストにまとめられるからです。' }]
    },
    'nx-caching': {
      facts: [['静的レンダリング', 'ビルド時（または再検証後）に作り、全訪問者に使い回す HTML'], ['動的レンダリング', 'リクエストごとに描画する HTML。例：Cookie やヘッダーを読むとき'],
        ['revalidate', 'キャッシュされたページや fetch を、バックグラウンドで作り直すまでの秒数'], ['revalidatePath / revalidateTag', 'データが変わった直後に、キャッシュをオンデマンドで古いものとして扱う']],
      pitfalls: ['fetch はキャッシュされると思い込む。Next.js 15 以降は、cache か next.revalidate を指定しない限りキャッシュされません。',
        'タイマーが切れた瞬間に再検証ページが更新されると期待する。期間後の最初の訪問者は古いページを受け取ります。',
        '個人データ（カート、アカウント）を共有の静的ページにキャッシュする。'],
      uses: ['ブログやドキュメントのページ：静的。', '価格表やランキング：数分ごとの再検証と、変更時のオンデマンド再検証。', 'カートやアカウントのページ：動的。'],
      interview: [{ q: 'export const revalidate = 60 は何をする？', a: 'ルートを静的にしつつ、そのページの前回ビルドから 60 秒以上経ってリクエストが来たら、バックグラウンドで作り直せるようにします。' },
        { q: '時間ベースとオンデマンドの再検証、どちらを使う？', a: 'データが変わる瞬間がわかるなら（CMS の公開、管理画面の編集）オンデマンド。時間ベースは保険として、またはフックできないシステムから変更が来るときに使います。' }]
    },
    'nx-server-actions': {
      facts: [["'use server'", 'サーバーだけで動き、フォームや Client Component から呼べる関数の印'], ['FormData', '送信されたフォームの項目を持つブラウザのオブジェクト'],
        ['useFormStatus', 'フォーム内の Client Component 用の React フック。送信中は pending を返す'], ['useActionState', 'Action の結果（例：検証エラー）を保持する React フック']],
      pitfalls: ['クライアントを信用する：Action はどんなデータでも呼べます。サーバーで全項目を検証します。',
        '「ボタンは管理者にしか見えないから」と認証チェックを省く。', 'revalidatePath や revalidateTag を忘れ、保存後も古いデータが表示され続ける。'],
      uses: ['管理画面の作成・更新・削除フォーム。', 'Client Component からの「いいね」「カートに追加」「完了にする」などの小さな更新。'],
      interview: [{ q: 'サーバーで動くから Server Action は安全ですか？', a: 'いいえ。POST エンドポイントとして公開されています。ほかの API と同じく、ユーザーの認証、操作の認可、入力の検証が必要です。' },
        { q: 'Server Action の検証エラーを表示するには？', a: 'Action からエラーオブジェクトを返し、Client Component の useActionState で読みます。またはメッセージ付きでリダイレクトします。' }]
    }
  });
})();
