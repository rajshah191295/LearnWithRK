/* Construction & Real Estate track: Advanced lessons (level 'adv'): the rules that shape a building (zoning,
 * permits, inspections, licences, safety and working hours, with Japan as the example), a priced risk register
 * with contingency, and choosing digital and AI use cases with a business case and human review.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (shared) + advanced.css (every class and id starts with crx-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  /* f('Text {0} and {1}', x, y): one translatable sentence with numbers slotted in */
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var my = function (n, d) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n), d) + 'M'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="crx-li' + (c ? ' crx-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is crx-a-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'crx-a-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral crx-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 1. Permits, inspections and the rules of the site ======================= */
  /* A simplified Japan example: Aoba Estate plans an office on a 1,000 m² site. Real floor-area rules have exclusions and road-width limits. */
  var Z_SITE = 1000, Z_FAR = 400, Z_COV = 80, Z_PLATE = 400;
  var Z_MAXF = Z_SITE * Z_FAR / 100, Z_MAXFP = Z_SITE * Z_COV / 100;
  var Z_WANT = 11, Z_OK = Z_MAXF / Z_PLATE, Z_OVER = Z_WANT * Z_PLATE - Z_MAXF;
  var Z_DAYS = 480, Z_W6 = Z_DAYS / 6, Z_W5 = Z_DAYS / 5, Z_ADD = Z_W5 - Z_W6;
  if (Z_MAXF !== 4000 || Z_MAXFP !== 800 || Z_OK !== 10 || Z_OVER !== 400 || Z_PLATE > Z_MAXFP || Z_W6 !== 80 || Z_W5 !== 96 || Z_ADD !== 16) throw new Error('cr-permits: data drifted');
  var N1 = notes('cr-permits', [
    ['h', '# まず用途地域を確認(日本の簡略例)'],
    ['zone', '用途地域:建てられる用途と規模の上限を決める'],
    ['far', f('容積率 {0}% → {2} m² の敷地で最大 {1} m²', Z_FAR, num(Z_MAXF), num(Z_SITE))],
    ['cov', f('建ぺい率 {0}% → 建築面積は最大 {1} m²', Z_COV, num(Z_MAXFP))],
    ['chk', f('{0} 階 × {1} m² = {2} m² → 大きすぎる。{3} 階なら収まる', Z_WANT, Z_PLATE, num(Z_WANT * Z_PLATE), Z_OK)],
    ['b1', ''],
    ['h2', '# 許可の流れ'],
    ['conf', '着工前に建築確認を受ける'],
    ['insp', '中間検査(一部の建物)と完了検査'],
    ['cert', '検査済証:承認された図面どおりに建てた証明'],
    ['b2', ''],
    ['h3', '# 誰が、どう建てられるか'],
    ['lic', '建設業法:軽微な工事を除き、建設業の許可が必要'],
    ['safe', '労働安全衛生法:元請が現場全体の安全を調整する'],
    ['ot', '2024年4月から:時間外労働の上限規制が建設業にも適用'],
    ['wk', f('{0} 労働日:週6日 → {1} 週・週5日 → {2} 週', Z_DAYS, Z_W6, Z_W5)]
  ]);
  var kz = kit('z');
  var Z_FX = 440, Z_FW = 180, Z_FH = 22, Z_FY0 = 352;
  var zFy = function (k) { return Z_FY0 - k * (Z_FH + 3); };
  var Z_FLOORS = (function () { var r = []; for (var k = 0; k < Z_WANT; k++) r.push('f' + k); return r; })();
  var Z_F10 = Z_FLOORS.slice(0, Z_OK).join(' '), Z_F11 = Z_FLOORS.join(' ');
  var Z_PATH = [['📐', '設計+用途地域の確認'], ['📝', '建築確認'], ['🏗️', '着工'],
    ['🔍', '中間検査'], ['✅', '完了検査'], ['📄', '検査済証']];
  var Z_PX = [10, 141, 272, 403, 534, 665];
  var Z_PN = 'p0 p1 p2 p3 p4 p5';
  var zFloors = function (a, n, red) {
    Z_FLOORS.forEach(function (k, j) { kz.tone(a, k, j >= Z_OK && red ? 'red' : 'blue'); });
  };
  var Z_CH = 'site far cap capl';
  S.push({
    level: 'adv', id: 'cr-permits', title: '許可・検査と現場のルール', pillar: '規制', file: 'permits.md',
    tag: '用途地域は<b>何をどれだけ</b>建てられるかを決め、許可と検査は<b>承認どおりに建てた</b>ことを証明します。',
    code: N1.code,
    html: svg(kz.wire('capw', 'M ' + (Z_FX - 20) + ' ' + (zFy(Z_OK - 1) - 4) + ' L ' + (Z_FX + Z_FW + 20) + ' ' + (zFy(Z_OK - 1) - 4), { cls: 'crx-wr crx-dash crx-thick', marker: 'none' }) +
        kz.wire('gnd', 'M ' + (Z_FX - 30) + ' ' + (Z_FY0 + Z_FH + 2) + ' L ' + (Z_FX + Z_FW + 30) + ' ' + (Z_FY0 + Z_FH + 2), { cls: 'crx-ax', marker: 'none' }) +
        [0, 1, 2, 3, 4].map(function (k) { return kz.wire('g' + k, 'M ' + (Z_PX[k] + 124) + ' 82 L ' + (Z_PX[k + 1] + 2) + ' 82', {}); }).join('')) +
      kz.box('site', 20, 40, hd(f('敷地:{0} m²、商業地域', num(Z_SITE))) + fld('建てられる用途', '事務所、店舗') +
        fld('容積率', Z_FAR + '%') + fld('建ぺい率', Z_COV + '%'), { w: 380, cls: 'card blue crx-card' }) +
      kz.box('far', 20, 196, hd('この条件で建てられる規模') + fld('延床面積', f('{0} × {1}% = <b>{2} m²</b>', num(Z_SITE), Z_FAR, num(Z_MAXF))) +
        fld('建築面積', f('{0} × {1}% = <b>{2} m²</b>', num(Z_SITE), Z_COV, num(Z_MAXFP))), { w: 380, cls: 'card green crx-card' }) +
      kz.box('want', 20, 196, hd('施主の最初の設計') + fld('階数', f('{0} × {1} m²', Z_WANT, Z_PLATE)) + fld('延床面積', f('<b>{0} m²</b>', num(Z_WANT * Z_PLATE))) +
        li(f('上限を <b>{0} m²</b> 超過:確認は下りません。', Z_OVER), 'bad'), { w: 380, cls: 'card red crx-card' }) +
      kz.box('fix', 20, 196, hd('設計変更後') + fld('階数', f('{0} × {1} m²', Z_OK, Z_PLATE)) + fld('延床面積', f('<b>{0} m²</b>', num(Z_OK * Z_PLATE))) +
        li('上限内に収まりました。これで建築確認に進めます。', 'ok'), { w: 380, cls: 'card green crx-card' }) +
      Z_FLOORS.map(function (k, j) { return kz.box(k, Z_FX, zFy(j), '', { w: Z_FW, h: Z_FH, cls: 'crx-seg blue' }); }).join('') +
      kz.box('cap', Z_FX + Z_FW + 26, zFy(Z_OK - 1) - 14, f('上限 {0} m²', num(Z_MAXF)), { w: 130, cls: 'crx-ax' }) +
      kz.box('capl', Z_FX, Z_FY0 + Z_FH + 8, f('基準階 {0} m²', Z_PLATE), { w: Z_FW, cls: 'crx-ax crx-c' }) +
      Z_PATH.map(function (p, k) {
        return kz.box('p' + k, Z_PX[k], 40, '<span class="crx-ico">' + p[0] + '</span><b>' + p[1] + '</b>', { w: 124, h: 86, cls: 'crx-node gray crx-a-pn' });
      }).join('') +
      kz.box('cfc', 20, 150, hd('建築確認') +
        li('着工前に、自治体または指定確認検査機関が図面を建築基準に照らして審査します。') +
        li('後から大きく設計を変えると再審査が必要です。先に設計を固めておきます。'), { w: 760, cls: 'card blue crx-card' }) +
      kz.box('ins', 20, 150, hd('現場での検査') +
        li('<b>中間検査</b>:一部の建物で、工事が隠れる前の決められた段階に行います。') +
        li('<b>完了検査</b>:完成した建物を承認図面と照らして確認します。') +
        li('合格 → <b>検査済証</b>が交付されます。', 'ok'), { w: 760, cls: 'card green crx-card' }) +
      kz.box('why', 20, 150, hd('検査済証が何十年も大切な理由') +
        li('買主・金融機関・テナントが確認します。建物が承認図面どおりである証明だからです。') +
        li('古い建物には検査済証がないものもあります。融資・売却・用途変更がずっと難しくなることがあります。', 'bad'), { w: 760, cls: 'card amber crx-card' }) +
      kz.box('lic', 20, 150, hd('建設業法') +
        li('軽微な工事を除き、建設業の<b>許可</b>が必要です。') +
        li('請負契約や、元請が下請をどう扱うかのルールも定めています。'), { w: 370, cls: 'card purple crx-card' }) +
      kz.box('saf', 410, 150, hd('労働安全衛生法') +
        li('一つの現場で多くの会社が働くため、<b>元請が全体の安全を調整</b>します。') +
        li('朝礼、安全パトロール、足場・開口部・クレーンの点検。'), { w: 370, cls: 'card red crx-card' }) +
      kz.box('otc', 20, 150, hd('2024年4月からの労働時間') +
        li('猶予期間を経て、時間外労働の上限規制が建設業にも適用されました。') +
        li('週2日閉所する現場が増え、同じ工事でも<b>暦の上の週数が増えます</b>。'), { w: 360, cls: 'card amber crx-card' }) +
      kz.box('w6l', 400, 166, '週6日', { w: 100, cls: 'crx-cap crx-r' }) +
      kz.box('w6', 510, 162, f('{0} 週', Z_W6), { w: Math.round(Z_W6 * 2.8), h: 30, cls: 'crx-seg gray' }) +
      kz.box('w5l', 400, 214, '週5日', { w: 100, cls: 'crx-cap crx-r' }) +
      kz.box('w5', 510, 210, f('{0} 週', Z_W5), { w: Math.round(Z_W5 * 2.8), h: 30, cls: 'crx-seg amber' }) +
      kz.box('wadd', 400, 262, f('同じ {0} 労働日で <b>+{1} 週</b>。入札と開業日に織り込みます。', Z_DAYS, Z_ADD), { w: 380, cls: 'crx-tag amber' }) +
      kz.moral('まず図面でルールに合わせ、現場で証明し、実際の労働時間で計画する'),
    steps: [
      { line: N1.at('h', 'zone'), say: f('図面を描く前に<b>用途地域</b>を確認します。青葉エステートの {0} m² の敷地は、事務所が建てられる商業地域です。', num(Z_SITE)), run: function (a) {
        kz.paint(a, 'site'); kz.wires(a, ''); zFloors(a, 0, false);
      }, wait: 3600 },
      { line: N1.at('far', 'cov'), say: f('地域が規模を制限します。<b>容積率</b> {0}% で延床は最大 {1} m²、<b>建ぺい率</b> {2}% で建築面積は最大 {3} m² です。', Z_FAR, num(Z_MAXF), Z_COV, num(Z_MAXFP)), run: function (a) {
        kz.paint(a, Z_CH + ' ' + Z_F10); kz.wires(a, 'capw gnd'); zFloors(a, Z_OK, false);
      }, wait: 4200 },
      { line: N1.at('chk'), say: f('施主の最初の設計は {1} m² × {0} 階で {2} m²。上限を <b>{3} m² 超える</b>ため、確認は下りません。', Z_WANT, Z_PLATE, num(Z_WANT * Z_PLATE), Z_OVER), run: function (a) {
        kz.paint(a, 'site want cap capl ' + Z_F11); kz.wires(a, 'capw gnd'); zFloors(a, Z_WANT, true); a.flash(kz.id('f10'));
      }, wait: 4000 },
      { line: N1.at('chk'), say: f('設計者が1階分を減らします。{0} × {1} m² = {2} m²。<b>上限内</b>に収まり、ようやく審査に出せる設計になりました。', Z_OK, Z_PLATE, num(Z_MAXF)), run: function (a) {
        kz.paint(a, 'site fix cap capl ' + Z_F10); kz.wires(a, 'capw gnd'); zFloors(a, Z_OK, false);
      }, wait: 3800 },
      { line: N1.at('h2', 'conf'), say: '着工前に、自治体または指定確認検査機関の<b>建築確認</b>を受ける必要があります。', run: function (a) {
        kz.paint(a, Z_PN + ' cfc'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p0 p1', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4200 },
      { line: N1.at('insp'), say: '工事中、一部の建物は<b>中間検査</b>を受けます。すべての建物が承認図面に照らした<b>完了検査</b>を受けます。', run: function (a) {
        kz.paint(a, Z_PN + ' ins'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p3 p4 p5', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4200 },
      { line: N1.at('cert'), say: '<b>検査済証</b>は何十年も重要です。買主・金融機関・テナントが提示を求めます。', run: function (a) {
        kz.paint(a, Z_PN + ' why'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p5', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4000 },
      { line: N1.at('h3', 'lic', 'safe'), say: '施工会社は建設業法の<b>許可</b>が必要で、元請は現場のすべての会社の<b>安全を調整</b>します。', run: function (a) {
        kz.paint(a, Z_PN + ' lic saf'); kz.wires(a, 'g0 g1 g2 g3 g4'); kz.mark(a, Z_PN, 'p2', 'crx-on'); kz.tone(a, 'p1', 'blue');
      }, wait: 4200 },
      { line: N1.at('ot', 'wk'), say: f('2024年4月から、建設業にも時間外労働の上限が適用されています。週5日だと {0} 労働日は <b>{2} 週ではなく {1} 週</b>かかります。', Z_DAYS, Z_W5, Z_W6), run: function (a) {
        kz.paint(a, 'otc w6l w6 w5l w5 wadd'); kz.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('chk', 'cert', 'wk'), say: 'ルールは最後の書類仕事ではなく設計の前提です。<b>図面で合わせ</b>、現場で証明し、実際の労働時間で計画します。', run: function (a) {
        kz.paint(a, Z_CH + ' fix ' + Z_F10 + ' moral'); kz.wires(a, 'capw gnd'); zFloors(a, Z_OK, false);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. A priced risk register ======================= */
  /* Kitamura Construction, the ¥2,400M Aoba Square contract. Probability in %, impact in ¥ millions. */
  var K_SUM = 2400;
  var K_R = [['地盤が調査より悪い', 20, 150, '発注者'], ['鋼材価格の上昇', 40, 60, '元請'], ['設計変更の遅れ', 25, 80, '発注者'],
    ['人手不足による遅延', 30, 50, '元請'], ['下請の倒産', 10, 110, '元請']];
  var K_MIT = [[0, 6, 5, '価格確定前に追加ボーリング調査'], [1, 10, 4, '鋼材価格をメーカーと固定']];   /* [risk, new P, cost, action] */
  var kEv = function (p, i) { return p * i / 100; };
  var kP = function (stage) {
    return K_R.map(function (r, k) {
      var p = r[1];
      K_MIT.forEach(function (m, j) { if (m[0] === k && stage >= 2 + j) p = m[1]; });
      return p;
    });
  };
  var kTot = function (stage) { return sum(K_R.map(function (r, k) { return kEv(kP(stage)[k], r[2]); })); };
  var K_E0 = kTot(1), K_E3 = kTot(3), K_MC = sum(K_MIT.map(function (m) { return m[2]; })), K_NEW = K_E3 + K_MC;
  var kPct = function (v) { return (100 * v / K_SUM).toFixed(1); };
  var K_LOAN = 2800, K_DR = 1, K_INT = K_LOAN * K_DR / 100, K_NOI = 240, K_CAP0 = 4.8, K_CAP1 = 5.0;
  var kVal = function (cap) { return Math.round(K_NOI / (cap / 100)); };
  if (K_E0 !== 100 || K_E3 !== 61 || K_MC !== 9 || K_NEW !== 70 || kPct(K_E0) !== '4.2' || kPct(K_NEW) !== '2.9' || K_INT !== 28 ||
      kVal(K_CAP0) !== 5000 || kVal(K_CAP1) !== 4800) throw new Error('cr-risk-register: data drifted');
  var N2 = notes('cr-risk-register', [
    ['h', '# リスク登録簿'],
    ['what', '各行:原因 → 事象 → コストや工期への影響'],
    ['own', 'リスクごとに担当は一者。契約で決める'],
    ['b1', ''],
    ['h2', '# リスクを金額にする'],
    ['ev', '期待コスト = 発生確率 × 影響額'],
    ['map', '図にして、期待コストの大きいものから対処'],
    ['tot', f('期待値の合計 {0} = {2} の {1}% → 予備費', my(K_E0), kPct(K_E0), my(K_SUM))],
    ['b2', ''],
    ['h3', '# 大きいものに手を打つ'],
    ['m0', f('ボーリング調査 {0}:地盤リスク {1}% → {2}%', my(K_MIT[0][2]), K_R[0][1], K_MIT[0][1])],
    ['m1', f('鋼材価格の固定 {0}:{1}% → {2}%', my(K_MIT[1][2]), K_R[1][1], K_MIT[1][1])],
    ['new', f('対策後:{0} + 対策費 {1} = {2}({3}%)', my(K_E3), my(K_MC), my(K_NEW), kPct(K_NEW))],
    ['b3', ''],
    ['h4', '# 発注者側のリスク'],
    ['rate', f('借入 {0}:金利 +{1} pt = 年 {2}', my(K_LOAN), K_DR, my(K_INT))],
    ['capr', f('キャップレート {0}% → {1}%:価値 {2} → {3}', K_CAP0, K_CAP1.toFixed(1), my(kVal(K_CAP0)), my(kVal(K_CAP1)))]
  ]);
  var kk = kit('k');
  var KX = function (p) { return 500 + p * 5.6; }, KY = function (i) { return Math.round(330 - i * 1.6); };
  var kTbl = function (stage) {
    var ps = kP(stage);
    var rows = K_R.map(function (r, k) {
      var cut = ps[k] !== r[1];
      return '<tr class="' + (cut ? 'crx-ok' : '') + '"><td>' + (k + 1) + '. ' + r[0] + '</td>' +
        (stage ? '<td class="crx-n">' + ps[k] + '%</td><td class="crx-n">' + my(r[2]) + '</td><td class="crx-n">' + my(kEv(ps[k], r[2]), kEv(ps[k], r[2]) % 1 ? 1 : 0) + '</td><td>' + r[3] + '</td>' : '') + '</tr>';
    }).join('');
    var tot = stage ? '<tr class="crx-sum"><td>期待値の合計</td><td></td><td></td><td class="crx-n">' + my(kTot(stage)) + '</td><td></td></tr>' : '';
    return '<table class="crx-tbl"><tr><th>リスク</th>' + (stage ? '<th>確率</th><th>影響額</th><th>期待値</th><th>担当</th>' : '') + '</tr>' + rows + tot + '</table>';
  };
  var kDots = function (a, stage) {
    var ps = kP(stage);
    K_R.forEach(function (r, k) { a.move(kk.id('d' + k), KX(ps[k]) - 12, KY(r[2]) - 12); kk.tone(a, 'd' + k, ps[k] !== r[1] ? 'green' : (kEv(ps[k], r[2]) > 20 ? 'red' : 'amber')); });
  };
  var K_DK = 'd0 d1 d2 d3 d4', K_CH = 'xl yl ' + K_DK;
  S.push({
    level: 'adv', id: 'cr-risk-register', title: '金額で見るリスク登録簿', pillar: 'リスク', file: 'risk-register.md',
    tag: 'すべてのリスクに<b>確率・影響額・担当</b>を付けて予備費を見積もり、最もリスクを減らせる所にお金を使います。',
    code: N2.code,
    html: svg(kk.wire('ax', 'M 500 50 L 500 330 L 790 330', { cls: 'crx-ax', marker: 'none' })) +
      kk.box('tbl', 20, 40, kTbl(0), { w: 460, cls: 'card gray crx-card' }) +
      K_R.map(function (r, k) { return kk.box('d' + k, KX(r[1]) - 12, KY(r[2]) - 12, String(k + 1), { w: 24, h: 24, cls: 'crx-dot crx-a-dot amber' }); }).join('') +
      kk.box('xl', 560, 336, '発生確率 →', { w: 180, cls: 'crx-ax crx-c' }) +
      kk.box('yl', 506, 36, '↑ 影響額(¥M)', { w: 160, cls: 'crx-ax' }) +
      kk.box('what', 20, 290, li('リスクとは<b>不確かな事象</b>です。「地盤が調査より軟らかければ杭を深くする必要があり、最大 ¥150M かかる」など。'), { w: 460, cls: 'crx-card' }) +
      kk.box('tot', 20, 300, f('期待値の合計 <b>{0}</b> = 契約額 {2} の <b>{1}%</b> → 予備費', my(K_E0), kPct(K_E0), my(K_SUM)), { w: 460, cls: 'crx-tag purple' }) +
      kk.box('m0', 20, 300, f('{0}:<b>{1}</b>、地盤リスク {2}% → <b>{3}%</b>', K_MIT[0][3], my(K_MIT[0][2]), K_R[0][1], K_MIT[0][1]), { w: 460, cls: 'crx-tag green' }) +
      kk.box('m1', 20, 300, f('{0}: <b>{1}</b>, {2}% → <b>{3}%</b>', K_MIT[1][3], my(K_MIT[1][2]), K_R[1][1], K_MIT[1][1]), { w: 460, cls: 'crx-tag green' }) +
      kk.box('new', 20, 300, f('期待値 {0} + 対策費 {1} = <b>{2}</b>({3}%):<b>{4}</b> 減少', my(K_E3), my(K_MC), my(K_NEW), kPct(K_NEW), my(K_E0 - K_NEW)), { w: 460, cls: 'crx-tag green' }) +
      kk.box('own', 20, 40, hd('発注者側には別のリスクがある') +
        fld(f('借入 {0}、金利 +{1} pt', my(K_LOAN), K_DR), f('年 +{0}', my(K_INT))) +
        fld(f('キャップレート {0}% → {1}%', K_CAP0, K_CAP1.toFixed(1)), f('{0} → {1}', my(kVal(K_CAP0)), my(kVal(K_CAP1)))) +
        li('工事が完璧でも、金利や市場利回りの変化で開発利益が消えることがあります。', 'bad') +
        li('対策:固定金利やヘッジ付きの借入、竣工前のプレリーシング、低めのLTV。'), { w: 760, cls: 'card blue crx-card' }) +
      kk.moral('登録簿は報告書ではなくToDoリスト:金額にし、担当を決め、早めに動く'),
    steps: [
      { line: N2.at('h', 'what'), say: '<b>リスク登録簿</b>は、起こりうる問題の一覧です。各行に原因、事象、コストや工期への影響を書きます。', run: function (a) {
        kk.paint(a, 'tbl what'); kk.wires(a, ''); a.text(kk.id('tbl'), kTbl(0)); kDots(a, 1);
      }, wait: 3800 },
      { line: N2.at('own', 'h2', 'ev'), say: '各リスクに<b>発生確率</b>、<b>影響額</b>、<b>担当</b>を付けます。確率 × 影響額が期待コストです。', run: function (a) {
        kk.paint(a, 'tbl'); kk.wires(a, ''); a.text(kk.id('tbl'), kTbl(1)); kDots(a, 1);
      }, wait: 4200 },
      { line: N2.at('map'), say: f('図にします。赤い点が期待コストの大きいもの:地盤 <b>{0}</b> と鋼材 <b>{1}</b>。ここから手を打ちます。', my(kEv(K_R[0][1], K_R[0][2])), my(kEv(K_R[1][1], K_R[1][2]))), run: function (a) {
        kk.paint(a, 'tbl ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(1)); kDots(a, 1);
      }, wait: 4000 },
      { line: N2.at('tot'), say: f('期待コストの合計は <b>{0}</b>、契約額の {1}% です。勘ではなく根拠のある<b>予備費</b>になります。', my(K_E0), kPct(K_E0)), run: function (a) {
        kk.paint(a, 'tbl tot ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(1)); kDots(a, 1);
      }, wait: 4000 },
      { line: N2.at('h3', 'm0'), say: f('価格確定前に {0} をかけて<b>追加ボーリング調査</b>をします。地盤リスクは {1}% から {2}% に下がります。', my(K_MIT[0][2]), K_R[0][1], K_MIT[0][1]), run: function (a) {
        kk.paint(a, 'tbl m0 ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(2)); kDots(a, 2);
      }, wait: 4000 },
      { line: N2.at('m1'), say: f('{0} を払ってメーカーと<b>鋼材価格を固定</b>します。このリスクは {1}% から {2}% に下がります。', my(K_MIT[1][2]), K_R[1][1], K_MIT[1][1]), run: function (a) {
        kk.paint(a, 'tbl m1 ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(3)); kDots(a, 3);
      }, wait: 4000 },
      { line: N2.at('new'), say: f('期待コストは {0}、対策費 {1} を足して <b>{2}</b>。{1} の支出で期待コストを {3} 減らせました。', my(K_E3), my(K_MC), my(K_NEW), my(K_E0 - K_E3)), run: function (a) {
        kk.paint(a, 'tbl new ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(3)); kDots(a, 3);
      }, wait: 4200 },
      { line: N2.at('h4', 'rate', 'capr'), say: f('発注者にも別のリスクがあります。借入金利 +{0} pt で年 {1}、キャップレート {2}% なら価値は <b>{3}</b> に下がります。', K_DR, my(K_INT), K_CAP1.toFixed(1), my(kVal(K_CAP1))), run: function (a) {
        kk.paint(a, 'own'); kk.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('own', 'new'), say: '登録簿は<b>毎月</b>見直します。終わったリスクを閉じ、新しいリスクを加え、各対策に担当と期日があるか確認します。', run: function (a) {
        kk.paint(a, 'tbl new moral ' + K_CH); kk.wires(a, 'ax'); a.text(kk.id('tbl'), kTbl(3)); kDots(a, 3);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Digital and AI use cases ======================= */
  /* Use cases scored 1–5 for value and feasibility (data, process, risk). Business case: Minato Property Services, a fictional PM firm. */
  var U_UC = [['🚁', 'ドローンと360°写真による進捗管理', '施工', 3, 4], ['🦺', 'カメラAIによる現場の安全管理', '施工', 5, 2],
    ['📑', 'AIによる賃貸借契約の要約', '運営', 4, 4], ['🛠️', '予知保全(空調、エレベーター)', '運営', 4, 2],
    ['🧩', '生成AIによるレイアウト案', '設計', 2, 3], ['🏷️', '自動査定モデル', '売買', 2, 2]];
  var uQ = function (r) { return r[3] >= 3 && r[4] >= 3 ? 'win' : r[3] >= 3 ? 'bet' : 'later'; };
  var U_LEASES = 1200, U_H0 = 3, U_H1 = 1, U_RATE = 5000;
  var U_HS = U_LEASES * (U_H0 - U_H1), U_SAVE = U_HS * U_RATE / 1e6, U_SET = 8, U_RUN = 3, U_NET = U_SAVE - U_RUN;
  var U_PB = Math.round(12 * U_SET / U_NET);
  if (U_UC.filter(function (r) { return uQ(r) === 'win'; }).length !== 2 || U_HS !== 2400 || U_SAVE !== 12 || U_NET !== 9 || U_PB !== 11) throw new Error('cr-digital-ai: data drifted');
  var N3 = notes('cr-digital-ai', [
    ['h', '# バリューチェーン上のユースケース'],
    ['list', '設計・施工・運営・売買:候補は6つ'],
    ['score', 'それぞれ1〜5で採点:価値と実現性(データ、業務、リスク)'],
    ['quad', 'まずクイックウィン・大きな賭けはデータ整備から・残りは保留'],
    ['b1', ''],
    ['h2', '# ビジネスケース:AIによる契約要約'],
    ['man', f('現状:年 {0} 件 × 手作業 {1} 時間 = {2} 時間', num(U_LEASES), U_H0, num(U_LEASES * U_H0))],
    ['ai', f('AIの下書き+人の確認:1件 {0} 時間 → {1} 時間削減 = {2}', U_H1, num(U_HS), my(U_SAVE))],
    ['pay', f('導入費 {0} + 年 {1} → 年 {2} の純効果、回収は約 {3} か月', my(U_SET), my(U_RUN), my(U_NET), U_PB)],
    ['b2', ''],
    ['h3', '# 安全に運用する'],
    ['loop', '全項目を人が原本のページと照合する'],
    ['ctl', '精度を測り、個人情報を守り、ベンダーを替えられるようにする']
  ]);
  var ku = kit('u');
  var UX = function (v) { return Math.round(60 + (v - 0.5) * 80); }, UY = function (v) { return Math.round(340 - (v - 0.5) * 60); };
  var U_GX = [20, 275, 530], U_GY = [40, 160];
  var U_CARDS = U_UC.map(function (u, k) { return 'c' + k; }).join(' ');
  var U_DOTS = U_UC.map(function (u, k) { return 'd' + k; }).join(' ');
  var uLeg = function (hi) {
    return hd('ユースケース') + U_UC.map(function (u, k) {
      var q = uQ(u);
      return li('<b>' + (k + 1) + '.</b> ' + u[1], hi && q === 'win' ? 'ok' : '');
    }).join('');
  };
  var U_FLOW = [['📄', 'スキャンした契約書'], ['🤖', 'AIが主要条件を下書き'], ['🧑‍💼', '人が各項目を確認'], ['🗄️', 'PMシステム']];
  var U_FX = [20, 215, 410, 605];
  S.push({
    level: 'adv', id: 'cr-digital-ai', title: 'デジタルとAIのユースケース', pillar: 'デジタルとAI', file: 'digital-ai.md',
    tag: '<b>価値と実現性</b>でユースケースを選び、一つをビジネスケースで証明し、出力は<b>人が確認</b>し続けます。',
    code: N3.code,
    html: svg(ku.wire('ax', 'M 60 40 L 60 340 L 460 340', { cls: 'crx-ax', marker: 'none' }) +
        [0, 1, 2].map(function (k) { return ku.wire('fw' + k, 'M ' + (U_FX[k] + 176) + ' 84 L ' + (U_FX[k + 1] - 4) + ' 84', {}); }).join('')) +
      U_UC.map(function (u, k) {
        return ku.box('c' + k, U_GX[k % 3], U_GY[Math.floor(k / 3)], '<span class="crx-ico">' + u[0] + '</span><b>' + u[1] + '</b><small>' + u[2] + '</small>', { w: 250, h: 104, cls: 'crx-node blue' });
      }).join('') +
      ku.box('z0', UX(2.5), 40, '<span class="crx-zl">クイックウィン</span>', { w: 460 - UX(2.5), h: UY(2.5) - 40, cls: 'crx-zone green' }) +
      ku.box('z1', 60, 40, '<span class="crx-zl">大きな賭け</span>', { w: UX(2.5) - 60, h: UY(2.5) - 40, cls: 'crx-zone amber' }) +
      ku.box('z2', 60, UY(2.5), '<span class="crx-zl">後回し</span>', { w: 400, h: 340 - UY(2.5), cls: 'crx-zone gray' }) +
      U_UC.map(function (u, k) { return ku.box('d' + k, UX(u[4]) - 13, UY(u[3]) - 13, String(k + 1), { w: 26, h: 26, cls: 'crx-dot crx-a-dot blue' }); }).join('') +
      ku.box('xl', 160, 348, '実現性 →', { w: 200, cls: 'crx-ax crx-c' }) +
      ku.box('yl', 66, 22, '↑ 価値', { w: 120, cls: 'crx-ax' }) +
      ku.box('leg', 490, 40, uLeg(false), { w: 290, cls: 'card gray crx-card' }) +
      ku.box('man', 20, 40, hd('現状(手作業)') + fld('年間の契約数', num(U_LEASES)) + fld('1件あたりの時間', U_H0) +
        fld('年間の時間', num(U_LEASES * U_H0)) + li('担当者が契約書を1件ずつ読み、賃料、期間、フリーレント、中途解約条項、更新条件を探します。'), { w: 370, cls: 'card gray crx-card' }) +
      ku.box('ai', 410, 40, hd('AIの下書き+人の確認') + fld('1件あたりの時間', U_H1) + fld('年間の時間', num(U_LEASES * U_H1)) +
        fld('削減時間', num(U_HS)) + fld(f('時給 ¥{0} での価値', num(U_RATE)), my(U_SAVE)), { w: 370, cls: 'card green crx-card' }) +
      ku.box('pay', 20, 290, f('導入 {0} + 運用 年 {1} → 純効果 <b>年 {2}</b>、回収は約 <b>{3} か月</b>', my(U_SET), my(U_RUN), my(U_NET), U_PB), { w: 760, cls: 'crx-tag green' }) +
      U_FLOW.map(function (s, k) { return ku.box('f' + k, U_FX[k], 44, '<span class="crx-ico">' + s[0] + '</span><b>' + s[1] + '</b>', { w: 176, h: 80, cls: 'crx-node ' + (k === 2 ? 'amber' : 'blue') }); }).join('') +
      ku.box('loop', 20, 150, hd('人が確認を続ける理由') +
        li('モデルはフリーレント期間や解約日などの条項を読み違えることがあります。1項目の誤りが削減額全体より高くつくこともあります。', 'bad') +
        li('抽出した各項目は<b>原本のページ</b>にリンクしているので、確認者は数秒で照合できます。', 'ok'), { w: 760, cls: 'card amber crx-card' }) +
      ku.box('ctl', 20, 150, hd('管理策とKPI') +
        li('確認後の項目精度(毎月サンプルで検証)、1件あたりの時間、修正された項目の割合。') +
        li('契約書には<b>個人情報</b>が含まれます。個人情報のルールを守り、アクセスを絞り、ベンダーの保存先を確認します。') +
        li('データは自社のシステムに保持し、後でベンダーを替えられるようにします。'), { w: 760, cls: 'card purple crx-card' }) +
      ku.moral('データがある所から始め、出力は人が確認する'),
    steps: [
      { line: N3.at('h', 'list'), say: '設計・施工から運営・売却まで、バリューチェーン全体にわたる6つの<b>デジタル・AIのユースケース</b>候補です。', run: function (a) {
        ku.paint(a, U_CARDS); ku.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('score'), say: 'それぞれを<b>価値</b>と<b>実現性</b>で採点します。データはあるか、業務の流れはあるか、間違えたときの影響はどれほどか。', run: function (a) {
        ku.paint(a, 'xl yl leg ' + U_DOTS); ku.wires(a, 'ax'); a.text(ku.id('leg'), uLeg(false));
      }, wait: 4000 },
      { line: N3.at('quad'), say: '<b>クイックウィン</b>は進捗写真と契約要約の2つ。安全カメラと予知保全は、まずデータが必要な<b>大きな賭け</b>です。', run: function (a) {
        ku.paint(a, 'z0 z1 z2 xl yl leg ' + U_DOTS); ku.wires(a, 'ax'); a.text(ku.id('leg'), uLeg(true));
      }, wait: 4400 },
      { line: N3.at('h2', 'man'), say: f('プロパティマネージャーの<b>契約要約</b>を例にします。年 {0} 件、手作業で1件 {1} 時間、合計 {2} 時間です。', num(U_LEASES), U_H0, num(U_LEASES * U_H0)), run: function (a) {
        ku.paint(a, 'man'); ku.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('ai'), say: f('AIが主要条件を下書きし、人が確認して1件 {0} 時間。{1} 時間の削減で、年 <b>{2}</b> の価値になります。', U_H1, num(U_HS), my(U_SAVE)), run: function (a) {
        ku.paint(a, 'man ai'); ku.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('pay'), say: f('費用を引きます。導入 {0}、運用 年 {1}。純効果は<b>年 {2}</b>、約 {3} か月で回収できます。', my(U_SET), my(U_RUN), my(U_NET), U_PB), run: function (a) {
        ku.paint(a, 'man ai pay'); ku.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('h3', 'loop'), say: '<b>人が確認する</b>業務フローにします。各項目は原本のページにリンクし、未確認のものはPMシステムに入れません。', run: function (a) {
        ku.paint(a, 'f0 f1 f2 f3 loop'); ku.wires(a, 'fw0 fw1 fw2'); ku.mark(a, 'f0 f1 f2 f3', 'f2', 'crx-on');
        a.send(ku.id('f1'), ku.id('f2'), '下書き'); a.later(700, function () { a.send(ku.id('f2'), ku.id('f3'), '✓', 'ok'); });
      }, wait: 4400 },
      { line: N3.at('ctl'), say: 'あとは他のシステムと同じく運用します。<b>精度を測り</b>、契約書の個人情報を守り、ベンダーを替えられるようデータを手元に置きます。', run: function (a) {
        ku.paint(a, 'f0 f1 f2 f3 ctl'); ku.wires(a, 'fw0 fw1 fw2'); ku.mark(a, 'f0 f1 f2 f3', '', 'crx-on');
      }, wait: 4200 },
      { line: N3.at('quad', 'pay', 'loop'), say: '良いAIプロジェクトは<b>データがすでにある所</b>から始め、回収を金額で示し、結果の責任は人が持ちます。', run: function (a) {
        ku.paint(a, 'z0 z1 z2 xl yl leg moral ' + U_DOTS); ku.wires(a, 'ax'); a.text(ku.id('leg'), uLeg(true));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-permits': {
      facts: [
        ['用途地域', '日本の土地利用の区分。地域ごとに建てられる用途と、容積率・建ぺい率などの上限が決まります。'],
        ['容積率', '延床面積 ÷ 敷地面積。日本では前面道路の幅員によってさらに制限されることがあります。'],
        ['建ぺい率', '建築面積 ÷ 敷地面積。'],
        ['建築確認', '着工前に、図面が建築基準法に適合しているかを審査する手続きです。'],
        ['検査済証', '完了検査に合格すると交付されます。'],
        ['建設業法', '建設業の許可と、建設工事の請負契約に関するルールを定めた法律。']
      ],
      pitfalls: [
        '先に設計して後から用途地域を確認し、設計変更で階数や数か月を失う。',
        '容積率だけで規模が決まると思い込む。高さ制限、日影規制、道路幅員でさらに減ることがあります。',
        '工程や入札で2024年の労働時間ルールを無視し、開業日が遅れる。',
        '古い建物を検査済証の有無を確かめずに買う。'
      ],
      uses: [
        '開発会社は土地の入札前に用途地域の「ボリュームチェック」を行います。',
        '金融機関や買主はデューデリジェンスで確認済証と検査済証を求めます。',
        '施工会社は法定労働時間と現場閉所を前提に工程を組みます。'
      ],
      interview: [
        { q: '1,000 m² の敷地で容積率が400%です。延床面積はどこまで建てられますか?', a: '最大 4,000 m² です。ただし道路幅員、高さ、日影などの制限や、何を床面積に算入するかで変わります。' },
        { q: '建物を買うとき、検査済証はなぜ重要ですか?', a: '承認された図面どおりに完了検査に合格した証明だからです。ないと融資、売却、用途変更がずっと難しくなることがあります。' }
      ]
    },
    'cr-risk-register': {
      facts: [
        ['リスク登録簿', '原因、影響、確率、影響額、担当、対策、状況を記録し、更新し続けるリスクの一覧。'],
        ['期待値', '確率 × 影響額。リスクの順位付けと予備費の算定に使える簡単な方法。'],
        ['予備費', '既知のリスクのために確保するお金と時間。明確な手続きを経てのみ使います。'],
        ['リスク担当', 'リスクを見張り、対処する責任を持つ一者。通常は最もうまく制御できる当事者です。'],
        ['低減策', '調査、価格固定での購買、早期の設計チェックなど、確率か影響額を下げる行動。'],
        ['LTV(借入比率)', '借入額 ÷ 物件価値。金融機関が上限を設けており、価値が下がると抵触することがあります。']
      ],
      pitfalls: [
        '入札時に一度書いたきりで更新しない登録簿。',
        '担当のないリスク、または最も制御できない当事者にすべてを負わせること。',
        '予備費を、本来見積もったリスクではなく範囲変更に使ってしまう。',
        '工事のリスクだけを見て、発注者の結果をもっと大きく動かす金利や利回りを見落とす。'
      ],
      uses: [
        '入札審査:予備費を一律の率ではなく登録簿から見積もる。',
        '月例のプロジェクト会議:上位リスク、対策、担当を見直す。',
        '開発会社は投資を決める前に、金利やキャップレートの変化でリターンをストレステストします。'
      ],
      interview: [
        { q: '発生確率25%、影響額 ¥80M のリスクの期待コストはいくらですか?', a: '¥20M です。登録簿全体の期待コストを合計すると根拠のある予備費になりますが、大きな事象が一つ起きればそれを超えることもあります。' },
        { q: '地盤条件のリスクは誰が持つべきですか?', a: '契約によりますが、多くは発注者です。価格確定前の地盤調査を管理できるからです。施工会社に負わせると、たいてい価格が上がります。' }
      ]
    },
    'cr-digital-ai': {
      facts: [
        ['リアリティキャプチャ', 'ドローン、レーザースキャン、360°写真で現場を記録し、進捗や品質の確認に使うこと。'],
        ['契約要約(リース・アブストラクション)', '賃貸借契約書から主要条件(賃料、期間、オプション、義務)を抜き出してシステムに入れること。'],
        ['予知保全', 'センサーや修理の履歴を使い、設備が壊れる前に直すこと。'],
        ['自動査定モデル(AVM)', '取引データから不動産の価値を推定する統計モデル。'],
        ['ヒューマン・イン・ザ・ループ', 'AIの出力を使う前に、人が確認または承認すること。']
      ],
      pitfalls: [
        'データと明確な担当があるものではなく、一番派手なユースケースから始める。',
        '導入・運用・確認のコストを引かずに削減時間だけを数える。',
        'AIの出力を確認せずに契約や賃料システムに流す。',
        'プライバシーを無視する。契約書や現場の映像には個人情報が含まれることがあります。'
      ],
      uses: [
        '施工会社は現場写真を工程表やモデルと比べて進捗を管理します。',
        'プロパティマネージャーは契約を要約してレントロールを作り、重要な期日を管理します。',
        '設備管理チームはセンサーデータで保全を計画し、エネルギー使用を減らします。'
      ],
      interview: [
        { q: 'プロパティマネージャーの最初のAIユースケースをどう選びますか?', a: '候補を価値と実現性(データ、業務、リスク)で採点し、契約要約のようなクイックウィンを選び、金額でビジネスケースを作り、人の確認と精度KPIを付けてパイロットを行います。' },
        { q: '契約要約で人が確認を続けるのはなぜですか?', a: 'フリーレント期間など一つの条項の読み違いが、削減した時間以上の損失になりえるからです。各項目を原本のページにリンクすれば、確認は速く済みます。' }
      ]
    }
  });
})();
