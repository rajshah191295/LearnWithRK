/* Power Generation & Power Plants track: Real-world lessons (level 'pro'): the Japan market and generation mix
 * since 2011, a client case (shortening a planned outage) and an incident (a unit trip at the summer peak).
 * Same lesson() builder as core.js (kept in each file so the level files stay independent): steps point at note
 * lines by key, and every step paints its full end state. Every number on stage comes from the fixed data below,
 * with checks that throw if they drift. Market shares are approximate and labelled so; companies, plants and
 * other figures are fictional. Prefix: tpowerplant-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowerplant-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="tpowerplant-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('power-plants ' + o.id + ': ノート行がありません: ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('power-plants ' + o.id + ': 項目が重複しています: ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('power-plants ' + o.id + ': 不明な ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    /* start state of everything any step changes */
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('power-plants ' + o.id + ': 開始値がありません: ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 10. Japan's generation mix since 2011 ======================= */
  /* approximate shares of generation, rounded to whole %: [label, nuclear, thermal, renewables incl. hydro] */
  var MIX = [['2010年度', 25, 65, 10], ['2014年度', 0, 88, 12], ['2023年度', 9, 69, 22]];
  MIX.forEach(function (m) { if (m[1] + m[2] + m[3] !== 100) throw new Error('pp-japan-mix: shares must add to 100'); });
  if (MIX[1][1] !== 0 || MIX[0][1] !== 25) throw new Error('pp-japan-mix: data drifted');
  var BX = 150, BW = 600, bs = function (p) { return p * BW / 100; };
  var MIXT = [['purple', 'nuclear'], ['red', 'thermal'], ['green', 'renewables']];
  var mixRow = function (r, y) {
    var m = MIX[r], x = BX, out = [['ml' + r, 20, y + 8, 120, 0, 'tpowerplant-cap', m[0]]];
    for (var s = 0; s < 3; s++) {
      var w = bs(m[s + 1]);
      out.push(['m' + r + s, x, y, Math.max(w, 2), 40, 'tpowerplant-bar ' + MIXT[s][0], w >= 50 ? m[s + 1] + '%' : '']);
      x += w;
    }
    return out;
  };
  var ROW = function (r) { return 'ml' + r + ' m' + r + '0 m' + r + '1 m' + r + '2'; };
  var TL = [['2012', '再エネの固定価格買取制度'], ['2012', '原子力規制委員会 発足'], ['2015', 'OCCTO 発足、初の原発再稼働'],
    ['2016', '小売の全面自由化'], ['2020', '送配電会社の法的分離'], ['2025', '第7次エネルギー基本計画']];
  var TLI = TL.map(function (t, k) { return 'tl' + k; }).join(' ');
  S.push(lesson({
    level: 'pro', id: 'pp-japan-mix', pre: 'r1', title: '2011年以降の日本の電源構成', pillar: '日本市場', file: 'japan-mix.md',
    tag: '2011年3月以降、日本の原子炉は停止し、<b>火力</b>がその穴を埋めました。その後は<b>再エネ</b>と<b>再稼働</b>が伸び、市場も開放されました。',
    notes: [
      ['h1', '# 2011年3月の前と後'],
      ['b1', '2011年以前、原子力は日本の電力のおよそ4分の1'],
      ['b2', '福島第一原子力発電所の事故後、原子炉が次々に停止'],
      ['b3', '2013年9月〜2015年8月は稼働中の原子炉ゼロ'],
      ['b4', 'LNG・石炭・石油火力が穴を埋め、燃料輸入が増加'],
      ['e1', ''],
      ['h2', '# その後の変化'],
      ['c1', '再稼働には原子力規制委員会の新規制基準への適合が必要（初は2015年）'],
      ['c2', '2012年の固定価格買取制度で太陽光が急増'],
      ['c3', '2016年4月に小売を全面自由化'],
      ['c4', '2020年4月に送配電部門を発電から法的分離'],
      ['p1', '第7次エネルギー基本計画（2025年）、2040年度の目標：再エネ40〜50%、原子力約20%、火力30〜40%'],
      ['e2', ''],
      ['h3', '# 2つの系統、2つの周波数'],
      ['f1', '東（北海道・東北・東京エリア）：50 Hz'],
      ['f2', '西（中部・北陸・関西・中国・四国・九州・沖縄エリア）：60 Hz'],
      ['f3', '周波数変換所がつなぐが、容量は限られる'],
      ['e3', ''],
      ['h4', '# まとめ'],
      ['t1', '数値は概数。最新の公式統計（METI / ANRE）を確認']
    ],
    items: mixRow(0, 70).concat(mixRow(1, 140)).concat(mixRow(2, 210)).concat([
      ['key', BX, 36, BW, 0, 'tpowerplant-axl', '<b>紫</b> 原子力 · <b>赤</b> 火力（LNG・石炭・石油）· <b>緑</b> 再エネ（水力含む）· 概数・四捨五入'],
      ['ev', 30, 280, 740, 0, 'card gray tpowerplant-box', ''],
      ['tline', 30, 190, 740, 3, 'tpowerplant-axis', '']
    ]).concat(TL.map(function (t, k) {
      return ['tl' + k, 24 + k * 126, 90, 118, 0, 'card ' + (k % 2 ? 'purple' : 'blue') + ' tpowerplant-box', hd(t[0]) + '<div class="tpowerplant-li">' + t[1] + '</div>'];
    })).concat([
      ['east', 60, 80, 300, 150, 'tpowerplant-node blue', '50 Hz · 東<small>北海道 · 東北 · 東京エリア</small>'],
      ['west', 440, 80, 300, 150, 'tpowerplant-node amber', '60 Hz · 西<small>中部 · 北陸 · 関西 · 中国 · 四国 · 九州 · 沖縄</small>'],
      ['conv', 330, 250, 140, 0, 'tpowerplant-tag gray', '周波数変換所 ⇄'],
      ['plan', 150, 70, 500, 0, 'card green tpowerplant-box', hd('第7次エネルギー基本計画（2025年2月）· 2040年度の目標') +
        li('再エネ <b>40〜50%</b>') + li('原子力 <b>約20%</b>') + li('火力 <b>30〜40%</b>（水素・アンモニアなど低炭素燃料も活用）')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>火力が今も最大、再エネと再稼働が増加中</span>']
    ]),
    wires: [['wconv', 'M 362 160 L 438 160', 'tpowerplant-pow']],
    steps: [
      { k: ['h1', 'b1'], say: '<b>2010年度</b>ごろ、原子力は日本の電力の<b>約4分の1</b>、火力は約3分の2、残りは再エネ（主に水力）でした。',
        on: 'key ' + ROW(0) },
      { k: 'b2', say: '<b>2011年3月11日</b>、東日本大震災と津波により<b>福島第一</b>原子力発電所の事故が起きました。その後数か月で、全国の原子炉が次々に停止しました。',
        on: 'key ' + ROW(0) + ' ev',
        set: { ev: li('<b>2011年3月：</b>地震、津波、福島第一原子力発電所の事故。他の原子炉も点検で停止し、再稼働しませんでした。') } },
      { k: 'b3', say: '<b>2013年9月から2015年8月</b>まで、日本で稼働する原子炉はありませんでした。2014年度の原子力の比率は<b>ゼロ</b>です。',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ev', flash: 'm10',
        set: { ev: li('<b>2014年度：</b>原子力 <b>0%</b>。古い石油火力も含め、火力がフル稼働で穴を埋めました。') } },
      { k: 'b4', say: '火力は約<b>' + MIX[1][2] + '%</b>まで増えました。日本はLNG・石炭・石油のほぼすべてを輸入するため、燃料輸入が増え、電気料金とCO₂も上がりました。',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ev', flash: 'm11', tone: { ev: 'red' },
        set: { ev: li('<b>代償：</b>輸入燃料の増加、電気料金の上昇、CO₂の増加。エネルギー安全保障が国民的な話題になりました。') } },
      { k: 'c2', say: '<b>2012年</b>に<b>固定価格買取制度</b>が再エネ電気の価格を保証し、太陽光が屋根や遊休地を中心に急速に増えました。',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ev', tone: { ev: 'green' },
        set: { ev: li('<b>2012年 固定価格買取制度（FIT）：</b>再エネ電気を長期間、固定価格で買い取る制度。太陽光が急増し、その後は市場連動のプレミアム（FIP）へ移行しました。') } },
      { k: 'c1', say: '原子炉は<b>原子力規制委員会</b>の新規制基準に適合して初めて再稼働でき、最初は2015年でした。<b>2023年度</b>は原子力約 ' + MIX[2][1] + '%、火力約 ' + MIX[2][2] + '%、再エネ約 ' + MIX[2][3] + '%.',
        on: 'key ' + ROW(0) + ' ' + ROW(1) + ' ' + ROW(2) + ' ev', tone: { ev: 'purple' },
        set: { ev: li('<b>再稼働：</b>各原子炉に原子力規制委員会の許可と、多くの場合地元の同意が必要なため、戻るペースは遅めです。比率は概数・四捨五入です。') } },
      { k: ['h2', 'c3', 'c4'], say: '市場も変わりました。2015年に全国の系統機関（<b>OCCTO</b>）、2016年に<b>小売全面自由化</b>、2020年に<b>送配電会社の分離</b>です。',
        on: 'tline ' + TLI },
      { k: ['h3', 'f1', 'f2', 'f3'], say: '日本ならではの事情：東は<b>50 Hz</b>、西は<b>60 Hz</b>です。周波数変換所でつながっていますが、融通できる電力には限りがあり、2011年に問題となりました。',
        on: 'east west conv', w: 'wconv' },
      { k: ['p1', 'h4', 't1'], say: '2025年の計画は、2040年度に再エネ<b>40〜50%</b>、原子力約<b>20%</b>、火力<b>30〜40%</b>を目指しています。数値を引用する前に、必ず最新の公式統計を確認しましょう。',
        on: 'plan moral', wait: 4800 }
    ]
  }));

  /* ======================= 11. Client case: shortening a planned outage ======================= */
  /* Seto Bay Power (fictional), Unit 3, 450 MW CCGT. Tasks: [id, name, days, predecessors] */
  var TK = [['A', '停止・冷却', 3, []], ['B', 'ガスタービン開放', 5, ['A']], ['C', '高温部品', 12, ['B']],
    ['D', '組立', 6, ['C']], ['E', '発電機点検', 14, ['A']], ['F', '排熱回収ボイラー・弁', 16, ['A']], ['G', '起動・試験', 3, ['D', 'E', 'F']]];
  var plan = function (cDays) {
    var es = {}, ef = {}, ix = {};
    TK.forEach(function (t, k) { ix[t[0]] = k; });
    TK.forEach(function (t) {
      var d = t[0] === 'C' ? cDays : t[2];
      es[t[0]] = t[3].reduce(function (m, p) { return Math.max(m, ef[p]); }, 0);
      ef[t[0]] = es[t[0]] + d;
    });
    var end = ef.G, fl = {};
    fl.E = es.G - ef.E; fl.F = es.G - ef.F;
    return { es: es, ef: ef, end: end, fl: fl };
  };
  var P0 = plan(12), P1 = plan(8), P2 = plan(13);
  var MW_U = 450, MARGIN = 3000, DAYS_SAVED = P0.end - P1.end, VALUE = DAYS_SAVED * MW_U * 24 * MARGIN, FEE = 60000000, NET = VALUE - FEE;
  if (P0.end !== 29 || P1.end !== 25 || P2.end !== 30 || P0.fl.E !== 9 || P0.fl.F !== 7 || P1.fl.F !== 3 || VALUE !== 129600000 || NET !== 69600000) throw new Error('pp-outage-case: data drifted');
  var GX = 220, GD = 18, GY = 64, GR = 38;
  var gbar = function (t, k, p) { var d = p.ef[t[0]] - p.es[t[0]]; return { left: (GX + p.es[t[0]] * GD) + 'px', width: (d * GD - 2) + 'px' }; };
  var GANTT = TK.map(function (t, k) { return 'gl' + k + ' gb' + k; }).join(' ');
  var CRIT = ['A', 'B', 'C', 'D', 'G'];
  var critTone = {}; TK.forEach(function (t, k) { critTone['gb' + k] = CRIT.indexOf(t[0]) >= 0 ? 'red' : 'blue'; });
  var css0 = {}; TK.forEach(function (t, k) { css0['gb' + k] = gbar(t, k, P0); });
  var cssP1 = {}; TK.forEach(function (t, k) { cssP1['gb' + k] = gbar(t, k, P1); });
  var endX = function (p) { return { left: (GX + p.end * GD - 2) + 'px' }; };
  var flX = function (p, t) { return { left: (GX + p.ef[t] * GD + 6) + 'px' }; };
  css0.gend = endX(P0); css0.fE = flX(P0, 'E'); css0.fF = flX(P0, 'F');
  cssP1.gend = endX(P1); cssP1.fE = flX(P1, 'E'); cssP1.fF = flX(P1, 'F');
  S.push(lesson({
    level: 'pro', id: 'pp-outage-case', pre: 'r2', title: '顧客事例：定期点検停止を短くする', pillar: '顧客プロジェクト', file: 'outage-case.md',
    tag: '日本の発電会社から、<b>29日間</b>のガスタービン点検停止を短くしたいと相談されます。<b>クリティカルパス</b>を見つけて短縮し、<b>1日ごとの価値</b>を金額にし、安全の範囲は守ります。',
    notes: [
      ['h1', '# 顧客'],
      ['k1', '瀬戸ベイ電力（架空）：3号機、450 MWのコンバインドサイクル'],
      ['k2', '依頼：安全を削らずに29日間のガスタービン停止を短縮'],
      ['e1', ''],
      ['h2', '# 工程表をつくる'],
      ['s1', '作業、所要日数、それぞれが何を待つかを書き出す'],
      ['s2', 'クリティカルパス = 最長の連鎖。全体の長さを決める'],
      ['s3', 'クリティカルパス外の作業には余裕（フロート）がある'],
      ['e2', ''],
      ['h3', '# 選択肢'],
      ['o1', '現地補修ではなく補修済み部品と交換'],
      ['o2', 'シフト追加はクリティカルパスの作業だけ'],
      ['o3', '1日の価値：MW × 24 h × 利幅'],
      ['o4', '開放時に見つかるリスクに備える'],
      ['e3', ''],
      ['h4', '# 日本のプロジェクトでの注意'],
      ['j1', '範囲は早めに顧客とタービンメーカー（OEM）と合意'],
      ['j2', '法定検査の項目と記録は完全に'],
      ['j3', '顧客の様式で、日本語で、担当を明確にして報告'],
      ['e4', ''],
      ['h5', '# まとめ'],
      ['t1', 'クリティカルパスを短縮し、1日を金額にし、安全範囲は守る']
    ],
    items: [
      ['client', 150, 90, 500, 0, 'card blue tpowerplant-box', hd('瀬戸ベイ電力 · 3号機（架空）') + li('450 MW コンバインドサイクル、ガスタービン本格点検') +
        li('<b>現状：</b>毎春29日間停止') + li('<b>依頼：</b>停止を短く、安全・点検範囲は同じ') + li('<b>あなた：</b>停止計画のコンサルタント')],
      ['gtitle', GX, 30, 540, 0, 'tpowerplant-cap', '日数 →  1行 = 1作業']
    ].concat(TK.map(function (t, k) { return ['gl' + k, 20, GY + k * GR + 4, 190, 0, 'tpowerplant-cap', t[0] + ' · ' + t[1]]; }))
      .concat(TK.map(function (t, k) { return ['gb' + k, GX, GY + k * GR, 20, 28, 'tpowerplant-bar gray', '']; }))
      .concat([
        ['gend', 0, GY - 10, 3, TK.length * GR + 4, 'tpowerplant-vline', '<span>日数 ' + P0.end + '</span>'],
        ['fE', GX + P0.ef.E * GD + 6, GY + 4 * GR + 4, 94, 0, 'tpowerplant-axl', '余裕 ' + P0.fl.E + ' 日'],
        ['fF', GX + P0.ef.F * GD + 6, GY + 5 * GR + 4, 94, 0, 'tpowerplant-axl', '余裕 ' + P0.fl.F + ' 日'],
        ['note', 30, 340, 740, 0, 'card gray tpowerplant-box', ''],
        ['jp', 150, 70, 500, 0, 'card purple tpowerplant-box', hd('日本の発電会社と働く') + li('範囲は早めに顧客とタービンメーカー（OEM）と合意') +
          li('<b>法定検査</b>の項目と記録はすべて守る') + li('顧客の様式で、日本語で、担当と期日を明確にして報告')],
        ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>クリティカルパスを短縮し、1日を金額にし、安全範囲は守る</span>']
      ]),
    css0: css0,
    steps: [
      { k: ['h1', 'k1', 'k2'], say: '顧客の<b>瀬戸ベイ電力</b>は、毎春ガスタービン点検のため3号機を<b>' + P0.end + ' 日間</b>停止しています。もっと短く、安全にできないか、という相談です。',
        on: 'client' },
      { k: ['h2', 's1'], say: 'まず、すべての作業、所要日数、何を待つかを書き出します。発電機とボイラーの作業はタービン作業と<b>並行</b>して進められます。',
        on: 'gtitle ' + GANTT },
      { k: 's2', say: '<b>クリティカルパス</b>は最長の連鎖です：停止、開放、部品、組立、起動 = <b>' + P0.end + ' 日</b>。この連鎖だけが停止期間を決めます。',
        on: 'gtitle ' + GANTT + ' gend', tone: critTone },
      { k: 's3', say: '発電機とボイラーの作業には<b>フロート</b>があります（' + P0.fl.E + ' と ' + P0.fl.F + ' 日）。これらを速めても、復帰日はまったく変わりません。',
        on: 'gtitle ' + GANTT + ' gend fE fF' },
      { k: ['h3', 'o1'], say: '選択肢：高温部品を現地で補修する代わりに、メーカーの<b>補修済みセットと交換</b>します。作業Cは12日から<b>8日</b>に短縮されます。',
        on: 'gtitle ' + GANTT + ' gend fE fF', css: cssP1, flash: 'gb2', set: { gend: '<span>日数 ' + P1.end + '</span>', fE: '余裕 ' + P1.fl.E + ' 日', fF: '余裕 ' + P1.fl.F + ' 日' } },
      { k: 'o2', say: '停止期間は<b>' + P1.end + ' 日</b>になりました。ボイラー作業のフロートは残り<b>' + P1.fl.F + ' 日</b>だけ。注意しないと新しいクリティカルパスになります。追加シフトは終了日を動かす作業にだけ入れます。',
        on: 'gtitle ' + GANTT + ' gend fE fF note', flash: 'fF',
        set: { note: li('新しい期間 <b>' + P1.end + ' 日</b>（−' + DAYS_SAVED + '）。ボイラーのフロートは<b>' + P1.fl.F + ' 日</b>のみ：ほぼクリティカル。') } },
      { k: 'o3', say: '金額にすると： ' + DAYS_SAVED + ' 日 × ' + MW_U + ' MW × 24 h × ¥' + fmt(MARGIN) + '/MWh の利幅 = <b>¥' + (VALUE / 1e6).toFixed(1) + 'M</b>。交換費用 ¥' + FEE / 1e6 + 'M を引くと正味 <b>¥' + (NET / 1e6).toFixed(1) + 'M</b> です。',
        on: 'gtitle ' + GANTT + ' gend fE fF note', tone: { note: 'green' },
        set: { note: li(DAYS_SAVED + ' 日 × ' + MW_U + ' MW × 24 h × ¥' + fmt(MARGIN) + ' = <b>¥' + (VALUE / 1e6).toFixed(1) + 'M</b> − ¥' + (FEE / 1e6) + 'M（手数料）= 正味 <b>¥' + (NET / 1e6).toFixed(1) + 'M</b>') } },
      { k: 'o4', say: 'リスク：タービンを開けると、交換セット外の部品に亀裂が見つかるかもしれません。その作業が<b>+5日</b>となり、停止は<b>' + P2.end + ' 日</b>になります。停止が始まる前にプランBを合意しておきます。',
        on: 'gtitle ' + GANTT + ' gend fE fF note', tone: { note: 'amber' },
        set: { note: li('<b>リスク：</b>交換セット外の亀裂で5日追加 → <b>' + P2.end + ' 日</b>。<b>プランB：</b>今のうちにメーカーと予備部品を確保し、点検後の9日目に判断。') } },
      { k: ['h4', 'j1', 'j2', 'j3', 'h5', 't1'], say: '日本では、範囲を早めに顧客・メーカーと合意し、<b>法定検査</b>の項目は決して削らず、顧客の様式で報告します。短く、金額で示し、同じだけ安全に。',
        on: 'jp moral', wait: 4800 }
    ]
  }));

  /* ======================= 12. Incident: a unit trips at the summer peak ======================= */
  var U2 = 600, GRID = 20000, LOSS = Math.round(1000 * U2 / GRID) / 10;
  /* grid frequency after the trip (fictional 60 Hz area): [seconds after the trip, Hz] */
  var FQ = [[0, 60.00], [2, 59.70], [5, 59.62], [10, 59.75], [30, 59.85], [60, 59.92], [300, 60.00]];
  var NADIR = Math.min.apply(null, FQ.map(function (p) { return p[1]; })), NK = FQ.findIndex(function (p) { return p[1] === NADIR; });
  if (LOSS !== 3 || NADIR !== 59.62 || NK !== 2) throw new Error('pp-trip-incident: data drifted');
  var FX = 360, FSX = 66, fx = function (k) { return FX + k * FSX; }, fy = function (f) { return Math.round(110 + (60.05 - f) * 400); };
  var fpath = function (a, b) { var p = []; for (var k = a; k <= b; k++) p.push(fx(k) + ' ' + fy(FQ[k][1])); return 'M ' + p.join(' L '); };
  var WHY = [['なぜユニットはトリップした？', '給水ポンプBが故障し、保護装置がユニットを停止'], ['なぜポンプは故障した？', '軸受が過熱：潤滑油の汚れ'],
    ['なぜ油が汚れた？', '油フィルター交換が抜けていた'], ['なぜ抜けた？', 'CMMSの計画変更で作業が消えた']];
  var FCH = 'ftitle fax f60 fnad ' + FQ.map(function (p, k) { return 'ft' + k; }).join(' ');
  S.push(lesson({
    level: 'pro', id: 'pp-trip-incident', pre: 'r3', title: 'インシデント：夏のピークにユニットがトリップ', pillar: 'インシデント', file: 'trip-incident.md',
    tag: '大きなユニットが<b>トリップ</b>すると、系統の周波数は数秒で下がります。系統が応答し、運転員はユニットを<b>安全</b>にして給電指令に連絡し、発電所は根本原因から<b>学びます</b>。',
    notes: [
      ['h1', '# 14:05、暑い8月の午後'],
      ['i1', '2号機（600 MW、架空）がトリップ：給水ポンプが故障し保護装置が停止'],
      ['i2', '系統は一瞬で600 MWを失い、周波数が低下'],
      ['e1', ''],
      ['h2', '# 系統の応答'],
      ['g1', '他ユニットのガバナが数秒で出力を追加'],
      ['g2', '系統運用者が呼ぶ予備力が数分で引き継ぐ'],
      ['g3', '周波数が下がりすぎると自動の負荷遮断が系統を守る'],
      ['e2', ''],
      ['h3', '# 中央制御室では'],
      ['c1', 'ユニットの安全を確認：タービン停止、ボイラー安全化'],
      ['c2', '給電指令所に連絡：失ったMW、復帰見込み'],
      ['c3', '調査のためにログと警報記録を保存'],
      ['e3', ''],
      ['h4', '# 事後'],
      ['a1', '根本原因分析：なぜポンプは壊れ、なぜ早期警告がなかったか？'],
      ['a2', '原因を直し、教訓を全発電所で共有'],
      ['a3', '北海道、2018年：地震後、大型発電所の喪失が全域停電につながった'],
      ['e4', ''],
      ['h5', '# まとめ'],
      ['t1', 'ユニットを安全に、系統に連絡、教訓を学ぶ']
    ],
    items: [
      ['unit', 30, 60, 270, 0, 'card green tpowerplant-box', ''],
      ['mw', 30, 210, 270, 34, 'tpowerplant-bar green', ''],
      ['mwl', 30, 250, 270, 0, 'tpowerplant-axl', '2号機の出力'],
      ['ftitle', FX, 40, 420, 0, 'tpowerplant-cap', '系統周波数（Hz）· トリップ後の秒数'],
      ['fax', FX, 300, 6 * FSX + 10, 2, 'tpowerplant-axis', ''],
      ['f60', FX, fy(60), 6 * FSX + 10, 2, 'tpowerplant-hline green', '<span>60.00 Hz</span>'],
      ['fnad', fx(NK) - 7, fy(NADIR) - 7, 14, 14, 'tpowerplant-dot red', '']
    ].concat(FQ.map(function (p, k) { return ['ft' + k, fx(k) - 26, 306, 52, 0, 'tpowerplant-axl', p[0] + ' s']; })).concat([
      ['nlab', fx(NK) - 20, fy(NADIR) + 10, 110, 0, 'tpowerplant-axl', '<b>' + NADIR.toFixed(2) + ' Hz</b>'],
      ['gcard', 30, 330, 740, 0, 'card blue tpowerplant-box', ''],
      ['chk', 30, 60, 360, 0, 'card amber tpowerplant-box', hd('中央制御室 · 最初の15分') + li('✓ タービン停止、ターニング運転中') + li('✓ ボイラー安全化、ドラム水位正常') +
        li('✓ けが人なし、現場運転員が確認') + li('✓ 警報リストとログを保存')],
      ['call', 410, 60, 360, 0, 'card blue tpowerplant-box', hd('給電指令所への連絡 · 14:09') + li('「Minato 2号機、14:05にトリップ。600 MW喪失。」') + li('「原因：給水ポンプB。ユニットは安全。」') + li('「最短復帰 22:00、後ほど確定します。」')],
      ['moral', 0, 404, 800, 0, 'moral tpowerplant-moral', '<span>安全に、系統に連絡、教訓を学ぶ</span>'],
      ['hok', 30, 300, 740, 0, 'card red tpowerplant-box', li('<b>北海道、2018年9月：</b>大地震の後、大型の石炭火力などが失われ、全域停電（ブラックアウト）が起きました。国として検証が行われ、系統の安全対策が強化されました。')]
    ]).concat(WHY.map(function (w, k) { return ['why' + k, 30 + k * 190, 90, 175, 0, 'card ' + (k === 3 ? 'red' : 'gray') + ' tpowerplant-box', hd(w[0]) + li(w[1])]; })),
    wires: [['wf1', fpath(0, NK), 'tpowerplant-hot'], ['wf2', fpath(NK, 4), 'tpowerplant-pow'], ['wf3', fpath(4, 6), 'tpowerplant-ok']],
    css0: { mw: { width: '270px' } },
    steps: [
      { k: ['h1', 'i1'], say: '暑い8月の午後14:05。2号機の<b>給水ポンプB</b>が故障します。ボイラーに水が送れなくなり、保護システムがユニットを<b>トリップ</b>させます。',
        on: 'unit mw mwl', css: { mw: { width: '2px' } }, tone: { unit: 'red', mw: 'red' },
        set: { unit: hd('2号機 · トリップ 14:05') + '<div class="tpowerplant-big">' + U2 + ' → 0 MW</div>' + li('最初の警報：給水ポンプBトリップ') } },
      { k: 'i2', say: '系統は一瞬で ' + U2 + ' MW（' + LOSS + '%、需要 ' + fmt(GRID) + ' MW に対して）を失います。供給が需要を下回り、<b>周波数が下がります</b>：<b>' + NADIR.toFixed(2) + ' Hz</b>まで、 ' + FQ[NK][0] + ' 秒以内に。',
        on: 'unit mw mwl ' + FCH + ' nlab', w: 'wf1', css: { mw: { width: '2px' } }, tone: { unit: 'red', mw: 'red' } },
      { k: ['h2', 'g1'], say: '数秒のうちに、運転中の他のユニットの<b>ガバナ</b>が低下を感じ取り、自動で出力を上げます。低下が止まり、周波数は戻り始めます。',
        on: 'unit mw mwl ' + FCH + ' nlab gcard', w: 'wf1 wf2',
        set: { gcard: li('<b>秒単位：</b>運転中の全ユニットのガバナが周波数に自ら反応し、回転の慣性が低下を緩めます。') } },
      { k: 'g2', say: '数分かけて系統運用者が<b>予備力</b>を呼び出し、水力やガスのユニットが出力を上げて、周波数は<b>60.00 Hz</b>に戻ります（約 ' + FQ[6][0] / 60 + ' 分後）。',
        on: 'unit mw mwl ' + FCH + ' nlab gcard', w: 'wf1 wf2 wf3', tone: { gcard: 'green' },
        set: { gcard: li('<b>分単位：</b>この瞬間のために確保された予備力が、失われた600 MWを置き換えます。周波数は60.00 Hzに回復。') } },
      { k: 'g3', say: 'もし喪失がもっと大きく周波数が下がり続けたら、リレーが<b>負荷を遮断</b>します。系統全体の崩壊を防ぐため、一部の需要家を意図的に切り離すのです。',
        on: 'unit mw mwl ' + FCH + ' nlab gcard', w: 'wf1 wf2 wf3', tone: { gcard: 'red' },
        set: { gcard: li('<b>最後の砦：</b>周波数低下リレーが設定値で負荷のブロックを切り離し、残りの系統を守ります。') } },
      { k: ['h3', 'c1', 'c3'], say: '中央制御室では、まずユニットを<b>安全</b>にします：タービンを停止してターニング運転、ボイラーを安全化、人員を確認、記録を保存。',
        on: 'chk' },
      { k: 'c2', say: '次に<b>給電指令所に連絡</b>します：何を失ったか、分かれば原因、いつ復帰できるか。短く、事実だけを伝え、後で確定させます。',
        on: 'chk call', send: [['chk', 'call', '報告']] },
      { k: ['h4', 'a1', 'a2'], say: '事後は、直せることにたどり着くまで<b>なぜ</b>を繰り返します。ここでの本当の原因は、油フィルター作業を黙って消してしまった<b>CMMSの計画変更</b>です。',
        on: 'why0 why1 why2 why3', flash: 'why3' },
      { k: ['a3', 'h5', 't1'], say: 'トリップは日常的に起こりますが、ブラックアウトは起こしてはなりません。<b>2018年</b>の北海道は、一度に多くの発電を失うと何が起きるかを示しました。安全に、系統に連絡し、教訓を学びましょう。',
        on: 'why0 why1 why2 why3 hok moral', wait: 4800 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-japan-mix': {
      facts: [['METI / ANRE', '経済産業省と資源エネルギー庁：エネルギー政策と統計'],
        ['NRA', '原子力規制委員会。2012年発足'], ['OCCTO', '電力広域的運営推進機関。2015年発足'],
        ['FIT / FIP', '再エネの固定価格買取制度（2012年〜）とフィード・イン・プレミアム（2022年〜）'],
        ['法的分離', '2020年4月から大手電力の送配電事業は別会社に'], ['50 / 60 Hz', '東日本は50 Hz、西日本は60 Hz']],
      pitfalls: ['年度と出典なしに電源比率を引用する：構成は毎年変わる。', '「再エネ」を太陽光と風力だけと考える：日本では水力が大きな割合を占める。',
        '東西で自由に電力を融通できると思い込む：50/60 Hzの変換設備が制約になる。'],
      uses: ['顧客への提案を市場の背景説明から始める。', '海外チームに、なぜ日本では今もLNGと石炭が重要かを説明する。', 'プロジェクト計画が国の目標に合っているか確認する。'],
      interview: [{ q: 'なぜ2011年以降、日本で火力発電が増えたのですか？', a: '福島第一原子力発電所の事故後に原子炉が停止し、新しい安全審査に合格するまで再稼働できなかったため、失われた発電の大半をLNG・石炭・石油火力が補いました。' },
        { q: 'なぜ東日本と西日本は簡単に電力を融通できないのですか？', a: '50 Hzと60 Hzで周波数が異なるため、電力は容量の限られた周波数変換所を通る必要があるからです。' }]
    },
    'pp-outage-case': {
      facts: [['クリティカルパス', '依存関係のある作業の最長の連鎖。全体の長さを決める'], ['フロート（余裕）', '終了日を動かさずに作業が遅れてもよい日数'],
        ['OEM', '機器の製造元。例：ガスタービンのメーカー'], ['高温部点検', 'ガスタービンの最も高温になる部分の部品点検'],
        ['部品交換方式', '補修済みセットを取り付け、取り外したセットは後で補修する方式'], ['逸失利益', '停止中に得られなかった MW × 時間 ×（価格 − 運転費）']],
      pitfalls: ['フロートのある作業を速める：お金を使っても1日も縮まない。', '準クリティカルな経路を忘れる：1つを短縮すると別の経路がクリティカルになる。',
        '日数を稼ぐために点検範囲を削る：リスクが後の計画外停止に移るうえ、法定項目は削れない。'],
      uses: ['停止計画・工程管理ソフトのプロジェクト。', '予備部品プールのビジネスケース。', '担当と期日を明記した日本語の顧客報告。'],
      interview: [{ q: '2つの作業が並行しており、片方には7日のフロートがあります。クリティカルな方を4日短縮すると、フロートはどうなりますか？', a: '並行作業のフロートは4日減って3日になります。クリティカルな連鎖を7日より多く短縮すると、並行作業が新しいクリティカルパスになります。' },
        { q: '停止1日の価値はどう計算しますか？', a: 'ユニットのMWに24時間と、1 MWhあたりの利幅を掛けます。450 MW、¥3,000/MWhなら1日あたり約¥32.4M（百万円単位）です。' }]
    },
    'pp-trip-incident': {
      facts: [['トリップ', '保護システムによる自動の即時停止'], ['周波数の最下点', '発電を急に失った後に到達する最も低い周波数'],
        ['ガバナ応答', '周波数が下がったときの運転中ユニットの自動出力増加'], ['予備力', '系統運用者が呼び出せるよう待機している容量'],
        ['周波数低下時の負荷遮断（UFR）', '系統を守るため、設定周波数で負荷を切り離すリレー'], ['RCA', '根本原因分析。例：「なぜなぜ5回」やフォールトツリー']],
      pitfalls: ['原因が分からず、安全も確認できないまま再起動する。', '根本原因分析を「ポンプが壊れた」で止める。',
        '証拠を失う：警報リストとヒストリアンのデータは早めに保存する。'],
      uses: ['インシデント報告と全社への教訓をまとめる。', 'ヒストリアンと警報データからインシデントの時系列画面を設計する。', '保守作業がCMMSから黙って消えないか確認する。'],
      interview: [{ q: '大きなユニットがトリップすると、なぜ周波数が下がるのですか？', a: '需要が急に発電を上回ります。足りないエネルギーは回転機が減速することで供給されるため、ガバナと予備力がバランスを戻すまで周波数が下がります。' },
        { q: 'トリップ後、中央制御室で最初にすることは何ですか？', a: 'ユニットが安全かつ正しく停止したか確認し、人と現場を確認し、給電指令所に失った出力と復帰見込みを伝え、調査のためにログと警報を保存します。' }]
    }
  });
})();
