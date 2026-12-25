/* Industry Regulations Overview track: Real world (level 'pro'): a compliance checklist for a new system, a breach
 * response timeline, building for several jurisdictions at once.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Jumps replay every step in instant mode. Shared stage kit: core.css (rgl-*); this level: rgl4-*.
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var node = function (id, x, y, w, ico, title, sub, t) {
    return I(id, x, y, '<i class="rgl-ico">' + ico + '</i><b>' + title + '</b>' + (sub ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, cls: 'card rgl-node ' + (t || 'gray') + ' hidden' });
  };
  var list = function (id, x, y, w, head, rows, t) {
    return I(id, x, y, '<div class="hd" id="' + id + '-h">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="rgl-row rgl-off ' + (r[3] || 'gray') + '" id="' + id + '-r' + k + '"><i id="' + id + '-r' + k + '-i">' + r[0] + '</i><span id="' + id + '-r' + k + '-t">' + r[1] + '</span>' +
        (r[2] ? '<em id="' + id + '-r' + k + '-e">' + r[2] + '</em>' : '') + '</div>';
    }).join(''), { w: w, cls: 'card ' + (t || 'gray') + ' hidden' });
  };
  var rows = function (a, id, ks) { a.show(id); ks.forEach(function (k) { a.rm(id + '-r' + k, 'rgl-off'); }); };
  var mark = function (a, id, k, t, sym) { tone(a, id + '-r' + k, t); if (sym) a.text(id + '-r' + k + '-i', sym); };
  var tag = function (id, x, y, text, t) { return I(id, x, y, text, { cls: 'rgl-tag ' + (t || 'gray') + ' hidden' }); };
  var fmt = function (s, n) { return s.replace('{n}', n); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };

  var S = [];

  /* ======================= 1. A Compliance Checklist for a New System ======================= */
  var N1 = notes('compliance-checklist', [
    ['h1', '# 新しいシステムのコンプライアンスチェックリスト'],
    ['p1', 'プロジェクト：ポイントアプリ KumoCart Rewards'],
    ['p2', '対象は日本と EU の顧客'],
    ['', ''],
    ['h2', '# 1. データを知る'],
    ['p3', '- データマップ：何を、誰の、どこに、なぜ'],
    ['', ''],
    ['h3', '# 2. 法的な基本'],
    ['p4', '- 利用ごとの目的と法的根拠'],
    ['p5', '- 日本語と英語のプライバシー通知'],
    ['p6', '- マーケティングの同意画面'],
    ['', ''],
    ['h4', '# 3. 運用'],
    ['p7', '- 本人の請求、ベンダーとの契約'],
    ['p8', '- すべての移転に法的根拠'],
    ['', ''],
    ['h5', '# 4. セキュリティとライフサイクル'],
    ['p9', '- 管理策 + テスト、保存期間のジョブ、'],
    ['p10', '  監査ログ、漏えい対応手順書'],
    ['', ''],
    ['h6', '# 5. 高リスク？ 評価する'],
    ['p11', '- プロファイリングや機微なデータには DPIA'],
    ['', ''],
    ['h7', '# Go / no-go'],
    ['p12', '- すべての項目に責任者と証跡'],
    ['p13', '- 大きなリリースのたびに再確認']
  ]);
  /* [item, owner] */
  var ITEMS = [['データマップ：何を、誰の、どこに、なぜ', 'Aiko'], ['利用ごとの目的 + 法的根拠', 'Aiko'], ['プライバシー通知（日本語 + 英語）', '法務'],
    ['マーケティングの同意画面', 'Ben'], ['本人の請求：開示、削除', 'Sara'], ['ベンダーとの契約（DPA / 委託）', '法務'],
    ['すべての移転に法的根拠', 'Aiko'], ['セキュリティ管理策 + ペネトレーションテスト', 'Mei'], ['保存期間表 + ジョブ', 'Ben'],
    ['監査ログ', 'Mei'], ['漏えい対応手順書', 'Mei'], ['DPIA：ポイントのためのプロファイリング', 'Aiko']];
  var N = ITEMS.length, GAP = 6, DPIA = 11;
  if (N !== 12) throw new Error('compliance-checklist: data');
  var prog = function (a, done) {
    a.text('rgl4-ck-n', done + ' / ' + N); a.css('rgl4-ck-f', 'width', Math.round(done / N * 100) + '%');
    tone(a, 'rgl4-ck-f', done === N ? 'green' : 'blue');
  };
  var tick = function (a, ks) { ks.forEach(function (k) { mark(a, 'rgl4-ck-ls', k, 'green', '✓'); }); };
  S.push({
    level: 'pro', id: 'compliance-checklist', title: '新しいシステムのコンプライアンスチェックリスト', pillar: 'リリース', file: 'compliance-checklist.md',
    tag: 'ルールを<b>責任者と証跡付きのチェックリスト</b>にし、早めにギャップを見つけ、go か no-go かを決めます。',
    code: N1.code,
    html:
      list('rgl4-ck-ls', 18, 14, 470, 'KumoCart Rewards · リリースチェックリスト', ITEMS.map(function (it) { return ['□', it[0], it[1], 'gray']; }), 'gray rgl4-ck') +
      I('rgl4-ck-pg', 510, 14, '<div class="hd">リリース準備</div><div class="rgl4-big" id="rgl4-ck-n">0 / ' + N + '</div>' +
        '<div class="rgl-track"><i class="rgl-fill blue" id="rgl4-ck-f"></i></div>', { w: 272, cls: 'card gray hidden' }) +
      I('rgl4-ck-gap', 510, 136, '', { w: 272, cls: 'rgl-tag red hidden' }) +
      I('rgl4-ck-dp', 510, 136, '<div class="hd">DPIA の結果</div><div class="rgl-note">ポイントに生年月日は不要。<b>外す</b>：データが減れば、リスクも減ります。</div>', { w: 272, cls: 'card amber hidden' }) +
      I('rgl4-ck-go', 510, 250, '<div class="hd">go / no-go</div><div class="rgl-note">12 項目すべてに責任者と証跡あり。<b>Go</b>、大きなリリースのたびに再確認します。</div>', { w: 272, cls: 'card green hidden' }) +
      moral('rgl4-ck-moral', '責任者、証跡、未解決のギャップなし：それからリリース'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2'), say: 'KumoCart は日本と EU 向けのポイントアプリ <b>Rewards</b> をリリースします。プライバシー責任者の Aiko が、ルールを<b>チェックリスト</b>にします。', run: function (a) {
        rows(a, 'rgl4-ck-ls', range(N)); a.show('rgl4-ck-pg'); prog(a, 0);
      }, wait: 3800 },
      { line: N1.at('h2', 'p3'), say: '最初の項目は必ず<b>データマップ</b>です。どんなデータを、誰の、どこに、なぜ持つか。ほかのすべての項目がこれに依存します。', run: function (a) {
        tick(a, [0]); prog(a, 1);
      }, wait: 3600 },
      { line: N1.at('h3', 'p4', 'p5', 'p6'), say: '法的な基本：利用ごとの<b>目的と根拠</b>、日本語と英語の通知、マーケティングの同意画面です。', run: function (a) {
        tick(a, [1, 2, 3]); prog(a, 4);
      }, wait: 3800 },
      { line: N1.at('h4', 'p7'), say: '運用：<b>本人の請求</b>への対応手順と、データに触れるすべてのベンダーとの契約です。', run: function (a) {
        tick(a, [4, 5]); prog(a, 6);
      }, wait: 3600 },
      { line: N1.at('p8'), say: '<b>ギャップ</b>：アプリが EU や日本のデータを、法的根拠なしに米国の分析ツールへ送っています。項目 ' + (GAP + 1) + ' は赤のままです。', run: function (a) {
        mark(a, 'rgl4-ck-ls', GAP, 'red', '✗'); a.add('rgl4-ck-ls-r' + GAP, 'rgl-hot');
        a.text('rgl4-ck-gap', '✗ ギャップ：米国の分析、移転の根拠なし'); a.show('rgl4-ck-gap');
      }, wait: 4000 },
      { line: N1.at('h5', 'p9', 'p10'), say: 'セキュリティとライフサイクル：ペネトレーションテスト付きの管理策、<b>保存期間のジョブ</b>、監査ログ、漏えい対応手順書。Mei と Ben が 4 項目を完了します。', run: function (a) {
        tick(a, [7, 8, 9, 10]); prog(a, 10);
      }, wait: 3800 },
      { line: N1.at('h6', 'p11'), say: '買い物の傾向に基づくポイントは<b>プロファイリング</b>なので、Aiko が <b>DPIA</b> を行います。結果：生年月日は不要。外します。', run: function (a) {
        a.hide('rgl4-ck-gap'); a.show('rgl4-ck-dp'); tick(a, [DPIA]); prog(a, 11);
      }, wait: 4000 },
      { line: N1.at('p8'), say: fmt('ギャップが埋まりました：米国のツールが受け取るのは<b>集計値</b>だけになり、個人データは渡りません。{n} 項目すべて完了です。', N), run: function (a) {
        a.rm('rgl4-ck-ls-r' + GAP, 'rgl-hot'); tick(a, [GAP]); prog(a, N);
      }, wait: 3600 },
      { line: N1.at('h7', 'p12', 'p13'), say: '<b>Go</b>。すべての項目に責任者と証跡があり、大きなリリースのたびにリストを再確認します。', run: function (a) {
        a.show('rgl4-ck-go rgl4-ck-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. A Breach Response Timeline ======================= */
  var N2 = notes('breach-timeline', [
    ['h1', '# 漏えい対応のタイムライン'],
    ['p1', '顧客データのエクスポートを入れた'],
    ['p2', 'ストレージが公開状態。認識した時点で期限が始まる'],
    ['', ''],
    ['h2', '# 封じ込め'],
    ['p3', '- アクセスを閉じ、鍵を更新'],
    ['p4', '- 証拠を残す：ログは決して消さない'],
    ['', ''],
    ['h3', '# 評価'],
    ['p5', '- どんなデータ、何人、どの国'],
    ['', ''],
    ['h4', '# 規制当局への通知'],
    ['p6', '- GDPR：当局へ 72 時間以内'],
    ['p7', '- APPI：個人情報保護委員会へ数日で速報'],
    ['', ''],
    ['h5', '# 本人に伝える'],
    ['p8', '- 何が起きたか、どんなデータか、何をすべきか'],
    ['', ''],
    ['h6', '# 完了と振り返り'],
    ['p9', '- APPI の確報は 30 日以内'],
    ['p10', '- 非難しない振り返りで、根本原因を直す'],
    ['', ''],
    ['h7', '# ほかの期限'],
    ['p11', '- HIPAA：本人へ 60 日以内'],
    ['p12', '- カードデータ：アクワイアラーへすぐに']
  ]);
  var EU = 300, JP = 940, TOT = EU + JP;
  var H = { found: 0, contain: 2, scope: 20, gdpr: 60, limit: 72 };
  var D = { quick: 3, people: 6, review: 14, final: 30 };
  if (TOT !== 1240 || !(TOT > 1000) || !(H.gdpr < H.limit) || !(D.quick < D.final)) throw new Error('breach-timeline: data');
  var cm = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* hours use a square-root scale so the first hours are readable (not to scale) */
  var hp = function (h) { return (Math.sqrt(h / H.limit) * 100).toFixed(1) + '%'; };
  var dp = function (d) { return (d / D.final * 100) + '%'; };
  var mk = function (id, left, t, b, small, extra) {
    return '<div class="rgl-mk ' + (extra || '') + ' ' + t + ' rgl-off" id="' + id + '" style="left:' + left + '"><b>' + b + '</b><small>' + small + '</small></div>';
  };
  S.push({
    level: 'pro', id: 'breach-timeline', title: '漏えい対応のタイムライン', pillar: 'インシデント', file: 'breach-timeline.md',
    tag: '封じ込め、評価、通知、振り返り。<b>法律ごとに期限が違い</b>、どれも認識した時点から始まります。',
    code: N2.code,
    html:
      I('rgl4-bt-h', 18, 14, '<div class="hd">最初の 72 時間（縮尺は不正確）</div><div class="rgl-axis">' +
        mk('rgl4-bt-h0', hp(H.found), 'red', fmt('{n} 時間', H.found), '発見') +
        mk('rgl4-bt-h1', hp(H.contain), 'amber', fmt('{n} 時間', H.contain), '封じ込め済み') +
        mk('rgl4-bt-h2', hp(H.scope), 'blue', fmt('{n} 時間', H.scope), '範囲を特定') +
        mk('rgl4-bt-h3', hp(H.gdpr), 'green', fmt('{n} 時間', H.gdpr), 'EU 当局へ通知') +
        '<div class="rgl-mk rgl-mk-r red" style="left:100%"><b>72 h</b></div></div>', { w: 764, cls: 'card gray hidden' }) +
      I('rgl4-bt-d', 18, 132, '<div class="hd">その後の 30 日</div><div class="rgl-axis">' +
        mk('rgl4-bt-d0', dp(D.quick), 'green', fmt('{n} 日目', D.quick), 'PPC へ速報', 'rgl-mk-r') +
        mk('rgl4-bt-d1', dp(D.people), 'purple', fmt('{n} 日目', D.people), '顧客へ通知済み', 'rgl-mk-l') +
        mk('rgl4-bt-d2', dp(D.review), 'blue', fmt('{n} 日目', D.review), 'レビュー完了') +
        mk('rgl4-bt-d3', dp(D.final), 'green', fmt('{n} 日目', D.final), 'PPC へ確報', 'rgl-mk-r') + '</div>', { w: 764, cls: 'card gray hidden' }) +
      list('rgl4-bt-fx', 18, 252, 370, '判明していること', [['∑', cm(TOT) + ' 人の顧客：EU ' + EU + '、日本 ' + JP, '', 'blue'],
        ['#', '氏名、メール、注文履歴', '', 'blue'], ['✓', 'カードデータなし：PayRiver のトークンだけ', '', 'green']], 'gray') +
      list('rgl4-bt-rv', 410, 252, 372, '根本原因と対策', [['!', '一度きりのエクスポートのためにバケットを公開', '', 'red'], ['✓', 'ガードレール：ポリシーで公開バケットを禁止', '', 'green']], 'gray') +
      tag('rgl4-bt-ot', 410, 262, 'HIPAA：60 日以内 · カードデータ：アクワイアラーへすぐ', 'amber') +
      moral('rgl4-bt-moral', 'すばやく封じ込め、事実を把握し、すべての期限を守る'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: '月曜 9:00（JST）、アラートが鳴ります。顧客データのエクスポートを入れたストレージが<b>公開状態</b>です。KumoCart はこれを認識したので、期限のカウントが始まります。', run: function (a) {
        a.show('rgl4-bt-h'); a.rm('rgl4-bt-h0', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('h2', 'p3', 'p4'), say: '発生から ' + H.contain + '時間後：<b>封じ込め完了</b>。アクセスを閉じて鍵を更新しましたが、アクセスログは証拠として残します。', run: function (a) {
        a.rm('rgl4-bt-h1', 'rgl-off');
      }, wait: 3600 },
      { line: N2.at('h3', 'p5'), say: '発生から ' + H.scope + '時間後：影響範囲が判明。<b>' + cm(TOT) + ' 人の顧客</b>（EU ' + EU + '、日本 ' + JP + '）、氏名、メール、注文です。カードデータはありません。', run: function (a) {
        a.rm('rgl4-bt-h2', 'rgl-off'); rows(a, 'rgl4-bt-fx', [0, 1, 2]);
      }, wait: 4000 },
      { line: N2.at('h4', 'p6'), say: fmt('GDPR：EU の監督機関へ不当な遅滞なく、可能なら <b>72 時間</b>以内に通知。KumoCart は {n} 時間の時点で報告します。', H.gdpr), run: function (a) {
        a.rm('rgl4-bt-h3', 'rgl-off'); a.flash('rgl4-bt-h3');
      }, wait: 3800 },
      { line: N2.at('p7'), say: fmt('APPI：1,000 人を超えるので、個人情報保護委員会へ<b>速報</b>。KumoCart は {n} 日目に提出します。', D.quick), run: function (a) {
        a.show('rgl4-bt-d'); a.rm('rgl4-bt-d0', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('h5', 'p8'), say: '発生から ' + D.people + '日目：影響を受けた顧客全員に分かりやすいメッセージを送ります。<b>何が起きたか</b>、どんなデータか、何に注意すべきか、連絡先。', run: function (a) {
        a.rm('rgl4-bt-d1', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('h6', 'p10'), say: '発生から ' + D.review + '日目：<b>非難しない振り返り</b>。根本原因：一度きりのエクスポートのためにバケットを公開した。対策：公開バケットを禁止するポリシー。', run: function (a) {
        a.rm('rgl4-bt-d2', 'rgl-off'); rows(a, 'rgl4-bt-rv', [0, 1]);
      }, wait: 4000 },
      { line: N2.at('p9'), say: '発生から ' + D.final + '日目：原因と対策を添えて、個人情報保護委員会へ<b>確報</b>を出します。', run: function (a) {
        a.rm('rgl4-bt-d3', 'rgl-off');
      }, wait: 3400 },
      { line: N2.at('h7', 'p11', 'p12'), say: 'データが違えば期限も違います。HIPAA では本人への通知は最長 <b>60 日</b>、カードデータなら<b>アクワイアラー</b>へすぐに伝えます。', run: function (a) {
        a.hide('rgl4-bt-rv'); a.show('rgl4-bt-ot');
      }, wait: 3800 },
      { say: 'すばやく封じ込め、事実を把握し、<b>すべての期限を守る</b>。', run: function (a) {
        a.show('rgl4-bt-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Building for Multiple Jurisdictions ======================= */
  var N3 = notes('multi-jurisdiction', [
    ['h1', '# 複数の法域に対応する'],
    ['p1', '日本、EU、そしてカリフォルニア'],
    ['p2', '3 つのルール、1 つの製品'],
    ['', ''],
    ['h2', '# 全員に 1 つの厳しい基準'],
    ['p3', '- データマップ、暗号化、最小権限'],
    ['p4', '- 保存期間のジョブ、権利ポータル、手順書'],
    ['', ''],
    ['h3', '# そこに地域ごとの差分'],
    ['p5', '- 日本：利用目的の公表、PPC への報告'],
    ['p6', '- EU：目的ごとの根拠、72 時間の期限'],
    ['p7', '- カリフォルニア：販売・共有のオプトアウト'],
    ['', ''],
    ['h4', '# ルールはコードの分岐ではなくデータで'],
    ['p8', '  jp: purpose_notice, ppc_report'],
    ['p9', '  eu: basis_per_use, breach_72h'],
    ['p10', '  ca: opt_out_link, answer_45_days'],
    ['', ''],
    ['h5', '# 安くできるところは単純に'],
    ['p11', '- 社内の期限は全地域で 72 時間に統一'],
    ['', ''],
    ['h6', '# 最新に保つ'],
    ['p12', '- 地域ごとの責任者、年 1 回の見直し'],
    ['p13', '- 変更のたびに法務が承認']
  ]);
  var REGS = [
    ['rgl4-mj-jp', '日本 · APPI', 'purple', [['利用目的を公表'], ['第三者提供の前に同意'], ['一定の漏えい等は PPC へ報告']]],
    ['rgl4-mj-eu', 'EU · GDPR', 'blue', [['目的ごとの法的根拠'], ['当局へ 72 時間以内'], ['移転の法的根拠']]],
    ['rgl4-mj-ca', 'カリフォルニア · CCPA', 'amber', [['「Do Not Sell or Share」リンク'], ['知る、削除、訂正の権利'], ['45 日以内に回答']]]
  ];
  var BASE = ['データマップ', '暗号化', '最小権限', '保存期間ジョブ', '権利ポータル', '漏えい対応手順書'];
  var CA_DAYS = 45, CLOCK = 72;
  if (REGS.length !== 3 || BASE.length !== 6 || CA_DAYS !== 45 || CLOCK !== 72) throw new Error('multi-jurisdiction: data');
  S.push({
    level: 'pro', id: 'multi-jurisdiction', title: '複数の法域に対応する', pillar: 'グローバル', file: 'multi-jurisdiction.md',
    tag: '全員に 1 つの<b>厳しい共通の基準</b>、そこに<b>地域ごとの差分を設定で</b>。国ごとに別の製品は作りません。',
    code: N3.code,
    html:
      REGS.map(function (r, k) { return list(r[0], 18 + k * 262, 14, 240, r[1], r[3].map(function (d) { return ['+', d[0], '', r[2]]; }), r[2] + ' rgl4-col'); }).join('') +
      I('rgl4-mj-base', 18, 196, '<div class="hd">共通の基準：全地域</div><div class="rgl4-chips">' +
        BASE.map(function (b) { return '<span>✓ ' + b + '</span>'; }).join('') + '</div>', { w: 764, cls: 'card green hidden' }) +
      svg(wire('rgl4-mj-w', 'M 160 326 L 206 326')) +
      node('rgl4-mj-u', 18, 286, 140, '🧑', '新規ユーザー', 'ベルリンから', 'gray') +
      I('rgl4-mj-cfg', 210, 290, '<div class="hd">地域ルール（設定）</div><div class="rgl-note" id="rgl4-mj-cv">地域：?</div>', { w: 230, cls: 'card blue hidden' }) +
      tag('rgl4-mj-clk', 470, 298, '社内共通の期限： ' + CLOCK + ' 時間（全地域）', 'green') +
      tag('rgl4-mj-own', 470, 340, '地域ごとの責任者 · 年 1 回の見直し', 'purple') +
      moral('rgl4-mj-moral', '全員に厳しい基準、地域のルールは設定で'),
    steps: [
      { line: N3.at('h1', 'p1', 'p2'), say: 'KumoCart はすでに日本と EU で展開し、新たに<b>カリフォルニア</b>へ。3 つのルール、1 つの製品です。', run: function (a) {
        REGS.forEach(function (r) { a.show(r[0]); });
      }, wait: 3600 },
      { line: N3.at('h2', 'p3', 'p4'), say: 'よい実践の大半はどこでも同じなので、KumoCart は全ユーザーに 1 つの<b>厳しい共通の基準</b>を作ります。', run: function (a) {
        a.show('rgl4-mj-base');
      }, wait: 3800 },
      { line: N3.at('h3', 'p5'), say: '次に<b>地域ごとの差分</b>。日本：利用目的の公表、第三者提供の前の同意、個人情報保護委員会への報告。', run: function (a) {
        rows(a, 'rgl4-mj-jp', [0, 1, 2]);
      }, wait: 3800 },
      { line: N3.at('p6'), say: 'EU：目的ごとの法的根拠、<b>72 時間</b>の漏えい通知の期限、すべての移転の法的根拠。', run: function (a) {
        rows(a, 'rgl4-mj-eu', [0, 1, 2]);
      }, wait: 3800 },
      { line: N3.at('p7'), say: 'カリフォルニア：「Do Not Sell or Share」リンク、知る・削除・訂正の権利、そして <b>' + CA_DAYS + ' 日以内</b>の回答。', run: function (a) {
        rows(a, 'rgl4-mj-ca', [0, 1, 2]);
      }, wait: 4000 },
      { line: N3.at('h4', 'p8', 'p9', 'p10'), say: '差分はコードの分岐ではなく<b>データ</b>として持ちます。ベルリンからの新規ユーザーには、1 つの表から EU のルールが適用されます。', run: function (a) {
        a.show('rgl4-mj-u rgl4-mj-cfg'); a.draw('rgl4-mj-w'); a.send('rgl4-mj-u', 'rgl4-mj-cfg', 'eu');
        a.later(600, function () { a.set('rgl4-mj-cv', '地域：<b>eu</b> → basis_per_use, breach_72h'); a.add('rgl4-mj-eu', 'glow'); });
      }, wait: 4000 },
      { line: N3.at('h5', 'p11'), say: '安くできるところは単純に：インシデントの社内期限は全地域で <b>' + CLOCK + '時間</b>に統一。まずどの法律かを調べる必要がありません。', run: function (a) {
        a.rm('rgl4-mj-eu', 'glow'); a.show('rgl4-mj-clk');
      }, wait: 3800 },
      { line: N3.at('h6', 'p12', 'p13'), say: '法律は変わります。地域ごとに<b>責任者</b>を置き、年 1 回見直し、表の変更は毎回法務が承認します。', run: function (a) {
        a.show('rgl4-mj-own');
      }, wait: 3600 },
      { say: '全員に厳しい基準、<b>地域のルールは設定で</b>。', run: function (a) {
        a.show('rgl4-mj-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'compliance-checklist': {
      facts: [
        ['データマップ', '個人データの台帳：何を、誰の、どこに保存し、なぜ、誰が受け取り、どれくらいの期間'],
        ['DPIA', '大規模なプロファイリングなど、高リスクな処理の前に必要な GDPR の影響評価'],
        ['証跡', '各項目の証拠へのリンク：契約、スクリーンショット、テスト報告、ジョブのログ'],
        ['責任者', '項目ごとに名前のある 1 人。チームではない'],
        ['Go / no-go', '責任ある人による日付入りの判断。受け入れたリスクがあれば書き残す']
      ],
      pitfalls: [
        '証跡なしで項目にチェックを付け、後で誰も証明できない。',
        'リリース時に一度だけチェックリストを使い、その後は使わない。',
        '第三者にデータを送る SDK や分析タグを忘れる。'
      ],
      uses: [
        '個人データに触れる機能すべてについて、リリース手順にゲートを設ける。',
        '顧客のベンダー評価に、用意した証跡ですぐ答える。',
        '日本 + EU のリリース：APPI と GDPR の両方の項目を入れた 1 つのチェックリスト。'
      ],
      interview: [
        { q: 'プライバシーのチェックリストの最初の項目は何で、なぜですか？', a: 'データマップです。どんなデータを、どこに、なぜ持っているか分かるまで、法的根拠の選択も、通知の作成も、権利への対応も、移転の計画もできません。' },
        { q: 'リリースの 1 週間前にギャップが見つかりました。どうしますか？', a: '見える化し、最小限の本当の解決策（例：集計値だけを送る）を探すか、その部分のリリースを延期します。会社が受け入れるリスクと、誰が受け入れたかを書き残します。' }
      ]
    },
    'breach-timeline': {
      facts: [
        ['認識', 'GDPR の 72 時間は、管理者が漏えいを認識した時点から数える'],
        ['GDPR', '当局：不当な遅滞なく、可能なら 72 時間以内。本人：高リスクなら不当な遅滞なく'],
        ['APPI', '報告対象の漏えい等：個人情報保護委員会へ速やかに速報、30 日以内（不正目的の場合は 60 日以内）に確報、そして本人への通知'],
        ['HIPAA', '本人へ発見から遅くとも 60 日以内。1 つの州で 500 人以上：メディアと HHS にも'],
        ['カードデータ', 'アクワイアラーとカードブランドのルールに従う：通常はすぐに伝える'],
        ['証跡', '後始末の前にログとスナップショットを保全する']
      ],
      pitfalls: [
        'すべての事実がそろうまで通知を待つ：報告は段階的にできる。',
        '影響を受けたシステムを消去し、証拠を失う。',
        'どんなデータか、何をすべきかを書かない、あいまいな顧客向けメッセージ。'
      ],
      uses: [
        '法律ごとの期限表と、下書き済みのメッセージを入れた手順書。',
        '法務、広報、サポート、エンジニアリングで年 2 回の机上訓練。',
        'この件だけでなく、根本原因の種類ごと止めるガードレール（コードとしてのポリシー）。'
      ],
      interview: [
        { q: 'GDPR の 72 時間のカウントはいつ始まりますか？', a: '管理者が個人データの漏えいを認識したとき、つまり起きたことについて合理的な確信を持ったときです。調査が終わったときではありません。' },
        { q: '顧客への漏えい通知には何を書きますか？', a: '何が起きたか、どんなデータが関係したか、どう対応しているか、本人がすべきこと（例：フィッシングへの注意）、連絡先を、平易な言葉で書きます。' }
      ]
    },
    'multi-jurisdiction': {
      facts: [
        ['共通基準 + 差分', '厳しい共通の基準 1 つと、地域ごとの小さな追加'],
        ['ルールをデータで', '地域ごとの動き（通知、同意、期限）を、別のコードではなく設定の表に'],
        ['CCPA / CPRA', 'カリフォルニア州法：知る・削除・訂正の権利、販売・共有のオプトアウト、45 日以内に回答（延長可）'],
        ['APPI', '利用目的の公表、第三者提供の同意、個人情報保護委員会への漏えい等報告'],
        ['GDPR', '目的ごとの法的根拠、当局への 72 時間以内の通知、移転の法的根拠']
      ],
      pitfalls: [
        '国ごとにコードをコピーし、修正が一部の地域にしか入らない。',
        'ユーザーではなくサーバーの場所で地域を決める。',
        'ある法律への準拠で別の法律もカバーできると思い込む：重なるが違う。'
      ],
      uses: [
        '登録、同意、権利、インシデントの各ツールが読み込む地域ルール表。',
        '地域ごとに名前のある責任者がいる、年 1 回の規制の見直し。',
        '機能が届く地域から自動で作るリリースチェックリスト。'
      ],
      interview: [
        { q: 'GDPR、APPI、CCPA に同時に対応するには、どう設計しますか？', a: '全員に厳しい共通の基準（データマップ、セキュリティ、保存期間、権利ポータル、インシデント手順書）を作り、地域ごとの差分を設定で加えます。地域ごとに責任者を置き、変更は法務がレビューします。' },
        { q: 'なぜ社内のインシデント期限を 1 つにするのですか？', a: '短い社内期限を 1 つ（例：72 時間）にすれば、対応の前にどの法律が適用されるか確認する必要がなく、最も厳しい共通のケースも満たせます。' }
      ]
    }
  });
})();
