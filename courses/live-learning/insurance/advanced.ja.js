/* Insurance track: Advanced lessons (level 'adv'): reinsurance, actuarial basics (pricing and reserving),
 * fraud detection with models, and regulation, solvency and AI governance.
 * Stage is 800 x 450 px; NOTES panel, lines found by text. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with isr3- (CSS: advanced.css).
 * People, companies and figures are fictional examples. Rules are described in outline as of 2026.
 * General education, not legal or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr3-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr3-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance adv ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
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
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Reinsurance ======================= */
  var reCode = [
    '# 再保険',
    '保険会社のための保険：出再会社がリスクの一部を再保険会社に移す',
    '',
    '# 比例再保険（クォータシェア）',
    '再保険会社がすべての保険料と損害の一定割合を引き受ける',
    '保険会社の費用を補う出再手数料を支払う',
    '',
    '# 超過損害額再保険（非比例）',
    '再保険会社は保有額を超えた部分を、限度額まで支払う',
    '表記：¥2,000m xs ¥1,000m',
    '',
    '# 異常災害超過損害額再保険',
    '1つの事象（台風、地震）による全損害に同じ考え方を当てはめる',
    '',
    '# トレードオフ',
    '保険料はかかるが、安定と資本の軽減が得られる',
    'カウンターパーティーリスク：再保険会社に支払い能力が必要',
    '',
    '# まとめ',
    '耐えられる分は保有し、ピークは移転する'
  ];
  var reAt = finder('reinsurance', reCode);
  /* Kaede fire book, ¥ million: three large losses */
  var RE_L = [500, 1800, 4000];
  var RE_QS = 0.4, RE_RET = 1000, RE_LIM = 2000;
  var RE_QC = RE_L.map(function (l) { return Math.round(l * RE_QS); });
  var RE_XC = RE_L.map(function (l) { return Math.min(Math.max(l - RE_RET, 0), RE_LIM); });
  var RE_PREM = 20000, RE_CPREM = RE_PREM * RE_QS, RE_COMM = Math.round(RE_CPREM * 0.3);
  /* typhoon, ¥ billion: cat XL 20 xs 5 */
  var RE_CAT = { gross: 30, ret: 5, lim: 20 };
  var RE_CREC = Math.min(Math.max(RE_CAT.gross - RE_CAT.ret, 0), RE_CAT.lim), RE_CNET = RE_CAT.gross - RE_CREC;
  if (RE_QC.join() !== '200,720,1600' || RE_XC.join() !== '0,800,2000' || RE_CPREM !== 8000 || RE_COMM !== 2400 || RE_CREC !== 20 || RE_CNET !== 10) throw new Error('reinsurance: data');
  var RE_PX = 0.1, RE_X = 120;
  var RE_FL = [['保険契約者', '保険料を払う', 'blue'], ['Kaede General', '出再会社', 'amber'], ['Tsuru Re', '再保険会社', 'purple'], ['再々保険', '再保険会社の再保険', 'gray']];
  var RE_FN = ids('isr3-a-f', 4), RE_FW = ids('isr3-a-fw', 3);
  var RE_R = [], RE_C = [], RE_LB = [], RE_V = [];
  RE_L.forEach(function (l, k) { RE_R.push('isr3-a-r' + k); RE_C.push('isr3-a-c' + k); RE_LB.push('isr3-a-lb' + k); RE_V.push('isr3-a-v' + k); });
  var RE_BARS = RE_R.concat(RE_C, RE_LB, RE_V, ['isr3-a-bh', 'isr3-a-leg']);
  var RE_CATB = ['isr3-a-k0', 'isr3-a-k1', 'isr3-a-k2', 'isr3-a-kh', 'isr3-a-kl'];
  var RE_ALL = RE_FN.concat(RE_BARS, RE_CATB, ['isr3-a-m1', 'isr3-a-m2', 'isr3-a-card', 'isr3-a-side', 'isr3-a-moral']);
  /* mode: 'gross' | 'qs' | 'xl' */
  var reBars = function (a, mode) {
    RE_L.forEach(function (l, k) {
      var ced = mode === 'qs' ? RE_QC[k] : mode === 'xl' ? RE_XC[k] : 0, ret = l - ced;
      var y = 196 + k * 56;
      if (mode === 'xl') {
        /* retained below the retention, ceded in the layer, retained above the limit */
        var lo = Math.min(l, RE_RET);
        a.css('isr3-a-r' + k, 'width', Math.round(lo * RE_PX) + 'px');
        a.css('isr3-a-c' + k, 'left', (RE_X + Math.round(lo * RE_PX)) + 'px');
        a.css('isr3-a-c' + k, 'width', Math.round(ced * RE_PX) + 'px');
      } else {
        a.css('isr3-a-r' + k, 'width', Math.round(ret * RE_PX) + 'px');
        a.css('isr3-a-c' + k, 'left', (RE_X + Math.round(ret * RE_PX)) + 'px');
        a.css('isr3-a-c' + k, 'width', Math.round(ced * RE_PX) + 'px');
      }
      a.text('isr3-a-v' + k, mode === 'gross' ? f('損害 ¥{0}m', num(l)) : f('Kaede の保有 ¥{0}m · Tsuru Re の支払 ¥{1}m', num(ret), num(ced)));
    });
    var on = RE_R.concat(RE_LB, RE_V, ['isr3-a-bh']);
    if (mode !== 'gross') on = on.concat(RE_C.filter(function (c, k) { return (mode === 'qs' ? RE_QC[k] : RE_XC[k]) > 0; }), ['isr3-a-leg']);
    if (mode === 'xl') on.push('isr3-a-m1', 'isr3-a-m2');
    return on.join(' ');
  };
  var RE_KPX = 14;
  S.push({
    level: 'adv', id: 'reinsurance', title: '再保険', pillar: 'リスク移転', file: 'reinsurance.md',
    tag: '保険会社はリスクの一部を<b>再保険会社</b>に移します。全体の一定割合か、保有額を超えるピーク部分です。',
    code: reCode.join('\n'),
    html: svg(RE_FW.map(function (w, k) { var x = 20 + k * 128 + 118; return wire(w, 'M ' + x + ' 58 L ' + (x + 10) + ' 58', {}); }).join('')) +
      RE_FL.map(function (s, k) { return I('isr3-a-f' + k, 20 + k * 128, 26, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 118, h: 64, cls: 'isr3-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr3-a-card', 20, 106, '', { w: 505, cls: 'card purple hidden' }) +
      I('isr3-a-bh', 20, 168, '大規模な火災損害 3 件（¥ 百万）', { w: 505, cls: 'isr3-cap hidden' }) +
      RE_L.map(function (l, k) {
        var y = 196 + k * 56;
        return I('isr3-a-lb' + k, 20, y + 6, f('火災 {0}', k + 1), { w: 90, cls: 'isr3-bl isr3-r hidden' }) +
          I('isr3-a-r' + k, RE_X, y, '', { w: Math.round(l * RE_PX), h: 28, cls: 'isr3-bar blue hidden' }) +
          I('isr3-a-c' + k, RE_X, y, '', { w: 10, h: 28, cls: 'isr3-bar purple hidden' }) +
          I('isr3-a-v' + k, RE_X, y + 31, '', { w: 400, cls: 'isr3-bl hidden' });
      }).join('') +
      I('isr3-a-m1', RE_X + RE_RET * RE_PX, 180, '', { w: 2, h: 190, cls: 'hidden', style: 'background:var(--amber)' }) +
      I('isr3-a-m2', RE_X + (RE_RET + RE_LIM) * RE_PX, 180, '', { w: 2, h: 190, cls: 'hidden', style: 'background:var(--amber)' }) +
      I('isr3-a-leg', 20, 366, '<span class="chip blue">' + 'Kaede が保有' + '</span> <span class="chip purple">' + 'Tsuru Re が支払' + '</span>', { w: 505, cls: 'hidden' }) +
      I('isr3-a-kh', 20, 200, f('台風：1 つの事象による全損害（¥ 十億）· 補償 {0} xs {1}', RE_CAT.lim, RE_CAT.ret), { w: 505, cls: 'isr3-cap hidden' }) +
      I('isr3-a-k0', 40, 230, '<span class="isr3-bl">' + RE_CAT.ret + '</span>', { w: RE_CAT.ret * RE_KPX, h: 40, cls: 'isr3-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr3-a-k1', 40 + RE_CAT.ret * RE_KPX, 230, '<span class="isr3-bl">' + RE_CREC + '</span>', { w: RE_CREC * RE_KPX, h: 40, cls: 'isr3-bar purple hidden', style: 'padding:10px 6px' }) +
      I('isr3-a-k2', 40 + (RE_CAT.ret + RE_CREC) * RE_KPX, 230, '<span class="isr3-bl">' + (RE_CAT.gross - RE_CAT.ret - RE_CREC) + '</span>', { w: (RE_CAT.gross - RE_CAT.ret - RE_CREC) * RE_KPX, h: 40, cls: 'isr3-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr3-a-kl', 20, 286, f('グロス {0} · 回収 {1} · Kaede のネット {2}', RE_CAT.gross, RE_CREC, RE_CNET), { w: 505, cls: 'isr3-tag purple hidden' }) +
      I('isr3-a-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-a-moral', 0, 400, 800, '耐えられる分は保有し、ピークは移転する'),
    steps: [
      { line: reAt('# 再保険', '保険会社のための保険：出再会社がリスクの一部を再保険会社に移す'), say: '<b>再保険</b>は保険会社のための保険です。Kaede（<b>出再会社</b>）はリスクの一部を Tsuru Re に移し、Tsuru Re はその一部をさらに移すこともあります（<b>再々保険</b>）。', run: function (a) {
        a.text('isr3-a-card', hd('Kaede が買う理由') + li('工場火災 1 件で 1 年分の利益を超える損害になり得ます。') + li('台風は数千の住宅を同時に襲います。プールだけでは対応できません。'));
        side(a, 'isr3-a-side', '再保険', ['大きなリスクを世界の保険市場に分散します。', '契約者の相手は Kaede だけです。再保険会社が払わなくても Kaede は支払う必要があります。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4200 },
      { line: reAt('保険会社のための保険：出再会社がリスクの一部を再保険会社に移す'), say: f('今年は大規模火災が 3 件：¥{0}m、¥{1}m、¥{2}m。再保険がなければ Kaede がすべて負担します。', num(RE_L[0]), num(RE_L[1]), num(RE_L[2])), run: function (a) {
        side(a, 'isr3-a-side', 'グロスの損害', ['<b>グロス</b>＝再保険前、<b>ネット</b>＝再保険後。', '3 件目の火災だけで、その年の業績に大きな打撃です。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + reBars(a, 'gross')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4000 },
      { line: reAt('# 比例再保険（クォータシェア）', '再保険会社がすべての保険料と損害の一定割合を引き受ける'), say: f('<b>クォータシェア {0}%</b>：Tsuru Re がすべての損害の {0}% を払うので、最大の火災で Kaede が負担するのは ¥{1}m です。', RE_QS * 100, num(RE_L[2] - RE_QC[2])), run: function (a) {
        side(a, 'isr3-a-side', '比例再保険', ['すべての保険料と損害を同じ割合で分けます。', 'シンプルで、契約全体を小さくします。成長中や新しい保険会社に向いています。', 'ただし、小さく安全なリスクの利益の 40% も手放します。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + reBars(a, 'qs')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4400 },
      { line: reAt('保険会社の費用を補う出再手数料を支払う'), say: f('Kaede は保険料の {0}%（¥{2}m のうち ¥{1}m）も出再し、Tsuru Re は Kaede の費用を補う<b>出再手数料</b> ¥{3}m を払い戻します。', RE_QS * 100, num(RE_CPREM), num(RE_PREM), num(RE_COMM)), run: function (a) {
        a.text('isr3-a-card', hd('クォータシェアの収支（¥ 百万）') + '<div class="field"><i>' + '火災の元受保険料' + '</i><b>' + num(RE_PREM) + '</b></div>' +
          '<div class="field"><i>' + f('出再保険料（{0}%）', RE_QS * 100) + '</i><b>' + num(RE_CPREM) + '</b></div>' +
          '<div class="field"><i>' + '出再手数料（出再分の 30%）' + '</i><b>' + num(RE_COMM) + '</b></div>');
        side(a, 'isr3-a-side', '出再手数料', ['販売と事務は Kaede が担いました。手数料はその対価です。', '金額は交渉で決まり、損害率に応じて変わることもあります。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
        a.send('isr3-a-f1', 'isr3-a-f2', f('¥{0}m', num(RE_CPREM)));
      }, wait: 4400 },
      { line: reAt('# 超過損害額再保険（非比例）', '再保険会社は保有額を超えた部分を、限度額まで支払う', '表記：¥2,000m xs ¥1,000m'), say: f('<b>超過損害額 ¥{0}m xs ¥{1}m</b>：Kaede は各損害の最初の ¥{1}m を保有し、Tsuru Re が次の ¥{0}m を払います。火災 1 は全額 Kaede、火災 3 は ¥{2}m を回収します。', num(RE_LIM), num(RE_RET), num(RE_XC[2])), run: function (a) {
        side(a, 'isr3-a-side', '非比例再保険', ['<b>保有額</b>：1 件の損害で保険会社が負担する額（¥1,000m）。', '<b>限度額</b>：再保険会社が支払う層（¥2,000m）。', '¥3,000m を超えると、さらに上の層を買わない限り再び Kaede の負担です。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + reBars(a, 'xl')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4800 },
      { line: reAt('表記：¥2,000m xs ¥1,000m'), say: '比較：クォータシェアは<b>すべての</b>損害を一部ずつ、超過損害額は<b>大きな</b>損害だけを対象にします。', run: function (a) {
        a.text('isr3-a-card', hd('Kaede の保有額（¥ 百万）') + '<table class="isr3-tbl"><tr><th>' + '損害' + '</th><th class="isr3-n">' + 'グロス' + '</th><th class="isr3-n">' + 'クォータシェア' + '</th><th class="isr3-n">' + '超過損害額' + '</th></tr>' +
          RE_L.map(function (l, k) { return '<tr><td>' + f('火災 {0}', k + 1) + '</td><td class="isr3-n">' + num(l) + '</td><td class="isr3-n">' + num(l - RE_QC[k]) + '</td><td class="isr3-n">' + num(l - RE_XC[k]) + '</td></tr>'; }).join('') + '</table>');
        side(a, 'isr3-a-side', 'どちらを選ぶ？', ['クォータシェア：契約全体の資本を軽減、シンプル。', '超過損害額：安く、ピークから守る。', '多くの保険会社は組み合わせて<b>再保険プログラム</b>にします。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4400 },
      { line: reAt('# 異常災害超過損害額再保険', '1つの事象（台風、地震）による全損害に同じ考え方を当てはめる'), say: f('台風で ¥{0}bn の保険金請求が発生。<b>異常災害カバー</b> {1} xs {2} で ¥{1}bn を回収し、Kaede のネット損害は ¥{3}bn です。', RE_CAT.gross, RE_CREC, RE_CAT.ret, RE_CNET), run: function (a) {
        side(a, 'isr3-a-side', 'Cat XL', ['<b>1 つの事象</b>による全損害を数えます。多くは決められた時間内の損害です。', 'Kaede は最初の ¥5bn と、¥25bn を超える部分を負担します。', 'Cat モデルは 200 年に 1 度の事象の規模を推定します。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-side ' + RE_CATB.join(' ')); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4600 },
      { line: reAt('# トレードオフ', '保険料はかかるが、安定と資本の軽減が得られる', 'カウンターパーティーリスク：再保険会社に支払い能力が必要'), say: '再保険は<b>お金がかかります</b>が、安定と資本の余裕を生みます。再保険会社に支払い能力があることも必要です：<b>カウンターパーティーリスク</b>。', run: function (a) {
        a.text('isr3-a-card', hd('購入の判断') + li('<b>コストと変動</b>：層ごとに価格があります。取締役会のリスク選好に必要な分だけ買います。') + li('<b>信用力</b>：格付けの高い複数の再保険会社に分散します。') +
          li('<b>日本</b>：家計向け地震保険は政府が支える仕組みで再保険されます。民間市場だけでは担えないためです。'));
        side(a, 'isr3-a-side', 'プログラム設計', ['保有額、層、限度額、復元。', '毎年更改します。日本では 4 月 1 日に更改する特約が多くあります。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4600 },
      { line: reAt('# まとめ', '耐えられる分は保有し、ピークは移転する'), say: '耐えられる損害は保有し、<b>ピーク</b>と巨大災害は<b>移転</b>します。', run: function (a) {
        a.text('isr3-a-card', hd('Kaede のプログラム') + li(f('火災契約にクォータシェア {0}%。', RE_QS * 100)) + li(f('リスクごとの超過損害額 ¥{0}m xs ¥{1}m。', num(RE_LIM), num(RE_RET))) + li(f('異常災害超過損害額 ¥{0}bn xs ¥{1}bn。', RE_CAT.lim, RE_CAT.ret)));
        side(a, 'isr3-a-side', 'ポイント', ['比例：すべてを割合で分ける。', '非比例：保有額を超えた分を限度額まで。', 'グロス − 回収 = ネット。']);
        paint(a, RE_ALL, RE_FN.join(' ') + ' isr3-a-card isr3-a-side isr3-a-moral'); wires(a, RE_FW, RE_FW.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Actuarial basics ======================= */
  var acCode = [
    '# 保険料の算出',
    '頻度 = 請求件数 ÷ 契約件数',
    '損害規模 = 請求総額 ÷ 請求件数',
    '純保険料 = 頻度 × 損害規模',
    '営業保険料 = (純保険料 + 固定費) ÷ (1 − 変動費 % − 利益 %)',
    '',
    '# 準備金の算出',
    'トライアングル：事故年度と経過期間ごとの支払保険金',
    '進展係数 = ある経過期間から次までに支払額が増える倍率',
    'チェインラダー：係数を掛けて将来の空欄を埋める',
    '準備金 = 最終損害額 − 支払済額',
    '',
    '# 生命保険',
    '死亡率表は年齢ごとの死亡確率を示す',
    '',
    '# まとめ',
    '頻度 × 損害規模で料率を決め、請求の進展から準備金を決める'
  ];
  var acAt = finder('actuarial-basics', acCode);
  /* Kaede home contents product, one year */
  var AC = { pol: 10000, claims: 500, cost: 200000000, fixed: 3000, varPct: 15, profPct: 5 };
  var AC_FREQ = AC.claims / AC.pol, AC_SEV = AC.cost / AC.claims, AC_PURE = AC_FREQ * AC_SEV;
  var AC_GROSS = (AC_PURE + AC.fixed) / (1 - (AC.varPct + AC.profPct) / 100);
  /* paid triangle, ¥ million: accident year x age 12/24/36 months */
  var AC_AY = ['2023', '2024', '2025'];
  var AC_T = [[60, 90, 99], [64, 96, null], [70, null, null]];
  var AC_F1 = (AC_T[0][1] + AC_T[1][1]) / (AC_T[0][0] + AC_T[1][0]), AC_F2 = AC_T[0][2] / AC_T[0][1];
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var AC_P = [[60, 90, 99], [64, 96, r1(96 * AC_F2)], [70, r1(70 * AC_F1), r1(70 * AC_F1 * AC_F2)]];
  var AC_RES = AC_P.map(function (r, k) { var paid = AC_T[k].filter(function (v) { return v !== null; }).pop(); return r1(r[2] - paid); });
  var AC_RTOT = r1(sum(AC_RES));
  if (AC_FREQ !== 0.05 || AC_SEV !== 400000 || AC_PURE !== 20000 || AC_GROSS !== 28750 || AC_F1 !== 1.5 || r1(AC_F2) !== 1.1 ||
    AC_P[1][2] !== 105.6 || AC_P[2][2] !== 115.5 || AC_RES.join() !== '0,9.6,45.5' || AC_RTOT !== 55.1) throw new Error('actuarial-basics: data');
  /* triangle cells: isr3-b-t{row}{col} */
  var AC_CELLS = [];
  AC_AY.forEach(function (y, r) { for (var c = 0; c < 3; c++) AC_CELLS.push('isr3-b-t' + r + c); });
  var AC_X = 130, AC_Y = 200, AC_CW = 110, AC_CH = 36;
  var AC_HEAD = ['isr3-b-h0', 'isr3-b-h1', 'isr3-b-h2', 'isr3-b-h3', 'isr3-b-y0', 'isr3-b-y1', 'isr3-b-y2'];
  var AC_FCH = ['isr3-b-f1', 'isr3-b-f2'];
  var AC_RC = ids('isr3-b-r', 3);
  var AC_ALL = AC_CELLS.concat(AC_HEAD, AC_FCH, AC_RC, ['isr3-b-fq', 'isr3-b-sv', 'isr3-b-pp', 'isr3-b-gp', 'isr3-b-card', 'isr3-b-rt', 'isr3-b-side', 'isr3-b-moral']);
  var TRI = AC_CELLS.concat(AC_HEAD).join(' ');
  /* stage: 'known' | 'proj' */
  var acTri = function (a, mode) {
    AC_AY.forEach(function (y, r) {
      for (var c = 0; c < 3; c++) {
        var id = 'isr3-b-t' + r + c, v = AC_T[r][c];
        if (v !== null) { a.text(id, String(v)); a.rm(id, 'isr3-proj'); a.rm(id, 'isr3-empty'); }
        else if (mode === 'proj') { a.text(id, String(AC_P[r][c])); a.add(id, 'isr3-proj'); a.rm(id, 'isr3-empty'); }
        else { a.text(id, '?'); a.rm(id, 'isr3-proj'); a.add(id, 'isr3-empty'); }
      }
    });
  };
  S.push({
    level: 'adv', id: 'actuarial-basics', title: 'アクチュアリーの基礎：料率と準備金', pillar: 'アクチュアリー', file: 'actuarial.md',
    tag: 'アクチュアリーは<b>頻度 × 損害規模</b>で保険料を決め、請求が時間とともにどう<b>進展</b>するかを予測して準備金を積みます。',
    code: acCode.join('\n'),
    html:
      I('isr3-b-fq', 20, 24, hd('頻度') + '<div class="isr3-big">' + AC_FREQ + '</div><small class="isr3-cap">' + f('{0} 件 ÷ {1} 契約', AC.claims, num(AC.pol)) + '</small>', { w: 160, cls: 'card blue hidden' }) +
      I('isr3-b-sv', 192, 24, hd('損害規模') + '<div class="isr3-big">' + yen(AC_SEV) + '</div><small class="isr3-cap">' + f('{0} ÷ {1} 件', yen(AC.cost), AC.claims) + '</small>', { w: 160, cls: 'card amber hidden' }) +
      I('isr3-b-pp', 364, 24, hd('純保険料') + '<div class="isr3-big">' + yen(AC_PURE) + '</div><small class="isr3-cap">' + f('{0} × {1}', AC_FREQ, yen(AC_SEV)) + '</small>', { w: 160, cls: 'card green hidden' }) +
      I('isr3-b-gp', 20, 180, hd('営業保険料') + '<div class="field"><i>' + f('({0} + 固定費 {1}) ÷ (1 − {2}% − {3}%)', yen(AC_PURE), yen(AC.fixed), AC.varPct, AC.profPct) + '</i><b>' + yen(AC_GROSS) + '</b></div>' +
        li(f('変動費 {0}% = 手数料など保険料に比例する費用、{1}% = 目標利益。', AC.varPct, AC.profPct)), { w: 505, cls: 'card gray hidden' }) +
      I('isr3-b-card', 20, 24, '', { w: 505, cls: 'card purple hidden' }) +
      I('isr3-b-h0', 20, AC_Y - 30, '事故年度', { w: 105, cls: 'isr3-bl hidden' }) +
      ['12 か月', '24 か月', '36 か月'].map(function (t, c) { return I('isr3-b-h' + (c + 1), AC_X + c * AC_CW, AC_Y - 30, t, { w: AC_CW - 8, cls: 'isr3-bl isr3-c hidden' }); }).join('') +
      AC_AY.map(function (y, r) {
        var s = I('isr3-b-y' + r, 20, AC_Y + r * (AC_CH + 6) + 9, y, { w: 105, cls: 'isr3-bl hidden' });
        for (var c = 0; c < 3; c++) s += I('isr3-b-t' + r + c, AC_X + c * AC_CW, AC_Y + r * (AC_CH + 6), '', { w: AC_CW - 8, h: AC_CH, cls: 'isr3-cell hidden' });
        return s;
      }).join('') +
      I('isr3-b-f1', AC_X + 55, AC_Y + 3 * (AC_CH + 6), f('× {0}', AC_F1), { w: AC_CW, cls: 'isr3-tag amber hidden' }) +
      I('isr3-b-f2', AC_X + 55 + AC_CW, AC_Y + 3 * (AC_CH + 6), f('× {0}', r1(AC_F2)), { w: AC_CW, cls: 'isr3-tag amber hidden' }) +
      I('isr3-b-rt', AC_X + 3 * AC_CW + 4, AC_Y - 30, '準備金', { w: 70, cls: 'isr3-bl isr3-c hidden' }) +
      AC_RES.map(function (v, r) { return I('isr3-b-r' + r, AC_X + 3 * AC_CW + 4, AC_Y + r * (AC_CH + 6), String(v), { w: 70, h: AC_CH, cls: 'isr3-cell isr3-res hidden' }); }).join('') +
      I('isr3-b-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-b-moral', 0, 400, 800, '料率は頻度 × 損害規模、準備金は進展から'),
    steps: [
      { line: acAt('# 保険料の算出', '頻度 = 請求件数 ÷ 契約件数'), say: f('Kaede の家財保険：{1} 契約から {0} 件の請求で、<b>頻度</b>は 1 契約あたり年 {2} 件です。', AC.claims, num(AC.pol), AC_FREQ), run: function (a) {
        side(a, 'isr3-b-side', '頻度', ['請求が<b>どれくらいの頻度</b>で起きるか。', '契約年数（エクスポージャー）あたりで測ります。', '所在地、防犯、建物の種類などで変わります。']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-side');
      }, wait: 3800 },
      { line: acAt('損害規模 = 請求総額 ÷ 請求件数'), say: f('請求の合計は {0}。<b>損害規模</b>（1 件あたりの平均額）は {1} です。', yen(AC.cost), yen(AC_SEV)), run: function (a) {
        side(a, 'isr3-b-side', '損害規模', ['請求が平均で<b>どれくらい大きい</b>か。', '修理費、インフレ、保険金額で変わります。', '少数の大口請求で大きく動きます。アクチュアリーは上限で切り、超過分は別に料率を決めることが多いです。']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-sv isr3-b-side');
      }, wait: 4000 },
      { line: acAt('純保険料 = 頻度 × 損害規模'), say: f('<b>純保険料</b> = 頻度 × 損害規模 = {0} × {1} = 1 契約あたり <b>{2}</b> です。', AC_FREQ, yen(AC_SEV), yen(AC_PURE)), run: function (a) {
        side(a, 'isr3-b-side', 'なぜ分けるのか', ['頻度と損害規模は別々の理由で動きます。', 'モデルを分けると確認も説明もしやすくなります。', '次にトレンドを調整します。来年の修理費はもっと高くなります。']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-sv isr3-b-pp isr3-b-side');
      }, wait: 4000 },
      { line: acAt('営業保険料 = (純保険料 + 固定費) ÷ (1 − 変動費 % − 利益 %)'), say: f('費用と利益を加えます：({0} + {1}) ÷ (1 − {2}% − {3}%) = <b>{4}</b>、これが営業保険料です。', yen(AC_PURE), yen(AC.fixed), AC.varPct, AC.profPct, yen(AC_GROSS)), run: function (a) {
        side(a, 'isr3-b-side', '保険料への付加', ['固定費は足し、保険料に比例する費用は割り戻します。', '確認：¥28,750 の 15% + 5% = ¥5,750、¥28,750 − ¥5,750 = ¥23,000 = 純保険料 + 固定費。']);
        paint(a, AC_ALL, 'isr3-b-fq isr3-b-sv isr3-b-pp isr3-b-gp isr3-b-side');
      }, wait: 4400 },
      { line: acAt('# 準備金の算出', 'トライアングル：事故年度と経過期間ごとの支払保険金'), say: '<b>準備金</b>では、支払保険金を<b>トライアングル</b>に並べます。行が事故年度、列が経過期間です。', run: function (a) {
        a.text('isr3-b-card', hd('これまでの支払保険金、賠償責任保険（¥ 百万）') + li('2023 事故年度は 36 か月の実績がありますが、2025 年度は 12 か月だけです。') + li('空欄は推定が必要な将来です。'));
        side(a, 'isr3-b-side', 'なぜトライアングル？', ['1 年分の請求は数年かけて支払われます。', '古い年度が、新しい年度の進展の仕方を教えてくれます。']);
        acTri(a, 'known'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side');
      }, wait: 4400 },
      { line: acAt('進展係数 = ある経過期間から次までに支払額が増える倍率'), say: f('<b>進展係数</b>：12 か月から 24 か月で支払額は ×{0}（(90 + 96) ÷ (60 + 64)）、24 か月から 36 か月で ×{1}（99 ÷ 90）。', AC_F1, r1(AC_F2)), run: function (a) {
        a.text('isr3-b-card', hd('進展係数') + li('両方の期間がそろう年度をすべて合計して使います：加重平均です。') + li('実際のトライアングルはもっと多くの年度があり、トレンドや異常な年も確認します。'));
        side(a, 'isr3-b-side', '過去から学ぶ', ['係数は、将来の年度も過去と同じように進展すると仮定しています。', '新しい支払プロセスや裁判の判断がその仮定を崩すことがあります。']);
        acTri(a, 'known'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side ' + AC_FCH.join(' '));
      }, wait: 4600 },
      { line: acAt('チェインラダー：係数を掛けて将来の空欄を埋める'), say: f('<b>チェインラダー</b>：前へ掛けていきます。2024 年度は 96 × {0} = {1}、2025 年度は 70 × {2} × {0} = {3}。', r1(AC_F2), AC_P[1][2], AC_F1, AC_P[2][2]), run: function (a) {
        a.text('isr3-b-card', hd('予測した最終損害額') + li('最後の列が<b>最終損害額</b>：各年度が最終的にいくらになるかです。') + li('予測したセルは推定値で、別の色で表示しています。'));
        side(a, 'isr3-b-side', 'チェインラダー', ['シンプルで透明性が高く、広く使われています。', 'データが少ない直近年度には弱いので、他の手法を組み合わせます。']);
        acTri(a, 'proj'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side ' + AC_FCH.join(' '));
      }, wait: 4600 },
      { line: acAt('準備金 = 最終損害額 − 支払済額'), say: f('準備金 = 最終損害額 − 支払済額：0 + {0} + {1} = この 3 年度でまだ <b>¥{2}m</b> 支払う必要があります。', AC_RES[1], AC_RES[2], AC_RTOT), run: function (a) {
        a.text('isr3-b-card', hd('準備金と、その承認者') + li('この合計は、未払の既知請求と IBNR の両方を含みます。') + li('日本では、保険会社は保険計理人を選任し、準備金が十分かを確認させます。'));
        side(a, 'isr3-b-side', '不確実性', ['1 つの数字より幅で示すほうが誠実です。', '来年の実際の支払額をこの予測と比べます。', '生命保険会社では死亡率表が同じ役割を果たします。']);
        acTri(a, 'proj'); paint(a, AC_ALL, TRI + ' isr3-b-card isr3-b-side isr3-b-rt ' + AC_RC.concat(AC_FCH).join(' '));
      }, wait: 4600 },
      { line: acAt('# まとめ', '頻度 × 損害規模で料率を決め、請求の進展から準備金を決める'), say: '<b>頻度 × 損害規模</b>に付加を加えて料率を決め、請求の<b>進展</b>を予測して準備金を積みます。', run: function (a) {
        a.text('isr3-b-card', hd('アクチュアリーの道具箱') + li(f('純保険料 {0} → 営業保険料 {1}。', yen(AC_PURE), yen(AC_GROSS))) + li(f('進展係数 ×{0} と ×{1} → 準備金 ¥{2}m。', AC_F1, r1(AC_F2), AC_RTOT)) + li('すべての数字は仮定の上にあります。書き残しましょう。'));
        side(a, 'isr3-b-side', 'ポイント', ['頻度 = どれくらい頻繁に、損害規模 = どれくらい大きく。', '営業保険料は費用と利益を加える。', 'チェインラダー：係数 × 支払額 → 最終損害額。']);
        acTri(a, 'proj'); paint(a, AC_ALL, 'isr3-b-card isr3-b-side isr3-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Fraud detection ======================= */
  var frCode = [
    '# 保険金詐欺',
    'ソフト：実際の請求を誇張する · ハード：でっち上げる・事故を仕組む',
    '正直な顧客が高い保険料で負担する',
    '',
    '# 検知のパイプライン',
    'ルール（危険信号）→ モデルスコア → ネットワーク確認 → SIU',
    '',
    '# ネットワーク分析',
    '共通の電話、住所、修理工場が「無関係」な請求をつなぐ',
    '',
    '# 適合率と再現率',
    '適合率 = フラグのうち詐欺 ÷ フラグ全体',
    '再現率 = 見つけた詐欺 ÷ 詐欺全体',
    'しきい値を下げる：多く見つかるが、正直な人の確認も増える',
    '',
    '# 判断するのは人',
    'スコアは案件を回すだけ。判断は調査担当者',
    '',
    '# 公平性とプライバシー',
    '保護すべき属性やその代理変数は使わない。回付の理由を説明する',
    '',
    '# まとめ',
    '正直な顧客を苦しめずに詐欺を見つける'
  ];
  var frAt = finder('fraud-detection', frCode);
  /* one year, Kaede motor: 10,000 claims, 200 fraudulent */
  var FR = { claims: 10000, fraud: 200 };
  /* two thresholds: [flagged, true positives] */
  var FR_T = [{ name: 'しきい値 0.3', flag: 400, tp: 150 }, { name: 'しきい値 0.6', flag: 200, tp: 110 }];
  FR_T.forEach(function (t) { t.fp = t.flag - t.tp; t.fn = FR.fraud - t.tp; t.tn = FR.claims - FR.fraud - t.fp; t.prec = Math.round(1000 * t.tp / t.flag) / 10; t.rec = Math.round(1000 * t.tp / FR.fraud) / 10; });
  if (FR_T[0].fp !== 250 || FR_T[0].tn !== 9550 || FR_T[0].prec !== 37.5 || FR_T[0].rec !== 75 || FR_T[1].prec !== 55 || FR_T[1].rec !== 55 || FR_T[1].fn !== 90) throw new Error('fraud-detection: data');
  var FR_P = [['請求', '事故受付', 'blue'], ['ルール', '危険信号', 'amber'], ['モデル', 'スコア 0–1', 'purple'], ['ネットワーク', 'つながり', 'purple'], ['SIU', '調査', 'red']];
  var FR_PN = ids('isr3-c-p', 5), FR_PW = ids('isr3-c-pw', 4);
  /* network: claim nodes and shared attributes */
  var FR_G = [['isr3-c-g0', 40, 190, '請求 A'], ['isr3-c-g1', 40, 300, '請求 B'], ['isr3-c-g2', 400, 190, '請求 C'], ['isr3-c-g3', 400, 300, '請求 D'],
    ['isr3-c-g4', 210, 170, '同じ電話番号'], ['isr3-c-g5', 210, 250, '修理工場 X'], ['isr3-c-g6', 210, 330, '同じ住所']];
  var FR_GW = [['isr3-c-e0', 'M 120 205 L 208 188'], ['isr3-c-e1', 'M 120 210 L 208 262'], ['isr3-c-e2', 'M 120 315 L 208 270'], ['isr3-c-e3', 'M 120 320 L 208 345'],
    ['isr3-c-e4', 'M 400 205 L 322 188'], ['isr3-c-e5', 'M 400 315 L 322 270'], ['isr3-c-e6', 'M 400 320 L 322 345']];
  var FR_GN = FR_G.map(function (g) { return g[0]; }), FR_GE = FR_GW.map(function (w) { return w[0]; });
  var FR_M = ['isr3-c-m0', 'isr3-c-m1', 'isr3-c-m2', 'isr3-c-m3', 'isr3-c-mh', 'isr3-c-mr'];
  var FR_ALL = FR_PN.concat(FR_GN, FR_M, ['isr3-c-card', 'isr3-c-side', 'isr3-c-moral']);
  var FR_ALLW = FR_PW.concat(FR_GE);
  var frMatrix = function (a, t) {
    a.text('isr3-c-mh', f('{0} · {1} 件にフラグ', t.name, t.flag));
    a.text('isr3-c-m0', '<b>' + t.tp + '</b><small>' + '見つけた詐欺' + '</small>');
    a.text('isr3-c-m1', '<b>' + t.fp + '</b><small>' + '正直だが確認対象' + '</small>');
    a.text('isr3-c-m2', '<b>' + t.fn + '</b><small>' + '見逃した詐欺' + '</small>');
    a.text('isr3-c-m3', '<b>' + num(t.tn) + '</b><small>' + '正直で迅速に支払' + '</small>');
    a.text('isr3-c-mr', f('適合率 {0}% · 再現率 {1}%', t.prec, t.rec));
    return FR_M.join(' ');
  };
  S.push({
    level: 'adv', id: 'fraud-detection', title: '不正請求の検知', pillar: 'リスクと AI', file: 'fraud.md',
    tag: 'ルール、モデル、ネットワークのつながりで疑わしい請求を見つけます。<b>判断するのは人</b>で、正直な顧客を苦しめてはいけません。',
    code: frCode.join('\n'),
    html: svg(FR_PW.map(function (w, k) { var x = 20 + k * 102 + 92; return wire(w, 'M ' + x + ' 58 L ' + (x + 10) + ' 58', {}); }).join('') +
      FR_GW.map(function (w) { return wire(w[0], w[1], { marker: 'none' }); }).join('')) +
      FR_P.map(function (s, k) { return I('isr3-c-p' + k, 20 + k * 102, 26, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 92, h: 64, cls: 'isr3-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr3-c-card', 20, 106, '', { w: 505, cls: 'card amber hidden' }) +
      FR_G.map(function (g, k) { return I(g[0], g[1], g[2], '<b>' + g[3] + '</b>', { w: k < 4 ? 80 : 112, h: 36, cls: 'isr3-node ' + (k < 4 ? 'blue' : 'red') + ' hidden' }); }).join('') +
      I('isr3-c-mh', 20, 214, '', { w: 505, cls: 'isr3-cap hidden' }) +
      I('isr3-c-m0', 20, 240, '', { w: 160, h: 56, cls: 'isr3-node green hidden' }) +
      I('isr3-c-m1', 190, 240, '', { w: 160, h: 56, cls: 'isr3-node amber hidden' }) +
      I('isr3-c-m2', 20, 304, '', { w: 160, h: 56, cls: 'isr3-node red hidden' }) +
      I('isr3-c-m3', 190, 304, '', { w: 160, h: 56, cls: 'isr3-node gray hidden' }) +
      I('isr3-c-mr', 365, 270, '', { w: 160, cls: 'isr3-tag purple hidden' }) +
      I('isr3-c-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-c-moral', 0, 400, 800, '正直な顧客を罰さずに詐欺を見つける'),
    steps: [
      { line: frAt('# 保険金詐欺', 'ソフト：実際の請求を誇張する · ハード：でっち上げる・事故を仕組む', '正直な顧客が高い保険料で負担する'), say: '<b>ソフトな詐欺</b>は実際の請求を誇張し、<b>ハードな詐欺</b>は請求をでっち上げたり事故を仕組んだりします。どちらも正直な顧客が高い保険料で負担します。', run: function (a) {
        a.text('isr3-c-card', hd('例') + li('<b>ソフト</b>：新しい事故の請求に古い損傷を加える。') + li('<b>ハード</b>：実は知り合いの「他人」同士が仕組んだ衝突。') + li(f('Kaede の自動車保険：年 {1} 件のうち約 {0} 件が不正請求です（例示の数字）。', FR.fraud, num(FR.claims))));
        side(a, 'isr3-c-side', 'なぜ重要か', ['詐欺はすべての人の保険金コストを上げます。', 'ただし大半の請求は正直です。基本は正直な顧客として扱います。']);
        paint(a, FR_ALL, 'isr3-c-card isr3-c-side'); wires(a, FR_ALLW, '');
      }, wait: 4200 },
      { line: frAt('# 検知のパイプライン', 'ルール（危険信号）→ モデルスコア → ネットワーク確認 → SIU'), say: '検知は<b>パイプライン</b>です。ルールが既知の危険信号を捉え、モデルが各請求に点数を付け、ネットワーク確認でつながりを探し、<b>SIU</b> が調査します。', run: function (a) {
        a.text('isr3-c-card', hd('危険信号（ルール）') + li('契約開始や補償の引き上げの直後の請求。') + li('説明や写真と合わない損傷。') + li('同じ修理工場や同じ連絡先からの多数の請求。'));
        side(a, 'isr3-c-side', '何層にも', ['ルールは明快ですが、知られて避けられやすいです。', 'モデルは過去に確認された事案から、より細かなパターンを見つけます。', 'SIU（特別調査部門）が人による調査を行います。']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, ['isr3-c-p1'], 'isr3-on');
      }, wait: 4400 },
      { line: frAt('ルール（危険信号）→ モデルスコア → ネットワーク確認 → SIU'), say: '<b>モデル</b>は各請求に 0〜1 の点数を付けます。調査担当者が詐欺かどうかを確認した過去の請求から学習します。', run: function (a) {
        a.text('isr3-c-card', hd('モデルスコア') + li('入力：請求のタイミング、金額、履歴、説明文、写真の確認。') + li('ラベル：SIU が確認した事案だけ。確認していない請求が正直だと証明されたわけではありません。') + li('しきい値でスコアを「回付」か「支払」に分けます。'));
        side(a, 'isr3-c-side', 'ラベルに注意', ['モデルは過去に調査担当者が見たものから学ぶので、その見落としも繰り返すことがあります。', '定期的に再学習し、再確認します。']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, ['isr3-c-p2'], 'isr3-on');
      }, wait: 4400 },
      { line: frAt('# ネットワーク分析', '共通の電話、住所、修理工場が「無関係」な請求をつなぐ'), say: '<b>ネットワーク分析</b>：無関係に見える 4 件の請求が、同じ電話番号、住所、修理工場を共有しています。', run: function (a) {
        side(a, 'isr3-c-side', '組織的な詐欺', ['グループは、それぞれ普通に見える小さな請求を繰り返します。', '人、車、工場、電話のつながりから見えてきます。', 'グラフデータベースでこうしたつながりをすばやく探せます。']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' ' + FR_GN.join(' ') + ' isr3-c-side'); wires(a, FR_ALLW, FR_PW.concat(FR_GE).join(' ')); mark(a, FR_PN, ['isr3-c-p3'], 'isr3-on');
      }, wait: 4400 },
      { line: frAt('# 適合率と再現率', '適合率 = フラグのうち詐欺 ÷ フラグ全体', '再現率 = 見つけた詐欺 ÷ 詐欺全体'), say: f('しきい値 0.3 では {0} 件にフラグが付き、詐欺は {1} 件。<b>適合率 {2}%</b>、<b>再現率 {3}%</b>で、正直な顧客 {4} 人が確認対象になります。', FR_T[0].flag, FR_T[0].tp, FR_T[0].prec, FR_T[0].rec, FR_T[0].fp), run: function (a) {
        a.text('isr3-c-card', hd('2 つの問い') + li('<b>適合率</b>：フラグを付けた請求のうち、詐欺はいくつ？') + li('<b>再現率</b>：詐欺全体のうち、いくつ見つけた？'));
        side(a, 'isr3-c-side', 'フラグのコスト', ['誤検知 1 件ごとに、正直な顧客の待ち時間が延びます。', '見逃した詐欺 1 件ごとに、お金が支払われます。']);
        paint(a, FR_ALL, 'isr3-c-card isr3-c-side ' + frMatrix(a, FR_T[0])); wires(a, FR_ALLW, '');
      }, wait: 4800 },
      { line: frAt('しきい値を下げる：多く見つかるが、正直な人の確認も増える'), say: f('0.6 ではフラグは {0} 件だけ：適合率は {1}% に上がり、再現率は {2}% に下がります。200 件を扱える SIU なら 0.6 が合います。', FR_T[1].flag, FR_T[1].prec, FR_T[1].rec), run: function (a) {
        a.text('isr3-c-card', hd('しきい値の選び方') + li('回付件数を調査担当者の処理能力に合わせます。') + li('防げた金額と、確認や顧客の不満のコストを比べます。'));
        side(a, 'isr3-c-side', '経営の判断', ['「正しい」しきい値はありません。', f('見逃しは {0} 件から {1} 件に増え、確認される正直な顧客は {2} 件から {3} 件に減ります。', FR_T[0].fn, FR_T[1].fn, FR_T[0].fp, FR_T[1].fp)]);
        paint(a, FR_ALL, 'isr3-c-card isr3-c-side ' + frMatrix(a, FR_T[1])); wires(a, FR_ALLW, '');
      }, wait: 4800 },
      { line: frAt('# 判断するのは人', 'スコアは案件を回すだけ。判断は調査担当者'), say: 'スコアは請求を<b>回付する</b>だけです。調査担当者が証拠を集めて判断し、数字だけで支払を断られる人はいません。', run: function (a) {
        a.text('isr3-c-card', hd('人が関与する') + li('SIU には、請求にフラグが付いた<b>理由</b>（主な要因）が見え、点数だけではありません。') + li('支払を断るのは証拠がある場合だけ。顧客と規制当局に説明できる記録を残します。') + li('確定した結果はモデルの再学習に戻します。'));
        side(a, 'isr3-c-side', '説明可能性', ['調査担当者は理解できる回付を信頼します。', '顧客には明確な回答を受ける権利があります。']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, ['isr3-c-p4'], 'isr3-on');
      }, wait: 4600 },
      { line: frAt('# 公平性とプライバシー', '保護すべき属性やその代理変数は使わない。回付の理由を説明する'), say: '<b>公平</b>に：保護すべき属性やその代理変数は使わず、グループごとの回付率を確認します。個人データは適法に扱います。', run: function (a) {
        a.text('isr3-c-card', hd('ガードレール') + li('郵便番号や名前は国籍や民族の代理変数になり得ます。検証しましょう。') + li('顧客グループごとの誤検知率を比べます。') + li('日本では、個人情報保護法が請求データの利用と共有のルールを定めています。'));
        side(a, 'isr3-c-side', 'モデルリスク', ['モデル、責任者、バージョンの一覧を管理します。', '使う前に検証し、使った後も監視します。', 'データの出所と目的を記録します。']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, [], 'isr3-on');
      }, wait: 4600 },
      { line: frAt('# まとめ', '正直な顧客を苦しめずに詐欺を見つける'), say: '<b>ルール、モデル、ネットワーク</b>を重ね、しきい値を処理能力に合わせ、<b>人が公平に判断</b>します。', run: function (a) {
        a.text('isr3-c-card', hd('Kaede の不正対策') + li('ルール + モデルスコア + ネットワーク → SIU。') + li(f('しきい値 0.6：回付 {0} 件、適合率 {1}%。', FR_T[1].flag, FR_T[1].prec)) + li('公平性を監視し、調査担当者に理由を説明。'));
        side(a, 'isr3-c-side', 'ポイント', ['ソフトな詐欺とハードな詐欺。', '適合率と再現率はトレードオフ。', 'スコアは回付し、人が判断する。']);
        paint(a, FR_ALL, FR_PN.join(' ') + ' isr3-c-card isr3-c-side isr3-c-moral'); wires(a, FR_ALLW, FR_PW.join(' ')); mark(a, FR_PN, [], 'isr3-on');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Regulation, solvency and AI ======================= */
  var rgCode = [
    '# 保険会社が規制される理由',
    '顧客は今払い、約束が果たされるのは何年も後',
    '',
    '# 4 つの領域',
    '資本（ソルベンシー）· 準備金 · 行為規制 · ガバナンスと報告',
    '',
    '# 日本（2026 年時点）',
    '金融庁が保険業法に基づいて保険会社を監督する',
    'ソルベンシー・マージン比率 = マージン ÷ (リスクの合計 × 1/2)',
    '200% 未満：当局は早期是正措置を命じることができる',
    '',
    '# 経済価値',
    '日本は経済価値ベースのソルベンシー比率（ESR）へ移行している',
    '考え方はソルベンシー II（EU）や国際的な ICS に近い',
    '',
    '# AI とデータ',
    '料率、保険金、不正、サービスのモデルにはガバナンスが必要',
    '一覧管理、検証、説明可能性、人による監督、プライバシー',
    '',
    '# まとめ',
    '十分な資本を持ち、顧客を公平に扱い、モデルを統制する'
  ];
  var rgAt = finder('regulation-solvency', rgCode);
  /* Kaede, ¥ billion: [margin, total risk] */
  var RG = [['期首', 600, 400], ['台風と市場下落の後', 380, 400], ['再保険と増資の後', 420, 340]];
  var rgRatio = function (r) { return Math.round(100 * r[1] / (r[2] / 2)); };
  var RG_R = RG.map(rgRatio);
  if (RG_R.join() !== '300,190,247') throw new Error('regulation-solvency: data');
  var RG_AR = [['資本', 'ソルベンシー', 'purple'], ['準備金', '十分な積立', 'blue'], ['行為規制', '公正な販売と支払', 'green'], ['ガバナンス', 'リスク、監査、報告', 'amber']];
  var RG_AN = ids('isr3-d-a', 4);
  var RG_PX = 1.2, RG_X = 150;
  var RG_B = ids('isr3-d-b', 3), RG_L = ids('isr3-d-l', 3), RG_V = ids('isr3-d-v', 3);
  var RG_ALL = RG_AN.concat(RG_B, RG_L, RG_V, ['isr3-d-line', 'isr3-d-card', 'isr3-d-side', 'isr3-d-moral']);
  var rgBars = function (n) { var on = ['isr3-d-line']; for (var k = 0; k < n; k++) on.push('isr3-d-b' + k, 'isr3-d-l' + k, 'isr3-d-v' + k); return on.join(' '); };
  S.push({
    level: 'adv', id: 'regulation-solvency', title: '規制、ソルベンシーと AI', pillar: '規制', file: 'regulation.md',
    tag: '規制当局は保険会社に<b>十分な資本</b>を持たせ、顧客を<b>公平に</b>扱わせ、<b>モデル</b>を統制させます。',
    code: rgCode.join('\n'),
    html:
      RG_AR.map(function (s, k) { return I('isr3-d-a' + k, 20 + k * 127, 26, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 118, h: 64, cls: 'isr3-node ' + s[2] + ' hidden' }); }).join('') +
      I('isr3-d-card', 20, 106, '', { w: 505, cls: 'card purple hidden' }) +
      RG.map(function (r, k) {
        var y = 250 + k * 46;
        return I('isr3-d-l' + k, 20, y - 4, r[0], { w: 125, cls: 'isr3-cap hidden', style: 'text-align:right;font-size:11.5px' }) +
          I('isr3-d-b' + k, RG_X, y, '', { w: Math.round(RG_R[k] * RG_PX), h: 30, cls: 'isr3-bar ' + (RG_R[k] < 200 ? 'red' : 'green') + ' hidden' }) +
          I('isr3-d-v' + k, RG_X + Math.round(RG_R[k] * RG_PX) + 6, y + 7, RG_R[k] + '%', { w: 60, cls: 'isr3-bl hidden' });
      }).join('') +
      I('isr3-d-line', RG_X + 200 * RG_PX, 236, '<span class="isr3-ax" style="position:absolute;top:-14px;left:-14px">200%</span>', { w: 2, h: 150, cls: 'hidden', style: 'background:var(--red)' }) +
      I('isr3-d-side', 540, 20, '', { w: 240, cls: 'card gray isr3-side hidden' }) +
      moral('isr3-d-moral', 0, 400, 800, '十分な資本、公平な扱い、統制されたモデル'),
    steps: [
      { line: rgAt('# 保険会社が規制される理由', '顧客は今払い、約束が果たされるのは何年も後'), say: '顧客は<b>今</b>払い、約束が果たされるのは<b>何年も後</b>です。しかも保険会社の帳簿は確認できません。だから保険会社は厳しく規制されます。', run: function (a) {
        a.text('isr3-d-card', hd('保険会社が破綻したら') + li('保険金や将来の給付が危うくなります。') + li('生命保険の契約者は、何十年分の貯蓄の一部を失うおそれがあります。') + li('日本には生命保険と損害保険それぞれの契約者保護機構がありますが、規制はそもそも破綻を早く防ぐことを目指します。'));
        side(a, 'isr3-d-side', '当局の目的', ['契約者を守る。', '市場を安定させ、公正に保つ。', '一般的な教育であり、法的助言ではありません。規則は変わるので、最新の条文を確認してください。']);
        paint(a, RG_ALL, 'isr3-d-card isr3-d-side');
      }, wait: 4400 },
      { line: rgAt('# 4 つの領域', '資本（ソルベンシー）· 準備金 · 行為規制 · ガバナンスと報告'), say: '規制は 4 つの領域にわたります：<b>資本</b>、<b>準備金</b>、<b>行為規制</b>（顧客の扱い方）、<b>ガバナンス</b>と報告です。', run: function (a) {
        a.text('isr3-d-card', hd('各領域が求めること') + li('<b>資本</b>：非常に悪い年を乗り切れるだけの額。') + li('<b>準備金</b>：約束した保険金や給付のための十分な積立。') + li('<b>行為規制</b>：適した商品、わかりやすい説明、公正な支払。') + li('<b>ガバナンス</b>：リスク管理、内部監査、当局への報告。'));
        side(a, 'isr3-d-side', '監督するのは', ['日本：金融庁（FSA）。', 'EU：ソルベンシー II の下で各国の監督当局。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, [], 'isr3-on');
      }, wait: 4400 },
      { line: rgAt('# 日本（2026 年時点）', '金融庁が保険業法に基づいて保険会社を監督する', 'ソルベンシー・マージン比率 = マージン ÷ (リスクの合計 × 1/2)'), say: '日本では<b>金融庁</b>が保険業法に基づいて保険会社を監督します。伝統的な資本の基準は<b>ソルベンシー・マージン比率</b>：マージン ÷ (リスクの合計 × ½) です。', run: function (a) {
        a.text('isr3-d-card', hd('ソルベンシー・マージン比率') + li('<b>マージン</b>：損失を吸収できる資本などの備え。') + li('<b>リスク</b>：保険、巨大災害、金利、資産などのリスクを、決められた式で合算したもの。') + li('保険会社は毎年この比率を開示します。'));
        side(a, 'isr3-d-side', '読み方', ['高いほど安全です。', '式の「× ½」のため、200% が重要な線になります。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
      }, wait: 4600 },
      { line: rgAt('ソルベンシー・マージン比率 = マージン ÷ (リスクの合計 × 1/2)'), say: f('Kaede：マージン {0} ÷ (リスク {1} × ½) = <b>{2}%</b>（¥ 十億）。200% を十分に上回っています。', RG[0][1], RG[0][2], RG_R[0]), run: function (a) {
        a.text('isr3-d-card', hd('期首の Kaede') + '<div class="field"><i>' + f('{0} ÷ ({1} × ½)', RG[0][1], RG[0][2]) + '</i><b>' + RG_R[0] + '%</b></div>');
        side(a, 'isr3-d-side', '健全', ['悪い年を吸収する余裕があります。', '格付会社や顧客もこの数字を見ています。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side ' + rgBars(1)); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
      }, wait: 4200 },
      { line: rgAt('200% 未満：当局は早期是正措置を命じることができる'), say: f('台風と市場下落でマージンが {0} に減り、比率は 200% を下回る <b>{1}%</b> に。当局は<b>早期是正措置</b>を命じることができます。', RG[1][1], RG_R[1]), run: function (a) {
        a.text('isr3-d-card', hd('早期是正措置') + li('金融庁は改善計画を求めることができ、比率がさらに低いと、より強い命令が出ます。') + li('取締役会は自社の内部目標を使い、線よりずっと手前で動きます。'));
        side(a, 'isr3-d-side', 'ストレス', ['巨大災害はマージンとリスクを同時に動かし、そのとき市場も下がることがあります。', '保険会社はストレステストで、どこまで線に近づき得るかを確かめます。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side ' + rgBars(2)); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
        a.flash('isr3-d-b1');
      }, wait: 4600 },
      { line: rgAt('200% 未満：当局は早期是正措置を命じることができる'), say: f('Kaede は再保険を増やし（リスク {0}）、増資します（マージン {1}）：<b>{2}%</b> に回復。', RG[2][2], RG[2][1], RG_R[2]), run: function (a) {
        a.text('isr3-d-card', hd('2 つのレバー') + li('<b>リスクを減らす</b>：再保険、リスクの低い運用、リスクの高い種目の引受を減らす。') + li('<b>マージンを増やす</b>：親会社や投資家からの増資、配当せずに利益を内部に残す。'));
        side(a, 'isr3-d-side', '資本管理', ['再保険は保護だけでなく、資本の道具でもあります。', '計画を事前に合意しておけば、取締役会はすぐ動けます。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side ' + rgBars(3)); mark(a, RG_AN, ['isr3-d-a0'], 'isr3-on');
      }, wait: 4600 },
      { line: rgAt('# 経済価値', '日本は経済価値ベースのソルベンシー比率（ESR）へ移行している', '考え方はソルベンシー II（EU）や国際的な ICS に近い'), say: '日本は<b>経済価値ベースのソルベンシー比率（ESR）</b>へ移行しています。資産と負債を市場と整合的な価値で評価するもので、考え方は<b>ソルベンシー II</b> や国際的な <b>ICS</b> に近いものです。', run: function (a) {
        a.text('isr3-d-card', hd('なぜ経済価値？') + li('従来の比率は長期の生命保険負債を固定の前提で評価するため、金利リスクが見えにくいことがあります。') + li('経済価値で見ると、金利低下で負債が実際にどう変わるかがわかります。') + li('2026 年時点。正確な時期や詳細は金融庁の最新の規則を確認してください。'));
        side(a, 'isr3-d-side', '同じ目的', ['よりリスクに敏感な資本。', '国際的に活動するグループを国をまたいで比較できる。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, ['isr3-d-a0', 'isr3-d-a3'], 'isr3-on');
      }, wait: 4800 },
      { line: rgAt('# AI とデータ', '料率、保険金、不正、サービスのモデルにはガバナンスが必要', '一覧管理、検証、説明可能性、人による監督、プライバシー'), say: '今や AI は料率を決め、請求を振り分け、不正を検知し、顧客に回答します。どのモデルにも<b>ガバナンス</b>が必要です：一覧管理、検証、説明可能性、人による監督、プライバシー。', run: function (a) {
        a.text('isr3-d-card', hd('AI の活用と統制') + li('<b>料率</b>：要素が公平で認められたものか検証する。') + li('<b>保険金と不正</b>：不利な結果は人が判断する。') + li('<b>チャットとサービス</b>：正確な回答と、人につながる明確な道。') + li('<b>データ</b>：個人情報保護法に沿った適法な利用。'));
        side(a, 'isr3-d-side', '行為規制 + AI', ['顧客を不公平に扱うモデルは、技術の問題だけでなく行為規制の問題です。', '証拠を残す：モデルが何をし、なぜそうしたか。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side'); mark(a, RG_AN, ['isr3-d-a2', 'isr3-d-a3'], 'isr3-on');
      }, wait: 4800 },
      { line: rgAt('# まとめ', '十分な資本を持ち、顧客を公平に扱い、モデルを統制する'), say: '<b>十分な資本</b>を持ち、顧客を<b>公平に</b>扱い、すべてのモデルとデータを<b>統制</b>します。', run: function (a) {
        a.text('isr3-d-card', hd('Kaede のチェックリスト') + li(f('ソルベンシー・マージン比率 {0}%、内部目標は 200% を大きく上回る水準。', RG_R[2])) + li('経済価値ベースの制度に向けた準備。') + li('料率、保険金、不正のモデルの一覧と公平性テスト。'));
        side(a, 'isr3-d-side', 'ポイント', ['資本、準備金、行為規制、ガバナンス。', 'SMR = マージン ÷ (リスク × ½)、線は 200%。', 'AI は行為規制とデータの規則を通じて規制される。']);
        paint(a, RG_ALL, RG_AN.join(' ') + ' isr3-d-card isr3-d-side isr3-d-moral'); mark(a, RG_AN, [], 'isr3-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'reinsurance': {
      facts: [
        ['出再会社', 'リスクを再保険会社に移す（出再する）保険会社'],
        ['クォータシェア', '比例：すべての保険料と損害の一定割合'],
        ['超過損害額', '非比例：保有額を超えた損害を、限度額まで支払う'],
        ['Cat XL', '1 つの巨大災害による全損害に対する超過損害額再保険'],
        ['出再手数料', '募集や事務の費用を補うため、再保険会社が出再会社に支払う'],
        ['再々保険', '再保険会社が買う再保険']
      ],
      pitfalls: [
        '再保険会社が払えなくても、保険会社は顧客に保険金を全額支払う義務があることを忘れる。',
        '事象の定義：「1 つの事象」の条項があいまいだと、Cat の回収が争いになります。',
        '惰性で買う：毎年、各層をリスク選好と価格に照らして確認する。'
      ],
      uses: [
        '損害保険会社は台風、洪水、地震に備えて Cat カバーを買います。',
        '生命保険会社は高額の個別契約に、また最近では古い契約のブロックにも再保険を使います。'
      ],
      interview: [
        { q: '¥2,000m xs ¥1,000m の超過損害額再保険で ¥1,800m の損害：誰がいくら払う？', a: '出再会社が ¥1,000m（保有額）を負担し、再保険会社が ¥800m を払います。' },
        { q: '保険会社が超過損害額よりクォータシェアを選ぶのはどんなとき？', a: '契約全体の資本軽減や、新しい種目の成長支援が必要なときです。ピークからの保護なら超過損害額のほうが安価です。' }
      ]
    },
    'actuarial-basics': {
      facts: [
        ['頻度', 'エクスポージャー単位（契約年数）あたりの請求件数'],
        ['損害規模', '1 件あたりの平均損害額'],
        ['純保険料', '頻度 × 損害規模'],
        ['損害進展トライアングル', '事故年度（行）と経過期間（列）ごとの請求'],
        ['チェインラダー', '支払額（または発生額）に進展係数を掛けて最終損害額を予測する'],
        ['保険計理人 hoken keirinin', '日本で準備金や特定の計算を確認する、選任されたアクチュアリー']
      ],
      pitfalls: [
        '巨額の 1 件を含む生の平均を使う：大口損害は上限で切り、別に料率を決める。',
        '支払プロセスが変わった後に過去の進展係数を使う：速度やパターンが変わります。',
        'データの期間と料率が適用される期間の間のインフレやトレンドを忘れる。'
      ],
      uses: [
        '料率担当のアクチュアリーは、頻度と損害規模に一般化線形モデル（GLM）を当てはめて料率要素を作ります。',
        '準備金担当のアクチュアリーは四半期ごとにトライアングルを回し、変化を取締役会に説明します。'
      ],
      interview: [
        { q: '頻度 0.05、損害規模 ¥400,000：純保険料は？', a: '0.05 × ¥400,000 = ¥20,000.' },
        { q: '(1 − 変動費 − 利益) を足すのではなく割るのはなぜ？', a: 'それらの費用は最終的な保険料そのものに対する割合だからです。割ることで、結果に対してちょうどその割合になります。' }
      ]
    },
    'fraud-detection': {
      facts: [
        ['ソフトな詐欺', '実際の請求を誇張する'],
        ['ハードな詐欺', '損害をでっち上げたり仕組んだりする'],
        ['SIU', '特別調査部門：疑わしい請求を調べる調査担当者'],
        ['適合率', 'フラグを付けた請求のうち本当の詐欺 ÷ フラグを付けた請求全体'],
        ['再現率', '見つけた詐欺 ÷ 詐欺全体'],
        ['ネットワーク分析', '請求の間のつながり（電話、住所、工場）を見つける']
      ],
      pitfalls: [
        '調査した事案だけで学習する：モデルが過去の見落としを受け継ぎます。',
        'スコアで自動的に支払を断る：正直な顧客に不公平で、説明も難しい。',
        '保護すべき属性の代理変数が、所在地や名前を通じて入り込む。'
      ],
      uses: [
        '保険会社は、法律が認める範囲で業界の仕組みを通じて疑わしい請求の情報を共有します。',
        '写真の鑑識で、損傷写真の使い回しや加工を確認します。'
      ],
      interview: [
        { q: 'フラグ 400 件、詐欺 150 件、詐欺全体 200 件：適合率と再現率は？', a: '適合率 150 ÷ 400 = 37.5%、再現率 150 ÷ 200 = 75%。' },
        { q: 'しきい値をどう決める？', a: '調査担当者の処理能力と、確認のコストと防げた金額の比較から決め、その後も適合率、再現率、公平性を監視します。' }
      ]
    },
    'regulation-solvency': {
      facts: [
        ['FSA 金融庁', '日本の金融庁。保険会社の監督当局'],
        ['保険業法', '保険業法：日本の保険会社に関する主な法律'],
        ['ソルベンシー・マージン比率', 'マージン ÷ (リスクの合計 × ½)。200% が早期是正措置の線'],
        ['ESR', '経済価値ベースのソルベンシー比率：日本の新しい資本基準'],
        ['ソルベンシー II', 'EU の保険会社向けリスクベース資本規制'],
        ['ICS', '国際的に活動する保険グループのための保険資本基準']
      ],
      pitfalls: [
        '200% を目標にする：取締役会は規制の線よりかなり上に余裕を持たせます。',
        '規則は変わらないと思い込む：最新の当局の条文を確認しましょう（この講座は 2026 年時点の構造だけを説明しています）。',
        '責任者、検証、判断の記録がないまま AI モデルを運用する。'
      ],
      uses: [
        'リスク部門は ORSA 型のリスクとソルベンシーの自己評価で資本を計画します。',
        'コンプライアンス部門は、販売資料や支払判断が公正かを確認します。'
      ],
      interview: [
        { q: 'マージン 600、リスク合計 400：ソルベンシー・マージン比率は？', a: '600 ÷ (400 × ½) = 300%.' },
        { q: '下がっているソルベンシー比率を上げる方法を 2 つ挙げてください。', a: 'リスクを減らす（再保険、安全な資産、リスクの低い契約）か、マージンを増やす（増資、利益の内部留保）。' }
      ]
    }
  });
})();
