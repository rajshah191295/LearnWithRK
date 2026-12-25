/* Contracts & IT Law Basics track: Intermediate lessons (level 'mid'): open source licences, Japanese IT
 * contract types (ukeoi / jun-inin / dispatch), personal data under Japan's APPI.
 * Uses the stage kit window.TITLAW from core.js. Every class and id starts with titlaw- (CSS: intermediate.css).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var K = window.TITLAW, tone = K.tone, st = K.st, card = K.card, row = K.row;
  var S = [];

  /* ======================= 4. Open Source Licences ======================= */
  var os = K.notes('oss-licences', [
    ['t', '# オープンソースライセンス'],
    ['t2', '条件付きで自由に使える'],
    '',
    ['h1', '# 基本'],
    ['nl', '- ライセンスなし = 複製の許可なし'],
    ['li', '- ライセンスは条件を守れば権利を与える'],
    '',
    ['h2', '# 系統'],
    ['pm', '- 寛容型（MIT、BSD）：表示を残す'],
    ['ap', '- Apache-2.0：表示、NOTICEファイル、特許ライセンス'],
    ['gp', '- GPL：頒布するならGPLでソースを公開'],
    ['ag', '- AGPL：ネットワーク利用者も対象'],
    '',
    ['h3', '# 何が引き金か'],
    ['ds', '- ソフトウェアを他者に渡す = 頒布'],
    ['ss', '- 純粋なSaaS：GPLは対象外、AGPLは対象'],
    '',
    ['h4', '# 実務では'],
    ['sb', '- SBOMを作り、CIでライセンスを検査'],
    ['tk', '- 出荷前にコピーレフトを確認']
  ]);
  /* licence, count, tone */
  var LIC = [['MIT', 40, 'green'], ['BSD-3-Clause', 5, 'green'], ['Apache-2.0', 12, 'blue'], ['GPL-3.0', 2, 'red'], ['AGPL-3.0', 1, 'red']];
  var TOTAL = LIC.reduce(function (s, l) { return s + l[1]; }, 0);
  var PERM = LIC[0][1] + LIC[1][1], FLAG = LIC[3][1] + LIC[4][1];
  if (TOTAL !== 60 || PERM !== 45 || FLAG !== 3) throw new Error('oss-licences: data');
  var MAXL = 40;
  var osBars = LIC.map(function (l, k) { return K.bar('titlaw-os-b' + k, l[0], String(l[1])); }).join('');
  var SPOS = [8, 18, 36, 72, 92];
  var osSpec = '<div class="titlaw-spec"><div class="titlaw-spec-trk"></div>' +
    LIC.map(function (l, k) { return '<span class="titlaw-spec-m ' + l[2] + '" id="titlaw-os-m' + k + '" style="left:' + SPOS[k] + '%"></span>'; }).join('') +
    '</div><div class="titlaw-spec-l"><span>寛容型</span><span>強いコピーレフト</span></div>';
  var osAll = 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen titlaw-os-act titlaw-os-moral';
  var osPaint = K.painter(osAll);
  var osFill = function (a, on) {
    LIC.forEach(function (l, k) { a.css('titlaw-os-b' + k, 'width', on ? Math.round(l[1] / MAXL * 100) + '%' : '0%'); a.rm('titlaw-os-b' + k, K.TONES); a.add('titlaw-os-b' + k, on ? l[2] : 'gray'); });
  };
  var osMarks = function (a, n) { LIC.forEach(function (l, k) { a.css('titlaw-os-m' + k, 'opacity', k < n ? '1' : '0'); }); };
  var osRules = function (a, n, hi) {
    for (var k = 0; k < 4; k++) { a.css('titlaw-os-r' + k, 'display', k < n ? '' : 'none'); st(a, 'titlaw-os-r' + k, k === hi ? (k >= 2 ? 'bad' : 'on') : ''); }
  };
  S.push({
    level: 'mid', id: 'oss-licences', title: 'オープンソースライセンス', pillar: 'ライセンス', file: 'oss-licences.md',
    tag: 'オープンソースは<b>条件付きで</b>自由に使えます。寛容型ライセンスは表示を求め、コピーレフトはソースコードの公開を求めることがあります。',
    code: os.code,
    html:
      card('titlaw-os-deps', 20, 14, 360, 'クモ予約 · 60個のオープンソース部品', osBars, 'gray') +
      card('titlaw-os-spec', 400, 14, 380, '寛容型からコピーレフトへ', osSpec, 'purple') +
      card('titlaw-os-rule', 400, 122, 380, '使うときの義務',
        row('titlaw-os-r0', 'MIT、BSD：著作権表示を残す') +
        row('titlaw-os-r1', 'Apache-2.0：表示 + NOTICEファイル。特許ライセンス') +
        row('titlaw-os-r2', 'GPL-3.0：頒布 → GPLでソース') +
        row('titlaw-os-r3', 'AGPL-3.0：ネットワーク利用者 → ソースを提供'), 'gray') +
      card('titlaw-os-scen', 20, 196, 360, 'コピーレフトは適用される？',
        row('titlaw-os-s0', '顧客に配布するアプリ · GPL', '適用') +
        row('titlaw-os-s1', 'SaaSのみ、配布なし · GPL', 'なし') +
        row('titlaw-os-s2', 'SaaSのみ、配布なし · AGPL', '適用'), 'gray') +
      I('titlaw-os-act', 20, 340, '<span class="chip blue">SBOM：全部品を一覧に</span> <span class="chip blue">CIでライセンス検査</span> <span class="chip red">要確認3件：置き換えか遵守</span>', { w: 760, cls: 'titlaw-chips hidden' }) +
      K.moral('titlaw-os-moral', '出荷するライセンスをすべて把握し、コピーレフトは早めに確認'),
    steps: [
      { line: os.at('t', 't2'), say: 'クモ予約は<b>60個のオープンソース部品</b>を使っています。それぞれにライセンスがあります。', run: function (a) {
        osPaint(a, 'titlaw-os-deps'); osFill(a, false); osMarks(a, 0); osRules(a, 0, -1);
      }, wait: 3000 },
      { line: os.at('h1', 'nl', 'li'), say: '<b>ライセンスのない</b>コードを複製する権利はありません。ライセンスは、条件を守る限り権利を与えます。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec'); osFill(a, true); osMarks(a, 0); osRules(a, 0, -1);
      }, wait: 3600 },
      { line: os.at('h2', 'pm'), say: '45個は<b>寛容型</b>（MIT、BSD）です。主な義務は著作権表示とライセンス表示を残すことです。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 2); osRules(a, 1, 0);
      }, wait: 3600 },
      { line: os.at('ap'), say: '12個は<b>Apache-2.0</b>です。これも寛容型で、加えてNOTICEファイルと、貢献者からの明示的な特許ライセンスがあります。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 3); osRules(a, 2, 1);
      }, wait: 3600 },
      { line: os.at('gp'), say: '2個は<b>GPL-3.0</b>（コピーレフト）です。これを使ったプログラムを頒布するなら、そのソースをGPLで提供しなければなりません。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 4); osRules(a, 3, 2);
      }, wait: 3800 },
      { line: os.at('ag'), say: '1個は<b>AGPL-3.0</b>です。さらに進んで、改変版に<b>ネットワーク経由で</b>アクセスする利用者にもソースを提供しなければなりません。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 5); osRules(a, 4, 3);
      }, wait: 3800 },
      { line: os.at('h3', 'ds', 'ss'), say: '引き金が重要です。アプリを配布するのは<b>頒布</b>です。純粋なSaaSは何も渡さないのでGPLの義務は始まりませんが、AGPLの義務は始まります。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen'); osFill(a, true); osMarks(a, 5); osRules(a, 4, -1);
        st(a, 'titlaw-os-s0 titlaw-os-s2', 'bad'); st(a, 'titlaw-os-s1', 'ok');
      }, wait: 4000 },
      { line: os.at('h4', 'sb'), say: '<b>SBOM</b>（ソフトウェア部品表）を作り、CIでライセンスを検査します。ここでは検査で3個が要確認になりました。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen titlaw-os-act'); osFill(a, true); osMarks(a, 5); osRules(a, 4, -1);
        st(a, 'titlaw-os-s0 titlaw-os-s2', 'bad'); st(a, 'titlaw-os-s1', 'ok');
      }, wait: 3600 },
      { line: os.at('tk'), say: 'コピーレフト部品を置き換えるか、意図して遵守するか。顧客に聞かれてからではなく<b>出荷前に</b>決めましょう。', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen titlaw-os-moral'); osFill(a, true); osMarks(a, 5); osRules(a, 4, -1);
        st(a, 'titlaw-os-s0 titlaw-os-s2', 'bad'); st(a, 'titlaw-os-s1', 'ok');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Ukeoi, Jun-inin and Dispatch ======================= */
  var uk = K.notes('ukeoi-junin', [
    ['t', '# 請負、準委任、派遣'],
    ['t2', '日本でIT業務を買う3つの方法'],
    '',
    ['h1', '# 請負：仕事の完成'],
    ['u1', '- 完成した成果に払う'],
    ['u2', '- ベンダーが契約不適合を修補'],
    ['u3', '- 知った時から1年以内に通知'],
    '',
    ['h2', '# 準委任：事務の委託'],
    ['j1', '- 善管注意で行った仕事に払う'],
    ['j2', '- 合意がなければ完成義務なし'],
    '',
    ['h3', '# 派遣'],
    ['d1', '- 顧客が作業者に指示する'],
    ['d2', '- 許可を得た派遣会社だけ'],
    '',
    ['h4', '# 誰が指示するか'],
    ['i1', '- 請負と準委任：ベンダーの責任者'],
    ['i2', '- 顧客が直接指示 = 偽装請負'],
    '',
    ['h5', '# フェーズで組み合わせる'],
    ['p1', '- 要件定義：準委任 · 開発：請負'],
    ['tk', '- 仕事に合った契約類型を選ぶ']
  ]);
  var PH = [['要件定義', '準委任', 2.4, 'purple'], ['設計 → テスト', '請負', 9.6, 'blue'], ['運用支援', '準委任', 0.4, 'purple']];
  var PROJ = PH[0][2] + PH[1][2];
  if (Math.round(PROJ * 10) !== 120) throw new Error('ukeoi-junin: data');
  var UKX = [20, 280, 540];
  var ukCol = function (k, head, tn, rows) {
    return card('titlaw-uk-c' + k, UKX[k], 14, 240, head, rows.map(function (r, j) { return row('titlaw-uk-c' + k + 'r' + j, r); }).join(''), tn);
  };
  var ukWire = svg(
    wire('titlaw-uk-w0', 'M 190 246 L 316 246', { cls: 'titlaw-w-green' }) +
    wire('titlaw-uk-w1', 'M 470 246 L 586 246', { cls: 'titlaw-w-green' }) +
    wire('titlaw-uk-w2', 'M 120 300 C 200 360, 560 360, 650 304', { cls: 'titlaw-w-red' }));
  var ukAll = 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-pc titlaw-uk-pl titlaw-uk-pe titlaw-uk-bad titlaw-uk-ph titlaw-uk-moral';
  var ukPaint = K.painter(ukAll);
  var ukRows = function (a, k, s) { for (var j = 0; j < 3; j++) st(a, 'titlaw-uk-c' + k + 'r' + j, s[j] || ''); };
  var ukW = function (a, on) { ['titlaw-uk-w0', 'titlaw-uk-w1', 'titlaw-uk-w2'].forEach(function (w, k) { if (on[k]) a.draw(w); else a.rm(w, 'drawn'); }); };
  var ukPh = function (a, on) {
    PH.forEach(function (p, k) { a.css('titlaw-uk-s' + k, 'opacity', on ? '1' : '0'); });
  };
  var phHtml = '<div class="titlaw-phs">' + PH.map(function (p, k) {
    return '<div class="titlaw-ph ' + p[3] + '" id="titlaw-uk-s' + k + '" style="flex:' + [3, 5, 2][k] + '"><b>' + p[0] + '</b><span>' + p[1] + '</span><i>' + K.yen(p[2]) + (k === 2 ? ' / 月' : '') + '</i></div>';
  }).join('') + '</div><div class="titlaw-cap">開発プロジェクト：¥2.4M + ¥9.6M = ¥12.0M、その後は月額の支援</div>';
  S.push({
    level: 'mid', id: 'ukeoi-junin', title: '請負、準委任、派遣', pillar: '日本', file: 'ukeoi-junin.md',
    tag: '日本ではIT業務を<b>請負</b>（成果）、<b>準委任</b>（仕事）、<b>派遣</b>（作業者）で買います。誰が指示するかで、実際にどれなのかが決まります。',
    code: uk.code,
    html:
      ukCol(0, '請負 · 成果', 'blue', ['支払対象：完成した成果', '義務：完成させ、不具合を直す', '作業者への指示：ベンダー']) +
      ukCol(1, '準委任 · 仕事', 'purple', ['支払対象：行った仕事', '義務：善管注意、完成義務なし', '作業者への指示：ベンダー']) +
      ukCol(2, '派遣 · 作業者', 'amber', ['支払対象：作業者の時間', '義務：適切な人材を供給', '作業者への指示：顧客']) +
      ukWire +
      K.party('titlaw-uk-pc', 40, 222, 'H', 'ひかり保険', '顧客PM', 'amber') +
      K.party('titlaw-uk-pl', 320, 222, 'T', '東京のSIer責任者', 'ベンダーPM', 'blue') +
      K.party('titlaw-uk-pe', 590, 222, 'E', 'ベンダーのエンジニア', '6人のチーム', 'blue') +
      K.stamp('titlaw-uk-bad', 290, 334, 220, '偽装請負', 'red') +
      card('titlaw-uk-ph', 20, 222, 760, '1つのプロジェクトに2つの契約類型（よくある形）', phHtml, 'gray') +
      K.moral('titlaw-uk-moral', '仕事に合った契約類型を選び、指示の流れを守る'),
    steps: [
      { line: uk.at('t', 't2'), say: '日本のIT業務は<b>主に3つの方法</b>で買われます。類型によって、何に払い、誰が責任を負うかが変わります。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['dim', 'dim', 'dim']); ukRows(a, 1, ['dim', 'dim', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3200 },
      { line: uk.at('h1', 'u1'), say: '<b>請負</b>（仕事の完成）：顧客は、検収に合格して動くシステムのような<b>完成した成果</b>に払います。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['on', 'dim', 'dim']); ukRows(a, 1, ['dim', 'dim', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3400 },
      { line: uk.at('u2', 'u3'), say: '成果が契約に合わなければ、ベンダーが直さなければなりません（<b>契約不適合</b>）。顧客は問題を知ってから1年以内に通知すべきです。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['on', 'warn', 'dim']); ukRows(a, 1, ['dim', 'dim', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3800 },
      { line: uk.at('h2', 'j1', 'j2'), say: '<b>準委任</b>：顧客は<b>善良な管理者の注意</b>をもって行われた仕事に払います。合意がなければ完成義務はありません。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['', '', 'dim']); ukRows(a, 1, ['on', 'on', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3800 },
      { line: uk.at('h3', 'd1', 'd2'), say: '<b>派遣</b>では、顧客が作業者に日々指示します。作業者を供給できるのは許可を得た派遣会社だけです。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['', '', '']); ukRows(a, 1, ['', '', '']); ukRows(a, 2, ['on', 'on', 'warn']); ukW(a, [0, 0, 0]);
      }, wait: 3600 },
      { line: uk.at('h4', 'i1'), say: '請負と準委任では、顧客はベンダーの責任者と話し、<b>責任者がエンジニアに指示</b>します。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-pc titlaw-uk-pl titlaw-uk-pe'); ukRows(a, 0, ['', '', 'ok']); ukRows(a, 1, ['', '', 'ok']); ukRows(a, 2, ['', '', '']); ukW(a, [1, 1, 0]);
        tone(a, 'titlaw-uk-pe', 'blue');
      }, wait: 3600 },
      { line: uk.at('i2'), say: '顧客PMがエンジニアに直接日々の指示を出すと、実態は派遣です。<b>偽装請負</b>であり、労働法に違反します。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-pc titlaw-uk-pl titlaw-uk-pe titlaw-uk-bad'); ukRows(a, 0, ['', '', 'bad']); ukRows(a, 1, ['', '', 'bad']); ukRows(a, 2, ['', '', '']); ukW(a, [1, 1, 1]);
        tone(a, 'titlaw-uk-pe', 'red');
      }, wait: 4000 },
      { line: uk.at('h5', 'p1'), say: '多くのプロジェクトは<b>フェーズで類型を組み合わせ</b>ます。要件定義は準委任（目標がまだ不明確）、固まった仕様での開発は請負です。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-ph'); ukRows(a, 0, ['', '', '']); ukRows(a, 1, ['', '', '']); ukRows(a, 2, ['', '', '']); ukW(a, [0, 0, 0]);
        tone(a, 'titlaw-uk-pe', 'blue'); ukPh(a, true);
      }, wait: 4000 },
      { line: uk.at('tk'), say: '<b>仕事に合った</b>類型を選び、指示はベンダーの責任者を通して流しましょう。', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-ph titlaw-uk-moral'); ukW(a, [0, 0, 0]); ukPh(a, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Personal Data in Japan (APPI) ======================= */
  var pd = K.notes('personal-data', [
    ['t', '# 日本の個人データ（個人情報保護法）'],
    ['t2', '個人情報の保護に関する法律'],
    '',
    ['h1', '# データの一生'],
    ['pi', '- 個人情報：生存する個人を識別できる'],
    ['pu', '- 目的を特定し、通知または公表'],
    ['nu', '- 関連のない新しい目的：同意を得る'],
    '',
    ['h2', '# 共有'],
    ['en', '- ベンダーへの委託：監督する'],
    ['tp', '- 第三者への提供：まず同意'],
    ['ov', '- 海外：国の情報を伝えて同意、または同等の措置'],
    '',
    ['h3', '# 安全に保つ'],
    ['sm', '- 安全管理措置：人、ルール、技術'],
    ['bk', '- 1,000人超の漏えい：個人情報保護委員会へ報告'],
    ['tl', '- 速報は数日、確報は30日'],
    '',
    ['h4', '# ポイント'],
    ['tk', '- 目的、共有、安全、漏えい対応計画']
  ]);
  var AFFECTED = 1250, THRESH = 1000;
  if (!(AFFECTED > THRESH) || Math.round(THRESH / AFFECTED * 100) !== 80) throw new Error('personal-data: data');
  var pdWire = svg(
    wire('titlaw-pd-w0', 'M 150 84 L 212 84', {}) +
    wire('titlaw-pd-w1', 'M 412 60 L 486 40', { cls: 'titlaw-w-green' }) +
    wire('titlaw-pd-w2', 'M 412 100 L 486 126', { cls: 'titlaw-w-amber' }) +
    wire('titlaw-pd-w3', 'M 412 80 C 560 84, 600 84, 640 84', { cls: 'titlaw-w-purple' }));
  var pdAll = 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec titlaw-pd-br titlaw-pd-gd titlaw-pd-moral';
  var pdPaint = K.painter(pdAll);
  var pdW = function (a, on) { for (var k = 0; k < 4; k++) { if (on[k]) a.draw('titlaw-pd-w' + k); else a.rm('titlaw-pd-w' + k, 'drawn'); } };
  var pdRule = function (a, head, big, small, t) {
    a.set('titlaw-pd-rule', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-pd-rule', t);
  };
  var pdBar = function (a, on) {
    a.css('titlaw-pd-b0', 'width', on ? '100%' : '0%'); a.css('titlaw-pd-b0-l', 'left', Math.round(THRESH / AFFECTED * 100) + '%'); a.css('titlaw-pd-b0-l', 'opacity', on ? '1' : '0');
  };
  S.push({
    level: 'mid', id: 'personal-data', title: '日本の個人データ（個人情報保護法）', pillar: 'プライバシー', file: 'personal-data.md',
    tag: '日本の個人情報保護法はデータの流れを追います。明示した<b>目的</b>、<b>共有</b>のルール、<b>安全管理</b>、そして<b>漏えい</b>への備えです。',
    code: pd.code,
    html:
      pdWire +
      K.party('titlaw-pd-cus', 10, 40, 'A', '加藤アヤ', '顧客', 'gray') +
      card('titlaw-pd-co', 214, 30, 196, 'みなと小売', row('titlaw-pd-p0', '氏名 + メール + 注文') + row('titlaw-pd-p1', '目的：配送、案内'), 'blue') +
      card('titlaw-pd-ven', 490, 8, 140, '配送会社', '<div class="titlaw-sm">委託先</div>', 'green') +
      card('titlaw-pd-par', 490, 104, 140, '広告パートナー', '<div class="titlaw-sm">第三者</div>', 'amber') +
      card('titlaw-pd-abr', 644, 56, 140, '海外のクラウド', '<div class="titlaw-sm">海外</div>', 'purple') +
      I('titlaw-pd-rule', 20, 186, '', { w: 380, cls: 'card gray hidden' }) +
      I('titlaw-pd-sec', 20, 300, '<span class="chip blue">教育</span> <span class="chip blue">アクセスルール</span> <span class="chip blue">暗号化</span>', { w: 380, cls: 'titlaw-chips hidden' }) +
      card('titlaw-pd-br', 420, 186, 360, '漏えい：顧客リストが流出',
        K.bar('titlaw-pd-b0', '対象者', '1,250') + '<div class="titlaw-cap">破線 = 1,000人：超えると報告が必要</div>' +
        row('titlaw-pd-t0', '個人情報保護委員会への速報', '約3〜5日') + row('titlaw-pd-t1', '確報', '30日') + row('titlaw-pd-t2', '本人への通知', '速やかに'), 'red') +
      I('titlaw-pd-gd', 20, 342, '<span class="chip purple">EUのGDPR：72時間以内に当局へ</span>', { w: 380, cls: 'titlaw-chips hidden' }) +
      K.moral('titlaw-pd-moral', '目的、共有のルール、安全管理、漏えい対応計画'),
    steps: [
      { line: pd.at('t', 't2', 'h1', 'pi'), say: '<b>個人情報</b>とは、生存する個人を識別できる情報です。アヤの氏名とメールアドレスで十分です。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-rule'); pdW(a, [1, 0, 0, 0]); st(a, 'titlaw-pd-p0', 'on'); st(a, 'titlaw-pd-p1', 'dim');
        pdRule(a, 'ルール', '個人を識別できる？', 'それなら個人情報保護法が適用されます。小さな会社にも。', 'blue');
      }, wait: 3600 },
      { line: pd.at('pu'), say: 'みなとは<b>利用目的を特定</b>し（配送と案内）、アヤに通知するか公表しなければなりません。通常はプライバシーポリシーで行います。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-rule'); pdW(a, [1, 0, 0, 0]); st(a, 'titlaw-pd-p0', ''); st(a, 'titlaw-pd-p1', 'on');
        pdRule(a, 'ルール', '集める理由を伝える', '目的を特定し、本人に通知するか公表します。', 'blue');
      }, wait: 3600 },
      { line: pd.at('nu'), say: 'プロフィールの販売など<b>関連のない新しい目的</b>にデータを使うには、先にアヤの同意が必要です。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-rule'); pdW(a, [1, 0, 0, 0]); st(a, 'titlaw-pd-p0', ''); st(a, 'titlaw-pd-p1', 'warn');
        pdRule(a, 'ルール', '目的の範囲内にとどめる', '範囲を超えるなら同意が必要です。', 'amber');
      }, wait: 3600 },
      { line: pd.at('h2', 'en'), say: 'みなとの業務として配送会社に住所を渡すのは<b>委託</b>です。同意は不要ですが、みなとは配送会社を監督しなければなりません。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-rule'); pdW(a, [1, 1, 0, 0]); st(a, 'titlaw-pd-p1', '');
        pdRule(a, '委託', '同意不要、ただし監督', 'データの契約、確認、再利用の制限。', 'green');
      }, wait: 3800 },
      { line: pd.at('tp'), say: '広告パートナーが<b>自分のために</b>使うリストを渡すのは第三者提供です。原則としてアヤの事前の同意が必要です。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-rule'); pdW(a, [1, 1, 1, 0]);
        pdRule(a, '第三者提供', 'まず同意', '法律が定める少数の例外あり。', 'amber');
      }, wait: 3800 },
      { line: pd.at('ov'), say: 'データを<b>海外</b>に送るには、その国の制度を本人に伝えたうえでの同意か、同等の措置をとる受領者が必要です。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule'); pdW(a, [1, 1, 1, 1]);
        pdRule(a, '海外への移転', '情報提供、または措置の確保', 'EUと英国は同等とされています。', 'purple');
      }, wait: 4000 },
      { line: pd.at('h3', 'sm'), say: 'みなとは<b>安全管理措置</b>でデータを守らなければなりません。教育を受けた社員、アクセスのルール、技術的な対策です。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec'); pdW(a, [1, 1, 1, 1]);
        pdRule(a, '安全管理措置', '人、ルール、技術', '委託先のベンダーについても。', 'blue');
      }, wait: 3600 },
      { line: pd.at('bk'), say: '顧客リストが漏えいしました。<b>1,250人</b>で、1,000人の線を超えています。みなとは個人情報保護委員会に報告し、本人に通知しなければなりません。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec titlaw-pd-br'); pdW(a, [1, 1, 1, 1]); pdBar(a, true);
        st(a, 'titlaw-pd-t0 titlaw-pd-t1 titlaw-pd-t2', 'dim');
        pdRule(a, 'データ漏えい', '報告する', '要配慮個人情報、財産的被害のおそれ、攻撃によるものなら、1,000人未満でも必要です。', 'red');
      }, wait: 4200 },
      { line: pd.at('tl'), say: '速報は<b>数日以内</b>（約3〜5日）、確報は30日以内です。EUのGDPRは72時間を求めます。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec titlaw-pd-br titlaw-pd-gd'); pdW(a, [1, 1, 1, 1]); pdBar(a, true);
        st(a, 'titlaw-pd-t0 titlaw-pd-t1 titlaw-pd-t2', 'on');
        pdRule(a, 'データ漏えい', '週単位ではなく日単位', '起きる前に計画と連絡先を準備しておきましょう。', 'red');
      }, wait: 4000 },
      { line: pd.at('h4', 'tk'), say: 'データを追いましょう。<b>目的</b>、共有のルール、安全管理、漏えい対応計画です。詳細は個人情報保護委員会の公式ガイドラインを確認してください。', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-br titlaw-pd-moral'); pdW(a, [1, 1, 1, 1]); pdBar(a, true);
        st(a, 'titlaw-pd-t0 titlaw-pd-t1 titlaw-pd-t2', '');
        pdRule(a, 'チェックリスト', '4つの問い', 'なぜ？誰と？どれだけ安全？漏れたら？', 'green');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'oss-licences': {
      facts: [['寛容型', 'MIT、BSD、Apache-2.0：条件が少なく、主に表示を残す'], ['コピーレフト', 'GPL系：頒布する派生物も同じライセンスにする'],
        ['AGPL', 'ネットワーク経由で使う利用者にもコピーレフトを広げる'], ['SBOM', 'ソフトウェア部品表：全部品とそのライセンスの一覧'],
        ['LGPL', '弱いコピーレフト。リンクして使うライブラリに多い']],
      pitfalls: ['ライセンスファイルのないリポジトリからコードを複製すること。', '「無料」なら義務はまったくないと思い込むこと。',
        '確認せずにSaaS製品へAGPL部品を取り込むこと。'],
      uses: ['毎回のリリース前にCIでライセンスを検査する。', 'M&Aのデューデリジェンスでのオープンソース確認。'],
      interview: [{ q: 'GPLのライブラリを自社のSaaS製品で使えますか？', a: '自社サーバーで動かすだけなら頒布ではないので、通常GPLの義務は始まりません。AGPLは違い、ネットワーク利用者にソースを提供しなければなりません。正確なライセンスとコードの組み合わせ方を確認しましょう。' }]
    },
    'ukeoi-junin': {
      facts: [['請負', '完成した成果のための契約。ベンダーが契約不適合の責任を負う'], ['準委任', '善管注意義務をもって行う仕事のための契約'],
        ['労働者派遣', '顧客が作業者に指示する。許可を得た派遣会社が必要'], ['偽装請負', '実際には顧客が作業者に指示している「請負契約」'],
        ['検収', '請負で納品を完了させる顧客の確認']],
      pitfalls: ['準委任の案件で顧客の社員がベンダーのエンジニアに日々の作業を割り当てること。', '範囲がまだ不明確な仕事に請負を使うこと。',
        '検収の期限がなく、支払いや保証の日付があいまいになること。'],
      uses: ['システム開発プロジェクトでフェーズごとに契約類型を選ぶ。', '準委任での長期の「ラボ」チーム。'],
      interview: [{ q: '請負と準委任の違いは何ですか？', a: '請負は完成した成果に払い、ベンダーが不具合の責任を負います。準委任は善管注意で行った仕事に払い、合意がなければ完成義務はありません。どちらもベンダーが自社の作業者に指示します。' }]
    },
    'personal-data': {
      facts: [['個人情報保護法', '日本の個人情報の保護に関する法律'], ['個人情報保護委員会', '規制当局である個人情報保護委員会'],
        ['委託', '自社の業務のためにベンダーとデータを共有すること。監督が必要'], ['要配慮個人情報', '病歴や犯罪歴など。取得には同意が必要'],
        ['EUの十分性認定', '日本とEUは2019年から互いのデータ保護を認め合っている']],
      pitfalls: ['ベンダーを第三者として、あるいは第三者をベンダーとして扱うこと。', 'システムの実態と合わないプライバシーポリシー。',
        '漏えい対応の手順書がなく、最初の数日を失うこと。'],
      uses: ['機能リリース前のプライバシーレビュー。', 'ベンダー契約のデータ取扱い条項。'],
      interview: [{ q: '日本の会社はいつデータ漏えいを報告しなければなりませんか？', a: '本人に害が及ぶおそれがあるときです。例えば要配慮個人情報、財産的被害のおそれ、攻撃、1,000人超などです。速報は数日以内、確報は30日以内（攻撃なら60日）に個人情報保護委員会へ送り、本人にも通知します。' }]
    }
  });
})();
