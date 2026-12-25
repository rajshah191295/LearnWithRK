/* API Design track: Real-world lessons (level 'pro'): designing with a client team (Japan), a breaking-change
 * incident, and an API review checklist. Built with the TAPI builder from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`. Ids and classes start with tapidesign-.
 * Sakura Mart, Hikari Books and every person and figure here are fictional. Practices described for Japanese
 * client projects are common habits, not rules. */
(function () {
  'use strict';
  var T = window.TAPI;
  var S = [];
  var merge = function () { var o = {}; [].slice.call(arguments).forEach(function (x) { Object.assign(o, x); }); return o; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* ======================= 1. Designing with a client team ======================= */
  (function () {
    var B = T.lesson('tapidesign-cs-');
    var CONV = [['フィールド名', 'camelCase'], ['エラー', 'RFC 9457'], ['日時', 'ISO 8601 +09:00'], ['ページング', 'cursor ≤ 100'], ['認証', 'bearer token']];
    var QA = [['Q1', 'ポイントはリアルタイム？', 'はい、< 1 秒'], ['Q2', '1 注文の最大商品数は？', '50'], ['Q3', 'このフェーズで返金は？', 'フェーズ 2']];
    var REV = [['0.9', '04-03', 'レビュー用ドラフト'], ['1.0', '04-10', '承認済み'], ['1.1', '05-08', '+ pointsExpireAt']];
    var WEEKS_SAVED = 3;
    if (CONV.length !== 5 || QA.length !== 3 || REV.length !== 3) throw new Error('client-team-spec: data');
    var conv = CONV.map(function (c, k) { return '<div class="tapidesign-cs-li">' + B.sp('ck' + k, '○', 'off') + ' <span>' + c[0] + '</span><b>' + c[1] + '</b></div>'; }).join('');
    var ticks = function (n) { var o = {}, t = {}; CONV.forEach(function (c, k) { o['ck' + k] = k < n ? '' : 'off'; t['ck' + k] = k < n ? '✓' : '○'; }); return { tone: o, text: t }; };
    var qa = QA.map(function (q, k) { return '<div class="tapidesign-cs-qa"><b>' + q[0] + '</b><span>' + q[1] + '</span>' + B.sp('qa' + k, '未回答', 'amber') + '</div>'; }).join('');
    var answers = function (n) { var o = {}, t = {}; QA.forEach(function (q, k) { o['qa' + k] = k < n ? 'green' : 'amber'; t['qa' + k] = k < n ? q[2] : '未回答'; }); return { tone: o, text: t }; };
    var rev = function (n) { return REV.slice(0, n).map(function (r) { return 'v' + r[0] + ' · ' + r[1] + ' · ' + r[2]; }).join('\n'); };
    var t0 = ticks(0), t5 = ticks(5), a0 = answers(0), a3 = answers(3);

    S.push(B.scene({
      level: 'pro', id: 'client-team-spec', title: 'クライアントチームと API を設計する', pillar: '実践', file: 'openapi.yaml', lang: 'yaml',
      tag: 'コードの<b>前に</b>契約を合意します。OpenAPI という一つのソース、そこから生成してレビュー・承認に使う仕様書、Q&amp;A ログ、そしてモックサーバーです。',
      code: [
        '# openapi.yaml = source of the 仕様書',
        'openapi: 3.1.0',
        'info:',
        '  title: Sakura Mart Points API',
        '  version: 1.1.0',
        '# agreed conventions (v1.0)',
        '#  fields   camelCase',
        '#  errors   RFC 9457 problem+json',
        '#  times    ISO 8601, +09:00',
        '#  dates    2026-04-01 (no time)',
        '#  paging   cursor, limit <= 100',
        '#  auth     bearer token',
        '# 改訂履歴 revision history',
        '#  0.9  2026-04-03  draft for review',
        '#  1.0  2026-04-10  approved',
        '#  1.1  2026-05-08  + pointsExpireAt',
        '# 質疑応答表 Q&A log',
        '#  Q1 points real-time? -> yes',
        '#  Q2 items per order?  -> max 50',
        '#  Q3 refunds?          -> phase 2'
      ],
      html: LL.svg(B.wire('w1', 'M 370 56 L 418 56')) +
        B.it('cl', 20, 24, '<b>Sakura Mart</b><small>クライアント · アプリチーム</small>', { w: 180, cls: 'card tapidesign-actor', tone: 'blue' }) +
        B.it('src', 230, 24, '<div class="hd">openapi.yaml</div><small>唯一のソース</small>', { w: 140, cls: 'card tapidesign-cs-c', tone: 'purple' }) +
        B.it('doc', 420, 24, '<div class="hd">API仕様書</div>' + B.sp('dv', 'v0.9 · ドラフト'), { w: 170, cls: 'card tapidesign-cs-c', tone: 'gray' }) +
        B.it('vd', 610, 24, '<b>自社チーム</b><small>ベンダー · バックエンド</small>', { w: 170, cls: 'card tapidesign-actor', tone: 'purple' }) +
        B.it('conv', 20, 120, '<div class="hd">規約</div>' + conv, { w: 270, cls: 'card', tone: 'green' }) +
        B.it('qa', 310, 120, '<div class="hd">質疑応答表 · Q&amp;A ログ</div>' + qa, { w: 470, cls: 'card', tone: 'amber' }) +
        B.it('rev', 310, 120, '<div class="hd">改訂履歴</div>' + B.sp('rvt', '–'), { w: 470, cls: 'card tapidesign-cs-rev', tone: 'purple' }) +
        B.it('mock', 20, 120, '<div class="hd">モックサーバー</div>' + B.sp('mkt', '–'), { w: 270, cls: 'card tapidesign-cs-rev', tone: 'blue' }) +
        B.it('note', 20, 296, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '紙の上で合意し、並行して作る'),
      steps: [
        { line: [0], say: '東京の小売業者 Sakura Mart が、アプリ用のポイント API の開発を私たちのチームに依頼します。先方のチームは、コードより先にレビュー済みの <b>API仕様書</b>を期待しています。',
          only: 'cl vd note', tone: merge(t0.tone, a0.tone, { note: 'gray' }), text: merge(t0.text, a0.text, { nt: '日本のクライアント案件の多くでは、設計書が段階ごとにレビュー・承認され、後で検収時に確認されます。それを前提に計画しましょう。' }) },
        { line: [0, 1, 2, 3, 4], say: '<b>openapi.yaml</b> を唯一のソースとして保ち、クライアントが読む文書（Excel や Word が多い）はそこから<b>生成</b>します。',
          show: 'src doc', wires: 'w1', tone: { doc: 'gray', note: 'purple' }, text: { dv: 'v0.9 · ドラフト', nt: '手作業で編集したスプレッドシートはコードと食い違っていきます。文書を生成すれば、<b>レビュー用の版</b>と契約が常に同一になります。' },
          send: [['src', 'doc', '生成']] },
        { line: [5, 6, 7, 10, 11], say: '最初の打ち合わせでは、エンドポイントではなく<b>規約</b>を合意します。命名、エラー形式、ページネーション、認証を、API 全体で一度だけ決めます。',
          show: 'conv', tone: merge(ticks(5).tone, { note: 'green' }), text: merge(ticks(5).text, { nt: 'スタイルを早めに決めておけば、同じ議論がエンドポイントごとに蒸し返されず、クライアントのレビュアーも何を確認すべきかがわかります。' }) },
        { line: [8, 9], say: '時刻には注意が必要です。時刻は<b>オフセット付きの ISO 8601</b>（日本時間なら +09:00）で送り、締め日のような業務日付は単なる日付で送ります。',
          tone: merge(t5.tone, { ck2: 'hl', note: 'blue' }), text: merge(t5.text, { nt: '<b>2026-04-01T09:00:00+09:00</b> は瞬間、<b>2026-04-01</b> はカレンダー上の日です。これらを混同すると、UTC の深夜 0 時に「1 日ずれる」バグが起きます。' }) },
        { line: [16, 17, 18, 19], say: '質問は番号・担当者・回答を付けて <b>Q&amp;A ログ</b>（質疑応答表）に記録し、後から決定を追跡できるようにします。',
          show: 'qa', tone: merge(t5.tone, a0.tone, { note: 'amber' }), text: merge(t5.text, a0.text, { nt: '未解決の質問にはすべて<b>期限</b>を付けます。回答の遅れは、スケジュールが遅れる最もよくある原因です。' }) },
        { line: [17, 18, 19], say: '回答が届きました。ポイントはリアルタイム、1 注文は最大 50 商品、返金は<b>フェーズ 2</b> へ。回答ごとに仕様を更新します。',
          tone: merge(t5.tone, a3.tone, { note: 'green' }), text: merge(t5.text, a3.text, { nt: '「今回は対象外」も一つの回答です。書き残しておけば、検収時に双方を守れます。' }) },
        { line: [12, 13, 14], say: 'レビュー会議：指摘を修正し、バージョン <b>1.0</b> が承認されました。改訂履歴には、誰がいつ何を変えたかが記録されます。',
          hide: 'qa', show: 'rev', tone: merge(t5.tone, { doc: 'green glow', note: 'purple' }), text: merge(t5.text, { dv: 'v1.0 · 承認済み ✓', rvt: rev(2), nt: '承認は<b>ベースライン</b>です。以後の変更は記憶ではなく、これと比較します。' }), flash: 'doc' },
        { line: [1, 2], say: '同じファイルから<b>モックサーバー</b>を起動します。私たちが本物のバックエンドを作る間に、Sakura Mart のアプリチームはそれを相手に画面を作ります。',
          hide: 'conv', show: 'mock', tone: { doc: 'green', note: 'blue' }, text: { mkt: '仕様に書かれた例のレスポンス\nアプリチームは私たちを待たず今すぐ着手', nt: '並行して作ることで、ここでは約 <b>' + WEEKS_SAVED + ' 週間</b>短縮でき、クライアントは修正コストが低いうちに設計上の問題を見つけられます。' },
          send: [['src', 'mock', 'mock'], ['mock', 'cl', 'JSON', 'ok', 600]] },
        { line: [15], say: '5 月、クライアントがポイントに有効期限を付けたいと依頼してきます。これは<b>追加的</b>な変更なので v1.1 になります。新しいフィールド、新しい改訂行、再生成した文書です。',
          tone: { doc: 'green', note: 'green' }, text: { dv: 'v1.1 · 承認済み ✓', rvt: rev(3), nt: '小さく、記録された、追加的な変更が信頼を保ちます。破壊的変更なら、新しいバージョンと移行計画が必要です。' }, flash: 'dv' },
        { line: [0, 14], say: 'クライアント自身のレビュープロセスで合意した明確な契約があれば、両チームとも予想外のことなく素早く進めます。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. A breaking-change incident ======================= */
  (function () {
    var B = T.lesson('tapidesign-bc-');
    var USERS = 120000, OLD_SHARE = 0.38;
    var AFFECTED = Math.round(USERS * OLD_SHARE);
    var TL = [['10:00', 'API 2.8 をデプロイ'], ['10:05', '旧アプリがクラッシュ'], ['10:40', '問い合わせ急増'], ['10:52', '2.7 へロールバック'], ['11:10', '復旧完了']];
    var mins = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
    var OUTAGE = mins(TL[3][0]) - mins(TL[0][0]);
    var CRASH = [0.2, 0.2, 37.5, 38.1, 37.9, 0.3];        /* % of order-history views that crash, by 10-minute slot */
    if (AFFECTED !== 45600 || OUTAGE !== 52 || CRASH.length !== 6) throw new Error('breaking-change-incident: data');
    var tl = TL.map(function (e, k) { return B.it('e' + k, 20, 24 + k * 46, '<b>' + e[0] + '</b> ' + e[1], { w: 240, cls: 'tapidesign-ep tapidesign-bc-e', tone: 'gray' }); }).join('');
    var bars = CRASH.map(function (v, k) { return '<i id="@k' + k + '"></i>'; }).join('');
    var crash = function (n) { var o = {}; CRASH.forEach(function (v, k) { o['k' + k] = { height: (k < n ? Math.max(2, v * 2) : 0) + 'px' }; }); return o; };
    var ev = function (n, extra) { var o = {}; TL.forEach(function (e, k) { o['e' + k] = k < n ? 'gray' : 'gray'; }); return Object.assign(o, extra || {}); };
    var shown = function (n) { return TL.slice(0, n).map(function (e, k) { return 'e' + k; }).join(' '); };

    S.push(B.scene({
      level: 'pro', id: 'breaking-change-incident', title: '破壊的変更による障害', pillar: '実践', file: 'pr-812.js', lang: 'javascript',
      tag: 'たった一語の名前変更で、アプリの ' + Math.round(OLD_SHARE * 100) + '% が壊れましたが、サーバーのグラフはすべて緑のままでした。対策はプロセスです：拡張し、移行し、縮小し、そして CI で契約をテストします。',
      code: [
        '// PR #812 "cleanup: clearer names"',
        '// GET /orders response',
        '- total: 4800,',
        '+ totalAmount: 4800,',
        '',
        '// app 5.1 (still on 38% of phones)',
        'const label = yen(order.total);',
        '// yen(undefined) -> TypeError',
        '',
        '// the fix: expand, migrate, contract',
        '{ total: 4800,        // deprecated',
        '  totalAmount: 4800 } // new',
        '// CI: OpenAPI diff, fail on breaking',
        '// CI: consumer contract tests',
        '//     for every supported app'
      ],
      html: tl +
        B.it('diff', 290, 24, B.sp('dft', '–'), { w: 260, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('api', 570, 24, '<div class="hd">API ダッシュボード</div><div class="field"><i>2xx 率</i><b>99.9%</b></div><div class="field"><i>p95</i><b>180 ms</b></div>', { w: 210, cls: 'card', tone: 'green' }) +
        B.it('app', 570, 150, '<div class="hd">アプリのクラッシュ報告</div><div class="tapidesign-bc-ch">' + bars + '</div>', { w: 210, cls: 'card', tone: 'red' }) +
        B.it('mix', 290, 150, '<div class="hd">利用中のアプリバージョン</div><div class="tapidesign-bc-mix"><i style="width:' + (100 - OLD_SHARE * 100) + '%">5.2+ · ' + (100 - OLD_SHARE * 100) + '%</i><i style="width:' + OLD_SHARE * 100 + '%">≤ 5.1 · ' + OLD_SHARE * 100 + '%</i></div>', { w: 260, cls: 'card', tone: 'gray' }) +
        B.it('note', 20, 290, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, 'その場で名前を変えない：拡張し、移行し、それから縮小する'),
      steps: [
        { line: [0, 1, 2, 3], say: 'Hikari Books のバックエンドチームがフィールド名を整理します。PR #812 は <code>total</code> を <code>totalAmount</code> に変更します。レビューでは無害な整理に見えます。',
          only: 'diff', text: { dft: 'GET /orders/42  →\n- "total": 4800,\n+ "totalAmount": 4800,' }, tone: { diff: 'amber' }, css: crash(0) },
        { line: [3], say: '<b>10:00</b>：API 2.8 が公開されます。テストは通り、レイテンシも問題なく、サーバーのダッシュボードは緑です。',
          show: 'e0 api', tone: ev(1, { e0: 'blue' }), css: crash(0) },
        { line: [5, 6, 7], say: '<b>10:05</b>：まだアプリ 5.1 を使っている端末で、注文画面がクラッシュします。その旧バージョンはアクティブな端末の <b>' + OLD_SHARE * 100 + '%</b> に残っています。',
          show: 'e1 app mix', tone: ev(2, { e0: 'blue', e1: 'red', mix: 'red' }), css: crash(4), flash: 'e1' },
        { line: [6, 7], say: 'それでも API ダッシュボードは緑のままです。すべてのレスポンスが正しい <b>200</b> だからです。失敗はクライアントの内部で起きており、サーバーの監視からは見えません。',
          show: 'note', tone: ev(2, { e0: 'blue', e1: 'red', mix: 'red', api: 'green glow', note: 'red' }), css: crash(4),
          text: { nt: '破壊的変更は、形が間違った<b>成功</b>レスポンスであることが多いです。サーバーのステータスコードだけでなく、アプリバージョン別のクラッシュ率やエラーを監視しましょう。' } },
        { line: [0], say: '<b>10:40</b>：サポートへの問い合わせが急増します。オンコール担当がクラッシュの急増をデプロイ時刻と結び付けます。<b>10:52</b>：2.7 へロールバック。',
          show: 'e2 e3', tone: ev(4, { e0: 'blue', e1: 'red', e2: 'amber', e3: 'green', mix: 'red', api: 'green', note: 'amber' }), css: crash(5),
          text: { nt: 'まずロールバック、調査はその後。素早く、練習済みの<b>ロールバック</b>手順があったので、障害は ' + OUTAGE + ' 分で済みました。' } },
        { line: [0], say: '<b>11:10</b>：クラッシュ率が正常に戻ります。影響：約 <b>' + comma(AFFECTED) + '</b> 人のユーザーが注文を開けない状態が ' + OUTAGE + ' 分で済みました。',
          show: 'e4', tone: ev(5, { e0: 'blue', e1: 'red', e2: 'amber', e3: 'green', e4: 'green', mix: 'red', api: 'green', note: 'gray' }), css: crash(6),
          text: { nt: USERS.toLocaleString('en-US') + ' アクティブユーザー × ' + OLD_SHARE * 100 + '%（旧バージョン）= <b>' + comma(AFFECTED) + '</b> 人が影響を受けました。こうした数字は、責任追及ではなくポストモーテムに書きます。' } },
        { line: [12, 13, 14], say: 'ブレームレスなポストモーテム：エンジニアはプロセスが許すことをしただけです。名前変更が契約を<b>壊す</b>ことを、CI の何も検知できませんでした。',
          tone: { note: 'purple' }, text: { nt: '根本原因：自動の<b>破壊的変更チェック</b>がなく、アプリの視点からのテストもなかったこと。人ではなく仕組みを直します。' } },
        { line: [9, 10, 11], say: '安全な方法：<b>拡張</b>（両方のフィールドを送る）、<b>移行</b>（アプリが totalAmount に移る）、<b>縮小</b>（古いアプリがなくなったら total を削除）。',
          hide: 'app', tone: { diff: 'green', mix: 'gray', note: 'green' }, text: { dft: 'GET /orders/42  →\n  "total": 4800,       deprecated\n+ "totalAmount": 4800,', nt: '削除は、サポート対象のアプリがもう <b>total</b> を読まないとデータで確認できるまで待ちます。たとえば最低アプリバージョンを強制した後です。' } },
        { line: [12, 13, 14], say: 'CI はいま、OpenAPI ファイルをリリース版と差分比較し、サポート対象の全アプリバージョンについて<b>コンシューマーのコントラクトテスト</b>を実行します。PR #812 は失敗するはずです。',
          tone: { note: 'blue' }, text: { nt: '安価な 2 つのガード：フィールドの削除や名前変更で失敗する <b>OpenAPI 差分</b>チェックと、各アプリバージョンが期待する内容を再現するテストです。' } },
        { line: [9, 12], say: '古いクライアントは思ったより長く生き残ります。契約は追加によってのみ変更し、それを CI に証明させましょう。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. API review checklist ======================= */
  (function () {
    var B = T.lesson('tapidesign-ar-');
    var CHECK = ['命名と URL', 'メソッドと冪等性', 'ステータスコードとエラー', 'データ形状', 'ページネーション', '認証とスコープ', 'レート制限', '互換性', 'ドキュメントと例'];
    var BEFORE = [0, 0, 0, 0, 0, 0, 0, 1, 0];
    var passB = BEFORE.reduce(function (s, v) { return s + v; }, 0);
    if (CHECK.length !== 9 || passB !== 1) throw new Error('api-review-checklist: data');
    var rows = CHECK.map(function (c, k) { return '<div class="tapidesign-ar-li">' + B.sp('m' + k, '·', 'gray') + '<span>' + c + '</span></div>'; }).join('');
    /* state after reviewing items < n; fixed = items already fixed */
    var st = function (n, fixed) {
      var tone = {}, text = {};
      CHECK.forEach(function (c, k) {
        if (fixed.indexOf(k) >= 0) { tone['m' + k] = 'green'; text['m' + k] = '✓'; }
        else if (k < n) { tone['m' + k] = BEFORE[k] ? 'green' : 'red'; text['m' + k] = BEFORE[k] ? '✓' : '✕'; }
        else { tone['m' + k] = 'gray'; text['m' + k] = '·'; }
      });
      var pass = CHECK.filter(function (c, k) { return text['m' + k] === '✓'; }).length;
      text.sc = pass + ' / ' + CHECK.length;
      return { tone: tone, text: text, pass: pass };
    };
    var ALL = []; for (var i = 0; i < CHECK.length; i++) ALL.push(i);
    var s1 = st(2, []), s2 = st(4, []), s3 = st(5, []), s4 = st(7, []), s5 = st(9, []), s6 = st(9, ALL);
    if (s5.pass !== passB || s6.pass !== 9) throw new Error('api-review-checklist: score');
    var PROP = 'POST /getCustomerPoints\n{ "customer_id": 9 }\n→ 200 { "Points": "1,200",\n        "err": null }\nGET /pointHistory?page=3';

    S.push(B.scene({
      level: 'pro', id: 'api-review-checklist', title: 'API レビューチェックリスト', pillar: '実践', file: 'review.yaml', lang: 'yaml',
      tag: '短く共有された<b>チェックリスト</b>があれば、API レビューは好みの問題から再現可能なチェックに変わります。実際の提案をチェックリストに通し、不合格の箇所を直しましょう。',
      code: [
        '# proposal (PR #640)',
        'POST /getCustomerPoints',
        '{ "customer_id": 9 }',
        '-> 200 { "Points": "1,200", "err": null }',
        'GET /pointHistory?page=3',
        '',
        '# after review',
        'GET /customers/{customerId}/points',
        '-> 200 { "balance": 1200,',
        '         "expiresAt": "2026-12-31" }',
        '-> 404 problem+json  # not yours',
        'GET /customers/{customerId}/point-events',
        '    ?limit=50&cursor=...',
        'security: [ { bearer: [points:read] } ]',
        '# 429 + Retry-After documented',
        '# examples for every response'
      ],
      html: B.it('prop', 20, 24, '<span class="h">提案 · PR #640</span>' + PROP, { w: 330, cls: 'tapidesign-msg', tone: 'gray' }) +
        B.it('fix', 20, 160, '<span class="h">レビュー後</span>' + B.sp('fxt', '–'), { w: 330, cls: 'tapidesign-msg', tone: 'green' }) +
        B.it('list', 370, 24, '<div class="hd">レビューチェックリスト · スコア ' + B.sp('sc', '0 / 9') + '</div>' + rows, { w: 410, cls: 'card', tone: 'purple' }) +
        B.it('note', 20, 318, B.sp('nt', '–'), { w: 760, cls: 'tapidesign-note', tone: 'gray' }) +
        B.moral('moral', 392, '同じチェックリストを、すべてのエンドポイントに、リリース前に'),
      steps: [
        { line: [0, 1, 2, 3, 4], say: 'チームメイトが Sakura Mart のポイント機能用に 2 つのエンドポイントを提案します。チームは新しいエンドポイントをすべて<b>同じ 9 つの質問</b>でレビューします。',
          only: 'prop list', tone: st(0, []).tone, text: st(0, []).text },
        { line: [1, 7], say: '<b>命名</b>と<b>メソッド</b>が不合格：パスに動詞があり、読み取りに POST を使っています。ポイントの読み取りは、リソースに対する安全な GET です。',
          show: 'fix note', tone: merge(s1.tone, { note: 'red' }), text: merge(s1.text, { fxt: 'GET /customers/{customerId}/points', nt: 'GET はキャッシュもリトライもできます。読み取りに POST を使うと安全であることが隠れ、その両方ができなくなります。' }) },
        { line: [3, 8, 9, 10], say: '<b>エラー</b>が 200 のボディに隠れ、<b>形</b>も不合格です：PascalCase、数値なのに書式化された文字列。両方を直します。',
          tone: merge(s2.tone, { note: 'red' }), text: merge(s2.text, { fxt: 'GET /customers/{customerId}/points\n→ 200 { "balance": 1200,\n         "expiresAt": "2026-12-31" }\n→ 404 problem+json', nt: '本来のステータスコードと problem+json。残高は他のすべてのエンドポイントと同じく camelCase の整数です。' }) },
        { line: [4, 11, 12], say: '<b>ページネーション</b>：ポイント履歴は増え続け、新しいイベントが絶えず届くため、ページ番号ではスキップや重複が起きます。カーソルを使いましょう。',
          tone: merge(s3.tone, { note: 'amber' }), text: merge(s3.text, { fxt: 'GET /customers/{customerId}/points\nGET /customers/{customerId}/point-events\n    ?limit=50&cursor=…', nt: '履歴の一覧は、(createdAt, id) でソートするカーソル方式ページネーションの典型例です。' }) },
        { line: [13], say: '<b>認証</b>が最も深刻な不合格です：有効なトークンなら誰でも任意の顧客を読めてしまいます。<b>スコープ</b>を必須にし、顧客が呼び出し元に属しているか確認します。',
          tone: merge(s4.tone, { note: 'red', m5: 'red glow' }), text: merge(s4.text, { nt: 'URL の id を変えても、他人のポイントが見えてはいけません。<b>404</b>（または 403）を返してログに残します。これがオブジェクトレベル認可の不備です。' }) },
        { line: [14], say: '<b>レート制限</b>：なし。<b>互換性</b>：合格、どちらも新しいエンドポイントです。<b>ドキュメント</b>：まだ例がありません。',
          tone: merge(s5.tone, { note: 'amber' }), text: merge(s5.text, { nt: '合格は <b>' + passB + ' / 9</b> 項目だけです。最初のドラフトとしては普通のことで、チェックリストなら数分で抜けが見えます。' }) },
        { line: [7, 8, 9, 10, 11, 12, 13, 14, 15], say: '1 回の修正で 9 つのチェックすべてに合格しました。OpenAPI ファイルには、スコープ、制限、そしてすべてのレスポンスの例が揃いました。',
          tone: merge(s6.tone, { note: 'green', list: 'purple glow' }), text: merge(s6.text, { fxt: 'GET /customers/{customerId}/points\nGET /customers/{customerId}/point-events\nsecurity: bearer [points:read]\n429 + Retry-After · examples ✓', nt: 'スコアは <b>9 / 9</b>。レビューはコードより前に、<b>仕様</b>の段階で行いました。API を変更するのに最もコストが低いタイミングです。' }) },
        { line: [0, 6], say: 'チェックリストは短く保ち、プルリクエストのテンプレートに入れ、機械的な部分はリンターに自動でチェックさせましょう。',
          tone: merge(s6.tone, { note: 'blue', list: 'purple' }), text: merge(s6.text, { nt: 'リンターは命名、ステータスコード、エラースキーマをチェックできます。人はレビューの時間を<b>意味</b>に使います：これはクライアントにとって正しいリソースか？' }) },
        { line: [6, 7], say: 'チェックリストは判断の代わりにはなりません。判断が難しい問題に使われるようにするものです。',
          show: 'moral', hide: 'note', wait: 3600 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-team-spec': {
      facts: [
        ['API仕様書', 'API の仕様書。日本のクライアントは基本設計・詳細設計とあわせてレビューすることが多い'],
        ['唯一のソース', 'OpenAPI をソースとして保ち、レビュー用の文書を生成すれば、両者が食い違うことはありません'],
        ['質疑応答表', 'Q&amp;A ログ：担当者、期限、回答付きの番号付き質問'],
        ['改訂履歴', '改訂履歴：バージョン、日付、変更内容、作成者を文書自体に記載'],
        ['モックサーバー', '仕様の例のレスポンスを返し、クライアントが早く開発を始められるようにする']
      ],
      pitfalls: [
        '規約を合意する前にエンドポイント一覧を送り、レビューのたびに命名やエラー形式の議論が再燃する。',
        '手作業で編集するスプレッドシートだけに仕様を置き、実際の API と食い違っていく。',
        '質問にチャットだけで回答し、検収時に追跡できるものが何も残らない。',
        'オフセットのないローカル時刻とカレンダー日付を同じ種類のフィールドで混在させる。'
      ],
      uses: [
        '正式なレビューと承認のステップがある、日本のクライアント向け受託開発。',
        'フロントエンドとバックエンドを別々の会社が作る、複数チームのプロジェクト全般。',
        '承認後の変更依頼：承認済みのベースライン版と比較する。'
      ],
      interview: [
        { q: 'Word や Excel の API 仕様書をコードと同期させるにはどうしますか？', a: 'OpenAPI を信頼できる唯一の情報源とし、レビューのたびにそこから文書を生成し、両方を一緒にバージョン管理し、CI で稼働中の API を OpenAPI ファイルと照合します。' },
        { q: 'エンドポイントより先に規約を合意するのはなぜですか？', a: '規約（命名、エラー、日付、ページネーション、認証）はどこにでも適用されるからです。一度決めておけば各エンドポイントのレビューは短く済み、API の一貫性も保てます。' }
      ]
    },
    'breaking-change-incident': {
      facts: [
        ['破壊的変更', '既存のクライアントが失敗したり誤読したりする変更：名前変更、削除、型の変更'],
        ['拡張 / 縮小', '古い形の隣に新しい形を追加し、クライアントを移行させ、古い形は最後に削除する'],
        ['コントラクトテスト', '各コンシューマーが期待するものを API がまだ返しているかを確認するテスト'],
        ['OpenAPI 差分', '仕様を比較し、破壊的な差分があれば失敗させる CI ステップ'],
        ['ブレームレスなポストモーテム', 'タイムライン、影響、仕組みにある根本原因、担当者付きのフォローアップアクション']
      ],
      pitfalls: [
        'サーバーのメトリクスだけで変更を判断する：クライアントは正しい 200 で失敗しているかもしれない。',
        '誰もがすぐにアプリを更新すると思い込む。',
        'マイナーリリースでスタイルのためにフィールド名を変える。',
        'ポストモーテムで特定の人を根本原因として名指しする。'
      ],
      uses: [
        '古いアプリバージョンが長くインストールされたままになるモバイルのバックエンド。',
        '自分では更新できないコンシューマーを持つ公開 API。',
        'API リポジトリ向けのリリースチェックリストや CI ゲートの設計。'
      ],
      interview: [
        { q: 'レスポンスのフィールド名を安全に変更するにはどうしますか？', a: '新しいフィールドを追加して古いフィールドも送り続け、古い方をドキュメントとヘッダーで非推奨とし、クライアントを移行させ、まだ依存している利用者を計測し、利用がなくなるか新しいバージョンに移ってから削除します。' },
        { q: 'なぜ監視はこの障害を見逃したのですか？', a: 'API は正しい 200 レスポンスを返していたからです。失敗は新しい形をパースするクライアント側で起きていたため、アプリバージョン別に分けたクライアント側のクラッシュ・エラー監視でしか見えませんでした。' }
      ]
    },
    'api-review-checklist': {
      facts: [
        ['命名とメソッド', 'パスには名詞、標準のメソッド、可能な限り安全かつ冪等に'],
        ['エラーとステータス', '正しいステータスコードと、一つの problem details 形式'],
        ['形とページネーション', 'フィールド、id、日付、金額の共通規約。増え続ける一覧にはカーソル方式ページネーション'],
        ['セキュリティ', '認証、スコープ、そして URL のすべての id に対するオブジェクトレベルのチェック'],
        ['運用性', 'レート制限、書き込みの冪等キー、互換性、仕様内の例']
      ],
      pitfalls: [
        '変更がすでに高くつく段階で、契約ではなくコードをレビューする。',
        '誰も読まない 60 項目のチェックリスト。本当にクライアントを壊すものだけに絞る。',
        'トークンが有効だからとオブジェクトレベル認可のチェックを省く。',
        'スタイルの指摘と契約の問題を同じ重みで扱う。'
      ],
      uses: [
        'OpenAPI ファイルへのすべての変更に使うプルリクエストテンプレート。',
        'パートナーやクライアントのチームとの設計レビュー。',
        '機械的な項目を CI の API リンターに任せる。'
      ],
      interview: [
        { q: '新しいエンドポイントをレビューするとき、最初に何を確認しますか？', a: 'クライアントが誰で何を必要としているか、次にリソースとメソッドが合っているか。その後で機械的な項目、つまりステータスコード、エラー形式、形、ページネーション、認証、制限を、できればリンターで確認します。' },
        { q: 'オブジェクトレベル認可の不備とは何ですか？', a: '呼び出し元がログインしていることは確認するものの、リクエスト内のオブジェクト id がその人のものかは確認しない API のことです。id を変えるだけで他人のデータが見えてしまいます。すべてのハンドラーで、オブジェクトの所有権や権限を確認する必要があります。' }
      ]
    }
  });
})();
