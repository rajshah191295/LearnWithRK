/* Site Reliability Engineering track: Foundations lessons (level 'core'):
 * what SRE is, SLI / SLO / SLA, counting nines, error budgets.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` values are 0-indexed note lines
 * (plain numbers, so the Japanese copy, which keeps one string per line, stays aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest;
 * wires() draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Companies and people are fictional. CSS: core.css (every class and id starts with tsre-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fmt = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="tsre-li">' + h + '</div>'; };
  var side = function (a, id, h, lines) { a.text(id, hd(h) + lines.map(li).join('')); };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tsre-moral hidden' }); };
  var check = function (ok, name) { if (!ok) throw new Error('sre-data-' + name); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var S = [];

  /* ======================= 1. What SRE is ======================= */
  /* scaling: traffic (millions of users) vs people needed for manual ops vs an automated team */
  var SC_USERS = [1, 2, 4, 8];
  var SC_MANUAL = SC_USERS.map(function (u) { return u * 2; });
  var SC_AUTO = [2, 3, 3, 4];
  check(SC_MANUAL[3] === 16 && SC_AUTO[3] === 4, 'what-is-sre-scale');
  /* the user's path: phone network, home ISP, your service */
  var PATH = [['モバイル回線', 99.0], ['自宅の ISP', 99.9], ['あなたのサービス', 99.99]];
  var PATH_ALL = PATH.reduce(function (p, s) { return p * s[1] / 100; }, 1) * 100;
  check(Math.abs(PATH_ALL - 98.89) < 0.01, 'what-is-sre-path');
  var A_ALL = ['tsre-a-title', 'tsre-a-dev', 'tsre-a-ops', 'tsre-a-wall', 'tsre-a-sre', 'tsre-a-th', 'tsre-a-tops', 'tsre-a-teng', 'tsre-a-tcap',
    'tsre-a-ch', 'tsre-a-leg', 'tsre-a-p0', 'tsre-a-p1', 'tsre-a-p2', 'tsre-a-pall', 'tsre-a-prs', 'tsre-a-devops', 'tsre-a-srebox', 'tsre-a-side', 'tsre-a-moral']
    .concat([0, 1, 2, 3].map(function (k) { return 'tsre-a-m' + k; }), [0, 1, 2, 3].map(function (k) { return 'tsre-a-u' + k; }),
      [0, 1, 2, 3].map(function (k) { return 'tsre-a-x' + k; }));
  var A_W = ['tsre-a-w0', 'tsre-a-w1', 'tsre-a-w2', 'tsre-a-w3', 'tsre-a-w4'];
  var A_CH = [0, 1, 2, 3].map(function (k) { return 'tsre-a-m' + k + ' tsre-a-u' + k + ' tsre-a-x' + k; }).join(' ') + ' tsre-a-ch tsre-a-leg';
  var A_PATH = 'tsre-a-p0 tsre-a-p1 tsre-a-p2 tsre-a-pall';
  var chBase = 330, chUnit = 14;
  S.push({
    level: 'core', id: 'what-is-sre', title: 'サイト信頼性エンジニアリングとは', pillar: '基本', file: 'sre.md',
    tag: 'SRE は<b>ソフトウェアエンジニアリング</b>で本番を運用します。Dev と Ops の争いの代わりに、共有の信頼性目標をひとつ持ちます。',
    code: [
      '# サイト信頼性エンジニアリング（SRE）',
      '本番運用にソフトウェアエンジニアリングを使う',
      '2003 年ごろ Google で始まった（Ben Treynor Sloss）',
      '',
      '# 昔の分担',
      'Dev：機能を早く出す',
      'Ops：システムを安定させる、だから変更はゆっくり',
      '同じシステム、反対の目標 → 摩擦',
      '',
      '# SRE の答え',
      '共有された、測れる信頼性目標をひとつ',
      '手作業の運用は時間の約 50% までに抑える',
      '残りはエンジニアリングに：自動化、修正',
      '',
      '# なぜスケールが必要か',
      '手作業の運用はトラフィックとともに増える。コードは増えない',
      '',
      '# 100% は間違った目標',
      'ユーザーには 99.99% と 100% の違いがわからない',
      '9 をひとつ増やすごとに、ずっと高くつく',
      '',
      '# 中心となるプラクティス（このトラック）',
      'SLO · エラーバジェット · トイル · インシデント · ポストモーテム',
      '',
      '# SRE と DevOps',
      'DevOps：責任を共有する文化',
      'SRE：それを実践する具体的な方法のひとつ'
    ].join('\n'),
    html: svg(
      wire('tsre-a-w0', 'M 220 120 L 290 120', { cls: 'tsre-wred', marker: 'none' }) +
      wire('tsre-a-w1', 'M 130 170 L 210 236', {}) + wire('tsre-a-w2', 'M 390 170 L 310 236', {}) +
      wire('tsre-a-w3', 'M 172 160 L 200 160', {}) + wire('tsre-a-w4', 'M 352 160 L 380 160', {})) +
      I('tsre-a-title', 40, 110, '<b>SRE</b><small>サイト信頼性エンジニアリング</small>', { w: 440, cls: 'tsre-mid hidden' }) +
      I('tsre-a-dev', 40, 70, hd('開発チーム') + '<div class="row"><span class="chip blue">機能を出す</span></div>', { w: 180, cls: 'card blue hidden' }) +
      I('tsre-a-ops', 300, 70, hd('運用チーム') + '<div class="row"><span class="chip amber">安定させる</span></div>', { w: 180, cls: 'card amber hidden' }) +
      I('tsre-a-wall', 196, 30, '変更 = リスク', { w: 128, cls: 'tsre-tag red hidden' }) +
      I('tsre-a-sre', 150, 240, hd('SRE') + '<div class="row"><span class="chip green">共有目標：99.9%</span></div>', { w: 220, cls: 'card green hidden' }) +
      I('tsre-a-th', 40, 318, 'SRE の 1 週間', { w: 440, cls: 'tsre-cap hidden' }) +
      I('tsre-a-tops', 40, 342, '<span>運用作業 ≤ 50%</span>', { w: 220, h: 34, cls: 'tsre-seg amber hidden' }) +
      I('tsre-a-teng', 260, 342, '<span>エンジニアリング ≥ 50%</span>', { w: 220, h: 34, cls: 'tsre-seg green hidden' }) +
      I('tsre-a-tcap', 236, 382, '上限', { w: 48, cls: 'tsre-tag amber hidden' }) +
      I('tsre-a-ch', 40, 40, 'サービス運用に必要な人数', { w: 440, cls: 'tsre-cap hidden' }) +
      SC_USERS.map(function (u, k) {
        var x = 70 + k * 105;
        return I('tsre-a-m' + k, x, chBase - SC_MANUAL[k] * chUnit, '<span>' + SC_MANUAL[k] + '</span>', { w: 36, h: SC_MANUAL[k] * chUnit, cls: 'tsre-col amber hidden' }) +
          I('tsre-a-u' + k, x + 40, chBase - SC_AUTO[k] * chUnit, '<span>' + SC_AUTO[k] + '</span>', { w: 36, h: SC_AUTO[k] * chUnit, cls: 'tsre-col green hidden' }) +
          I('tsre-a-x' + k, x - 10, chBase + 6, fmt('{0} 百万ユーザー', u), { w: 96, cls: 'tsre-ax tsre-c hidden' });
      }).join('') +
      I('tsre-a-leg', 40, 366, '<span class="chip amber">手作業の運用</span> <span class="chip green">自動化（SRE）</span>', { w: 440, cls: 'tsre-c hidden' }) +
      PATH.map(function (p, k) {
        return I('tsre-a-p' + k, 30 + k * 172, 130, '<b>' + p[0] + '</b><small>' + p[1] + '%</small>', { w: 142, h: 60, cls: 'tsre-node ' + (k === 2 ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      I('tsre-a-pall', 80, 220, fmt('ユーザーが感じる値：{0}%', PATH_ALL.toFixed(2)), { w: 360, cls: 'tsre-tag blue hidden' }) +
      I('tsre-a-prs', 30, 60, hd('このトラックのプラクティス') +
        '<div class="row"><span class="chip blue">SLI と SLO</span><span class="chip green">エラーバジェット</span><span class="chip amber">トイル</span></div>' +
        '<div class="row"><span class="chip red">インシデントとオンコール</span><span class="chip purple">ブレームレス・ポストモーテム</span></div>', { w: 460, cls: 'card gray hidden' }) +
      I('tsre-a-devops', 30, 220, hd('DevOps') + li('文化：Dev と Ops が責任を共有する'), { w: 220, cls: 'card blue hidden' }) +
      I('tsre-a-srebox', 270, 220, hd('SRE') + li('具体的な方法：目標、予算、役割'), { w: 220, cls: 'card green hidden' }) +
      I('tsre-a-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-a-moral', 10, 396, 510, '本番運用をソフトウェアの問題として扱う'),
    steps: [
      { line: [0, 1, 2], say: '<b>サイト信頼性エンジニアリング</b>（SRE）は、本番運用をソフトウェアの問題として扱います。2003 年ごろ Google で始まりました。', run: function (a) {
        side(a, 'tsre-a-side', 'SRE とは', ['サービスを<b>信頼でき</b>、速く、効率よく保つためにコードを書くエンジニアです。', '今では多くの会社に SRE チームや SRE の役割があります。']);
        paint(a, A_ALL, 'tsre-a-title tsre-a-side'); wires(a, A_W, '');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: '昔の分担：<b>Dev</b> は出荷で、<b>Ops</b> は安定で評価されます。リリースのたびに争いになります。', run: function (a) {
        side(a, 'tsre-a-side', '昔の分担', ['Dev は変更を押し出し、Ops は変更をすべてリスクと見ます。', 'リリースは遅くなり、非難が増え、誰も全体に責任を持ちません。']);
        paint(a, A_ALL, 'tsre-a-dev tsre-a-ops tsre-a-wall tsre-a-side'); wires(a, A_W, 'tsre-a-w0');
        a.send('tsre-a-dev', 'tsre-a-wall', 'リリース', 'bad');
      }, wait: 3800 },
      { line: [9, 10], say: 'SRE は意見の代わりに、両者が合意した<b>共有の測れる目標</b>を置きます。たとえば「リクエストの 99.9% が良好」です。', run: function (a) {
        side(a, 'tsre-a-side', '目標はひとつ', ['目標は<b>ユーザー</b>が必要とする水準から決めます。', '上回っていれば速く出す。下回れば速度を落として直す。']);
        paint(a, A_ALL, 'tsre-a-dev tsre-a-ops tsre-a-sre tsre-a-side'); wires(a, A_W, 'tsre-a-w1 tsre-a-w2');
        a.flash('tsre-a-sre');
      }, wait: 3800 },
      { line: [11, 12], say: 'SRE は<b>手作業の運用を時間の約半分に抑えます</b>。残りは将来の作業をなくすエンジニアリングに使います。', run: function (a) {
        side(a, 'tsre-a-side', '50% の上限', ['チケット、呼び出し、手作業：多くても約半分まで。', '超えそうなら、作業を差し戻すか自動化します。']);
        paint(a, A_ALL, 'tsre-a-sre tsre-a-th tsre-a-tops tsre-a-teng tsre-a-tcap tsre-a-side'); wires(a, A_W, '');
      }, wait: 3800 },
      { line: [14, 15], say: fmt('トラフィックが {0} 倍になると、手作業の運用には {0} 倍の人が必要です（{1} → {2}）。自動化した運用ははるかにゆっくり増えます（{3} → {4}）。', SC_USERS[3], SC_MANUAL[0], SC_MANUAL[3], SC_AUTO[0], SC_AUTO[3]), run: function (a) {
        side(a, 'tsre-a-side', 'なぜスケールが必要か', ['人はトラフィックに合わせて増やせませんが、コードは増やせます。', '数字は架空ですが、形は本物です。']);
        paint(a, A_ALL, A_CH + ' tsre-a-side'); wires(a, A_W, '');
        a.flash('tsre-a-m3');
      }, wait: 4000 },
      { line: [17, 18], say: fmt('ユーザーはほかのシステムを通ってあなたに届きます。あなたのサービスが 99.99% でも、ユーザーが感じるのは約 {0}% です。', PATH_ALL.toFixed(2)), run: function (a) {
        side(a, 'tsre-a-side', '100% は間違った目標', ['携帯回線や自宅の ISP はあなたより頻繁に落ちます。', 'あなたの最後の 9 はユーザーには見えません。']);
        paint(a, A_ALL, A_PATH + ' tsre-a-side'); wires(a, A_W, 'tsre-a-w3 tsre-a-w4');
      }, wait: 4000 },
      { line: [19], say: '9 を増やすたびに冗長化、慎重なリリース、人手が必要です。だから<b>ユーザーが満足する最も低い目標</b>を選びます。', run: function (a) {
        side(a, 'tsre-a-side', '9 は高くつく', ['リージョンも自動化も増え、変更はより慎重に。', '信頼性は値段のある機能で、無料のおまけではありません。']);
        paint(a, A_ALL, A_PATH + ' tsre-a-side'); wires(a, A_W, 'tsre-a-w3 tsre-a-w4');
        a.flash('tsre-a-p2');
      }, wait: 3800 },
      { line: [21, 22], say: 'SRE の中心となるプラクティスで、このトラックの残りの内容です：<b>SLO、エラーバジェット、トイル、インシデント、ポストモーテム</b>。', run: function (a) {
        side(a, 'tsre-a-side', 'トラックの地図', ['基礎：目標と予算。', '次にシグナル、アラート、オンコール、インシデント、安全なリリース。']);
        paint(a, A_ALL, 'tsre-a-prs tsre-a-side'); wires(a, A_W, '');
      }, wait: 3600 },
      { line: [24, 25, 26], say: 'DevOps は責任を共有する文化、SRE は数字・役割・ルールで<b>それを実践する具体的な方法のひとつ</b>です。', run: function (a) {
        side(a, 'tsre-a-side', 'SRE と DevOps', ['対立するものではありません。', '多くのチームが DevOps の文化と SRE のプラクティスを一緒に使っています。']);
        paint(a, A_ALL, 'tsre-a-prs tsre-a-devops tsre-a-srebox tsre-a-side tsre-a-moral'); wires(a, A_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. SLI, SLO and SLA ======================= */
  var SL_SEEN = 1003000, SL_HEALTH = 3000, SL_VALID = SL_SEEN - SL_HEALTH;
  var SL_ERR = 600, SL_SLOW = 200, SL_GOOD = SL_VALID - SL_ERR - SL_SLOW;
  var SL_SLI = 100 * SL_GOOD / SL_VALID;
  var SL_SLO = 99.9, SL_SLA = 99.5;
  check(SL_VALID === 1000000 && SL_GOOD === 999200 && near(SL_SLI, 99.92), 'sli');
  /* the same month measured at three places */
  var SL_TAP = [['サーバー', 99.95], ['ロードバランサー', 99.92], ['クライアントアプリ', 99.8]];
  /* ruler: 99.0% .. 100% over 440 px from x=40 */
  var rx = function (p) { return Math.round(40 + (p - 99) * 440); };
  var B_ALL = ['tsre-b-users', 'tsre-b-api', 'tsre-b-cnt', 'tsre-b-bad', 'tsre-b-rule', 'tsre-b-r0', 'tsre-b-r1', 'tsre-b-slo', 'tsre-b-act', 'tsre-b-sla', 'tsre-b-cred',
    'tsre-b-lb', 'tsre-b-t0', 'tsre-b-t1', 'tsre-b-t2', 'tsre-b-kinds', 'tsre-b-buf', 'tsre-b-side', 'tsre-b-moral'];
  var B_W = ['tsre-b-w0', 'tsre-b-w1', 'tsre-b-w2'];
  var B_RULE = 'tsre-b-rule tsre-b-r0 tsre-b-r1';
  var cnt = function (a, mode) {
    var rows = '<div class="field"><i>観測したリクエスト</i><b>' + num(SL_SEEN) + '</b></div>' +
      '<div class="field"><i>ヘルスチェック（対象外）</i><b>−' + num(SL_HEALTH) + '</b></div>' +
      '<div class="field"><i>有効</i><b>' + num(SL_VALID) + '</b></div>';
    if (mode > 0) rows += '<div class="field"><i>良好</i><b>' + num(SL_GOOD) + '</b></div>' +
      '<div class="field tsre-hl"><i>SLI = 良好 ÷ 有効</i><b>' + SL_SLI.toFixed(2) + '%</b></div>';
    a.text('tsre-b-cnt', hd('チェックアウト · 30 日') + rows);
  };
  S.push({
    level: 'core', id: 'sli-slo-sla', title: 'SLI、SLO、SLA', pillar: '目標', file: 'targets.md',
    tag: '<b>SLI</b> はユーザーの体験を測り、<b>SLO</b> はその目標、<b>SLA</b> は契約上のよりゆるい約束です。',
    code: [
      '# SLI · サービスレベル指標',
      'ユーザーが感じることの測定値',
      'SLI = 良好なイベント ÷ 有効なイベント × 100',
      '例：500 ms 未満で成功したチェックアウトのリクエスト',
      '',
      '# SLO · サービスレベル目標',
      '一定の期間における SLI の社内目標',
      '例：直近 30 日でチェックアウトの 99.9% が良好',
      '',
      '# SLA · サービスレベル合意',
      '顧客との契約。違反にはペナルティ',
      'SLO よりゆるく設定：99.5% → サービスクレジット',
      '',
      '# 良い SLI',
      'ユーザーの近くで測る（ロードバランサー、クライアント）',
      '可用性、レイテンシ、正確さ、鮮度',
      '',
      '# 厳しさの順',
      'SLA（最もゆるい）< SLO < 実際の達成値'
    ].join('\n'),
    html: svg(wire('tsre-b-w0', 'M 140 95 L 330 95', {}) + wire('tsre-b-w1', 'M 140 95 L 200 95', {}) + wire('tsre-b-w2', 'M 330 95 L 380 95', {})) +
      I('tsre-b-users', 30, 70, '<b>ユーザー</b><small>Kaede Shop アプリ</small>', { w: 110, h: 50, cls: 'tsre-node blue hidden' }) +
      I('tsre-b-api', 330, 70, '<b>チェックアウト API</b><small>/pay</small>', { w: 150, h: 50, cls: 'tsre-node green hidden' }) +
      I('tsre-b-lb', 200, 70, '<b>ロードバランサー</b>', { w: 130, h: 50, cls: 'tsre-node gray hidden' }) +
      I('tsre-b-cnt', 30, 150, '', { w: 300, cls: 'card gray hidden' }) +
      I('tsre-b-bad', 340, 150, hd('良好でない') + '<div class="field"><i>エラー（5xx）</i><b>' + SL_ERR + '</b></div>' +
        '<div class="field"><i>500 ms より遅い</i><b>' + SL_SLOW + '</b></div>', { w: 170, cls: 'card red hidden' }) +
      I('tsre-b-rule', 40, 300, '', { w: 440, h: 8, cls: 'tsre-rule hidden' }) +
      I('tsre-b-r0', 20, 314, '99.0%', { w: 40, cls: 'tsre-ax tsre-c hidden' }) +
      I('tsre-b-r1', 460, 314, '100%', { w: 40, cls: 'tsre-ax tsre-c hidden' }) +
      I('tsre-b-sla', rx(SL_SLA) - 50, 272, 'SLA ' + SL_SLA + '%', { w: 100, cls: 'tsre-mark amber hidden' }) +
      I('tsre-b-slo', rx(SL_SLO) - 104, 272, 'SLO ' + SL_SLO + '%', { w: 100, cls: 'tsre-mark blue hidden' }) +
      I('tsre-b-act', rx(SL_SLI) - 10, 330, '実際 ' + SL_SLI.toFixed(2) + '%', { w: 120, cls: 'tsre-mark green tsre-up hidden' }) +
      I('tsre-b-cred', 40, 340, '99.5% 未満 → 10% のサービスクレジット', { w: 300, cls: 'tsre-tag amber hidden' }) +
      SL_TAP.map(function (t, k) {
        return I('tsre-b-t' + k, [350, 210, 30][k], 140, '<b>' + t[1] + '%</b><small>' + t[0] + '</small>', { w: 130, h: 50, cls: 'tsre-node ' + (k === 2 ? 'blue' : 'gray') + ' hidden' });
      }).join('') +
      I('tsre-b-kinds', 30, 220, hd('よく使う SLI の種類') +
        '<div class="field"><i>可用性</i><b>成功したリクエスト</b></div>' +
        '<div class="field"><i>レイテンシ</i><b>500 ms 未満のリクエスト</b></div>' +
        '<div class="field"><i>正確さ</i><b>正しい答え</b></div>' +
        '<div class="field"><i>鮮度</i><b>1 分以内のデータ</b></div>', { w: 460, cls: 'card blue hidden' }) +
      I('tsre-b-buf', 40, 200, 'SLA &lt; SLO &lt; 実際：両側にバッファ', { w: 440, cls: 'tsre-tag blue hidden' }) +
      I('tsre-b-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-b-moral', 10, 396, 510, 'ユーザーの体験を測り、目指す値より控えめに約束する'),
    steps: [
      { line: [0, 1], say: '<b>SLI</b>（サービスレベル指標）は、ユーザーが実際に感じること、たとえばチェックアウトが動くかを追う数値です。', run: function (a) {
        side(a, 'tsre-b-side', 'SLI', ['Kaede Shop（架空）は<b>チェックアウト</b>を測ります。', 'リクエストはすべてイベントで、良好か良好でないかのどちらかです。']);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
        a.send('tsre-b-users', 'tsre-b-api', '200 OK', 'ok'); a.later(500, function () { a.send('tsre-b-users', 'tsre-b-api', '503', 'bad'); });
      }, wait: 3600 },
      { line: [2], say: fmt('<b>有効な</b>イベントだけを数えます。ヘルスチェックを除くと、30 日で実際のチェックアウトリクエストは {0} 件です。', num(SL_VALID)), run: function (a) {
        side(a, 'tsre-b-side', '有効なイベント', ['ロボット、ヘルスチェック、テストのトラフィックはユーザーではありません。', '何を数えるかを文書で決めます。']);
        cnt(a, 0);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-cnt tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
      }, wait: 3800 },
      { line: [3], say: fmt('リクエストが<b>良好</b>なのは、成功し、かつ十分速いときだけです。エラー {0} 件と遅いもの {1} 件を除くと、SLI は {2}% です。', SL_ERR, SL_SLOW, SL_SLI.toFixed(2)), run: function (a) {
        side(a, 'tsre-b-side', '良好 = 動いて、速い', ['9 秒かかるチェックアウトは、ユーザーにとって成功ではありません。', 'ひとつの SLI で両方の条件をまとめられます。']);
        cnt(a, 1);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-cnt tsre-b-bad tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
        a.flash('tsre-b-bad');
      }, wait: 4000 },
      { line: [5, 6, 7], say: fmt('<b>SLO</b> は目標です：直近 30 日で {0}% が良好。{1}% なのでチームはわずかに上回っています。', SL_SLO, SL_SLI.toFixed(2)), run: function (a) {
        side(a, 'tsre-b-side', 'SLO', ['チームが持つ社内の目標です。', 'ローリングウィンドウ：常に直近 30 日。']);
        paint(a, B_ALL, B_RULE + ' tsre-b-slo tsre-b-act tsre-b-side'); wires(a, B_W, '');
        a.flash('tsre-b-act');
      }, wait: 3800 },
      { line: [9, 10, 11], say: fmt('<b>SLA</b> はお金がからむ契約です。ゆるく（{0}%）設定して、SLO を外しても支払いが発生しないようにします。', SL_SLA), run: function (a) {
        side(a, 'tsre-b-side', 'SLA', ['営業と法務が書き、クレジットや返金を含みます。', 'SLA のないサービスもありますが、SLO はすべてのサービスに必要です。']);
        paint(a, B_ALL, B_RULE + ' tsre-b-slo tsre-b-act tsre-b-sla tsre-b-cred tsre-b-side'); wires(a, B_W, '');
        a.flash('tsre-b-sla');
      }, wait: 4000 },
      { line: [13, 14], say: 'どこで測るかが重要です。<b>クライアントアプリ</b>は、ネットワーク上のタイムアウトなど、サーバーが記録しない失敗も見ます。', run: function (a) {
        side(a, 'tsre-b-side', 'ユーザーの近くで測る', ['届かなかったリクエストはサーバーのログに残りません。', 'ロードバランサーは手軽で良い中間地点です。']);
        paint(a, B_ALL, 'tsre-b-users tsre-b-lb tsre-b-api tsre-b-t0 tsre-b-t1 tsre-b-t2 tsre-b-side'); wires(a, B_W, 'tsre-b-w1 tsre-b-w2');
      }, wait: 3800 },
      { line: [15], say: 'よく使う SLI の種類：<b>可用性、レイテンシ、正確さ、鮮度</b>。ユーザーが気にするものに合う少数を選びます。', run: function (a) {
        side(a, 'tsre-b-side', '少なく、よく選んだ SLI', ['ユーザージャーニーごとに 2〜3 個で十分なことが多いです。', 'SLI が多すぎると、誰もどれも見なくなります。']);
        paint(a, B_ALL, 'tsre-b-users tsre-b-api tsre-b-kinds tsre-b-side'); wires(a, B_W, 'tsre-b-w0');
      }, wait: 3600 },
      { line: [17, 18], say: '順序は常に <b>SLA &lt; SLO &lt; 実際</b>です。SLO は契約が破られるずっと前に警告してくれます。', run: function (a) {
        side(a, 'tsre-b-side', 'ふたつのバッファ', ['実際が SLO より上：変更する余裕。', 'SLO が SLA より上：お金を失う前に対応する時間。']);
        paint(a, B_ALL, B_RULE + ' tsre-b-slo tsre-b-act tsre-b-sla tsre-b-buf tsre-b-side tsre-b-moral'); wires(a, B_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Counting nines ======================= */
  var N_MIN = 30 * 24 * 60;
  var N_LV = [99, 99.9, 99.99, 99.999];
  var N_DOWN = N_LV.map(function (p) { return (100 - p) / 100 * N_MIN; });
  check(N_MIN === 43200 && Math.round(N_DOWN[0]) === 432 && Math.abs(N_DOWN[1] - 43.2) < 1e-6 && Math.abs(N_DOWN[2] - 4.32) < 1e-6 && Math.round(N_DOWN[3] * 60) === 26, 'nines');
  var N_LBL = ['432 分', '43.2 分', '4.32 分', '約 26 秒'];
  /* log-scale bar widths: 0.432 min .. 432 min */
  var nW = function (m) { return Math.round(40 + 95 * Math.log10(m / 0.432)); };
  var N_DEP = 99.9, N_SER = Math.pow(N_DEP / 100, 3) * 100;
  var N_REP = 99, N_PAR = (1 - Math.pow(1 - N_REP / 100, 2)) * 100;
  check(Math.abs(N_SER - 99.7) < 0.01 && near(N_PAR, 99.99), 'nines-deps');
  /* a human response: page, wake up, log in, look */
  var N_RESP = [['呼び出し', 1], ['起きて応答', 3], ['ログイン', 2], ['原因を探す', 10]];
  var N_RESP_T = N_RESP.reduce(function (s, r) { return s + r[1]; }, 0);
  check(N_RESP_T === 16, 'nines-resp');
  var C_BARS = [0, 1, 2, 3].map(function (k) { return 'tsre-c-l' + k + ' tsre-c-b' + k; });
  var C_ALL = ['tsre-c-f', 'tsre-c-cap', 'tsre-c-resp', 'tsre-c-rt', 'tsre-c-d0', 'tsre-c-d1', 'tsre-c-d2', 'tsre-c-dres', 'tsre-c-dnote', 'tsre-c-r0', 'tsre-c-r1', 'tsre-c-rres', 'tsre-c-side', 'tsre-c-moral']
    .concat(C_BARS.join(' ').split(' '));
  var C_W = ['tsre-c-w0', 'tsre-c-w1', 'tsre-c-w2', 'tsre-c-w3'];
  var nBars = function (n) { return C_BARS.slice(0, n).join(' ') + ' tsre-c-cap'; };
  S.push({
    level: 'core', id: 'counting-nines', title: '9 の数とダウンタイム', pillar: '目標', file: 'nines.md',
    tag: '<b>9</b> がひとつ増えるごとに失敗の余地は 10 分の 1 になり、依存先が上限を決めます。',
    code: [
      '# 9 を数える',
      '99.9% = 「スリーナイン」',
      '許容ダウンタイム = (1 − 目標) × 期間',
      '',
      '# 30 日の期間 = 43,200 分',
      '99%     → 432 分（7.2 時間）',
      '99.9%   → 43.2 分',
      '99.99%  → 4.32 分',
      '99.999% → 約 26 秒',
      '',
      '# 9 がひとつ増えると余地は 10 分の 1',
      '人は 4 分では反応できない：自動化する',
      '',
      '# 依存は掛け算になる',
      '直列：A × B × C（3 × 99.9% ≈ 99.7%）',
      'ハードな依存先を上回ることはできない',
      '',
      '# 冗長化で 9 が増える',
      '並列：1 − (1 − A) × (1 − B)',
      '99% のレプリカ 2 つ → 99.99%（故障が独立なら）'
    ].join('\n'),
    html: svg(wire('tsre-c-w0', 'M 162 150 L 186 150', {}) + wire('tsre-c-w1', 'M 318 150 L 342 150', {}) +
      wire('tsre-c-w2', 'M 140 100 L 220 160', { marker: 'none' }) + wire('tsre-c-w3', 'M 140 230 L 220 180', { marker: 'none' })) +
      I('tsre-c-f', 40, 70, hd('許容ダウンタイム') + '<div class="tsre-big">(1 − 0.999) × 43,200 分 = <b>43.2 分</b></div>' +
        li('30 日あたり、目標 99.9% の場合'), { w: 450, cls: 'card blue hidden' }) +
      I('tsre-c-cap', 30, 40, '30 日あたりの許容ダウンタイム（対数目盛）', { w: 470, cls: 'tsre-cap hidden' }) +
      N_LV.map(function (p, k) {
        return I('tsre-c-l' + k, 20, 80 + k * 56, p + '%', { w: 76, h: 34, cls: 'tsre-blab hidden' }) +
          I('tsre-c-b' + k, 106, 80 + k * 56, '<span>' + N_LBL[k] + '</span>', { w: nW(N_DOWN[k]), h: 34, cls: 'tsre-bar ' + ['gray', 'blue', 'amber', 'red'][k] + ' hidden' });
      }).join('') +
      I('tsre-c-resp', 30, 312, N_RESP.map(function (r) { return '<span class="tsre-step" style="flex:' + (r[1] + 3) + '">' + r[0] + '<b>' + r[1] + ' 分</b></span>'; }).join(''), { w: 470, cls: 'tsre-strip hidden' }) +
      I('tsre-c-rt', 30, 366, fmt('人：約 {0} 分。99.99%：月 {1} 分', N_RESP_T, N_DOWN[2].toFixed(2)), { w: 470, cls: 'tsre-tag red hidden' }) +
      ['DNS', 'データベース', '決済'].map(function (n, k) {
        return I('tsre-c-d' + k, 30 + k * 156, 120, '<b>' + n + '</b><small>' + N_DEP + '%</small>', { w: 132, h: 60, cls: 'tsre-node gray hidden' });
      }).join('') +
      I('tsre-c-dres', 60, 210, fmt('3 つが直列：{0}%', N_SER.toFixed(2)), { w: 400, cls: 'tsre-tag amber hidden' }) +
      I('tsre-c-dnote', 60, 260, 'つまり 99.9% の約束はすでに守れない', { w: 400, cls: 'tsre-tag red hidden' }) +
      I('tsre-c-r0', 30, 70, '<b>レプリカ A</b><small>' + N_REP + '%</small>', { w: 110, h: 60, cls: 'tsre-node gray hidden' }) +
      I('tsre-c-r1', 30, 200, '<b>レプリカ B</b><small>' + N_REP + '%</small>', { w: 110, h: 60, cls: 'tsre-node gray hidden' }) +
      I('tsre-c-rres', 220, 140, fmt('同時に停止：1% × 1%<br><b>可用性：{0}%</b>', N_PAR.toFixed(2)), { w: 270, cls: 'card green hidden' }) +
      I('tsre-c-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-c-moral', 10, 396, 510, '得られて、払える分の 9 を選ぶ'),
    steps: [
      { line: [0, 1, 2], say: '目標は <b>9</b> の数で呼ばれます。99.9% はスリーナインです。残りの 0.1% が停止してよい時間です。', run: function (a) {
        side(a, 'tsre-c-side', 'パーセントから分へ', ['失敗の割合に期間を掛けます。', '30 日の期間は 30 × 24 × 60 = 43,200 分です。']);
        paint(a, C_ALL, 'tsre-c-f tsre-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: [4, 5], say: fmt('ツーナイン（99%）なら月 {0} 分、7 時間を超える停止が許されます。', Math.round(N_DOWN[0])), run: function (a) {
        side(a, 'tsre-c-side', 'ツーナイン', ['社内のレポートツールなら十分です。', 'ショップには痛い：ひと晩まるごと停止。']);
        paint(a, C_ALL, nBars(1) + ' tsre-c-side'); wires(a, C_W, '');
      }, wait: 3600 },
      { line: [6], say: fmt('スリーナインでは {0} 分。遅いロールバック 1 回で使い切ることもあります。', N_DOWN[1]), run: function (a) {
        side(a, 'tsre-c-side', 'スリーナイン', ['ユーザー向けウェブサービスでよく使われる SLO です。', '棒は対数目盛で、1 段ごとに 10 分の 1 です。']);
        paint(a, C_ALL, nBars(2) + ' tsre-c-side'); wires(a, C_W, '');
        a.flash('tsre-c-b1');
      }, wait: 3600 },
      { line: [7, 8], say: fmt('フォーナインでは月 {0} 分、ファイブナインでは約 26 秒です。', N_DOWN[2].toFixed(2)), run: function (a) {
        side(a, 'tsre-c-side', 'フォーナインとファイブナイン', ['たいていは基盤インフラだけです。', '複数リージョンと完全自動のフェイルオーバーが必要です。']);
        paint(a, C_ALL, nBars(4) + ' tsre-c-side'); wires(a, C_W, '');
      }, wait: 3600 },
      { line: [10, 11], say: fmt('人は修正を始めるまでに約 {0} 分かかります。フォーナインでは<b>自動化しか</b>間に合いません。', N_RESP_T), run: function (a) {
        side(a, 'tsre-c-side', '人は遅い', ['呼び出し、起床、ログインに何分もかかります。', '高い目標には自動の検知と復旧が必要です。']);
        paint(a, C_ALL, nBars(4) + ' tsre-c-resp tsre-c-rt tsre-c-side'); wires(a, C_W, '');
      }, wait: 4000 },
      { line: [13, 14], say: fmt('DNS、データベース、決済を使うリクエストは、<b>3 つすべて</b>が動くときだけ成功します。全体で {0}% です。', N_SER.toFixed(2)), run: function (a) {
        side(a, 'tsre-c-side', '直列の依存', ['可用性を掛け合わせます。', '0.999 × 0.999 × 0.999 ≈ 0.997']);
        paint(a, C_ALL, 'tsre-c-d0 tsre-c-d1 tsre-c-d2 tsre-c-dres tsre-c-side'); wires(a, C_W, 'tsre-c-w0 tsre-c-w1');
      }, wait: 4000 },
      { line: [15], say: 'だから、依存先をなくすか弱めない限り、<b>ハードな依存先</b>が与える以上は約束できません。', run: function (a) {
        side(a, 'tsre-c-side', '依存を弱める', ['答えをキャッシュする、別の提供元に再試行する、機能を縮退させる。', 'ソフトな依存先なら、落ちてもあなたは落ちません。']);
        paint(a, C_ALL, 'tsre-c-d0 tsre-c-d1 tsre-c-d2 tsre-c-dres tsre-c-dnote tsre-c-side'); wires(a, C_W, 'tsre-c-w0 tsre-c-w1');
        a.flash('tsre-c-dnote');
      }, wait: 3800 },
      { line: [17, 18, 19], say: fmt('冗長化で 9 が増えます：{0}% のレプリカ 2 つが同時に止まるのは 1% × 1% の時間だけなので {1}% です。', N_REP, N_PAR.toFixed(2)), run: function (a) {
        side(a, 'tsre-c-side', '並列のレプリカ', ['故障が<b>独立</b>しているときだけ成り立ちます。', '同じゾーン、同じ誤設定、同じデプロイなら両方とも壊れます。']);
        paint(a, C_ALL, 'tsre-c-r0 tsre-c-r1 tsre-c-rres tsre-c-side tsre-c-moral'); wires(a, C_W, 'tsre-c-w2 tsre-c-w3');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. Error budgets ======================= */
  var E_SLO = 99.9, E_REQ = 10000000;
  var E_BUD = Math.round(E_REQ * (100 - E_SLO) / 100);
  /* [day, failed requests, what happened] */
  var E_EV = [[3, 6000, '不良デプロイ'], [12, 1500, '遅い DB'], [20, 3000, '提供元の障害']];
  var E_LEFT = [];
  E_EV.reduce(function (left, e) { var l = left - e[1]; E_LEFT.push(l); return l; }, E_BUD);
  check(E_BUD === 10000 && E_LEFT[0] === 4000 && E_LEFT[1] === 2500 && E_LEFT[2] === -500, 'budget');
  /* chart: x = day 0..30 over 40..460, y = budget 10,000..-1,000 over 90..310 */
  var ex = function (d) { return Math.round(40 + d * 14); }, ey = function (v) { return Math.round(290 - v * 0.02); };
  var E_PATH = [];
  (function () {
    var prev = E_BUD, from = 0;
    E_EV.forEach(function (e, k) {
      E_PATH.push('M ' + ex(from) + ' ' + ey(prev) + ' L ' + ex(e[0]) + ' ' + ey(prev) + ' L ' + ex(e[0]) + ' ' + ey(E_LEFT[k]));
      prev = E_LEFT[k]; from = e[0];
    });
  })();
  var E_ALL = ['tsre-d-f', 'tsre-d-tank', 'tsre-d-fill', 'tsre-d-tl', 'tsre-d-ax', 'tsre-d-a0', 'tsre-d-a1', 'tsre-d-zero', 'tsre-d-e0', 'tsre-d-e1', 'tsre-d-e2',
    'tsre-d-pol', 'tsre-d-frz', 'tsre-d-who', 'tsre-d-alt', 'tsre-d-side', 'tsre-d-moral'];
  var E_W = ['tsre-d-w0', 'tsre-d-w1', 'tsre-d-w2'];
  var E_CH = 'tsre-d-ax tsre-d-a0 tsre-d-a1 tsre-d-zero';
  var tank = function (a, left) {
    var w = Math.max(0, Math.round(440 * left / E_BUD));
    a.css('tsre-d-fill', 'width', w + 'px');
    tone(a, 'tsre-d-fill', left <= 0 ? 'red' : left < 3000 ? 'amber' : 'green');
    a.text('tsre-d-tl', left > 0 ? fmt('残り {0} 件（{1}%）', num(left), Math.round(100 * left / E_BUD)) : fmt('予算切れ：{0} 件超過', num(-left)));
  };
  S.push({
    level: 'core', id: 'error-budgets', title: 'エラーバジェット', pillar: '予算', file: 'error-budget.md',
    tag: '<b>エラーバジェット</b>は SLO が許す失敗の量です。変更に使い、尽きたら速度を落とします。',
    code: [
      '# エラーバジェット',
      '予算 = 1 − SLO',
      '99.9% の SLO → リクエストの 0.1% は失敗してよい',
      '30 日で 10,000,000 リクエスト → 失敗 10,000 件',
      '',
      '# 使い方',
      '不良デプロイ、インシデント、計画したリスクのある変更',
      '残りを毎日追う',
      '',
      '# エラーバジェットポリシー（事前に合意）',
      '予算あり → 機能を出す、リスクをとる',
      '予算なし → 機能を凍結し、信頼性を直す',
      '',
      '# なぜうまくいくか',
      'Dev と SRE が意見ではなくひとつの数字を共有する',
      '信頼性が高すぎるのは無駄：使わなかった予算 = もっと速く動ける余地'
    ].join('\n'),
    html: svg(E_PATH.map(function (d, k) { return wire('tsre-d-w' + k, d, { cls: k === 2 ? 'tsre-wred' : 'tsre-wblue', marker: 'none' }); }).join('')) +
      I('tsre-d-f', 40, 70, hd('予算 = 1 − SLO') + '<div class="tsre-big">100% − 99.9% = <b>0.1%</b></div>' +
        li('有効なリクエストのうち、期間内に失敗してよい割合'), { w: 440, cls: 'card blue hidden' }) +
      I('tsre-d-tank', 40, 356, '', { w: 440, h: 26, cls: 'tsre-tank hidden' }) +
      I('tsre-d-fill', 40, 356, '', { w: 440, h: 26, cls: 'tsre-fill green hidden' }) +
      I('tsre-d-tl', 40, 330, '', { w: 440, cls: 'tsre-cap hidden' }) +
      I('tsre-d-ax', 40, ey(0), '', { w: 420, h: 2, cls: 'tsre-axis hidden' }) +
      I('tsre-d-a0', 52, 76, '残りの失敗数', { w: 160, cls: 'tsre-ax hidden' }) +
      I('tsre-d-a1', 400, ey(0) + 6, '30 日目', { w: 60, cls: 'tsre-ax tsre-r hidden' }) +
      I('tsre-d-zero', 0, ey(0) - 8, '0', { w: 34, cls: 'tsre-ax tsre-r hidden' }) +
      E_EV.map(function (e, k) {
        return I('tsre-d-e' + k, k === 2 ? ex(e[0]) - 266 : ex(e[0]) + 6, ey(E_LEFT[k]) - (k === 2 ? 2 : 14), fmt('{0} 日目：{1}', e[0], e[2]) + ' −' + num(e[1]), { w: 260, cls: 'tsre-mark ' + (k === 2 ? 'red' : 'amber tsre-l') + ' hidden' });
      }).join('') +
      I('tsre-d-pol', 40, 70, hd('エラーバジェットポリシー') + '<div class="field"><i>予算あり</i><b>機能を出す、実験する</b></div>' +
        '<div class="field"><i>予算なし</i><b>機能を凍結、信頼性を直す</b></div>', { w: 440, cls: 'card green hidden' }) +
      I('tsre-d-frz', 300, 120, '❄ 機能凍結', { w: 170, cls: 'tsre-tag red hidden' }) +
      I('tsre-d-who', 40, 70, hd('全員にひとつの数字') + '<div class="row"><span class="chip blue">プロダクト</span><span class="chip green">開発者</span><span class="chip amber">SRE</span></div>' +
        li('「予算はあとどれだけ？」が「リリースして安全？」に代わる'), { w: 440, cls: 'card gray hidden' }) +
      I('tsre-d-alt', 40, 200, hd('別の月：30 日目に 9,000 件残る') + li('チームが慎重すぎた：もっと頻繁にリリースし、カナリアを試し、データベースを更新する'), { w: 440, cls: 'card amber hidden' }) +
      I('tsre-d-side', 530, 24, '', { w: 250, cls: 'card gray tsre-side hidden' }) +
      moral('tsre-d-moral', 10, 396, 510, '予算が信頼性を共有の判断に変える'),
    steps: [
      { line: [0, 1, 2], say: '<b>エラーバジェット</b>は SLO が許す失敗の量です。99.9% の SLO なら、リクエストの 0.1% が失敗してもかまいません。', run: function (a) {
        side(a, 'tsre-d-side', '予算', ['失敗は想定し、計画に入れておくものです。', '問題はどう賢く使うかです。']);
        paint(a, E_ALL, 'tsre-d-f tsre-d-side'); wires(a, E_W, '');
      }, wait: 3600 },
      { line: [3], say: fmt('Hoshi Pay（架空）は 30 日で {0} リクエストを見込むので、予算は<b>失敗 {1} 件</b>です。', num(E_REQ), num(E_BUD)), run: function (a) {
        side(a, 'tsre-d-side', 'リクエスト数で', ['10,000,000 × 0.1% = 10,000.', 'イベント数で数えるか、時間ベースの SLO なら悪かった分数で数えます。']);
        tank(a, E_BUD);
        paint(a, E_ALL, 'tsre-d-f tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [5, 6], say: fmt('{0} 日目：不良デプロイがロールバックまでに {1} リクエストを失敗させました。残りは {2} 件です。', E_EV[0][0], num(E_EV[0][1]), num(E_LEFT[0])), run: function (a) {
        side(a, 'tsre-d-side', '使う', ['デプロイ、インシデント、リスクのある変更はどれも予算を使います。', 'すばやくロールバックしていれば使う量は少なくて済みました。']);
        tank(a, E_LEFT[0]);
        paint(a, E_ALL, E_CH + ' tsre-d-e0 tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, 'tsre-d-w0');
      }, wait: 4000 },
      { line: [7], say: fmt('{0} 日目：遅いデータベースでさらに {1} 件。残り 18 日で予算は {2}% しかありません。', E_EV[1][0], num(E_EV[1][1]), Math.round(100 * E_LEFT[1] / E_BUD)), run: function (a) {
        side(a, 'tsre-d-side', '傾向を見る', ['共有ダッシュボードで毎日残りを確認します。', '急な減少は、ゼロになる前でも警告です。']);
        tank(a, E_LEFT[1]);
        paint(a, E_ALL, E_CH + ' tsre-d-e0 tsre-d-e1 tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, 'tsre-d-w0 tsre-d-w1');
      }, wait: 4000 },
      { line: [9, 10], say: '<b>エラーバジェットポリシー</b>はプロダクト、開発者、SRE が事前に合意するので、危機の最中に誰も言い争いません。', run: function (a) {
        side(a, 'tsre-d-side', 'ポリシーが先', ['必要になる前に文書にし、承認しておきます。', '予算あり：通常のリリース速度。']);
        paint(a, E_ALL, 'tsre-d-pol tsre-d-side'); wires(a, E_W, '');
      }, wait: 3800 },
      { line: [11], say: fmt('{0} 日目：提供元の障害で {1} 件。予算が尽きたので、ポリシーにより<b>機能凍結</b>が始まります。', E_EV[2][0], num(E_EV[2][1])), run: function (a) {
        side(a, 'tsre-d-side', '予算なし', ['信頼性の修正と緊急のセキュリティ変更だけを出します。', 'ローリングウィンドウが回復したら凍結は終わります。']);
        tank(a, E_LEFT[2]);
        paint(a, E_ALL, E_CH + ' tsre-d-e0 tsre-d-e1 tsre-d-e2 tsre-d-frz tsre-d-tank tsre-d-fill tsre-d-tl tsre-d-side'); wires(a, E_W, 'tsre-d-w0 tsre-d-w1 tsre-d-w2');
        a.flash('tsre-d-frz');
      }, wait: 4200 },
      { line: [13, 14], say: '予算が「リリースして安全？」を<b>誰でも見られる数字</b>に変えます。', run: function (a) {
        side(a, 'tsre-d-side', 'もう意見で争わない', ['予算の使い道はプロダクトが決めます。', '数字を正直に測るのは SRE の役目です。']);
        paint(a, E_ALL, 'tsre-d-who tsre-d-side'); wires(a, E_W, '');
      }, wait: 3600 },
      { line: [15], say: '一度も使われない予算もひとつのシグナルです。チームは<b>もっと速く動く</b>か、大胆な変更を試せます。', run: function (a) {
        side(a, 'tsre-d-side', '信頼性が高すぎる', ['SLO を超える信頼性にユーザーは報いてくれません。', '使わなかった予算は、速さと学びのための余地です。']);
        paint(a, E_ALL, 'tsre-d-who tsre-d-alt tsre-d-side tsre-d-moral'); wires(a, E_W, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-sre': {
      facts: [
        ['SRE', 'サイト信頼性エンジニアリング：エンジニアがソフトウェアで本番を信頼性高く効率よく運用する'],
        ['起源', '2003 年ごろ Google で始まり、書籍『Site Reliability Engineering』（2016 年）で広く知られた'],
        ['50% の上限', 'よく使われる指針：手作業の運用は SRE の時間の約半分以下に保つ'],
        ['信頼性目標', 'ユーザーの必要から決め、100% にはしない。その差が変更の余地'],
        ['DevOps と SRE', 'DevOps は責任を共有する文化、SRE はそれを実践する具体的な方法']
      ],
      pitfalls: [
        '仕事を変えず、エンジニアリングの時間も与えずに、旧来の運用チームを「SRE」と改名する。',
        '100% を目指す：すべての変更を止め、ユーザーには違いがわからない。',
        '自動化せずに、手作業をトラフィックとともに増やす。'
      ],
      uses: [
        '多くのプロダクトチームの稼働を受け持つプラットフォームチーム。',
        'プロダクトチームに入り、目標を決め、最もリスクの高い部分を直す SRE。',
        '顧客がチケット主導の運用から SRE のプラクティスへ移るのを手伝うコンサルティング。'
      ],
      interview: [
        { q: 'SRE は従来の運用チームとどう違いますか？', a: 'SRE は合意した目標に照らして信頼性を測り、手作業に上限を設けて自動化するエンジニアです。だから運用は人ではなくコードでスケールします。' },
        { q: 'なぜ可用性 100% を目指さないのですか？', a: 'ユーザーはそれより信頼性の低いネットワークを通って届き、9 をひとつ増やすごとにずっと高くつき、100% の目標では変更を出す余地がなくなるからです。' }
      ]
    },
    'sli-slo-sla': {
      facts: [
        ['SLI', 'サービスレベル指標：良好なイベント ÷ 有効なイベント。ユーザー側で測る'],
        ['SLO', 'サービスレベル目標：一定期間の SLI の社内目標。たとえば 30 日で 99.9%'],
        ['SLA', 'サービスレベル合意：契約。多くはクレジットや返金つきで、SLO よりゆるく設定する'],
        ['有効なイベント', '数える対象のイベント。ヘルスチェック、ボット、テストのトラフィックは除く'],
        ['ローリングウィンドウ', '常に直近 N 日。悪かった日は期間から外れるまで数え続ける']
      ],
      pitfalls: [
        'サーバーだけで測り、ネットワークやアプリでユーザーが見る失敗を見逃す。',
        '成功したが遅すぎたリクエストを良好と数える。',
        'SLA を SLO と同じにして、外すたびにお金がかかる。'
      ],
      uses: [
        'チェックアウトやログインのジャーニーの SLO 文書を書く。',
        'ベンダー契約の SLA が自分たちの必要と比べてどうかを確認する。',
        'プロダクトマネージャーが見るダッシュボードに SLO の状態を表示する。'
      ],
      interview: [
        { q: 'ひとつの例で SLI、SLO、SLA を説明してください。', a: 'SLI：500 ms 未満で成功したチェックアウトリクエストの割合。SLO：30 日でその 99.9%。SLA：99.5% を下回るとクレジットを払う顧客との契約。' },
        { q: '可用性の SLI はどこで測るべきですか？', a: '現実的な範囲でユーザーのできるだけ近くです。まずはロードバランサーがよく、クライアント側のデータならサーバーが見ない失敗も捕まえられます。' }
      ]
    },
    'counting-nines': {
      facts: [
        ['ダウンタイム', '許容ダウンタイム = (1 − 目標) × 期間。30 日 = 43,200 分'],
        ['99.9%', '30 日で約 43 分、1 年で約 8.8 時間'],
        ['99.99%', '30 日で約 4.3 分、1 年で約 53 分'],
        ['直列', '鎖のようにつながった部品の可用性は掛け算になる：0.999³ ≈ 0.997'],
        ['並列', '1 − (1 − A)(1 − B)。故障が独立のときだけ成り立つ']
      ],
      pitfalls: [
        'ハードな依存先が与える以上の 9 を約束する。',
        '同じゾーン、設定、デプロイを共有する 2 つのレプリカを独立とみなす。',
        '復旧がまだ人の起床に頼っているのに、フォーナインを選ぶ。'
      ],
      uses: [
        '署名する前に目標が現実的か確かめる。',
        '「9 をもうひとつ」が設計と人員でいくらかかるかを管理職に説明する。',
        'どの依存先を先にキャッシュするか、任意にするかを決める。'
      ],
      interview: [
        { q: 'あなたのサービスはそれぞれ 99.9% の 3 つのサービスを呼びます。何を約束できますか？', a: '3 つともハードな依存なら、0.999³ ≈ 0.997 なので最大で約 99.7% です。それ以上を約束するには、いくつかをなくすか、キャッシュするか、ソフトな依存にします。' },
        { q: '99.95% は 30 日でどれだけのダウンタイムを許しますか？', a: '43,200 分の 0.05% = 21.6 分。' }
      ]
    },
    'error-budgets': {
      facts: [
        ['エラーバジェット', '1 − SLO：SLO が期間内に許す失敗の量'],
        ['使う', 'デプロイ、インシデント、リスクのある変更による失敗リクエストや悪かった分数'],
        ['エラーバジェットポリシー', '予算が少ないとき、尽きたときに何をするかを事前に決めた合意'],
        ['機能凍結', '予算が回復するまで、信頼性と緊急のセキュリティ作業だけを出す'],
        ['使わなかった予算', 'チームがもっと速くリリースしたり、大胆なリスクをとったりできるというサイン']
      ],
      pitfalls: [
        'みんなが動揺している障害の最中にポリシーを書く。',
        '予算を毎月ゼロにすべき目標として扱う。',
        'リリースを凍結するのに、その時間を信頼性の修正に使わない。'
      ],
      uses: [
        '大きな移行を今月出せるかどうか決める。',
        'プロダクトマネージャーに、速さと安定のはっきりしたトレードオフを示す。',
        '次の四半期にチームが信頼性の作業を必要とする理由を経営層に示す。'
      ],
      interview: [
        { q: 'エラーバジェットとは何で、どう使いますか？', a: '1 − SLO、つまり SLO が許す失敗の量です。予算が残っている間は通常どおり出し、尽きたら合意したポリシーでリリースを遅らせ、力を信頼性に向けます。' },
        { q: 'チームは毎月、予算の 90% を残して終えます。良いことですか？', a: 'そうとは限りません。チームが慎重すぎる可能性があります。もっと頻繁にリリースしたり、実験したり、リスクの高い更新に取り組んだりできます。' }
      ]
    }
  });
})();
