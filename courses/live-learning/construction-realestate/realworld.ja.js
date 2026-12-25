/* Construction & Real Estate track: Real world lessons (level 'pro'): a consulting case that cuts rework at a
 * mid-size contractor, the Japan market (industry structure, labour, tsubo rents, the 1981 seismic standard,
 * J-REITs), and due diligence on an office building purchase.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (shared) + realworld.css (every class and id starts with crx-). */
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
  /* one lesson's stage kit: every id is crx-p-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'crx-p-' + key + '-' + k; };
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

  /* ======================= 1. Client case: cutting rework at a contractor ======================= */
  /* Kitamura Construction (fictional). Rework in tenths of a percent of site cost; ¥ millions. */
  var C_CAUSE = [['現場で見つかった設計の干渉', 38, 'red'], ['情報の遅れや誤り', 27, 'red'], ['施工品質', 19, 'amber'],
    ['他職種による損傷', 10, 'amber'], ['その他', 6, 'gray']];
  var C_N = sum(C_CAUSE.map(function (r) { return r[1]; })), C_TOP = C_CAUSE[0][1] + C_CAUSE[1][1];
  var C_SITES = 12, C_VOL = 24000, C_PV = 3000;
  var C_RW0 = 35, C_RW1 = 22, C_RWC = 34, C_RFI0 = 9, C_RFI1 = 4, C_DEF0 = 6, C_DEF1 = 3;
  var pt = function (t) { return (t / 10).toFixed(1) + '%'; };
  var C_E0 = C_PV * C_RW0 / 1000, C_E1 = C_PV * C_RW1 / 1000, C_SAVE = C_E0 - C_E1, C_PCOST = 12;
  var C_RS = C_VOL * (C_RW0 - C_RW1) / 1000, C_RUN = 60, C_RNET = C_RS - C_RUN;
  if (C_N !== 100 || C_TOP !== 65 || C_E0 !== 105 || C_E1 !== 66 || C_SAVE !== 39 || C_RS !== 312 || C_RNET !== 252 || pt(C_RW0 - C_RW1) !== '1.3%') throw new Error('cr-client-rework: data drifted');
  var N1 = notes('cr-client-rework', [
    ['h', '# 依頼内容'],
    ['ask', f('北村建設:{0} 現場、現場原価 年 {1}', C_SITES, my(C_VOL))],
    ['why', '「手戻りが薄い利益を食っている。原因を見つけて直してほしい。」'],
    ['b1', ''],
    ['h2', '# 調査'],
    ['par', f('最近の3現場で記録された手戻り {0} 件を原因別に分類', C_N)],
    ['top', f('上位2つの原因 = {0}%:施工品質ではなく情報の問題', C_TOP)],
    ['base', f('基準値:手戻りは現場原価の {0}・RFIの回答 {1} 日・1,000 m² あたり不具合 {2} 件', pt(C_RW0), C_RFI0, C_DEF0)],
    ['b2', ''],
    ['h3', '# パイロット(2現場、6か月、比較用2現場)'],
    ['pil', '各階の施工前に干渉チェック・回答目標5日のRFI管理表・写真付きチェックリスト'],
    ['ppl', '現場所長と一緒に作る。新しい手順一つごとに様式を一つやめる'],
    ['res', f('結果:手戻り {0}(比較用 {1})・RFI {2} 日・不具合 {3} 件', pt(C_RW1), pt(C_RWC), C_RFI1, C_DEF1)],
    ['b3', ''],
    ['h4', '# ビジネスケース'],
    ['pcase', f('パイロット:{1} の支出で {0} の削減', my(C_SAVE), my(C_PCOST))],
    ['roll', f('全現場:年 {0} − 運用費 {1} = {2}', my(C_RS), my(C_RUN), my(C_RNET))]
  ]);
  var kc = kit('c');
  var C_BX = 260, C_BPX = 12;
  var cBars = C_CAUSE.map(function (c, k) { return 'bl' + k + ' b' + k; }).join(' ');
  var cKpi = function (k, after) {
    var r = [['手戻り', pt(after ? C_RW1 : C_RW0), '現場原価に対して'], ['RFIの回答時間', f('{0} 日', after ? C_RFI1 : C_RFI0), '平均'],
      ['引き渡し時の不具合', String(after ? C_DEF1 : C_DEF0), '1,000 m² あたり']][k];
    return '<b>' + r[0] + '</b><span class="crx-big">' + r[1] + '</span><small>' + r[2] + '</small>';
  };
  var cTiles = function (a, after) {
    [0, 1, 2].forEach(function (k) { a.text(kc.id('k' + k), cKpi(k, after)); kc.tone(a, 'k' + k, after ? 'green' : 'amber'); });
  };
  S.push({
    level: 'pro', id: 'cr-client-rework', title: '顧客事例:施工会社の手戻りを減らす', pillar: '顧客プロジェクト', file: 'client-rework.md',
    tag: 'コンサルティングプロジェクトの5つの手順:<b>依頼内容、データ、基準値、比較対象付きのパイロット、ビジネスケース</b>。',
    code: N1.code,
    html: C_CAUSE.map(function (c, k) {
      return kc.box('bl' + k, 20, 52 + 44 * k, c[0], { w: 230, h: 34, cls: 'crx-cap crx-r crx-p-bl' }) +
        kc.box('b' + k, C_BX, 50 + 44 * k, String(c[1]), { w: c[1] * C_BPX, h: 34, cls: 'crx-seg ' + c[2] });
    }).join('') +
      kc.box('brief', 20, 40, hd('顧客:北村建設') + fld('稼働中の現場', C_SITES) + fld('年間の現場原価', my(C_VOL)) +
        fld('標準的な利益率(最初のレッスン)', '6%') + li('「手戻りが利益を食っている。原因を見つけて直してほしい。」'), { w: 450, cls: 'card blue crx-card' }) +
      kc.box('team', 500, 40, hd('チーム:コンサルタント2名、12週間') +
        '<div class="row"><span class="chip blue">調査</span><span class="chip blue">基準値</span><span class="chip green">パイロット</span><span class="chip purple">展開計画</span></div>' +
        li('何かを変える前に、<b>成功をどう測るか</b>を顧客と合意します。'), { w: 280, cls: 'card gray crx-card' }) +
      kc.box('ptl', 20, 20, f('原因別の手戻り({0} 件、3現場)', C_N), { w: 500, cls: 'crx-cap' }) +
      kc.box('top', 20, 290, f('上位2つの原因 = <b>{0}%</b>。どちらも調整を良くすれば防げる<b>情報</b>の問題です。', C_TOP), { w: 760, cls: 'crx-tag red' }) +
      [0, 1, 2].map(function (k) { return kc.box('k' + k, 20 + 260 * k, 40, cKpi(k, false), { w: 240, h: 110, cls: 'crx-node amber' }); }).join('') +
      kc.box('how', 20, 170, hd('基準値の測り方') +
        li('直近3現場の作業日報と原価コードから手戻りコストを集計し、現場所長と確認。') +
        li('RFIの日付はメールから、不具合は引き渡し検査の記録から。'), { w: 760, cls: 'card gray crx-card' }) +
      kc.box('pil', 20, 170, hd('パイロット:2現場で6か月、似た2現場を比較対象に') +
        li('各階の施工前に統合モデルの<b>干渉チェック</b>。') +
        li('CDEの<b>RFI管理表</b>で回答目標は5日、毎週設計者と確認。') +
        li('工事が隠れる前にタブレットで<b>写真付きチェックリスト</b>。'), { w: 760, cls: 'card green crx-card' }) +
      kc.box('ppl', 20, 170, hd('人の面') +
        li('現場所長は書類が増えるのを心配していました。様式は<b>職長と一緒に作り</b>、新しい手順一つごとに紙の様式を一つやめました。') +
        li('各現場に推進役を一人、毎週30分の振り返り、結果は現場事務所の壁に掲示。', 'ok'), { w: 760, cls: 'card purple crx-card' }) +
      kc.box('res', 20, 170, '<table class="crx-tbl"><tr><th>指標</th><th class="crx-n">導入前</th><th class="crx-n">パイロット</th><th class="crx-n">比較用</th></tr>' +
        '<tr class="crx-ok"><td>手戻り(現場原価比)</td><td class="crx-n">' + pt(C_RW0) + '</td><td class="crx-n">' + pt(C_RW1) + '</td><td class="crx-n">' + pt(C_RWC) + '</td></tr>' +
        '<tr><td>パイロット工事 ' + my(C_PV) + ' の手戻り</td><td class="crx-n">' + my(C_E0) + '</td><td class="crx-n">' + my(C_E1) + '</td><td class="crx-n">–</td></tr>' +
        '<tr><td>RFIの回答時間</td><td class="crx-n">' + f('{0} 日', C_RFI0) + '</td><td class="crx-n">' + f('{0} 日', C_RFI1) + '</td><td class="crx-n">' + f('{0} 日', C_RFI0) + '</td></tr></table>', { w: 760, cls: 'card green crx-card' }) +
      kc.box('biz', 20, 40, hd('取締役会向けのビジネスケース') +
        fld('パイロット', f('{1} の支出で {0} 削減', my(C_SAVE), my(C_PCOST))) +
        fld(f('全現場:{1} で手戻り {0} 減', pt(C_RW0 - C_RW1), my(C_VOL)), f('年 {0}', my(C_RS))) +
        fld('運用費:ライセンス、BIMコーディネーター、研修', f('年 −{0}', my(C_RUN))) +
        fld('<b>純効果</b>', f('<b>年 {0}</b>', my(C_RNET))) +
        li('3現場ずつ段階的に展開し、測り続け、効果が再現しなければ止めます。'), { w: 760, cls: 'card blue crx-card' }) +
      kc.moral('まず測り、比較対象と比べてパイロットし、金額で報告する'),
    steps: [
      { line: N1.at('h', 'ask', 'why'), say: f('顧客は<b>北村建設</b>。{0} 現場、年 {1} の現場原価があります。利益は薄く、<b>手戻り</b>がそれを食っています。', C_SITES, my(C_VOL)), run: function (a) {
        kc.paint(a, 'brief team'); kc.wires(a, '');
      }, wait: 4000 },
      { line: N1.at('h2', 'par'), say: f('調査:ヒアリングとデータ。最近の3現場の手戻り {0} 件を<b>原因</b>別に分けます。', C_N), run: function (a) {
        kc.paint(a, 'ptl ' + cBars); kc.mark(a, 'b0 b1', '', 'crx-on');
      }, wait: 4000 },
      { line: N1.at('top'), say: f('上位2つの原因で <b>{0}%</b>:現場で見つかった干渉と情報の遅れです。作業員の腕ではなく調整の問題です。', C_TOP), run: function (a) {
        kc.paint(a, 'ptl top ' + cBars); kc.mark(a, 'b0 b1', 'b0 b1', 'crx-on');
      }, wait: 4400 },
      { line: N1.at('base'), say: f('何かを変える前に<b>基準値</b>を決めます。手戻りは現場原価の {0}、RFIの回答に {1} 日、1,000 m² あたり不具合 {2} 件。', pt(C_RW0), C_RFI0, C_DEF0), run: function (a) {
        kc.paint(a, 'k0 k1 k2 how'); cTiles(a, false);
      }, wait: 4400 },
      { line: N1.at('h3', 'pil'), say: '<b>2現場</b>で3つの変更を試し、<b>似た2現場</b>を比較対象として追跡します。そうすれば良い結果を信頼できます。', run: function (a) {
        kc.paint(a, 'k0 k1 k2 pil'); cTiles(a, false);
      }, wait: 4200 },
      { line: N1.at('ppl'), say: '現場所長は書類が増えるのを心配しました。様式は<b>職長と一緒に</b>作り、新しい手順一つごとに古い様式を一つやめます。', run: function (a) {
        kc.paint(a, 'k0 k1 k2 ppl'); cTiles(a, false);
      }, wait: 4200 },
      { line: N1.at('res'), say: f('6か月後:パイロット現場の手戻りは <b>{0}</b>、比較用の現場は {1} のまま。変更が効いたのであって、運ではありません。', pt(C_RW1), pt(C_RWC)), run: function (a) {
        kc.paint(a, 'k0 k1 k2 res'); cTiles(a, true);
      }, wait: 4400 },
      { line: N1.at('h4', 'pcase', 'roll'), say: f('金額にします。パイロットは {1} で {0} を削減しました。全現場では運用費を引いて<b>年 {2}</b> です。', my(C_SAVE), my(C_PCOST), my(C_RNET)), run: function (a) {
        kc.paint(a, 'biz'); cTiles(a, true);
      }, wait: 4400 },
      { line: N1.at('top', 'res', 'roll'), say: 'この型はほとんどの顧客プロジェクトに使えます。<b>まず測り</b>、比較対象と比べて試し、結果を金額で報告します。', run: function (a) {
        kc.paint(a, 'k0 k1 k2 res moral'); cTiles(a, true);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. The Japan market ======================= */
  /* 1 tsubo = 400/121 m² (about 3.31 m², roughly two tatami mats). The listing and the deposit are fictional examples. */
  var J_TSUBO = 400 / 121, J_AREA = 150, J_RENT = 25000, J_CAM = 3000, J_DEP = 10, J_AOBA = 3750;
  var J_M2 = Math.round(J_AREA * J_TSUBO), J_RM2 = Math.round(J_RENT / J_TSUBO / 10) * 10;
  var J_MR = J_AREA * J_RENT / 1e6, J_MC = J_AREA * J_CAM / 1e6, J_MT = J_MR + J_MC, J_YR = J_MT * 12, J_DEPV = J_DEP * J_MR;
  if (J_M2 !== 496 || J_RM2 !== 7560 || J_MR !== 3.75 || J_MC !== 0.45 || Math.abs(J_MT - 4.2) > 1e-9 || Math.abs(J_YR - 50.4) > 1e-9 || J_DEPV !== 37.5 ||
      (J_TSUBO).toFixed(2) !== '3.31') throw new Error('cr-japan-market: data drifted');
  var N2 = notes('cr-japan-market', [
    ['h', '# 業界の構造'],
    ['gc', '大手ゼネコンは設計も施工も手がけることが多い'],
    ['tier', '工事は何層もの下請に流れる(重層下請構造)'],
    ['lab', '高齢化する職人、少ない若手、2024年からの残業上限'],
    ['b1', ''],
    ['h2', '# オフィスの募集情報を読む'],
    ['tsubo', f('1坪 = 400/121 m² ≈ {0} m²', J_TSUBO.toFixed(2))],
    ['list', f('{0} 坪(≈{1} m²)、坪単価 月 ¥{2} + 共益費 ¥{3}', J_AREA, J_M2, num(J_RENT), num(J_CAM))],
    ['calc', f('月額 {0} → 年額 {1}・敷金 {2} か月 = {3}', my(J_MT, 2), my(J_YR, 1), J_DEP, my(J_DEPV, 1))],
    ['m2', f('m² あたり:月 約 ¥{0}', num(J_RM2))],
    ['b2', ''],
    ['h3', '# 買主が必ず確かめる2点'],
    ['quake', '1981年6月以降の建築確認 → 新耐震基準'],
    ['reit', 'J-REIT:2001年から上場、収益の大半を投資家に分配']
  ]);
  var kj = kit('j');
  var J_TIER = [['発注者', 'blue', 200], ['元請(ゼネコン)', 'amber', 260], ['1次下請', 'purple', 320], ['2次下請', 'gray', 380], ['3次以下の下請', 'gray', 440]];
  var J_TK = 't0 t1 t2 t3 t4';
  var J_RF = [['👥', '投資家', '証券取引所で投資口を買う', 'blue'], ['🏦', 'J-REIT', '建物を所有する', 'purple'], ['🏢', '建物', 'オフィス、物流、住宅、ホテル', 'green']];
  var J_RX = [20, 300, 580];
  S.push({
    level: 'pro', id: 'cr-japan-market', title: '日本市場:坪、人手、J-REIT', pillar: '日本市場', file: 'japan-market.md',
    tag: '<b>請負の連鎖</b>、<b>人手不足</b>、<b>坪</b>建ての賃料、1981年の耐震の線を押さえます。',
    code: N2.code,
    html: svg(kj.wire('rf0', 'M 220 90 L 296 90', {}) + kj.wire('rf1', 'M 500 90 L 576 90', {}) +
        kj.wire('rb0', 'M 580 130 C 520 180 360 180 300 130', { cls: 'crx-wg' }) + kj.wire('rb1', 'M 300 130 C 240 180 80 180 20 130', { cls: 'crx-wg' })) +
      J_TIER.map(function (t, k) { return kj.box('t' + k, 260 - t[2] / 2, 40 + 50 * k, '<b>' + t[0] + '</b>', { w: t[2], h: 42, cls: 'crx-node ' + t[1] }); }).join('') +
      kj.box('gcn', 500, 40, hd('日本の建設会社') +
        li('大手ゼネコンは自社に<b>設計部門</b>や研究所を持つことが多い。') +
        li('最大手は<b>スーパーゼネコン</b>と呼ばれます。') +
        li('工事は<b>何層も</b>下に流れ、層ごとに受け渡しと利益が加わります。', 'bad'), { w: 280, cls: 'card amber crx-card' }) +
      kj.box('lab', 20, 40, hd('人手不足') +
        li('建設業の働き手は<b>高齢化</b>が進み、入ってくる若手が少なすぎます。') +
        li('2024年4月から残業上限が建設業にも適用され、週2日閉所する現場が増えています。') +
        li('対応:工場製作の部材、現場ロボット、BIM、そして生産性向上を目指す国の<b>i-Construction</b>。', 'ok'), { w: 760, cls: 'card red crx-card' }) +
      kj.box('ts', 20, 40, hd('坪') + fld('1坪', f('400/121 m² ≈ <b>{0} m²</b>', J_TSUBO.toFixed(2))) +
        li('<b>畳およそ2枚分</b>の広さ。オフィスや店舗の賃料は、ふつう坪あたりの月額で示されます。'), { w: 380, cls: 'card blue crx-card' }) +
      kj.box('sq', 520, 50, '<b>1坪</b>', { w: 120, h: 120, cls: 'crx-cell blue' }) +
      kj.box('sqm', 652, 116, '<b>1 m²</b>', { w: 66, h: 66, cls: 'crx-cell gray' }) +
      kj.box('lst', 20, 200, hd('募集情報:東京のオフィスフロア(例)') + fld('面積', f('{0} 坪(≈{1} m²)', J_AREA, J_M2)) +
        fld('賃料', f('坪単価 月 ¥{0}', num(J_RENT))) + fld('共益費', f('坪単価 月 ¥{0}', num(J_CAM))) +
        fld('敷金', f('賃料 {0} か月分', J_DEP)), { w: 380, cls: 'card amber crx-card' }) +
      kj.box('calc', 420, 40, hd('テナントが払う額') + fld('月額賃料', f('{0} × ¥{1} = {2}', J_AREA, num(J_RENT), my(J_MR, 2))) +
        fld('月額共益費', my(J_MC, 2)) + fld('<b>月額合計</b>', my(J_MT, 2)) + fld('<b>年額</b>', my(J_YR, 1)) +
        fld('敷金(前払い)', my(J_DEPV, 1)), { w: 360, cls: 'card green crx-card' }) +
      kj.box('m2l0', 20, 220, 'この物件', { w: 150, cls: 'crx-cap crx-r' }) +
      kj.box('m2b0', 180, 214, f('¥{0}/m²', num(J_RM2)), { w: Math.round(J_RM2 / 14), h: 34, cls: 'crx-seg amber' }) +
      kj.box('m2l1', 20, 268, '青葉スクエア', { w: 150, cls: 'crx-cap crx-r' }) +
      kj.box('m2b1', 180, 262, f('¥{0}/m²', num(J_AOBA)), { w: Math.round(J_AOBA / 14), h: 34, cls: 'crx-seg blue' }) +
      kj.box('m2t', 20, 320, li('比べる前に必ず換算します。坪単価は m² 単価より大きく見えますが、この物件は青葉スクエアの賃料の約<b>2倍</b>です。'), { w: 760, cls: 'crx-card' }) +
      kj.box('qk', 20, 40, hd('1981年の線:新耐震基準') +
        li('1981年6月1日以降に<b>建築確認</b>を受けた建物は、より厳しい耐震基準で設計されています。') +
        li('買主、金融機関、テナントはまずこの日付を確認します。古い建物は耐震診断や補強が必要な場合があります。', 'bad') +
        li('オフィス探しの条件にこれを入れる会社も多くあります。'), { w: 760, cls: 'card red crx-card' }) +
      kj.box('qt0', 60, 250, '1981年6月より前:診断し、必要なら補強', { w: 330, cls: 'crx-tag red' }) +
      kj.box('qt1', 410, 250, '1981年6月以降:新耐震基準', { w: 330, cls: 'crx-tag green' }) +
      J_RF.map(function (r, k) { return kj.box('r' + k, J_RX[k], 50, '<span class="crx-ico">' + r[0] + '</span><b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: 200, h: 80, cls: 'crx-node ' + r[3] }); }).join('') +
      kj.box('rl0', 330, 172, '賃料 → 分配金', { w: 160, cls: 'crx-cap crx-c' }) +
      kj.box('rc', 20, 220, hd('J-REIT(不動産投資信託)') +
        li('2001年から東京証券取引所に上場し、誰でも投資口を買えます。') +
        li('各REITは<b>資産運用会社</b>が運用し、建物はプロパティマネージャーが運営します。') +
        li('<b>収益の大半</b>を投資家に分配し、その分は法人税がかからない仕組みです。'), { w: 760, cls: 'card purple crx-card' }) +
      kj.moral('坪で話し、1981年の日付を確かめ、誰が建物を持っているかを知る'),
    steps: [
      { line: N2.at('h', 'gc', 'tier'), say: '日本の大手<b>ゼネコン</b>は設計も施工も手がけることが多く、その下で工事は<b>何層もの</b>下請に流れます。', run: function (a) {
        kj.paint(a, J_TK + ' gcn'); kj.wires(a, ''); kj.mark(a, J_TK, 't1', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('lab'), say: '最大の制約は<b>人手</b>です。高齢化、少ない新人、2024年4月からの残業上限。生産性はいまや生き残りの問題です。', run: function (a) {
        kj.paint(a, 'lab'); kj.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h2', 'tsubo'), say: f('賃料は<b>坪</b>で示されます。1坪は 400/121 m²、約 {0} m²、畳およそ2枚分です。', J_TSUBO.toFixed(2)), run: function (a) {
        kj.paint(a, 'ts sq sqm'); kj.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('list'), say: f('募集情報:{0} 坪(約 {1} m²)、坪単価 月 ¥{2}、加えて<b>共益費</b> ¥{3}。', J_AREA, J_M2, num(J_RENT), num(J_CAM)), run: function (a) {
        kj.paint(a, 'ts sq sqm lst'); kj.wires(a, ''); a.move(kj.id('lst'), 20, 200);
      }, wait: 4200 },
      { line: N2.at('calc'), say: f('テナントは月 {0}、<b>年 {1}</b> を払い、さらに敷金 {2} か月分 {3} を前払いします。', my(J_MT, 2), my(J_YR, 1), J_DEP, my(J_DEPV, 1)), run: function (a) {
        kj.paint(a, 'lst calc'); kj.wires(a, ''); a.move(kj.id('lst'), 20, 40);
      }, wait: 4400 },
      { line: N2.at('m2'), say: f('比べる前に換算します。坪単価 ¥{0} は約 <b>¥{1}/m²</b>、青葉スクエアの ¥{2} の2倍です。', num(J_RENT), num(J_RM2), num(J_AOBA)), run: function (a) {
        kj.paint(a, 'ts sq sqm m2l0 m2b0 m2l1 m2b1 m2t'); kj.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('h3', 'quake'), say: '<b>1981年の線</b>を確認します。1981年6月以降に確認を受けた建物は新耐震基準を満たします。古い建物はよく調べる必要があります。', run: function (a) {
        kj.paint(a, 'qk qt0 qt1'); kj.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('reit'), say: '多くの大型ビルは<b>J-REIT</b>が所有しています。賃料を集め、収益の大半を投資家に分配する上場の投資法人です。', run: function (a) {
        kj.paint(a, 'r0 r1 r2 rl0 rc'); kj.wires(a, 'rf0 rf1 rb0 rb1');
        a.send(kj.id('r2'), kj.id('r1'), '賃料', 'ok'); a.later(700, function () { a.send(kj.id('r1'), kj.id('r0'), '¥', 'ok'); });
      }, wait: 4400 },
      { line: N2.at('tier', 'm2', 'quake'), say: '日本では:<b>請負の連鎖</b>を知り、比べる前に坪を換算し、何よりも先に1981年の日付を確認します。', run: function (a) {
        kj.paint(a, J_TK + ' gcn moral'); kj.wires(a, ''); kj.mark(a, J_TK, '', 'crx-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Due diligence on a purchase ======================= */
  /* Sakura Lane Capital (fictional) looks at the Hikari Building (fictional), built 1994. ¥ millions a year unless stated. */
  var D_CAP = 4.5;
  var D_TEN = [['テナントA', 80, '2030年まで契約'], ['テナントB', 50, '6か月後に退去'], ['テナントC', 70, '2029年まで契約'], ['テナントD', 50, '2031年まで契約']];
  var D_RENT = sum(D_TEN.map(function (t) { return t[1]; })), D_BNEW = 38, D_RENT2 = D_RENT - D_TEN[1][1] + D_BNEW;
  var D_OP0 = 70, D_OPX = [['固定資産税の過少計上', 2], ['修繕予算が少なすぎる', 4]], D_OP1 = D_OP0 + sum(D_OPX.map(function (r) { return r[1]; }));
  var D_NOI0 = D_RENT - D_OP0, D_NOI1 = D_RENT2 - D_OP1;
  var dVal = function (noi) { return Math.round(noi / (D_CAP / 100)); };
  var D_CPX = [['エレベーター更新', 70], ['屋上防水', 30], ['アスベスト除去(配管保温材)', 20]], D_URG = sum(D_CPX.map(function (r) { return r[1]; })), D_12Y = 240;
  var D_BID = dVal(D_NOI1) - D_URG, D_ASK = dVal(D_NOI0), D_GAP = Math.round(100 * (D_ASK - D_BID) / D_ASK);
  if (D_RENT !== 250 || D_RENT2 !== 238 || D_OP1 !== 76 || D_NOI0 !== 180 || D_NOI1 !== 162 || D_ASK !== 4000 || dVal(D_NOI1) !== 3600 ||
      D_URG !== 120 || D_BID !== 3480 || D_GAP !== 13 || Math.round(100 * D_TEN[1][1] / D_RENT) !== 20) throw new Error('cr-due-diligence: data drifted');
  var N3 = notes('cr-due-diligence', [
    ['h', '# 売主のストーリー'],
    ['ask', f('NOI {0}、キャップレート {1}% → 売り希望 {2}', my(D_NOI0), D_CAP, my(D_ASK))],
    ['b1', ''],
    ['h2', '# デューデリジェンスの4分野'],
    ['ws', '法務・物理(エンジニアリング)・環境・財務と市場'],
    ['roll', f('レントロール:テナントB(賃料の {0}%)が退去。その区画の市場賃料 {1}', Math.round(100 * D_TEN[1][1] / D_RENT), my(D_BNEW))],
    ['rent', f('賃料 {0} → {1}', my(D_RENT), my(D_RENT2))],
    ['opex', f('運営費 {0} → {1}:税と修繕が少なすぎた', my(D_OP0), my(D_OP1))],
    ['noi', f('当社のNOI {0} → {2}% で価値 {1}', my(D_NOI1), my(dVal(D_NOI1)), D_CAP)],
    ['capex', f('エンジニアリング・レポート:緊急工事 {0}(12年計画 {1})', my(D_URG), my(D_12Y))],
    ['legal', '権利関係に問題なし・検査済証あり・1994年築、1981年の線より後'],
    ['b2', ''],
    ['h3', '# 判断'],
    ['bid', f('提示額 {0} = {1} − {2}:売り希望より {3}% 低い', my(D_BID), my(dVal(D_NOI1)), my(D_URG), D_GAP)]
  ]);
  var kd = kit('d');
  var dRoll = function (adj) {
    return '<table class="crx-tbl"><tr><th>テナント</th><th class="crx-n">賃料</th><th>契約</th></tr>' + D_TEN.map(function (t, k) {
      var b = k === 1;
      return '<tr class="' + (b ? 'crx-bad' : '') + '"><td>' + t[0] + '</td><td class="crx-n">' + (b && adj ? my(t[1]) + ' → ' + my(D_BNEW) : my(t[1])) + '</td><td>' + t[2] + '</td></tr>';
    }).join('') + '<tr class="crx-sum"><td>賃料合計</td><td class="crx-n">' + (adj ? my(D_RENT2) : my(D_RENT)) + '</td><td></td></tr></table>';
  };
  var D_VX = 300, D_VPX = 0.11;
  var D_WS = [['⚖️', '法務', '権利、賃貸借契約、許認可、用途地域', 'blue'], ['🏗️', '物理', '構造、設備、修繕費', 'amber'],
    ['🌱', '環境', '土壌、アスベスト、浸水リスク', 'green'], ['📊', '財務と市場', 'レントロール、費用、市場賃料', 'purple']];
  S.push({
    level: 'pro', id: 'cr-due-diligence', title: 'デューデリジェンス:オフィスビルを買う', pillar: '取引', file: 'due-diligence.md',
    tag: 'デューデリジェンスは売主のストーリーを<b>自分の数字</b>に置き換えます。本当に得られるNOIから、建物に必要な工事を引いたものです。',
    code: N3.code,
    html: kd.box('memo', 20, 40, hd('売主の販売資料:ひかりビル') + fld('賃料', my(D_RENT)) + fld('運営費', my(-D_OP0)) +
        fld('NOI', my(D_NOI0)) + fld('キャップレート', D_CAP + '%') + fld('<b>売り希望価格</b>', '<b>' + my(D_ASK) + '</b>'), { w: 380, cls: 'card gray crx-card' }) +
      kd.box('buyer', 420, 40, hd('買主:サクラレーン・キャピタル') + li('架空のファンドです。価格を確定するまでの4週間、建物を独占的に調べる権利を持っています。'), { w: 360, cls: 'card blue crx-card' }) +
      D_WS.map(function (w, k) {
        return kd.box('w' + k, k % 2 ? 410 : 20, k < 2 ? 40 : 150, '<span class="crx-ico">' + w[0] + '</span><b>' + w[1] + '</b><small>' + w[2] + '</small>', { w: 370, h: 96, cls: 'crx-node ' + w[3] });
      }).join('') +
      kd.box('roll', 20, 40, dRoll(false), { w: 470, cls: 'card gray crx-card' }) +
      kd.box('rn', 510, 40, li(f('テナントBは賃料の <b>{0}%</b> を払っており、6か月後に退去します。仲介業者によると、その区画は約 <b>{1}</b> で再賃貸できます。', Math.round(100 * D_TEN[1][1] / D_RENT), my(D_BNEW)), 'bad'), { w: 270, cls: 'crx-card' }) +
      kd.box('op', 20, 40, hd('運営費') + fld('売主の数字', my(D_OP0)) + D_OPX.map(function (r) { return fld(r[0], '+' + my(r[1])); }).join('') +
        fld('<b>当社の数字</b>', '<b>' + my(D_OP1) + '</b>'), { w: 470, cls: 'card amber crx-card' }) +
      kd.box('vl0', 20, 274, '売主', { w: 140, cls: 'crx-cap crx-r' }) +
      kd.box('vb0', 170, 270, f('NOI {0} → {1}', my(D_NOI0), my(D_ASK)), { w: Math.round(D_ASK * D_VPX), h: 30, cls: 'crx-seg gray' }) +
      kd.box('vl1', 20, 314, '当社の数字', { w: 140, cls: 'crx-cap crx-r' }) +
      kd.box('vb1', 170, 310, f('NOI {0} → {1}', my(D_NOI1), my(dVal(D_NOI1))), { w: Math.round(dVal(D_NOI1) * D_VPX), h: 30, cls: 'crx-seg blue' }) +
      kd.box('vl2', 20, 354, '緊急工事の後', { w: 140, cls: 'crx-cap crx-r' }) +
      kd.box('vb2', 170, 350, my(D_BID), { w: Math.round(D_BID * D_VPX), h: 30, cls: 'crx-seg green' }) +
      kd.box('cpx', 20, 40, hd('エンジニアリング・レポート') + D_CPX.map(function (r) { return fld(r[0], my(r[1])); }).join('') +
        fld('<b>緊急工事</b>', '<b>' + my(D_URG) + '</b>') + fld('12年間の修繕計画の総額', my(D_12Y)), { w: 560, cls: 'card amber crx-card' }) +
      kd.box('lg', 20, 40, hd('法務とコンプライアンスの確認') +
        li('登記上の権利:問題なし、想定外の抵当権もなし。', 'ok') +
        li('建築確認と<b>検査済証</b>がそろっている。', 'ok') +
        li('1994年築:1981年の耐震の線より後。', 'ok') +
        li('配管の保温材にアスベスト:除去費を緊急工事に計上。', 'bad'), { w: 760, cls: 'card green crx-card' }) +
      kd.box('dec', 20, 40, hd('投資委員会') + fld('売り希望価格', my(D_ASK)) + fld('当社の評価額', my(dVal(D_NOI1))) + fld('緊急工事を差し引く', my(-D_URG)) +
        fld('<b>当社の提示額</b>', f('<b>{0}</b>({1}% 低い)', my(D_BID), D_GAP)) +
        li('売主が譲らなければ<b>見送ります</b>。良い物件でも、間違った価格なら悪い取引です。'), { w: 760, cls: 'card green crx-card' }) +
      kd.moral('資料の中の建物ではなく、本当に持つことになる建物に値を付ける'),
    steps: [
      { line: N3.at('h', 'ask'), say: f('売主の資料:NOI {0}、キャップレート {1}%、だから売り希望価格は <b>{2}</b>。すべて売主の数字です。', my(D_NOI0), D_CAP, my(D_ASK)), run: function (a) {
        kd.paint(a, 'memo buyer');
      }, wait: 4000 },
      { line: N3.at('h2', 'ws'), say: '<b>デューデリジェンス</b>では4つの分野で確認します:法務、物理、環境、財務と市場。', run: function (a) {
        kd.paint(a, 'w0 w1 w2 w3'); kd.mark(a, 'w0 w1 w2 w3', '', 'crx-on');
      }, wait: 4000 },
      { line: N3.at('roll'), say: f('<b>レントロール</b>を契約ごとに読みます。テナントBは賃料の {0}% を払っており、6か月後に退去します。', Math.round(100 * D_TEN[1][1] / D_RENT)), run: function (a) {
        kd.paint(a, 'roll rn'); a.text(kd.id('roll'), dRoll(false));
      }, wait: 4000 },
      { line: N3.at('rent'), say: f('その区画は {1} ではなく約 {0} で再賃貸されます。安定時の賃料は <b>{2}</b> に下がります。', my(D_BNEW), my(D_TEN[1][1]), my(D_RENT2)), run: function (a) {
        kd.paint(a, 'roll rn'); a.text(kd.id('roll'), dRoll(true));
      }, wait: 4000 },
      { line: N3.at('opex'), say: f('費用を税の通知書や修繕記録と照らします。固定資産税と修繕費が少なすぎました。費用は {1} ではなく <b>{0}</b> です。', my(D_OP1), my(D_OP0)), run: function (a) {
        kd.paint(a, 'op');
      }, wait: 4000 },
      { line: N3.at('noi'), say: f('当社のNOIは {0} − {1} = <b>{2}</b>。同じ {3}% のキャップレートで、建物の価値は {5} ではなく {4} です。', my(D_RENT2), my(D_OP1), my(D_NOI1), D_CAP, my(dVal(D_NOI1)), my(D_ASK)), run: function (a) {
        kd.paint(a, 'op vl0 vb0 vl1 vb1');
      }, wait: 4400 },
      { line: N3.at('capex'), say: f('<b>エンジニアリング・レポート</b>で {0} の緊急工事が見つかりました:エレベーター、屋上、アスベスト除去。価格から引くと {1} です。', my(D_URG), my(D_BID)), run: function (a) {
        kd.paint(a, 'cpx vl0 vb0 vl1 vb1 vl2 vb2');
      }, wait: 4400 },
      { line: N3.at('legal'), say: '法務の確認は合格:権利関係に問題なし、<b>検査済証</b>もそろい、1981年の耐震の線より後の建物です。', run: function (a) {
        kd.paint(a, 'lg');
      }, wait: 4000 },
      { line: N3.at('h3', 'bid'), say: f('売り希望より {1}% 低い <b>{0}</b> を提示し、その理由を売主に示します。価格が動かなければ見送ります。', my(D_BID), D_GAP), run: function (a) {
        kd.paint(a, 'dec vl0 vb0 vl1 vb1 vl2 vb2 moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-client-rework': {
      facts: [
        ['手戻り', '間違い、損傷、変更のためにやり直す作業。多くの現場に隠れたコストです。'],
        ['パレート図', '原因を大きい順に並べ、最も重要な少数を見つける図。'],
        ['基準値(ベースライン)', '変更を始める前に合意した、KPIの「導入前」の実測値。'],
        ['比較対象', '変更を入れない似た現場。変更の効果を運や季節と切り分けます。'],
        ['推進役(チャンピオン)', '各現場で変化を支え、意見を集める信頼された人。']
      ],
      pitfalls: [
        '顧客のデータと課題ではなく、売りたいツールから始める。',
        '比較対象なしに一番うまくいっている現場でパイロットし、どこでも同じ効果を約束する。',
        '様式を増やすだけで減らさず、現場チームが静かに新しい手順を使わなくなる。',
        '金額の結果ではなく活動(「120人研修」)を報告する。'
      ],
      uses: [
        '施工会社、開発会社、施設管理会社の業務改善プロジェクト。',
        'BIM、CDE、現場アプリ展開のビジネスケース。',
        '次の入札のリスク登録簿に生かす、プロジェクト後の振り返り。'
      ],
      interview: [
        { q: '比較対象の現場を置いてパイロットするのはなぜですか?', a: '結果は変更と関係のない理由でも良くなるからです:単純な建物、より良いチーム、季節。比較対象の現場は、何もしなくてもどうなったかを示します。' },
        { q: 'パイロットで ¥3,000M の工事に対し ¥39M を削減しました。展開の提案をどう示しますか?', a: '測った効果(手戻り1.3ポイント)を年間の工事量に広げ、運用費を引いて純効果を示し、測り続けながら段階的に展開する案を出します。' }
      ]
    },
    'cr-japan-market': {
      facts: [
        ['ゼネコン(総合建設業)', '元請となる建設会社。大手は設計と施工の両方を手がけ、研究所を持つことも多い。'],
        ['重層下請構造', '日本の現場でよく見られる、何層にも重なった下請の構造。'],
        ['坪', '400/121 m²、約 3.31 m²。オフィス、店舗、土地の価格に使われます。'],
        ['共益費', '共用部のための費用。賃料とは別に示されることが多い。'],
        ['敷金 / 礼金', '敷金(差し引きがあれば引いて返還)/礼金(一部の住宅の契約で見られる返還されない支払い)。'],
        ['新耐震基準', '1981年6月1日以降に建築確認を受けた建物に適用される耐震基準。'],
        ['J-REIT', '日本の上場不動産投資信託。市場は2001年に始まりました。']
      ],
      pitfalls: [
        '坪単価と m² 単価を換算せずに比べる。',
        'オフィス移転の予算で共益費や敷金を忘れる。',
        '見た目が新しいから大丈夫だと思い込む。建築確認の日付を確認します。',
        '2024年の労働時間ルールと人手不足を考えずに工程を組む。'
      ],
      uses: [
        '日本での企業のオフィス探しと賃貸条件の交渉。',
        '投資の選別:耐震基準、検査済証、立地、テナント。',
        '施工会社の戦略:少ない人手に対応するための生産性向上、プレハブ化、デジタルツール。'
      ],
      interview: [
        { q: '東京のオフィスが坪単価 月 ¥25,000 です。m² あたりではいくらですか?', a: '約3.31で割ります:m² あたり月 約 ¥7,560。' },
        { q: '日本の建物を見るとき、なぜ1981年が重要なのですか?', a: '1981年6月以降に建築確認を受けた建物は、より厳しい新耐震基準で設計されています。古い建物は耐震診断や補強が必要な場合があり、価格、融資、テナントの需要に影響します。' }
      ]
    },
    'cr-due-diligence': {
      facts: [
        ['デューデリジェンス(DD)', '買主が決める前に行う確認:法務、物理、環境、財務と市場。'],
        ['レントロール', 'テナントごとの賃料、面積、契約期間、オプションの一覧。'],
        ['アンダーライティング', '自分の前提で収入と費用を組み直し、払える価格を見つけること。'],
        ['エンジニアリング・レポート', '構造と建物設備の調査。修繕・更新の費用計画を含みます。'],
        ['独占交渉期間', '買主が調査をする間、売主がその買主とだけ交渉する期間。']
      ],
      pitfalls: [
        '契約書を一つずつ読まずに売主のNOIを受け入れる。',
        '退去間近のテナントや中途解約できるテナントを見落とす。',
        '今年の運営費に入っていないからと緊急の修繕を無視する。',
        '取引に惚れ込み、結局売り希望価格で払ってしまう。'
      ],
      uses: [
        'オフィス、物流倉庫、住宅、ホテルの取得。',
        '取得に融資する前の金融機関自身の確認。',
        'J-REITやファンドが投資委員会に報告する。'
      ],
      interview: [
        { q: '売主はNOIが ¥180M だと言っています。まず何を確認しますか?', a: 'レントロールを契約ごとに(満了、中途解約、市場と比べた賃料)、運営費を税の通知書や修繕記録と照らして確認します。その後、緊急工事についてエンジニアリング・レポートを見ます。' },
        { q: '緊急の資本的支出を運営費に加えず、価格から差し引くのはなぜですか?', a: '緊急工事は、買主が取得後すぐに使う一度きりの金額です。毎年繰り返すものではないので、年間のNOIではなく払える価格を減らします。' }
      ]
    }
  });
})();
