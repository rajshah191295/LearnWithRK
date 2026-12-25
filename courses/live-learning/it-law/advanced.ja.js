/* Contracts & IT Law Basics track: Advanced lessons (level 'adv'): liability caps and indemnities,
 * cloud and outsourcing contracts (SLA maths, data, exit), AI and copyright.
 * Uses the stage kit window.TITLAW from core.js. Every class and id starts with titlaw- (CSS: advanced.css).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var K = window.TITLAW, tone = K.tone, st = K.st, card = K.card, row = K.row, yen = K.yen;
  var S = [];

  /* ======================= 7. Liability Caps and Indemnities ======================= */
  var lb = K.notes('liability-risk', [
    ['t', '# 責任上限と補償'],
    ['t2', '問題が起きたとき、誰がいくら払うか'],
    '',
    ['h1', '# 道具'],
    ['cp', '- 上限：天井。多くは12か月分の料金'],
    ['ex', '- 除外：間接損害、逸失利益'],
    ['sc', '- スーパーキャップ：データ漏えい用の高い天井'],
    ['in', '- 補償：ベンダーがIP請求に対応。上限の外'],
    ['gn', '- 重過失：上限が効かないことがある'],
    '',
    ['h2', '# 交渉'],
    ['ng', '- ベンダーは低く、顧客は高くしたい'],
    ['ins', '- 保険で差を埋められる'],
    '',
    ['h3', '# ポイント'],
    ['tk', '- 実際の損失を条項に当ててみる']
  ]);
  var FEE_M = 1.5, CAPM = 12, SUPER_X = 3;
  var CAP = FEE_M * CAPM, SUPER = CAP * SUPER_X;
  /* incident, loss (¥M), kind: d = direct, b = data breach, i = IP claim, x = lost profit */
  var INC = [['障害（2日間）', 6, 'd'], ['データ漏えい', 45, 'b'], ['IP請求', 20, 'i'], ['売上の損失', 10, 'x']];
  var LOSS = INC.reduce(function (s, r) { return s + r[1]; }, 0), MAXV = 60;
  /* recovered per incident under each stage of the clause */
  var rec = function (stage) {
    return INC.map(function (r) {
      var v = r[1];
      if (r[2] === 'x' && stage >= 2) return 0;
      if (r[2] === 'b' && stage >= 3) return Math.min(v, SUPER);
      if (r[2] === 'i' && stage >= 4) return v;
      return stage >= 1 ? Math.min(v, CAP) : 0;
    });
  };
  var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
  if (CAP !== 18 || SUPER !== 54 || LOSS !== 81 || sum(rec(1)) !== 52 || sum(rec(2)) !== 42 || sum(rec(3)) !== 69 || sum(rec(4)) !== 71) throw new Error('liability-risk: data');
  var lbBars = INC.map(function (r, k) {
    return '<div class="titlaw-bar"><span>' + r[0] + '</span><div class="titlaw-trk"><i class="titlaw-loss" style="width:' + Math.round(r[1] / MAXV * 100) + '%"></i>' +
      '<i class="green" id="titlaw-lb-r' + k + '"></i><em id="titlaw-lb-l' + k + '" style="opacity:0"></em></div><b id="titlaw-lb-v' + k + '">' + yen(r[1]) + '</b></div>';
  }).join('');
  var lbAll = 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-neg titlaw-lb-moral';
  var lbPaint = K.painter(lbAll);
  /* stage: 0 none, 1 cap, 2 + exclusions, 3 + super-cap, 4 + indemnity */
  var lbShow = function (a, stage) {
    var r = rec(stage);
    INC.forEach(function (row0, k) {
      a.css('titlaw-lb-r' + k, 'width', Math.round(r[k] / MAXV * 100) + '%');
      var capAt = row0[2] === 'b' && stage >= 3 ? SUPER : CAP;
      var noCap = stage < 1 || (row0[2] === 'i' && stage >= 4) || (row0[2] === 'x' && stage >= 2);
      a.css('titlaw-lb-l' + k, 'left', Math.round(capAt / MAXV * 100) + '%'); a.css('titlaw-lb-l' + k, 'opacity', noCap ? '0' : '1');
      a.text('titlaw-lb-v' + k, stage ? yen(r[k]) : yen(row0[1]));
    });
    a.text('titlaw-lb-tot', stage ? yen(sum(r)) + ' / ' + yen(LOSS) : yen(LOSS));
  };
  var lbRows = function (a, upto, hi) {
    for (var k = 0; k < 5; k++) st(a, 'titlaw-lb-c' + k, k === hi ? 'on' : k < upto ? 'ok' : 'dim');
  };
  var lbNeg = function (a, n) {
    a.css('titlaw-lb-n0 titlaw-lb-n1', 'opacity', n >= 1 ? '1' : '0'); a.css('titlaw-lb-n2', 'opacity', n >= 2 ? '1' : '0');
    st(a, 'titlaw-lb-n3', n >= 2 ? 'ok' : 'dim');
  };
  S.push({
    level: 'adv', id: 'liability-risk', title: '責任上限と補償', pillar: 'リスク', file: 'liability-risk.md',
    tag: '上限・除外・スーパーキャップ・補償が<b>どの損失を誰が負うか</b>を決めます。実際のインシデントで試しましょう。',
    code: lb.code,
    html:
      card('titlaw-lb-ch', 20, 14, 440, '4つのインシデント：損失と顧客が回収できる額',
        lbBars + '<div class="titlaw-row" style="margin-top:10px"><span>回収額 / 損失合計</span><b id="titlaw-lb-tot">' + yen(LOSS) + '</b></div>' +
        '<div class="titlaw-cap">薄い色 = 損失 · 緑 = 回収 · 破線 = 上限</div>', 'gray') +
      card('titlaw-lb-cl', 480, 14, 300, '責任条項',
        row('titlaw-lb-c0', '上限：12か月分の料金', '¥18.0M') +
        row('titlaw-lb-c1', '除外：間接損害、逸失利益') +
        row('titlaw-lb-c2', 'データ漏えいのスーパーキャップ：3 ×', '¥54.0M') +
        row('titlaw-lb-c3', 'IP請求：補償、上限なし') +
        row('titlaw-lb-c4', '重過失：上限が効かない場合あり'), 'blue') +
      card('titlaw-lb-neg', 20, 250, 760, '交渉',
        '<div class="titlaw-neg"><div class="titlaw-neg-trk"></div>' +
        '<span class="titlaw-neg-m red" id="titlaw-lb-n0" style="left:6%"><b>ベンダー：3か月</b></span>' +
        '<span class="titlaw-neg-m amber" id="titlaw-lb-n1" style="left:92%"><b>顧客：上限なし</b></span>' +
        '<span class="titlaw-neg-m green" id="titlaw-lb-n2" style="left:42%"><b>合意：12か月 + スーパーキャップ</b></span></div>' +
        row('titlaw-lb-n3', '上限を超える分 → サイバー保険でカバー'), 'gray') +
      K.moral('titlaw-lb-moral', '署名の前に、最悪のインシデントを条項に通してみる'),
    steps: [
      { line: lb.at('t', 't2'), say: 'ソラ・ベーカリーはクモに<b>月¥1.5M</b>を払っています。起こりうる4つの問題と、その損失です。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch'); lbShow(a, 0); lbRows(a, 0, -1); lbNeg(a, 0);
      }, wait: 3400 },
      { line: lb.at('h1', 'cp'), say: '12か月分の料金（¥18.0M）の<b>上限</b>が、ここでクモが1件あたりに払う最大額です。漏えいとIP請求は削られます。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 1); lbRows(a, 0, 0); lbNeg(a, 0);
      }, wait: 4000 },
      { line: lb.at('ex'), say: '<b>除外</b>により、間接損害と逸失利益が外れます。売上の損失は回収ゼロになります。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 2); lbRows(a, 1, 1); lbNeg(a, 0);
      }, wait: 3600 },
      { line: lb.at('sc'), say: 'データ漏えい用の<b>スーパーキャップ</b>（上限の3倍、¥54.0M）は、最大のリスクがある所で天井を上げます。¥45.0Mの漏えいが全額カバーされます。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 3); lbRows(a, 2, 2); lbNeg(a, 0);
      }, wait: 4000 },
      { line: lb.at('in'), say: '<b>補償</b>：第三者がクモのコードは自社のIPを侵害すると主張したら、クモが上限の外で防御し、支払います。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 4); lbRows(a, 3, 3); lbNeg(a, 0);
      }, wait: 3800 },
      { line: lb.at('gn'), say: '上限にも限界があります。日本では、ベンダーに<b>重過失</b>があった場合に裁判所が上限を適用しなかった例があります。故意も通常は除かれます。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl'); lbShow(a, 4); lbRows(a, 4, 4); st(a, 'titlaw-lb-c4', 'warn'); lbNeg(a, 0);
      }, wait: 4000 },
      { line: lb.at('h2', 'ng'), say: '交渉では<b>ベンダー</b>は低い上限（3か月）を、<b>顧客</b>は上限なしを求めます。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-neg'); lbShow(a, 4); lbRows(a, 5, -1); lbNeg(a, 1);
      }, wait: 3600 },
      { line: lb.at('ins'), say: '両者は<b>12か月 + スーパーキャップ</b>で合意し、残りは顧客がサイバー保険でカバーします。どちらも自分で管理できるリスクを負います。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-neg'); lbShow(a, 4); lbRows(a, 5, -1); lbNeg(a, 2);
      }, wait: 3800 },
      { line: lb.at('h3', 'tk'), say: '条項を抽象的に議論しないでください。<b>最悪のインシデント</b>を通して、何が残るかを見ましょう。', run: function (a) {
        lbPaint(a, 'titlaw-lb-ch titlaw-lb-cl titlaw-lb-moral'); lbShow(a, 4); lbRows(a, 5, -1); lbNeg(a, 2);
      }, wait: 3400 }
    ]
  });

  /* ======================= 8. Cloud and Outsourcing Contracts ======================= */
  var cs = K.notes('cloud-sla', [
    ['t', '# クラウドと外部委託の契約'],
    ['t2', 'サービスを借りるので、契約が自分の管理手段'],
    '',
    ['h1', '# サービスレベル'],
    ['sl', '- SLA：測れる約束。例：月99.9%'],
    ['bd', '- 30日の99.9% = 停止は43.2分まで'],
    ['ex', '- 予告済みメンテナンスは通常含めない'],
    ['cr', '- 未達：サービスクレジット。唯一の救済のことが多い'],
    '',
    ['h2', '# データ'],
    ['dl', '- 保管場所。どの再委託先が見るか'],
    ['au', '- 監査権とセキュリティ報告'],
    '',
    ['h3', '# 終了'],
    ['xt', '- 使える形式でデータを返却し、その後削除'],
    '',
    ['h4', '# ポイント'],
    ['tk', '- 障害と撤退の計画は初日から']
  ]);
  var DAYS = 30, MIN = DAYS * 24 * 60, SLA = 99.9;
  var ALLOW = Math.round(MIN * (100 - SLA) / 100 * 10) / 10;
  var OUT = 190, MAINT = 60, DOWN = OUT - MAINT;
  var UP = Math.round((MIN - DOWN) / MIN * 10000) / 100;
  var TIERS = [[99.9, 0], [99.0, 10], [95.0, 25], [0, 100]];
  var tierOf = function (u) { for (var k = 0; k < TIERS.length; k++) if (u >= TIERS[k][0]) return k; return TIERS.length - 1; };
  var TIER = tierOf(UP), FEE = 800000, CREDIT = FEE * TIERS[TIER][1] / 100;
  if (MIN !== 43200 || ALLOW !== 43.2 || DOWN !== 130 || UP !== 99.7 || TIER !== 1 || CREDIT !== 80000) throw new Error('cloud-sla: data');
  var MAXD = 200;
  var csAll = 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-ex titlaw-cs-data titlaw-cs-moral';
  var csPaint = K.painter(csAll);
  var csRows = function (a, n) { for (var k = 0; k < 4; k++) a.css('titlaw-cs-k' + k, 'display', k < n ? '' : 'なし'); };
  var csBars = function (a, allow, down) {
    a.css('titlaw-cs-b0', 'width', allow ? Math.round(ALLOW / MAXD * 100) + '%' : '0%');
    a.css('titlaw-cs-b1', 'width', down === 2 ? Math.round(DOWN / MAXD * 100) + '%' : down === 1 ? Math.round(OUT / MAXD * 100) + '%' : '0%');
    a.text('titlaw-cs-b1-v', down === 1 ? OUT + ' 分' : DOWN + ' 分');
    a.css('titlaw-cs-b1-l', 'left', Math.round(ALLOW / MAXD * 100) + '%'); a.css('titlaw-cs-b1-l', 'opacity', allow && down ? '1' : '0');
  };
  var csTier = function (a, on) { TIERS.forEach(function (t, k) { st(a, 'titlaw-cs-t' + k, on ? (k === TIER ? 'bad' : 'dim') : ''); }); a.css('titlaw-cs-cr', 'display', on ? '' : 'なし'); };
  var csData = function (a, n) { for (var k = 0; k < 4; k++) st(a, 'titlaw-cs-d' + k, k < n ? 'ok' : 'dim'); };
  S.push({
    level: 'adv', id: 'cloud-sla', title: 'クラウドと外部委託の契約', pillar: 'クラウド', file: 'cloud-sla.md',
    tag: 'クラウドや外部委託では管理を借ります。契約が<b>サービスレベル</b>、データのルール、<b>終了</b>を決めます。',
    code: cs.code,
    html:
      card('titlaw-cs-calc', 20, 14, 400, 'クモのホスティング：SLAを分で見る',
        row('titlaw-cs-k0', '1か月（30日）', '43,200 分') +
        row('titlaw-cs-k1', '約束：稼働率99.9% → 許容', '43.2 分') +
        row('titlaw-cs-k2', '停止190分、うち60分は予告メンテナンス', '130 分') +
        row('titlaw-cs-k3', '今月の稼働率', '99.70%') +
        K.bar('titlaw-cs-b0', '許容', '43.2 分') + K.bar('titlaw-cs-b1', '計上', '130 分'), 'blue') +
      card('titlaw-cs-tier', 440, 14, 340, 'サービスクレジット表',
        row('titlaw-cs-t0', '99.9%以上', 'なし') + row('titlaw-cs-t1', '99.0%以上99.9%未満', '10%') +
        row('titlaw-cs-t2', '95.0%以上99.0%未満', '25%') + row('titlaw-cs-t3', '95.0%未満', '100%') +
        '<div class="titlaw-row ok" id="titlaw-cs-cr"><span>クレジット：¥800,000の10%</span><b>¥80,000</b></div>', 'gray') +
      I('titlaw-cs-ex', 440, 220, '<span class="chip amber">クレジットが唯一の救済？</span> <span class="chip amber">期限内の請求が必要</span>', { w: 340, cls: 'titlaw-chips hidden' }) +
      card('titlaw-cs-data', 20, 250, 760, 'データと終了の条項',
        '<div class="titlaw-grid2">' + row('titlaw-cs-d0', 'データ保管：日本リージョン') + row('titlaw-cs-d1', '再委託先：一覧あり、変更は通知') +
        row('titlaw-cs-d2', '監査：年1回のセキュリティ報告') + row('titlaw-cs-d3', '終了：30日以内にCSVで返却、その後削除') + '</div>', 'purple') +
      K.moral('titlaw-cs-moral', '失敗の測り方と抜け方は、必要になる前に合意する'),
    steps: [
      { line: cs.at('t', 't2'), say: 'クモはホスティング事業者の上で動いています。サーバーはもう自分で管理できないので、<b>契約が管理手段</b>です。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 1); csBars(a, 0, 0);
      }, wait: 3200 },
      { line: cs.at('h1', 'sl', 'bd'), say: '<b>SLA</b>は稼働率99.9%を約束します。30日の月（43,200分）では、停止は<b>43.2分</b>までしか許されません。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 2); csBars(a, 1, 0);
      }, wait: 4000 },
      { line: cs.at('ex'), say: '停止は190分でしたが、うち60分は<b>予告済みメンテナンス</b>で、SLAの対象外です。数えるのは130分です。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 3); csBars(a, 1, 1); a.later(700, function () { csBars(a, 1, 2); });
      }, wait: 4000 },
      { line: cs.at('bd'), say: '数えた130分で稼働率は<b>99.70%</b>。99.9%の約束を大きく下回ります。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc'); csRows(a, 4); csBars(a, 1, 2);
      }, wait: 3400 },
      { line: cs.at('cr'), say: 'クレジット表では99.70%は10%の段階です。月額¥800,000から<b>¥80,000</b>が引かれます。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true);
      }, wait: 3800 },
      { line: cs.at('cr'), say: '細かい字を読みましょう。クレジットは<b>唯一の救済</b>であることが多く、期限内に請求した場合だけです。実際の損失に見合うことはまれです。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-ex'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true);
      }, wait: 4000 },
      { line: cs.at('h2', 'dl'), say: 'データ条項：データを<b>どこに</b>保管し、どの再委託先が見られるか。これは個人情報保護法の越境ルールにも関わります。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 2);
      }, wait: 3800 },
      { line: cs.at('au'), say: '<b>監査権</b>：クラウドを自分で検査することはできないので、定期的なセキュリティ報告を求めます。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 3);
      }, wait: 3600 },
      { line: cs.at('h3', 'xt'), say: '<b>終了</b>条項：決まった期間内に使える形式でデータを返し、その後削除すること。これがないと抜けるのが大変です。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 4);
      }, wait: 3800 },
      { line: cs.at('h4', 'tk'), say: '失敗をどう<b>測る</b>か、どう<b>抜ける</b>かは、必要になる前に合意しておきましょう。', run: function (a) {
        csPaint(a, 'titlaw-cs-calc titlaw-cs-tier titlaw-cs-data titlaw-cs-moral'); csRows(a, 4); csBars(a, 1, 2); csTier(a, true); csData(a, 4);
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. AI, Data and Copyright ======================= */
  var ai = K.notes('ai-law', [
    ['t', '# AI・データ・著作権'],
    ['t2', '2つの問い：学習と出力'],
    '',
    ['h1', '# 学習（日本）'],
    ['tr', '- 著作権法30条の4：情報解析の利用は可'],
    ['lm', '- 表現を享受・複製する目的なら不可'],
    '',
    ['h2', '# 出力'],
    ['op', '- 類似し、かつ依拠していれば侵害'],
    ['ow', '- 人の創作がない出力は著作権がないことも'],
    '',
    ['h3', '# 契約'],
    ['cd', '- ベンダーは自社データで学習してよいか？'],
    ['pi', '- プロンプト内の個人データ：個人情報保護法が適用'],
    '',
    ['h4', '# 海外'],
    ['eu', '- EU AI法：リスクの段階ごとの義務'],
    '',
    ['h5', '# ポイント'],
    ['tk', '- 入るデータ、出る結果、そして契約を確認']
  ]);
  var PIPE = [['学習データ', 'gray'], ['学習', 'gray'], ['モデル', 'gray'], ['プロンプト', 'gray'], ['出力', 'gray']];
  var PX = [20, 176, 332, 488, 644], PW = 136;
  if (PIPE.length !== PX.length || PX[4] + PW > 790) throw new Error('ai-law: layout');
  var aiHtml = svg(PX.slice(0, 4).map(function (x, k) { return wire('titlaw-ai-w' + k, 'M ' + (x + PW) + ' 46 L ' + (PX[k + 1] - 2) + ' 46', {}); }).join(''));
  PIPE.forEach(function (p, k) { aiHtml += I('titlaw-ai-p' + k, PX[k], 22, '<b>' + p[0] + '</b>', { w: PW, cls: 'card titlaw-node gray hidden' }); });
  aiHtml +=
    I('titlaw-ai-rule', 20, 96, '', { w: 470, cls: 'card gray hidden' }) +
    card('titlaw-ai-chk', 510, 96, 270, '契約チェックリスト',
      row('titlaw-ai-k0', 'ベンダーが自社データで学習？', 'オプトイン') + row('titlaw-ai-k1', '出力は誰のもの？', '当社') +
      row('titlaw-ai-k2', '出力へのIP請求？', '補償') + row('titlaw-ai-k3', 'プロンプト内の個人データ？', 'ルール'), 'blue') +
    card('titlaw-ai-eu', 20, 96, 470, 'EU AI法：リスクに応じて義務が増える',
      row('titlaw-ai-e0', '許容できない：禁止。例：社会的スコアリング') + row('titlaw-ai-e1', '高リスク：厳しい義務。例：採用ツール') +
      row('titlaw-ai-e2', '限定的：透明性。例：チャットボット') + row('titlaw-ai-e3', '最小限：新たな義務なし。例：スパムフィルター'), 'purple') +
    K.moral('titlaw-ai-moral', '入るデータ、出る結果、その両方を包む契約を確認する');
  var aiAll = 'titlaw-ai-p0 titlaw-ai-p1 titlaw-ai-p2 titlaw-ai-p3 titlaw-ai-p4 titlaw-ai-rule titlaw-ai-chk titlaw-ai-eu titlaw-ai-moral';
  var aiPaint = K.painter(aiAll);
  var aiPipe = function (a, tones) {
    PIPE.forEach(function (p, k) { tone(a, 'titlaw-ai-p' + k, tones[k] || 'gray'); });
    for (var k = 0; k < 4; k++) a.draw('titlaw-ai-w' + k);
  };
  var aiRule = function (a, head, big, small, t) {
    a.set('titlaw-ai-rule', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-ai-rule', t);
  };
  var aiChk = function (a, s) { for (var k = 0; k < 4; k++) st(a, 'titlaw-ai-k' + k, s[k] || 'dim'); };
  var P5 = 'titlaw-ai-p0 titlaw-ai-p1 titlaw-ai-p2 titlaw-ai-p3 titlaw-ai-p4';
  S.push({
    level: 'adv', id: 'ai-law', title: 'AI・データ・著作権', pillar: 'AI', file: 'ai-law.md',
    tag: 'AIでは法的な問いが2つあります。このデータで<b>学習</b>してよいか、<b>出力</b>は侵害しないか。答えは契約に入れます。',
    code: ai.code,
    html: aiHtml,
    steps: [
      { line: ai.at('t', 't2'), say: 'クモはメニュー説明を書くAI機能を追加します。法律が問うのは2か所、<b>学習</b>と<b>出力</b>です。', run: function (a) {
        aiPaint(a, P5); aiPipe(a, []);
      }, wait: 3400 },
      { line: ai.at('h1', 'tr'), say: '日本では著作権法<b>30条の4</b>により、AI学習を含むデータ解析のための著作物の利用は、多くの場合、許諾なしでできます。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['green', 'green']);
        aiRule(a, '日本での学習', '解析目的の利用：可', 'モデルの学習に著作物を使うことは「享受」ではないので、多くの場合、許諾は不要です。', 'green');
      }, wait: 4000 },
      { line: ai.at('lm'), say: '限界もあります。著作物を<b>享受・再現</b>する目的の場合や、権利者の利益を不当に害する場合（例：有料データセットの複製）は対象外です。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['amber', 'amber']);
        aiRule(a, '限界', '表現の複製は不可', '特定の作者の作品の再現を狙う学習や、解析用に販売されたデータの利用は対象外です。', 'amber');
      }, wait: 4200 },
      { line: ai.at('h2', 'op'), say: '<b>出力</b>には通常のテストが当てはまります。著作物に類似し、<b>かつ</b>それに依拠していれば侵害です（依拠性）。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['', '', '', '', 'red']);
        aiRule(a, '出力', '類似 + 依拠', '人が複製した場合と同じテストです。フィルターとレビューでリスクを下げます。', 'red');
      }, wait: 4000 },
      { line: ai.at('ow'), say: '<b>人の創作的な関与がない</b>AI生成の文章は、著作権で保護されないこともあります。だから誰が使えるかを契約で決めます。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule'); aiPipe(a, ['', '', '', 'blue', 'amber']);
        aiRule(a, '誰のもの？', '誰のものでもないかも', '人の選択や編集で著作物になりえます。権利は契約で合意しましょう。', 'amber');
      }, wait: 4000 },
      { line: ai.at('h3', 'cd'), say: 'AIサービスを買うなら、ベンダーが<b>自社データで学習</b>してよいかを確認します。ここではクモのオプトインがある場合だけです。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule titlaw-ai-chk'); aiPipe(a, ['blue', 'blue', 'blue', 'blue', 'blue']); aiChk(a, ['on', 'ok', 'ok']);
        aiRule(a, '契約では', '入るデータ、出る権利', '顧客データでの学習、出力の権利、IP請求への補償。', 'blue');
      }, wait: 3800 },
      { line: ai.at('pi'), say: 'プロンプトには<b>個人データ</b>が入ることがあります。個人情報保護法は適用されます。目的の範囲内にとどめ、ベンダーが何を保存するか確認します。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-rule titlaw-ai-chk'); aiPipe(a, ['', '', '', 'purple']); aiChk(a, ['ok', 'ok', 'ok', 'on']);
        aiRule(a, '個人データ', '個人情報保護法は適用される', '日本の当局は、AIサービスへの個人データの入力について注意を呼びかけています。', 'purple');
      }, wait: 3800 },
      { line: ai.at('h4', 'eu'), say: 'EUで販売しますか？<b>EU AI法</b>はリスクの段階ごとに義務を定め、2025年から段階的に適用されます。最新のスケジュールを確認してください。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-chk titlaw-ai-eu'); aiPipe(a, []); aiChk(a, ['ok', 'ok', 'ok', 'ok']);
        st(a, 'titlaw-ai-e0', 'bad'); st(a, 'titlaw-ai-e1', 'warn'); st(a, 'titlaw-ai-e2', 'on'); st(a, 'titlaw-ai-e3', 'ok');
      }, wait: 4000 },
      { line: ai.at('h5', 'tk'), say: '<b>入るデータ</b>、<b>出る結果</b>、その両方を包む契約を確認しましょう。', run: function (a) {
        aiPaint(a, P5 + ' titlaw-ai-chk titlaw-ai-moral'); aiPipe(a, ['green', 'green', 'green', 'green', 'green']); aiChk(a, ['ok', 'ok', 'ok', 'ok']);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'liability-risk': {
      facts: [['責任制限', '損害賠償の天井。多くは料金の倍数'], ['スーパーキャップ', 'データ漏えいなど特定リスク用の高い天井'],
        ['補償（インデムニティ）', '第三者からの請求を防御し支払う約束。多くはIP'], ['間接損害', '逸失利益などの損害。除外されることが多い'],
        ['重過失', '非常に重い不注意。日本の裁判所は上限を適用しないことがある']],
      pitfalls: ['最初のインシデントで使い切る「年あたり」の上限。', 'データがサービスそのものなのに「データ損失」を除外すること。',
        '速やかな通知義務も防御の主導権もない補償に合意すること。'],
      uses: ['譲歩ラインを決めた契約交渉の手引き。', '上限とサイバー保険の限度額を合わせる。'],
      interview: [{ q: 'SaaS契約の責任上限をどう決めますか？', a: '料金（多くは12か月分）から始め、現実的な最悪のインシデントを並べます。データ漏えいにはスーパーキャップを足し、IP補償は上限の外に置き、差を保険がカバーするか確認します。' }]
    },
    'cloud-sla': {
      facts: [['SLA', 'サービスレベル合意：測れる約束。例：稼働率'], ['サービスクレジット', 'SLA未達のときの割引'],
        ['月99.9%', '30日で約43分の停止'], ['再委託先（サブプロセッサー）', '自社データを扱う再委託先'],
        ['終了計画', '終了時にデータとサービスをどう移すか']],
      pitfalls: ['クレジットで実損がカバーされると思い込むこと。', 'クレジット請求の期限を逃すこと。',
        '終了条項がなく、データの返却が遅れたり閉じた形式だったりすること。'],
      uses: ['クラウド事業者の選定とSLA表の比較。', '運用の外部委託契約（保守・運用）。'],
      interview: [{ q: 'クラウド契約で、価格以外に何を確認しますか？', a: 'SLAと停止時間の測り方、クレジットのルール、データの保管場所と見られる人、監査やセキュリティ報告、そして終了時のデータ返却と削除です。' }]
    },
    'ai-law': {
      facts: [['30条の4（日本）', '情報解析のための著作物の利用を、限界付きで認める'], ['依拠性', '出力が先行する著作物に基づいていること'],
        ['EU AI法', 'リスクの段階ごとに義務を定めるEU法。2024年に発効'], ['日本のAI推進法', 'AIの基本方針を定める2025年の法律。細かなルールはガイドライン'],
        ['オプトイン学習', '許可がある場合だけ、ベンダーは顧客データで学習できる']],
      pitfalls: ['30条の4があればどんな出力も安全だと思い込むこと。', '社員が顧客データを公開AIツールに貼り付けるのを放置すること。',
        '入力の使われ方を確認せずにAIサービスを買うこと。'],
      uses: ['SaaS契約のAI条項。', '社員の生成AI利用に関する社内ルール。'],
      interview: [{ q: '日本で公開ウェブの文章でモデルを学習してよいですか？', a: '多くの場合は可能です。30条の4により、目的が解析で、著作物の享受や複製ではなく、権利者を不当に害しない限りです。ただし出力が類似し依拠していれば侵害になりえます。' }]
    }
  });
})();
