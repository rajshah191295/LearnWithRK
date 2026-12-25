/* Health Insurance & Claims track: Foundations lessons (level 'core'): universal coverage and insurer types, the money flow, co-payments and the high-cost cap.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Every class and id starts with hic1- (CSS: core.css).
 * People, companies and figures are fictional examples. Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with values filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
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

  /* ======================= 1. Universal coverage: who insures whom ======================= */
  var kaCode = [
    '# 国民皆保険: すべての人に保険',
    '- 1961年から、日本に住む人は全員が公的な制度に加入する',
    '- どの制度かは仕事と年齢で決まる',
    '',
    '# 被用者保険',
    '- 健康保険組合: 大企業や業界団体が作る組合',
    '- 協会けんぽ: 全国で1つの保険者。主に中小企業向け',
    '- 共済組合: 公務員などの共済組合',
    '- 被扶養者は自分の保険料なしで保障される',
    '',
    '# 国民健康保険',
    '- 自営業、フリーランス、無職の人、多くの退職者',
    '- 市町村が運営し、2018年からは都道府県も共同で担う',
    '- 被扶養者はなし: 世帯の全員が被保険者',
    '',
    '# 後期高齢者医療制度',
    '- 75歳以上の全員、2008年から',
    '- 都道府県ごとの広域連合が運営',
    '',
    '# 1人の人生、いくつもの保険者(架空)',
    '- 木村陽翔: 学生、大企業、スタートアップ、フリーランス、75歳',
    '',
    '# まとめ',
    '- 保険者は仕事と年齢で変わり、保障は途切れない'
  ];
  var kaAt = finder('kaiho', kaCode);
  /* insurer kinds: [Japanese name, English name, who] */
  var KA_COLS = [
    ['健保組合', '健康保険組合', '大企業'],
    ['協会けんぽ', '協会けんぽ', '中小企業'],
    ['国民健康保険', '国民健康保険', '自営業など'],
    ['後期高齢者医療', '後期高齢者医療制度', '75歳以上の全員']
  ];
  var KA_TONE = ['blue', 'purple', 'green', 'amber'];
  var KA_X = KA_COLS.map(function (c, k) { return 20 + k * 126; });
  /* Haruto's life: [age, column, insurer (each one is a different organisation)] */
  var KA_LIFE = [
    [20, 0, '父の健保組合'],
    [23, 0, 'サクラシステムズ健保'],
    [31, 1, '協会けんぽ'],
    [38, 2, '町の国保'],
    [75, 3, '広域連合']
  ];
  var KA_KINDS = KA_LIFE.map(function (l) { return l[1]; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).length;
  if (KA_LIFE.length !== 5 || KA_KINDS !== 4 || KA_X[3] !== 398) throw new Error('kaiho: data');
  var KA_C = ids('hic1k-col', 4), KA_T = ids('hic1k-t', 5);
  var KA_ALL = KA_C.concat(KA_T, ['hic1k-intro', 'hic1k-grp', 'hic1k-me', 'hic1k-dep', 'hic1k-prem', 'hic1k-sum', 'hic1k-side', 'hic1k-moral']);
  /* put Haruto in a column at a life stage */
  var kaMe = function (a, k) {
    var l = KA_LIFE[k];
    a.text('hic1k-me', '<div class="hic1-who">🧑</div><b>' + f('{0}歳', l[0]) + '</b><small>' + l[2] + '</small>');
    a.move('hic1k-me', KA_X[l[1]] + 4, 196);
    mark(a, KA_C, KA_C[l[1]], 'hic1-hl');
    mark(a, KA_T, KA_T[k], 'hic1-hl');
  };
  var kaNone = function (a) { mark(a, KA_C, '', 'hic1-hl'); mark(a, KA_T, '', 'hic1-hl'); };
  S.push({
    level: 'core', id: 'hik-kaiho', title: '国民皆保険: 誰が誰を保険するか', pillar: '制度', file: 'kaiho.md',
    tag: '日本では誰もが公的医療保険に入っています。<b>どの保険者の保険証を持つかは、仕事と年齢</b>で決まります。',
    code: kaCode.join('\n'),
    html:
      card('hic1k-intro', 30, 60, 470, 'blue', hd('国民皆保険 · すべての人に保険') +
        fld('開始', '1961') + fld('加入する人', '日本に住むすべての人') + fld('どの制度か', '仕事と年齢で決まる')) +
      I('hic1k-grp', 20, 26, '被用者保険', { w: 244, cls: 'hic1-grp hidden' }) +
      KA_COLS.map(function (c, k) {
        return node(KA_C[k], KA_X[k], 56, 118, 250, KA_TONE[k] + ' hic1-col', '<b>' + c[0] + '</b><small>' + c[1] + '</small><i>' + c[2] + '</i>');
      }).join('') +
      I('hic1k-me', KA_X[0] + 4, 196, '', { w: 110, cls: 'hic1-me hidden' }) +
      tag('hic1k-dep', 20, 316, 244, 'blue', '<b>被扶養者</b> · 自分の保険料なしで保障') +
      tag('hic1k-prem', 20, 316, 244, 'blue', '<b>被保険者</b> · 保険料は勤務先と折半') +
      KA_LIFE.map(function (l, k) {
        return I(KA_T[k], 20 + k * 100, 356, f('{0}歳', l[0]), { w: 92, cls: 'hic1-step hidden' });
      }).join('') +
      card('hic1k-sum', 30, 60, 470, 'green', '') +
      sidebox('hic1k-side') +
      moral('hic1k-moral', '保険者は仕事と年齢で変わり、保障は途切れない'),
    steps: [
      { line: kaAt('# 国民皆保険: すべての人に保険', '- 1961年から、日本に住む人は全員が公的な制度に加入する', '- どの制度かは仕事と年齢で決まる'), say: '<b>1961年</b>から、日本に住む人は全員が公的医療保険に加入しなければなりません: <b>国民皆保険</b>です。', run: function (a) {
        side(a, 'hic1k-side', '国民皆保険', ['加入しない選択はなく、法律で加入が義務です。', '3か月を超えて滞在する外国人住民も加入します。', '違うのは<b>どの保険者</b>が保障するかです。']);
        paint(a, KA_ALL, 'hic1k-intro hic1k-side'); kaNone(a);
      }, wait: 3600 },
      { line: kaAt('# 被用者保険', '- 健康保険組合: 大企業や業界団体が作る組合', '- 協会けんぽ: 全国で1つの保険者。主に中小企業向け'), say: '会社員は<b>被用者保険</b>に入ります: 大企業の<b>健康保険組合</b>か、多くの中小企業なら<b>協会けんぽ</b>です。', run: function (a) {
        side(a, 'hic1k-side', '被用者保険', ['<b>健康保険組合</b>: 1社や業界団体が自前の保険者を運営。', '<b>協会けんぽ</b>: 全国で1つの保険者。料率は都道府県ごと。', '公務員: <b>共済組合</b>。']);
        paint(a, KA_ALL, 'hic1k-grp hic1k-col0 hic1k-col1 hic1k-side'); kaNone(a);
      }, wait: 4000 },
      { line: kaAt('# 国民健康保険', '- 自営業、フリーランス、無職の人、多くの退職者', '- 市町村が運営し、2018年からは都道府県も共同で担う'), say: '被用者保険に入らない75歳未満の人は、市町村と都道府県が運営する<b>国民健康保険</b>に入ります。', run: function (a) {
        side(a, 'hic1k-side', '国民健康保険', ['自営業、フリーランス、転職の合間の人、多くの退職者。', '市町村が運営し、2018年からは<b>都道府県</b>も役割を担います。', '保険料は世帯ごとに決まります。']);
        paint(a, KA_ALL, 'hic1k-grp hic1k-col0 hic1k-col1 hic1k-col2 hic1k-side'); kaNone(a);
      }, wait: 3800 },
      { line: kaAt('# 後期高齢者医療制度', '- 75歳以上の全員、2008年から', '- 都道府県ごとの広域連合が運営'), say: '<b>75歳</b>になると、それまでの制度にかかわらず全員が<b>後期高齢者医療制度</b>に移ります。', run: function (a) {
        side(a, 'hic1k-side', '75歳以上', ['75歳以上の全員のための1つの制度。<b>2008年</b>開始。', '都道府県ごとに市町村の広域連合が運営します。', '若い世代の制度も財源を支えます(次のレッスン)。']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-side'); kaNone(a);
      }, wait: 3800 },
      { line: kaAt('# 1人の人生、いくつもの保険者(架空)', '- 木村陽翔: 学生、大企業、スタートアップ、フリーランス、75歳', '- 被扶養者は自分の保険料なしで保障される'), say: '<b>木村陽翔</b>さんを追いましょう。20歳の彼は学生で、父の健保組合の<b>被扶養者</b>です: 保障はあり、自分の保険料はありません。', run: function (a) {
        side(a, 'hic1k-side', '20歳: 被扶養者', ['父は自前の健保組合がある大手メーカーに勤めています。', '陽翔さんは<b>被扶養者</b>: 保険を使えますが、保険料は払いません。', '被扶養者は被用者保険にだけあります。']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-dep hic1k-side ' + KA_T.join(' ')); kaMe(a, 0);
      }, wait: 4000 },
      { line: kaAt('- 健康保険組合: 大企業や業界団体が作る組合'), say: '23歳で、自前の健保組合がある<b>サクラシステムズ</b>に入社。同じ種類の保険者でも、<b>新しい保険者</b>で番号も変わります。', run: function (a) {
        side(a, 'hic1k-side', '23歳: 被保険者', ['今度は本人が被保険者です。', '保険料は給与の一定割合で、会社が半分以上を負担します。', '古い資格は終わり、同じ日に新しい資格が始まります。']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-prem hic1k-side ' + KA_T.join(' ')); kaMe(a, 1);
      }, wait: 4000 },
      { line: kaAt('- 協会けんぽ: 全国で1つの保険者。主に中小企業向け'), say: '31歳で自前の健保組合がない30人のスタートアップに移り、<b>協会けんぽ</b>に入ります。', run: function (a) {
        side(a, 'hic1k-side', '31歳: 小さな会社', ['小さな会社は通常、健保組合を持ちません。', '社員は最大の保険者である<b>協会けんぽ</b>に入ります。', '転職のたびに新しい資格の記録ができます。']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-prem hic1k-side ' + KA_T.join(' ')); kaMe(a, 2);
      }, wait: 3800 },
      { line: kaAt('- 被扶養者はなし: 世帯の全員が被保険者'), say: '38歳でフリーランスになり、町の<b>国民健康保険</b>に入ります。妻と子も被扶養者ではなく、被保険者になります。', run: function (a) {
        side(a, 'hic1k-side', '38歳: フリーランス', ['国保には<b>被扶養者がいません</b>: 世帯の一人ひとりが被保険者です。', '世帯で1枚の保険料の請求を払います。', '半分を払ってくれる勤務先はもうありません。']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-side ' + KA_T.join(' ')); kaMe(a, 3);
      }, wait: 4000 },
      { line: kaAt('- 75歳以上の全員、2008年から'), say: '<b>75歳</b>で、都道府県の広域連合が運営する後期高齢者医療制度に移ります。', run: function (a) {
        side(a, 'hic1k-side', '75歳', ['移行は75歳の誕生日に行われます。', '申請は不要: 広域連合が資格を送ってきます。', '75歳以上の多くは窓口で1割を払います。']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-side ' + KA_T.join(' ')); kaMe(a, 4);
      }, wait: 3600 },
      { line: kaAt('# まとめ', '- 保険者は仕事と年齢で変わり、保障は途切れない'), say: f('1人の人生で<b>{1}種類</b>、<b>{0}つの保険者</b>。変わるたびに、請求が誤った保険者に行くおそれがあります。', KA_LIFE.length, KA_KINDS), run: function (a) {
        a.text('hic1k-sum', hd('陽翔さんの保障(20歳から75歳)') + fld('保険者', KA_LIFE.length) + fld('保険者の種類', KA_KINDS) + fld('無保険の日数', '0'));
        side(a, 'hic1k-side', '請求にとってなぜ重要か', ['医療機関は<b>その日</b>の保険者に請求しなければなりません。', '古い情報は返戻の大きな原因です。', 'オンライン資格確認が助けになります(レッスン: マイナンバーカード)。']);
        paint(a, KA_ALL, 'hic1k-sum hic1k-side hic1k-moral ' + KA_T.join(' ')); kaNone(a);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Where the money comes from and goes ======================= */
  var mfCode = [
    '# 3つの財源',
    '- 保険料: 国民医療費の約半分',
    '- 税金(公費): 約4割',
    '- 患者の自己負担: 約8分の1',
    '',
    '# 1つの保険者を詳しく(架空)',
    '- サクラシステムズ健康保険組合',
    '- 被保険者12,000人と被扶養者9,000人',
    '',
    '# 保険料収入',
    '- 月給 × 保険料率を、事業主と被保険者で分担',
    '- 12,000 × ¥400,000 × 9% × 12か月 = ¥5,184百万',
    '',
    '# 使い道',
    '- 保険給付: 加入者の医療費のうち保険者の負担分',
    '- 高齢者医療を支える拠出金',
    '- 保健事業(健診、相談)と事務費',
    '',
    '# 営利ではない',
    '- 目標は利益ではなく、年度の収支の均衡',
    '- 費用が給与より速く伸びる: 料率が上がる',
    '',
    '# まとめ',
    '- 公的な保険者は保険料と医療・支援のバランスを取る'
  ];
  var mfAt = finder('money-flow', mfCode);
  /* national sources, rounded, recent years (% of national medical expenditure) */
  var MF_NAT = [['保険料', 50, 'blue'], ['公費(税金)', 38, 'amber'], ['患者', 12, 'green']];
  /* the society, in ¥ million a year (fictional) */
  var MF = { mem: 12000, dep: 9000, pay: 400000, rate: 9, er: 5, ee: 4 };
  var MF_INC = MF.mem * MF.pay * MF.rate / 100 * 12 / 1e6;
  var MF_OUT = [['保険給付', 2600, 'blue'], ['高齢者への拠出', 2100, 'amber'], ['保健事業', 250, 'green'], ['事務費', 150, 'gray']];
  var MF_SPEND = sum(MF_OUT.map(function (o) { return o[1]; }));
  var MF_BAL = MF_INC - MF_SPEND;
  var MF_BEN2 = MF_OUT[0][1] * 1.05;
  var MF_BAL2 = MF_INC - (MF_SPEND - MF_OUT[0][1] + MF_BEN2);
  var MF_MON = MF.pay * MF.rate / 100, MF_ER = MF.pay * MF.er / 100, MF_EE = MF.pay * MF.ee / 100;
  var MF_ELD = Math.round(1000 * MF_OUT[1][1] / MF_INC) / 10;
  if (sum(MF_NAT.map(function (n) { return n[1]; })) !== 100 || MF_INC !== 5184 || MF_SPEND !== 5100 || MF_BAL !== 84 ||
    MF_BEN2 !== 2730 || MF_BAL2 !== -46 || MF_MON !== 36000 || MF_ER + MF_EE !== MF_MON || MF_ELD !== 40.5) throw new Error('money-flow: data');
  var MF_SC = 0.09; /* px per ¥ million */
  var MF_O = ids('hic1m-o', 4);
  var mfX = function (ben) {
    var x = 30, out = [];
    MF_OUT.forEach(function (o, k) { var v = k === 0 ? ben : o[1]; out.push([x, Math.round(v * MF_SC)]); x += v * MF_SC; });
    return out;
  };
  var MF_ALL = MF_O.concat(['hic1m-nat', 'hic1m-natl', 'hic1m-soc', 'hic1m-calc', 'hic1m-inc', 'hic1m-incl', 'hic1m-outl', 'hic1m-leg', 'hic1m-eld', 'hic1m-side', 'hic1m-moral']);
  /* show the outflow bars, the first n of them, with benefits at `ben` */
  var mfBars = function (a, n, ben) {
    var xs = mfX(ben);
    MF_O.forEach(function (id, k) { a.move(id, Math.round(xs[k][0]), 262); a.css(id, 'width', xs[k][1] + 'px'); });
    a.text('hic1m-o0', ben >= 2000 ? f('保険給付 {0}', num(ben)) : '');
    return MF_O.slice(0, n).join(' ');
  };
  var mfLeg = function (a, n, ben, hl) {
    var rows = MF_OUT.slice(0, n).map(function (o, k) {
      return '<tr' + (k === hl ? ' class="hic1-hl"' : '') + '><td>' + o[0] + '</td><td class="hic1-n">' + num(k === 0 ? ben : o[1]) + '</td></tr>';
    }).join('');
    a.text('hic1m-leg', '<table class="hic1-tbl"><tr><th>' + '支出' + '</th><th class="hic1-n">' + '百万円' + '</th></tr>' + rows + '</table>');
  };
  S.push({
    level: 'core', id: 'hik-money-flow', title: 'お金はどこから来てどこへ行くか', pillar: 'お金', file: 'money.md',
    tag: '保険料、税金、自己負担が医療を支えます。公的な保険者は利益ではなく<b>年度の収支の均衡</b>を目指します。',
    code: mfCode.join('\n'),
    html:
      I('hic1m-nat', 30, 70, MF_NAT.map(function (n) {
        return '<span class="' + n[2] + '" style="width:' + n[1] + '%">' + n[1] + '%</span>';
      }).join(''), { w: 470, cls: 'hic1-stack hidden' }) +
      card('hic1m-natl', 30, 130, 470, 'gray', hd('日本の医療費を誰が払うか(概数)') +
        MF_NAT.map(function (n) { return fld(n[0], n[1] + '%'); }).join('')) +
      card('hic1m-soc', 30, 20, 470, 'blue', hd('サクラシステムズ健康保険組合(架空)') +
        fld('被保険者 · 被扶養者', num(MF.mem) + ' · ' + num(MF.dep)) + fld('平均月給', yen(MF.pay))) +
      card('hic1m-calc', 30, 128, 470, 'gray', hd(f('1人あたり保険料: 給与の{0}%', MF.rate)) +
        fld(f('事業主 {0}%', MF.er), yen(MF_ER)) + fld(f('被保険者 {0}%', MF.ee), yen(MF_EE)) + fld('毎月の合計', yen(MF_MON))) +
      I('hic1m-incl', 30, 196, f('保険料収入: 年¥{0}百万', num(MF_INC)), { w: 470, cls: 'hic1-cap hidden' }) +
      I('hic1m-inc', 30, 218, f('収入 {0}', num(MF_INC)), { w: Math.round(MF_INC * MF_SC), h: 34, cls: 'hic1-bar blue hidden' }) +
      I('hic1m-outl', 30, 300, '支出(同じ縮尺)', { w: 300, cls: 'hic1-cap hidden' }) +
      MF_OUT.map(function (o, k) { return I(MF_O[k], 30, 262, '', { w: 10, h: 34, cls: 'hic1-bar ' + o[2] + ' hidden' }); }).join('') +
      card('hic1m-leg', 250, 300, 250, 'gray', '') +
      card('hic1m-eld', 30, 318, 210, 'amber', hd('高齢者への拠出') + '<div class="hic1-big">' + MF_ELD + '%</div><small class="hic1-cap">' + '保険料収入に対して' + '</small>') +
      sidebox('hic1m-side') +
      moral('hic1m-moral', '公的な保険者は保険料と医療・支援のバランスを取る'),
    steps: [
      { line: mfAt('# 3つの財源', '- 保険料: 国民医療費の約半分', '- 税金(公費): 約4割', '- 患者の自己負担: 約8分の1'), say: '日本の医療は3つの財源で支えられています: <b>保険料</b>(約半分)、<b>税金</b>(約4割)、<b>患者</b>(約8分の1)。', run: function (a) {
        side(a, 'hic1m-side', '3つの財源', ['割合は概数で、毎年少しずつ変わります。', '税金は主に国保と後期高齢者医療に入ります。', '患者は窓口の自己負担で払います。']);
        paint(a, MF_ALL, 'hic1m-nat hic1m-natl hic1m-side');
      }, wait: 4000 },
      { line: mfAt('# 1つの保険者を詳しく(架空)', '- サクラシステムズ健康保険組合', '- 被保険者12,000人と被扶養者9,000人'), say: f('1つの保険者を詳しく見ます: 架空の<b>サクラシステムズ</b>健保組合で、被保険者{0}人、被扶養者{1}人です。', num(MF.mem), num(MF.dep)), run: function (a) {
        side(a, 'hic1m-side', '健康保険組合', ['1つの企業グループが社員のために設立。', '事業主と被保険者の代表による組合会が運営。', '法の範囲内で独自の保険料率を決めます。']);
        paint(a, MF_ALL, 'hic1m-soc hic1m-side');
      }, wait: 3600 },
      { line: mfAt('# 保険料収入', '- 月給 × 保険料率を、事業主と被保険者で分担'), say: f('保険料は給与の一定割合です。{1}の{0}%で月{2}、ここでは事業主が{3}を払います。', MF.rate, yen(MF.pay), yen(MF_MON), yen(MF_ER)), run: function (a) {
        side(a, 'hic1m-side', '保険料 = 給与 × 料率', ['給与は等級に分けられます(標準報酬月額)。', '事業主は半分以上を負担し、それ以上払う組合もあります。', '被扶養者がいても保険料は増えません。']);
        paint(a, MF_ALL, 'hic1m-soc hic1m-calc hic1m-side');
      }, wait: 4000 },
      { line: mfAt('- 12,000 × ¥400,000 × 9% × 12か月 = ¥5,184百万'), say: f('被保険者{0}人で12か月、保険料収入は年<b>¥{1}百万</b>です(簡略化: 月給のみ)。', num(MF.mem), num(MF_INC)), run: function (a) {
        side(a, 'hic1m-side', '収入', ['賞与にも保険料がかかりますが、ここでは除きます。', '収入は病気ではなく、給与と人数で動きます。']);
        mfBars(a, 0, MF_OUT[0][1]);
        paint(a, MF_ALL, 'hic1m-soc hic1m-calc hic1m-inc hic1m-incl hic1m-side');
      }, wait: 3800 },
      { line: mfAt('# 使い道', '- 保険給付: 加入者の医療費のうち保険者の負担分'), say: f('最大の支出は<b>保険給付</b>です: 加入者がかかった医療費のうち保険者の負担分で、¥{0}百万です。', num(MF_OUT[0][1])), run: function (a) {
        side(a, 'hic1m-side', '保険給付', ['レセプトを通じて毎月支払われます。', '患者が自己負担を払い、残りを保険者が払います。']);
        var on = mfBars(a, 1, MF_OUT[0][1]); mfLeg(a, 1, MF_OUT[0][1], 0);
        paint(a, MF_ALL, 'hic1m-soc hic1m-calc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
      }, wait: 3800 },
      { line: mfAt('- 高齢者医療を支える拠出金'), say: f('次は<b>高齢者医療への拠出金</b>: ¥{0}百万、保険料収入の<b>{1}%</b>で、自分の加入者には届かないお金です。', num(MF_OUT[1][1]), MF_ELD), run: function (a) {
        side(a, 'hic1m-side', '高齢者を支える', ['後期高齢者医療の財源は約<b>半分が公費</b>、約4割が若い世代の制度、約1割が本人の保険料です。', '65〜74歳の医療費も制度間で分担します。']);
        var on = mfBars(a, 2, MF_OUT[0][1]); mfLeg(a, 2, MF_OUT[0][1], 1);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-eld hic1m-side ' + on);
      }, wait: 4200 },
      { line: mfAt('- 保健事業(健診、相談)と事務費'), say: '小さな項目: 健診や生活習慣の相談などの<b>保健事業</b>と、組合の運営費です。', run: function (a) {
        side(a, 'hic1m-side', '予防と事務費', ['保険者は40〜74歳の加入者に特定健診を行う義務があります。', '予防は保険者が直接動かせる唯一のてこです。']);
        var on = mfBars(a, 4, MF_OUT[0][1]); mfLeg(a, 4, MF_OUT[0][1], 2);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
      }, wait: 3800 },
      { line: mfAt('# 営利ではない', '- 目標は利益ではなく、年度の収支の均衡'), say: f('支出は¥{0}百万、収入は¥{1}百万: わずかな黒字<b>¥{2}百万</b>です。目標は利益ではなく均衡です。', num(MF_SPEND), num(MF_INC), num(MF_BAL)), run: function (a) {
        side(a, 'hic1m-side', '収支', [f('黒字: ¥{0}百万(収入の{1}%)。', MF_BAL, Math.round(1000 * MF_BAL / MF_INC) / 10), '黒字は積立金か料率引き下げに回ります。', '株主はいません。']);
        var on = mfBars(a, 4, MF_OUT[0][1]); mfLeg(a, 4, MF_OUT[0][1], -1);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
      }, wait: 4000 },
      { line: mfAt('- 費用が給与より速く伸びる: 料率が上がる'), say: f('保険給付がわずか<b>5%</b>増えて¥{0}百万になると、年度は¥{1}百万の赤字です。よくある対応は保険料率の引き上げです。', num(MF_BEN2), num(-MF_BAL2)), run: function (a) {
        side(a, 'hic1m-side', '圧力の下で', ['高齢化で保険給付も高齢者への拠出も増えます。', '費用の高い健保組合の中には解散し、社員が協会けんぽに移ったところもあります。']);
        var on = mfBars(a, 4, MF_BEN2); mfLeg(a, 4, MF_BEN2, 0);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
        a.flash('hic1m-o0');
      }, wait: 4000 },
      { line: mfAt('# まとめ', '- 公的な保険者は保険料と医療・支援のバランスを取る'), say: '公的な保険者は<b>バランスを取る仕組み</b>です: 保険料が入り、医療、高齢者支援、予防に出ていきます。', run: function (a) {
        side(a, 'hic1m-side', '覚えておくこと', ['3つの財源: 保険料、税金、自己負担。', '大きな支出は保険給付と高齢者への拠出。', '利益ではなく均衡。']);
        var on = mfBars(a, 4, MF_OUT[0][1]); mfLeg(a, 4, MF_OUT[0][1], -1);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-side hic1m-moral ' + on);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Co-payments and the high-cost cap ======================= */
  var cpCode = [
    '# 窓口で誰がいくら払うか(2026年時点)',
    '- 小学校入学前: 2割',
    '- 就学後から69歳: 3割',
    '- 70〜74歳: 2割(現役並み所得は3割)',
    '- 75歳以上: 1割(所得により2割か3割)',
    '- 多くの市町村が子どもの負担も助成',
    '',
    '# 高額療養費',
    '- 1人が払う額の月ごとの上限。年齢と所得で決まる',
    '- 70歳未満の中間区分(2025年の表): ¥80,100 +(総額 − ¥267,000)× 1%',
    '- 12か月で4回目の上限到達から、上限は¥44,400に下がる',
    '',
    '# 1か月の入院(架空)',
    '- 総額¥800,000; 3割なら¥240,000',
    '- 上限¥85,430、残り¥154,570は保険者が追加で払う',
    '',
    '# 窓口で',
    '- マイナンバーカード(または限度額適用認定証)で上限額だけ払う',
    '- 対象外: 食事、差額ベッド代、保険外の診療',
    '',
    '# まとめ',
    '- 割合が負担を決め、上限が最悪の月を抑える'
  ];
  var cpAt = finder('copay', cpCode);
  /* [rate %, age label, tone] */
  var CP_AGE = [[20, '就学前', 'green'], [30, '就学後〜69歳', 'blue'], [20, '70〜74歳', 'purple'], [10, '75歳以上', 'amber']];
  var CP = { total: 800000, rate: 30, base: 80100, thr: 267000, many: 44400 };
  var CP_30 = CP.total * CP.rate / 100;
  var CP_CAP = CP.base + (CP.total - CP.thr) / 100;
  var CP_HC = CP_30 - CP_CAP;
  var CP_INS = CP.total - CP_30;
  if (CP_30 !== 240000 || CP_CAP !== 85430 || CP_HC !== 154570 || CP_INS !== 560000 || CP_INS + CP_HC + CP_CAP !== CP.total) throw new Error('copay: data');
  var CP_SC = 470 / CP.total;
  var CP_S = ids('hic1c-s', 4), CP_X = ['hic1c-x0', 'hic1c-x2', 'hic1c-x3'];
  var CP_BARS = ['hic1c-bi', 'hic1c-bp', 'hic1c-bh'];
  var CP_ALL = CP_S.concat(CP_X, CP_BARS, ['hic1c-who', 'hic1c-cap', 'hic1c-l0', 'hic1c-l1', 'hic1c-l2', 'hic1c-bt', 'hic1c-desk', 'hic1c-side', 'hic1c-moral']);
  /* the cost bar: insurer 70%, then patient (all 30%, or cap + high-cost benefit) */
  var cpBar = function (a, capped) {
    var wi = Math.round(CP_INS * CP_SC), wp = Math.round((capped ? CP_CAP : CP_30) * CP_SC), wh = Math.round(CP_HC * CP_SC);
    a.css('hic1c-bi', 'width', wi + 'px'); a.move('hic1c-bi', 30, 214);
    a.css('hic1c-bh', 'width', wh + 'px'); a.move('hic1c-bh', 30 + wi, 214);
    a.css('hic1c-bp', 'width', wp + 'px'); a.move('hic1c-bp', 30 + wi + (capped ? wh : 0), 214);
    a.text('hic1c-l0', fld('保険者(7割)', yen(CP_INS)));
    a.text('hic1c-l1', capped ? fld('高額療養費', yen(CP_HC)) : '');
    a.text('hic1c-l2', fld(capped ? '患者負担(上限)' : '患者(3割)', yen(capped ? CP_CAP : CP_30)));
  };
  S.push({
    level: 'core', id: 'hik-copay', title: '自己負担と高額療養費', pillar: '患者', file: 'copay.md',
    tag: '患者は年齢と所得に応じて<b>1〜3割</b>を払い、<b>月の上限</b>が大きな請求で誰かが破綻するのを防ぎます。',
    code: cpCode.join('\n'),
    html:
      CP_AGE.map(function (c, k) {
        return node(CP_S[k], 30 + k * 120, 50, 110, 84, c[2], '<span class="hic1-big">' + c[0] + '%</span><small>' + c[1] + '</small>');
      }).join('') +
      tag('hic1c-x0', 30, 150, 110, 'green', '多くの市町村が助成') +
      tag('hic1c-x2', 270, 150, 110, 'purple', '現役並み所得は3割') +
      tag('hic1c-x3', 390, 150, 110, 'amber', '所得により2割か3割') +
      card('hic1c-who', 30, 30, 200, 'blue', '<div class="hic1-who">🧑‍💼</div>' + hd('田中葵さん、45歳') + '<small class="hic1-cap">' + '所得は中間区分 · 5月に10日入院' + '</small>') +
      card('hic1c-cap', 250, 30, 250, 'purple', hd('月の上限(中間区分、70歳未満)') +
        '<small class="hic1-cap">' + '¥80,100 + (¥800,000 − ¥267,000) × 1%' + '</small>' + fld('上限', yen(CP_CAP))) +
      I('hic1c-bt', 30, 190, f('この月の総額: {0}', yen(CP.total)), { w: 470, cls: 'hic1-cap hidden' }) +
      I('hic1c-bi', 30, 214, '保険者', { w: 329, h: 36, cls: 'hic1-bar blue hidden' }) +
      I('hic1c-bh', 359, 214, '', { w: 91, h: 36, cls: 'hic1-bar purple hidden' }) +
      I('hic1c-bp', 359, 214, '', { w: 141, h: 36, cls: 'hic1-bar red hidden' }) +
      I('hic1c-l0', 30, 262, '', { w: 230, cls: 'hic1-bl blue hidden' }) +
      I('hic1c-l1', 270, 262, '', { w: 230, cls: 'hic1-bl purple hidden' }) +
      I('hic1c-l2', 270, 300, '', { w: 230, cls: 'hic1-bl red hidden' }) +
      card('hic1c-desk', 30, 300, 230, 'green', '') +
      sidebox('hic1c-side') +
      moral('hic1c-moral', '割合が負担を決め、上限が最悪の月を抑える'),
    steps: [
      { line: cpAt('# 窓口で誰がいくら払うか(2026年時点)', '- 就学後から69歳: 3割'), say: '窓口では、多くの大人は費用の<b>3割</b>を払い、残りの7割は保険者が払います。', run: function (a) {
        side(a, 'hic1c-side', '自己負担', ['一部負担金や窓口負担と呼ばれます。', '割合は法律で決まり、どの保険者でも同じです。', '医療機関は残りを保険者に請求します。']);
        paint(a, CP_ALL, 'hic1c-s1 hic1c-side'); mark(a, CP_S, 'hic1c-s1', 'hic1-hl');
      }, wait: 3400 },
      { line: cpAt('- 小学校入学前: 2割', '- 70〜74歳: 2割(現役並み所得は3割)', '- 75歳以上: 1割(所得により2割か3割)'), say: '小さな子どもは<b>2割</b>、70〜74歳は<b>2割</b>、75歳以上は<b>1割</b>を払います。', run: function (a) {
        side(a, 'hic1c-side', '年齢別', ['子どもは小学校入学まで2割。', '高齢者は医療を多く使うため、70歳から割合が下がります。']);
        paint(a, CP_ALL, CP_S.join(' ') + ' hic1c-side'); mark(a, CP_S, CP_S.join(' '), 'hic1-hl');
      }, wait: 3600 },
      { line: cpAt('- 70〜74歳: 2割(現役並み所得は3割)', '- 75歳以上: 1割(所得により2割か3割)', '- 多くの市町村が子どもの負担も助成'), say: '所得の高い高齢者はより多く(<b>2割か3割</b>)払い、多くの市町村は子どもの負担を肩代わりします。', run: function (a) {
        side(a, 'hic1c-side', '所得別', ['70歳以上で現役並みの所得: 3割。', '2022年10月から、75歳以上の一部は2割。', '子ども医療費助成は市町村ごとに異なります。']);
        paint(a, CP_ALL, CP_S.join(' ') + ' ' + CP_X.join(' ') + ' hic1c-side'); mark(a, CP_S, '', 'hic1-hl');
      }, wait: 4000 },
      { line: cpAt('# 1か月の入院(架空)', '- 総額¥800,000; 3割なら¥240,000'), say: f('田中葵さん(45歳)が10日間入院します。この月の費用は{0}、3割なら<b>{1}</b>を払うことになります。', yen(CP.total), yen(CP_30)), run: function (a) {
        side(a, 'hic1c-side', '大きな月', ['手術と入院はすぐに高額になります。', f('{0}は多くの世帯にとって大金です。', yen(CP_30)), 'ここで上限が効きます。']);
        cpBar(a, false);
        paint(a, CP_ALL, 'hic1c-who hic1c-bt hic1c-bi hic1c-bp hic1c-l0 hic1c-l2 hic1c-side');
      }, wait: 4000 },
      { line: cpAt('# 高額療養費', '- 1人が払う額の月ごとの上限。年齢と所得で決まる'), say: '<b>高額療養費</b>は、1人が暦月に払う額に、年齢と所得に応じた上限を設けます。', run: function (a) {
        side(a, 'hic1c-side', '高額療養費', ['1人・1か月・医療機関ごとに数えます(合算のルールあり)。', '所得が低いほど上限も低い。', 'すべての公的制度にあります。']);
        cpBar(a, false);
        paint(a, CP_ALL, 'hic1c-who hic1c-bt hic1c-bi hic1c-bp hic1c-l0 hic1c-l2 hic1c-side');
      }, wait: 3800 },
      { line: cpAt('- 70歳未満の中間区分(2025年の表): ¥80,100 +(総額 − ¥267,000)× 1%'), say: f('彼女の所得区分では、上限は¥80,100に¥267,000を超える部分の1%を足した額: <b>{0}</b>です。', yen(CP_CAP)), run: function (a) {
        side(a, 'hic1c-side', '計算式', ['中間区分: 年収およそ¥370万〜¥770万。', '上限の大部分は固定部分で、1%部分はゆっくり増えます。', '上限は2026年から見直し中: 最新の表を確認してください。']);
        cpBar(a, false);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bp hic1c-l0 hic1c-l2 hic1c-side');
      }, wait: 4200 },
      { line: cpAt('- 上限¥85,430、残り¥154,570は保険者が追加で払う'), say: f('彼女は<b>{0}</b>を払い、保険者が<b>{1}</b>を追加で払います。負担割合は3割から約{2}%に下がります。', yen(CP_CAP), yen(CP_HC), Math.round(100 * CP_CAP / CP.total)), run: function (a) {
        side(a, 'hic1c-side', '給付', [f('高額療養費: {0}。', yen(CP_HC)), '保険者が7割に加えて負担します。', '大きな請求こそ保険の役目です。']);
        cpBar(a, true);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bh hic1c-bp hic1c-l0 hic1c-l1 hic1c-l2 hic1c-side');
      }, wait: 4000 },
      { line: cpAt('- 12か月で4回目の上限到達から、上限は¥44,400に下がる'), say: f('再び治療が必要で上限に何度も達すると、12か月で<b>4回目の上限到達</b>から上限は{0}に下がります。', yen(CP.many)), run: function (a) {
        side(a, 'hic1c-side', '長い病気', ['多数回該当と呼ばれます。', 'がん治療など、長い治療の人を守ります。', f('約{1}ではなく月{0}。', yen(CP.many), yen(CP_CAP))]);
        cpBar(a, true);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bh hic1c-bp hic1c-l0 hic1c-l1 hic1c-l2 hic1c-side');
      }, wait: 4000 },
      { line: cpAt('# 窓口で', '- マイナンバーカード(または限度額適用認定証)で上限額だけ払う', '- 対象外: 食事、差額ベッド代、保険外の診療'), say: '<b>マイナンバーカード</b>があれば病院は所得区分が分かり、上限額だけを請求します。食事や個室代は<b>対象外</b>です。', run: function (a) {
        a.text('hic1c-desk', hd('病院の窓口で') + fld('支払額', yen(CP_CAP)) + fld('食事・個室代は別', '上限なし'));
        side(a, 'hic1c-side', '大きな立て替えなし', ['ないと3割を払い、後で残りを請求することに。', '限度額適用認定証でも同じことができます。']);
        cpBar(a, true);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bh hic1c-bp hic1c-l0 hic1c-l1 hic1c-desk hic1c-side');
      }, wait: 4200 },
      { line: cpAt('# まとめ', '- 割合が負担を決め、上限が最悪の月を抑える'), say: '患者の支払いは2つの数字で説明できます: 年齢と所得による<b>割合</b>と、<b>月の上限</b>です。', run: function (a) {
        side(a, 'hic1c-side', '覚えておくこと', ['窓口で1割、2割、3割。', '1人ごとの月の上限。', '大きな請求は保険者が負担。']);
        cpBar(a, true);
        paint(a, CP_ALL, CP_S.join(' ') + ' hic1c-side hic1c-moral'); mark(a, CP_S, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-kaiho': {
      facts: [
        ['国民皆保険', '国民皆保険: すべての住民が公的制度に加入する義務(1961年から)。'],
        ['被保険者 / 被扶養者', '被保険者 / 被扶養者。被扶養者は被用者保険にだけあり、自分の保険料は払いません。'],
        ['健康保険組合', '大企業や業界団体が設立する健康保険組合。'],
        ['協会けんぽ', '全国健康保険協会: 健保組合のない会社の社員のための全国で1つの保険者。料率は都道府県ごと。'],
        ['共済組合', '国家・地方公務員や私立学校の教職員などの共済組合。'],
        ['国民健康保険', '被用者保険に入らない75歳未満の人の国民健康保険。市町村と都道府県が運営。'],
        ['後期高齢者医療制度', '75歳以上の全員(と障害のある65〜74歳の一部)のための制度。各都道府県の市町村の広域連合が運営。']
      ],
      pitfalls: [
        '「国」が1つの保険者だと考える: 保険者は何千もあり、請求は正しい保険者に届く必要があります。',
        '転職で古い資格が同じ日に終わることを忘れる: その後の医療を古い保険者に請求してはいけません。',
        '国保に被扶養者がいると思い込む: 世帯の一人ひとりが被保険者で、世帯が保険料を払います。'
      ],
      uses: [
        '医療機関の受付は、受診日に患者を保障している保険者を確認します。',
        '人事部門が新入社員を自社の健保組合か協会けんぽに加入させ、退職者の資格を喪失させる。',
        'システムベンダーはすべての請求に保険者番号と被保険者番号を持たせる。'
      ],
      interview: [
        { q: '40歳のフリーランスのデザイナーと10歳の息子は、どの公的制度に入りますか?', a: '2人とも住んでいる市町村の国民健康保険です。国保には被扶養者がないので、息子も同じ世帯の被保険者で、世帯が保険料を払います。' },
        { q: '転職はなぜ請求にとってそれほど重要なのですか?', a: '資格は変更日に新しい保険者に移ります。古い保険者に送った請求は返戻され、支払いが遅れ、手戻りが増えます。' }
      ]
    },
    'hik-money-flow': {
      facts: [
        ['国民医療費', '国民医療費: 保険診療の年間総額。厚生労働省が公表。'],
        ['保険料 / 公費 / 患者負担', '保険料、公費(税金)、患者負担: 3つの財源で、おおよそ50 / 38 / 12%。'],
        ['標準報酬月額', '標準報酬月額: 給与を等級に分けたもので、被用者保険の保険料の基礎。'],
        ['後期高齢者支援金', '若い世代の制度が後期高齢者医療制度に払う支援金。'],
        ['前期高齢者納付金', '65〜74歳の医療費を制度間で公平に分担するための納付金。'],
        ['特定健診・特定保健指導', '保険者が40〜74歳の加入者に行う義務がある特定健診と特定保健指導。']
      ],
      pitfalls: [
        '健保組合を会社のように読む: 黒字は料率引き下げか積立金に回り、利益目標はありません。',
        '高齢者への拠出を無視する: 多くの組合で保険料収入の大きな割合を占め、自分では動かせません。',
        '全国の割合(保険料、税金、患者)と1つの保険者の予算を混同する。'
      ],
      uses: [
        '組合会が保険給付と高齢者への拠出の見通しから翌年の料率を決める。',
        'コンサルタントが加入者の高齢化が組合の収支に与える影響をモデル化する。',
        '保険者が保健事業を将来の保険給付への効果で評価する。'
      ],
      interview: [
        { q: '給与は横ばいなのに組合の保険給付が5%増えました。どうなりますか?', a: '収入が横ばいで支出が増えるので、黒字が赤字に変わります。組合は積立金を取り崩し、通常は保険料率を上げます。この状況で解散し、加入者が協会けんぽに移った組合もあります。' },
        { q: '組合はなぜ健診にお金を使うのですか?', a: '40〜74歳の加入者に対して義務であり、重い病気を防げば将来の保険給付が減るからです。保険者が直接動かせる唯一の費用のてこです。' }
      ]
    },
    'hik-copay': {
      facts: [
        ['一部負担金', '窓口の自己負担: 年齢と所得により1割、2割、3割。'],
        ['高額療養費', '高額療養費: 年齢と所得で決まる1人ごとの月の上限。'],
        ['限度額適用認定証', '限度額適用認定証: 病院が上限額だけを請求できるようにするもの。マイナンバーカードでも同じことができます。'],
        ['多数回該当', '12か月で4回目の上限到達から、より低い上限が適用されます。'],
        ['世帯合算', '同じ保険者の世帯の支払いを合算して上限に達すること(70歳未満は1件ごとの下限あり)。'],
        ['子ども医療費助成', '子どもの自己負担の全部か一部を市町村が助成する制度。ルールは市町村ごとに異なります。']
      ],
      pitfalls: [
        '上限の計算式を永久のものとして示す: 政府は上限を見直しているので、最新の厚生労働省の表を確認します。',
        '食事、差額ベッド代、保険外の診療を上限に含める: これらは対象外です。',
        '上限を年単位と考える: 暦月単位なので、5月25日から6月5日の入院は2か月になります。'
      ],
      uses: [
        '病院の会計担当が退院時に患者の資格データから正しい上限を適用する。',
        '保険者は高額療養費を直接払うか、3割を全額払った加入者に払い戻す。',
        '民間保険会社は上限で払われない部分に合わせて商品を設計する。'
      ],
      interview: [
        { q: '中間区分の45歳の人の1か月の医療費が¥800,000でした。いくら払いますか?', a: '¥80,100 +(¥800,000 − ¥267,000)× 1% = ¥85,430。保険者は7割(¥560,000)に加えて高額療養費(¥154,570)を払います。' },
        { q: '2か月にまたがる入院はなぜ患者の負担が大きくなるのですか?', a: '上限は暦月ごとに適用されるので、月ごとに上限があります。1回の入院が2か月に分かれると、上限に2回達することがあります。' }
      ]
    }
  });
})();
