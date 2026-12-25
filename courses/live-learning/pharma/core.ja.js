/* Pharmaceuticals track — Foundations lessons (level 'core').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items; wires() draws exactly the
 * listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Rules described as of 2026. General education, not legal or medical advice.
 * CSS: core.css (every class and id prefixed tpharma-c-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-c-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Year {0} of {1}', 3, 12): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('pharma ' + name + ': note line not found: ' + arguments[k]);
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
  var side = function (k, y) { return I($(k), 470, y || 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t) { return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden' }); };
  var chip = function (k, x, y, w, h, t, c) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'chip ' + (c || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: P + 'cap hidden' }); };
  var tag = function (k, x, y, w, t, c) { return I($(k), x, y, t, { w: w, cls: P + 'tag ' + (c || 'gray') + ' hidden' }); };
  var bar = function (k, x, y, w, h, t, c, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: P + 'bar ' + (c || 'gray') + (out ? ' ' + P + 'out' : '') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. How a drug company makes money ======================= */
  var mnCode = [
    '# 製薬会社のもうけ方',
    '新薬メーカーが薬を発明し、特許のもとで販売する',
    '価格で、長年の研究と多くの失敗を回収する',
    '',
    '# 誰が払うのか',
    '- 患者は医師と薬局を通じて薬を受け取る',
    '- 価格の大半は保険者と政府が払う',
    '- 日本：国の価格リスト（薬価基準）がすべての価格を決める',
    '',
    '# ホシ製薬の 1 年（架空）',
    '売上 6,000 億円：売上原価 25%、研究開発 20%、販管費 30%',
    '営業利益 1,500 億円（25%）',
    '',
    '# 独占期間、そして崖',
    '- 特許は出願から 20 年',
    '- 早く出願するので、市場での独占はおよそ 10 年が多い',
    '- 延長で最大 5 年加えられる',
    '- 切れると後発品が参入し、売上は急減する',
    '',
    '# 後発品とバイオシミラー',
    '- 後発品：有効成分が同じで、生物学的同等性を示したもの',
    '- バイオシミラー：バイオ医薬品に非常によく似たコピー',
    '',
    '# まとめ',
    'イノベーションの対価は、短い独占期間で回収される'
  ];
  var mnAt = finder('ph-money', mnCode);
  /* Hoshi Pharma, one year, ¥ billion: [label, value, tone] */
  var MN_REV = 600;
  var MN_PL = [['売上原価', 150, 'gray'], ['研究開発', 120, 'purple'], ['販売・管理', 180, 'amber'], ['利益', 150, 'green']];
  var MN_PCT = MN_PL.map(function (r) { return Math.round(100 * r[1] / MN_REV); });
  /* patent timeline, years from filing */
  var MN_FILE = 0, MN_APPROVE = 11, MN_EXPIRE = 20, MN_PTE = 5, MN_EXCL = MN_EXPIRE - MN_APPROVE;
  /* sales of the top product HP-101 by year, ¥ billion (generics enter after year 4) */
  var MN_SALES = [150, 200, 240, 240, 96, 48], MN_LOE = 4;
  var MN_DROP = Math.round(100 * (MN_SALES[3] - MN_SALES[5]) / MN_SALES[3]);
  if (sum(MN_PL.map(function (r) { return r[1]; })) !== MN_REV || MN_PCT.join() !== '25,20,30,25' || MN_EXCL !== 9 ||
    MN_DROP !== 80 || MN_SALES.length !== 6) throw new Error('ph-money: data');
  var MN_SEGW = 420, MN_PX = MN_SEGW / MN_REV;
  var MN_SX = []; MN_PL.reduce(function (x, r) { MN_SX.push(x); return x + r[1] * MN_PX; }, 20);
  var MN_YX = function (y) { return 30 + 16 * y; };
  var MN_BAR_H = function (v) { return Math.round(v * 0.62); };
  var MN_ALL = ['co', 'doc', 'ins', 'pt', 'nhi', 'plh', 'plt', 'rd', 'op', 'tdev', 'texc', 'text', 'm0', 'm1', 'm2', 'tcap',
    'ch', 'loe', 'gen', 'bio', 'side', 'moral'].concat(keys('s', 4), keys('b', 6), keys('y', 6));
  var MN_W = ['w0', 'w1', 'w2'];
  var MN_FLOW = ['co', 'doc', 'ins', 'pt', 'side'];
  var MN_PLS = ['plh', 'plt', 'side'].concat(keys('s', 4));
  var MN_TL = ['tdev', 'texc', 'm0', 'm1', 'm2', 'tcap', 'side'];
  S.push({
    level: 'core', id: 'ph-money', title: '製薬会社のもうけ方', pillar: 'ビジネス', file: 'money.md',
    tag: '新薬は<b>特許に守られた短い期間</b>で稼ぎ、そのあと後発品がやって来ます。',
    code: mnCode.join('\n'),
    html: svg(wire($('w0'), 'M 200 112 L 120 170', {}) + wire($('w1'), 'M 120 232 L 190 290', {}) + wire($('w2'), 'M 350 170 L 280 112', {})) +
      node('co', 140, 50, 180, 62, 'ホシ製薬', '新薬メーカー · 薬を発明', 'purple') +
      node('doc', 20, 170, 170, 62, '医師と薬局', '処方と調剤', 'blue') +
      node('ins', 280, 170, 170, 62, '保険者 / 政府', '価格の大半を支払う', 'amber') +
      node('pt', 140, 290, 180, 62, '患者', '服用し、自己負担を払う', 'green') +
      card('nhi', 20, 40, 430, hd('日本 · 薬価基準') +
        li('政府が<b>保険で払われるすべての薬の価格</b>を決めます。') +
        li('病院と薬局には、その薬価で支払われます。') +
        li('薬価は定期的に改定され、たいてい下がります。'), 'amber') +
      cap('plh', 20, 56, 430, 'ホシ製薬 · 1 年間（十億円、架空）') +
      tag('plt', 20, 96, 420, f('売上 {0}0 億円', MN_REV), 'blue') +
      MN_PL.map(function (r, k) {
        return seg('s' + k, MN_SX[k], 140, r[1] * MN_PX, 64, r[0], num(r[1]), r[2]);
      }).join('') +
      tag('rd', 20, 226, 420, f('研究開発 {0}0 億円 = 売上の {1}%：あらゆる業界で最高水準', MN_PL[1][1], MN_PCT[1]), 'purple') +
      tag('op', 20, 276, 420, f('営業利益 {0}0 億円 = 売上の {1}%', MN_PL[3][1], MN_PCT[3]), 'green') +
      cap('tcap', 20, 70, 430, '1 つの特許の一生（出願からの年数）') +
      seg('tdev', MN_YX(MN_FILE), 130, MN_YX(MN_APPROVE) - MN_YX(MN_FILE), 50, '研究と治験', f('{0} 年', MN_APPROVE), 'blue') +
      seg('texc', MN_YX(MN_APPROVE), 130, MN_YX(MN_EXPIRE) - MN_YX(MN_APPROVE), 50, '販売期間', f('{0} 年', MN_EXCL), 'green') +
      seg('text', MN_YX(MN_EXPIRE), 130, MN_YX(MN_EXPIRE + MN_PTE) - MN_YX(MN_EXPIRE), 50, '延長', f('≤ {0} 年', MN_PTE), 'amber') +
      tag('m0', 10, 200, 130, f('出願 · {0} 年目', MN_FILE), 'gray') +
      tag('m1', 150, 200, 130, f('承認 · {0} 年目', MN_APPROVE), 'blue') +
      tag('m2', 290, 200, 140, f('満了 · {0} 年目', MN_EXPIRE), 'red') +
      cap('ch', 20, 50, 430, 'HP-101 の年別売上（十億円、架空）') +
      MN_SALES.map(function (v, k) {
        var h = MN_BAR_H(v);
        return I($('b' + k), 40 + k * 66, 330 - h, '<span>' + v + '</span>', { w: 46, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px',
          cls: P + 'bar ' + (k < MN_LOE ? 'purple' : 'red') + ' hidden' }) +
          cap('y' + k, 30 + k * 66, 338, 66, f('{0} 年目', k + 1));
      }).join('') +
      tag('loe', 270, 96, 170, '後発品が参入', 'red') +
      card('gen', 20, 40, 430, hd('後発医薬品（ジェネリック）') +
        li('有効成分、含量、剤形が先発品と同じ。') +
        li('大規模な治験をやり直さず、<b>生物学的同等性</b>を示して承認されます。') +
        li('そのため、ずっと安い価格で販売できます。'), 'blue') +
      card('bio', 20, 222, 430, hd('バイオシミラー') +
        li('<b>バイオ医薬品</b>（生きた細胞で作る薬）のコピー。') +
        li('非常に似ているが同一ではない：後発品より多くの試験が必要です。'), 'purple') +
      side('side') +
      moral('moral', 'イノベーションの対価は、短い独占期間で回収される'),
    steps: [
      { line: mnAt('# 製薬会社のもうけ方', '新薬メーカーが薬を発明し、特許のもとで販売する', '価格で、長年の研究と多くの失敗を回収する'), say: '<b>新薬メーカー</b>は薬を発明し、特許のもとで販売します。価格で、失敗した多くのプロジェクトも含めた<b>長年の研究</b>を回収しなければなりません。', run: function (a) {
        a.text($('side'), hd('2 種類の会社') + li('<b>新薬メーカー</b>（新薬メーカー）：新薬を発明し、研究に多額を投じる。') +
          li('<b>後発品メーカー</b>（後発品メーカー）：特許が切れた薬を安い価格でコピーする。'));
        paint(a, MN_ALL, ['co', 'side']); wires(a, MN_W, []);
        a.flash($('co'));
      }, wait: 3800 },
      { line: mnAt('# 誰が払うのか', '- 患者は医師と薬局を通じて薬を受け取る', '- 価格の大半は保険者と政府が払う'), say: '薬を飲むのは患者ですが、<b>選ぶのは医師</b>、<b>価格の大半を払うのは保険者</b>です。決める人、使う人、払う人が別々です。', run: function (a) {
        a.text($('side'), hd('誰が決め、誰が払うか') + li('<b>医師</b>：処方する。薬局が調剤する。') +
          li('<b>患者</b>：薬を飲み、自己負担を払う。') + li('<b>保険者 / 政府</b>：残りを払うので、価格を下げようとする。'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, MN_W);
        a.send($('co'), $('doc'), '薬');
        a.later(700, function () { a.send($('ins'), $('co'), '支払い'); });
      }, wait: 3800 },
      { line: mnAt('- 日本：国の価格リスト（薬価基準）がすべての価格を決める'), say: '日本では、保険で払われるすべての薬に政府が<b>1 つの価格</b>を決めます：薬価です。会社が自由に価格を決めることはできません。', run: function (a) {
        a.text($('side'), hd('なぜ重要か') + li('売上 = <b>数量 × 薬価</b>。薬価は国が決めます。') +
          li('定期的な引き下げで、数量が同じでも売上は減ります。') +
          li('詳しくは日本市場のレッスンで。'));
        paint(a, MN_ALL, ['nhi', 'side']); wires(a, MN_W, []);
      }, wait: 3800 },
      { line: mnAt('# ホシ製薬の 1 年（架空）', '売上 6,000 億円：売上原価 25%、研究開発 20%、販管費 30%'), say: f('ホシ製薬の売上は年 {0}0 億円。薬を作るコストは {1}% だけで、<b>研究開発が {2}%</b>、販売・管理が {3}% を占めます。', MN_REV, MN_PCT[0], MN_PCT[1], MN_PCT[2]), run: function (a) {
        a.text($('side'), hd('お金の行き先') + li('<b>売上原価</b>：製品の製造と包装。') +
          li('<b>研究開発</b>：創薬と治験。') + li('<b>販管費</b>：販売費及び一般管理費。MR や医学チームなど。'));
        paint(a, MN_ALL, MN_PLS); wires(a, MN_W, []);
      }, wait: 4000 },
      { line: mnAt('営業利益 1,500 億円（25%）'), say: f('残る営業利益は <b>{0}%</b> で、多くの業界より高い水準です。その大半は<b>まだ特許のある薬</b>が稼いでいます。', MN_PCT[3]), run: function (a) {
        a.text($('side'), hd('高い利益率、高いリスク') + li('利益率が高いのは、薬が守られている<b>間</b>だけ。') +
          li('少数の主力製品が売上の大きな部分を占めることが多い。') +
          li('そのため、1 つの特許切れが会社全体に響きます。'));
        paint(a, MN_ALL, MN_PLS.concat(['rd', 'op'])); wires(a, MN_W, []);
        a.flash($('s3'));
      }, wait: 4000 },
      { line: mnAt('# 独占期間、そして崖', '- 特許は出願から 20 年', '- 早く出願するので、市場での独占はおよそ 10 年が多い'), say: f('特許は<b>出願から 20 年</b>ですが、出願は創薬の段階です。この例では承認が {0} 年目なので、販売できるのは<b>あと {1} 年</b>だけです。', MN_APPROVE, MN_EXCL), run: function (a) {
        a.text($('side'), hd('期間が短い理由') + li('ライバルより先に、早く出願する。') +
          li('その後の治験と審査で、特許期間の半分を使う。') +
          li('販売できる年数こそが研究開発費を回収します。'));
        paint(a, MN_ALL, MN_TL); wires(a, MN_W, []);
        a.flash($('texc'));
      }, wait: 4200 },
      { line: mnAt('- 延長で最大 5 年加えられる'), say: f('治験で特許期間が削られるため、日本、米国、EU では最長 {0} 年の<b>特許期間延長</b>が認められます。別のデータ保護も後発品の参入を遅らせます。', MN_PTE), run: function (a) {
        a.text($('side'), hd('追加の保護') + li('<b>特許期間延長</b>：審査で失った期間に対し、最長 5 年。') +
          li('日本：<b>再審査期間</b>（再審査期間、新有効成分では 8 年が多い）の間は後発品を承認できません。') +
          li('2026 年時点のルール。細部は国ごとに違います。'));
        paint(a, MN_ALL, MN_TL.concat(['text'])); wires(a, MN_W, []);
        a.flash($('text'));
      }, wait: 4400 },
      { line: mnAt('- 切れると後発品が参入し、売上は急減する'), say: f('独占期間が終わると、後発品がずっと安い価格で参入します。HP-101 は 2 年で {0}0 億円から {1}0 億円へ：<b>−{2}%</b>。これが<b>パテントクリフ</b>です。', MN_SALES[3], MN_SALES[5], MN_DROP), run: function (a) {
        a.text($('side'), hd('パテントクリフ') + li('支払側と薬局は安い後発品に切り替えます。') +
          li('新薬メーカーは崖の前に<b>新薬</b>を発売しなければなりません。') +
          li('だからパイプラインがとても重要なのです。'));
        paint(a, MN_ALL, ['ch', 'loe', 'side'].concat(keys('b', 6), keys('y', 6))); wires(a, MN_W, []);
        a.flash($('b4'));
      }, wait: 4200 },
      { line: mnAt('# 後発品とバイオシミラー', '- 後発品：有効成分が同じで、生物学的同等性を示したもの', '- バイオシミラー：バイオ医薬品に非常によく似たコピー', '# まとめ', 'イノベーションの対価は、短い独占期間で回収される'), say: '<b>後発品</b>は体内で同じように働くことを示し、<b>バイオシミラー</b>はバイオ医薬品をコピーしてより多くの証拠が必要です。どちらも独占期間の後に価格を下げます。', run: function (a) {
        a.text($('side'), hd('2 つのビジネスモデル') + li('<b>新薬メーカー</b>：高リスク、高価格、短い期間。') +
          li('<b>後発品メーカー</b>：低リスク、低価格、大量生産と厳しいコスト管理。') +
          li('価格が下がると多くの患者が助かります。'));
        paint(a, MN_ALL, ['gen', 'bio', 'side', 'moral']); wires(a, MN_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The drug pipeline ======================= */
  var plCode = [
    '# 医薬品のパイプライン',
    'アイデアから棚に並ぶ薬まで、7 つの段階',
    '',
    '# 創薬（約 4 年）',
    '標的 → ヒット → リード → 候補分子 1 つ',
    '',
    '# 非臨床（約 1 年）',
    'GLP のもとで行うラボと動物の安全性試験',
    'その後、ヒトへの初回投与の前に規制当局へ届け出る',
    '',
    '# 治験',
    '- 第 I 相：数十人。安全か、用量は？',
    '- 第 II 相：数百人の患者。効くか？',
    '- 第 III 相：数千人の患者。効果を確かめる',
    '',
    '# 審査（約 1 年）',
    'CTD 形式の申請資料を PMDA、FDA、EMA に提出',
    '',
    '# 製造販売後',
    '販売を続ける限り、安全性の監視と新しい試験',
    '',
    '# まとめ',
    'この例では、アイデアから患者まで約 12 年'
  ];
  var plAt = finder('ph-pipeline', plCode);
  /* [stage, typical years, tone]; post-marketing has no end */
  var PL_ST = [['創薬', 4, 'purple'], ['非臨床', 1, 'purple'], ['第 I 相', 1, 'blue'], ['第 II 相', 2, 'blue'],
    ['第 III 相', 3, 'blue'], ['審査', 1, 'amber'], ['市販後', 0, 'green']];
  var PL_TOTAL = sum(PL_ST.map(function (s) { return s[1]; }));
  /* people in each trial phase of HP-205 (fictional) */
  var PL_PPL = [['第 I 相', 60], ['第 II 相', 250], ['第 III 相', 2400]];
  if (PL_TOTAL !== 12 || PL_ST.length !== 7 || PL_PPL[2][1] / PL_PPL[0][1] !== 40) throw new Error('ph-pipeline: data');
  var PL_YPX = 35, PL_X = []; PL_ST.reduce(function (x, s) { PL_X.push(x); return x + s[1] * PL_YPX; }, 20);
  var PL_PW = function (n) { return Math.max(44, Math.round(n / 8)); };
  var PL_ALL = ['mol', 'yh', 'pph', 'tot', 'side', 'moral'].concat(keys('c', 7), keys('g', 6), keys('pl', 3), keys('pp', 3));
  var plStage = function (a, k, extra) {
    var on = keys('c', 7).concat(keys('g', Math.min(k + 1, 6)), ['mol', 'yh', 'side'], extra || []);
    paint(a, PL_ALL, on);
    mark(a, keys('c', 7), ['c' + k], 'on');
    mark(a, keys('c', 7), keys('c', 7).filter(function (c) { return c !== 'c' + k; }), 'dim');
    a.move($('mol'), 20 + k * 110 + 41, 82);
  };
  var plPeople = function (n) { return ['pph'].concat(keys('pl', n), keys('pp', n)); };
  S.push({
    level: 'core', id: 'ph-pipeline', title: '医薬品のパイプラインを段階ごとに', pillar: 'バリューチェーン', file: 'pipeline.md',
    tag: '1 つの分子は<b>7 つの段階</b>を通ります。段階ごとに、より多くの人とお金で、より難しい問いに答えます。',
    code: plCode.join('\n'),
    html: PL_ST.map(function (s, k) { return chip('c' + k, 20 + k * 110, 26, 104, 44, s[0], s[2]); }).join('') +
      I($('mol'), 61, 82, '', { w: 22, h: 22, cls: P + 'dot purple hidden' }) +
      cap('yh', 20, 120, 430, '各段階の標準的な年数') +
      PL_ST.slice(0, 6).map(function (s, k) {
        return seg('g' + k, PL_X[k], 146, s[1] * PL_YPX, 46, s[1] > 1 ? f('{0} 年', s[1]) : f('{0} 年', s[1]), '', s[2]);
      }).join('') +
      cap('pph', 20, 214, 430, 'HP-205 の各治験の人数（架空）') +
      PL_PPL.map(function (p, k) {
        return blab('pl' + k, 20, 238 + k * 40, 90, 32, p[0]) + bar('pp' + k, 120, 238 + k * 40, PL_PW(p[1]), 32, num(p[1]), 'blue');
      }).join('') +
      tag('tot', 20, 360, 420, f('最初の患者に処方できるまで合計 ≈ {0} 年', PL_TOTAL), 'purple') +
      side('side', 120) +
      moral('moral', '段階ごとに問いは難しくなり、人もお金も増える'),
    steps: [
      { line: plAt('# 医薬品のパイプライン', 'アイデアから棚に並ぶ薬まで、7 つの段階'), say: 'どの新薬も同じ<b>7 つの段階</b>を通ります。段階ごとに問いが難しくなるので、コストも前の段階より増えます。', run: function (a) {
        a.text($('side'), hd('問い') + li('良い<b>標的</b>はあるか？ 分子は<b>安全</b>か？') +
          li('<b>効く</b>か、どの用量で、今の治療より良いか？') + li('<b>実際の使用</b>でも安全か？'));
        paint(a, PL_ALL, keys('c', 7).concat(['side'])); mark(a, keys('c', 7), [], 'on'); mark(a, keys('c', 7), [], 'dim');
        a.move($('mol'), 61, 82);
      }, wait: 3600 },
      { line: plAt('# 創薬（約 4 年）', '標的 → ヒット → リード → 候補分子 1 つ'), say: '<b>創薬</b>では、科学者が<b>標的</b>（多くは病気に関わるタンパク質）を選び、多くの分子からヒットを探し、それを改良して候補を 1 つに絞ります。', run: function (a) {
        a.text($('side'), hd('創薬') + li('<b>標的</b>：薬が作用すべき相手。') +
          li('<b>ヒット → リード</b>：数千の分子を調べ、最良のものを最適化する。') +
          li('<b>候補</b>：先に進める 1 つの分子。'));
        plStage(a, 0);
      }, wait: 4000 },
      { line: plAt('# 非臨床（約 1 年）', 'GLP のもとで行うラボと動物の安全性試験', 'その後、ヒトへの初回投与の前に規制当局へ届け出る'), say: '<b>非臨床</b>では、<b>GLP</b> のルールのもとラボと動物の試験で安全性を調べます。その後、誰かが薬を飲む前に、依頼者が規制当局へ届け出ます。', run: function (a) {
        a.text($('side'), hd('非臨床') + li('<b>毒性</b>：どんな害が、どの用量で出るか？') +
          li('<b>GLP</b>：Good Laboratory Practice。これらの試験のルール。') +
          li('日本：治験届。米国：IND。'));
        plStage(a, 1);
      }, wait: 4200 },
      { line: plAt('# 治験', '- 第 I 相：数十人。安全か、用量は？'), say: f('<b>第 I 相</b>では約 {0} 人（多くは健康な志願者）に投与します。<b>安全性</b>と体内での薬の動きを調べ、用量を決めます。', PL_PPL[0][1]), run: function (a) {
        a.text($('side'), hd('第 I 相') + li('小規模で慎重。クリニックに泊まることも多い。') +
          li('<b>薬物動態</b>：体が薬をどう吸収し、排出するか。') +
          li('抗がん剤は最初から患者で試すことが多い。'));
        plStage(a, 2, plPeople(1));
      }, wait: 4000 },
      { line: plAt('- 第 II 相：数百人の患者。効くか？'), say: f('<b>第 II 相</b>では約 {0} 人の患者を治療します。初めて肝心の問いを立てます：<b>効くのか</b>、どの用量で？', PL_PPL[1][1]), run: function (a) {
        a.text($('side'), hd('第 II 相') + li('患者での<b>有効性</b>の最初の兆し。') +
          li('用量を比べ、多くはプラセボと比較する。') +
          li('多くの候補はここで脱落します：その数は次のレッスンで。'));
        plStage(a, 3, plPeople(2));
      }, wait: 4000 },
      { line: plAt('- 第 III 相：数千人の患者。効果を確かめる'), say: f('<b>第 III 相</b>では多くの施設で約 {0} 人の患者を登録し、<b>効果を確かめ</b>、まれな副作用を探します。最も長く、最も費用のかかる段階です。', num(PL_PPL[2][1])), run: function (a) {
        a.text($('side'), hd('第 III 相') + li('大規模で、多くは国際共同、無作為化・盲検化。') +
          li('プラセボや現在の標準治療と比較する。') +
          li('その結果が承認の中心になります。'));
        plStage(a, 4, plPeople(3));
      }, wait: 4200 },
      { line: plAt('# 審査（約 1 年）', 'CTD 形式の申請資料を PMDA、FDA、EMA に提出'), say: '会社は共通の CTD 形式で<b>申請資料</b>を提出します。日本の <b>PMDA</b> などの規制当局が、通常 1 年ほどかけて審査します。', run: function (a) {
        a.text($('side'), hd('審査') + li('<b>CTD</b>：5 つのモジュール：地域固有、概要、品質、非臨床、臨床。') +
          li('日本：PMDA が審査し、厚生労働省（MHLW）が承認する。') +
          li('緊急性が高い薬には、より速い優先審査があります。'));
        plStage(a, 5, plPeople(3));
      }, wait: 4200 },
      { line: plAt('# 製造販売後', '販売を続ける限り、安全性の監視と新しい試験'), say: '承認後も仕事は続きます：<b>ファーマコビジランス</b>が副作用を見守り、新しい試験で新しい使い方を調べます。<b>販売を続ける限り</b>続きます。', run: function (a) {
        a.text($('side'), hd('製造販売後') + li('まれな副作用は<b>大規模な実使用</b>で初めて現れる。') +
          li('第 IV 相試験、添付文書の改訂、新しい適応。') +
          li('日本：数年の使用後に再審査がある。'));
        plStage(a, 6, plPeople(3));
      }, wait: 4200 },
      { line: plAt('# まとめ', 'この例では、アイデアから患者まで約 12 年'), say: f('合計すると、この例ではアイデアから患者まで <b>{0} 年</b>。業界全体では 10〜15 年が一般的です。', PL_TOTAL), run: function (a) {
        a.text($('side'), hd('なぜそんなに長い？') + li('安全のため、各段階が終わってから次に進む。') +
          li('第 III 相だけで数年かかることが多い。') +
          li('1 年短縮すれば、特許のある期間がその分延びる。'));
        paint(a, PL_ALL, keys('c', 7).concat(keys('g', 6), plPeople(3), ['yh', 'tot', 'side', 'moral']));
        mark(a, keys('c', 7), [], 'on'); mark(a, keys('c', 7), [], 'dim');
        a.move($('mol'), 61, 82);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Attrition and cost ======================= */
  var atCode = [
    '# 脱落：ほとんどの候補は失敗する',
    '第 I 相に入る 100 の候補を追う（架空）',
    '',
    '# ファネル',
    '- 第 I 相 → 第 II 相：100 のうち 50 が進む（50%）',
    '- 第 II 相 → 第 III 相：50 のうち 15（30%）',
    '- 第 III 相 → 申請：15 のうち 9（60%）',
    '- 申請 → 承認：9 のうち 8',
    '',
    '# 失敗の理由',
    '- 効果が十分でない：最も多い理由',
    '- 安全性の問題、戦略や市場の理由',
    '',
    '# コスト',
    '後の相ほど、1 試験あたりのコストがずっと高い',
    '100 候補すべての支出 ÷ 承認 8 = 1 剤あたりのコスト',
    'お金の大半は失敗する薬に使われる',
    '',
    '# てこ',
    '- 安いうちに、弱い候補を早く止める',
    '- より良い標的とバイオマーカー、より賢い試験デザイン',
    '',
    '# まとめ',
    '承認された薬は、失敗した薬の分も払っている'
  ];
  var atAt = finder('ph-attrition', atCode);
  var AT_N = [100, 50, 15, 9, 8];
  var AT_L = ['第 I 相に入る', '第 II 相に入る', '第 III 相に入る', '申請', '承認'];
  var AT_RATE = AT_N.slice(1).map(function (n, k) { return Math.round(100 * n / AT_N[k]); });
  var AT_OVERALL = Math.round(100 * AT_N[4] / AT_N[0]);
  /* reasons for the 92 failures (fictional): [label, count, tone] */
  var AT_WHY = [['効果が不十分', 48, 'red'], ['安全管理', 22, 'amber'], ['戦略・市場', 16, 'purple'], ['その他', 6, 'gray']];
  /* cost per trial, US$ million (illustrative): Phase I, II, III, review; trials run = drugs entering each */
  var AT_COST = [['第 I 相', 4], ['第 II 相', 15], ['第 III 相', 60], ['審査', 3]];
  var AT_SPEND = AT_COST.map(function (c, k) { return c[1] * AT_N[k]; });
  var AT_TOTAL = sum(AT_SPEND);
  var AT_PER = Math.round(AT_TOTAL / AT_N[4]);
  var AT_WIN = AT_N[4] * sum(AT_COST.map(function (c) { return c[1]; }));
  var AT_FAILPCT = Math.round(100 * (AT_TOTAL - AT_WIN) / AT_TOTAL);
  if (AT_RATE.join() !== '50,30,60,89' || AT_OVERALL !== 8 || sum(AT_WHY.map(function (w) { return w[1]; })) !== AT_N[0] - AT_N[4] ||
    AT_SPEND.join() !== '400,750,900,27' || AT_TOTAL !== 2077 || AT_PER !== 260 || AT_WIN !== 656 || AT_FAILPCT !== 68) throw new Error('ph-attrition: data');
  var AT_BW = function (n) { return Math.max(16, Math.round(n * 2.5)); };
  var AT_ALL = ['fh', 'wh', 'ch', 'sh', 'stot', 'per', 'fail', 'lev', 'side', 'moral'].concat(keys('fl', 5), keys('f', 5), keys('r', 4),
    keys('wl', 4), keys('w', 4), keys('cl', 4), keys('c', 4), keys('sl', 4), keys('s', 4));
  var atFunnel = function (n) { return ['fh'].concat(keys('fl', n), keys('f', n), keys('r', n - 1)); };
  S.push({
    level: 'core', id: 'ph-attrition', title: '脱落：なぜ多くの薬が失敗し、いくらかかるのか', pillar: '経済性', file: 'attrition.md',
    tag: 'ヒトに投与された 100 の候補のうち、<b>承認されるのは約 8 だけ</b>。勝者が敗者の分を払います。',
    code: atCode.join('\n'),
    html: cap('fh', 20, 30, 430, '第 I 相に入る 100 の候補のうち（架空）') +
      AT_N.map(function (n, k) {
        return blab('fl' + k, 20, 62 + k * 54, 130, 40, AT_L[k]) +
          bar('f' + k, 160, 62 + k * 54, AT_BW(n), 40, n, k === 4 ? 'green' : 'blue', AT_BW(n) < 40);
      }).join('') +
      AT_RATE.map(function (r, k) { return tag('r' + k, 380, 70 + (k + 1) * 54, 66, r + '%', k === 1 ? 'red' : 'gray'); }).join('') +
      cap('wh', 20, 40, 430, f('{0} の失敗が止まった理由（架空）', AT_N[0] - AT_N[4])) +
      AT_WHY.map(function (w, k) {
        return blab('wl' + k, 20, 80 + k * 52, 150, 38, w[0]) + bar('w' + k, 180, 80 + k * 52, w[1] * 5, 38, w[1], w[2]);
      }).join('') +
      cap('ch', 20, 40, 430, '治験 1 件のコスト（百万米ドル、例示）') +
      AT_COST.map(function (c, k) {
        return blab('cl' + k, 20, 80 + k * 52, 100, 38, c[0]) + bar('c' + k, 130, 80 + k * 52, Math.max(30, c[1] * 5), 38, c[1], 'amber', c[1] < 6);
      }).join('') +
      cap('sh', 20, 40, 430, '100 候補すべての支出（百万米ドル）') +
      AT_SPEND.map(function (s, k) {
        return blab('sl' + k, 20, 80 + k * 52, 150, 38, f('{0} × {1}', AT_N[k], AT_COST[k][1])) +
          bar('s' + k, 180, 80 + k * 52, Math.max(30, Math.round(s / 3.6)), 38, num(s), 'amber', s < 100);
      }).join('') +
      tag('stot', 20, 296, 420, f('承認 {1} 剤に合計 ${0}M', num(AT_TOTAL), AT_N[4]), 'amber') +
      big('per', 20, 70, 430, f('${0}M', AT_PER), '承認 1 剤あたりの臨床試験の支出', 'purple') +
      big('fail', 20, 200, 430, f('{0}%', AT_FAILPCT), 'のお金が失敗した薬に使われた', 'red') +
      card('lev', 20, 40, 430, hd('計算を変えるてこ') +
        li('<b>早く失敗する</b>：第 III 相にお金をかける前に、第 I・II 相で弱い候補を止める。') +
        li('<b>より良い標的</b>：ヒト遺伝学とデータで成功率を上げる。') +
        li('<b>バイオマーカー</b>：効きやすい患者を選ぶ。') +
        li('<b>より賢い治験</b>：アダプティブデザイン、対照群の共有。'), 'green') +
      side('side') +
      moral('moral', '承認された薬は、失敗した薬の分も払っている'),
    steps: [
      { line: atAt('# 脱落：ほとんどの候補は失敗する', '第 I 相に入る 100 の候補を追う（架空）'), say: '第 I 相に入る <b>100 の候補</b>を追います。このレッスンの率は例示ですが、<b>公表されている業界平均</b>に近い値です。', run: function (a) {
        a.text($('side'), hd('脱落') + li('<b>脱落率</b> = 各段階で脱落する候補の割合。') +
          li('率は疾患によって大きく違います：がんは低く、ワクチンは高め。'));
        paint(a, AT_ALL, atFunnel(1).concat(['side']));
      }, wait: 3600 },
      { line: atAt('# ファネル', '- 第 I 相 → 第 II 相：100 のうち 50 が進む（50%）'), say: f('第 I 相の後、<b>{1} のうち {0}</b> が進みます。残りは安全性、吸収の悪さ、または会社の計画変更で止まります。', AT_N[1], AT_N[0]), run: function (a) {
        a.text($('side'), hd('第 I 相 → II 相') + li(f('{0}% が進む。', AT_RATE[0])) + li('よくある中止理由：副作用、体からの排出が速すぎる。'));
        paint(a, AT_ALL, atFunnel(2).concat(['side']));
        a.flash($('f1'));
      }, wait: 3600 },
      { line: atAt('- 第 II 相 → 第 III 相：50 のうち 15（30%）'), say: f('第 II 相が大きなふるいです：進むのは <b>{1} のうち {0}</b> だけ（{2}%）。多くの薬が<b>十分に効かない</b>ことがここでわかります。', AT_N[2], AT_N[1], AT_RATE[1]), run: function (a) {
        a.text($('side'), hd('第 II 相 → III 相') + li('患者での初めての本格的な有効性の試験。') +
          li('動物で効いた考えが、ヒトでは失敗することが多い。'));
        paint(a, AT_ALL, atFunnel(3).concat(['side']));
        a.flash($('r1'));
      }, wait: 4000 },
      { line: atAt('- 第 III 相 → 申請：15 のうち 9（60%）', '- 申請 → 承認：9 のうち 8'), say: f('第 III 相は {1} のうち {0} が通過し、規制当局が {2} を承認します。全体では、薬になるのは <b>100 のうち {3}</b>：<b>{4}%</b> だけです。', AT_N[3], AT_N[2], AT_N[4], AT_N[4], AT_OVERALL), run: function (a) {
        a.text($('side'), hd('全体を通して') + li(f('{0}% × {1}% × {2}% × {3}% ≈ {4}%.', AT_RATE[0], AT_RATE[1], AT_RATE[2], AT_RATE[3], AT_OVERALL)) +
          li('第 III 相での失敗が最も痛い：すでに最も多くのお金を使っている。'));
        paint(a, AT_ALL, atFunnel(5).concat(['side']));
        a.flash($('f4'));
      }, wait: 4200 },
      { line: atAt('# 失敗の理由', '- 効果が十分でない：最も多い理由', '- 安全性の問題、戦略や市場の理由'), say: f('{0} の失敗のうち、<b>{1}</b> は十分に効かず、{2} は安全性の問題でした。良い薬でも<b>ビジネス上の理由</b>で止まることがあります。', AT_N[0] - AT_N[4], AT_WHY[0][1], AT_WHY[1][1]), run: function (a) {
        a.text($('side'), hd('理由') + li('<b>有効性</b>：プラセボや標準治療に対して明確な利益がない。') +
          li('<b>安全性</b>：副作用が利益を上回る。') + li('<b>戦略</b>：ライバルが先行した、または市場が小さすぎる。'));
        paint(a, AT_ALL, ['wh', 'side'].concat(keys('wl', 4), keys('w', 4)));
      }, wait: 4000 },
      { line: atAt('# コスト', '後の相ほど、1 試験あたりのコストがずっと高い'), say: f('ここでは第 III 相試験 1 件が約 <b>${0}M</b>（百万ドル）で、第 I 相の {1} 倍です。後の相ほど規模が大きく、期間が長く、多くの国で行われます。', AT_COST[2][1], AT_COST[2][1] / AT_COST[0][1]), run: function (a) {
        a.text($('side'), hd('コストの要因') + li('患者数と施設数。') + li('投与と追跡の期間。') +
          li('モニタリング、データ管理、治験薬の供給。'));
        paint(a, AT_ALL, ['ch', 'side'].concat(keys('cl', 4), keys('c', 4)));
      }, wait: 4000 },
      { line: atAt('100 候補すべての支出 ÷ 承認 8 = 1 剤あたりのコスト'), say: f('では、実施したすべての試験を足します：第 I 相 {0} 件、第 II 相 {1} 件、第 III 相 {2} 件、審査 {3} 件。合計は <b>${4}M</b> です。', AT_N[0], AT_N[1], AT_N[2], AT_N[3], num(AT_TOTAL)), run: function (a) {
        a.text($('side'), hd('支出 = 試験数 × コスト') + li('安い初期の試験が多数、とても高い後期の試験が少数。') +
          li(f('第 III 相が合計の {0}%。', Math.round(100 * AT_SPEND[2] / AT_TOTAL))));
        paint(a, AT_ALL, ['sh', 'stot', 'side'].concat(keys('sl', 4), keys('s', 4)));
        a.flash($('stot'));
      }, wait: 4200 },
      { line: atAt('お金の大半は失敗する薬に使われる'), say: f('承認 {0} 剤で割ると、臨床試験だけで 1 剤あたり約 <b>${1}M</b>。しかもお金の <b>{2}%</b> は失敗した薬に使われました。', AT_N[4], AT_PER, AT_FAILPCT), run: function (a) {
        a.text($('side'), hd('本当のコストはもっと高い') + li('創薬と非臨床の費用を足す。') +
          li('<b>資本コスト</b>を足す：10 年以上寝かせるお金。') +
          li('承認 1 剤あたりの公表推計は幅が広く、10 億米ドルを超えることも多い。'));
        paint(a, AT_ALL, ['per', 'fail', 'side']);
      }, wait: 4400 },
      { line: atAt('# てこ', '- 安いうちに、弱い候補を早く止める', '- より良い標的とバイオマーカー、より賢い試験デザイン', '# まとめ', '承認された薬は、失敗した薬の分も払っている'), say: '最良のてこは<b>早く安く失敗する</b>こと。より良い標的、バイオマーカー、賢い治験は、どれも費用のかかる相の前に成功率を上げます。', run: function (a) {
        a.text($('side'), hd('データと AI が役立つところ') + li('より強い根拠で標的を選ぶ。') +
          li('適切な患者を早く見つける。') + li('安全性シグナルを早く見つける。'));
        paint(a, AT_ALL, ['lev', 'side', 'moral']);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-money': {
      facts: [['新薬メーカー', '新薬を発見し開発する会社（新薬メーカー）'], ['独占期間の終了（LOE）', '特許とデータ保護が切れ、後発品が参入できる日'],
        ['特許期間延長', '治験と審査で失った期間を補う最長 5 年の延長（日本、米国、EU）'], ['再審査期間', '日本：承認後に薬を再確認する期間で、その間は後発品を承認できない'],
        ['薬価', '保険で支払われる薬の日本の公定価格（薬価）']],
      pitfalls: ['特許が発売時に始まると考える：実際は数年前の出願時に始まる。', '後発品とバイオシミラーを同じものとして扱う：バイオ医薬品のコピーはずっと難しい。',
        '高い利益率を楽な儲けと読む：多くの失敗プロジェクトの分を払っている。'],
      uses: ['主力製品が崖を迎える前に、どの新薬を発売すべきか計画する。', '日本で薬価収載に備える価格・市場アクセスのチーム。'],
      interview: [{ q: '製薬会社がパイプラインをそれほど重視するのはなぜですか？', a: '売上の大半は特許のある薬から生まれ、特許の期間は短いからです。主力製品の独占が終わると、1〜2 年で後発品が売上の大半を奪うので、新製品で置き換える必要があります。' },
        { q: '後発品は、大規模な治験なしでどう承認されますか？', a: '有効成分、含量、剤形が同じで、生物学的同等性（血中濃度が先発品と同じになること）を示します。そうすれば先発品の有効性と安全性のデータが適用されます。' }]
    },
    'ph-pipeline': {
      facts: [['標的', '薬が作用する体内の分子（多くはタンパク質）'], ['GLP', 'Good Laboratory Practice：非臨床安全性試験のルール'],
        ['第 I / II / III 相', '安全性と用量 / 最初の有効性 / 多数の患者での確認'], ['CTD', 'コモン・テクニカル・ドキュメント：承認申請資料の共通形式。5 つのモジュール'],
        ['治験届', '日本：治験の前に規制当局へ出す治験の届出']],
      pitfalls: ['相を固定の箱として扱う：多くの開発では相が重なったり、まとめられたりする（例：第 I/II 相）。', '製造販売後を忘れる：販売中は安全性の仕事が止まらない。',
        '世界で 1 つのスケジュールだと思い込む：地域ごとに申請と審査がある。'],
      uses: ['年次報告書のパイプライン表を読む。', '段階ごとの IT とデータの仕事を計画する：創薬では ELN、治験では EDC、発売後は安全性データベース。'],
      interview: [{ q: '第 II 相と第 III 相の違いは何ですか？', a: '第 II 相は数百人の患者で行う最初の有効性の試験で、用量選びに役立ちます。第 III 相は数千人の患者で、通常はプラセボや標準治療と無作為化して比較し、効果を確かめます。承認の中心になります。' },
        { q: '日本で新薬を承認するのは誰ですか？', a: 'PMDA が申請を審査し、厚生労働省（MHLW）が承認を与えます。' }]
    },
    'ph-attrition': {
      facts: [['脱落', '各段階で脱落する候補の割合'], ['承認の確率', '第 I 相に入った候補が承認される確率。全体では 10% 未満が多い'],
        ['資本化コスト', '失敗と資本コストを含めた承認 1 剤あたりのコスト'], ['早く失敗する', '費用のかかる後期試験の前に、弱い候補を早く止めること']],
      pitfalls: ['方法を示さずに「1 剤あたりのコスト」を 1 つだけ引用する：推計は数倍違う。', '勝者の試験だけを数える：お金の大半は失敗に使われている。',
        '平均の成功率をすべての疾患に当てはめる：疾患ごとに大きく違う。'],
      uses: ['リスク調整した予測でパイプラインを評価するポートフォリオチーム。', 'AI やバイオマーカーがどこで成功率を上げられるか決める。'],
      interview: [{ q: '第 II 相が「死の谷」と呼ばれるのはなぜですか？', a: '患者での初めての本格的な有効性の試験で、多くの候補がそこで失敗するからです。動物で効いた薬も、ヒトでは効果が小さすぎることがよくあります。' },
        { q: '承認 1 剤あたりのコストがこれほど高いのはなぜですか？', a: '失敗したすべての候補への支出に、創薬、非臨床、10 年以上お金を寝かせる資本コストを加えた額を、承認された少数の薬で割るからです。' }]
    }
  });
})();
