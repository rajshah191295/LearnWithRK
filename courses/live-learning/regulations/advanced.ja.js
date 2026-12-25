/* Industry Regulations Overview track: Advanced (level 'adv'): ISO 27001 and the ISMS, SOC 2, data residency and
 * cross-border transfer, audit trails, retention and deletion.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Jumps replay every step in instant mode. Shared stage kit: core.css (rgl-*); this level: rgl3-*.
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
  var bar = function (id, label, value, t) {
    return '<div class="rgl-bar"><span>' + label + '</span><div class="rgl-track"><i class="rgl-fill ' + t + '" id="' + id + '"></i></div><b>' + value + '</b></div>';
  };

  var S = [];

  /* ======================= 1. ISO 27001 and the ISMS ======================= */
  var N1 = notes('iso-27001-isms', [
    ['h1', '# ISO/IEC 27001 と ISMS'],
    ['p1', 'ISMS：情報セキュリティのリスクを管理する仕組み'],
    ['p2', '情報セキュリティリスク'],
    ['p3', 'PDCA（計画・実行・評価・改善）で回す'],
    ['', ''],
    ['h2', '# 箇条 4〜10：要求事項'],
    ['p4', '- 組織の状況、リーダーシップ、計画、支援'],
    ['p5', '- 運用、パフォーマンス評価、改善'],
    ['', ''],
    ['h3', '# まずリスク'],
    ['p6', '- 各リスクを評価：起こりやすさ × 影響'],
    ['p7', '- 対応：低減・回避・共有・保有'],
    ['', ''],
    ['h4', '# 附属書 A（2022 年版）'],
    ['p8', '- 4 つのテーマに 93 の管理策'],
    ['p9', '- 適用宣言書（SoA）：'],
    ['p10', '  どれを適用し、なぜか、状況はどうか'],
    ['', ''],
    ['h5', '# 評価と改善'],
    ['p11', '- 内部監査、マネジメントレビュー'],
    ['', ''],
    ['h6', '# 認証'],
    ['p12', '- 第 1 段階 + 第 2 段階審査'],
    ['p13', '- 3 年間の認証、毎年のサーベイランス']
  ]);
  var PDCA = [['rgl3-is-p', '計画 Plan', 'リスク、目標', 18, 24], ['rgl3-is-d', '実行 Do', '管理策を運用', 184, 24], ['rgl3-is-c', '評価 Check', '監査、測定', 184, 122], ['rgl3-is-a', '改善 Act', '修正、改善', 18, 122]];
  var pdcaIds = PDCA.map(function (p) { return p[0]; }).join(' ');
  var CLAUSES = [['4', '組織の状況', 'blue'], ['5', 'リーダーシップ', 'blue'], ['6', '計画', 'blue'], ['7', '支援', 'blue'], ['8', '運用', 'green'], ['9', '評価', 'amber'], ['10', '改善', 'purple']];
  /* fictional risk register: [risk, likelihood 1-5, impact 1-5, treatment] ; accept at score <= ACCEPT */
  var RISKS = [['顧客データ入りのノート PC 紛失', 3, 4, '低減：ディスク暗号化'], ['ホスティング事業者の障害', 2, 3, '共有：契約 + 第 2 リージョン'], ['事務所の浸水', 1, 2, '保有：受容']];
  var ACCEPT = 4;
  var score = RISKS.map(function (r) { return r[1] * r[2]; });
  var THEMES = [['組織的', 37], ['人的', 8], ['物理的', 14], ['技術的', 34]];
  var TOTAL = THEMES.reduce(function (s, t) { return s + t[1]; }, 0);
  if (TOTAL !== 93 || score.join() !== '12,6,2' || !(score[2] <= ACCEPT && score[1] > ACCEPT)) throw new Error('iso-27001-isms: data');
  var CERT = [[0, '第 1 + 2 段階'], [1, '維持審査'], [2, '維持審査'], [3, '再認証']];
  S.push({
    level: 'adv', id: 'iso-27001-isms', title: 'ISO 27001 と ISMS', pillar: 'ISO 27001', file: 'iso-27001-isms.md',
    tag: 'ISMS は文書の山ではなく、<b>リスクに基づくサイクル</b>です。計画・実行・評価・改善を回し、毎年それを証明します。',
    code: N1.code,
    html:
      svg(wire('rgl3-is-w0', 'M 168 64 L 182 64') + wire('rgl3-is-w1', 'M 258 106 L 258 120') + wire('rgl3-is-w2', 'M 182 162 L 168 162') + wire('rgl3-is-w3', 'M 92 120 L 92 106')) +
      PDCA.map(function (p) { return I(p[0], p[3], p[4], '<b>' + p[1] + '</b><small>' + p[2] + '</small>', { w: 150, cls: 'card rgl3-blk gray hidden' }); }).join('') +
      I('rgl3-is-cl', 18, 230, '<div class="hd">箇条 4〜10</div><div class="rgl3-chips">' +
        CLAUSES.map(function (c) { return '<span class="' + c[2] + '">' + c[0] + ' ' + c[1] + '</span>'; }).join('') + '</div>', { w: 316, cls: 'card gray hidden' }) +
      list('rgl3-is-rk', 360, 24, 420, 'リスク登録簿 · 受容基準 スコア ≤ ' + ACCEPT, RISKS.map(function (r, k) {
        return [String(score[k]), r[0] + ' <small>(' + r[1] + ' × ' + r[2] + ')</small>', '', score[k] > ACCEPT ? 'red' : 'green'];
      }), 'gray') +
      I('rgl3-is-ax', 360, 196, '<div class="hd">附属書 A： ' + TOTAL + ' の管理策</div>' + THEMES.map(function (t, k) {
        return bar('rgl3-is-f' + k, t[0], t[1], 'purple');
      }).join(''), { w: 420, cls: 'card purple hidden' }) +
      tag('rgl3-is-soa', 380, 348, 'SoA：各管理策を適用？理由は？実施済み？', 'purple') +
      I('rgl3-is-ct', 360, 24, '<div class="hd">認証サイクル（年）</div><div class="rgl-axis">' + CERT.map(function (c, k) {
        return '<div class="rgl-mk ' + (k === 3 ? 'rgl-mk-r ' : '') + (k ? 'blue' : 'green') + '" style="left:' + (c[0] / 3 * 100) + '%"><b>' + fmt('{n} 年目', c[0]) + '</b><small>' + c[1] + '</small></div>';
      }).join('') + '</div>', { w: 420, cls: 'card blue hidden' }) +
      moral('rgl3-is-moral', 'リスクを知り、それに合う管理策を選び、評価し、改善する'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2', 'p3'), say: '<b>ISMS</b> は情報セキュリティのリスクを管理する仕組みです。KumoCart は <b>計画・実行・評価・改善</b> のサイクルで回します。', run: function (a) {
        a.show(pdcaIds); a.draw('rgl3-is-w0 rgl3-is-w1 rgl3-is-w2 rgl3-is-w3');
      }, wait: 3800 },
      { line: N1.at('h2', 'p4', 'p5'), say: '<b>箇条 4〜10</b> に要求事項があります。組織の状況とリーダーシップ、計画と支援、そして運用・評価・改善です。', run: function (a) {
        a.show('rgl3-is-cl');
      }, wait: 3800 },
      { line: N1.at('h3', 'p6'), say: 'すべては<b>リスク</b>から始まります。各リスクに「起こりやすさ × 影響」でスコアを付けます。ノート PC 紛失は ' + RISKS[0][1] + ' × ' + RISKS[0][2] + ' = <b>' + score[0] + '</b>.', run: function (a) {
        tone(a, 'rgl3-is-p', 'blue'); rows(a, 'rgl3-is-rk', range(RISKS.length));
      }, wait: 4000 },
      { line: N1.at('p7'), say: '次に各リスクに<b>対応</b>します。管理策で低減する、回避する、共有する、または保有する。スコア ' + ACCEPT + ' 以下は受容します。', run: function (a) {
        RISKS.forEach(function (r, k) { a.text('rgl3-is-rk-r' + k + '-t', r[0] + ' → <b>' + r[3] + '</b>'); });
      }, wait: 4000 },
      { line: N1.at('h4', 'p8'), say: '<b>附属書 A</b> には ' + TOTAL + ' の管理策があり、組織的・人的・物理的・技術的の 4 テーマに分かれます。', run: function (a) {
        a.show('rgl3-is-ax');
        THEMES.forEach(function (t, k) { a.later(200 * k, function () { a.css('rgl3-is-f' + k, 'width', Math.round(t[1] / THEMES[0][1] * 100) + '%'); }); });
      }, wait: 3800 },
      { line: N1.at('p9', 'p10'), say: '<b>適用宣言書</b>（SoA）は、管理策ごとに適用するか、その理由、実施済みかを示します。', run: function (a) {
        a.show('rgl3-is-soa'); tone(a, 'rgl3-is-d', 'green');
      }, wait: 3800 },
      { line: N1.at('h5', 'p11'), say: '<b>評価</b>：内部監査とマネジメントレビューでギャップを探します。<b>改善</b>：それを直し、サイクルがまた始まります。', run: function (a) {
        tone(a, 'rgl3-is-c', 'amber'); tone(a, 'rgl3-is-a', 'purple');
        a.send('rgl3-is-c', 'rgl3-is-a', '指摘事項');
        a.later(700, function () { a.send('rgl3-is-a', 'rgl3-is-p', '改善', 'ok'); });
      }, wait: 3800 },
      { line: N1.at('h6', 'p12', 'p13'), say: '認定機関が認証します。<b>第 1 段階</b>と<b>第 2 段階</b>の審査の後、3 年間の認証と毎年のサーベイランス審査です。', run: function (a) {
        a.hide('rgl3-is-rk rgl3-is-ax rgl3-is-soa'); a.show('rgl3-is-ct');
      }, wait: 4000 },
      { say: '<b>リスク</b>を知り、それに合う管理策を選び、評価し、改善する。', run: function (a) {
        a.show('rgl3-is-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. SOC 2 Overview ======================= */
  var N2 = notes('soc-2-overview', [
    ['h1', '# SOC 2 の概要'],
    ['p1', 'CPA 事務所による保証報告書'],
    ['p2', '対象はサービス組織の内部統制'],
    ['p3', '認証書ではなく報告書'],
    ['', ''],
    ['h2', '# トラストサービス規準'],
    ['p4', '- セキュリティ：必ず含まれる'],
    ['p5', '- 任意：可用性、処理のインテグリティ、'],
    ['p6', '  機密保持、プライバシー'],
    ['', ''],
    ['h3', '# Type I と Type II'],
    ['p7', '- Type I：ある一時点の整備状況'],
    ['p8', '- Type II：一定期間の整備と運用状況'],
    ['p9', '  期間は 6〜12 か月が多い'],
    ['', ''],
    ['h4', '# 報告書の中身'],
    ['p10', '- 監査人の意見、経営者の確認書'],
    ['p11', '- システムの記述、テストと例外'],
    ['', ''],
    ['h5', '# 細かい部分も読む'],
    ['p12', '- 利用者側で必要な統制（CUEC）'],
    ['p13', '- 次の報告書までの空白を埋めるブリッジレター']
  ]);
  var TSC = [['セキュリティ', '必須', 'blue'], ['可用性', '選択', 'green'], ['処理のインテグリティ', '対象外', 'gray'], ['機密保持', '選択', 'green'], ['プライバシー', '対象外', 'gray']];
  var MONTHS = 12, T1 = 3, P0 = 4, P1 = 9; /* Type I "as of" end of month 3; Type II period months 4–9 (fictional) */
  var PERIOD = P1 - P0 + 1;
  /* fictional control tests: [control, sample size, exceptions] */
  var TESTS = [['四半期ごとのアクセスレビュー', 4, 0], ['退職者のアクセスを 1 日以内に削除', 25, 1], ['バックアップの復元テスト', 6, 0]];
  var EXC = TESTS.reduce(function (s, t) { return s + t[2]; }, 0);
  if (PERIOD !== 6 || EXC !== 1 || TSC.length !== 5) throw new Error('soc-2-overview: data');
  var mpct = function (m) { return (m / MONTHS * 100) + '%'; };
  S.push({
    level: 'adv', id: 'soc-2-overview', title: 'SOC 2 の概要', pillar: 'SOC 2', file: 'soc-2-overview.md',
    tag: 'SOC 2 報告書は、<b>統制がどれだけ機能しているか</b>を顧客に伝えます。どの規準で、どの期間で、何が失敗したか。',
    code: N2.code,
    html:
      list('rgl3-sc-ts', 18, 24, 370, 'トラストサービス規準', TSC.map(function (t) { return ['•', t[0], '', 'gray']; }), 'blue') +
      I('rgl3-sc-tl', 410, 24, '<div class="hd">対象期間（月）</div><div class="rgl-axis">' +
        '<div class="rgl-span blue rgl-off" id="rgl3-sc-sp" style="left:' + mpct(P0 - 1) + ';width:' + mpct(PERIOD) + '"></div>' +
        '<div class="rgl-mk amber rgl-off" id="rgl3-sc-t1" style="left:' + mpct(T1) + '"><b>Type I</b><small>ある一時点</small></div>' +
        '<div class="rgl-mk blue rgl-off" id="rgl3-sc-t2" style="left:' + mpct(P1) + '"><b>Type II</b><small>' + PERIOD + ' か月</small></div></div>',
        { w: 370, cls: 'card gray hidden' }) +
      list('rgl3-sc-te', 410, 156, 370, '監査人がサンプルを検証', TESTS.map(function (t) {
        return [t[2] ? '!' : '✓', t[0], t[2] + ' / ' + t[1], t[2] ? 'red' : 'green'];
      }), 'gray') +
      list('rgl3-sc-rp', 18, 222, 370, '報告書の中身', [['1', '監査人の意見', '', 'purple'], ['2', '経営者の確認書', '', 'purple'], ['3', 'システムの記述', '', 'purple'], ['4', 'テスト、結果、例外', '', 'purple']], 'purple') +
      list('rgl3-sc-fp', 410, 300, 370, '細かい部分も読む', [['!', 'CUEC：利用者が自社ユーザーと MFA を管理', '', 'amber'], ['↔', 'ブリッジレター：次の報告書までの空白をカバー', '', 'amber']], 'amber') +
      moral('rgl3-sc-moral', '見栄えのよいロゴより、驚きのない Type II'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2', 'p3'), say: '大手小売業者が KumoCart の B2B プラットフォームに <b>SOC 2 報告書</b>を求めます。CPA 事務所が統制について出す保証報告書です。認証書ではありません。', run: function (a) {
        a.show('rgl3-sc-ts');
      }, wait: 4000 },
      { line: N2.at('h2', 'p4'), say: '土台は<b>トラストサービス規準</b>です。<b>セキュリティ</b>は必ず対象になります。', run: function (a) {
        rows(a, 'rgl3-sc-ts', range(TSC.length)); a.add('rgl3-sc-ts-r0', 'rgl-hot'); mark(a, 'rgl3-sc-ts', 0, 'blue', '✓');
      }, wait: 3600 },
      { line: N2.at('p5', 'p6'), say: 'KumoCart は顧客が重視する<b>可用性</b>と<b>機密保持</b>を加え、残りの 2 つは対象外にします。', run: function (a) {
        a.rm('rgl3-sc-ts-r0', 'rgl-hot');
        TSC.forEach(function (t, k) { if (k) { mark(a, 'rgl3-sc-ts', k, t[2], t[2] === 'green' ? '✓' : '–'); if (t[2] === 'gray') a.add('rgl3-sc-ts-r' + k, 'rgl-dim'); } });
      }, wait: 3800 },
      { line: N2.at('h3', 'p7'), say: '<b>Type I</b> 報告書は、ある一日時点での統制の<b>整備状況</b>を確認します。', run: function (a) {
        a.show('rgl3-sc-tl'); a.rm('rgl3-sc-t1', 'rgl-off');
      }, wait: 3400 },
      { line: N2.at('p8', 'p9'), say: '<b>Type II</b> 報告書は、一定期間に統制が<b>実際に機能した</b>かもテストします。ここでは ' + PERIOD + ' か月です。顧客が求めるのは通常 Type II です。', run: function (a) {
        a.rm('rgl3-sc-sp rgl3-sc-t2', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('p11'), say: '監査人は<b>サンプル</b>をテストします。退職者 1 人のアクセスが 3 日残っていました：<b>' + EXC + ' 件の例外</b>として報告書に記載されます。', run: function (a) {
        rows(a, 'rgl3-sc-te', range(TESTS.length)); a.add('rgl3-sc-te-r1', 'rgl-hot');
      }, wait: 4000 },
      { line: N2.at('h4', 'p10', 'p11'), say: '報告書には<b>監査人の意見</b>、経営者の確認書、システムの記述、そしてすべてのテストと結果が入ります。', run: function (a) {
        a.rm('rgl3-sc-te-r1', 'rgl-hot'); a.hide('rgl3-sc-ts'); rows(a, 'rgl3-sc-rp', [0, 1, 2, 3]);
      }, wait: 4000 },
      { line: N2.at('h5', 'p12', 'p13'), say: '細かい部分も読みましょう。<b>CUEC</b> は顧客側で運用すべき統制、<b>ブリッジレター</b>は対象期間の終了後から今までをカバーします。', run: function (a) {
        rows(a, 'rgl3-sc-fp', [0, 1]);
      }, wait: 4000 },
      { say: '驚きのない <b>Type II</b> は、見栄えのよいロゴに勝ります。', run: function (a) {
        a.show('rgl3-sc-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Data Residency and Cross-Border Transfer ======================= */
  var N3 = notes('data-residency', [
    ['h1', '# データレジデンシーと越境移転'],
    ['p1', 'データをどこに保存し、誰がアクセスできるか'],
    ['', ''],
    ['h2', '# 3 つの言葉'],
    ['p2', '- レジデンシー：保存場所を自ら選ぶこと'],
    ['p3', '- ソブリンティ：どの国の法律が及ぶか'],
    ['p4', '- ローカライゼーション：法律が国内保存を求める'],
    ['', ''],
    ['h3', '# EU からの移転（GDPR）'],
    ['p5', '- 十分性認定（例：日本、2019 年）'],
    ['p6', '- 米国：データプライバシーフレームワーク（2023 年）'],
    ['p7', '  または標準契約条項 + 移転影響評価'],
    ['', ''],
    ['h4', '# 日本からの移転（APPI）'],
    ['p8', '- 移転先の国の情報を示したうえでの同意'],
    ['p9', '  または移転先に相当措置の体制'],
    ['', ''],
    ['h5', '# 設計で対応する'],
    ['p10', '- 個人データは各リージョン内に保つ'],
    ['p11', '- グローバルなツールには集計値だけ送る'],
    ['p12', '- 海外からのリモートアクセスも移転']
  ]);
  var REG = [['rgl3-dr-eu', 'EU · フランクフルト', 'blue', 18], ['rgl3-dr-jp', '日本 · 東京', 'purple', 280], ['rgl3-dr-us', '米国 · バージニア', 'amber', 542]];
  var EU_USERS = 41000, JP_USERS = 126000; /* fictional user counts per region */
  var ALL = EU_USERS + JP_USERS;
  if (ALL !== 167000) throw new Error('data-residency: data');
  var cm = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  S.push({
    level: 'adv', id: 'data-residency', title: 'データレジデンシーと越境移転', pillar: '越境移転', file: 'data-residency.md',
    tag: '個人データを国境を越えて移すには<b>法的な根拠</b>が必要です。リージョンをうまく設計すれば、大半は国内にとどめられます。',
    code: N3.code,
    html:
      REG.map(function (r) { return I(r[0], r[3], 20, '<span>' + r[1] + '</span>', { w: 240, h: 196, cls: 'rgl3-region ' + r[2] + ' hidden' }); }).join('') +
      node('rgl3-dr-edb', 58, 64, 160, '🗄️', 'EU 顧客 DB', cm(EU_USERS) + ' 人', 'blue') +
      node('rgl3-dr-jdb', 320, 64, 160, '🗄️', '日本の顧客 DB', cm(JP_USERS) + ' 人', 'purple') +
      node('rgl3-dr-an', 582, 64, 160, '📈', '分析ツール', '米国のベンダー', 'amber') +
      I('rgl3-dr-ag', 300, 168, '', { w: 200, cls: 'rgl-tag green hidden' }) +
      I('rgl3-dr-sup', 582, 160, '🧑‍💻 サポート担当', { w: 160, cls: 'rgl-tag amber hidden' }) +
      list('rgl3-dr-tm', 18, 236, 370, '3 つの用語', [['R', 'レジデンシー：保存場所を自ら選ぶ', '', 'blue'], ['S', 'ソブリンティ：どの国の法律が及ぶか', '', 'purple'], ['L', 'ローカライゼーション：法律が国内保存を求める', '', 'red']], 'gray') +
      list('rgl3-dr-tr', 18, 236, 764, '移転ごとの法的根拠', [['✓', 'EU → 日本：十分性認定', '', 'green'],
        ['!', 'EU → 米国：DPF 認証企業、または契約条項 + 移転評価', '', 'amber'], ['!', '日本 → 米国：国の情報を示した同意、または相当措置', '', 'amber']], 'gray') +
      moral('rgl3-dr-moral', '個人データは国内に。動かすのは法的根拠があるものだけ'),
    steps: [
      { line: N3.at('h1', 'p1'), say: 'KumoCart は EU の顧客をフランクフルトに、日本の顧客を東京に保存し、<b>米国の分析</b>ツールを使っています。データの場所と、誰がアクセスできるかが重要です。', run: function (a) {
        a.show('rgl3-dr-eu rgl3-dr-jp rgl3-dr-us rgl3-dr-edb rgl3-dr-jdb rgl3-dr-an');
      }, wait: 4000 },
      { line: N3.at('h2', 'p2', 'p3', 'p4'), say: '3 つの言葉：<b>レジデンシー</b>は保存場所、<b>ソブリンティ</b>はどの国の法律が及ぶか、<b>ローカライゼーション</b>は「国内に置け」という法律です。', run: function (a) {
        rows(a, 'rgl3-dr-tm', [0, 1, 2]);
      }, wait: 4200 },
      { line: N3.at('h3', 'p5'), say: 'EU から日本へ：EU は 2019 年から日本に<b>十分性認定</b>を出しているので、この経路は開いています。', run: function (a) {
        a.hide('rgl3-dr-tm'); rows(a, 'rgl3-dr-tr', [0]); a.send('rgl3-dr-edb', 'rgl3-dr-jdb', 'EU → 日本', 'ok');
      }, wait: 3800 },
      { line: N3.at('p6', 'p7'), say: 'EU から米国へ：<b>データプライバシーフレームワーク</b>の認証を受けた企業か、標準契約条項と移転影響評価がある場合に限ります。', run: function (a) {
        rows(a, 'rgl3-dr-tr', [1]); a.send('rgl3-dr-edb', 'rgl3-dr-an', 'EU → 米国');
      }, wait: 4200 },
      { line: N3.at('h4', 'p8', 'p9'), say: '日本から米国へ：APPI では、国の情報を示したうえでの<b>同意</b>、または移転先の<b>相当措置</b>の体制が必要です。', run: function (a) {
        rows(a, 'rgl3-dr-tr', [2]); a.send('rgl3-dr-jdb', 'rgl3-dr-an', '日本 → 米国');
      }, wait: 4200 },
      { line: N3.at('h5', 'p10'), say: 'よりよい設計：個人データは<b>各リージョン内</b>に保つ。各データベースは国内にとどまります。', run: function (a) {
        tone(a, 'rgl3-dr-edb rgl3-dr-jdb', 'green'); a.text('rgl3-dr-edb-s', 'EU 内にとどまる'); a.text('rgl3-dr-jdb-s', '日本国内にとどまる');
      }, wait: 3400 },
      { line: N3.at('p11'), say: '米国のツールには<b>集計値</b>だけ：個人ごとの行がない件数です。 ' + cm(ALL) + ' 人のユーザーが、いくつかの数字になります。', run: function (a) {
        a.text('rgl3-dr-ag', '日次の集計のみ'); a.show('rgl3-dr-ag');
        a.send('rgl3-dr-jdb', 'rgl3-dr-an', '集計', 'ok'); tone(a, 'rgl3-dr-an', 'green'); a.text('rgl3-dr-an-s', '個人データなし');
      }, wait: 4000 },
      { line: N3.at('p12'), say: '注意：米国のサポート担当が EU の記録を<b>閲覧</b>するだけでも、ファイルが動かなくても移転にあたります。', run: function (a) {
        a.show('rgl3-dr-sup'); a.send('rgl3-dr-edb', 'rgl3-dr-sup', '閲覧', 'bad');
      }, wait: 3800 },
      { say: '個人データは<b>国内</b>に。動かすのは<b>法的根拠</b>があるものだけ。', run: function (a) {
        a.show('rgl3-dr-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 4. Audit Trails ======================= */
  var N4 = notes('audit-trails', [
    ['h1', '# 監査証跡'],
    ['p1', '誰が、いつ、何をしたかの記録'],
    ['', ''],
    ['h2', '# 各イベントに書くこと'],
    ['p2', '- 誰が、何を、どの記録に'],
    ['p3', '- いつ（同期した時計、UTC）、どこから'],
    ['p4', '- 結果：許可か拒否か'],
    ['', ''],
    ['h3', '# 秘密は記録しない'],
    ['p5', '- パスワード、トークン、カード番号は禁止'],
    ['p6', '- ログ内の個人データは最小限に'],
    ['', ''],
    ['h4', '# 改ざんを検知できるように'],
    ['p7', '- 追記専用のストレージ'],
    ['p8', '- ハッシュチェーン：各エントリが前を封印'],
    ['p9', '- 管理者は自分の証跡を編集できない'],
    ['', ''],
    ['h5', '# 十分な期間保存する'],
    ['p10', '- PCI DSS：12 か月、直近 3 か月はすぐ参照'],
    ['p11', '- ログが届かなくなったらアラート']
  ]);
  var EVENTS = [['09:14:02Z', 'ben', 'read', 'order 5521', 'allowed'], ['09:15:40Z', 'sara', 'export', 'customer list', 'denied'],
    ['09:16:05Z', 'svc-batch', 'delete', 'user 1042', 'allowed'], ['09:17:31Z', 'mei', 'login', 'admin console', 'allowed']];
  var HASH = ['9c2e', '41af', 'd07b', '7e15'];
  var KEEP = 12, NEAR = 3;
  if (EVENTS.length !== HASH.length || KEEP / NEAR !== 4) throw new Error('audit-trails: data');
  var evText = function (e) { return e[0] + ' · ' + e[1] + ' · ' + e[2] + ' · ' + e[3]; };
  S.push({
    level: 'adv', id: 'audit-trails', title: '監査証跡', pillar: 'ログ', file: 'audit-trails.md',
    tag: '役立つ監査証跡は<b>誰が、いつ、何をしたか</b>に答え、秘密を含まず、誰かが編集したら<b>分かる</b>ものです。',
    code: N4.code,
    html:
      list('rgl3-at-ev', 18, 24, 480, '監査イベント（UTC）', EVENTS.map(function (e) { return ['•', evText(e), e[4], e[4] === 'denied' ? 'red' : 'blue']; }), 'gray rgl3-ev') +
      list('rgl3-at-f', 520, 24, 262, '各イベントに記録', [['1', '誰が', '', 'purple'], ['2', '何を、どの記録に', '', 'purple'], ['3', 'いつ（UTC）、どこから', '', 'purple'], ['4', '結果', '', 'purple']], 'purple') +
      I('rgl3-at-bad', 18, 186, 'token=<span id="rgl3-at-tok">eyJhbGciOi…</span> が平文で記録された', { w: 480, cls: 'rgl-tag red hidden' }) +
      svg(wire('rgl3-at-l0', 'M 126 266 L 140 266', { marker: 'none' }) + wire('rgl3-at-l1', 'M 248 266 L 262 266', { marker: 'none' }) + wire('rgl3-at-l2', 'M 370 266 L 384 266', { marker: 'none' })) +
      HASH.map(function (h, k) { return I('rgl3-at-b' + k, 18 + k * 122, 230, '<b>entry ' + (k + 1) + '</b><small id="rgl3-at-h' + k + '">#' + h + (k ? ' ← #' + HASH[k - 1] : '') + '</small>', { w: 108, cls: 'card rgl3-blk blue hidden' }); }).join('') +
      tag('rgl3-at-ap', 18, 318, '追記専用 · 管理者は自分の証跡を編集不可', 'green') +
      I('rgl3-at-kp', 520, 230, '<div class="hd">保存期間（PCI DSS）</div>' + bar('rgl3-at-k0', 'すぐ参照', NEAR + ' か月', 'green') + bar('rgl3-at-k1', '合計', KEEP + ' か月', 'blue') +
        '<div class="rgl-note">ログが止まったらアラート</div>', { w: 262, cls: 'card gray hidden' }) +
      moral('rgl3-at-moral', '誰が、いつ、何を：漏れなく、秘密なしで、封印して'),
    steps: [
      { line: N4.at('h1', 'p1'), say: '<b>監査証跡</b>は、誰が、いつ、何をしたかの記録です。KumoCart のイベントが 1 行ずつ流れてきます。', run: function (a) {
        a.show('rgl3-at-ev');
        EVENTS.forEach(function (e, k) { a.later(300 * k, function () { a.rm('rgl3-at-ev-r' + k, 'rgl-off'); }); });
      }, wait: 3600 },
      { line: N4.at('h2', 'p2', 'p4'), say: '各イベントには<b>誰が</b>、<b>何を</b>、どの記録に、そして<b>結果</b>を書きます。Sara のエクスポートが拒否されたことが目立ちます。', run: function (a) {
        rows(a, 'rgl3-at-f', [0, 1, 3]); a.add('rgl3-at-ev-r1', 'rgl-hot');
      }, wait: 3800 },
      { line: N4.at('p3'), say: '<b>いつ</b>には UTC で同期した時計が必要です。でないと 2 台のサーバーのイベントを順番に並べられません。', run: function (a) {
        a.rm('rgl3-at-ev-r1', 'rgl-hot'); rows(a, 'rgl3-at-f', [2]); a.add('rgl3-at-f-r2', 'rgl-hot');
      }, wait: 3400 },
      { line: N4.at('h3', 'p5', 'p6'), say: 'デバッグ用の行がログイン<b>トークン</b>を平文で記録していました。ログにパスワード、トークン、カード番号を残してはいけません。', run: function (a) {
        a.rm('rgl3-at-f-r2', 'rgl-hot'); a.show('rgl3-at-bad');
        a.later(900, function () { a.set('rgl3-at-tok', '[伏せ字]'); tone(a, 'rgl3-at-bad', 'green'); });
      }, wait: 4000 },
      { line: N4.at('h4', 'p7', 'p8'), say: '証跡を<b>改ざん検知</b>できるようにします。各エントリが前のエントリのハッシュを持ち、鎖のようにつながります。', run: function (a) {
        a.hide('rgl3-at-bad');
        HASH.forEach(function (h, k) { a.later(250 * k, function () { a.show('rgl3-at-b' + k); }); });
        a.later(900, function () { a.draw('rgl3-at-l0 rgl3-at-l1 rgl3-at-l2'); });
      }, wait: 3800 },
      { line: N4.at('p8'), say: '誰かが Sara のエクスポートを隠そうと<b>エントリ 2</b> を編集します。ハッシュが変わり、エントリ 3 と合わなくなるので、切れ目が見えます。', run: function (a) {
        a.set('rgl3-at-h1', '#e0c4 ← #' + HASH[0]); tone(a, 'rgl3-at-b1', 'red'); tone(a, 'rgl3-at-b2 rgl3-at-b3', 'amber');
        a.text('rgl3-at-h2', '#' + HASH[2] + ' ≠ #e0c4');
      }, wait: 4000 },
      { line: N4.at('p7', 'p9'), say: '<b>追記専用</b>で保存し、管理者が自分の証跡を編集できないようにします。すると編集は検知だけでなく防止されます。', run: function (a) {
        a.show('rgl3-at-ap');
      }, wait: 3600 },
      { line: N4.at('h5', 'p10', 'p11'), say: '十分な期間保存しましょう。PCI DSS は監査ログを <b>' + KEEP + ' か月</b>保存し、直近 <b>' + NEAR + '</b> か月分はすぐ参照できるよう求めます。ログが止まったらアラートも。', run: function (a) {
        a.show('rgl3-at-kp');
        a.later(200, function () { a.css('rgl3-at-k0', 'width', Math.round(NEAR / KEEP * 100) + '%'); a.css('rgl3-at-k1', 'width', '100%'); });
      }, wait: 4000 },
      { say: '誰が、いつ、何を：<b>漏れなく</b>、秘密なしで、<b>封印</b>して。', run: function (a) {
        a.show('rgl3-at-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 5. Retention and Deletion ======================= */
  var N5 = notes('retention-deletion', [
    ['h1', '# 保存期間と削除'],
    ['p1', 'データは目的に必要な間だけ保存する'],
    ['p2', 'または法律が求める間だけ'],
    ['', ''],
    ['h2', '# 保存期間表'],
    ['p3', '- データの種類ごとに：期間、理由、'],
    ['p4', '  起算点となる出来事'],
    ['', ''],
    ['h3', '# 削除はすべてのコピーへ'],
    ['p5', '- レプリカ、キャッシュ、分析、委託先'],
    ['p6', '- バックアップ：周期に沿って期限切れ'],
    ['p7', '- または暗号消去：鍵を破棄する'],
    ['', ''],
    ['h4', '# 例外'],
    ['p8', '- リーガルホールドは削除を一時停止'],
    ['p9', '- 統計を残すなら匿名化する']
  ]);
  /* fictional KumoCart schedule: [data, keep, why] */
  var SCHED = [['カートのセッション', '30 日', '目的終了時'], ['サポートチケット', '2 年', '社内規程'], ['請求書', '7 年', '税法（日本）'],
    ['マーケティングの同意', '撤回まで', '同意'], ['監査ログ', '12 か月', 'PCI DSS']];
  var COPIES = [['rgl3-rd-c0', '🗄️', 'プライマリ DB'], ['rgl3-rd-c1', '🪞', 'レプリカ'], ['rgl3-rd-c2', '⚡', 'キャッシュ'], ['rgl3-rd-c3', '📊', '分析'], ['rgl3-rd-c4', '✉️', 'MailHop'], ['rgl3-rd-c5', '💾', 'バックアップ']];
  var BACKUP_DAYS = 35;
  if (SCHED.length !== 5 || COPIES.length !== 6 || BACKUP_DAYS <= 30) throw new Error('retention-deletion: data');
  var copyIds = COPIES.map(function (c) { return c[0]; }).join(' ');
  S.push({
    level: 'adv', id: 'retention-deletion', title: '保存期間と削除', pillar: 'ライフサイクル', file: 'retention-deletion.md',
    tag: '保存期間表はデータの種類ごとに<b>どれだけの期間</b>残すかを決め、削除は<b>すべてのコピー</b>に届く必要があります。',
    code: N5.code,
    html:
      list('rgl3-rd-sc', 18, 20, 500, 'KumoCart の保存期間表', SCHED.map(function (s) { return ['⏱', '<b>' + s[0] + '</b> · ' + s[1], s[2], 'blue']; }), 'blue') +
      I('rgl3-rd-ev', 540, 20, '<div class="hd">アカウント解約</div><div class="rgl-note">Ken が KumoCart のアカウントを解約。0 日目：ほとんどのデータで目的が終わります。</div>', { w: 242, cls: 'card amber hidden' }) +
      svg(COPIES.slice(1).map(function (c, k) { return wire('rgl3-rd-w' + k, 'M 76 278 C 76 250, ' + (76 + (k + 1) * 126) + ' 250, ' + (76 + (k + 1) * 126) + ' 266', { cls: 'dashed', marker: 'none' }); }).join('')) +
      COPIES.map(function (c, k) { return node(c[0], 18 + k * 126, 266, 116, c[1], c[2], 'Ken のデータあり', 'gray'); }).join('') +
      tag('rgl3-rd-hold', 540, 140, '⚖ リーガルホールド：注文 7730', 'purple') +
      tag('rgl3-rd-anon', 540, 190, '∑ 残す：京都の注文 +1 件', 'green') +
      moral('rgl3-rd-moral', '期間は最初に決め、削除はすべての場所で'),
    steps: [
      { line: N5.at('h1', 'p1', 'p2'), say: '<b>保存期間の制限</b>：個人データは目的か法律が必要とする間だけ保存します。「念のため、ずっと」ではありません。', run: function (a) {
        a.show('rgl3-rd-sc'); rows(a, 'rgl3-rd-sc', [0]);
      }, wait: 3600 },
      { line: N5.at('h2', 'p3', 'p4'), say: '<b>保存期間表</b>は、データの種類ごとに保存期間、理由、起算点となる出来事を決めます。', run: function (a) {
        rows(a, 'rgl3-rd-sc', range(SCHED.length));
      }, wait: 3800 },
      { line: N5.at('p4'), say: 'Ken が<b>アカウントを解約</b>します。この出来事で、ほとんどのデータの期限のカウントが始まります。', run: function (a) {
        a.show('rgl3-rd-ev'); a.show(copyIds);
      }, wait: 3400 },
      { line: N5.at('h3', 'p5'), say: '削除は<b>すべてのコピー</b>に届く必要があります。レプリカ、キャッシュ、分析ストア、そして MailHop のような委託先です。', run: function (a) {
        a.draw('rgl3-rd-w0 rgl3-rd-w1 rgl3-rd-w2 rgl3-rd-w3 rgl3-rd-w4');
        COPIES.slice(0, 5).forEach(function (c, k) { a.later(220 * k, function () { tone(a, c[0], 'red'); a.text(c[0] + '-s', '削除済み'); }); });
      }, wait: 4000 },
      { line: N5.at('p6'), say: '<b>バックアップ</b>は 1 行ずつ編集できません。周期に沿って期限切れになります（ここでは ' + BACKUP_DAYS + ' 日）。復元したら削除をもう一度適用します。', run: function (a) {
        tone(a, 'rgl3-rd-c5', 'amber'); a.text('rgl3-rd-c5-s', fmt('{n} 日で期限切れ', BACKUP_DAYS));
      }, wait: 4000 },
      { line: N5.at('p7'), say: 'または<b>暗号消去</b>：ユーザーごとに別の鍵で暗号化し、その鍵を破棄します。すべてのコピーが一度に読めなくなります。', run: function (a) {
        tone(a, 'rgl3-rd-c5', 'green'); a.text('rgl3-rd-c5-s', '鍵を破棄');
      }, wait: 4000 },
      { line: N5.at('h4', 'p8'), say: 'Ken の注文の 1 件が法的な紛争中です。<b>リーガルホールド</b>により、裁判が終わるまでその記録の削除を止めます。', run: function (a) {
        a.show('rgl3-rd-hold'); a.add('rgl3-rd-sc-r2', 'rgl-hot');
      }, wait: 3800 },
      { line: N5.at('p9'), say: '売上統計は<b>匿名</b>の件数として残ります。京都の注文が 1 件増えるだけで、Ken を指すものは何もありません。', run: function (a) {
        a.rm('rgl3-rd-sc-r2', 'rgl-hot'); a.show('rgl3-rd-anon');
      }, wait: 3600 },
      { say: '<b>期間</b>は最初に決め、削除は<b>すべての場所</b>で。', run: function (a) {
        a.show('rgl3-rd-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'iso-27001-isms': {
      facts: [
        ['ISO/IEC 27001:2022', '情報セキュリティマネジメントシステム（ISMS）の要求事項'],
        ['箇条 4〜10', '組織の状況、リーダーシップ、計画、支援、運用、パフォーマンス評価、改善'],
        ['附属書 A', '4 テーマに 93 の管理策：組織的（37）、人的（8）、物理的（14）、技術的（34）'],
        ['SoA', '適用宣言書：附属書 A の各管理策について、適用するか、理由、実施状況'],
        ['認証', '認定を受けた認証機関による第 1 段階・第 2 段階審査。認証は 3 年間有効で、毎年サーベイランス審査'],
        ['ISO/IEC 27002', '管理策の実装方法のガイダンス。それ単体では認証の対象外']
      ],
      pitfalls: [
        '会社の実態に合わないテンプレートの規程類をそのまま使う。',
        'リスクアセスメントと結び付いた理由なしに、SoA で管理策を除外する。',
        '認証をゴールとみなし、次の審査までサイクルを止めてしまう。'
      ],
      uses: [
        '企業のセキュリティ質問票に、認証書とその適用範囲で答える。',
        '四半期ごとに見直す、生きたリスク登録簿。',
        '日本：多くの B2B の買い手が ISMS-AC の制度による ISMS 認証を求めます。'
      ],
      interview: [
        { q: '適用宣言書は何をするものですか？', a: '附属書 A の全管理策を挙げ、適用するか、その理由（リスク、法令、契約との結び付き）、実装済みかを示します。審査員は地図として使います。' },
        { q: 'ISO 27001 は管理策のリストですか？', a: 'いいえ。マネジメントシステムです。リスクアセスメントと対応、リーダーシップ、監査、改善。附属書 A は、リスクに基づいて選ぶ管理策の参照セットです。' }
      ]
    },
    'soc-2-overview': {
      facts: [
        ['SOC 2', 'サービス組織の統制について、CPA 事務所が出す AICPA の保証報告書'],
        ['トラストサービス規準', 'セキュリティ（必須）、可用性、処理のインテグリティ、機密保持、プライバシー'],
        ['Type I', 'ある一時点での統制の整備状況'],
        ['Type II', '一定期間の整備状況と運用状況の有効性。期間は 6〜12 か月が一般的'],
        ['CUEC', '補完的な利用者エンティティの統制：統制が機能するために顧客がすべきこと'],
        ['SOC 1 / SOC 3', 'SOC 1：顧客の財務報告に関わる統制。SOC 3：公開用の短い要約']
      ],
      pitfalls: [
        '意見のページだけ読み、例外と CUEC を読み飛ばす。',
        'Type I の報告書を、統制が期間を通じて機能した証拠と考える。',
        'クラウド事業者など、除外された再委託先を見落とす。'
      ],
      uses: [
        'SaaS 購入前のベンダーのデューデリジェンス。',
        '顧客ごとに監査を受けなくても、企業顧客に保証を示せる。',
        'SOC 2 と ISO 27001 の管理策を対応付け、1 つの証跡で両方に使う。'
      ],
      interview: [
        { q: 'Type I と Type II、顧客が好むのはどちらで、なぜですか？', a: '通常は Type II です。ある 1 日にうまく設計されていたことだけでなく、サンプルテストで統制が期間を通じて実際に運用されたことを示すからです。' },
        { q: 'ブリッジレターとは何ですか？', a: '前回の報告書の対象期間の終わりから現在までについて、統制に変更があったかをサービス組織が述べる書面です。監査は受けていません。' }
      ]
    },
    'data-residency': {
      facts: [
        ['データレジデンシー', 'データの保存場所。通常は企業や顧客の選択'],
        ['データローカライゼーション', '特定のデータを国内に保存するよう求める法的要件'],
        ['GDPR の移転', '十分性認定、標準契約条項（2021 年版）、拘束的企業準則、限定的な例外'],
        ['EU–日本', '2019 年 1 月から相互の十分性認定'],
        ['EU–米国', '認証を受けた米国企業へのデータプライバシーフレームワーク十分性認定（2023 年 7 月）。プライバシーシールドは 2020 年に無効に（Schrems II）'],
        ['APPI', '外国にある第三者：国の情報を示したうえでの同意。ただし、その国が認められている場合や、移転先に相当措置の体制がある場合を除く']
      ],
      pitfalls: [
        'サポート担当が海外から開けるのに「データは EU に保存」で十分だと思う。',
        'ログやバックアップが初期設定で別リージョンに複製される。',
        '移転先の法律を確認せず（移転影響評価なし）に標準契約条項を使う。'
      ],
      uses: [
        'リージョン別の展開：独自のデータベースを持つ EU セルと日本セル。',
        'グローバルな分析に送る前に、データを集計または仮名化する。',
        '移転台帳：何がどこへ、どの法的根拠で行くか。'
      ],
      interview: [
        { q: '米国のエンジニアが EU のデータを閲覧するのは移転ですか？', a: 'はい。第三国からのリモートアクセスは一般に移転として扱われるので、データのコピーと同じく法的根拠が必要です。' },
        { q: 'アーキテクチャで移転のリスクを減らすには？', a: '個人データはリージョンごとの保存先に置き、グローバルなサービスには集計値か仮名化データだけを送り、アクセスをリージョンで制限します。' }
      ]
    },
    'audit-trails': {
      facts: [
        ['監査証跡', 'セキュリティに関わるイベントの時系列の記録：誰が、何を、いつ、どこで、結果'],
        ['時刻同期', 'すべてのシステムが同じ同期済みの時刻源を使い、UTC で保存する'],
        ['改ざん検知', 'ハッシュチェーン、署名、書き換え不可（WORM）ストレージで編集を検知・防止'],
        ['PCI DSS のログ', '監査ログを最低 12 か月保存し、直近 3 か月はすぐ参照できるようにする'],
        ['HIPAA', '監査の仕組みは技術的安全管理措置の一つ。必要な文書は 6 年間保存'],
        ['職務の分離', '操作を記録される人が、そのログを変更できないようにする']
      ],
      pitfalls: [
        'リクエスト本文をすべて記録し、パスワード、トークン、カード番号がログに残る。',
        'ローカルのログだけ：サーバーを乗っ取った攻撃者に消される。',
        'ログの送信元が止まってもアラートが出ない。'
      ],
      uses: [
        '漏えいの調査：どの記録が、誰に、いつ読まれたか。',
        'アクセスレビューや管理者操作を追跡できることを監査人に示す。',
        '誰が自分のデータにアクセスしたかという本人からの質問に答える。'
      ],
      interview: [
        { q: '監査イベントには何を含めるべきですか？', a: '誰が（ユーザーまたはサービス）、どの操作を、どの対象に、いつ（同期した時計の UTC）、どこから（送信元）、そして結果。秘密は決して含めません。' },
        { q: 'ログを改ざん検知できるようにするには？', a: 'すぐにホストの外の追記専用または WORM ストレージへ送り、エントリをハッシュや署名でつなぎ、ログ管理者とシステム管理者を分けます。' }
      ]
    },
    'retention-deletion': {
      facts: [
        ['保存期間の制限', 'GDPR の原則：識別できるデータは、目的に必要な期間を超えて保存しない'],
        ['保存期間表', 'データの種類ごとに：保存期間、理由、起算点、責任者'],
        ['リーガルホールド', '紛争や調査に必要な記録について、通常の削除を一時停止する'],
        ['暗号消去', '暗号鍵を破棄すると、データのすべてのコピーが読めなくなる'],
        ['APPI', '事業者は、不要になった個人データを削除するよう努めなければならない'],
        ['匿名化', 'もう誰も特定できないデータは、データ保護法の対象外になる']
      ],
      pitfalls: [
        'メインのデータベースだけ削除し、レプリカやエクスポート、委託先にコピーが残る。',
        '古いバックアップを復元し、削除したユーザーが戻ってくる。',
        '紙の上だけの保存期間表で、実際に実行するジョブがない。'
      ],
      uses: [
        '保存期間表に基づく夜間の削除ジョブと、削除内容のレポート。',
        'テナントごと・ユーザーごとの鍵で、データセット全体を暗号消去できるようにする。',
        '古い注文を削除する前に、匿名の統計にまとめる。'
      ],
      interview: [
        { q: 'バックアップ内の削除はどう扱いますか？', a: '通常は、文書化した短い周期でバックアップを期限切れにし、復元後は削除を再適用します。またはユーザーごとの鍵による暗号消去を使います。' },
        { q: 'なぜすべてのデータを永久に保存してはいけないのですか？', a: '保存期間の制限に反し、漏えい時の影響とコストが増え、本人の請求への対応も難しくなります。目的や法律が必要とする分だけ残し、その後は削除か匿名化します。' }
      ]
    }
  });
})();
