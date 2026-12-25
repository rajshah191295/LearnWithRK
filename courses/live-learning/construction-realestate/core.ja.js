/* Construction & Real Estate track: Foundations lessons (level 'core'): who pays whom on a building project,
 * the phases from design to handover, and the real estate chain from land to leases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: core.css (every class and id starts with crx-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  /* f('Text {0} and {1}', x, y): one translatable sentence with numbers slotted in */
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var num = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var my = function (n, d) { return '¥' + num(n, d) + 'M'; };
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
  /* one lesson's stage kit: every id is crx-c-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'crx-c-' + key + '-' + k; };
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

  /* ======================= 1. Who pays whom on a building project ======================= */
  /* Aoba Estate (owner) builds Aoba Square, an office building; Kitamura Construction is the general contractor. ¥ millions. */
  var M_SUM = 2400;
  var M_SUBS = [['躯体', 720, 'blue'], ['設備(MEP)', 600, 'purple'], ['仕上げ', 480, 'amber'], ['外装', 240, 'green']];
  var M_ST = sum(M_SUBS.map(function (r) { return r[1]; }));
  var M_SITE = 216, M_MARGIN = M_SUM - M_ST - M_SITE;
  var M_UP = 1.05, M_ST2 = Math.round(M_ST * M_UP), M_MARGIN2 = M_SUM - M_ST2 - M_SITE;
  var pct = function (v, d) { return (100 * v / M_SUM).toFixed(d || 0); };
  if (M_ST !== 2040 || M_MARGIN !== 144 || pct(M_ST) !== '85' || pct(M_SITE) !== '9' || pct(M_MARGIN) !== '6' || M_ST2 !== 2142 || M_MARGIN2 !== 42 || pct(M_MARGIN2, 2) !== '1.75') throw new Error('cr-money-chain: data drifted');
  var M_PX = 740 / M_SUM, M_BX = 30, M_BY = 300;
  var N1 = notes('cr-money-chain', [
    ['h', '# 誰が誰に払うか'],
    ['owner', '発注者:建物を求め、代金を払う'],
    ['design', '- 設計者:建築家+エンジニア、設計料を受け取る'],
    ['gc', '- 元請:一つの契約ですべてを建てる'],
    ['subs', '- 下請:専門工事会社が工事の大部分を担う'],
    ['tiers', '- 重層構造:下請がさらに下請や職人を雇う'],
    ['b1', ''],
    ['h2', f('# {0} の行き先', my(M_SUM))],
    ['split', f('下請 {0}({1}%)・元請の現場経費 {2}({3}%)', my(M_ST), pct(M_ST), my(M_SITE), pct(M_SITE))],
    ['margin', f('元請の利益 {0}:契約額のわずか {1}%', my(M_MARGIN), pct(M_MARGIN))],
    ['cash', '出来高に応じて毎月支払い、元請はそこから下請に払う'],
    ['b2', ''],
    ['h3', '# リスク'],
    ['lump', '一括請負:超過コストは元請の利益から出る'],
    ['plus', f('下請 +5% → 利益 {0}({1}%)', my(M_MARGIN2), pct(M_MARGIN2, 2))]
  ]);
  var km = kit('m');
  var M_SX = [250, 385, 520, 655], M_SW = 125;
  var mBar = function (st) {
    var ws = [Math.round(st * M_PX), Math.round(M_SITE * M_PX)];
    ws.push(740 - ws[0] - ws[1]);
    return ws;
  };
  var mStack = function (a, st) {
    var ws = mBar(st), x = M_BX;
    ['s0', 's1', 's2'].forEach(function (k, j) { a.css(km.id(k), 'width', ws[j] + 'px'); a.move(km.id(k), x, M_BY); x += ws[j]; });
  };
  var M_TOP = 'own des gc subs0 subs1 subs2 subs3';
  S.push({
    level: 'core', id: 'cr-money-chain', title: '建設プロジェクトでは誰が誰に払うのか', pillar: 'ビジネス', file: 'money-chain.md',
    tag: '発注者は一社の<b>元請(ゼネコン)</b>に払い、元請は工事の大部分を<b>専門工事会社</b>から買って、薄い利益を残します。',
    code: N1.code,
    html: svg(km.wire('w0', 'M 196 74 L 246 74', { cls: 'crx-thick' }) + km.wire('w1', 'M 110 120 L 110 166', {}) +
        M_SX.map(function (x, k) { return km.wire('t' + k, 'M 400 116 C 400 140 ' + (x + M_SW / 2) + ' 136 ' + (x + M_SW / 2) + ' 164', {}); }).join('')) +
      km.box('own', 26, 36, '<span class="crx-ico">🏢</span><b>発注者</b><small>青葉エステート</small>', { w: 170, h: 80, cls: 'crx-node blue' }) +
      km.box('des', 26, 170, '<span class="crx-ico">📐</span><b>設計者</b><small>建築家+エンジニア</small>', { w: 170, h: 80, cls: 'crx-node gray' }) +
      km.box('gc', 300, 36, '<span class="crx-ico">🏗️</span><b>元請(ゼネコン)</b><small>北村建設</small>', { w: 200, h: 80, cls: 'crx-node amber' }) +
      km.box('ctr', 520, 52, f('契約額 <b>{0}</b>', my(M_SUM)), { w: 200, cls: 'crx-tag amber' }) +
      M_SUBS.map(function (r, k) {
        return km.box('subs' + k, M_SX[k], 168, '<b>' + r[0] + '</b><small>' + my(r[1]) + '</small>', { w: M_SW - 8, h: 62, cls: 'crx-node ' + r[2] });
      }).join('') +
      km.box('subt', 250, 238, f('下請合計 <b>{0}</b> = <b>{1}%</b>', my(M_ST), pct(M_ST)), { w: 522, cls: 'crx-tag purple' }) +
      km.box('tier', 250, 280, hd('各下請のさらに下') +
        '<div class="row"><span class="chip">2次下請</span><span class="chip">3次下請</span><span class="chip">職人</span><span class="chip">資材業者</span></div>', { w: 522, cls: 'card gray crx-card' }) +
      km.box('tiern', 26, 270, li('階層ごとに利益と受け渡しが加わり、誰が何に責任を持つのかが<b>見えにくく</b>なります。'), { w: 200, cls: 'crx-card' }) +
      km.box('s0', M_BX, M_BY, '下請 ' + my(M_ST), { w: mBar(M_ST)[0], h: 44, cls: 'crx-seg purple' }) +
      km.box('s1', M_BX + mBar(M_ST)[0], M_BY, '', { w: mBar(M_ST)[1], h: 44, cls: 'crx-seg gray' }) +
      km.box('s2', M_BX + mBar(M_ST)[0] + mBar(M_ST)[1], M_BY, '', { w: mBar(M_ST)[2], h: 44, cls: 'crx-seg green' }) +
      km.box('lg0', 30, 252, f('元請の現場経費 <b>{0}</b>({1}%):人件費、仮設、保険', my(M_SITE), pct(M_SITE)), { w: 470, cls: 'crx-tag gray' }) +
      km.box('lg1', 520, 252, f('元請の利益 <b>{0}</b> = <b>{1}%</b>', my(M_MARGIN), pct(M_MARGIN)), { w: 250, cls: 'crx-tag green' }) +
      km.box('lg2', 520, 252, f('利益 <b>{0}</b> = <b>{1}%</b>', my(M_MARGIN2), pct(M_MARGIN2, 2)), { w: 250, cls: 'crx-tag red' }) +
      km.box('lg3', 30, 252, f('下請価格 +5%:<b>{0}</b> → <b>{1}</b>', my(M_ST), my(M_ST2)), { w: 470, cls: 'crx-tag red' }) +
      km.box('cash', 30, 300, li('発注者は出来高に応じて<b>毎月</b>払い、元請はそのお金で下請に払います。その間の<b>資金のずれ</b>を管理しなければなりません。'), { w: 740, cls: 'crx-card blue' }) +
      km.moral('元請は調整とリスクを薄い利益で売っている'),
    steps: [
      { line: N1.at('h', 'owner'), say: '<b>発注者</b>は建物を求め、代金を払います。ここでは架空の開発会社、青葉エステートです。', run: function (a) {
        km.paint(a, 'own'); km.wires(a, ''); km.mark(a, 'own', 'own', 'crx-on');
      }, wait: 3200 },
      { line: N1.at('design'), say: '発注者は図面と仕様書のために<b>設計者</b>(建築家とエンジニア)を雇い、設計料を払います。', run: function (a) {
        km.paint(a, 'own des'); km.wires(a, 'w1'); km.mark(a, 'own des', 'des', 'crx-on');
      }, wait: 3400 },
      { line: N1.at('gc'), say: f('一社の<b>元請</b>が {0} の契約ですべての工事を請け負います。責任の窓口は一つです。', my(M_SUM)), run: function (a) {
        km.paint(a, 'own des gc ctr'); km.wires(a, 'w0 w1'); km.mark(a, 'own des gc', 'gc', 'crx-on');
        a.send(km.id('own'), km.id('gc'), '契約');
      }, wait: 3600 },
      { line: N1.at('subs'), say: f('元請は工事の大部分を<b>専門工事会社(下請)</b>から買います。{1} のうち {0} です。', my(M_ST), my(M_SUM)), run: function (a) {
        km.paint(a, M_TOP + ' ctr subt'); km.wires(a, 'w0 w1 t0 t1 t2 t3'); km.mark(a, M_TOP, 'subs0 subs1 subs2 subs3', 'crx-on');
      }, wait: 3800 },
      { line: N1.at('tiers'), say: '下請はさらに自分の下請、職人、資材業者を使います。<b>階層</b>が多いほど、責任と支払いをたどりにくくなります。', run: function (a) {
        km.paint(a, M_TOP + ' ctr tier tiern'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, '', 'crx-on');
      }, wait: 3800 },
      { line: N1.at('h2', 'split', 'margin'), say: f('{0} の内訳:下請 <b>{1}%</b>、元請の現場経費 <b>{2}%</b>、利益はわずか <b>{3}%</b> です。', my(M_SUM), pct(M_ST), pct(M_SITE), pct(M_MARGIN)), run: function (a) {
        km.paint(a, M_TOP + ' ctr s0 s1 s2 lg0 lg1'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, 'gc', 'crx-on'); mStack(a, M_ST);
        a.text(km.id('s0'), '下請 ' + my(M_ST));
      }, wait: 4200 },
      { line: N1.at('cash'), say: 'お金は<b>毎月</b>流れます。発注者が出来高を払い、元請が下請に払います。利益と同じくらい資金繰りが大切です。', run: function (a) {
        km.paint(a, M_TOP + ' ctr cash'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, 'own gc', 'crx-on');
        a.send(km.id('own'), km.id('gc'), '¥ 毎月', 'ok'); a.later(700, function () { a.send(km.id('gc'), km.id('subs1'), '¥', 'ok'); });
      }, wait: 3800 },
      { line: N1.at('h3', 'lump', 'plus'), say: f('<b>一括請負</b>では超過コストは元請が負います。下請価格が5%上がると、利益は <b>{0}</b>({1}%)に落ちます。', my(M_MARGIN2), pct(M_MARGIN2, 2)), run: function (a) {
        km.paint(a, M_TOP + ' ctr s0 s1 s2 lg2 lg3'); km.wires(a, 'w0 t0 t1 t2 t3'); km.mark(a, M_TOP, 'gc', 'crx-on'); mStack(a, M_ST2);
        a.text(km.id('s0'), '下請 ' + my(M_ST2)); a.flash(km.id('s2'));
      }, wait: 4200 },
      { line: N1.at('h', 'margin', 'lump'), say: 'つまり元請が本当に売っているのは<b>調整とリスク管理</b>です。利益は上手な調達と変更の管理で決まります。', run: function (a) {
        km.paint(a, M_TOP + ' ctr s0 s1 s2 lg0 lg1 moral'); km.wires(a, 'w0 w1 t0 t1 t2 t3'); km.mark(a, M_TOP, 'own gc', 'crx-on'); mStack(a, M_ST);
        a.text(km.id('s0'), '下請 ' + my(M_ST));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Design → bid → build → handover ======================= */
  var P_PH = [['📐', '設計', 10, 'blue'], ['📨', '入札', 2, 'purple'], ['🏗️', '施工', 20, 'amber'], ['🔑', '引き渡し', 1, 'green']];
  var P_TOT = sum(P_PH.map(function (r) { return r[2]; }));
  var P_EST = 2380;
  var P_BIDS = [['A社', 2520], ['B社', 2400], ['C社', 2150]];
  var pDev = function (v) { var d = 100 * (v - P_EST) / P_EST; return (d > 0 ? '+' : '−') + Math.abs(d).toFixed(1) + '%'; };
  if (P_TOT !== 33 || pDev(2520) !== '+5.9%' || pDev(2400) !== '+0.8%' || pDev(2150) !== '−9.7%') throw new Error('cr-phases: data drifted');
  var N2 = notes('cr-phases', [
    ['h', '# 4つのフェーズ'],
    ['all', f('設計 → 入札 → 施工 → 引き渡し:この例では {0} か月', P_TOT)],
    ['b1', ''],
    ['des', f('1. 設計({0} か月):基本構想 → 基本設計 → 実施設計', P_PH[0][2])],
    ['curve', '   コストの大半はここで決まり、変更もまだ安い'],
    ['bid', f('2. 入札({0} か月):ゼネコンが図面と仕様書に値付けする', P_PH[1][2])],
    ['low', '   最安値が最善とは限らない:何が抜けているか確認する'],
    ['build', f('3. 施工({0} か月):毎月の出来高、変更契約', P_PH[2][2])],
    ['hand', f('4. 引き渡し({0} か月):検査、手直しリスト、書類、鍵', P_PH[3][2])],
    ['b2', ''],
    ['h2', '# 誰が設計するか'],
    ['dbb', '設計・施工分離:発注者側の設計の後に入札'],
    ['db', '設計施工一括:一社が設計も施工も行う(日本で多い)']
  ]);
  var kp = kit('p');
  var P_X = [30, 220, 410, 600];
  var P_NODES = 'n0 n1 n2 n3';
  var P_BX = 200, P_BPX = 0.2;
  var pPick = function (a, best) {
    P_BIDS.forEach(function (b, k) { kp.tone(a, 'b' + k, best ? (k === 1 ? 'green' : k === 2 ? 'amber' : 'gray') : 'gray'); });
  };
  S.push({
    level: 'core', id: 'cr-phases', title: '設計・入札・施工・引き渡し', pillar: 'バリューチェーン', file: 'phases.md',
    tag: '建物は<b>4つのフェーズ</b>を進みます。早い段階の決定は安く、遅い段階の変更は高くつきます。',
    code: N2.code,
    html: svg([0, 1, 2].map(function (k) { return kp.wire('g' + k, 'M ' + (P_X[k] + 172) + ' 78 L ' + (P_X[k + 1] - 4) + ' 78', {}); }).join('') +
        kp.wire('ax', 'M 80 380 L 80 150 M 80 380 L 740 380', { cls: 'crx-ax', marker: 'none' }) +
        kp.wire('cv0', 'M 90 168 C 300 176 400 330 730 360', { cls: 'crx-wb crx-thick', marker: 'none' }) +
        kp.wire('cv1', 'M 90 366 C 380 360 520 240 730 168', { cls: 'crx-wr crx-thick', marker: 'none' }) +
        kp.wire('est', 'M ' + (P_BX + P_EST * P_BPX) + ' 160 L ' + (P_BX + P_EST * P_BPX) + ' 310', { cls: 'crx-wl dashed', marker: 'none' })) +
      P_PH.map(function (p, k) {
        return kp.box('n' + k, P_X[k], 40, '<span class="crx-ico">' + p[0] + '</span><b>' + p[1] + '</b><small>' + f('{0} か月', p[2]) + '</small>', { w: 170, h: 76, cls: 'crx-node ' + p[3] });
      }).join('') +
      kp.box('dsub', 30, 150, hd('設計は段階ごとに詳しくなる') +
        '<div class="row"><span class="chip blue">基本構想</span><span class="chip blue">基本設計</span><span class="chip blue">実施設計</span></div>' +
        li('成果物:<b>図面、仕様書、概算工事費</b>。発注者が各段階を承認します。'), { w: 740, cls: 'card blue crx-card' }) +
      kp.box('ylab', 88, 140, '高', { w: 60, cls: 'crx-ax' }) +
      kp.box('xlab', 600, 388, '時間 → 引き渡し', { w: 140, cls: 'crx-ax crx-r' }) +
      kp.box('l0', 120, 196, 'コストを変えられる度合い', { w: 220, cls: 'crx-tag blue' }) +
      kp.box('l1', 470, 196, '変更にかかるコスト', { w: 220, cls: 'crx-tag red' }) +
      P_BIDS.map(function (b, k) {
        return kp.box('bl' + k, 40, 170 + 48 * k, b[0], { w: 150, h: 36, cls: 'crx-cap crx-r' }) +
          kp.box('b' + k, P_BX, 166 + 48 * k, my(b[1]), { w: Math.round(b[1] * P_BPX), h: 34, cls: 'crx-seg gray' });
      }).join('') +
      kp.box('estl', P_BX + P_EST * P_BPX - 120, 316, f('発注者の予算 {0}', my(P_EST)), { w: 240, cls: 'crx-cap crx-c' }) +
      kp.box('dv', 40, 344, P_BIDS.map(function (b) { return b[0] + ' <b>' + pDev(b[1]) + '</b>'; }).join(' · '), { w: 720, cls: 'crx-tag gray' }) +
      kp.box('pick', 40, 344, f('C社は予算比 <b>{0}</b>:何が除外されているか確認。B社は抜けがない → <b>B社に発注</b>。', pDev(2150)), { w: 720, cls: 'crx-tag green' }) +
      kp.box('bld', 30, 150, hd('現場での20か月') +
        li('元請は出来高を<b>毎月</b>請求し、発注者側が確認します。') +
        li('疑問点は<b>RFI</b>(質疑書)として設計者に戻ります。') +
        li('発注者の変更は<b>変更契約</b>になります。新しい価格、場合によっては新しい工期。'), { w: 740, cls: 'card amber crx-card' }) +
      kp.box('hnd', 30, 150, hd('鍵の引き渡し') +
        '<div class="row"><span class="chip green">検査</span><span class="chip green">手直しリスト</span><span class="chip green">竣工図</span><span class="chip green">取扱説明書</span><span class="chip green">操作説明</span><span class="chip green">鍵</span></div>' +
        li('その後に<b>瑕疵の補修期間</b>が続き、引き渡し後に見つかった不具合は元請が直します。'), { w: 740, cls: 'card green crx-card' }) +
      kp.box('dbb', 30, 150, hd('設計・施工分離') +
        li('発注者側の設計者が図面を完成させてから、ゼネコンが入札します。') +
        li('価格は比べやすいが時間がかかり、設計の抜けが<b>クレーム</b>になります。'), { w: 360, cls: 'card blue crx-card' }) +
      kp.box('dbx', 410, 150, hd('設計施工一括') +
        li('一社が設計も施工も行います。大手ゼネコンが設計部門を持つ日本で多い方式です。') +
        li('速く、責任の窓口が一つ。ただし<b>価格競争は弱く</b>なります。'), { w: 360, cls: 'card amber crx-card' }) +
      kp.moral('早く決め、変更は少なく、漏れなく引き渡す'),
    steps: [
      { line: N2.at('h', 'all'), say: f('建設プロジェクトは<b>4つのフェーズ</b>を進みます。この例では合計 {0} か月です。', P_TOT), run: function (a) {
        kp.paint(a, P_NODES); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, '', 'crx-on');
      }, wait: 3200 },
      { line: N2.at('des'), say: '設計は<b>基本構想</b>から<b>基本設計</b>、<b>実施設計</b>へ進みます。成果物は図面、仕様書、概算工事費です。', run: function (a) {
        kp.paint(a, P_NODES + ' dsub'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n0', 'crx-on');
      }, wait: 3800 },
      { line: N2.at('curve'), say: '初期の決定はコストを大きく変えられ、変更も安く済みます。後になるほど<b>変更のコスト</b>は急に上がります。', run: function (a) {
        kp.paint(a, P_NODES + ' ylab xlab l0 l1'); kp.wires(a, 'g0 g1 g2 ax cv0 cv1'); kp.mark(a, P_NODES, 'n0', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('bid'), say: f('<b>入札</b>では3社のゼネコンが同じ図面に値付けします。発注者自身の予算は {0} です。', my(P_EST)), run: function (a) {
        kp.paint(a, P_NODES + ' bl0 bl1 bl2 b0 b1 b2 estl dv'); kp.wires(a, 'g0 g1 g2 est'); kp.mark(a, P_NODES, 'n1', 'crx-on'); pPick(a, false);
      }, wait: 4000 },
      { line: N2.at('low'), say: f('C社は予算比 {0}。これほど安い入札は<b>何かが抜けている</b>ことが多く、後でクレームとして戻ってきます。', pDev(2150)), run: function (a) {
        kp.paint(a, P_NODES + ' bl0 bl1 bl2 b0 b1 b2 estl pick'); kp.wires(a, 'g0 g1 g2 est'); kp.mark(a, P_NODES, 'n1', 'crx-on'); pPick(a, true);
      }, wait: 4200 },
      { line: N2.at('build'), say: '<b>施工</b>中、元請は出来高に応じて毎月支払いを受けます。疑問はRFIになり、発注者の変更は<b>変更契約</b>になります。', run: function (a) {
        kp.paint(a, P_NODES + ' bld'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n2', 'crx-on');
      }, wait: 4000 },
      { line: N2.at('hand'), say: '<b>引き渡し</b>は鍵だけではありません。検査、小さな不具合の手直しリスト、竣工図、建物を運営する人のための取扱説明書も渡します。', run: function (a) {
        kp.paint(a, P_NODES + ' hnd'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n3', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('h2', 'dbb', 'db'), say: '誰が設計するか。<b>設計・施工分離</b>では発注者側の設計者が先に完成させます。<b>設計施工一括</b>では一社が両方を行い、日本ではこれが一般的です。', run: function (a) {
        kp.paint(a, P_NODES + ' dbb dbx'); kp.wires(a, 'g0 g1 g2'); kp.mark(a, P_NODES, 'n0 n1 n2', 'crx-on');
      }, wait: 4200 },
      { line: N2.at('curve', 'low', 'hand'), say: '<b>早い段階</b>に力を注ぎます。完成した設計と現実的な入札が、現場での高くつく驚きの大半を防ぎます。', run: function (a) {
        kp.paint(a, P_NODES + ' ylab xlab l0 l1 moral'); kp.wires(a, 'g0 g1 g2 ax cv0 cv1'); kp.mark(a, P_NODES, P_NODES, 'crx-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. From land to leases: the real estate chain ======================= */
  /* Aoba Square: ¥ millions. Rentable area 8,000 m², rent ¥3,750 per m² per month. */
  var R_COST = [['土地', 1200], ['建設工事', 2400], ['ソフトコスト:設計、手数料、金融費用', 400]];
  var R_TC = sum(R_COST.map(function (r) { return r[1]; }));
  var R_AREA = 8000, R_RENT = 3750, R_OCC = 95;
  var R_GPR = R_AREA * R_RENT * 12 / 1e6;
  var R_NOI = 240, R_CAP = 4.8, R_VAL = Math.round(R_NOI / (R_CAP / 100));
  var R_PROFIT = R_VAL - R_TC, R_POC = Math.round(100 * R_PROFIT / R_TC);
  if (R_TC !== 4000 || R_GPR !== 360 || R_VAL !== 5000 || R_PROFIT !== 1000 || R_POC !== 25 || R_COST[1][1] !== M_SUM) throw new Error('cr-property-life: data drifted');
  var N3 = notes('cr-property-life', [
    ['h', '# 開発会社の道のり'],
    ['land', f('1. 土地を買う:{0}', my(R_COST[0][1]))],
    ['build', f('2. 建てる:{0} + ソフトコスト {1} → 合計 {2}', my(R_COST[1][1]), my(R_COST[2][1]), my(R_TC))],
    ['lease', f('3. リースアップ:{0} m²、月 ¥{1}/m²', num(R_AREA), num(R_RENT))],
    ['stab', f('4. 安定稼働:稼働率 {0}%、NOI 年 {1}', R_OCC, my(R_NOI))],
    ['exit', f('5. 売るか持つか:価値 {0}、利益 {1}(原価比 {2}%)', my(R_VAL), my(R_PROFIT), R_POC)],
    ['b1', ''],
    ['h2', '# 誰が建物を運営するか'],
    ['am', 'アセットマネージャー(AM):所有者のための戦略とリターン'],
    ['pm', 'プロパティマネージャー(PM):テナント、賃料、予算、業者'],
    ['fm', 'ファシリティ/ビルマネージャー(FM/BM):設備、清掃、警備'],
    ['b2', ''],
    ['h3', '# それぞれの稼ぎ方'],
    ['earn', '開発会社:リスクへの利益・投資家:NOI・AM/PM/FM:報酬']
  ]);
  var kr = kit('r');
  var R_STG = [['🗺️', '土地'], ['🏗️', '施工'], ['🤝', 'リースアップ'], ['📈', '安定稼働'], ['💴', '売るか持つか']];
  var R_X = [20, 176, 332, 488, 644];
  var R_NODES = 'n0 n1 n2 n3 n4';
  var rCost = function (k) {
    return hd('開発コスト') + R_COST.slice(0, k).map(function (r) { return fld(r[0], my(r[1])); }).join('') +
      (k === R_COST.length ? fld('<b>総コスト</b>', my(R_TC)) : '');
  };
  var R_LAY = [['所有者/投資家', '建物を所有し、リターンを得る', 'blue'], ['アセットマネージャー(AM)', '計画:取得、保有、改修、売却', 'purple'],
    ['プロパティマネージャー(PM)', '賃貸借、賃料回収、予算、テナント対応', 'amber'], ['ファシリティマネージャー(FM/BM)', '空調、エレベーター、清掃、警備、修繕', 'green']];
  S.push({
    level: 'core', id: 'cr-property-life', title: '土地から賃貸まで:不動産のバリューチェーン', pillar: 'バリューチェーン', file: 'property-chain.md',
    tag: '<b>開発会社</b>が土地を貸せる建物に変え、<b>投資家</b>が所有し、<b>管理会社</b>が運営の報酬を得ます。',
    code: N3.code,
    html: svg([0, 1, 2, 3].map(function (k) { return kr.wire('g' + k, 'M ' + (R_X[k] + 138) + ' 66 L ' + (R_X[k + 1] - 4) + ' 66', {}); }).join('') +
        kr.wire('rent', 'M 640 300 C 560 300 540 170 470 160', { cls: 'crx-wg crx-thick' })) +
      R_STG.map(function (s, k) { return kr.box('n' + k, R_X[k], 30, '<span class="crx-ico">' + s[0] + '</span><b>' + s[1] + '</b>', { w: 136, h: 72, cls: 'crx-node blue' }); }).join('') +
      kr.box('cost', 20, 130, rCost(1), { w: 380, cls: 'card blue crx-card' }) +
      kr.box('lease', 420, 130, hd('リースアップ') + fld('賃貸可能面積', num(R_AREA) + ' m²') + fld('月額賃料(1 m² あたり)', '¥' + num(R_RENT)) +
        fld('年間の満室想定賃料', my(R_GPR)), { w: 360, cls: 'card amber crx-card' }) +
      kr.box('occ', 420, 290, f('稼働率:<b>{0}%</b>・費用控除後のNOI:年 <b>{1}</b>', R_OCC, my(R_NOI)), { w: 360, cls: 'crx-tag amber' }) +
      kr.box('exit', 20, 300, f('投資家に <b>{0}</b> で売却 → 利益 <b>{1}</b> = 原価比 <b>{2}%</b>', my(R_VAL), my(R_PROFIT), R_POC), { w: 380, cls: 'crx-tag green' }) +
      R_LAY.map(function (l, k) {
        return kr.box('y' + k, 30, 124 + 64 * k, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 410, h: 54, cls: 'crx-node ' + l[2] });
      }).join('') +
      kr.box('ytl', 30, 76, '建物の運営:誰が何をするか', { w: 410, cls: 'crx-cap' }) +
      kr.box('ten', 640, 270, '<span class="crx-ico">🧑‍💼</span><b>テナント</b><small>賃料を払う</small>', { w: 140, h: 76, cls: 'crx-node green' }) +
      kr.box('earn', 470, 124, '<table class="crx-tbl"><tr><th>誰が</th><th>稼ぎ方</th></tr>' +
        '<tr><td>開発会社</td><td>一度きりの利益、高いリスク</td></tr><tr><td>投資家</td><td>安定したNOI</td></tr>' +
        '<tr><td>AM / PM</td><td>報酬(価値や賃料の%が多い)</td></tr><tr><td>FM / BM</td><td>業務委託契約</td></tr>' +
        '<tr><td>仲介業者</td><td>成約ごとの手数料</td></tr></table>', { w: 310, cls: 'card gray crx-card' }) +
      kr.moral('開発会社はリスクで稼ぎ、管理会社はサービスで稼ぐ'),
    steps: [
      { line: N3.at('h', 'land'), say: f('<b>開発会社</b>はまず土地から始めます。青葉エステートは {0} で敷地を買います。', my(R_COST[0][1])), run: function (a) {
        kr.paint(a, R_NODES + ' cost'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n0', 'crx-on'); a.text(kr.id('cost'), rCost(1));
      }, wait: 3400 },
      { line: N3.at('build'), say: f('次に建てます。最初のレッスンの {0} の工事契約に<b>ソフトコスト</b>を加え、総コストは <b>{1}</b> です。', my(R_COST[1][1]), my(R_TC)), run: function (a) {
        kr.paint(a, R_NODES + ' cost'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n1', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 3800 },
      { line: N3.at('lease'), say: f('<b>仲介業者</b>がテナントを探します。{0} m² を月 ¥{1}/m² で、満室なら年 {2} です。', num(R_AREA), num(R_RENT), my(R_GPR)), run: function (a) {
        kr.paint(a, R_NODES + ' cost lease'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n2', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 4000 },
      { line: N3.at('stab'), say: f('約 {0}% が埋まると建物は<b>安定稼働</b>に入ります。空室と運営費を引いたNOIは年 {1} です。', R_OCC, my(R_NOI)), run: function (a) {
        kr.paint(a, R_NODES + ' cost lease occ'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n3', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 4000 },
      { line: N3.at('exit'), say: f('投資家が <b>{0}</b> で買います。開発会社の利益は {1}、原価比 {2}%。何年も負ったリスクへの見返りです。', my(R_VAL), my(R_PROFIT), R_POC), run: function (a) {
        kr.paint(a, R_NODES + ' cost lease occ exit'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, 'n4', 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 4200 },
      { line: N3.at('h2', 'am'), say: 'ここから建物を運営します。所有者は<b>アセットマネージャー</b>を雇い、保有・改修・売却を計画します。', run: function (a) {
        kr.paint(a, 'ytl y0 y1'); kr.wires(a, ''); kr.mark(a, 'y0 y1 y2 y3', 'y1', 'crx-on');
      }, wait: 3600 },
      { line: N3.at('pm', 'fm'), say: '<b>プロパティマネージャー</b>はテナント、賃料、予算を担当し、<b>ファシリティマネージャー</b>は設備とサービスを動かし続けます。', run: function (a) {
        kr.paint(a, 'ytl y0 y1 y2 y3 ten'); kr.wires(a, 'rent'); kr.mark(a, 'y0 y1 y2 y3', 'y2 y3', 'crx-on');
        a.send(kr.id('ten'), kr.id('y2'), '賃料', 'ok');
      }, wait: 4000 },
      { line: N3.at('h3', 'earn'), say: '稼ぎ方はそれぞれ違います。開発会社は<b>リスク</b>から、投資家は<b>NOI</b>から、管理会社は<b>報酬</b>から。', run: function (a) {
        kr.paint(a, 'ytl y0 y1 y2 y3 earn'); kr.wires(a, ''); kr.mark(a, 'y0 y1 y2 y3', '', 'crx-on');
      }, wait: 4000 },
      { line: N3.at('exit', 'earn'), say: '流れを覚えましょう:<b>土地 → 建設 → 賃貸 → 運営 → 売却</b>。次のレベルではNOIから建物の価格を出します。', run: function (a) {
        kr.paint(a, R_NODES + ' cost exit moral'); kr.wires(a, 'g0 g1 g2 g3'); kr.mark(a, R_NODES, R_NODES, 'crx-on'); a.text(kr.id('cost'), rCost(3));
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cr-money-chain': {
      facts: [
        ['発注者', '建物を発注し代金を払う側。開発会社、一般企業、公共団体など。'],
        ['元請(ゼネコン)', '主たる工事契約を持ち、現場のすべての職種を調整します。'],
        ['下請', '元請や他の下請に雇われる専門工事会社(鉄骨、コンクリート、設備、仕上げなど)。'],
        ['設備(MEP)', '機械・電気・給排水設備:空調、電力、照明、給水、排水、消防設備。'],
        ['一括請負(定額)契約', '決められた範囲に一つの価格。コストリスクの大半を施工会社が負います。'],
        ['実費精算契約', '発注者が実費と報酬を払います。コストリスクは発注者側に多く残ります。']
      ],
      pitfalls: [
        '契約額を元請の収入と思い込む。大半はそのまま下請に流れます。',
        '資金繰りを無視する。利益の出る工事でも、支払いを受ける前に下請に払う施工会社は苦しくなります。',
        'すべてのリスクを最下層に押しつける。そこは吸収する資金が最も少ない会社です。'
      ],
      uses: [
        '発注者はプロジェクトの計画時に契約方式(一括請負、実費精算、設計施工一括)を比べます。',
        '銀行や発注者は大きな工事を発注する前に、元請の利益率と資金状況を確認します。',
        '調達部門は下請の連鎖を把握し、安全・品質・支払いのリスクを管理します。'
      ],
      interview: [
        { q: '契約額は大きいのに、なぜ元請の利益率は薄いのですか?', a: '契約額の大半は下請と資材業者に流れるからです。元請が残すのは調整とリスクへの報酬で、数%程度のことが多く、利益は上手な調達と変更管理で決まります。' },
        { q: '一括請負契約では、どんなリスクが施工会社に移りますか?', a: '決められた範囲のコストリスクです。労務費や資材価格が上がれば施工会社が吸収します。発注者による範囲の変更は、変更契約として別に精算されます。' }
      ]
    },
    'cr-phases': {
      facts: [
        ['基本設計', '主な配置、構造、設備方式を決める段階。詳細は後で詰めます。'],
        ['入札図書', '入札者に渡す図面、仕様書、契約条件、数量書。'],
        ['RFI(質疑書)', '現場から設計者への質問。'],
        ['変更契約', '施工中に合意した、範囲・価格・工期の変更。'],
        ['手直しリスト(パンチリスト)', '引き渡しの前後に直す小さな不具合。'],
        ['竣工図', '実際に建てたとおりに更新した図面。']
      ],
      pitfalls: [
        '設計が未完成のまま入札し、その抜けがクレームや変更契約として戻ってくる。',
        '除外事項、前提条件、入札者の能力を確かめず、価格だけで発注する。',
        '引き渡しを手続きではなく日付として扱う。取扱説明書や設備データの不足は何年も運営を苦しめます。'
      ],
      uses: [
        '発注者はステージゲートを設けます。設計と概算の承認なしに次の段階へ進みません。',
        '入札評価表は価格だけでなく、工程、工法、体制も採点します。',
        '設備管理チームは引き渡し前から参加し、必要な設備データを確認します。'
      ],
      interview: [
        { q: '最安値の入札はなぜ危ないのですか?', a: '範囲が抜けていたり、図面にない前提を置いていたり、クレームで取り返すつもりの会社だったりするからです。完全な範囲に対して入札を一行ずつ比べます。' },
        { q: '設計・施工分離と設計施工一括、どんなときにどちらを選びますか?', a: '発注者が設計を管理し、明確な価格競争を望むなら設計・施工分離。完全な価格競争よりスピードと責任の一元化が大事なら設計施工一括です。' }
      ]
    },
    'cr-property-life': {
      facts: [
        ['開発会社(デベロッパー)', '土地を買い、許可を取り、建てて貸します。売却または保有したときに原価に対する利益を得ます。'],
        ['ソフトコスト', '設計料、許認可、法務、金融、販促:土地と工事以外のすべて。'],
        ['安定稼働', '長期的に普通の稼働率まで埋まり、収入が安定した状態。'],
        ['アセットマネジメント(AM)', '所有者のための戦略:事業計画、資本的支出、売却の時期。'],
        ['プロパティマネジメント(PM)', '日々の貸主業務:賃貸借、賃料、予算、テナントとの関係。'],
        ['ファシリティ/ビルマネジメント(FM/BM)', '建物そのものの運営:保守、清掃、警備、エネルギー。']
      ],
      pitfalls: [
        'リースアップ前に開発利益を数える。空室は何も生まず、借入金利は払い続けます。',
        'PMとFMを混同する。一方はテナントとお金を、もう一方は建物の設備を管理します。',
        '開発予算にソフトコストや金融費用を入れ忘れる。'
      ],
      uses: [
        '開発会社は土地を買う前に、コスト、リースアップ期間、出口価値をモデル化します。',
        '投資家はAMやPMを雇い、賃料・空室・費用の月次報告で管理します。',
        'FMチームは建物の寿命にわたる保守と修繕を計画します。'
      ],
      interview: [
        { q: 'プロパティマネジメントとファシリティマネジメントの違いは何ですか?', a: 'プロパティマネジメントはテナント、賃貸借、賃料、予算を扱います。ファシリティマネジメントは設備、保守、清掃、警備、エネルギーなど、建物そのものを動かし続けます。' },
        { q: '開発会社の利益はどこから生まれますか?', a: '総開発コストと、完成して賃貸された建物の価値との差からです。土地、許認可、工事、賃貸のリスクを負うことへの見返りです。' }
      ]
    }
  });
})();
