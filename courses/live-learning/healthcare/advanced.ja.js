/* Healthcare & Hospitals track — Advanced lessons (level 'adv'): medical coding and claims, privacy and
 * security of health data, and digital/AI use cases with their risks.
 * Stage is 800 x 450 px. NOTES panel; each step finds its note lines by their full text (finder throws if missing).
 * Every step paints its full end state (paint/wires/mark), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Laws and standards are described by structure, as of 2025. People, companies and figures are fictional
 * examples. General education, not medical or legal advice.
 * CSS: advanced.css (every class and id prefixed thealthcare-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-a-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="' + P + 'li' + (c ? ' ' + P + c : '') + '">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('healthcare ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k) { return I($(k), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Medical coding and claims ======================= */
  var cdCode = [
    '# 診療からコードへ',
    '- 記録は診療を言葉で記述する',
    '- コーディングで支払側が読める標準コードに変える',
    '',
    '# 診断コード：ICD-10',
    '- WHOの疾病分類。例：I21 急性心筋梗塞',
    '- ICD-11は2022年に発効。導入状況は国により異なる',
    '',
    '# 処置・サービスのコード',
    '- 米国：CPT / HCPCS · 日本：点数で示す診療報酬の項目',
    '- 包括：DRG（米国）・DPC（日本）が入院全体の価格を決める',
    '',
    '# 青空総合病院の1回の入院（架空）',
    '- 7項目をコード化 → 48,230点 = ¥482,300',
    '',
    '# 請求のサイクル',
    '記録 → コード化 → 請求 → 審査 → 支払・査定・返戻',
    '- 日本：毎月のレセプトを審査してから支払う',
    '',
    '# 査定と返戻',
    '- 今月の請求1,800件のうち54件が査定・返戻（3.0%）',
    '- 最多の原因：病名が請求項目を裏付けていない',
    '',
    '# まとめ',
    '記録されていなければ、コード化も支払いもされない'
  ];
  var cdAt = finder('hc-coding', cdCode);
  var CD_DX = [['I21', '急性心筋梗塞（主病名）', 'red'], ['I10', '高血圧', 'amber'], ['E11', '2型糖尿病', 'purple']];
  /* items of the stay: [item, points] — fictional example points */
  var CD_IT = [['救急の診察と検査', 1230], ['血液検査', 850], ['胸部CT', 1450], ['カテーテル治療＋ステント', 24500],
    ['入院日数（6日）', 18000], ['薬剤', 1400], ['心臓リハビリ', 800]];
  var CD_PTS = sum(CD_IT.map(function (i) { return i[1]; })), CD_YEN = CD_PTS * 10;
  var CD_CLAIMS = 1800;
  var CD_CAUSE = [['病名が項目を裏付けない', 24, 'red'], ['記録の不足', 15, 'amber'], ['保険・資格の情報', 9, 'purple'], ['コーディングの誤り', 6, 'gray']];
  var CD_BAD = sum(CD_CAUSE.map(function (c) { return c[1]; })), CD_RATE = (100 * CD_BAD / CD_CLAIMS).toFixed(1);
  var CD_CY = [['記録', '医師・看護', 'blue'], ['コード化', '医事課', 'purple'], ['請求', '毎月', 'amber'], ['審査', '審査', 'gray'], ['支払い', '入金', 'green']];
  if (CD_IT.length !== 7 || CD_PTS !== 48230 || CD_YEN !== 482300 || CD_BAD !== 54 || CD_RATE !== '3.0') throw new Error('hc-coding: data');
  var CD_ITEMS = keys('it', 7).concat(['itt']), CD_CODES = keys('cd', 3), CD_CYN = keys('cy', 5), CD_CYW = keys('yw', 4).concat(['yb0', 'yb1', 'yback']);
  var CD_DEN = keys('dl', 4).concat(keys('db', 4), ['dh', 'dt']);
  var CD_ALL = CD_ITEMS.concat(CD_CODES, CD_CYN, CD_DEN, ['rec', 'grp', 'red', 'ret', 'side', 'moral']);
  var CD_W = CD_CYW;
  S.push({
    level: 'adv', id: 'hc-coding', title: '医療のコーディングと請求', pillar: '収益', file: 'coding.md',
    tag: 'コーディングは記録を<b>標準コード</b>に変えます。請求が支払われるのは、コードが<b>記録された内容</b>と一致するときだけです。',
    code: cdCode.join('\n'),
    html: svg(range(4).map(function (k) { var x = 98 + k * 86; return wire($('yw' + k), 'M ' + x + ' 118 L ' + (x + 8) + ' 118', {}); }).join('') +
        wire($('yb0'), 'M 300 146 L 290 190', {}) + wire($('yb1'), 'M 330 146 L 395 190', {}) +
        wire($('yback'), 'M 395 240 C 395 290, 145 290, 145 146', { cls: 'dashed' })) +
      I($('rec'), 20, 40, hd('退院サマリー') + li('胸痛、心電図の変化、トロポニン高値 → <b>急性心筋梗塞</b>。') +
        li('高血圧と2型糖尿病の既往あり。') + li('ステント留置。6日目に退院。'), { w: 200, cls: 'card blue ' + P + 'side ' + P + 'sm hidden' }) +
      CD_DX.map(function (d, k) { return I($('cd' + k), 240, 50 + k * 56, '<b>' + d[0] + '</b><span>' + d[1] + '</span>', { w: 200, h: 44, cls: P + 'code ' + d[2] + ' hidden' }); }).join('') +
      I($('grp'), 240, 232, hd('包括分類') + li('主病名 I21 ＋ ステント治療') + li('→ 1日あたり（DPC）または1件あたり（DRG）の価格が決まった1つのグループ'), { w: 200, cls: 'card green ' + P + 'side ' + P + 'sm hidden' }) +
      CD_IT.map(function (it, k) { return I($('it' + k), 20, 40 + k * 38, '<span>' + it[0] + '</span><b>' + it[1].toLocaleString('en-US') + '</b>', { w: 420, h: 32, cls: P + 'row ' + (k === 3 ? 'purple' : 'gray') + ' hidden' }); }).join('') +
      I($('itt'), 20, 316, f('合計 {0}点 × ¥10 = {1}', CD_PTS.toLocaleString('en-US'), yen(CD_YEN)), { w: 420, cls: P + 'tag green hidden' }) +
      CD_CY.map(function (c, k) { return I($('cy' + k), 20 + k * 86, 90, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 78, h: 56, cls: P + 'node ' + c[2] + ' hidden' }); }).join('') +
      I($('red'), 240, 190, '<b>査定</b><small>減額</small>', { w: 100, h: 50, cls: P + 'node red hidden' }) +
      I($('ret'), 350, 190, '<b>返戻</b><small>再請求</small>', { w: 90, h: 50, cls: P + 'node amber hidden' }) +
      I($('dh'), 20, 40, f('青空総合病院 · 今月の請求{0}件 · 査定・返戻の原因別', CD_CLAIMS.toLocaleString('en-US')), { w: 420, cls: P + 'cap hidden' }) +
      CD_CAUSE.map(function (c, k) {
        return I($('dl' + k), 20, 84 + k * 46, c[0], { w: 150, h: 38, cls: P + 'blab hidden' }) +
          I($('db' + k), 180, 84 + k * 46, '<span>' + c[1] + '</span>', { w: Math.max(40, c[1] * 9), h: 38, cls: P + 'bar ' + c[2] + ' hidden' });
      }).join('') +
      I($('dt'), 20, 280, f('請求{1}件のうち{0}件が査定・返戻 = {2}%', CD_BAD, CD_CLAIMS.toLocaleString('en-US'), CD_RATE), { w: 420, cls: P + 'tag red hidden' }) +
      side('side') +
      moral('moral', '記録されていなければ、コード化できず、支払われない'),
    steps: [
      { line: cdAt('# 診療からコードへ', '- 記録は診療を言葉で記述する', '- コーディングで支払側が読める標準コードに変える'), say: '記録は診療の経過を<b>言葉</b>で伝えます。支払側に必要なのは<b>コード</b>、つまり病名と診療項目ごとの標準ラベルです。', run: function (a) {
        a.text($('side'), hd('誰がコード化するか') + li('病名は医師が選び、コーダーや医事課がコードを確認・補完します。') +
          li('コードは統計、研究、KPIにも使われます。'));
        paint(a, CD_ALL, ['rec', 'side']); wires(a, CD_W, []);
      }, wait: 3600 },
      { line: cdAt('# 診断コード：ICD-10', '- WHOの疾病分類。例：I21 急性心筋梗塞'), say: '病名は<b>ICD-10</b>コードになります。急性心筋梗塞（主病名）はI21、診療に影響する併存症としてI10とE11です。', run: function (a) {
        a.text($('side'), hd('ICD-10') + li('WHOの国際疾病分類です。') + li('英字1文字と数字：章、続いて詳細。') +
          li('<b>主病名</b>が分類と価格を左右します。'));
        paint(a, CD_ALL, ['rec', 'side'].concat(CD_CODES)); wires(a, CD_W, []);
        range(3).forEach(function (k) { a.later(k * 350, function () { a.send($('rec'), $('cd' + k), CD_DX[k][0]); }); });
      }, wait: 3800 },
      { line: cdAt('- ICD-11は2022年に発効。導入状況は国により異なる'), say: '<b>ICD-11</b>は2022年に国際的に発効しましたが、切り替えは各国でゆっくり進んでおり、日本を含む多くの仕組みは今もICD-10で動いています（2025年時点）。', run: function (a) {
        a.text($('side'), hd('日本の詳細') + li('医師はカルテで<b>標準病名</b>（標準病名マスター）を選び、それがICD-10コードに対応します。') +
          li('コードが変わると、記録・請求・統計すべてに波及します。'));
        paint(a, CD_ALL, ['rec', 'side'].concat(CD_CODES)); wires(a, CD_W, []);
        a.flash($('cd0'));
      }, wait: 3800 },
      { line: cdAt('# 処置・サービスのコード', '- 米国：CPT / HCPCS · 日本：点数で示す診療報酬の項目', '# 青空総合病院の1回の入院（架空）', '- 7項目をコード化 → 48,230点 = ¥482,300'), say: f('すべてのサービスは価格のついた項目です。森さんの入院：7項目、<b>{0}点</b> = {1}。', CD_PTS.toLocaleString('en-US'), yen(CD_YEN)), run: function (a) {
        a.text($('side'), hd('診療項目') + li('米国：CPT / HCPCSの処置コード。') + li('日本：全国一律の診療報酬の項目で、点数で価格が決まります（ここでの点数は例）。') +
          li('ステント治療が合計の半分を占めます。'));
        paint(a, CD_ALL, CD_ITEMS.concat(['side'])); wires(a, CD_W, []);
        a.flash($('it3'));
      }, wait: 4000 },
      { line: cdAt('- 包括：DRG（米国）・DPC（日本）が入院全体の価格を決める'), say: '入院では、主病名と主な処置で入院全体が<b>グループ</b>に分類されます。DRGは1件ごと、日本のDPCは主に1日ごとに支払います。', run: function (a) {
        a.text($('side'), hd('包括分類が大事な理由') + li('主病名の誤り → 誤ったグループ → 誤った価格。') +
          li('DPCでは入院が長くなるほど1日あたりの価格が下がります。'));
        paint(a, CD_ALL, ['rec', 'grp', 'side'].concat(CD_CODES)); wires(a, CD_W, []);
        a.send($('cd0'), $('grp'), 'I21');
      }, wait: 4000 },
      { line: cdAt('# 請求のサイクル', '記録 → コード化 → 請求 → 審査 → 支払・査定・返戻'), say: '請求サイクル：<b>記録 → コード化 → 請求 → 審査 → 支払い</b>。各ステップは前のステップに依存します。', run: function (a) {
        a.text($('side'), hd('受け渡しの連鎖') + li('記録の遅れ → コード化の遅れ → 請求の遅れ → 入金の遅れ。') + li('医事課は締め切り前に不足している記録を追いかけます。'));
        paint(a, CD_ALL, CD_CYN.concat(['side'])); wires(a, CD_W, keys('yw', 4));
        range(4).forEach(function (k) { a.later(k * 380, function () { a.send($('cy' + k), $('cy' + (k + 1)), '▪'); }); });
      }, wait: 4000 },
      { line: cdAt('- 日本：毎月のレセプトを審査してから支払う'), say: '日本では病院が<b>毎月のレセプト</b>を提出します。審査で項目が<b>査定</b>（減額）されたり、請求が修正のため<b>返戻</b>されたりします。', run: function (a) {
        a.text($('side'), hd('審査の結果') + li('<b>査定</b>：その項目は支払われず、再審査請求しなければ収入は失われます。') +
          li('<b>返戻</b>：修正して再提出 — 支払いは数か月後になります。'));
        paint(a, CD_ALL, CD_CYN.concat(['red', 'ret', 'side'])); wires(a, CD_W, CD_CYW);
        a.send($('cy3'), $('ret'), '返戻');
      }, wait: 4000 },
      { line: cdAt('# 査定と返戻', '- 今月の請求1,800件のうち54件が査定・返戻（3.0%）', '- 最多の原因：病名が請求項目を裏付けていない'), say: f('請求{1}件のうち{0}件（{2}%）が戻ってきました。最多の原因は、<b>病名が請求項目を裏付けていない</b>ことです。', CD_BAD, CD_CLAIMS.toLocaleString('en-US'), CD_RATE), run: function (a) {
        a.text($('side'), hd('請求ではなく原因を直す') + li('オーダー時にルールをチェック：検査には対応する病名が必要です。') +
          li('診療科別・原因別の率を毎月追跡します。'));
        paint(a, CD_ALL, CD_DEN.concat(['side'])); wires(a, CD_W, []);
        a.flash($('db0'));
      }, wait: 4200 },
      { line: cdAt('# まとめ', '記録されていなければ、コード化も支払いもされない'), say: 'コーディングは診療とお金をつなぎます。病院に支払いをもたらすのは<b>漏れがなく、タイムリーな記録</b>です。', run: function (a) {
        a.text($('side'), hd('ITプロジェクトでは') + li('診療報酬改定のたびにコードマスターを更新する必要があります。') + li('カルテ内の請求チェックで誤りを早く見つけます。'));
        paint(a, CD_ALL, CD_CYN.concat(['red', 'ret', 'side', 'moral'])); wires(a, CD_W, CD_CYW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Privacy and security ======================= */
  var pvCode = [
    '# 医療データが特別な理由',
    '- 極めて個人的で、漏れたら変更できない',
    '- 日本（個人情報保護法）：要配慮個人情報',
    '- 米国：HIPAAがPHIを保護する',
    '',
    '# 必要な人だけが知る',
    '- 役割ベースのアクセス：各役割は業務に必要な情報だけを見る',
    '- すべての閲覧は監査ログに記録される',
    '- ブレイク・ザ・グラス：緊急アクセスを事後に確認',
    '',
    '# 監査ログの実例（架空）',
    '- 有名な患者：2日間で41回の閲覧',
    '- 担当外の職員による3回の閲覧 → 調査',
    '',
    '# ランサムウェア',
    '- 攻撃者がシステムを暗号化し、身代金を要求する',
    '- 日本の一部の病院では記録が数週間使えなくなった（2021〜22年）',
    '- 防御：パッチ適用、ネットワーク分離、オフラインバックアップ',
    '- ダウンタイム手順：紙の用紙、印刷したリスト',
    '',
    '# 日本のルール（2025年時点）',
    '- 医療情報システムの安全管理に関するガイドライン（厚労省）',
    '- 次世代医療基盤法：匿名加工された医療データ',
    '',
    '# まとめ',
    'プライバシーは必要に応じたアクセス、セキュリティは診療を続けられること'
  ];
  var pvAt = finder('hc-privacy', pvCode);
  var PV_ROLES = ['担当医', '病棟看護師', '薬剤師', '医事課職員', 'IT管理者'];
  var PV_COLS = ['診療記録', '検査結果', '薬剤', '会計'];
  var PV_ACC = [[1, 1, 1, 0], [1, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0]];
  /* audit log: [time, who, role and reason, flagged] */
  var PV_LOG = [['09:12', '看護師 伊藤', '5病棟 · 担当チーム', 0], ['09:40', '佐藤医師', '主治医', 0], ['10:05', '薬剤師 上田', '薬のチェック', 0],
    ['13:22', '事務 野田', '会計 · 担当外', 1], ['13:25', '事務 野田', '会計 · 担当外', 1], ['21:48', '技師 新井', '放射線 · オーダーなし', 1]];
  var PV_VIEWS = 41, PV_CARE = 38, PV_FLAG = sum(PV_LOG.map(function (l) { return l[3]; }));
  var PV_DAYS = [['検証済みのオフラインバックアップ', 4, 'green'], ['正常なバックアップなし', 60, 'red']];
  if (PV_FLAG !== 3 || PV_VIEWS - PV_CARE !== PV_FLAG || PV_ACC.length !== PV_ROLES.length) throw new Error('hc-privacy: data');
  var PV_CELLS = []; PV_ROLES.forEach(function (r, i) { PV_COLS.forEach(function (c, j) { PV_CELLS.push('x' + (i * 4 + j)); }); });
  var PV_MAT = PV_CELLS.concat(keys('rl', 5), keys('ch', 4));
  var PV_LOGI = keys('lg', 6).concat(['lh', 'lt']);
  var PV_RAN = ['atk', 'vpn', 'pc', 'srv', 'bk1', 'bk2'];
  var PV_REST = ['dtc', 'rh', 'rbl0', 'rb0', 'rbl1', 'rb1'];
  var PV_ALL = PV_MAT.concat(PV_LOGI, PV_RAN, PV_REST, ['sp', 'bg', 'law', 'side', 'moral']);
  var PV_W = ['rw0', 'rw1', 'rw2', 'rw3'];
  var pvRan = function (a, hit) {
    ['vpn', 'pc', 'srv', 'bk1'].forEach(function (k, i) { tone(a, k, i < hit ? 'red' : ['amber', 'blue', 'green', 'purple'][i]); });
  };
  S.push({
    level: 'adv', id: 'hc-privacy', title: '医療データのプライバシーとセキュリティ', pillar: '規制', file: 'privacy.md',
    tag: '一人ひとりに<b>業務に必要なものだけ</b>を見せ、すべての閲覧を記録し、システムが止まっても診療を続けられるよう備えます。',
    code: pvCode.join('\n'),
    html: svg(wire($('rw0'), 'M 140 86 L 160 86', {}) + wire($('rw1'), 'M 280 86 L 300 86', {}) + wire($('rw2'), 'M 360 112 L 360 180', {}) +
        wire($('rw3'), 'M 80 180 L 80 112', {})) +
      I($('sp'), 20, 40, hd('医療データが特別な理由') + li('病気、妊娠、メンタルヘルス、遺伝情報がわかってしまいます。') +
        li('漏れたパスワードは変えられますが、漏れた病名は変えられません。') +
        li('日本の個人情報保護法では<b>要配慮個人情報</b>にあたり、取得には原則として本人の同意が必要です。') +
        li('米国のHIPAAは<b>PHI</b>（保護対象の健康情報）を守ります。'), { w: 420, cls: 'card purple hidden' }) +
      PV_COLS.map(function (c, j) { return I($('ch' + j), 140 + j * 74, 34, c, { w: 70, h: 30, cls: P + 'colh hidden' }); }).join('') +
      PV_ROLES.map(function (r, i) {
        return I($('rl' + i), 20, 70 + i * 42, r, { w: 112, h: 36, cls: P + 'blab hidden' }) +
          PV_COLS.map(function (c, j) { var ok = PV_ACC[i][j]; return I($('x' + (i * 4 + j)), 140 + j * 74, 70 + i * 42, ok ? '✓' : '✗', { w: 70, h: 36, cls: P + 'cell ' + (ok ? 'green' : 'gray') + ' hidden' }); }).join('');
      }).join('') +
      I($('lh'), 20, 40, '監査ログ · ある有名な患者 · 閲覧の抜粋', { w: 420, cls: P + 'cap hidden' }) +
      PV_LOG.map(function (l, k) {
        return I($('lg' + k), 20, 70 + k * 38, '<b>' + l[0] + '</b><span>' + l[1] + '</span><small>' + l[2] + '</small>', { w: 420, h: 32, cls: P + 'row gray hidden' });
      }).join('') +
      I($('lt'), 20, 304, f('2日間で{0}回の閲覧 · 担当チーム{1}回 · 要確認{2}回', PV_VIEWS, PV_CARE, PV_FLAG), { w: 420, cls: P + 'tag red hidden' }) +
      I($('bg'), 20, 40, hd('ブレイク・ザ・グラス') + li('夜勤：救急医が担当チーム外の患者の記録を開く。') +
        li('システムが理由を尋ねる：「緊急、患者は意識なし」。') + li('アクセスはすぐ許可され、<b>記録</b>され、翌朝に確認されます。', 'ok'), { w: 420, cls: 'card amber hidden' }) +
      I($('atk'), 20, 180, '<b>攻撃者</b><small>盗んだVPNの認証情報</small>', { w: 120, h: 52, cls: P + 'node red hidden' }) +
      I($('vpn'), 20, 60, '<b>VPN機器</b><small>パッチ未適用</small>', { w: 120, h: 52, cls: P + 'node amber hidden' }) +
      I($('pc'), 160, 60, '<b>職員のPC</b><small>分離されていない</small>', { w: 120, h: 52, cls: P + 'node blue hidden' }) +
      I($('srv'), 300, 60, '<b>電子カルテサーバー</b><small>電子カルテ</small>', { w: 120, h: 52, cls: P + 'node green hidden' }) +
      I($('bk1'), 300, 180, '<b>オンラインバックアップ</b><small>同じネットワーク上</small>', { w: 120, h: 52, cls: P + 'node purple hidden' }) +
      I($('bk2'), 300, 290, '<b>オフラインバックアップ</b><small>切り離し · 検証済み</small>', { w: 120, h: 52, cls: P + 'node green hidden' }) +
      I($('dtc'), 20, 40, hd('ダウンタイム手順') + li('各病棟に紙のオーダー用紙と記録用紙。') + li('印刷したリスト：患者、アレルギー、現在の薬。毎日更新。') +
        li('訓練で練習しておく — 当日に考えるのではない。'), { w: 420, cls: 'card blue hidden' }) +
      I($('rh'), 20, 236, '電子カルテが復旧するまでの日数（架空）', { w: 420, cls: P + 'cap hidden' }) +
      PV_DAYS.map(function (d, k) {
        return I($('rbl' + k), 20, 264 + k * 44, d[0], { w: 150, h: 36, cls: P + 'blab hidden' }) +
          I($('rb' + k), 180, 264 + k * 44, '<span>' + f('{0}日', d[1]) + '</span>', { w: Math.max(70, d[1] * 4), h: 36, cls: P + 'bar ' + d[2] + ' hidden' });
      }).join('') +
      I($('law'), 20, 40, hd('日本 · 2025年時点') + li('<b>個人情報保護法</b>：医療データは要配慮個人情報です。') +
        li('<b>厚労省ガイドライン</b>（第6.0版、2023年）：病院と事業者が医療情報システムをどう守るか。') +
        li('<b>次世代医療基盤法</b>：認定事業者が匿名加工した医療データを研究に提供できます。') +
        li('一般的な学習用の情報であり、法的助言ではありません。'), { w: 420, cls: 'card purple hidden' }) +
      side('side') +
      moral('moral', 'プライバシーは必要に応じたアクセス、セキュリティは診療を続けられること'),
    steps: [
      { line: pvAt('# 医療データが特別な理由', '- 極めて個人的で、漏れたら変更できない', '- 日本（個人情報保護法）：要配慮個人情報', '- 米国：HIPAAがPHIを保護する'), say: '医療データは最も<b>機微な</b>データの一つです。一度漏れると、パスワードのように変えることはできません。', run: function (a) {
        a.text($('side'), hd('2つの目標') + li('<b>プライバシー</b>：正しい人だけが見られる。') + li('<b>セキュリティ</b>：攻撃を受けても、正しく使える状態を保つ。'));
        paint(a, PV_ALL, ['sp', 'side']); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('# 必要な人だけが知る', '- 役割ベースのアクセス：各役割は業務に必要な情報だけを見る'), say: '<b>役割ベースのアクセス</b>：各役割は業務に必要なものだけを見ます。医事課職員は会計を見ますが、診療記録は見ません。', run: function (a) {
        a.text($('side'), hd('必要な人だけが知る') + li('役割は人事データから決まります。入職・異動・退職のたびにアクセス権を更新します。') +
          li('IT管理者はシステムを管理しますが、患者データは見ません。'));
        paint(a, PV_ALL, PV_MAT.concat(['side'])); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('- すべての閲覧は監査ログに記録される', '# 監査ログの実例（架空）', '- 有名な患者：2日間で41回の閲覧'), say: 'すべての閲覧は<b>監査ログ</b>に残ります：誰が、いつ、どの患者を。ある有名な患者の記録は2日間で41回開かれました。', run: function (a) {
        a.text($('side'), hd('監査ログ') + li('ログは誰かが<b>確認</b>して初めて役に立ちます。') + li('自動ルールで不自然なアクセスを検出します。'));
        range(6).forEach(function (k) { tone(a, 'lg' + k, 'gray'); });
        paint(a, PV_ALL, PV_LOGI.filter(function (k) { return k !== 'lt'; }).concat(['side'])); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('- 担当外の職員による3回の閲覧 → 調査'), say: f('{0}回の閲覧は<b>担当外</b>の職員によるものでした。要確認として調査されます — 好奇心は記録を開く理由になりません。', PV_FLAG), run: function (a) {
        a.text($('side'), hd('のぞき見') + li('医療データの事故でよくある原因は、理由なく記録を見る職員です。') +
          li('アクセスが記録・確認されると知っている職員は、のぞき見をしなくなります。'));
        PV_LOG.forEach(function (l, k) { tone(a, 'lg' + k, l[3] ? 'red' : 'green'); });
        paint(a, PV_ALL, PV_LOGI.concat(['side'])); wires(a, PV_W, []);
        a.flash($$(['lg3', 'lg4', 'lg5']));
      }, wait: 4000 },
      { line: pvAt('- ブレイク・ザ・グラス：緊急アクセスを事後に確認'), say: '厳しいアクセス制御が診療を妨げてはいけません。<b>ブレイク・ザ・グラス</b>なら、緊急時に医療者がどの記録でも開けます — 理由、ログ、事後確認つきで。', run: function (a) {
        a.text($('side'), hd('まず安全、次に確認') + li('夜間に医師をアクセス申請で待たせてはいけません。') + li('緊急アクセスはすべて翌日に確認します。'));
        paint(a, PV_ALL, ['bg', 'side']); wires(a, PV_W, []);
        a.flash($('bg'));
      }, wait: 4000 },
      { line: pvAt('# ランサムウェア', '- 攻撃者がシステムを暗号化し、身代金を要求する', '- 日本の一部の病院では記録が数週間使えなくなった（2021〜22年）'), say: '<b>ランサムウェア</b>では、攻撃者が侵入し — 多くはパッチ未適用のVPN機器から — 分離されていないネットワークに広がり、カルテとオンラインのバックアップを暗号化します。', run: function (a) {
        a.text($('side'), hd('実際の事例') + li('2021〜2022年、攻撃により日本の一部の病院で電子カルテが数週間から数か月止まりました。') +
          li('外来や救急車の受け入れが止まりました。'));
        pvRan(a, 4);
        paint(a, PV_ALL, PV_RAN.concat(['side'])); wires(a, PV_W, PV_W);
        a.send($('atk'), $('vpn'), '⚠');
        a.later(600, function () { a.send($('vpn'), $('pc'), '⚠'); });
        a.later(1200, function () { a.send($('pc'), $('srv'), '🔒'); });
      }, wait: 4200 },
      { line: pvAt('- 防御：パッチ適用、ネットワーク分離、オフラインバックアップ', '- ダウンタイム手順：紙の用紙、印刷したリスト'), say: '復旧の鍵は<b>検証済みのオフラインバックアップ</b>です。システムが戻るまでは<b>ダウンタイム手順</b>で診療を続けます。', run: function (a) {
        a.text($('side'), hd('多層の防御') + li('インターネットに面した機器から先にパッチを当てる。') + li('1台のPCからすべてに届かないようネットワークを分ける。') +
          li('バックアップを1つは切り離して保管し、復元を試験する。'));
        paint(a, PV_ALL, PV_REST.concat(['side'])); wires(a, PV_W, []);
        a.flash($('rb0'));
      }, wait: 4200 },
      { line: pvAt('# 日本のルール（2025年時点）', '- 医療情報システムの安全管理に関するガイドライン（厚労省）', '- 次世代医療基盤法：匿名加工された医療データ'), say: '日本では<b>個人情報保護法</b>がプライバシーのルールを、<b>厚労省のガイドライン</b>が医療システムのセキュリティの水準を定め、別の法律が研究用の匿名加工データを可能にしています。', run: function (a) {
        a.text($('side'), hd('プロジェクトでは') + li('ガイドラインのチェックリストを病院と事業者で確認する。') + li('誰が何に責任を持つかを書面で合意する。'));
        paint(a, PV_ALL, ['law', 'side']); wires(a, PV_W, []);
      }, wait: 4200 },
      { line: pvAt('# まとめ', 'プライバシーは必要に応じたアクセス、セキュリティは診療を続けられること'), say: '<b>プライバシー</b>は必要に応じたアクセスで、ログで確認します。<b>セキュリティ</b>は、何かが起きた「とき」— 起きる「かも」ではなく — にも診療を続けられることです。', run: function (a) {
        a.text($('side'), hd('チェックリスト') + li('役割ベースのアクセス＋監査ログの確認') + li('事後確認つきのブレイク・ザ・グラス') + li('パッチ、ネットワーク分離、オフラインバックアップ、訓練'));
        pvRan(a, 0); tone(a, 'bk2', 'green');
        paint(a, PV_ALL, ['vpn', 'pc', 'srv', 'bk1', 'bk2', 'side', 'moral']); wires(a, PV_W, ['rw0', 'rw1', 'rw2']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Digital and AI use cases ======================= */
  var aiCode = [
    '# 病院でAIが役立つところ',
    '- 画像：放射線科医のために所見の可能性を示す',
    '- 早期警告：悪化しそうな人を予測する',
    '- 記録：会話から文書の下書きを作る',
    '- 運営：病床と人員を予測する',
    '',
    '# アラートを測る（架空の1か月）',
    '- 入院患者2,000人、実際に悪化したのは50人',
    '- アラートは240回鳴り、50人中40人を捉えた',
    '- 感度80%、PPV 17%：1件捉えるごとに誤報5件',
    '',
    '# リスク',
    '- アラート疲れ：多すぎるアラートは無視される',
    '- バイアスとドリフト：他所で学習し、ここでは性能が落ちる',
    '- 判断の責任は人が持ち続ける',
    '',
    '# ルール',
    '- 診断するソフトウェアは医療機器になりうる',
    '- 日本：プログラム医療機器、PMDAが審査',
    '',
    '# 日本の後押し',
    '- 2024年4月から医師の時間外労働に上限',
    '',
    '# まとめ',
    'AIで安全に時間を減らせるところから始め、自院で測る'
  ];
  var aiAt = finder('hc-ai', aiCode);
  var AI_USE = [['画像', '所見の可能性を示し、放射線科医が判断する', 'purple'], ['早期警告', 'バイタルサインと検査値を毎時スコア化', 'red'],
    ['診療記録', '診察から記録を下書きし、医師が修正する', 'blue'], ['運営', '入院、病床、人員を予測する', 'green']];
  var AI_N = 2000, AI_POS = 50, AI_ALERTS = 240, AI_TP = 40, AI_DAYS = 30;
  var AI_FN = AI_POS - AI_TP, AI_FP = AI_ALERTS - AI_TP, AI_TN = AI_N - AI_POS - AI_FP;
  var AI_SENS = Math.round(100 * AI_TP / AI_POS), AI_PPV = Math.round(100 * AI_TP / AI_ALERTS), AI_FPC = AI_FP / AI_TP;
  /* two thresholds: [name, alerts, catches] */
  var AI_TH = [['現在のしきい値', AI_ALERTS, AI_TP, 'amber'], ['高いしきい値', 100, 30, 'blue']];
  var aiS = function (t) { return Math.round(100 * t[2] / AI_POS); }, aiP = function (t) { return Math.round(100 * t[2] / t[1]); }, aiD = function (t) { return (t[1] / AI_DAYS).toFixed(1); };
  var AI_DRIFT = [['学習した病院', 80, 'blue'], ['青空総合病院', 62, 'red']];
  if (AI_FN !== 10 || AI_FP !== 200 || AI_TN !== 1750 || AI_SENS !== 80 || AI_PPV !== 17 || AI_FPC !== 5 || aiS(AI_TH[1]) !== 60 || aiP(AI_TH[1]) !== 30 ||
    aiD(AI_TH[0]) !== '8.0' || AI_DRIFT[0][1] !== AI_SENS) throw new Error('hc-ai: data');
  var AI_U = keys('u', 4), AI_Q = keys('q', 4).concat(['qr0', 'qr1', 'qc0', 'qc1']), AI_M = keys('m', 3);
  var AI_THI = ['thh'].concat(keys('tl', 2), keys('ta', 2), keys('tc', 2), keys('tt', 2));
  var AI_DRI = ['drh', 'drt'].concat(keys('dl', 2), keys('db', 2));
  var AI_ALL = AI_U.concat(AI_Q, AI_M, AI_THI, AI_DRI, ['rule', 'human', 'side', 'moral']);
  var aiQuads = function (a, filled) {
    var v = [AI_TP, AI_FP, AI_FN, AI_TN], n = ['捕捉', '誤報', '見逃し', '鳴らず問題なし'];
    range(4).forEach(function (k) { a.text($('q' + k), '<small>' + n[k] + '</small><b>' + (filled ? v[k].toLocaleString('en-US') : '?') + '</b>'); });
  };
  var aiUse = function (a, on) { mark(a, AI_U, AI_U.filter(function (k, i) { return on.indexOf(i) < 0; }), 'dim'); };
  S.push({
    level: 'adv', id: 'hc-ai', title: 'デジタルとAIの活用例とそのリスク', pillar: 'AI', file: 'ai.md',
    tag: 'AIは画像を読み、早めに警告し、記録を下書きできます — ただしアラートには必ず<b>誤報というコスト</b>があり、モデルは<b>自院で検証</b>しなければなりません。',
    code: aiCode.join('\n'),
    html: AI_USE.map(function (u, k) {
      return I($('u' + k), 20 + (k % 2) * 215, 40 + Math.floor(k / 2) * 150, hd(u[0]) + li(u[1]), { w: 205, h: 136, cls: 'card ' + u[2] + ' ' + P + 'side hidden' });
    }).join('') +
      I($('qc0'), 140, 44, '悪化した', { w: 140, h: 30, cls: P + 'colh hidden' }) + I($('qc1'), 290, 44, '悪化せず', { w: 140, h: 30, cls: P + 'colh hidden' }) +
      I($('qr0'), 20, 80, 'アラートあり', { w: 110, h: 80, cls: P + 'blab hidden' }) + I($('qr1'), 20, 170, 'アラートなし', { w: 110, h: 80, cls: P + 'blab hidden' }) +
      ['green', 'amber', 'red', 'gray'].map(function (t, k) { return I($('q' + k), 140 + (k % 2) * 150, 80 + Math.floor(k / 2) * 90, '', { w: 140, h: 80, cls: P + 'quad ' + t + ' hidden' }); }).join('') +
      [['感度', AI_SENS + '%', 'blue'], ['PPV', AI_PPV + '%', 'amber'], ['捕捉1件あたりの誤報', String(AI_FPC), 'red']].map(function (m, k) {
        return I($('m' + k), 20 + k * 145, 272, '<small>' + m[0] + '</small><b>' + m[1] + '</b>', { w: 130, h: 80, cls: P + 'quad ' + m[2] + ' hidden' });
      }).join('') +
      I($('thh'), 20, 40, f('同じモデル、2つのしきい値 · {0}日間、実際の症例{1}件', AI_DAYS, AI_POS), { w: 420, cls: P + 'cap hidden' }) +
      AI_TH.map(function (t, k) {
        var y = 80 + k * 120;
        return I($('tl' + k), 20, y, t[0], { w: 110, h: 40, cls: P + 'blab hidden' }) +
          I($('ta' + k), 140, y, '<span>' + f('アラート{0}件', t[1]) + '</span>', { w: Math.round(t[1] * 1.2), h: 40, cls: P + 'bar gray hidden' }) +
          I($('tc' + k), 140, y, '<span>' + t[2] + '</span>', { w: Math.round(t[2] * 1.2), h: 40, cls: P + 'bar green hidden' }) +
          I($('tt' + k), 140, y + 48, f('感度{0}% · PPV {1}% · 1日{2}件', aiS(t), aiP(t), aiD(t)), { w: 300, cls: P + 'tag ' + t[3] + ' hidden' });
      }).join('') +
      I($('drh'), 20, 40, '同じモデルの感度（架空）', { w: 420, cls: P + 'cap hidden' }) +
      AI_DRIFT.map(function (d, k) {
        return I($('dl' + k), 20, 80 + k * 54, d[0], { w: 110, h: 42, cls: P + 'blab hidden' }) +
          I($('db' + k), 140, 80 + k * 54, '<span>' + d[1] + '%</span>', { w: Math.round(d[1] * 3.5), h: 42, cls: P + 'bar ' + d[2] + ' hidden' });
      }).join('') +
      I($('drt'), 20, 200, '患者・機器・習慣が違う → 本番前に自院で検証し、その後は毎月モニタリング。', { w: 420, cls: P + 'tag red hidden' }) +
      I($('rule'), 20, 40, hd('ソフトウェアが医療機器になるとき') + li('診断や治療方針を導くソフトウェアは、医療機器として規制されることがあります。') +
        li('日本：薬機法の<b>プログラム医療機器</b>としてPMDAが審査。米国FDAはSaMDと呼びます。') +
        li('事務的なツール（予測、医師が修正する記録の下書き）は通常もっと軽い扱い — 個別に確認を。'), { w: 420, cls: 'card purple hidden' }) +
      I($('human'), 20, 250, hd('人が判断に関わる') + li('判断し署名するのは医療者です。') + li('AIが何を提案し、何が行われたかを記録に残します。'), { w: 420, cls: 'card green hidden' }) +
      side('side') +
      moral('moral', 'AIで安全に時間を減らせるところから始める — そして自院で測る'),
    steps: [
      { line: aiAt('# 病院でAIが役立つところ', '- 画像：放射線科医のために所見の可能性を示す', '- 早期警告：悪化しそうな人を予測する', '- 記録：会話から文書の下書きを作る', '- 運営：病床と人員を予測する'), say: '病院のAIは4つに分かれます：<b>画像</b>、<b>早期警告</b>、<b>記録</b>、<b>運営</b>。', run: function (a) {
        a.text($('side'), hd('4つの分野') + li('どれもカルテのデータと、業務の流れの中での置き場所が必要です。') + li('価値は<b>削減できた時間</b>か<b>防げた害</b>から生まれます。'));
        aiUse(a, [0, 1, 2, 3]);
        paint(a, AI_ALL, AI_U.concat(['side']));
      }, wait: 3800 },
      { line: aiAt('- 早期警告：悪化しそうな人を予測する'), say: '<b>早期警告</b>を例にします。モデルが入院患者を毎時スコア化し、悪化しそうな人がいると病棟に知らせます。', run: function (a) {
        a.text($('side'), hd('早期警告') + li('入力：バイタルサイン、検査結果、看護記録。') + li('出力：看護師や院内迅速対応チームへのアラート。'));
        aiUse(a, [1]);
        paint(a, AI_ALL, AI_U.concat(['side']));
      }, wait: 3600 },
      { line: aiAt('# アラートを測る（架空の1か月）', '- 入院患者2,000人、実際に悪化したのは50人'), say: f('実際の結果で測ります。1か月に入院患者{0}人のうち、<b>実際に悪化したのは{1}人</b>。アラートの成績は？', AI_N.toLocaleString('en-US'), AI_POS), run: function (a) {
        a.text($('side'), hd('2 × 2 の表') + li('列：実際に起きたこと。') + li('行：アラートの判定。'));
        aiQuads(a, false);
        paint(a, AI_ALL, AI_Q.concat(['side']));
      }, wait: 3800 },
      { line: aiAt('- アラートは240回鳴り、50人中40人を捉えた'), say: f('アラートは{0}回鳴りました。{2}人のうち<b>{1}人を捉え</b>、{3}人を見逃し — 誤報は{4}件でした。', AI_ALERTS, AI_TP, AI_POS, AI_FN, AI_FP), run: function (a) {
        a.text($('side'), hd('表を埋める') + li(f('捕捉{0} + 見逃し{1} = 実際の症例{2}件。', AI_TP, AI_FN, AI_POS)) + li(f('捕捉{0} + 誤報{1} = アラート{2}件。', AI_TP, AI_FP, AI_ALERTS)));
        aiQuads(a, true);
        paint(a, AI_ALL, AI_Q.concat(['side']));
        a.flash($('q1'));
      }, wait: 4000 },
      { line: aiAt('- 感度80%、PPV 17%：1件捉えるごとに誤報5件'), say: f('<b>感度</b>{0}%：ほとんどの症例を見つけます。しかし<b>PPV</b>は{1}%：本物1件ごとに、看護師は誤報{2}件を確認します。', AI_SENS, AI_PPV, AI_FPC), run: function (a) {
        a.text($('side'), hd('確認すべき2つの数字') + li('<b>感度</b> = 捕捉 ÷ 実際の症例。') + li('<b>PPV</b>（陽性的中率）= 捕捉 ÷ アラート。') +
          li('ベンダーはよく正解率を示しますが、それでは両方が見えません。'));
        aiQuads(a, true);
        paint(a, AI_ALL, AI_Q.concat(AI_M, ['side']));
      }, wait: 4200 },
      { line: aiAt('# リスク', '- アラート疲れ：多すぎるアラートは無視される'), say: f('しきい値を上げるとアラートは1日{0}件から{1}件に減ります — でも感度は{2}%に下がります。<b>うまい話はありません</b>。病棟と一緒に決めます。', aiD(AI_TH[0]), aiD(AI_TH[1]), aiS(AI_TH[1])), run: function (a) {
        a.text($('side'), hd('アラート疲れ') + li('ほとんどが誤報だと、人は反応しなくなります — 本物にさえ。') + li('しきい値は、アラートに対応するスタッフと一緒に選びます。'));
        paint(a, AI_ALL, AI_THI.concat(['side']));
      }, wait: 4200 },
      { line: aiAt('- バイアスとドリフト：他所で学習し、ここでは性能が落ちる'), say: f('学習した病院で感度{0}%だったモデルが、青空総合病院では<b>{1}%</b>にとどまりました。患者・機器・習慣が違うからです。', AI_DRIFT[0][1], AI_DRIFT[1][1]), run: function (a) {
        a.text($('side'), hd('バイアスとドリフト') + li('全体だけでなく、年齢・性別・病棟別に結果を確認する。') + li('診療のやり方が変われば性能も変わる：モニタリングする。'));
        paint(a, AI_ALL, AI_DRI.concat(['side']));
        a.flash($('db1'));
      }, wait: 4200 },
      { line: aiAt('- 判断の責任は人が持ち続ける', '# ルール', '- 診断するソフトウェアは医療機器になりうる', '- 日本：プログラム医療機器、PMDAが審査'), say: '診断や治療を導くソフトウェアは<b>医療機器</b>になりえます。そして判断の責任は<b>医療者</b>に残ります。', run: function (a) {
        a.text($('side'), hd('購入の前に') + li('この用途で承認されているか？') + li('自院での検証結果は？') + li('本番後は誰がモニタリングするか？'));
        paint(a, AI_ALL, ['rule', 'human', 'side']);
      }, wait: 4200 },
      { line: aiAt('# 日本の後押し', '- 2024年4月から医師の時間外労働に上限', '# まとめ', 'AIで安全に時間を減らせるところから始め、自院で測る'), say: '日本では<b>医師の時間外労働の上限</b>（2024年4月から）が、時間を減らすツールへと病院を後押ししています — 記録の下書きはよくある第一歩です。', run: function (a) {
        a.text($('side'), hd('よい順番') + li('1. リスクの低い時間削減（記録、予測）。') + li('2. 自院で検証した意思決定支援。') + li('3. 測り、監視し、人が主導権を持ち続ける。'));
        aiUse(a, [2, 3]);
        paint(a, AI_ALL, AI_U.concat(['side', 'moral']));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-coding': {
      facts: [
        ['ICD-10', '診断のコード化に使うWHOの疾病分類。ICD-11は2022年に国際的に発効'],
        ['CPT / HCPCS', '米国の処置・サービスのコード'],
        ['DRG / DPC', '診断群分類（米国、1件ごと） / 日本のDPC（主に1日ごと）'],
        ['レセプト（診療報酬明細書）', '医療機関から審査支払機関へ毎月送る日本の請求'],
        ['査定 / 返戻', '請求項目の減額 / 修正して再提出するために戻された請求']
      ],
      pitfalls: [
        '記録ではなく記憶でコード化する：書かれていないものは請求できません。',
        '主病名を誤り、入院が誤ったグループに入ってしまう。',
        '診療報酬改定の後にコードマスターの更新を忘れる。',
        '原因が上流の記録にあるのに、返戻を医事課の問題として扱う。一般的な学習用の情報であり、請求の助言ではありません。'
      ],
      uses: [
        '原因別・診療科別の査定・返戻の月次ダッシュボード。',
        'オーダー時チェック：病名の裏付けがない検査を請求前に警告。',
        '毎月の締め切り前のコーディング品質レビュー。'
      ],
      interview: [
        { q: '請求サイクルを説明してください。', a: '診療を記録し、コード化（病名と項目またはグループ）し、請求にまとめ、支払側が審査し、支払い・査定・返戻となります。日本では毎月請求し、返戻は修正して再提出するので支払いが遅れます。' },
        { q: '返戻率をどう下げますか？', a: '返戻を原因別・診療科別に分解し、最多の原因を上流で直し（例：オーダー時の病名チェック、記録のリマインド）、率を毎月追跡します。' }
      ]
    },
    'hc-privacy': {
      facts: [
        ['要配慮個人情報', '既往歴などを含む個人情報保護法上の区分。取得には原則として本人の同意が必要'],
        ['PHI / HIPAA', '保護対象の健康情報 / プライバシー規則とセキュリティ規則をもつ米国の法律'],
        ['RBAC', '役割ベースのアクセス制御：職種ごとの権限'],
        ['ブレイク・ザ・グラス', '通常の権限外の緊急アクセス。理由、記録、事後確認つき'],
        ['厚労省ガイドライン', '日本の医療情報システムの安全管理に関するガイドライン（第6.0版、2023年）']
      ],
      pitfalls: [
        'すべての閲覧を記録しても、ログを一度も確認しない。',
        '異動や退職のあとも古い権限を残したままにする。',
        'すべてのバックアップをオンラインに置き、ランサムウェアに一緒に暗号化される。',
        'ダウンタイム手順を一度も練習しない。一般的な学習用の情報であり、法的助言ではありません。'
      ],
      uses: [
        '職員の記録、有名人、同じ姓の患者の閲覧を自動で警告。',
        '年1回の訓練でオフラインバックアップから復元を試験。',
        'ガイドラインに基づく病院と事業者の責任分界表。'
      ],
      interview: [
        { q: 'プライバシーと救急医療をどう両立させますか？', a: '通常業務は役割ベースのアクセス、加えてブレイク・ザ・グラス：緊急時に医療者は理由を入力すればどの記録も開け、そのアクセスは記録され事後に確認されます。' },
        { q: 'ランサムウェアに強い病院にするには？', a: 'インターネットに面した機器のパッチ適用、ネットワーク分離、多要素認証、検証済みのオフラインバックアップ、練習したダウンタイム手順で、復旧中も診療を続けられるようにします。' }
      ]
    },
    'hc-ai': {
      facts: [
        ['感度', '捕捉 ÷ 実際の症例：モデルが本物の症例をどれだけ見つけるか'],
        ['PPV', '陽性的中率：捕捉 ÷ アラート、アラートのうち本物の割合'],
        ['アラート疲れ', '誤報が多いと人は反応しなくなる'],
        ['ドリフト', '患者・機器・診療のやり方が変わると性能が変わること'],
        ['プログラム医療機器 / SaMD', '医療機器として規制されるソフトウェア（日本：薬機法とPMDA、米国：FDA）']
      ],
      pitfalls: [
        '自院での感度とPPVなしに、ベンダーの正解率だけで購入する。',
        '深夜3時に誰が対応するかを聞かずにアラートを増やす。',
        '本番後のモニタリングがなく、ドリフトに気づかない。',
        '医療者の確認なしにAIの下書きをカルテに入れる。一般的な学習用の情報であり、医療上の助言ではありません。'
      ],
      uses: [
        '記録時間を減らすアンビエント記録の下書き。',
        '緊急の可能性が高い画像を放射線科医の読影リストの上位に移す画像トリアージ。',
        '毎日のベッドコントロール会議のための入院・病床予測。'
      ],
      interview: [
        { q: '早期警告モデルの感度が80%。これは良いですか？', a: 'それだけでは言えません。PPVとアラート件数を聞きます：40件の捕捉に240件のアラートなら、看護師は本物1件ごとに誤報5件を確認します。しきい値は病棟と決め、自院で検証します。' },
        { q: 'AIツールを安全に導入するには？', a: 'リスクの低い時間削減から始め、規制上の位置づけを確認し、自院データで検証し（全体とサブグループ別）、医療者が責任を持ち、性能を毎月モニタリングします。' }
      ]
    }
  });
})();
