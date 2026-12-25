/* Elderly & Nursing Care track — Foundations lessons (level 'core'): Japan's long-term care insurance,
 * care-need certification and the service types.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the note
 * line(s) it illustrates, found by their full text (the finder throws if a line is missing).
 * Every step paints its full end state: paint() shows exactly the listed items and hides the rest, wires()
 * draws exactly the listed wires, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described as of 2026. People, companies and figures are fictional examples.
 * General education, not legal, medical or financial advice. CSS: core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-c-', K = 'telderlycar-';
  var $ = function (k) { return P + k; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Units {0} of {1}', 5, 9): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + K + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('elderly-care ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  /* item registry: every stage item of the current lesson starts hidden and is listed for paint() */
  var reg = [], wreg = [];
  var begin = function () { reg = []; wreg = []; };
  var X = function (k, x, y, html, o) {
    o = o || {}; reg.push(k);
    return I($(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var node = function (k, x, y, w, h, t, s, tone) { return X(k, x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: K + 'node ' + tone }); };
  var card = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: 'card ' + K + 'card ' + tone }); };
  var tag = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: K + 'tag ' + (tone || 'gray') }); };
  var cap = function (k, x, y, w, html) { return X(k, x, y, html, { w: w, cls: K + 'cap' }); };
  var blk = function (k, x, y, w, h, b, s, tone) { return X(k, x, y, '<b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : ''), { w: w, h: h, cls: K + 'blk ' + tone }); };
  var big = function (k, x, y, w, b, s, tone) { return X(k, x, y, b + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: K + 'big ' + (tone || '') }); };
  /* one bar row: label (w lw) + bar (width bw) + optional value after the bar */
  var barRow = function (k, x, y, lw, bw, h, label, val, tone) {
    return X(k + 'l', x, y, label, { w: lw, h: h, cls: K + 'blab' }) +
      X(k, x + lw + 10, y, '', { w: Math.max(6, bw), h: h, cls: K + 'bar ' + tone }) +
      X(k + 'v', x + lw + 16 + Math.max(6, bw), y, val, { w: 110, h: h, cls: K + 'val' });
  };
  var W = function (k, d, o) { wreg.push(k); return wire($(k), d, o); };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide(off.map($).join(' '));
    if (on.length) a.show(on.map($).join(' '));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), K + c); else a.rm($(k), K + c); }); };
  /* expand 'x*' shorthands: 'v*' with n=5 -> v0..v4, plus the bar row label/value parts with 'r#' */
  var rows = function (p, n) { var r = []; range(n).forEach(function (k) { r.push(p + k, p + k + 'l', p + k + 'v'); }); return r; };
  /* lesson(o): o.notes (array), o.html, o.wires (svg inner), o.moral, o.steps [{ at: [...], say, side, on: [...], w: [...], fx, wait }] */
  var lesson = function (o) {
    var at = finder(o.id, o.notes);
    var all = reg.concat(['side', 'moral']), wall = wreg.slice();
    var html = (wall.length ? svg(o.wires) : '') + o.html +
      I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + K + 'side hidden' }) +
      I($('moral'), 20, 396, '<span>' + o.moral + '</span>', { w: 760, cls: 'moral ' + K + 'moral hidden' });
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: html,
      steps: o.steps.map(function (s) {
        return {
          line: at.apply(null, s.at), say: s.say, wait: s.wait || 3800,
          run: function (a) {
            var on = s.on.slice();
            if (s.side) { a.text($('side'), s.side); on.push('side'); }
            if (s.moral) on.push('moral');
            paint(a, all, on); wires(a, wall, s.w || []);
            if (o.reset) o.reset(a);
            if (s.fx) s.fx(a);
          }
        };
      })
    };
  };

  var S = [];

  /* ======================= 1. Long-term care insurance: who pays ======================= */
  var LT_UNITS = 18000, LT_YPU = 10, LT_BILL = LT_UNITS * LT_YPU;
  var LT_COPAYS = [10, 20, 30];
  var LT_USER = LT_BILL * LT_COPAYS[0] / 100, LT_INS = LT_BILL - LT_USER;
  /* funding of home-service benefits, 2024–2026, % : [label, pct, tone] */
  var LT_FUND = [['第1号保険料（65歳以上）', 23, 'green'], ['第2号保険料（40〜64歳）', 27, 'blue'],
    ['国', 25, 'purple'], ['都道府県', 12.5, 'amber'], ['市町村', 12.5, 'gray']];
  var LT_PREM = LT_FUND[0][1] + LT_FUND[1][1], LT_TAX = sum(LT_FUND.slice(2).map(function (r) { return r[1]; }));
  var LT_CHAIN = [['申請', '市町村の窓口で', 'blue'], ['認定', '要介護度 要支援 / 要介護', 'purple'], ['計画', 'ケアマネジャーが計画を作る', 'green'],
    ['提供', '在宅・通所・施設のケア', 'amber'], ['記録', '何を、誰がしたか', 'gray'], ['請求', '毎月、国保連へ', 'red']];
  if (LT_BILL !== 180000 || LT_USER !== 18000 || LT_INS !== 162000 || LT_PREM !== 50 || LT_TAX !== 50 ||
    LT_BILL * LT_COPAYS[2] / 100 !== 54000) throw new Error('ec-ltci: data');
  var LT_PX = 8;
  begin();
  S.push(lesson({
    level: 'core', id: 'ec-ltci', title: '介護保険：誰が払うのか', pillar: 'ビジネス', file: 'ltci.md',
    tag: '40歳以上の全員が保険料を払い、<b>要介護認定</b>を受けると1〜3割の自己負担でサービスを使えます。',
    notes: [
      '# 介護保険',
      '2000年4月に開始、市町村が運営',
      '介護を家族だけでなく保険で支える',
      '',
      '# 誰が加入するか',
      '- 第1号：65歳以上の全員',
      '- 第2号：医療保険に入っている40〜64歳',
      '- 第2号は16の特定疾病の場合だけ対象',
      '',
      '# お金の出どころ',
      '- 50%は第1号と第2号の保険料',
      '- 50%は税金：国、都道府県、市町村',
      '',
      '# 田中さんの1か月（架空）',
      'サービス 18,000単位 × ¥10 = ¥180,000',
      '自己負担1割 = ¥18,000、保険から¥162,000',
      '- 所得が高い人は2割か3割',
      '',
      '# バリューチェーン',
      '申請 → 認定 → 計画 → 提供 → 記録 → 請求',
      '',
      '# まとめ',
      '40歳以上が全員払い、認定でサービスが使える'
    ],
    wires: W('w0', 'M 200 104 L 120 170', {}) + W('w1', 'M 280 104 L 350 170', {}) + W('w2', 'M 190 202 L 268 202', {}) +
      range(5).map(function (k) { return W('cw' + k, 'M 230 ' + (84 + k * 56) + ' L 230 ' + (96 + k * 56), {}); }).join(''),
    html:
      node('muni', 140, 40, 200, 64, '市町村', '保険者', 'purple') +
      node('user', 20, 170, 170, 64, '田中さん、82歳', '被保険者', 'blue') +
      node('prov', 270, 170, 170, 64, '介護事業者', '訪問介護、デイサービス', 'green') +
      tag('before', 20, 270, 420, '2000年以前：家族か、市町村が決める福祉', 'gray') +
      tag('since', 20, 314, 420, '2000年以降：社会保険。利用者がサービスを選ぶ', 'green') +
      blk('a0', 20, 50, 140, 70, '0–39', '加入しない', 'gray') +
      blk('a1', 165, 50, 135, 70, '40–64', '第2号', 'blue') +
      blk('a2', 305, 50, 135, 70, '65+', '第1号', 'green') +
      card('c1', 20, 150, 205, hd('第1号（65歳以上）') + li('保険料は市町村が3年ごとに決める') + li('多くは年金から天引き'), 'green') +
      card('c2', 235, 150, 205, hd('第2号（40〜64歳）') + li('保険料は医療保険に上乗せ') + li('事業主が約半分を負担'), 'blue') +
      card('dis', 20, 150, 420, hd('第2号：16の特定疾病だけ') +
        li('例：若年性認知症、末期がん、関節リウマチ、脳血管疾患') +
        li('55歳で転んで足を折った場合は対象に<b>ならない</b>'), 'blue') +
      cap('fh', 20, 40, 420, '在宅サービスの給付¥100の出どころ（2024〜2026年）') +
      LT_FUND.map(function (r, k) { return barRow('f' + k, 20, 80 + k * 44, 150, r[1] * LT_PX, 32, r[0], r[1] + '%', r[2]); }).join('') +
      tag('fp', 20, 312, 205, f('保険料 {0}%', LT_PREM), 'blue') +
      tag('ft', 235, 312, 205, f('税金 {0}%', LT_TAX), 'purple') +
      cap('bh', 20, 40, 420, '田中さん、要介護2 · 在宅と通所のサービス1か月分') +
      big('bt', 20, 76, 420, yen(LT_BILL), f('{0}単位 × 1単位{1}', num(LT_UNITS), yen(LT_YPU)), 'gray') +
      barRow('b0', 20, 170, 120, Math.round(LT_USER / 1000 * 1.4), 38, '自己負担 1割', yen(LT_USER), 'blue') +
      barRow('b1', 20, 222, 120, Math.round(LT_INS / 1000 * 1.4), 38, '保険 9割', yen(LT_INS), 'purple') +
      LT_COPAYS.map(function (c, k) {
        return tag('t' + k, 20, 290 + k * 34, 420, f('自己負担{0}% → {1}', c, yen(LT_BILL * c / 100)) + ['  · 多くの人', '  · 所得が高い人', '  · 所得が最も高い人'][k], ['blue', 'amber', 'red'][k]);
      }).join('') +
      LT_CHAIN.map(function (c, k) { return node('v' + k, 40, 40 + k * 56, 380, 44, (k + 1) + ' · ' + c[0], c[1], c[2]); }).join(''),
    moral: '40歳以上が全員払い、要介護認定でサービスが使える',
    steps: [
      { at: ['# 介護保険', '2000年4月に開始、市町村が運営'], on: ['muni', 'user', 'prov'],
        say: '日本の高齢者介護は<b>介護保険</b>で支えられています。2000年4月に始まり、各<b>市町村</b>が運営しています。',
        side: hd('3つの立場') + li('<b>市町村</b>（市、町、村）：保険者。保険料を集め、要介護認定をします。') +
          li('<b>被保険者</b>：保険料を払い、サービスを使います。') + li('<b>介護事業者</b>：ケアを提供し、報酬を請求します。') },
      { at: ['介護を家族だけでなく保険で支える'], on: ['muni', 'user', 'prov', 'before', 'since'], w: ['w0', 'w1', 'w2'],
        say: '2000年以前、介護は主に<b>家族</b>が担っていました。今は<b>社会保険</b>で、利用者がサービスを選び、事業者と契約します。',
        side: hd('つくられた理由') + li('長生きになり、家族は小さく、離れて暮らすことも多くなりました。') +
          li('介護は「市町村が与える福祉」から<b>保険料を払って得る権利</b>に変わりました。'),
        fx: function (a) { a.send($('user'), $('prov'), 'contract'); } },
      { at: ['# 誰が加入するか', '- 第1号：65歳以上の全員', '- 第2号：医療保険に入っている40〜64歳'], on: ['a0', 'a1', 'a2', 'c1', 'c2'],
        say: '<b>65歳以上</b>は第1号、医療保険に入っている<b>40〜64歳</b>は第2号です。どちらも保険料を払います。',
        side: hd('2つの被保険者') + li('<b>第1号</b>（第1号被保険者）：65歳以上。') +
          li('<b>第2号</b>（第2号被保険者）：40〜64歳で医療保険の加入者。') + li('40歳未満：加入せず、保険料もなし。') },
      { at: ['- 第2号は16の特定疾病の場合だけ対象'], on: ['a0', 'a1', 'a2', 'dis'],
        say: '第1号は原因を問わずサービスを使えます。第2号は<b>16の特定疾病</b>が原因の場合だけ対象です。',
        side: hd('特定疾病') + li('加齢に関係する病気で、法令で決められています。') +
          li('40〜64歳の事故やほかの病気は、障害福祉など別の制度で支えます。'),
        fx: function (a) { a.flash($('a1')); } },
      { at: ['# お金の出どころ', '- 50%は第1号と第2号の保険料', '- 50%は税金：国、都道府県、市町村'],
        on: ['fh', 'fp', 'ft'].concat(rows('f', 5)),
        say: f('給付は<b>{0}%が保険料</b>、<b>{1}%が税金</b>です。2024〜2026年は65歳以上が{2}%、40〜64歳が{3}%を負担します。', LT_PREM, LT_TAX, LT_FUND[0][1], LT_FUND[1][1]),
        side: hd('負担の割合') + li('保険料の割合は年代別の人口で決まり、3年ごとに見直されます。') +
          li('施設の給付では国が20%、都道府県が17.5%を負担します。') + li('利用者の自己負担はこれとは別です。') },
      { at: ['# 田中さんの1か月（架空）', 'サービス 18,000単位 × ¥10 = ¥180,000', '自己負担1割 = ¥18,000、保険から¥162,000'],
        on: ['bh', 'bt'].concat(rows('b', 2)),
        say: f('サービスの価格は<b>単位</b>で決まります。田中さんは{0}単位 = {1}を使います。本人が<b>{2}</b>、保険が<b>{3}</b>を払います。', num(LT_UNITS), yen(LT_BILL), yen(LT_USER), yen(LT_INS)),
        side: hd('円ではなく単位') + li(f('基本は1単位{0}。大都市では1単位の価格が高くなります（最大¥11.40）。', yen(LT_YPU))) +
          li('事業者が自己負担を集め、残りを請求します。') },
      { at: ['- 所得が高い人は2割か3割'], on: ['bh', 'bt', 't0', 't1', 't2'].concat(rows('b', 2)),
        say: f('多くの人は<b>{0}%</b>です。所得が高い65歳以上は<b>{1}%か{2}%</b>です。', LT_COPAYS[0], LT_COPAYS[1], LT_COPAYS[2]),
        side: hd('自己負担のルール') + li('割合は所得で決まり、負担割合証に書かれています。') +
          li('<b>月の上限</b>（高額介護サービス費）を超えた自己負担は、所得に応じて払い戻されます。') },
      { at: ['# バリューチェーン', '申請 → 認定 → 計画 → 提供 → 記録 → 請求'], on: keys('v', 6), w: keys('cw', 5),
        say: 'バリューチェーンは<b>申請から請求</b>まで続きます。お金が事業者に届くのは最後、ケアを記録して請求したあとです。',
        side: hd('どの段階もデータを生む') + li('認定結果、ケアプラン、サービス記録、請求。') +
          li('データが合わないと、請求は支払われずに戻ってきます。'),
        fx: function (a) { range(5).forEach(function (k) { a.later(k * 300, function () { a.send($('v' + k), $('v' + (k + 1)), '▪'); }); }); } },
      { at: ['# まとめ', '40歳以上が全員払い、認定でサービスが使える'], on: keys('v', 6), w: keys('cw', 5), moral: true,
        say: '介護保険は<b>40歳以上の全員</b>の保険料と税金を集め、<b>要介護認定</b>で使える人を決めます。',
        side: hd('覚えておくこと') + li('保険者 = 市町村。') + li('財源 = 保険料50% + 税金50%。') + li('自己負担 = 1割、2割、3割。') }
    ]
  }));

  /* ======================= 2. Getting certified ======================= */
  /* levels: [label, monthly limit in units, minutes from, tone] — limits for home services, as of 2026 */
  var CT_LV = [['要支援1', 5032, '25–32', 'gray'], ['要支援2', 10531, '32–50', 'gray'], ['要介護1', 16765, '32–50', 'blue'],
    ['要介護2', 19705, '50–70', 'blue'], ['要介護3', 27048, '70–90', 'purple'], ['要介護4', 30938, '90–110', 'purple'], ['要介護5', 36217, '110+', 'red']];
  var CT_MIN = 58, CT_LEVEL = 3;                 /* Mrs. Sato: estimated 58 minutes a day → Care 2 */
  var CT_LIMIT = CT_LV[CT_LEVEL][1], CT_PLAN = 21000, CT_OVER = CT_PLAN - CT_LIMIT;
  var CT_COPAY = CT_LIMIT * 10 / 10, CT_FULL = CT_OVER * 10, CT_PAY = CT_COPAY + CT_FULL;
  if (CT_LIMIT !== 19705 || CT_OVER !== 1295 || CT_COPAY !== 19705 || CT_FULL !== 12950 || CT_PAY !== 32655 ||
    CT_MIN < 50 || CT_MIN >= 70 || CT_LV.length !== 7) throw new Error('ec-certify: data');
  var CT_PX = 1 / 120;
  var CT_FLOW = [['申請', '市町村の窓口', 'blue'], ['訪問調査', '74項目', 'green'], ['医師', '意見書', 'green'],
    ['一次判定', 'コンピューター', 'amber'], ['二次判定', '専門家の審査会', 'purple'], ['結果', '要介護度', 'red']];
  begin();
  S.push(lesson({
    level: 'core', id: 'ec-certify', title: '要介護認定：7つの区分', pillar: '対象者', file: 'certify.md',
    tag: '訪問調査、医師の意見書、2回の判定で<b>7つの区分</b>の1つが決まり、区分が月の予算を決めます。',
    notes: [
      '# 要介護認定',
      '本人か家族が市町村の窓口で申請',
      '',
      '# 2つの材料',
      '- 訪問調査：調査員が74項目を確認',
      '- かかりつけ医の意見書',
      '',
      '# 2回の判定',
      '- 一次：コンピューターが1日の介護時間を推計',
      '- 二次：専門家の審査会が区分を決める',
      '- 結果は原則30日以内',
      '',
      '# 7つの区分',
      '- 要支援1〜2：予防のサービス',
      '- 要介護1〜5：介護のサービス',
      '- または「非該当」',
      '',
      '# 在宅サービスの月の上限',
      '要支援1：5,032単位 … 要介護5：36,217単位',
      '上限を超えた分は利用者が10割負担',
      '',
      '# 更新',
      '区分は一定期間ごとに見直される',
      '',
      '# まとめ',
      '区分が決めるのは予算で、サービスではない'
    ],
    wires: range(5).map(function (k) { return W('fw' + k, 'M 230 ' + (82 + k * 54) + ' L 230 ' + (94 + k * 54), {}); }).join(''),
    html:
      CT_FLOW.map(function (c, k) { return node('s' + k, 60, 40 + k * 54, 340, 42, c[0], c[1], c[2]); }).join('') +
      card('vis', 20, 40, 420, hd('訪問調査：74項目（例）') + li('動作：寝返り、立ち上がり、歩行') +
        li('生活：食事、排泄、入浴、着替え') + li('認知：記憶、理解、行動') +
        li('医療：点滴、傷の処置、カテーテル'), 'green') +
      card('doc', 20, 254, 420, hd('主治医意見書') + li('病気、その安定の度合い、認知症、必要なケア'), 'green') +
      big('min', 20, 50, 420, f('1日{0}分', CT_MIN), '推計された介護時間（要介護認定等基準時間）', 'amber') +
      CT_LV.slice(2).map(function (l, k) {
        return blk('m' + k, 20 + k * 85, 160, 80, 56, l[2], l[0], l[3]);
      }).join('') +
      tag('cm', 20, 240, 420, '審査会：医師、看護師、福祉の専門職が確認', 'purple') +
      tag('cr', 20, 284, 420, f('結果：<b>{0}</b> · 有効期間あり', CT_LV[CT_LEVEL][0]), 'red') +
      cap('lh', 20, 34, 420, '在宅サービスの月の上限（単位）') +
      CT_LV.map(function (l, k) { return barRow('l' + k, 20, 62 + k * 40, 80, Math.round(l[1] * CT_PX), 30, l[0], num(l[1]), l[3]); }).join('') +
      cap('oh', 20, 40, 420, f('佐藤さん、{0} · 今月の計画 {1}単位', CT_LV[CT_LEVEL][0], num(CT_PLAN))) +
      barRow('o0', 20, 80, 130, Math.round(CT_LIMIT / 120), 36, f('上限内 {0}', num(CT_LIMIT)), f('自己負担 {0}', yen(CT_COPAY)), 'blue') +
      barRow('o1', 20, 130, 130, Math.round(CT_OVER / 120), 36, f('上限超過 {0}', num(CT_OVER)), f('全額 {0}', yen(CT_FULL)), 'red') +
      big('opay', 20, 200, 420, yen(CT_PAY), '佐藤さんが今月払う額（1単位¥10、自己負担1割）', 'red') +
      tag('ren', 20, 300, 420, '更新：区分はもう一度審査され、上がることも下がることもある', 'amber'),
    moral: '要介護度が月の予算を決め — 計画がその使い方を決める',
    reset: function (a) { mark(a, keys('m', 5), [], 'on'); mark(a, keys('s', 6), [], 'on'); },
    steps: [
      { at: ['# 要介護認定', '本人か家族が市町村の窓口で申請'], on: ['s0'],
        say: '保険が使えるのは<b>認定</b>のあとです。佐藤さんの娘さんが<b>市町村の窓口</b>で申請します。',
        side: hd('誰が申請できるか') + li('本人、家族、または代わりにケアマネジャーや地域包括支援センター。') +
          li('申請には介護保険被保険者証が必要です。'), fx: function (a) { mark(a, ['s0'], ['s0'], 'on'); } },
      { at: ['# 2つの材料', '- 訪問調査：調査員が74項目を確認'], on: ['vis'],
        say: '<b>調査員</b>が自宅を訪ね、<b>74項目</b>を確認します。動作、生活、記憶、医療のケアです。',
        side: hd('訪問調査（認定調査）') + li('市町村の職員か、委託を受けた機関が行います。') +
          li('診断名ではなく、本人が<b>実際にできること</b>を記録します。') + li('気になる点は特記事項に書きます。') },
      { at: ['- かかりつけ医の意見書'], on: ['vis', 'doc'],
        say: '<b>かかりつけ医</b>が意見書を書きます。病気、その安定の度合い、認知症のサインです。',
        side: hd('1人を2つの視点で') + li('調査員は日常生活を見ます。') + li('医師は病気を見ます。') +
          li('どちらも判定に使われます。') },
      { at: ['# 2回の判定', '- 一次：コンピューターが1日の介護時間を推計'], on: ['min'].concat(keys('m', 5)),
        say: f('コンピューターが回答を<b>1日あたりの推計介護時間</b>に変えます。佐藤さんは<b>{0}分</b>で、{1}の範囲です。', CT_MIN, CT_LV[CT_LEVEL][0]),
        side: hd('一次判定') + li('実際のケアの時間ではなく、全国のデータに基づく<b>必要度の目安</b>です。') +
          li('時間の範囲ごとに区分が対応します。') + li('要支援2と要介護1は同じ範囲です。状態の安定性と認知症で分かれます。'),
        fx: function (a) { mark(a, ['m1'], ['m1'], 'on'); } },
      { at: ['- 二次：専門家の審査会が区分を決める', '- 結果は原則30日以内'], on: ['min', 'cm', 'cr'].concat(keys('m', 5)),
        say: f('<b>専門家の審査会</b>がコンピューターの結果、調査員の特記事項、医師の意見書を読み、<b>{0}</b>と決めます。', CT_LV[CT_LEVEL][0]),
        side: hd('二次判定') + li('審査会（介護認定審査会）は区分を上げることも下げることもできます。') +
          li('市町村は原則として申請から<b>30日以内</b>に結果を送ります。'),
        fx: function (a) { mark(a, ['m1'], ['m1'], 'on'); a.flash($('cr')); } },
      { at: ['# 7つの区分', '- 要支援1〜2：予防のサービス', '- 要介護1〜5：介護のサービス', '- または「非該当」'],
        on: keys('s', 6), w: keys('fw', 5),
        say: '区分は<b>7つ</b>です。軽い人は要支援1〜2、重い人は要介護1〜5。非該当になる人もいます。',
        side: hd('7つの区分') + li('<b>要支援 1–2</b>：予防のサービス。地域包括支援センターが計画します。') +
          li('<b>要介護 1–5</b>：介護のサービス。ケアマネジャーが計画します。') + li('<b>非該当</b>：対象外。市町村の介護予防の事業は使えます。'),
        fx: function (a) { mark(a, ['s5'], ['s5'], 'on'); } },
      { at: ['# 在宅サービスの月の上限', '要支援1：5,032単位 … 要介護5：36,217単位'], on: ['lh'].concat(rows('l', 7)),
        say: f('区分ごとに在宅サービスの<b>月の上限</b>があり、{0}〜{1}単位です。', num(CT_LV[0][1]), num(CT_LV[6][1])),
        side: hd('区分支給限度基準額') + li('サービスの一覧ではなく、単位での予算です。') +
          li(f('{0}：{1}単位 ≈ 1単位¥10で{2}。', CT_LV[CT_LEVEL][0], num(CT_LIMIT), yen(CT_LIMIT * 10))) +
          li('施設は1日ごとの価格です。'), fx: function (a) { a.flash($('l' + CT_LEVEL)); } },
      { at: ['上限を超えた分は利用者が10割負担'], on: ['oh', 'opay'].concat(rows('o', 2)),
        say: f('佐藤さんの計画は{0}単位で、上限を{1}単位超えます。上限内は1割負担ですが、超えた<b>{1}単位は全額負担</b>です。', num(CT_PLAN), num(CT_OVER)),
        side: hd('上限を超えると') + li(f('上限内：{0}単位 × ¥10 × 10% = {1}。', num(CT_LIMIT), yen(CT_COPAY))) +
          li(f('超過：{0}単位 × ¥10 = {1}、すべて本人負担。', num(CT_OVER), yen(CT_FULL))) +
          li('ケアマネジャーは普通、上限内に収まるよう計画します。') },
      { at: ['# 更新', '区分は一定期間ごとに見直される', '# まとめ', '区分が決めるのは予算で、サービスではない'],
        on: ['ren'].concat(keys('s', 6)), w: keys('fw', 5), moral: true,
        say: '区分は一定期間後に<b>再び審査</b>されます。体調が変われば早めにも。区分が予算を決め、計画がその使い方を決めます。',
        side: hd('覚えておくこと') + li('申請 → 訪問調査 + 医師 → コンピューター → 審査会 → 区分。') +
          li('7つの区分、それぞれに月の上限。') + li('上限超過：利用者が10割負担。') }
    ]
  }));

  /* ======================= 3. Service types ======================= */
  /* Hidamari Care (fictional) — example units, not official prices */
  var SV_HH_UNITS = 390, SV_HH_VISITS = 900;          /* home-help visits in a month */
  var SV_DS_UNITS = 750, SV_DS_DAYS = 22, SV_DS_USERS = 25;  /* day service: users per day */
  var SV_HH_TOTAL = SV_HH_UNITS * SV_HH_VISITS, SV_DS_TOTAL = SV_DS_UNITS * SV_DS_DAYS * SV_DS_USERS;
  var SV_TOTAL = SV_HH_TOTAL + SV_DS_TOTAL, SV_YEN = SV_TOTAL * 10;
  if (SV_HH_TOTAL !== 351000 || SV_DS_TOTAL !== 412500 || SV_TOTAL !== 763500 || SV_YEN !== 7635000) throw new Error('ec-services: data');
  begin();
  S.push(lesson({
    level: 'core', id: 'ec-services', title: 'サービスの種類：訪問・通所・施設', pillar: 'サービス', file: 'services.md',
    tag: 'ケアは<b>自宅に来る</b>か、<b>デイの施設で受ける</b>か、<b>施設で暮らして受ける</b>かです。どれも単位で価格が決まります。',
    notes: [
      '# ケアの受け方は3つ',
      '',
      '# 自宅で（訪問）',
      '- 訪問介護：身体介護と家事',
      '- 訪問看護：看護師が訪問',
      '- 訪問入浴と訪問リハビリ',
      '',
      '# 通所と短期入所',
      '- デイサービス：食事、入浴、活動',
      '- デイケア：リハビリ施設で運動',
      '- ショートステイ：家族が休めるよう数泊',
      '',
      '# 施設',
      '- 特養：主に要介護3以上',
      '- 老健：在宅復帰のためのリハビリ',
      '- 介護医療院：長期の医療ケア',
      '- 入所者は食費と居住費を自分で払う',
      '',
      '# 運営者',
      '- 社会福祉法人が特養を運営',
      '- 会社やNPOが多くの訪問・通所サービスを運営',
      '',
      '# 事業者の稼ぎ方',
      '訪問や1日あたりの単位 × 1単位の価格',
      '',
      '# まとめ',
      '多くの人は施設ではなく在宅でケアを受ける'
    ],
    wires: W('hw', 'M 150 140 L 150 196', {}) + W('dw0', 'M 110 252 L 250 252', {}) + W('dw1', 'M 250 270 L 110 270', {}),
    html:
      blk('h0', 20, 40, 135, 50, '在宅', '訪問', 'blue') + blk('h1', 162, 40, 135, 50, '通所・短期入所', '通所・短期入所', 'green') +
      blk('h2', 305, 40, 135, 50, '施設', '施設', 'purple') +
      node('help', 20, 100, 260, 40, 'ヘルパー · 看護師 · セラピスト', '自宅へ行く', 'blue') +
      node('home', 20, 196, 90, 70, '自宅', '田中さん', 'gray') +
      node('day', 250, 230, 190, 60, 'デイの施設', '09:30–16:30', 'green') +
      card('hs', 20, 290, 420, hd('在宅サービス（例）') + li('訪問介護：入浴、排泄、食事、掃除、買い物') +
        li('訪問看護：薬、傷、人生の最期のケア'), 'blue') +
      card('ds', 20, 300, 420, hd('通所と短期入所') + li('デイサービス：昼食、入浴、運動、仲間。送迎バスあり') +
        li('ショートステイ：家族が休む間、施設に数泊'), 'green') +
      card('f0', 20, 104, 420, hd('特別養護老人ホーム') + li('長く暮らす住まい。新しい入所者は主に<b>要介護3以上</b>'), 'purple') +
      card('f1', 20, 194, 420, hd('介護老人保健施設') + li('入院後のリハビリで<b>在宅復帰</b>を目指す'), 'purple') +
      card('f2', 20, 284, 420, hd('介護医療院') + li('長期にわたって<b>医療ケア</b>が必要な人のため'), 'purple') +
      tag('meal', 20, 104, 420, '施設の入所者は食費と居住費を自分で払う（低所得者には補助あり）', 'amber') +
      card('who', 20, 104, 420, hd('運営者') + li('<b>社会福祉法人</b>：非営利。特養を運営') +
        li('<b>会社、NPO、医療法人</b>：多くの訪問・通所サービス、有料老人ホーム') +
        li('どの事業者も都道府県か市町村の指定が必要'), 'gray') +
      cap('eh', 20, 40, 420, 'ひだまりケア（架空）· 1か月 · 単位は例') +
      barRow('e0', 20, 80, 120, Math.round(SV_HH_TOTAL / 1500), 36, '訪問介護', num(SV_HH_TOTAL), 'blue') +
      barRow('e1', 20, 130, 120, Math.round(SV_DS_TOTAL / 1500), 36, 'デイサービス', num(SV_DS_TOTAL), 'green') +
      tag('ef0', 20, 190, 420, f('訪問介護：{0}回 × {1}単位', num(SV_HH_VISITS), SV_HH_UNITS), 'blue') +
      tag('ef1', 20, 226, 420, f('デイサービス：{0}人 × {1}日 × {2}単位', SV_DS_USERS, SV_DS_DAYS, SV_DS_UNITS), 'green') +
      big('et', 20, 270, 420, yen(SV_YEN), f('{0}単位 × ¥10 · 自己負担 + 請求', num(SV_TOTAL)), 'gray'),
    moral: '多くの人は在宅でケアを受ける — 施設は最も重い人のため',
    steps: [
      { at: ['# ケアの受け方は3つ'], on: ['h0', 'h1', 'h2'],
        say: '介護サービスには<b>3つの形</b>があります。自宅に来るケア、日中に施設で受けるケア、施設での暮らしです。',
        side: hd('メニュー') + li('利用者、家族、ケアマネジャーが、区分と予算に合うサービスを選びます。') +
          li('サービスごとに単位の価格があります。') },
      { at: ['# 自宅で（訪問）', '- 訪問介護：身体介護と家事', '- 訪問看護：看護師が訪問'], on: ['h0', 'help', 'home', 'hs'], w: ['hw'],
        say: '<b>訪問サービス</b>では職員が移動します。身体介護と家事は<b>ヘルパー</b>、医療のケアは<b>看護師</b>です。',
        side: hd('訪問介護') + li('<b>身体介護</b>：入浴、排泄、食事。') +
          li('<b>生活援助</b>：掃除、調理、買い物。') + li('訪問の種類と時間で価格が決まります。'),
        fx: function (a) { a.send($('help'), $('home'), 'visit'); } },
      { at: ['- 訪問入浴と訪問リハビリ'], on: ['h0', 'help', 'home', 'hs'], w: ['hw'],
        say: 'ほかのチームも訪問します。<b>入浴チーム</b>は移動式の浴槽を持ってきて、<b>セラピスト</b>は自宅でリハビリをします。',
        side: hd('そのほかの訪問サービス') + li('訪問入浴：職員3人と移動式の浴槽。') +
          li('訪問リハ：理学療法や作業療法。') + li('福祉用具の貸与：ベッド、車いす、手すり。'),
        fx: function (a) { a.send($('help'), $('home'), 'bath'); a.later(700, function () { a.send($('help'), $('home'), 'rehab'); }); } },
      { at: ['# 通所と短期入所', '- デイサービス：食事、入浴、活動', '- デイケア：リハビリ施設で運動'],
        on: ['h1', 'home', 'day', 'ds'], w: ['dw0', 'dw1'],
        say: '<b>デイサービス</b>では、バスが田中さんを施設に送り、昼食、入浴、運動のあと家に送ります。',
        side: hd('通所サービス') + li('<b>デイサービス</b>（通所介護）：介護、食事、活動。') +
          li('<b>デイケア</b>（通所リハ）：老健や診療所で、セラピストと。') + li('1日ごとの価格で、時間と区分で変わります。'),
        fx: function (a) { a.send($('home'), $('day'), 'バス 09:30'); a.later(900, function () { a.send($('day'), $('home'), 'バス 16:30'); }); } },
      { at: ['- ショートステイ：家族が休めるよう数泊'], on: ['h1', 'home', 'day', 'ds'], w: ['dw0'],
        say: '<b>ショートステイ</b>は家族を休ませます。本人は施設に数泊して、家に戻ります。',
        side: hd('レスパイト') + li('働きながら介護する家族は多く、ショートステイが在宅介護を支えます。') +
          li('介護者が病気や不在のときにも使います。') },
      { at: ['# 施設', '- 特養：主に要介護3以上', '- 老健：在宅復帰のためのリハビリ', '- 介護医療院：長期の医療ケア'],
        on: ['h2', 'f0', 'f1', 'f2'],
        say: '<b>介護保険施設</b>は3つです。特養、リハビリのための老健、介護医療院です。',
        side: hd('3つの施設') + li('<b>特養</b>：終の住まい。主に要介護3以上。') +
          li('<b>老健</b>：病院から自宅への架け橋。') + li('<b>介護医療院</b>：介護と日常的な医療ケア。2018年から。') },
      { at: ['- 入所者は食費と居住費を自分で払う'], on: ['h2', 'meal', 'f1', 'f2'],
        say: '保険が払うのは<b>ケア</b>です。入所者は<b>食費と居住費</b>を自分で払い、低所得の人には補助があります。',
        side: hd('入所者が払うもの') + li('ケアの自己負担（1〜3割）。') + li('食費・居住費。') +
          li('有料老人ホームやサービス付き高齢者向け住宅は介護保険施設ではなく、家賃に加えてサービスを使います。') },
      { at: ['# 運営者', '- 社会福祉法人が特養を運営', '- 会社やNPOが多くの訪問・通所サービスを運営'], on: ['who'],
        say: '非営利の<b>社会福祉法人</b>が特養を運営し、<b>会社</b>やNPOが多くの訪問・通所サービスを運営します。',
        side: hd('規制された市場') + li('指定を受ければ誰でも訪問・通所サービスを始められます。') +
          li('価格は全国共通の単位なので、事業者は質、人材、立地で競います。') },
      { at: ['# 事業者の稼ぎ方', '訪問や1日あたりの単位 × 1単位の価格'], on: ['eh', 'ef0', 'ef1', 'et'].concat(rows('e', 2)),
        say: f('事業者は<b>訪問や1日ごとの単位</b>で稼ぎます。ひだまりケアの1か月：{0}単位 ≈ <b>{1}</b>。', num(SV_TOTAL), yen(SV_YEN)),
        side: hd('売上 = 量 × 単位') + li('訪問介護：ヘルパー1人1日あたりの訪問を増やす。') +
          li('デイサービス：定員まで1日の利用者を増やす。') + li('約1割が自己負担、残りは請求で入ります。') },
      { at: ['# まとめ', '多くの人は施設ではなく在宅でケアを受ける'], on: ['h0', 'h1', 'h2', 'help', 'home', 'day'], w: ['hw', 'dw0', 'dw1'], moral: true,
        say: '施設で暮らす人より、<b>訪問・通所サービス</b>を使う人のほうがずっと多いです。日本の政策は、できるだけ長く<b>自宅</b>での暮らしを支えることです。',
        side: hd('覚えておくこと') + li('在宅：ヘルパー、看護師、入浴、リハビリ。') + li('通所：デイサービス、デイケア、ショートステイ。') +
          li('施設：特養、老健、介護医療院。') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-ltci': {
      facts: [['保険者', '各市町村（またはその広域連合）。第1号保険料を集め、認定をする'],
        ['第1号 / 第2号', '65歳以上 / 医療保険に入る40〜64歳。第2号は16の特定疾病だけ'],
        ['財源', '保険料50%、税金50%（在宅の給付：国25%、都道府県12.5%、市町村12.5%）'],
        ['自己負担', '多くは1割。所得の高い65歳以上は2割か3割'],
        ['計画期間', '市町村は3年の計画で第1号保険料を決める（2024〜2026年、次は2027〜2029年）']],
      pitfalls: ['国が保険者だと思う。国はルールを決めるが、保険を運営するのは市町村です。',
        '40歳以上なら誰でも使えると思う。第2号は特定疾病が必要です。',
        '単位を円と呼ぶ。1単位¥10は基本の地域だけで、都市部は1単位の価格が高くなります。'],
      uses: ['介護ソフトの会社は、自己負担と請求を計算するためにこのルールが必要です。',
        '人事が40代の社員に、給与明細に介護保険料がある理由を説明する。',
        '市町村が見込みのサービス利用から次の3年間の保険料を計画する。'],
      interview: [{ q: '日本の介護は誰が払っていますか？', a: '半分は保険料（65歳以上の全員と、医療保険を通じて40〜64歳）、半分は国・都道府県・市町村の税金です。利用者はさらに1〜3割を自己負担します。' },
        { q: '足を骨折した50歳が介護保険のサービスを使えないのはなぜですか？', a: '第2号（40〜64歳）は、加齢に関係する16の特定疾病が原因の場合だけ対象です。ほかの原因は別の制度で支えます。' }]
    },
    'ec-certify': {
      facts: [['要介護認定', '介護が必要か、どのくらい必要かを決める。市町村が行う'],
        ['訪問調査（認定調査）', '動作、生活、認知、行動、医療の74の基本項目'],
        ['主治医意見書', '本人の主治医が書く。一次・二次の両方の判定に使う'],
        ['一次 / 二次判定', 'コンピューターによる介護時間の推計 / 専門家の審査会の判断'],
        ['区分支給限度基準額', '区分ごとの在宅サービスの単位での予算。例：要介護2 = 19,705']],
      pitfalls: ['推計の時間を実際のケアの時間と思う。必要度の目安です。',
        '診断名だけで区分が決まると思う。大事なのは本人ができることです。',
        '更新を忘れる。認定が切れるとサービスは保険の対象外です。'],
      uses: ['ケアマネジャーが家族の訪問調査の準備を手伝い、本当の日常が伝わるようにする。',
        '事業者が月の初めに各利用者の区分と有効期間を確認する。',
        '市町村が認定にかかる日数を30日のルールと比べて追う。'],
      interview: [{ q: 'ケアプランが月の上限を超えるとどうなりますか？', a: '上限内の単位は通常の自己負担ですが、超えた単位は利用者が全額払います。そのためケアマネジャーは普通、上限内で計画します。' },
        { q: '2回の判定とは何ですか？', a: 'まずコンピューターが74の調査項目と医師の意見書から介護時間を推計します。次に専門家の審査会が確認し、最終的な区分を決めます。' }]
    },
    'ec-services': {
      facts: [['訪問介護', '自宅での身体介護と生活援助'],
        ['デイサービス（通所介護）', '施設で過ごす1日：送迎、食事、入浴、活動'],
        ['ショートステイ（短期入所）', '家族が休めるよう施設に数泊する'],
        ['特養 / 老健 / 介護医療院', '長く暮らす住まい / 在宅復帰のリハビリ / 医療ケアつきの介護'],
        ['指定', 'どの事業者も都道府県か市町村の指定を受ける']],
      pitfalls: ['有料老人ホームを介護保険施設と混同する。介護がついた住まいです。',
        '施設の食費と部屋代も保険が払うと思う。入所者が自分で払います。',
        '特養の新しい入所者は主に要介護3以上であることを忘れる。'],
      uses: ['家族が親の在宅生活のために、訪問介護、デイサービス、ショートステイを比べる。',
        '事業者が訪問介護の事業にデイサービスを加えるか決める。',
        'ソフトウェアチームが訪問型と通所型のサービスで別の画面を設計する。'],
      interview: [{ q: '特養と老健の違いは何ですか？', a: '特養は主に要介護3以上の人が長く暮らす住まいです。老健は入院後にリハビリをして在宅復帰を目指します。' },
        { q: 'デイサービスはどうやって稼ぎますか？', a: '利用者1人1日ごとの単位（時間と区分で決まる）と加算に、地域の1単位の価格をかけた額が入ります。約1割は自己負担、残りは毎月の請求です。' }]
    }
  });
})();
