/* Technical Writing track: Real world lessons (level 'pro'): the blameless postmortem, breaking changes and
 * migration guides, docs for a Japanese client.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by key with `N.at('key', ...)` (throws if missing).
 * Steps build on each other; the player replays them on a jump, so deep links match playback.
 * Every class and id starts with tw- (CSS: realworld.css + the shared toolkit in core.css).
 * All people, companies, products and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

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
  var fmt = function (t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var meter = function (id, label, t) {
    return '<div class="tw-mrow"><span>' + label + '</span><div class="tw-bar"><i class="tw-fill ' + t + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.set(id + '-v', val); };

  var S = [];

  /* ======================= 1. The Blameless Postmortem ======================= */
  var PM = notes('incident-postmortem', [
    ['h', '# 非難しないポストモーテム'],
    ['l1', '障害から学び、繰り返さないようにする'],
    ['', ''],
    ['h2', '# まず事実'],
    ['f1', '- 1 つのタイムゾーンで、出典付きのタイムライン'],
    ['f2', '- 影響を数字で：誰が、何件、どのくらいの時間'],
    ['', ''],
    ['h3', '# 非難しない言葉'],
    ['b1', '- 人ではなく、システムと判断を書く'],
    ['b2', '- なぜそのミスが起きやすかったのかを問う'],
    ['', ''],
    ['h4', '# 原因'],
    ['c1', '- トリガー、根本原因、寄与要因'],
    ['', ''],
    ['h5', '# アクションアイテム'],
    ['a1', '- 一つひとつに担当者と期限'],
    ['a2', '- システムを直す。「気をつける」は対策ではない'],
    ['', ''],
    ['h6', '# 共有する'],
    ['s1', '- 要約を先に、そして全チームに公開する']
  ]);
  var mins = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
  var PM_EV = [
    { t: '13:58', what: '設定を反映', c: 'amber' },
    { t: '14:02', what: 'エラー発生', c: 'red' },
    { t: '14:19', what: '問い合わせ急増', c: 'red' },
    { t: '14:31', what: 'アラート', c: 'amber' },
    { t: '14:44', what: 'ロールバック', c: 'blue' },
    { t: '14:49', what: '正常に復旧', c: 'green' }
  ];
  var PM_TRY = 18800, PM_FAIL = 2256;
  var PM_DUR = mins(PM_EV[5].t) - mins(PM_EV[1].t), PM_DET = mins(PM_EV[3].t) - mins(PM_EV[1].t);
  var PM_PCT = Math.round(PM_FAIL / PM_TRY * 100);
  if (PM_DUR !== 47 || PM_DET !== 29 || PM_PCT !== 12 || PM_FAIL * 100 !== PM_PCT * PM_TRY) throw new Error('incident-postmortem: data drifted');
  var PM_X0 = mins('13:40'), pmX = function (t) { return 40 + (mins(t) - PM_X0) * 10; };
  var pmEv = PM_EV.map(function (e, k) {
    var up = k % 2 === 0, x = pmX(e.t);
    var inner = up ? '<b>' + e.t + '</b><small>' + e.what + '</small><i></i>' : '<i></i><b>' + e.t + '</b><small>' + e.what + '</small>';
    return I('tw-pm-e' + k, x - 50, up ? 42 : 71, inner, { w: 100, cls: 'tw-pm-ev ' + e.c + (up ? ' tw-up' : '') + ' hidden' });
  }).join('');
  S.push({
    level: 'pro', id: 'incident-postmortem', title: '非難しないポストモーテム', pillar: '障害対応', file: 'incident-postmortem.md',
    tag: '事実、数字で示す影響、<b>非難しない</b>原因分析、担当者付きのアクションアイテム：次の障害を防ぐポストモーテム。',
    code: PM.code,
    html:
      I('tw-pm-tl', 14, 18, '<div class="hd">タイムライン · JST</div>', { w: 770, h: 112, cls: 'card gray hidden' }) +
      I('tw-pm-ax', 40, 76, '', { w: 700, cls: 'tw-pm-axis hidden' }) +
      I('tw-pm-win', pmX(PM_EV[1].t), 68, '', { w: pmX(PM_EV[5].t) - pmX(PM_EV[1].t), cls: 'tw-pm-win hidden' }) +
      pmEv +
      I('tw-pm-imp', 14, 142, '<div class="hd">影響</div><div class="tw-pm-num">' + PM_DUR + ' 分<small>決済が失敗</small></div>' +
        '<div class="tw-pm-num">' + num(PM_FAIL) + ' · ' + PM_PCT + '%<small>決済の失敗件数</small></div>', { w: 250, cls: 'card red hidden' }) +
      I('tw-pm-bl', 280, 142, '<div class="hd">要約文</div><div class="tw-ln tw-bad" id="tw-pm-b0">Kenji が誤った設定を反映し、決済を壊した。</div>' +
        '<div class="tw-ln tw-good tw-off" id="tw-pm-b1">設定変更で決済のタイムアウトが 3,000 ms から 300 ms に短縮された。デプロイ前に値をチェックする仕組みがなかった。</div>',
        { w: 504, cls: 'card gray hidden' }) +
      I('tw-pm-ca', 14, 262, '<div class="hd">原因</div><div class="tw-ln"><b>トリガー：</b>タイムアウトが 300 ms に設定された</div>' +
        '<div class="tw-ln"><b>根本原因：</b>設定値が検証されていない</div>' +
        '<div class="tw-ln"><b>寄与要因：</b>アラートは全面停止のときしか鳴らない</div>', { w: 380, cls: 'card amber tw-pm-ca hidden' }) +
      I('tw-pm-ac', 410, 262, '<div class="hd">アクションアイテム</div>' +
        '<div class="tw-ln tw-strike" id="tw-pm-a0">設定にもっと注意する</div>' +
        '<div class="tw-ln" id="tw-pm-a1">CI で timeout の範囲チェック<span>Ren</span><span>2027-01-15</span></div>' +
        '<div class="tw-ln" id="tw-pm-a2">エラー率 2% が 5 分続いたらアラート<span>Emi</span><span>2027-01-10</span></div>' +
        '<div class="tw-ln" id="tw-pm-a3">設定変更をカナリアリリース<span>Ken</span><span>2027-02-01</span></div>', { w: 374, cls: 'card green tw-pm-act hidden' }) +
      I('tw-pm-share', 14, 374, '<span class="chip blue">要約を先に</span><span class="chip blue">全エンジニアに共有</span>', { w: 390, cls: 'tw-chips hidden' }) +
      moral('tw-pm-moral', '人ではなく、システムを直す'),
    steps: [
      { line: PM.at('h', 'l1'), say: 'Hoshi Pay では、ある日の午後の一時、決済が失敗しました。同じことが起きないよう、チームは<b>ポストモーテム</b>を書きます。', run: function (a) {
        a.show('tw-pm-tl tw-pm-ax tw-pm-win');
      }, wait: 3600 },
      { line: PM.at('h2', 'f1'), say: '<b>まず事実</b>：1 つのタイムゾーン（JST）でタイムラインを作り、各行はデプロイログ、アラート、チャットから取ります。', run: function (a) {
        PM_EV.forEach(function (e, k) { a.later(250 * k, function () { a.show('tw-pm-e' + k); }); });
      }, wait: 4200 },
      { line: PM.at('f2'), say: '<b>影響を数字で</b>： ' + PM_DUR + ' 分間、 ' + num(PM_FAIL) + ' / ' + num(PM_TRY) + ' 件の決済が失敗（' + PM_PCT + '%）。アラートは ' + PM_DET + ' 分遅れて鳴りました。', run: function (a) {
        a.show('tw-pm-imp'); a.flash('tw-pm-e3');
      }, wait: 4200 },
      { line: PM.at('h3', 'b1'), say: '要約の最初の下書きは<b>個人を責めて</b>います。責められるのを恐れる人は詳細を隠し、本当の原因が残ります。', run: function (a) {
        a.show('tw-pm-bl'); tone(a, 'tw-pm-bl', 'red');
      }, wait: 3800 },
      { line: PM.at('b2'), say: '<b>システム</b>について書き直します：何が変わり、なぜそれが簡単に起きたのか。誰でも 300 と入力できたし、何もそれを止めませんでした。', run: function (a) {
        a.add('tw-pm-b0', 'tw-strike'); a.rm('tw-pm-b1', 'tw-off'); tone(a, 'tw-pm-bl', 'green');
      }, wait: 4000 },
      { line: PM.at('h4', 'c1'), say: '<b>トリガー</b>（誤った値）、<b>根本原因</b>（検証がない）、<b>寄与要因</b>（遅いアラート）を分けて書きます。', run: function (a) {
        a.show('tw-pm-ca');
      }, wait: 4000 },
      { line: PM.at('h5', 'a1', 'a2'), say: '<b>アクションアイテム</b>には担当者と期限があり、システムを変えます。「もっと注意する」は取り消し線：対策ではありません。', run: function (a) {
        a.show('tw-pm-ac'); a.flash('tw-pm-a1 tw-pm-a2 tw-pm-a3');
      }, wait: 4200 },
      { line: PM.at('h6', 's1'), say: '短い<b>要約を先に</b>置き、全チームに共有します。ほかのサービスにも同じ穴があるかもしれません。', run: function (a) {
        a.show('tw-pm-share');
      }, wait: 3600 },
      { say: '人ではなく、<b>システム</b>を直す。', run: function (a) {
        a.show('tw-pm-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. Breaking Changes and Migration Guides ======================= */
  var MG = notes('migration-guide', [
    ['h', '# 破壊的変更と移行ガイド'],
    ['l1', 'エラーで初めて知る人がいてはいけない'],
    ['', ''],
    ['h2', '# 影響を受ける人を見つける'],
    ['w1', '- 推測ではなく、実際の利用データを使う'],
    ['', ''],
    ['h3', '# 日付入りのタイムライン'],
    ['t1', '- 告知、非推奨、そして削除'],
    ['t2', '- 最も動きの遅い大口顧客にも十分な時間を'],
    ['', ''],
    ['h4', '# 移行ガイド'],
    ['g1', '- 誰が、いつまでに対応すべきか'],
    ['g2', '- 変更前と変更後を並べて'],
    ['g3', '- 手順、そして確認方法'],
    ['', ''],
    ['h5', '# いろいろな場所で伝える'],
    ['c1', '- メール、変更履歴、ダッシュボードのバナー'],
    ['c2', '- 古い API のレスポンスに Sunset ヘッダー'],
    ['c3', '- 期日が近づいたらリマインダー']
  ]);
  var MG_KEYS = 1240, MG_V1 = 96;
  var MG_PCT = Math.round(MG_V1 / MG_KEYS * 100);
  var MG_D = [[2027, 1, 15], [2027, 2, 1], [2027, 7, 31]];
  var utc = function (d) { return Date.UTC(d[0], d[1] - 1, d[2]); };
  var MG_DAYS = (utc(MG_D[2]) - utc(MG_D[0])) / 864e5;
  var MG_SUNSET = new Date(Date.UTC(2027, 6, 31, 23, 59, 59)).toUTCString();
  var MG_LEFT = [96, 41, 9, 0];
  if (MG_PCT !== 8 || MG_DAYS !== 197 || MG_SUNSET.indexOf('31 Jul 2027') < 0) throw new Error('migration-guide: data drifted');
  var ymd = function (d) { return d[0] + '-' + ('0' + d[1]).slice(-2) + '-' + ('0' + d[2]).slice(-2); };
  var MG_MS = [['告知', 'blue'], ['非推奨 · 警告', 'amber'], ['削除', 'red']];
  var mgMs = MG_MS.map(function (m, k) {
    return I('tw-mg-m' + k, 296 + k * 164, 46, '<b>' + ymd(MG_D[k]) + '</b><small>' + m[0] + '</small>', { w: 140, cls: 'tw-mg-ms ' + m[1] + ' hidden' });
  }).join('');
  S.push({
    level: 'pro', id: 'migration-guide', title: '破壊的変更と移行ガイド', pillar: '変更管理', file: 'migration-guide.md',
    tag: '影響を受ける人を見つけ、<b>日付入りの節目</b>を決め、変更前と変更後のガイドを書き、ユーザーが目にするあらゆる場所で伝えます。',
    code: MG.code,
    html:
      I('tw-mg-use', 14, 18, '<div class="hd">API キー · 直近 30 日</div>' + meter('tw-mg-u0', '全キー', 'blue') + meter('tw-mg-u1', 'v1 のまま', 'red'),
        { w: 262, cls: 'card gray hidden' }) +
      I('tw-mg-tl', 286, 18, '<div class="hd">タイムライン · /v1/orders</div>', { w: 498, h: 108, cls: 'card gray hidden' }) +
      mgMs +
      I('tw-mg-days', 296, 98, '', { w: 478, cls: 'tw-sub hidden' }) +
      I('tw-mg-err', 60, 70, '午前 2 時に 404', { cls: 'tw-tag red hidden' }) +
      I('tw-mg-g', 14, 140, '<div class="hd" id="tw-mg-gh">移行ガイド：注文 API v1 → v2</div>' +
        '<div class="tw-ln tw-off" id="tw-mg-who"><b>対象：</b><code>/v1/orders</code> を呼んでいるすべての人 · <b>期限：</b> ' + ymd(MG_D[2]) + '</div>' +
        '<div class="tw-mg-ba tw-off" id="tw-mg-ba"><div class="tw-mg-old"><em>変更前（v1）</em>GET /v1/orders?page=3</div><div class="tw-mg-new"><em>変更後（v2）</em>GET /v2/orders?cursor=c_81f</div></div>' +
        '<div class="tw-ln tw-off" id="tw-mg-s1">1. <code>page</code> を、各レスポンスの <code>next_cursor</code> に置き換えます。</div>' +
        '<div class="tw-ln tw-off" id="tw-mg-s2">2. <code>next_cursor</code> が空になったら終了します。</div>' +
        '<div class="tw-ln tw-good tw-off" id="tw-mg-ck">確認：レスポンスに <code>Sunset</code> ヘッダーがないこと。</div>',
        { w: 480, cls: 'card gray tw-mg hidden' }) +
      I('tw-mg-ch', 510, 140, '<div class="hd">チャンネル</div><div class="tw-chips"><span class="chip blue">キー所有者へのメール</span><span class="chip blue">変更履歴</span><span class="chip blue">ダッシュボードのバナー</span></div>' +
        '<div class="tw-mg-hdr">Sunset: ' + MG_SUNSET + '</div>' +
        '<div class="tw-chips tw-off" id="tw-mg-rem" style="margin-top:6px"><span class="chip amber">残り 90 日</span><span class="chip amber">30</span><span class="chip red">7</span></div>',
        { w: 274, cls: 'card purple hidden' }) +
      I('tw-mg-left', 510, 304, meter('tw-mg-l', 'v1 のキー', 'red'), { w: 274, cls: 'card gray hidden' }) +
      moral('tw-mg-moral', 'エラーで初めて知る人がいてはいけない'),
    steps: [
      { line: MG.at('h', 'l1'), say: 'Kumo は古い<b>注文 API v1</b> を廃止しなければなりません。やり方を誤ると、顧客は真夜中の 404 で初めて知ることになります。', run: function (a) {
        a.show('tw-mg-err'); a.flash('tw-mg-err', 'shake');
      }, wait: 3600 },
      { line: MG.at('h2', 'w1'), say: 'まず、<b>影響を受けるのは誰？</b> 利用データによると、有効なキー ' + MG_V1 + ' / ' + num(MG_KEYS) + ' 個がまだ v1 を呼んでいます。約 ' + MG_PCT + '% です。これで誰に伝えるべきかがわかります。', run: function (a) {
        a.hide('tw-mg-err'); a.show('tw-mg-use');
        fill(a, 'tw-mg-u0', 100, num(MG_KEYS)); fill(a, 'tw-mg-u1', MG_PCT, MG_V1 + ' · ' + MG_PCT + '%');
      }, wait: 4200 },
      { line: MG.at('h3', 't1'), say: '<b>実際の日付でタイムライン</b>を決めます：告知、警告付きの非推奨、そして削除。', run: function (a) {
        a.show('tw-mg-tl'); [0, 1, 2].forEach(function (k) { a.later(250 * k, function () { a.show('tw-mg-m' + k); }); });
      }, wait: 3800 },
      { line: MG.at('t2'), say: '告知から削除までは <b>' + MG_DAYS + ' 日</b>：四半期に一度しかリリースしない大口顧客にも十分な期間です。', run: function (a) {
        a.show('tw-mg-days'); a.set('tw-mg-days', fmt('告知から削除まで {d} 日 · 四半期ごとのリリース 2 回分をカバー', { d: MG_DAYS }));
      }, wait: 4000 },
      { line: MG.at('h4', 'g1'), say: '<b>移行ガイド</b>は、誰が・いつまでに対応すべきかから始めます。読み手は 1 行で自分に関係あるかわかります。', run: function (a) {
        a.show('tw-mg-g'); a.rm('tw-mg-who', 'tw-off'); tone(a, 'tw-mg-g', 'blue');
      }, wait: 3800 },
      { line: MG.at('g2'), say: '次に<b>変更前と変更後</b>を並べて。ページ番号がカーソルに変わります。', run: function (a) {
        a.rm('tw-mg-ba', 'tw-off'); a.flash('tw-mg-ba');
      }, wait: 3400 },
      { line: MG.at('g3'), say: '短い<b>手順</b>、そして移行できたことを<b>確認</b>する方法。読み手は完了したと確信できます。', run: function (a) {
        a.rm('tw-mg-s1 tw-mg-s2 tw-mg-ck', 'tw-off'); tone(a, 'tw-mg-g', 'green');
      }, wait: 3800 },
      { line: MG.at('h5', 'c1', 'c2'), say: '<b>ユーザーが目にする場所</b>で伝えます：メール、変更履歴、ダッシュボードのバナー、そして v1 のすべてのレスポンスに <b>Sunset</b> ヘッダー（RFC 8594）。', run: function (a) {
        a.show('tw-mg-ch');
      }, wait: 4200 },
      { line: MG.at('c3'), say: '<b>リマインダー</b>を 90 日・30 日・7 日前に送ります。v1 に残るキーは ' + MG_LEFT[0] + ' から ' + MG_LEFT[3] + ' に減ります（削除日まで）。', run: function (a) {
        a.rm('tw-mg-rem', 'tw-off'); a.show('tw-mg-left');
        MG_LEFT.forEach(function (n, k) { a.later(450 * k, function () { fill(a, 'tw-mg-l', Math.round(n / MG_LEFT[0] * 100), String(n)); }); });
      }, wait: 4200 },
      { say: '<b>エラーで</b>初めて知る人がいてはいけない。', run: function (a) {
        a.show('tw-mg-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Docs for a Japanese Client ======================= */
  var JP = notes('docs-for-japan', [
    ['h', '# 日本の顧客向けドキュメント'],
    ['l1', '正式で、版管理され、1 行ずつレビューされる'],
    ['', ''],
    ['h2', '# ドキュメント体系'],
    ['d1', '- 要件定義書：要件を定義する'],
    ['d2', '- 基本設計書：外から見た設計'],
    ['d3', '- 詳細設計書：内部の設計'],
    ['', ''],
    ['h3', '# 改訂履歴を最初に'],
    ['r1', '- 改訂履歴：版、日付、作成者、変更内容'],
    ['', ''],
    ['h4', '# レビュー指摘'],
    ['k1', '- 指摘事項：すべての指摘に ID を付ける'],
    ['k2', '- 一つひとつ完了まで追跡する'],
    ['', ''],
    ['h5', '# 翻訳しやすい英語'],
    ['e1', '- 短い文、慣用句なし'],
    ['e2', '- 1 つの概念に 1 つの用語（用語集）'],
    ['e3', '- 日付は 2027/04/05、時刻は JST で']
  ]);
  /* 12 review comments: 9 fixed in the doc, 2 answered (no change needed), 1 waits for the client's decision */
  var JP_FIX = 9, JP_ANS = 2, JP_WAIT = 1, JP_N = 12;
  if (JP_FIX + JP_ANS + JP_WAIT !== JP_N) throw new Error('docs-for-japan: data drifted');
  var JP_DOCS = [['要件定義書', '要件定義'], ['基本設計書', '基本設計'], ['詳細設計書', '詳細設計']];
  var jpDocs = JP_DOCS.map(function (d, k) {
    return I('tw-jp-d' + k, 14, 18 + k * 47, d[0] + '<small>' + d[1] + '</small>', { w: 150, cls: 'card gray tw-jp-doc hidden' });
  }).join('');
  var JP_REV = [
    ['tw-jp-v0', '0.9', '2027/03/10', 'Arjun', '初版'],
    ['tw-jp-v1', '1.0', '2027/03/24', 'Arjun', '指摘事項 #1〜#12 を反映（#7 を除く）'],
    ['tw-jp-v2', '1.1', '2027/04/02', 'Mei', '#7：リトライ規則を顧客が決定']
  ];
  var jpIds = '';
  for (var n = 1; n <= JP_N; n++) jpIds += '<i id="tw-jp-i' + n + '">#' + n + '</i>';
  S.push({
    level: 'pro', id: 'docs-for-japan', title: '日本の顧客向けドキュメント', pillar: '日本', file: 'docs-for-japan.md',
    tag: '正式なドキュメント体系、<b>改訂履歴</b>、完了まで追跡するレビュー指摘、そして<b>きれいに翻訳される</b>英語。',
    code: JP.code,
    html:
      jpDocs +
      I('tw-jp-rev', 184, 18, '<div class="hd">改訂履歴</div><table class="tw-jp-tb"><tr><th>版</th><th>日付</th><th>作成者</th><th>変更内容</th></tr>' +
        JP_REV.map(function (r) { return '<tr class="tw-off" id="' + r[0] + '"><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td></tr>'; }).join('') + '</table>',
        { w: 600, cls: 'card gray hidden' }) +
      I('tw-jp-rv', 14, 162, '<div class="hd">指摘事項</div><div class="tw-jp-ids">' + jpIds + '</div><div class="tw-sub" id="tw-jp-cnt"></div>',
        { w: 300, cls: 'card gray hidden' }) +
      I('tw-jp-tr', 330, 162, '<div class="hd">翻訳しやすい英語</div>' +
        '<div class="tw-ln tw-bad" id="tw-jp-t0">We’ll circle back on the retry stuff ASAP.</div>' +
        '<div class="tw-ln tw-off" id="tw-jp-mt">機械翻訳：「circle back」？「stuff」？「ASAP」はいつ？</div>' +
        '<div class="tw-ln tw-good tw-off" id="tw-jp-t1">We will send the retry design by 2027/04/05 17:00 JST.</div>' +
        '<div class="tw-ln tw-off" id="tw-jp-gl"><b>用語集：</b>user / customer / member → すべて <b>member（会員）</b></div>' +
        '<div class="tw-ln tw-off" id="tw-jp-dt"><b>04/05</b> = 4 月 5 日？ 5 月 4 日？ → <b>2027/04/05</b></div>',
        { w: 454, cls: 'card gray tw-jp-tr hidden' }) +
      moral('tw-jp-moral', '版を管理し、指摘をすべて追跡し、翻訳される前提で書く'),
    steps: [
      { line: JP.at('h', 'l1', 'h2', 'd1', 'd3'), say: 'Sora Systems は、日本の小売企業 <b>Midori Mart</b> の受発注システムを開発しています。顧客は工程ごとに正式なドキュメント一式を求めます。', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.later(200 * k, function () { a.show('tw-jp-d' + k); }); });
      }, wait: 4000 },
      { line: JP.at('d2'), say: '今月の成果物は<b>基本設計書</b>です。画面、データ、インターフェースを、顧客から見た形で記述します。', run: function (a) {
        tone(a, 'tw-jp-d0', 'green'); tone(a, 'tw-jp-d1', 'blue'); a.flash('tw-jp-d1');
      }, wait: 3800 },
      { line: JP.at('h3', 'r1'), say: '文書の冒頭には<b>改訂履歴</b>があります：版、日付、作成者、変更内容。', run: function (a) {
        a.show('tw-jp-rev'); a.rm('tw-jp-v0', 'tw-off');
      }, wait: 3800 },
      { line: JP.at('h4', 'k1'), say: '顧客は 1 行ずつレビューし、<b>' + JP_N + ' 件の指摘事項</b>を返してきます。それぞれに ID が付きます。', run: function (a) {
        a.show('tw-jp-rv'); tone(a, 'tw-jp-rv', 'red'); a.text('tw-jp-cnt', fmt('未完了 {n} 件', { n: JP_N }));
      }, wait: 3800 },
      { line: JP.at('k2'), say: '指摘を一つひとつ追跡します：修正 ' + JP_FIX + ' 件、 ' + JP_ANS + ' 件は理由を添えて回答、そして<b>#7 は顧客の判断待ち</b>。第 1.0 版にもそう記載します。', run: function (a) {
        for (var n = 1; n <= JP_N; n++) a.add('tw-jp-i' + n, n === 7 ? 'tw-wait' : n === 3 || n === 10 ? 'tw-ans' : 'tw-done');
        a.text('tw-jp-cnt', fmt('修正 {f} · 回答 {a} · 判断待ち {w}', { f: JP_FIX, a: JP_ANS, w: JP_WAIT })); tone(a, 'tw-jp-rv', 'amber');
        a.rm('tw-jp-v1', 'tw-off'); a.add('tw-jp-v1', 'tw-new');
      }, wait: 4400 },
      { line: JP.at('h5', 'e1'), say: '多くの読み手は<b>機械翻訳</b>を使います。「circle back」のような慣用句や「ASAP」のようなあいまいな言葉は、意味が伝わりにくくなります。', run: function (a) {
        a.show('tw-jp-tr'); a.rm('tw-jp-mt', 'tw-off'); a.add('tw-jp-mt', 'tw-hi');
      }, wait: 4000 },
      { line: JP.at('e1'), say: '書き直します：正確な日時の入った<b>短い文</b>に。きれいに翻訳され、約束にもなります。', run: function (a) {
        a.add('tw-jp-t0', 'tw-strike'); a.add('tw-jp-mt', 'tw-off'); a.rm('tw-jp-t1', 'tw-off'); tone(a, 'tw-jp-tr', 'green');
      }, wait: 3800 },
      { line: JP.at('e2', 'e3'), say: '1 つの概念に 1 つの用語を決めた<b>用語集</b>を作り、日付は日本式に年を先に書きます。「04/05」は国によって違う日を意味します。', run: function (a) {
        a.rm('tw-jp-gl tw-jp-dt', 'tw-off');
        a.add('tw-jp-i7', 'tw-done'); a.rm('tw-jp-i7', 'tw-wait'); a.rm('tw-jp-v1', 'tw-new'); a.rm('tw-jp-v2', 'tw-off'); a.add('tw-jp-v2', 'tw-new');
        tone(a, 'tw-jp-rv', 'green'); a.text('tw-jp-cnt', fmt('v1.1 で {n} 件すべて完了', { n: JP_N }));
      }, wait: 4400 },
      { say: '<b>版を管理し</b>、指摘をすべて追跡し、翻訳される前提で書く。', run: function (a) {
        a.show('tw-jp-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'incident-postmortem': {
      facts: [
        ['ポストモーテム', '障害後の振り返りの文書：何が起きたか、影響、原因、対策'],
        ['非難しない（ブレームレス）', 'システムと状況に焦点を当て、人が恐れずに詳細を話せるようにすること'],
        ['トリガーと根本原因', '引き金となった出来事と、それが害をもたらすのを許した弱点'],
        ['検知までの時間', '問題が始まってから、誰かがそれに気づくまでの時間']
      ],
      pitfalls: [
        '個人を原因として名指しし、ミスを隠すことを教えてしまう。',
        '担当者も期限もなく、いつまでも実行されないアクションアイテム。',
        '何週間も待ってから書き、記憶もログも薄れてしまう。'
      ],
      uses: [
        'サービス停止、データ損失、セキュリティインシデント、ヒヤリハット。',
        '似たシステムを運用するチーム間での教訓の共有。',
        '顧客や監査人に、何を直したかを示すとき。'
      ],
      interview: [
        { q: 'ポストモーテムでの「非難しない」とはどういう意味ですか？', a: '人はその時知っていたことの中で合理的に行動したと考え、なぜシステムがそのミスを許し、害を生んだのかを問います。だから対策はシステムを変えるものになります。' },
        { q: '良いアクションアイテムの条件は？', a: '具体的で、担当者 1 人と期限があり、システムを変えるものです。たとえばチェック、アラート、より安全な初期値など。「気をつける」ではありません。' }
      ]
    },
    'migration-guide': {
      facts: [
        ['破壊的変更', '既存のユーザーのコードや作業手順が動かなくなる変更'],
        ['非推奨（Deprecation）', 'まだ動くが、将来削除されるという告知'],
        ['Sunset ヘッダー', 'リソースが使えなくなる予定の日時を示す HTTP レスポンスヘッダー（RFC 8594）'],
        ['移行ガイド', '影響を受ける人、変更前と変更後、移行の手順を示すページ']
      ],
      pitfalls: [
        'ほとんどのユーザーが読まない変更履歴だけで告知する。',
        'リリースの遅い顧客には短すぎる期限。',
        '誰がまだ旧バージョンを使っているか確かめずに、期日どおり削除する。'
      ],
      uses: [
        '古い API バージョンや SDK メソッドの廃止。',
        'ファイル形式、データベーススキーマ、初期設定の変更。',
        'ユーザーを古い製品プランから新しいプランへ移すとき。'
      ],
      interview: [
        { q: '古い API の削除をどう計画しますか？', a: 'まだ誰が使っているかを測り、日付入りの節目を決め、変更前と変更後を示す移行ガイドを公開し、レスポンスヘッダーを含む多くのチャンネルで警告し、リマインダーを送ります。' },
        { q: '移行ガイドの先頭に書くべきことは？', a: '誰が、いつまでに対応すべきか。読み手それぞれが、自分に関係あるかをすぐに判断できます。' }
      ]
    },
    'docs-for-japan': {
      facts: [
        ['要件定義書', '要件定義：システムが何をすべきかを、顧客と合意したもの'],
        ['基本設計書', '基本設計：外から見た画面、データ、インターフェース'],
        ['詳細設計書', '詳細設計：開発者が実装のもとにする内部の設計'],
        ['改訂履歴', '冒頭に置く改訂履歴の表：版、日付、作成者、変更内容'],
        ['指摘事項', 'レビューでの指摘。通常は ID 付きの一覧で、一つひとつ完了まで追跡する']
      ],
      pitfalls: [
        '新しい版と履歴の行を作らずに、納品済みの文書を黙って変える。',
        'どう対応したかをレビュアーに伝えずに、指摘を完了にする。',
        '機械翻訳が誤訳しやすい慣用句、略語、あいまいな日付。'
      ],
      uses: [
        '日本の顧客とのシステムインテグレーション（SI）案件。',
        '日本向けに設計書を納品するオフショアチーム。',
        '英語版と日本語版が一致していなければならない二か国語の仕様書。'
      ],
      interview: [
        { q: '顧客からの大量のレビュー指摘をどう扱いますか？', a: 'それぞれに ID を付け、対応（修正、回答、判断待ち）を記録し、一つひとつに返答し、次の版の改訂履歴で変更点を示します。' },
        { q: '日本語に翻訳される英語は、どう書きますか？', a: '短い文、慣用句なし、共有の用語集に沿った 1 つの概念に 1 つの用語、そしてタイムゾーン付きのあいまいさのない日時。' }
      ]
    }
  });
})();
