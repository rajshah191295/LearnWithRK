/* Mobility & MaaS track: Real-world lessons (level 'pro'): a client case (an on-demand bus for a rural town),
 * the Japan mobility market with an entry case for a foreign firm, and an operations incident with its
 * blameless review and measured fix.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by fixed keys (notes().at). Every step paints its
 * full end state (kit().paint). All numbers come from the fixed data below, with checks that throw on drift.
 * Laws are described as of 2026, by structure only. General education, not legal advice.
 * People, companies, towns and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared) + realworld.css; every class and id starts with tmaas-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tmaas-li' + (c ? ' tmaas-' + c : '') + '">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is tmaas-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tmaas-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tmaas-moral hidden' }); },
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
  var list = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var S = [];


  /* ======================= 1. Client case: an on-demand bus for a rural town ======================= */
  var N1 = notes('maas-town-drt', [
    ['h', '# 顧客: 南川町（架空）、人口9,000人'],
    ['brief', '依頼: 循環バスはほぼ空。高齢の住民が診療所に行けない'],
    ['b1', ''],
    ['h2', '# 現在: 路線バス'],
    ['now', 'バス2台、1日12周、費用¥36M、年間30,000人'],
    ['sub', '町の負担¥32.4M: 1人あたり¥1,080'],
    ['b2', ''],
    ['h3', '# 選択肢: オンデマンドバン'],
    ['drt', 'バン3台が予約のある所だけを回る。アプリか電話'],
    ['dsub', '費用¥27M、利用者36,000人、平均運賃¥250 → 1人あたり¥500'],
    ['b3', ''],
    ['h4', '# リスク'],
    ['risk', '高齢者向けの電話予約、地元のタクシー会社、運転手'],
    ['b4', ''],
    ['h5', '# 実証: 6か月、その後に判断'],
    ['kpi', '1台1時間あたり3回以上、予約成功90%以上、待ち20分以内']
  ]);
  var TD_OLD = { cost: 36e6, riders: 30000, fare: 120 };
  var TD_NEW = { cost: 27e6, riders: 36000, fare: 250, vans: 3, hours: 10, days: 300 };
  var subsidy = function (o) { return o.cost - o.riders * o.fare; };
  var TD_S0 = subsidy(TD_OLD), TD_S1 = subsidy(TD_NEW);
  var TD_P0 = TD_S0 / TD_OLD.riders, TD_P1 = TD_S1 / TD_NEW.riders, TD_SAVE = TD_S0 - TD_S1;
  var TD_VH = TD_NEW.vans * TD_NEW.hours * TD_NEW.days, TD_RVH = TD_NEW.riders / TD_VH;
  var mY = function (v) { return '¥' + (Math.round(v / 1e5) / 10) + 'M'; };
  if (TD_S0 !== 32.4e6 || TD_P0 !== 1080 || TD_S1 !== 18e6 || TD_P1 !== 500 || TD_SAVE !== 14.4e6 || TD_VH !== 9000 || TD_RVH !== 4) throw new Error('maas-town-drt: data drifted');
  var k1 = kit('td');
  /* stops of the fixed loop and booked pickup points: [x, y] */
  var TD_STOP = [[60, 60], [200, 40], [340, 70], [400, 190], [330, 310], [180, 330], [50, 220]];
  var TD_BOOK = [[120, 120], [290, 150], [240, 270], [90, 300]];
  var TD_LOOP = 'M ' + TD_STOP.map(function (p) { return (p[0] + 9) + ' ' + (p[1] + 9); }).join(' L ') + ' Z';
  var TD_STOPS = list('s', 7), TD_BOOKS = list('k', 4);
  var TD_PX = 250 / 1080;
  var tdInfo = function (a, title, body, tone) { a.text(k1.id('info'), hd(title) + body); k1.tone(a, 'info', tone || 'gray'); };
  var tdBars = function (a, both) {
    a.css(k1.id('b0'), 'width', Math.round(TD_P0 * TD_PX) + 'px');
    a.css(k1.id('b1'), 'width', Math.round((both ? TD_P1 : 0) * TD_PX) + 'px');
  };
  S.push({
    level: 'pro', id: 'maas-town-drt', title: '顧客事例: 過疎の町のオンデマンドバス', pillar: '顧客事例', file: 'town-drt.md',
    tag: '空の循環バスを<b>オンデマンドバン</b>に置き換えれば、少ない補助でより多くの人を運べます。ただし高齢者が予約できることが条件です。',
    code: N1.code,
    html: k1.box('map', 20, 20, '', { w: 440, h: 352, cls: 'tmaas-map' }) +
      svg(k1.wire('loop', TD_LOOP, { cls: 'tmaas-wa tmaas-thick', marker: 'none' })) +
      TD_STOP.map(function (p, k) { return k1.box('s' + k, p[0] + 20, p[1] + 20, '', { w: 18, h: 18, cls: 'tmaas-stop' }); }).join('') +
      TD_BOOK.map(function (p, k) { return k1.box('k' + k, p[0] + 20, p[1] + 20, '📍', { w: 26, h: 26, cls: 'tmaas-dot green' }); }).join('') +
      k1.box('bus', 80, 80, '🚌 4人', { w: 92, h: 28, cls: 'tmaas-tok amber' }) +
      k1.box('van', 140, 140, '🚐', { w: 40, h: 28, cls: 'tmaas-tok green' }) +
      k1.box('cl', 380, 200, '🏥 診療所', { w: 70, h: 28, cls: 'tmaas-tok blue' }) +
      k1.box('info', 476, 20, '', { w: 308, cls: 'card tmaas-card gray' }) +
      k1.box('bh', 476, 228, '1人あたりの町の補助', { w: 308, cls: 'tmaas-cap' }) +
      k1.box('bl0', 476, 254, '路線バス', { w: 60, h: 30, cls: 'tmaas-blab' }) +
      k1.box('b0', 544, 254, '<span>' + yen(TD_P0) + '</span>', { w: 10, h: 30, cls: 'tmaas-bar red' }) +
      k1.box('bl1', 476, 294, 'オンデマンド', { w: 60, h: 30, cls: 'tmaas-blab' }) +
      k1.box('b1', 544, 294, '<span>' + yen(TD_P1) + '</span>', { w: 10, h: 30, cls: 'tmaas-bar green' }) +
      k1.box('rec', 476, 20, hd('提言') + li('バン3台と電話予約で<b>6か月の実証</b>を行う。', 'ok') + li('地元のタクシー会社を運行事業者にする。') + li('意見ではなくKPIで決める。'), { w: 308, cls: 'card tmaas-card green' }) +
      k1.moral('住民の移動から始め、実証で確かめる'),
    steps: [
      { line: N1.at('h', 'brief'), say: '顧客は<b>南川町</b>、人口9,000人の架空の町です。循環バスはほぼ空なのに、高齢の住民は診療所に行くのに苦労しています。', run: function (a) {
        k1.paint(a, 'map cl info'); k1.wires(a, '');
        tdInfo(a, '依頼内容', li('予算は厳しく、バスの契約は来年終わる。') + li('多くの住民が運転免許を返納している。') + li('問い: バスを続けるか、やめるか、変えるか？'));
      }, wait: 4000 },
      { line: N1.at('h2', 'now'), say: '今は2台のバスが1日12回、<b>決まった循環路線</b>を走ります。1便の乗客はふつう数人だけです。', run: function (a) {
        k1.paint(a, 'map cl info bus ' + TD_STOPS); k1.wires(a, 'loop');
        a.move(k1.id('bus'), 80, 80);
        if (!a.instant) a.later(600, function () { a.move(k1.id('bus'), 350, 100); });
        else a.move(k1.id('bus'), 350, 100);
        tdInfo(a, '路線バス', fld('バス', 2) + fld('1日の周回数', 12) + fld('年間利用者', TD_OLD.riders.toLocaleString('en-US')) + fld('年間費用', mY(TD_OLD.cost)), 'amber');
      }, wait: 3800 },
      { line: N1.at('sub'), say: '運賃収入はわずかです（平均 ' + yen(TD_OLD.fare) + '、多くは高齢者割引）。町の負担は<b>' + mY(TD_S0) + '</b>、つまり<b>' + yen(TD_P0) + ' /人</b>。', run: function (a) {
        k1.paint(a, 'map cl info bus bh bl0 b0 ' + TD_STOPS); k1.wires(a, 'loop'); a.move(k1.id('bus'), 350, 100); tdBars(a, false);
        tdInfo(a, '町の費用', fld('費用', mY(TD_OLD.cost)) + fld('運賃', '−' + mY(TD_OLD.riders * TD_OLD.fare)) + fld('<b>補助</b>', '<b>' + mY(TD_S0) + '</b>') + fld('1人あたり', yen(TD_P0)), 'red');
      }, wait: 4000 },
      { line: N1.at('h3', 'drt'), say: '選択肢: <b>オンデマンドバン</b>。住民はアプリか電話で予約し、バンは誰かが待っている所にだけ行きます。', run: function (a) {
        k1.paint(a, 'map cl info van ' + TD_BOOKS); k1.wires(a, '');
        a.move(k1.id('van'), 140, 140);
        if (!a.instant) a.later(700, function () { a.move(k1.id('van'), 300, 170); });
        else a.move(k1.id('van'), 300, 170);
        tdInfo(a, 'オンデマンド（DRT）', li('自宅、診療所、駅、店の近くにバーチャル停留所。') + li('15〜20分の迎車枠で、同じ方向の人と相乗り。'), 'green');
      }, wait: 3800 },
      { line: N1.at('dsub'), say: 'バン3台の費用は ' + mY(TD_NEW.cost) + '。利用者 ' + TD_NEW.riders.toLocaleString('en-US') + ' 人、平均運賃 ' + yen(TD_NEW.fare) + 'なら、補助は<b>' + mY(TD_S1) + '</b>: <b>' + yen(TD_P1) + ' /人</b>。', run: function (a) {
        k1.paint(a, 'map cl info van bh bl0 b0 bl1 b1 ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170); tdBars(a, true);
        tdInfo(a, '町の費用', fld('費用', mY(TD_NEW.cost)) + fld('運賃', '−' + mY(TD_NEW.riders * TD_NEW.fare)) + fld('<b>補助</b>', '<b>' + mY(TD_S1) + '</b>') + fld('年間の削減額', mY(TD_SAVE)), 'green');
      }, wait: 4200 },
      { line: N1.at('dsub'), say: '利用者 ' + TD_NEW.riders.toLocaleString('en-US') + ' 人は現実的でしょうか？ 3台 × 10 h × 300日 = ' + TD_VH.toLocaleString('en-US') + ' 台・時間なので、<b>1台1時間あたり' + TD_RVH + ' 回</b>の乗車です。高い目標なので、検証が必要です。', run: function (a) {
        k1.paint(a, 'map cl info van bh bl0 b0 bl1 b1 ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170); tdBars(a, true);
        tdInfo(a, '前提を確かめる', fld('年間の台・時間', TD_VH.toLocaleString('en-US')) + fld('1台1時間あたりの乗車', TD_RVH) + li('約3回を下回ると、1人あたり補助は急に増える。', 'bad'), 'amber');
      }, wait: 4400 },
      { line: N1.at('h4', 'risk'), say: '<b>リスク</b>は人に関わるものです。アプリを使わない高齢者、乗客を失う地元のタクシー会社、そもそも運転手が見つかるか。', run: function (a) {
        k1.paint(a, 'map cl info van ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170);
        tdInfo(a, 'リスクと対策', li('📞 電話予約窓口と診療所の受付での予約。') + li('🚕 <b>地元のタクシー会社</b>にバンの運行を委託。') + li('👥 スクールバスと運転手を共有。'), 'red');
      }, wait: 4200 },
      { line: N1.at('h5', 'kpi'), say: '明確なKPIで<b>6か月の実証</b>を提案します: 1台1時間あたり3回以上、予約成功90%、待ち20分以内。', run: function (a) {
        k1.paint(a, 'map cl info van ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170);
        tdInfo(a, '実証のKPI', fld('1台1時間あたりの乗車', '≥ 3') + fld('予約成功率', '≥ 90%') + fld('平均待ち時間', '≤ 20分') + fld('75歳以上の利用者', 'tracked monthly'), 'blue');
      }, wait: 4200 },
      { line: N1.at('kpi'), say: '提言: まず実証し、<b>地元のタクシー会社</b>と運行し、電話予約を残し、次の契約は数字で決めます。', run: function (a) {
        k1.paint(a, 'map cl van rec bh bl0 b0 bl1 b1 moral ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170); tdBars(a, true);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Japan mobility market ======================= */
  var N2 = notes('maas-japan', [
    ['h', '# 日本: 二つのモビリティ市場'],
    ['city', '大都市: 密な鉄道、交通系ICカード、アプリで呼ぶタクシー'],
    ['rural', '地方: 車頼み、縮むバス網、高齢の住民'],
    ['short', '共通: タクシーとバスの運転手不足'],
    ['b1', ''],
    ['h2', '# 主な出来事'],
    ['m19', '2019年: 地域MaaS実証への国の支援が始まる'],
    ['m23a', '2023年4月: 許可を得たレベル4の自動運転サービスが法律上可能に'],
    ['m23b', '2023年7月: 特定小型の電動キックボードの新区分'],
    ['m24', '2024年4月: タクシー会社による日本版ライドシェア'],
    ['b2', ''],
    ['h3', '# 参入事例: Velora（架空）が日本に進出'],
    ['opt', '各選択肢を適合、ルール、パートナーで採点'],
    ['win', 'パートナーが先: 今、顧客を持つのは鉄道会社とタクシー会社']
  ]);
  var JP_TL = [['2019', '地域MaaS実証', 'blue'], ['2023', 'レベル4の自動運転（許可制）', 'purple'], ['2023', '特定小型キックボードの区分', 'green'], ['2024', '日本版ライドシェア', 'amber']];
  /* entry options: [name, fit, rules, partners] scored 1–5 */
  var JP_OPT = [['自社で一般ドライバーの配車', 2, 1, 2], ['タクシー会社と組む配車アプリ', 4, 5, 4], ['鉄道会社のためのMaaSアプリ', 4, 4, 5], ['町のためのオンデマンドバン', 5, 4, 4]];
  var JP_SC = JP_OPT.map(function (o) { return o[1] + o[2] + o[3]; });
  if (JP_TL.length !== 4 || JP_SC.join() !== '5,13,13,13') throw new Error('maas-japan: data drifted');
  var k2 = kit('jp');
  var JP_TX = function (k) { return 40 + k * 186; };
  var jpInfo = function (a, title, body, tone) { a.text(k2.id('info'), hd(title) + body); k2.tone(a, 'info', tone || 'gray'); };
  var JP_TLS = 'tl ' + list('t', 4);
  var jpOpts = function (a, n, best) {
    for (var k = 0; k < 4; k++) {
      var o = JP_OPT[k];
      a.text(k2.id('o' + k), '<b>' + o[0] + '</b><small>適合 ' + o[1] + ' · ルール ' + o[2] + ' · パートナー ' + o[3] + '</small>');
      a.css(k2.id('ob' + k), 'width', (k < n ? JP_SC[k] * 10 : 0) + 'px');
      a.text(k2.id('ob' + k), k < n ? '<span>' + JP_SC[k] + '</span>' : '');
      k2.tone(a, 'ob' + k, !best ? 'gray' : JP_SC[k] >= 13 ? 'green' : 'red');
    }
  };
  S.push({
    level: 'pro', id: 'maas-japan', title: '日本のモビリティ市場', pillar: '日本', file: 'japan.md',
    tag: '日本は<b>二つの市場</b>です。鉄道の充実した都市と、車頼みの地方。最近のルール変更が新しい扉を開いていますが、多くは<b>パートナーを通じて</b>です。',
    code: N2.code,
    html: k2.box('city', 20, 20, '<span class="tmaas-ico">🏙️</span><b>大都市</b><small>密な鉄道 · ICカード · アプリでタクシー</small>', { w: 370, h: 96, cls: 'tmaas-node blue' }) +
      k2.box('rural', 410, 20, '<span class="tmaas-ico">🏡</span><b>地方</b><small>車頼み · バスが減少 · 高齢の住民</small>', { w: 370, h: 96, cls: 'tmaas-node green' }) +
      k2.box('short', 20, 128, '👤 タクシーとバスの運転手不足は、両方の市場に共通', { w: 760, cls: 'tmaas-tag red' }) +
      k2.box('tl', 40, 190, '', { w: 720, h: 4, cls: 'tmaas-line' }) +
      JP_TL.map(function (t, k) { return k2.box('t' + k, JP_TX(k), 176, '<span class="tmaas-yr">' + t[0] + '</span>' + t[1], { w: 160, h: 82, cls: 'tmaas-ms ' + t[2] }); }).join('') +
      JP_OPT.map(function (o, k) {
        return k2.box('o' + k, 20, 176 + k * 52, '', { w: 300, h: 46, cls: 'tmaas-node tmaas-row tmaas-opt gray' }) +
          k2.box('ob' + k, 330, 184 + k * 52, '', { w: 10, h: 30, cls: 'tmaas-bar' });
      }).join('') +
      k2.box('info', 480, 176, '', { w: 300, cls: 'card tmaas-card gray' }) +
      k2.moral('日本では、すでに移動を担う事業者と組んで勝つ', 392),
    steps: [
      { line: N2.at('h', 'city'), say: '<b>大都市</b>では移動の多くを電車が担い、ICカードで鉄道もバスも払え、タクシーアプリは<b>許可を持つタクシー</b>を配車します。', run: function (a) {
        k2.paint(a, 'city'); k2.mark(a, 'city rural', 'city', 'tmaas-on');
      }, wait: 3600 },
      { line: N2.at('rural'), say: '<b>地方</b>では人々は車に頼っています。バス路線は縮み、運転をやめた高齢者は移動手段を失います。', run: function (a) {
        k2.paint(a, 'city rural'); k2.mark(a, 'city rural', 'rural', 'tmaas-on');
      }, wait: 3800 },
      { line: N2.at('short'), say: '両方の市場に共通の制約は<b>プロの運転手の不足</b>です。タクシーやバスの運転手の多くが定年に近づいています。', run: function (a) {
        k2.paint(a, 'city rural short'); k2.mark(a, 'city rural', '', 'tmaas-on');
      }, wait: 3800 },
      { line: N2.at('h2', 'm19'), say: '政策は動いてきました。<b>2019年</b>から、国の支援で多くの地域MaaS実証が行われました。', run: function (a) {
        k2.paint(a, 'city rural short ' + JP_TLS); k2.mark(a, list('t', 4), 't0', 'tmaas-on'); k2.mark(a, list('t', 4), 't1 t2 t3', 'tmaas-dim');
      }, wait: 3600 },
      { line: N2.at('m23a', 'm23b'), say: '<b>2023年</b>には、許可を得た<b>レベル4</b>の自動運転サービスが法律上可能になり、小型の<b>電動キックボード</b>の区分もできました。', run: function (a) {
        k2.paint(a, 'city rural short ' + JP_TLS); k2.mark(a, list('t', 4), 't1 t2', 'tmaas-on'); k2.mark(a, list('t', 4), 't3', 'tmaas-dim');
      }, wait: 4000 },
      { line: N2.at('m24'), say: '<b>2024年</b>には日本版ライドシェアにより、タクシーが足りない所でタクシー会社が一般ドライバーを加えられるようになりました。', run: function (a) {
        k2.paint(a, 'city rural short ' + JP_TLS); k2.mark(a, list('t', 4), 't3', 'tmaas-on'); k2.mark(a, list('t', 4), '', 'tmaas-dim');
      }, wait: 3800 },
      { line: N2.at('h3', 'opt'), say: '架空の海外モビリティ企業<b>Velora</b>が参入を考えています。四つの参入方法を、市場への適合、ルール、パートナーで採点します（各1〜5点）。', run: function (a) {
        k2.paint(a, 'city rural ' + list('o', 4) + ' ' + list('ob', 4) + ' info'); jpOpts(a, 0, false);
        jpInfo(a, '採点の方法', fld('適合', '日本に必要か？') + fld('ルール', '今、認められているか？') + fld('パートナー', '誰が扉を開くか？'));
      }, wait: 4000 },
      { line: N2.at('opt'), say: '<b>自社で一般ドライバーの配車</b>はわずか<b>' + JP_SC[0] + '</b>点: ルールが認めていません。パートナー型の選択肢は<b>' + JP_SC[1] + '</b>点です。', run: function (a) {
        k2.paint(a, 'city rural ' + list('o', 4) + ' ' + list('ob', 4) + ' info'); jpOpts(a, 4, true);
        jpInfo(a, '点数（15点満点）', JP_OPT.map(function (o, k) { return fld(['自社の配車', 'タクシー配車', '鉄道MaaSアプリ', '町のバン'][k], JP_SC[k]); }).join(''), 'amber');
      }, wait: 4200 },
      { line: N2.at('win'), say: '助言: <b>パートナーを通じて</b>参入すること。今、顧客を持つのは鉄道会社とタクシー会社です。競争ではなく技術を持ち込みましょう。', run: function (a) {
        k2.paint(a, 'city rural ' + list('o', 4) + ' ' + list('ob', 4) + ' info moral'); jpOpts(a, 4, true);
        jpInfo(a, '参入計画', li('1年目: タクシー会社向けの配車・予約技術。', 'ok') + li('2つの町でオンデマンドバンを実証。', 'ok') + li('ライドシェアとレベル4のルールの変化を見守る。'), 'green');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: scooters block the station exit ======================= */
  var N3 = notes('maas-incident', [
    ['h', '# 月曜08:10: 市から苦情'],
    ['what', 'Kumo Scootのキックボード70台が駅の北口をふさぐ'],
    ['sev', '重大度1: 車いすの通路をふさぎ、公式な苦情'],
    ['b1', ''],
    ['h2', '# 対応'],
    ['geo', '封じ込め: アプリで駐車禁止ゾーン。そこでは乗車を終えられない'],
    ['crew', '片づけ: バン2台、1回15台、5回'],
    ['tell', '伝える: 市、アプリの利用者、ステータスページ'],
    ['b2', ''],
    ['h3', '# 根本原因（ブレームレス）'],
    ['root', '週末のイベントで駐車ポートが移され、アプリの地図が更新されなかった'],
    ['fix', '対策: ポートを担当者と終了日つきのデータにし、乗車終了時に写真'],
    ['b3', ''],
    ['h4', '# 測る'],
    ['res', '駐車ルールの順守率と1,000回あたりの苦情']
  ]);
  var IN_N = 70, IN_VAN = 15, IN_LOADS = Math.ceil(IN_N / IN_VAN);
  var IN_RIDES = 25000, IN_OK0 = 20500, IN_OK1 = 24250, IN_C0 = 100, IN_C1 = 15;
  var IN_COMP0 = Math.round(100 * IN_OK0 / IN_RIDES), IN_COMP1 = Math.round(100 * IN_OK1 / IN_RIDES);
  var IN_PER0 = IN_C0 * 1000 / IN_RIDES, IN_PER1 = IN_C1 * 1000 / IN_RIDES;
  if (IN_LOADS !== 5 || IN_COMP0 !== 82 || IN_COMP1 !== 97 || IN_PER0 !== 4 || IN_PER1 !== 0.6) throw new Error('maas-incident: data drifted');
  var k3 = kit('in');
  /* the 70 scooters drawn as 14 icons (1 icon = 5 scooters) */
  var IN_IC = 14;
  var IN_ICS = list('i', IN_IC);
  var IN_TL = [['08:10', '市から電話'], ['08:15', '重大度1を宣言'], ['08:25', '駐車禁止ゾーン開始'], ['08:40', 'バン到着'], ['10:30', '出口が空く']];
  var inShow = function (a, left) {
    var n = Math.round(left / 5);
    var on = []; for (var k = 0; k < n; k++) on.push('i' + k);
    return on.join(' ');
  };
  var inTl = function (a, n) { k3.mark(a, list('tl', 5), list('tl', 5).split(' ').slice(0, n).join(' '), 'tmaas-on'); };
  var inInfo = function (a, title, body, tone) { a.text(k3.id('info'), hd(title) + body); k3.tone(a, 'info', tone || 'gray'); };
  var IN_BASE = 'stn exit path ' + list('tl', 5) + ' info cnt';
  S.push({
    level: 'pro', id: 'maas-incident', title: 'インシデント: キックボードが駅の出口をふさぐ', pillar: '運営', file: 'incident.md',
    tag: '運営のインシデント: <b>封じ込め、片づけ、伝える</b>。その後、根本原因を見つけ、<b>対策の効果</b>を数字で示します。',
    code: N3.code,
    html: k3.box('stn', 20, 20, '<b>🚉 駅 · 北口</b>', { w: 440, h: 60, cls: 'tmaas-zone blue' }) +
      k3.box('exit', 170, 80, '', { w: 140, h: 200, cls: 'tmaas-plaza' }) +
      k3.box('path', 225, 80, '♿', { w: 30, h: 200, cls: 'tmaas-path' }) +
      k3.box('geo', 150, 90, '🚫 駐車禁止ゾーン', { w: 180, h: 180, cls: 'tmaas-geo' }) +
      Array.apply(null, Array(IN_IC)).map(function (_, k) {
        return k3.box('i' + k, 180 + (k % 4) * 32, 110 + Math.floor(k / 4) * 36, '🛴', { w: 28, h: 28, cls: 'tmaas-dot red' });
      }).join('') +
      k3.box('port', 340, 220, '🅿️ 週末だけここにポートを移動', { w: 120, h: 60, cls: 'tmaas-tok purple' }) +
      k3.box('van', 30, 230, '🚐 ×2', { w: 70, h: 30, cls: 'tmaas-tok green' }) +
      k3.box('cnt', 20, 300, '', { w: 440, cls: 'tmaas-tag red' }) +
      IN_TL.map(function (t, k) { return k3.box('tl' + k, 20 + k * 88, 342, '<b>' + t[0] + '</b><br>' + t[1], { w: 84, h: 46, cls: 'tmaas-tl' }); }).join('') +
      k3.box('info', 476, 20, '', { w: 308, cls: 'card tmaas-card gray' }) +
      k3.box('res', 476, 20, hd('4週間後（1週間あたり）') +
        '<table class="tmaas-tbl"><tr><th>KPI</th><th class="tmaas-n">前</th><th class="tmaas-n">後</th></tr>' +
        '<tr class="tmaas-ok"><td>正しく駐車</td><td class="tmaas-n">' + IN_COMP0 + '%</td><td class="tmaas-n">' + IN_COMP1 + '%</td></tr>' +
        '<tr class="tmaas-ok"><td>苦情 / 1,000回</td><td class="tmaas-n">' + IN_PER0.toFixed(1) + '</td><td class="tmaas-n">' + IN_PER1 + '</td></tr></table>' +
        li('正しく駐車された乗車: ' + IN_OK0.toLocaleString('en-US') + ' → ' + IN_OK1.toLocaleString('en-US') + ' / ' + IN_RIDES.toLocaleString('en-US') + ' 回。'), { w: 308, cls: 'card tmaas-card green' }) +
      k3.moral('すばやく封じ込め、正直に説明し、仕組みを直し、効果を測る', 400),
    steps: [
      { line: N3.at('h', 'what'), say: '月曜08:10。市から<b>Kumo Scoot</b>（架空）に電話: 約<b>' + IN_N + ' 台のキックボード</b>が駅の北口をふさいでいます。', run: function (a) {
        k3.paint(a, IN_BASE + ' ' + inShow(a, IN_N)); inTl(a, 1);
        a.text(k3.id('cnt'), '🛴 <b>' + IN_N + '</b>台が出口に');
        inInfo(a, 'わかっていること', li('通勤客がよけて歩かなければならない。') + li('SNSにはもう写真が出ている。'), 'red');
      }, wait: 3800 },
      { line: N3.at('sev'), say: '当番責任者が<b>重大度1</b>を宣言します。キックボードが<b>車いすの通路</b>をふさぎ、市が苦情を言っているからです。', run: function (a) {
        k3.paint(a, IN_BASE + ' ' + inShow(a, IN_N)); inTl(a, 2); k3.mark(a, 'path', 'path', 'tmaas-on');
        a.text(k3.id('cnt'), '🛴 <b>' + IN_N + '</b>台が出口に');
        inInfo(a, '重大度1の理由', li('安全とアクセシビリティが最優先。') + li('営業を続けられるかは市次第。') + li('責任者は一人、連絡経路は一つ、時刻つきで記録。'), 'red');
      }, wait: 4000 },
      { line: N3.at('h2', 'geo'), say: 'まず<b>封じ込め</b>: アプリで駐車禁止ゾーンを有効にします。利用者は出口で乗車を終えられなくなり、山はそれ以上増えません。', run: function (a) {
        k3.paint(a, IN_BASE + ' geo ' + inShow(a, IN_N)); inTl(a, 3); k3.mark(a, 'path', '', 'tmaas-on');
        a.text(k3.id('cnt'), '🛴 <b>' + IN_N + '</b>台 · 新たな駐車なし');
        inInfo(a, '封じ込め', li('ジオフェンス: 独自のルールを持つ地図上の区域。') + li('アプリは代わりに最寄りの正規の駐車場所を表示する。'), 'amber');
      }, wait: 4000 },
      { line: N3.at('crew'), say: '次に<b>片づけ</b>: バン2台が1回に ' + IN_VAN + ' 台ずつ運ぶので、 ' + IN_LOADS + ' 回ですべての ' + IN_N + ' 台を正規のポートへ移せます。', run: function (a) {
        k3.paint(a, IN_BASE + ' geo van ' + inShow(a, a.instant ? 0 : IN_N)); inTl(a, 4);
        a.text(k3.id('cnt'), '🛴 ' + IN_N + ' → 0 · ' + IN_LOADS + ' 回のバン輸送');
        if (!a.instant) for (var j = IN_IC - 1; j >= 0; j--) (function (j) { a.later(150 * (IN_IC - j), function () { a.hide(k3.id('i' + j)); }); })(j);
        inInfo(a, '片づけ', fld('キックボード', IN_N) + fld('バン1回あたり', IN_VAN) + fld('回数', IN_LOADS), 'green');
      }, wait: 4200 },
      { line: N3.at('tell'), say: '作業中に<b>伝えます</b>。時刻を示して市に折り返し、アプリでお知らせを出し、ステータスページを更新します。', run: function (a) {
        k3.paint(a, IN_BASE + ' geo'); inTl(a, 5);
        a.text(k3.id('cnt'), '✅ 10:30に出口が空く');
        k3.tone(a, 'cnt', 'green');
        inInfo(a, '伝える', li('市へ: 何が起きたか、何をしたか、次の報告はいつか。') + li('利用者へ: なぜその区域を閉じたか、どこに止めるか。'), 'blue');
      }, wait: 4000 },
      { line: N3.at('h3', 'root'), say: '<b>ブレームレス</b>な振り返りで原因がわかります。週末のイベントで駐車ポートが移され、誰もアプリの地図を元に戻していませんでした。', run: function (a) {
        k3.paint(a, IN_BASE + ' port ' + inShow(a, IN_N)); inTl(a, 5);
        a.text(k3.id('cnt'), 'アプリは利用者を古いポートへ案内し続けた');
        k3.tone(a, 'cnt', 'amber');
        inInfo(a, '根本原因', li('ポートの変更は手作業で、担当者も終了日もなかった。') + li('乗車が実際どこで終わったかを誰も確認していなかった。') + li('「誰が」ではなく「何がこれを許したか」を問う。'), 'amber');
      }, wait: 4400 },
      { line: N3.at('fix'), say: '<b>対策</b>は仕組みを変えます。ポートを担当者と終了日つきのデータにし、利用者は駐車時に<b>写真</b>を撮ります。', run: function (a) {
        k3.paint(a, IN_BASE + ' geo'); inTl(a, 5);
        a.text(k3.id('cnt'), '対策は人ではなく仕組みに');
        k3.tone(a, 'cnt', 'green');
        inInfo(a, '対策', li('ポートの変更は自動で期限切れになる。', 'ok') + li('乗車終了時の写真を、モデルとスタッフが確認。', 'ok') + li('1時間以内に1か所で20回以上の乗車が終わったら警告。', 'ok'), 'green');
      }, wait: 4200 },
      { line: N3.at('h4', 'res'), say: '4週間後: 正しい駐車は<b>' + IN_COMP0 + '%</b> → <b>' + IN_COMP1 + '%</b>に上がり、苦情は ' + IN_PER0.toFixed(1) + ' → <b>' + IN_PER1 + ' 件（1,000回あたり）</b>に減りました。', run: function (a) {
        k3.paint(a, IN_BASE.replace(' info', '') + ' res'); inTl(a, 5);
        a.text(k3.id('cnt'), '📉 苦情 ' + IN_C0 + ' → ' + IN_C1 + ' 件／週');
        k3.tone(a, 'cnt', 'green');
      }, wait: 4200 },
      { line: N3.at('res'), say: '振り返りを市と共有します。数字を伴う正直な報告は、誰も信じない完璧な記録より<b>信頼を築く</b>ことが多いのです。', run: function (a) {
        k3.paint(a, IN_BASE.replace(' info', '') + ' res moral'); inTl(a, 5);
        a.text(k3.id('cnt'), '📉 苦情 ' + IN_C0 + ' → ' + IN_C1 + ' 件／週');
        k3.tone(a, 'cnt', 'green');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-town-drt': {
      facts: [
        ['DRT（デマンド交通）', 'デマンド交通: 決まった時刻表ではなく、ゾーン内の予約に合わせて車両が走る。'],
        ['1人あたりの補助', '(運行費 − 運賃収入) ÷ 利用者数: 市町村が選択肢を比べる数字。'],
        ['1台1時間あたりの乗車数', '運んだ人数 ÷ 運行中の車両時間。DRTの生産性を示す主なKPI。'],
        ['バーチャル停留所', '標識のない、アプリ上の乗車地点。自宅や目的地の近くに置く。'],
        ['実証', 'KPIと判断日を合意した期間限定の試行。']
      ],
      pitfalls: [
        '1台1時間あたりの乗車数が達成可能かを確かめずに、利用者が増えると考える。',
        '利用者の多くが75歳以上の町で、アプリだけの予約を始める。',
        '地元のタクシー会社を外し、実証が町で唯一のもう一つの事業者と競合する。'
      ],
      uses: [
        '町議会向けの選択肢の資料を書く。',
        'KPIと続行・中止の判断日つきの実証を設計する。',
        '利用者に応じてアプリ、電話、窓口の予約を選ぶ。'
      ],
      interview: [
        { q: '町の路線バスとオンデマンドサービスをどう比べますか？', a: '同じ費用の前提で、1人あたり補助、カバー範囲、待ち時間で比べます。そのうえで長期契約を結ぶ前に、主な前提（ふつうは1台1時間あたりの乗車数）を実証で確かめます。' },
        { q: '地元のタクシー会社を巻き込むのはなぜですか？', a: 'ドライバー、車両、地元の知識があり、そうしなければオンデマンドバンに乗客を奪われるからです。運行事業者になれば、客を失う代わりに安定した仕事を得ます。' }
      ]
    },
    'maas-japan': {
      facts: [
        ['交通系ICカード', '電車やバス、多くは店でも使える、日本全国のプリペイド式の交通カード。'],
        ['タクシー配車アプリ', '日本ではアプリは主に許可を持つタクシーを送り、利用者やタクシー会社から手数料を得る。'],
        ['レベル4（2023年）', '2023年4月から、決められた条件での無人運転が許可を得て可能に。'],
        ['日本版ライドシェア（2024年）', 'タクシーが不足する地域と時間帯に、タクシー会社が一般ドライバーを加えられる。'],
        ['免許返納', '高齢の運転者が自主的に免許を返すこと。地域の交通の必要性が高まる。']
      ],
      pitfalls: [
        '海外の一般ドライバー型モデルをそのまままねる計画を立てる。',
        '日本を一つの市場として扱う。東京と過疎の町では必要なサービスがまったく違う。',
        '駅、土地、毎日の顧客との関係を持つ鉄道会社を無視する。'
      ],
      uses: [
        '海外のモビリティ企業への市場参入の助言。',
        'MaaSやオンデマンドサービスの実証地域を選ぶ。',
        '提案の前に、最近のルール変更をチームに説明する。'
      ],
      interview: [
        { q: '日本のモビリティ市場は何が違いますか？', a: '都市の密で正確な鉄道、有償の旅客輸送への厳しいルール、強いタクシー・鉄道の既存事業者、そして地方の高齢化・人口減少と、どこでも起きている運転手不足です。' },
        { q: 'モビリティのテック企業として、どう日本に参入しますか？', a: 'パートナーを通じてです。正面から競うのではなく、配車、予約、オンデマンドの技術をタクシー会社、鉄道会社、市町村に提供し、実証を行います。' }
      ]
    },
    'maas-incident': {
      facts: [
        ['重大度', '誰がどれだけ速く対応するかを決める共通の尺度。安全とアクセシビリティの問題が最も高い。'],
        ['ジオフェンス', '駐車禁止や速度制限など、アプリでルールを持つ地図上の区域。'],
        ['ブレームレスな振り返り', '責める人ではなく、失敗を許した条件を探す振り返り。'],
        ['駐車ルールの順守率', '許可された場所で終わった乗車 ÷ すべての乗車。'],
        ['1,000回あたりの苦情', '正規化した指標なので、乗車の増加で傾向が隠れたり大きく見えたりしない。']
      ],
      pitfalls: [
        '新たな駐車を止めずにキックボードを片づけ、また山ができる。',
        'そのポートだけ手で直し、手順を変えずにインシデントを閉じる。',
        '乗車数が変わる中で、苦情の件数そのものを報告する。'
      ],
      uses: [
        'シェアモビリティ事業者のインシデント対応の会議を進める。',
        '市が求める事後報告書を書く。',
        '対策が効いたことを示すKPIを選ぶ。'
      ],
      interview: [
        { q: 'このような運営のインシデントで、最初にする三つのことは何ですか？', a: '悪化を止めるために封じ込め（駐車禁止ゾーン）、影響を取り除き（キックボードの移動）、次の報告時刻を示して市と利用者に伝えることです。' },
        { q: '対策が効いたことをどう示しますか？', a: '駐車ルールの順守率や1,000回あたりの苦情など、対策の前に決めた正規化したKPIを選び、前後の数週間を比べます。' }
      ]
    }
  });
})();
