/* Health Insurance & Claims track: Advanced lessons (level 'adv'): claim review and red flags, the digital shift
 * (My Number card, online checks, e-prescriptions) and AI in claims and data health, with their risks.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Classes reuse the shared hic1- look (core.css); ids and own classes start with hic3.
 * People, companies and figures are fictional examples. Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var pct = function (a, b) { return Math.round(1000 * a / b) / 10; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="hic1-li">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hic1-c hidden' }); };
  var node = function (id, x, y, w, h, t, html) { return I(id, x, y, html, { w: w, h: h, cls: 'hic1-node ' + t + ' hidden' }); };
  var tag = function (id, x, y, w, t, html) { return I(id, x, y, html, { w: w, cls: 'hic1-tag ' + t + ' hidden' }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hic1-moral hidden' }); };
  var sidebox = function (id) { return I(id, 540, 16, '', { w: 244, cls: 'card gray hic1-side hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('health-insurance ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var list = function (on) { return (Array.isArray(on) ? on.join(' ') : on).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {}, shown = list(on);
    shown.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Claim review: rules, returns and red flags ======================= */
  var rvCode = [
    '# 4種類のチェック',
    '- 形式と資格: 請求は揃っているか、患者は加入しているか',
    '- 医学的ルール: 傷病名が各項目を裏付けているか',
    '- 突合: 医療機関の請求と薬局の請求を照合',
    '- 縦覧: 同じ患者の数か月分を確認',
    '',
    '# 審査機関のある1か月(架空)',
    '- 請求10,000件; コンピュータチェックで600件を抽出',
    '- 600件を人が審査: 420件通過、120件査定、60件返戻',
    '',
    '# 危険信号',
    '- 同じ検査の二重請求、または多すぎる回数',
    '- 裏付ける傷病名がない項目',
    '- 同種の医療機関から大きく外れたパターン',
    '',
    '# 誤りと不正',
    '- 問題の多くはミス; 不正はまれだが損失が大きい',
    '- 地方厚生局は医療機関を指導・監査できる',
    '',
    '# まとめ',
    '- コンピュータが振り分け、人が判断し、パターンが1件では見えないものを示す'
  ];
  var rvAt = finder('review', rvCode);
  var RV = { inN: 10000, flag: 600, pass2: 420, red: 120, ret: 60 };
  var RV_AUTO = RV.inN - RV.flag;
  if (RV.pass2 + RV.red + RV.ret !== RV.flag || RV_AUTO !== 9400 || pct(RV.red, RV.inN) !== 1.2 || pct(RV.ret, RV.inN) !== 0.6) throw new Error('review: data');
  /* one clinic vs its peers: share of visits with test T (%) */
  var RV_PEER = [['同種の中央値', 12, 'gray'], ['同種の上位10%', 19, 'blue'], ['K診療所', 46, 'red']];
  if (RV_PEER[2][1] / RV_PEER[0][1] < 3.8) throw new Error('review: peers');
  var RV_C = ids('hic3r-c', 4);
  var RV_W = ids('hic3r-w', 5);
  var RV_P = ids('hic3r-p', 3);
  var RV_ALL = RV_C.concat(RV_P, ['hic3r-in', 'hic3r-auto', 'hic3r-flag', 'hic3r-ok', 'hic3r-red', 'hic3r-ret', 'hic3r-dup', 'hic3r-pl', 'hic3r-aud', 'hic3r-side', 'hic3r-moral']);
  var RV_CHK = [['形式・資格', 'blue'], ['医学的ルール', 'purple'], ['突合・照合', 'green'], ['縦覧・複数月', 'amber']];
  S.push({
    level: 'adv', id: 'hik-review', title: 'レセプト審査: ルール、返戻、危険信号', pillar: '統制', file: 'review.md',
    tag: 'コンピュータがすべての請求をチェックし、<b>抽出されたものを人が判断</b>し、請求をまたぐパターンが1件では見えないものを捉えます。',
    code: rvCode.join('\n'),
    html:
      svg(wire('hic3r-w0', 'M 150 132 L 196 92', {}) + wire('hic3r-w1', 'M 150 160 L 196 196', {}) +
        wire('hic3r-w2', 'M 336 196 L 372 150', {}) + wire('hic3r-w3', 'M 336 206 L 372 214', {}) + wire('hic3r-w4', 'M 336 216 L 372 278', {})) +
      RV_CHK.map(function (c, k) { return tag(RV_C[k], 20 + k * 122, 14, 114, c[1], c[0]); }).join('') +
      node('hic3r-in', 20, 110, 130, 76, 'gray', '<b>' + num(RV.inN) + '</b><small>件の請求</small>') +
      node('hic3r-auto', 196, 60, 140, 64, 'green', '<b>' + num(RV_AUTO) + '</b><small>件がコンピュータを通過</small>') +
      node('hic3r-flag', 196, 168, 140, 64, 'amber', '<b>' + num(RV.flag) + '</b><small>件を人が確認</small>') +
      node('hic3r-ok', 372, 124, 140, 50, 'green', '<b>' + RV.pass2 + '</b><small>pass after review</small>') +
      node('hic3r-red', 372, 188, 140, 50, 'red', '<b>' + RV.red + '</b><small>件 査定</small>') +
      node('hic3r-ret', 372, 252, 140, 50, 'amber', '<b>' + RV.ret + '</b><small>件 返戻</small>') +
      card('hic3r-dup', 20, 250, 316, 'red', hd('1件の請求の危険信号') +
        fld('検査の二重請求', '同じ日') + fld('項目', '裏付けの傷病名なし')) +
      I('hic3r-pl', 20, 76, '検査Tを行った受診の割合(架空)', { w: 480, cls: 'hic1-cap hidden' }) +
      RV_PEER.map(function (p, k) {
        return I(RV_P[k], 20, 104 + k * 56, f('{0} · {1}%', p[0], p[1]), { w: Math.round(p[1] * 9), h: 40, cls: 'hic1-bar ' + p[2] + ' hic3-lbar hidden' });
      }).join('') +
      card('hic3r-aud', 20, 290, 480, 'purple', hd('誤りと不正') +
        fld('問題の多く', 'ミス: 直して教える') + fld('まれ', '不正: 監査、返還、取消')) +
      sidebox('hic3r-side') +
      moral('hic3r-moral', 'コンピュータが振り分け、人が判断し、パターンが1件では見えないものを示す'),
    steps: [
      { line: rvAt('# 4種類のチェック', '- 形式と資格: 請求は揃っているか、患者は加入しているか'), say: '審査はまず基本から: 請求は<b>揃っている</b>か、その月に患者はこの保険者に<b>加入</b>していたか。', run: function (a) {
        side(a, 'hic3r-side', '基本チェック', ['項目漏れ、コードの誤り、保険者番号の誤り。', 'ここでの不備の多くは返戻になります。', '送る前に見つければ安く済みます。']);
        paint(a, RV_ALL, 'hic3r-c0 hic3r-side'); wires(a, RV_W, ''); mark(a, RV_C, 'hic3r-c0', 'hic1-hl');
      }, wait: 3600 },
      { line: rvAt('- 医学的ルール: 傷病名が各項目を裏付けているか'), say: '次は<b>医学的ルール</b>: 検査・薬・処置はそれぞれ、請求上の傷病名で裏付けられ、認められた範囲内でなければなりません。', run: function (a) {
        side(a, 'hic3r-side', '医学的ルール', ['薬には承認された病名が必要です。', '月の回数に上限がある検査もあります。', 'ここでの不備は査定になることが多いです。']);
        paint(a, RV_ALL, 'hic3r-c0 hic3r-c1 hic3r-side'); wires(a, RV_W, ''); mark(a, RV_C, 'hic3r-c1', 'hic1-hl');
      }, wait: 3800 },
      { line: rvAt('- 突合: 医療機関の請求と薬局の請求を照合', '- 縦覧: 同じ患者の数か月分を確認'), say: 'さらに2つの<b>クロスチェック</b>: 医療機関と薬局の請求の照合(突合)と、1人の患者の数か月分の請求(縦覧)です。', run: function (a) {
        side(a, 'hic3r-side', '1件ではなくパターン', ['突合: 処方は医療機関の傷病名に合っている必要があります。', '縦覧: 年1回の検査が毎月請求されると目立ちます。', '請求をつなげて初めて見えます。']);
        paint(a, RV_ALL, RV_C.join(' ') + ' hic3r-side'); wires(a, RV_W, ''); mark(a, RV_C, 'hic3r-c2 hic3r-c3', 'hic1-hl');
      }, wait: 4000 },
      { line: rvAt('# 審査機関のある1か月(架空)', '- 請求10,000件; コンピュータチェックで600件を抽出'), say: f('架空の審査機関に{0}件の請求が届きます。コンピュータチェックで<b>{1}</b>件が通過し、<b>{2}</b>件が人の確認に回ります。', num(RV.inN), num(RV_AUTO), num(RV.flag)), run: function (a) {
        side(a, 'hic3r-side', 'コンピュータが振り分ける', [f('請求の{0}%は人の確認が必要。', pct(RV.flag, RV.inN)), 'ルールは点数表と過去の判断から作られます。', '実際の審査機関は月に数百万件を扱います。']);
        paint(a, RV_ALL, 'hic3r-in hic3r-auto hic3r-flag hic3r-side'); wires(a, RV_W, 'hic3r-w0 hic3r-w1'); mark(a, RV_C, '', 'hic1-hl');
        a.send('hic3r-in', 'hic3r-flag', num(RV.flag));
      }, wait: 4000 },
      { line: rvAt('- 600件を人が審査: 420件通過、120件査定、60件返戻'), say: f('審査員の判断: <b>{0}</b>件通過、<b>{1}</b>件査定、<b>{2}</b>件返戻。医学的な判断は審査委員会の医師が行います。', RV.pass2, RV.red, RV.ret), run: function (a) {
        side(a, 'hic3r-side', '人が判断する', [f('査定: 全請求の{0}%。', pct(RV.red, RV.inN)), f('返戻: {0}%。', pct(RV.ret, RV.inN)), '抽出は判決ではなく問いかけです。']);
        paint(a, RV_ALL, 'hic3r-in hic3r-auto hic3r-flag hic3r-ok hic3r-red hic3r-ret hic3r-side'); wires(a, RV_W, RV_W.join(' ')); mark(a, RV_C, '', 'hic1-hl');
      }, wait: 4200 },
      { line: rvAt('# 危険信号', '- 同じ検査の二重請求、または多すぎる回数', '- 裏付ける傷病名がない項目'), say: '1件の請求の中では、検査の二重請求や、どの傷病名も裏付けない項目が典型的な<b>危険信号</b>です。', run: function (a) {
        side(a, 'hic3r-side', '1件で分かる信号', ['レセコンでのコピー&ペーストによる重複行。', '誤った診療ではなく、傷病名の入れ忘れ。', '多くはミス: 手順を直します。']);
        paint(a, RV_ALL, 'hic3r-in hic3r-auto hic3r-flag hic3r-ok hic3r-red hic3r-ret hic3r-dup hic3r-side'); wires(a, RV_W, RV_W.join(' ')); mark(a, RV_C, '', 'hic1-hl');
        a.flash('hic3r-dup');
      }, wait: 3800 },
      { line: rvAt('- 同種の医療機関から大きく外れたパターン'), say: f('多くの請求を見ると、<b>K診療所</b>は受診の{0}%で検査Tを行い、同種の医療機関は{1}%前後です。1件では問題なく見えても、パターンは違います。', RV_PEER[2][1], RV_PEER[0][1]), run: function (a) {
        side(a, 'hic3r-side', '同種比較', ['同じ条件で比べる: 同じ診療科、似た患者。', '専門外来など、正当な理由がある外れ値もあります。', 'まず尋ね、それから判断。']);
        paint(a, RV_ALL, 'hic3r-pl hic3r-side ' + RV_P.join(' ')); wires(a, RV_W, ''); mark(a, RV_C, '', 'hic1-hl');
        a.flash('hic3r-p2');
      }, wait: 4200 },
      { line: rvAt('# 誤りと不正', '- 問題の多くはミス; 不正はまれだが損失が大きい'), say: '問題の多くは<b>ミス</b>で、チェックと研修の改善で直せます。行っていない診療の請求などの<b>不正</b>はまれですが重大です。', run: function (a) {
        side(a, 'hic3r-side', 'どちらかを見極める', ['ミス: フィードバック、研修、システムのルール。', '不正: 証拠、返還請求、法的措置。', '外れ値をすべて不正扱いしないこと。']);
        paint(a, RV_ALL, 'hic3r-pl hic3r-aud hic3r-side ' + RV_P.join(' ')); wires(a, RV_W, ''); mark(a, RV_C, '', 'hic1-hl');
      }, wait: 4000 },
      { line: rvAt('- 地方厚生局は医療機関を指導・監査できる'), say: 'レセプト審査とは別に、<b>地方厚生局</b>は医療機関への指導や監査ができ、保険診療の資格取消に至ることもあります。', run: function (a) {
        side(a, 'hic3r-side', '指導と監査', ['指導: 教育と記録の確認。', '監査: 重大な疑いがあるとき。', '保険者が返還を求めることもあります。']);
        paint(a, RV_ALL, 'hic3r-pl hic3r-aud hic3r-side ' + RV_P.join(' ')); wires(a, RV_W, ''); mark(a, RV_C, '', 'hic1-hl');
        a.flash('hic3r-aud');
      }, wait: 4000 },
      { line: rvAt('# まとめ', '- コンピュータが振り分け、人が判断し、パターンが1件では見えないものを示す'), say: 'よい審査は<b>じょうご</b>です: コンピュータが振り分け、人が判断し、請求をまたぐパターンが1件では見えないものを捉えます。', run: function (a) {
        side(a, 'hic3r-side', '覚えておくこと', ['4つのチェック: 基本、ルール、突合、縦覧。', '抽出 ≠ 誤り。', '問題の多くはミス; 手順を直す。']);
        paint(a, RV_ALL, RV_C.join(' ') + ' hic3r-in hic3r-auto hic3r-flag hic3r-ok hic3r-red hic3r-ret hic3r-side hic3r-moral'); wires(a, RV_W, RV_W.join(' ')); mark(a, RV_C, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The digital shift: My Number card, online checks, e-prescriptions ======================= */
  var dxCode = [
    '# 年表(2026年時点)',
    '- 2021年10月: オンライン資格確認が全国で開始',
    '- 2023年1月: 電子処方箋が開始',
    '- 2023年4月: 多くの医療機関でオンライン資格確認が義務に',
    '- 2024年12月: 紙の保険証の新規発行が終了',
    '- 2025年12月: 残っていた紙の保険証が期限切れ',
    '- カードを登録していない? 保険者が資格確認書を送付',
    '',
    '# 窓口で変わること',
    '- 資格が数秒で確認でき、返戻が減る',
    '- 同意があれば、過去の薬や健診結果を医師と共有',
    '- 紙の認定証なしで高額療養費の上限が適用',
    '',
    '# 管理すべきリスク',
    '- 2023年: 別人へのひも付けが見つかり、全国で点検',
    '- 健康データは要配慮個人情報: 同意と厳格な管理',
    '- カードリーダーやネットワークは止まる: 代替手段を用意',
    '',
    '# あおぞら診療所(架空)',
    '- 資格による返戻が1,000件あたり12件から4件に減少',
    '',
    '# まとめ',
    '- デジタルの資格確認が誤りを減らすのは、裏のデータが正しいときだけ'
  ];
  var dxAt = finder('digital', dxCode);
  /* [label, short text, x] */
  var DX_T = [['2021年10月', 'オンライン確認'], ['2023年1月', '電子処方箋'], ['2023年4月', '医療機関に義務'], ['2024年12月', '紙の新規発行なし'], ['2025年12月', '旧保険証が失効']];
  var DX_D = ids('hic3d-t', 5);
  var DX_BEFORE = 12, DX_AFTER = 4, DX_PER = 1000;
  var DX_CUT = Math.round(100 * (DX_BEFORE - DX_AFTER) / DX_BEFORE);
  if (DX_T.length !== 5 || DX_CUT !== 67) throw new Error('digital: data');
  var DX_ALL = DX_D.concat(['hic3d-line', 'hic3d-doc', 'hic3d-pt', 'hic3d-rd', 'hic3d-svc', 'hic3d-g0', 'hic3d-g1', 'hic3d-g2', 'hic3d-bb', 'hic3d-ba', 'hic3d-bl', 'hic3d-r0', 'hic3d-r1', 'hic3d-r2', 'hic3d-side', 'hic3d-moral']);
  var DX_W = ['hic3d-w0', 'hic3d-w1'];
  S.push({
    level: 'adv', id: 'hik-digital', title: 'デジタル化: マイナンバーカードとオンライン資格確認', pillar: 'デジタル', file: 'digital.md',
    tag: '日本は保険証を<b>マイナンバーカード</b>に移しました。裏の記録が正しければ、確認は速くなりデータも共有できます。',
    code: dxCode.join('\n'),
    html:
      svg(wire('hic3d-w0', 'M 138 200 L 186 200', {}) + wire('hic3d-w1', 'M 326 200 L 372 200', {})) +
      I('hic3d-line', 30, 172, '', { w: 470, h: 4, cls: 'hic3-line hidden' }) +
      DX_T.map(function (t, k) {
        return I(DX_D[k], 20 + k * 96, 120, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 90, cls: 'hic3-dot hidden' });
      }).join('') +
      tag('hic3d-doc', 20, 270, 480, 'amber', '<b>資格確認書</b> · カードを登録していない人に送付され、誰も保険を失いません') +
      node('hic3d-pt', 20, 166, 118, 70, 'blue', '<b>患者</b><small>マイナンバーカード</small>') +
      node('hic3d-rd', 186, 166, 140, 70, 'blue', '<b>窓口のリーダー</b><small>顔認証か暗証番号</small>') +
      node('hic3d-svc', 372, 166, 140, 70, 'purple', '<b>全国のサービス</b><small>資格 · データ</small>') +
      tag('hic3d-g0', 20, 256, 156, 'green', '<b>今日加入している?</b> 数秒で') +
      tag('hic3d-g1', 186, 256, 156, 'green', '<b>過去の薬</b> 同意があれば') +
      tag('hic3d-g2', 352, 256, 156, 'green', '<b>上限を適用</b> 窓口で') +
      I('hic3d-bl', 20, 168, f('資格による返戻({0}件あたり)', num(DX_PER)), { w: 400, cls: 'hic1-cap hidden' }) +
      I('hic3d-bb', 20, 194, f('導入前 · {0}', DX_BEFORE), { w: DX_BEFORE * 30, h: 36, cls: 'hic1-bar red hidden' }) +
      I('hic3d-ba', 20, 240, f('導入後 · {0}', DX_AFTER), { w: DX_AFTER * 30 + 40, h: 36, cls: 'hic1-bar green hidden' }) +
      card('hic3d-r0', 20, 160, 156, 'red', hd('誤ったひも付け') + '<small class="hic1-cap">' + 'ある人のデータが別人のカードに' + '</small>') +
      card('hic3d-r1', 186, 160, 156, 'purple', hd('プライバシー') + '<small class="hic1-cap">' + '機微なデータ: 同意、アクセス記録' + '</small>') +
      card('hic3d-r2', 352, 160, 156, 'amber', hd('障害') + '<small class="hic1-cap">' + 'リーダーや回線の停止: 代替手段' + '</small>') +
      sidebox('hic3d-side') +
      moral('hic3d-moral', 'デジタルの資格確認が誤りを減らすのは、裏のデータが正しいときだけ'),
    steps: [
      { line: dxAt('# 年表(2026年時点)', '- 2021年10月: オンライン資格確認が全国で開始'), say: '<b>2021年10月</b>、オンライン資格確認が全国で始まりました。医療機関は、その日の患者の保険者を数秒で確認できます。', run: function (a) {
        side(a, 'hic3d-side', 'オンライン確認', ['使うのはカードのICチップで、12桁の番号そのものではありません。', '保険者は加入者を共通のサービスに登録します。']);
        paint(a, DX_ALL, 'hic3d-line hic3d-t0 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, 'hic3d-t0', 'hic1-hl');
      }, wait: 3800 },
      { line: dxAt('- 2023年1月: 電子処方箋が開始', '- 2023年4月: 多くの医療機関でオンライン資格確認が義務に'), say: '<b>2023年</b>には電子処方箋が始まり(1月)、4月からは多くの医療機関と薬局でオンライン資格確認が義務になりました。', run: function (a) {
        side(a, 'hic3d-side', '2023', ['電子処方箋: 処方は紙ではなく中央のサービスを通ります。', 'オンライン請求をしていない医療機関など、例外もありました。']);
        paint(a, DX_ALL, 'hic3d-line hic3d-t0 hic3d-t1 hic3d-t2 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, 'hic3d-t1 hic3d-t2', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('- 2024年12月: 紙の保険証の新規発行が終了', '- 2025年12月: 残っていた紙の保険証が期限切れ'), say: '<b>2024年12月</b>から紙の保険証は新しく発行されず、<b>2025年12月</b>までに旧保険証も期限切れになりました。', run: function (a) {
        side(a, 'hic3d-side', '紙の保険証の終わり', ['保険証として登録したマイナンバーカード(マイナ保険証)が今の標準です。', 'すべての医療機関と保険者にとって大きな変化です。']);
        paint(a, DX_ALL, 'hic3d-line hic3d-side ' + DX_D.join(' ')); wires(a, DX_W, ''); mark(a, DX_D, 'hic3d-t3 hic3d-t4', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('- カードを登録していない? 保険者が資格確認書を送付'), say: 'カードを登録していない人も取り残されません。保険者が、加入を証明する<b>資格確認書</b>を送ります。', run: function (a) {
        side(a, 'hic3d-side', '誰も保険を失わない', ['保険はカードの有無に左右されません。', '確認書には保険者と被保険者の情報が載っています。']);
        paint(a, DX_ALL, 'hic3d-line hic3d-doc hic3d-side ' + DX_D.join(' ')); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 3800 },
      { line: dxAt('# 窓口で変わること', '- 資格が数秒で確認でき、返戻が減る'), say: '窓口では、患者がカードをかざし、<b>顔認証か暗証番号</b>で本人確認し、リーダーが全国のサービスに問い合わせます。答えは去年の保険証ではなく最新です。', run: function (a) {
        side(a, 'hic3d-side', '驚きが減る', ['転職は、新しい保険者が登録した時点で反映されます。', '医療機関は初日から正しい保険者に請求できます。']);
        paint(a, DX_ALL, 'hic3d-pt hic3d-rd hic3d-svc hic3d-g0 hic3d-side'); wires(a, DX_W, DX_W.join(' ')); mark(a, DX_D, '', 'hic1-hl');
        a.send('hic3d-rd', 'hic3d-svc', '加入?');
      }, wait: 4000 },
      { line: dxAt('- 同意があれば、過去の薬や健診結果を医師と共有', '- 紙の認定証なしで高額療養費の上限が適用'), say: '患者の<b>同意</b>があれば、医師は過去の薬や健診を見られます。病院は所得区分も分かるので、<b>高額療養費の上限</b>がすぐに適用されます。', run: function (a) {
        side(a, 'hic3d-side', 'よりよい医療、より小さい請求額', ['薬や検査の重複が減ります。', '限度額適用認定証を先に申請する必要がありません。']);
        paint(a, DX_ALL, 'hic3d-pt hic3d-rd hic3d-svc hic3d-g0 hic3d-g1 hic3d-g2 hic3d-side'); wires(a, DX_W, DX_W.join(' ')); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 4200 },
      { line: dxAt('# あおぞら診療所(架空)', '- 資格による返戻が1,000件あたり12件から4件に減少'), say: f('架空のあおぞら診療所では、資格の誤りによる返戻が{2}件あたり<b>{0}</b>件から<b>{1}</b>件に減りました: {3}%の削減です。', DX_BEFORE, DX_AFTER, num(DX_PER), DX_CUT), run: function (a) {
        side(a, 'hic3d-side', '測定する', ['同じ月どうしで前後を比べます。', '残る返戻: 保険者の登録遅れ、その他の誤り。']);
        paint(a, DX_ALL, 'hic3d-bl hic3d-bb hic3d-ba hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('# 管理すべきリスク', '- 2023年: 別人へのひも付けが見つかり、全国で点検'), say: 'リスクも伴います。<b>2023年</b>、保険の記録が<b>別人</b>にひも付けられた事例が明らかになり、全国でひも付けの点検が行われました。', run: function (a) {
        side(a, 'hic3d-side', 'データ品質', ['原因には手入力や、氏名と生年月日だけでの照合がありました。', '誤ったひも付けでは他人の薬が表示されることも。', '複数の項目で照合します。']);
        paint(a, DX_ALL, 'hic3d-r0 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
        a.flash('hic3d-r0');
      }, wait: 4200 },
      { line: dxAt('- 健康データは要配慮個人情報: 同意と厳格な管理', '- カードリーダーやネットワークは止まる: 代替手段を用意'), say: '健康データは日本の個人情報保護法で<b>要配慮個人情報</b>です。リーダーや回線も止まることがあるため、どの医療機関にも<b>代替手段</b>が必要です。', run: function (a) {
        side(a, 'hic3d-side', '管理策', ['共有前の同意、アクセス記録、最小限のアクセス。', '代替手段: 資格確認書などで確認し、後で照会。']);
        paint(a, DX_ALL, 'hic3d-r0 hic3d-r1 hic3d-r2 hic3d-side'); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 4000 },
      { line: dxAt('# まとめ', '- デジタルの資格確認が誤りを減らすのは、裏のデータが正しいときだけ'), say: 'デジタル確認で窓口は速くなり請求もきれいになりますが、それは<b>カードの裏のデータが正しい</b>ときだけです。', run: function (a) {
        side(a, 'hic3d-side', '覚えておくこと', ['紙の保険証は終了; カードか資格確認書で加入を証明。', '利点: 最新の資格、データ共有、窓口での上限適用。', 'リスク: 誤ったひも付け、プライバシー、障害。']);
        paint(a, DX_ALL, 'hic3d-line hic3d-side hic3d-moral ' + DX_D.join(' ')); wires(a, DX_W, ''); mark(a, DX_D, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. AI in claims and data health ======================= */
  var aiCode = [
    '# AIが役立つところ',
    '- 請求の振り分け: どれを人が審査すべきか',
    '- データヘルス: 健診の案内や保健指導を誰に優先するか',
    '- 紙の書類の読み取りと加入者からの質問への回答',
    '',
    '# 請求抽出モデルのテスト(架空)',
    '- 請求10,000件、本当に誤りは100件',
    '- モデルは300件を抽出し、100件中80件を捉える',
    '- 適合率27%: 抽出の多くは空振り',
    '- 再現率80%: 誤った請求20件はすり抜ける',
    '',
    '# しきい値を動かす',
    '- 厳しく: 抽出120件、捕捉60件; 緩く: 抽出600件、捕捉92件',
    '',
    '# リスク',
    '- 偏り: 過去の審査で学んだモデルは、その死角を繰り返す',
    '- すべての抽出に、審査員が確かめられる言葉で理由を付ける',
    '- プライバシー: 必要最小限のデータ; 健康データには同意が必要',
    '',
    '# まとめ',
    '- AIは人が見る場所を選び、決めるのは人'
  ];
  var aiAt = finder('ai', aiCode);
  var AI = { n: 10000, bad: 100, flag: 300, tp: 80 };
  var AI_FP = AI.flag - AI.tp, AI_FN = AI.bad - AI.tp, AI_TN = AI.n - AI.flag - AI_FN;
  var AI_PREC = Math.round(100 * AI.tp / AI.flag), AI_REC = Math.round(100 * AI.tp / AI.bad);
  /* thresholds: [name, flags, caught] */
  var AI_TH = [['厳しく', 120, 60], ['採用', 300, 80], ['緩く', 600, 92]];
  var aiP = function (t) { return Math.round(100 * t[2] / t[1]); };
  var aiR = function (t) { return Math.round(100 * t[2] / AI.bad); };
  if (AI_FP !== 220 || AI_FN !== 20 || AI_TN !== 9680 || AI.tp + AI_FP + AI_FN + AI_TN !== AI.n || AI_PREC !== 27 || AI_REC !== 80 ||
    aiP(AI_TH[0]) !== 50 || aiP(AI_TH[2]) !== 15 || aiR(AI_TH[2]) !== 92 || AI_TH[1][1] !== AI.flag) throw new Error('ai: data');
  var AI_U = ids('hic3a-u', 3), AI_M = ids('hic3a-m', 4);
  var AI_ALL = AI_U.concat(AI_M, ['hic3a-data', 'hic3a-th', 'hic3a-ml', 'hic3a-pr', 'hic3a-rc', 'hic3a-k0', 'hic3a-k1', 'hic3a-k2', 'hic3a-hum', 'hic3a-side', 'hic3a-moral']);
  var AI_CELL = [
    [AI.tp, '抽出 · 本当に誤り', 'green'],
    [AI_FP, '抽出 · 問題なし(空振り)', 'amber'],
    [AI_FN, '見逃し · 本当に誤り', 'red'],
    [AI_TN, '抽出なし · 問題なし', 'gray']
  ];
  var aiTable = function (hl) {
    return hd('しきい値のトレードオフ') + '<table class="hic1-tbl"><tr><th></th><th class="hic1-n">' + '抽出' + '</th><th class="hic1-n">' + '捕捉' + '</th><th class="hic1-n">' + '適合率' + '</th><th class="hic1-n">' + '再現率' + '</th></tr>' +
      AI_TH.map(function (t, k) {
        return '<tr' + (k === hl ? ' class="hic1-hl"' : '') + '><td>' + t[0] + '</td><td class="hic1-n">' + t[1] + '</td><td class="hic1-n">' + t[2] + '</td><td class="hic1-n">' + aiP(t) + '%</td><td class="hic1-n">' + aiR(t) + '%</td></tr>';
      }).join('') + '</table>';
  };
  S.push({
    level: 'adv', id: 'hik-ai', title: '請求とデータヘルスのAI', pillar: 'AI', file: 'ai.md',
    tag: 'AIは<b>審査員や保健スタッフがまずどこを見るか</b>を決められます。役立つかどうかは適合率、再現率、偏り、プライバシーで決まります。',
    code: aiCode.join('\n'),
    html:
      node('hic3a-u0', 20, 30, 150, 90, 'purple', '<b>請求の振り分け</b><i>どの請求に人が必要?</i>') +
      node('hic3a-u1', 186, 30, 150, 90, 'green', '<b>データヘルス</b><i>誰に先に案内する?</i>') +
      node('hic3a-u2', 352, 30, 150, 90, 'blue', '<b>書類と問い合わせ</b><i>書類を読み、加入者に回答</i>') +
      card('hic3a-data', 20, 20, 480, 'gray', hd('テストデータ(架空)') + fld('請求', num(AI.n)) + fld('本当に誤り(審査員が発見)', AI.bad)) +
      I('hic3a-ml', 20, 140, 'モデルの結果', { w: 300, cls: 'hic1-cap hidden' }) +
      AI_CELL.map(function (c, k) {
        return node(AI_M[k], 20 + (k % 2) * 160, 162 + Math.floor(k / 2) * 86, 150, 76, c[2], '<span class="hic1-big">' + num(c[0]) + '</span><small>' + c[1] + '</small>');
      }).join('') +
      card('hic3a-pr', 344, 162, 156, 'amber', hd('適合率') + '<div class="hic1-big">' + AI_PREC + '%</div><small class="hic1-cap">' + f('{0} ÷ 抽出{1}件', AI.tp, AI.flag) + '</small>') +
      card('hic3a-rc', 344, 262, 156, 'red', hd('再現率') + '<div class="hic1-big">' + AI_REC + '%</div><small class="hic1-cap">' + f('{0} ÷ 誤り{1}件', AI.tp, AI.bad) + '</small>') +
      card('hic3a-th', 20, 140, 480, 'blue', '') +
      card('hic3a-k0', 20, 150, 156, 'red', hd('偏り') + '<small class="hic1-cap">' + '過去の審査員の死角を学ぶ' + '</small>') +
      card('hic3a-k1', 186, 150, 156, 'purple', hd('説明') + '<small class="hic1-cap">' + 'すべての抽出に人が確かめられる理由を' + '</small>') +
      card('hic3a-k2', 352, 150, 156, 'amber', hd('プライバシー') + '<small class="hic1-cap">' + '最小限のデータ、同意、アクセス記録' + '</small>') +
      tag('hic3a-hum', 20, 300, 488, 'green', '<b>人が関与</b> · モデルは順位を付け、審査員が決めて覆すこともできる') +
      sidebox('hic3a-side') +
      moral('hic3a-moral', 'AIは人が見る場所を選び、決めるのは人'),
    steps: [
      { line: aiAt('# AIが役立つところ', '- 請求の振り分け: どれを人が審査すべきか'), say: '請求でいちばん分かりやすいAIの使い道は<b>振り分け</b>です。人の審査員が先に見るべき請求に順位を付けます。', run: function (a) {
        side(a, 'hic3a-side', '振り分け', ['ルールは既知の誤りを、モデルは珍しいものを点数化します。', '日本の審査機関は、コンピュータチェックで人が審査する請求を決めています。']);
        paint(a, AI_ALL, 'hic3a-u0 hic3a-side'); mark(a, AI_U, 'hic3a-u0', 'hic1-hl');
      }, wait: 3600 },
      { line: aiAt('- データヘルス: 健診の案内や保健指導を誰に優先するか', '- 紙の書類の読み取りと加入者からの質問への回答'), say: '保険者は<b>データヘルス</b>(誰に先に案内や指導をするか)や、書類の読み取り、加入者の質問への回答にもモデルを使います。', run: function (a) {
        side(a, 'hic3a-side', 'データヘルス', ['保険者はデータヘルス計画を作ります。', 'モデルは請求と健診からリスク順に加入者を並べられます。', '限られた資源はスタッフの時間です。']);
        paint(a, AI_ALL, AI_U.join(' ') + ' hic3a-side'); mark(a, AI_U, 'hic3a-u1 hic3a-u2', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('# 請求抽出モデルのテスト(架空)', '- 請求10,000件、本当に誤りは100件'), say: f('架空の請求抽出モデルを過去の請求{0}件でテストします。そのうち審査員が本当に誤りと判断したのは<b>{1}</b>件です。', num(AI.n), AI.bad), run: function (a) {
        side(a, 'hic3a-side', '過去データでテスト', ['学習に使っていない請求を使います。', '「正解」は過去の審査員の判断で、それも誤ることがあります。']);
        paint(a, AI_ALL, 'hic3a-data hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 3600 },
      { line: aiAt('- モデルは300件を抽出し、100件中80件を捉える'), say: f('モデルは<b>{0}</b>件を抽出します。本当に誤りは{1}件、空振りは{2}件、見逃した誤りは{3}件です。', AI.flag, AI.tp, AI_FP, AI_FN), run: function (a) {
        side(a, 'hic3a-side', '4つの箱', ['捕捉、空振り、見逃し、正しく通過。', 'どのモデルも両方の誤りをします。']);
        paint(a, AI_ALL, 'hic3a-data hic3a-ml hic3a-side ' + AI_M.join(' ')); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('- 適合率27%: 抽出の多くは空振り'), say: f('<b>適合率</b> = 捕捉 ÷ 抽出 = {0} ÷ {1} = <b>{2}%</b>。抽出の多くは審査員の時間の無駄になります。', AI.tp, AI.flag, AI_PREC), run: function (a) {
        side(a, 'hic3a-side', '適合率', ['審査員が少ないときに重要。', 'それでも無作為の確認(1%)よりはるかに良い。']);
        paint(a, AI_ALL, 'hic3a-data hic3a-ml hic3a-pr hic3a-side ' + AI_M.join(' ')); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('- 再現率80%: 誤った請求20件はすり抜ける'), say: f('<b>再現率</b> = 捕捉 ÷ 本当に誤り = {0} ÷ {1} = <b>{2}%</b>。誤った請求{3}件はそのまま支払われます。', AI.tp, AI.bad, AI_REC, AI_FN), run: function (a) {
        side(a, 'hic3a-side', '再現率', ['見逃しの損失が大きいときに重要。', '適合率と再現率は互いに引っ張り合います。']);
        paint(a, AI_ALL, 'hic3a-data hic3a-ml hic3a-pr hic3a-rc hic3a-side ' + AI_M.join(' ')); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('# しきい値を動かす', '- 厳しく: 抽出120件、捕捉60件; 緩く: 抽出600件、捕捉92件'), say: f('しきい値を動かすと: <b>厳しく</b>すれば適合率{0}%でも再現率{1}%、<b>緩く</b>すれば{2}%を捉えますが、本物の抽出は{3}%だけです。', aiP(AI_TH[0]), aiR(AI_TH[0]), aiR(AI_TH[2]), aiP(AI_TH[2])), run: function (a) {
        a.text('hic3a-th', aiTable(1));
        side(a, 'hic3a-side', '業務と一緒に決める', ['審査員は月に何件扱える?', '誤りを1件見逃すといくら損する?', 'しきい値はモデルではなく、それらから選ぶ。']);
        paint(a, AI_ALL, 'hic3a-data hic3a-th hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4400 },
      { line: aiAt('# リスク', '- 偏り: 過去の審査で学んだモデルは、その死角を繰り返す', '- すべての抽出に、審査員が確かめられる言葉で理由を付ける'), say: 'モデルのリスクは2つ: <b>偏り</b>(過去の審査員が見たものを学ぶ)と<b>理由の見えない抽出</b>です。すべての抽出に人が確かめられる理由が必要です。', run: function (a) {
        side(a, 'hic3a-side', '公平で明確に', ['医療機関の種類や地域ごとの抽出率を見る。', '理由を示す: 「同種の3倍の検査請求」。', '医療機関が判断に反論できること。']);
        paint(a, AI_ALL, 'hic3a-k0 hic3a-k1 hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4200 },
      { line: aiAt('- プライバシー: 必要最小限のデータ; 健康データには同意が必要'), say: 'そして<b>プライバシー</b>: 請求は機微なデータです。必要最小限のデータを使い、アクセスを管理・記録し、同意のルールを守ります。', run: function (a) {
        side(a, 'hic3a-side', 'プライバシー', ['個人情報保護法(APPI)に沿って目的と同意を確認。', 'モデルに不要なら氏名を除く。', 'データは承認されたシステム内に置く。']);
        paint(a, AI_ALL, 'hic3a-k0 hic3a-k1 hic3a-k2 hic3a-hum hic3a-side'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 4000 },
      { line: aiAt('# まとめ', '- AIは人が見る場所を選び、決めるのは人'), say: 'うまく使えば、AIは<b>人を正しい請求と加入者に導きます</b>。決め、説明し、覆すのは人です。', run: function (a) {
        side(a, 'hic3a-side', '覚えておくこと', ['用途: 振り分け、データヘルス、書類。', '適合率と再現率を測り、しきい値は業務と決める。', '偏り、説明、プライバシー、人の関与。']);
        paint(a, AI_ALL, AI_U.join(' ') + ' hic3a-hum hic3a-side hic3a-moral'); mark(a, AI_U, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-review': {
      facts: [
        ['審査', '審査機関による審査: コンピュータチェックの後、職員と審査委員会の医師が確認。'],
        ['突合点検', '医療機関の請求と、その処方から作られた薬局の請求を照合すること。'],
        ['縦覧点検', '1人の患者の数か月分の請求を、期間に制限のある項目について確認すること。'],
        ['返戻 / 査定 / 再審査', '訂正のための返戻、項目の減額、申し出による再審査。'],
        ['指導・監査', '地方厚生局による保険医療機関の指導と監査。']
      ],
      pitfalls: [
        '抽出された請求をすべて誤りとみなす: 抽出は問いかけにすぎません。',
        '同種ではなく全医療機関と比べて判断する。',
        'レセコンの原因を直さずに、返戻を1件ずつ直す。'
      ],
      uses: [
        '医療機関も請求前に同じ種類のチェックを行う。',
        '保険者は独自の縦覧点検を加え、再審査を申し出る。',
        '分析担当者が外れ値の医療機関について同種比較レポートを作る。'
      ],
      interview: [
        { q: '突合と縦覧のチェックはなぜ強力なのですか?', a: '単独では問題なく見える請求をつなぐからです。医療機関の傷病名に合わない処方や、年1回が上限の検査の毎月の請求など。パターンは1件では見えないものを示します。' },
        { q: 'ある医療機関が同種の4倍の頻度で検査をしています。不正ですか?', a: '必ずしもそうではありません。本当に似た医療機関と比べ、理由を尋ね(特別な患者層を診ているかもしれません)、判断の前に記録を確認します。外れ値の多くはミスか説明のつくものです。' }
      ]
    },
    'hik-digital': {
      facts: [
        ['マイナ保険証', '健康保険証として使えるよう登録したマイナンバーカード。'],
        ['オンライン資格確認', 'オンライン資格確認。2021年10月に全国で開始し、2023年4月から多くの医療機関で義務化。'],
        ['電子処方箋', '中央のサービスを通す電子処方箋。2023年1月から。'],
        ['資格確認書', '登録したカードを使えない人に保険者が送る資格の証明書。'],
        ['要配慮個人情報', '個人情報保護法の要配慮個人情報。病歴が含まれます。']
      ],
      pitfalls: [
        'カードに診療記録が入っていると考える: カードは鍵で、データは全国のサービスにあります。',
        '氏名と生年月日だけで人を照合する: 誤ったひも付けの原因になりました。',
        'リーダーや回線が止まったときの代替手段がない。'
      ],
      uses: [
        '医療機関の受付が毎回の受診で資格を確認する。',
        '保険者が加入・喪失を速やかに登録し、ひも付けを点検する。',
        '医師と薬剤師が(同意のもと)過去の薬を見て重複を避ける。'
      ],
      interview: [
        { q: 'マイナンバーカードはどうやって返戻を減らすのですか?', a: '医療機関が古い紙の保険証ではなくリアルタイムの確認で最新の保険者を得るので、保険者が変更を登録している限り、請求は正しい保険者に届きます。' },
        { q: '2023年の誤ったひも付けでは何が起き、何が教訓ですか?', a: '一部の保険の記録が別人にひも付けられ、原因の一部は手入力と弱い照合でした。教訓: 複数の項目で照合し、データ品質を点検し、ひも付けを管理されたプロセスとして扱うことです。' }
      ]
    },
    'hik-ai': {
      facts: [
        ['適合率', '捕捉 ÷ 抽出: 抽出のうち本物の割合。'],
        ['再現率', '捕捉 ÷ 本当に誤り: 誤った請求をモデルが見つける割合。'],
        ['しきい値', 'これを超える点数の請求を抽出する値。適合率と再現率を交換します。'],
        ['データヘルス計画', 'データヘルス計画: 保険者が請求と健診のデータから保健事業を計画します。'],
        ['人の関与', 'モデルの出力を人が確認し、判断を下します。']
      ],
      pitfalls: [
        '正解率だけを報告する: 誤りが1%なら、何も抽出しなくても「正解率」99%です。',
        '過去の審査判断で学習し、それを正解と呼ぶ。',
        '人が確かめられる理由なしに、モデルに支払いを減らさせる。'
      ],
      uses: [
        '審査員のための請求の順位付け。',
        '健診の案内や保健指導を先に送る加入者の選定。',
        '紙の書類の読み取りと、加入者の質問への回答案の作成(職員が確認)。'
      ],
      interview: [
        { q: 'モデルの適合率は27%です。役に立たないのでしょうか?', a: 'いいえ。誤った請求が約1%なら、無作為の確認の適合率は1%です。27%なら審査員ははるかに速く誤りを見つけられます。十分かどうかは審査員の処理能力と見逃しの損失次第です。' },
        { q: 'しきい値はどう選びますか?', a: '業務から選びます: 審査員が扱える抽出件数と、誤りを見逃す損失と無駄な審査の損失の比較です。トレードオフ表を示し、責任者と合意します。' }
      ]
    }
  });
})();
