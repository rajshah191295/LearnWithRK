/* Oil & Gas track: Real-world lessons (level 'pro'): a night-shift compressor trip, the Japan market, and a client project (a daily refinery margin dashboard).
 * Same conventions as core.js: notes lines found by key, every step paints its full end state (lesson() works
 * out the complete state of every item for every step), numbers from fixed data with checks that throw, and
 * sentences with numbers built with F(...). People, companies and figures are fictional examples.
 * Every class and id starts with toilgas- (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'toilgas-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="toilgas-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var F = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('oil-gas ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('oil-gas ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('oil-gas ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('oil-gas ' + o.id + ': no start value for ' + k + ' ' + p);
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

  /* ======================= 1. Incident: a compressor trip at night ======================= */
  /* fictional Minato platform: normal output and the compressor's share (boe/day), oil price, inspection hours */
  var NORM = 43500, KLOSS = 12000, DOWN = NORM - KLOSS, OPR = 70, PER_H = KLOSS / 24, COST_H = PER_H * OPR;
  var INSP_H = 8, COST_B = PER_H * INSP_H * OPR;
  /* option A, restart at once: chance of damage, days lost if damaged */
  var P_DMG = 0.1, D_DMG = 14, COST_DMG = KLOSS * D_DMG * OPR, COST_A = Math.round(COST_DMG * P_DMG);
  if (DOWN !== 31500 || PER_H !== 500 || COST_H !== 35000 || COST_B !== 280000 || COST_DMG !== 11760000 || COST_A !== 1176000) throw new Error('og-incident: data drifted');
  var EV = [['02:10', 'トリップ'], ['02:15', '安全化'], ['02:40', '選択肢'], ['03:00', '決定'], ['11:00', '再起動']];
  var EV_ITEMS = EV.map(function (e, k) { return ['e' + k, 22 + k * 154, 24, 140, 46, 'toilgas-node gray', e[1] + '<small>' + e[0] + '</small>']; });
  var EVS = EV_ITEMS.map(function (e) { return e[0]; }).join(' ') + ' eax';
  var PSC2 = 0.012, pw = function (v) { return Math.round(v * PSC2) + 'px'; };
  var WHY = ['コンプレッサーがトリップした', '軸受温度が高すぎた', '潤滑油の流量が少なすぎた', '潤滑油フィルターが詰まった', 'フィルター交換を3か月から6か月に延ばし、MOC審査をしなかった'];
  var WHY_ITEMS = WHY.map(function (w, k) { return ['y' + k, 30 + k * 14, 96 + k * 54, 440 - k * 14, 0, 'toilgas-tag ' + (k === 4 ? 'red' : 'amber'), F('<b>なぜ{0}？</b>{1}', k + 1, w)]; });
  var WHYS = WHY_ITEMS.map(function (w) { return w[0]; }).join(' ');
  var BAR = 'plab prod pval';
  S.push(lesson({
    level: 'pro', id: 'og-incident', pre: 'p1', title: 'インシデント：深夜2時のコンプレッサートリップ', pillar: 'インシデント', file: 'incident.md',
    tag: '重要な機械がトリップしたら、夜勤はまずプラントを<b>安全に</b>し、それから早期再起動と<b>より大きな故障のリスク</b>を天秤にかけます。',
    notes: [
      ['h1', '# 02:10 · トリップ'],
      ['i1', 'ガスコンプレッサーK-101がトリップ。生産が4分の1減る'],
      ['i2', 'まず：安全な状態、余剰ガスはフレアへ、全員の所在確認'],
      ['b1', ''],
      ['h2', '# 判断'],
      ['c1', '停止の1時間ごとに生産繰延のコストがかかる'],
      ['c2', 'A：今すぐ再起動 · B：まず8時間点検'],
      ['c3', '最初の数字だけでなく期待コストで比べる'],
      ['b2', ''],
      ['h3', '# 修理'],
      ['f1', '点検で潤滑油フィルターの詰まりが見つかる'],
      ['b3', ''],
      ['h4', '# 根本原因：なぜを5回問う'],
      ['r1', '真の原因はフィルターではなく、審査されなかった変更'],
      ['b4', ''],
      ['h5', '# 関係者に知らせ続ける'],
      ['m1', '短い報告：何が起きたか、影響、対応、次回報告'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['t1', 'まず安全、次に数字で判断、そして原因を直す']
    ],
    items: EV_ITEMS.concat([
      ['eax', 22, 46, 756, 2, 'toilgas-axis', ''],
      ['plab', 30, 92, 400, 0, 'toilgas-cap', 'プラットフォーム生産量 · boe/日'],
      ['prod', 30, 116, NORM * PSC2, 30, 'toilgas-bar green', ''],
      ['pval', 560, 120, 220, 0, 'toilgas-cap', '<b>' + fmt(NORM) + '</b>'],
      ['info', 30, 170, 740, 0, 'card red toilgas-box', ''],
      ['oa', 30, 170, 360, 0, 'card amber toilgas-box', hd('A · 今すぐ再起動') + li('1時間以内に生産が戻る。') + li(F('原因が残っていれば：<b>{0}%の確率</b>で損傷し、{1}日停止。', P_DMG * 100, D_DMG))],
      ['ob', 410, 170, 360, 0, 'card blue toilgas-box', hd('B · まず点検') + li(F('点検のため<b>{0}時間</b>停止。', INSP_H)) + li('原因を見つけて直してから再起動する。')],
      ['ex', 30, 300, 740, 0, 'card purple toilgas-box', hd('期待コスト') + li(F('A: {0}% × ${1} = <b>${2}</b> · B: {3} h × ${4} = <b>${5}</b>', P_DMG * 100, fmt(COST_DMG), fmt(COST_A), INSP_H, fmt(COST_H), fmt(COST_B)))],
      ['moc', 520, 96, 250, 0, 'card red toilgas-box', hd('仕組みを直す') + li('3か月ごとのフィルター交換に戻す。') + li('保守間隔の変更を<b>MOC</b>の対象にする。') + li('他の機械にも同じ変更がないか確認する。')],
      ['rep', 30, 96, 740, 0, 'card blue toilgas-box', hd('管理者とパートナーへの報告 · 06:00') + li('<b>何が</b>：K-101が02:10にトリップ。負傷者なし、ガス漏えいなし。') +
        li(F('<b>影響</b>：生産 日量{0} → {1} boe。', fmt(NORM), fmt(DOWN))) + li(F('<b>対応</b>：点検中、再起動見込みは{0}頃。', EV[4][0])) + li('<b>次回報告</b>：10:00、変化があればそれより早く。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>まず安全、次に数字で判断、そして原因を直す</span>']
    ]).concat(WHY_ITEMS),
    css0: { prod: { width: pw(NORM) } },
    steps: [
      { k: ['h1', 'i1'], say: F('<b>02:10</b>。ガスコンプレッサーK-101がトリップします。プラットフォームの生産は{0}から<b>日量{1} boe</b>に落ちます。', fmt(NORM), fmt(DOWN)),
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', prod: 'red' }, css: { prod: { width: pw(DOWN) } }, flash: 'e0',
        set: { pval: '<b>' + fmt(DOWN) + '</b>', info: hd('制御室の警報') + li('コンプレッサーが自身の保護機能で止まります。これがトリップです。') + li('出荷できないガスは、どこか安全な場所へ送る必要があります。') } },
      { k: 'i2', say: '最初の数分はバレルではなく<b>安全</b>のためにあります。プラントを安全な状態にし、余剰ガスをフレアへ送り、全員の所在を確認します。',
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', e1: 'green', prod: 'red' }, css: { prod: { width: pw(DOWN) } },
        set: { pval: '<b>' + fmt(DOWN) + '</b>', info: hd('安全にする') + li('トリップ手順に従い、漏えいと警報を確認します。') + li('人員点呼：乗船者全員の所在を確認します。') } },
      { k: ['h2', 'c1'], say: F('次は時計です。日量{0} boeの損失は<b>1時間{1} boe</b>、1バレル${3}なら約<b>1時間${2}</b>です。', fmt(KLOSS), PER_H, fmt(COST_H), OPR),
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', e1: 'green', prod: 'red', info: 'amber' }, css: { prod: { width: pw(DOWN) } },
        set: { pval: '<b>' + fmt(DOWN) + '</b>', info: hd('待つコスト') + li(F('{0} ÷ 24 = <b>1時間{1} boe</b>', fmt(KLOSS), PER_H)) + li(F('× ${0} = 繰延収入<b>1時間${1}</b>', OPR, fmt(COST_H))) } },
      { k: 'c2', say: F('シフトリーダーの選択肢は2つです。<b>今すぐ再起動</b>して祈るか、まず<b>{0}時間点検</b>するか。深夜2時には再起動への圧力が強くかかります。', INSP_H),
        on: EVS + ' ' + BAR + ' oa ob', tone: { e0: 'red', e1: 'green', e2: 'amber', prod: 'red' }, css: { prod: { width: pw(DOWN) } }, set: { pval: '<b>' + fmt(DOWN) + '</b>' } },
      { k: 'c3', say: F('Aの期待コスト：{0}% × ${1} = <b>${2}</b>。Bのコスト：<b>${3}</b>。先に点検するほうが安く、安全です。', P_DMG * 100, fmt(COST_DMG), fmt(COST_A), fmt(COST_B)),
        on: EVS + ' ' + BAR + ' oa ob ex', tone: { e0: 'red', e1: 'green', e2: 'amber', e3: 'green', prod: 'red', ob: 'green', oa: 'red' }, css: { prod: { width: pw(DOWN) } },
        set: { pval: '<b>' + fmt(DOWN) + '</b>' }, flash: 'ob', wait: 4600 },
      { k: ['h3', 'f1'], say: F('点検で<b>潤滑油フィルターの詰まり</b>が見つかります。軸受が過熱していたのです。フィルターを交換し、K-101は<b>{0}</b>に再起動します。', EV[4][0]),
        on: EVS + ' ' + BAR + ' info', tone: { e0: 'red', e1: 'green', e2: 'amber', e3: 'green', e4: 'green', prod: 'green', info: 'green' }, css: { prod: { width: pw(NORM) } },
        set: { pval: '<b>' + fmt(NORM) + '</b>', info: hd('発見して修理') + li('フィルター詰まり → 油不足 → 軸受過熱 → トリップ。') + li(F('損失：{0}時間 × {1} boe = <b>{2} boe</b>。何週間分ではありません。', INSP_H, PER_H, fmt(PER_H * INSP_H))) } },
      { k: ['h4', 'r1'], say: 'フィルターは根本原因ではありません。<b>なぜ</b>を5回問うと、交換間隔が<b>変更管理</b>の審査なしに延ばされていたことがわかります。',
        on: WHYS + ' moc', flash: 'y4', wait: 4800 },
      { k: ['h5', 'm1'], say: '夜を通して、短い<b>報告</b>が管理者とパートナーに送られます。何が起きたか、影響、対応、次回報告の時刻です。',
        on: 'rep' },
      { k: ['h6', 't1'], say: '良いインシデント対応にはリズムがあります。<b>まず安全</b>、次に数字での判断、そして部品だけでなく<b>原因</b>を直すことです。',
        on: EVS + ' ' + BAR + ' moral', tone: { e0: 'red', e1: 'green', e2: 'amber', e3: 'green', e4: 'green', prod: 'green' }, css: { prod: { width: pw(NORM) } }, set: { pval: '<b>' + fmt(NORM) + '</b>' } }
    ]
  }));

  /* ======================= 2. The Japan market ======================= */
  /* fictional Hoshi Refining: domestic fuel sales index, falling 2% a year for 10 years */
  var DEC = 0.02, IDX = [];
  for (var k2 = 0; k2 <= 10; k2++) IDX.push(Math.round(100 * Math.pow(1 - DEC, k2) * 10) / 10);
  if (IDX.length !== 11 || IDX[10] !== 81.7) throw new Error('og-japan: data drifted');
  var JSC = 2.2, JB = 330;
  var J_ITEMS = [];
  IDX.forEach(function (v, k) {
    var h = Math.round(v * JSC);
    J_ITEMS.push(['j' + k, 40 + k * 40, JB - h, 28, h, 'toilgas-col blue', '']);
    J_ITEMS.push(['jy' + k, 34 + k * 40, JB + 6, 40, 0, 'toilgas-axl', '+' + k]);
  });
  J_ITEMS.push(['jv0', 20, JB - Math.round(IDX[0] * JSC) - 20, 70, 0, 'toilgas-axl', '<b>' + IDX[0] + '</b>']);
  J_ITEMS.push(['jv1', 420, JB - Math.round(IDX[10] * JSC) - 20, 70, 0, 'toilgas-axl', '<b>' + IDX[10] + '</b>']);
  var JCOLS = J_ITEMS.map(function (j) { return j[0]; }).join(' ') + ' jax jlab';
  var JOLD = {}; [6, 7, 8, 9, 10].forEach(function (k) { JOLD['j' + k] = 'red'; });
  var MAP = 'me au ot jp hz';
  S.push(lesson({
    level: 'pro', id: 'og-japan', pre: 'p2', title: '日本市場：輸入、LNG、縮む需要', pillar: '日本', file: 'japan-market.md',
    tag: '日本は石油とガスを<b>ほぼすべて輸入</b>し、大量の備蓄を持ち、<b>燃料需要の減少</b>に合わせて石油会社が姿を変えつつあります。',
    notes: [
      ['h1', '# ほぼすべてが輸入'],
      ['j1', '原油：90%超が中東から'],
      ['j2', '国と民間の大量備蓄が供給を守る'],
      ['b1', ''],
      ['h2', '# LNG'],
      ['l1', 'ガスはすべて船で届く。最大の供給国はオーストラリア'],
      ['b2', ''],
      ['h3', '# 需要は減っている'],
      ['d1', '人口減少、低燃費車、EVが燃料販売を減らす'],
      ['d2', '製油所は閉鎖・統合。給油所は1990年代半ばからほぼ半減'],
      ['b3', ''],
      ['h4', '# 新しい事業'],
      ['n1', 'SAF、水素とアンモニア、化学品、再生可能エネルギーと電力'],
      ['b4', ''],
      ['h5', '# 日本の顧客と働く'],
      ['w1', '合意形成、詳細な仕様、長い付き合い'],
      ['w2', '案件：合併後のシステム統合、炭素データ、プラントDX'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['t1', '今日は供給の安定、明日はより小さくグリーンな事業']
    ],
    items: [
      ['me', 30, 20, 180, 54, 'toilgas-node amber', '中東<small>原油</small>'],
      ['au', 30, 92, 180, 54, 'toilgas-node blue', 'オーストラリア<small>最大のLNG供給国</small>'],
      ['ot', 30, 164, 180, 54, 'toilgas-node gray', 'その他の国<small>LNGと原油</small>'],
      ['jp', 600, 84, 180, 70, 'toilgas-node purple', '日本<small>ほぼすべて輸入</small>'],
      ['hz', 300, 22, 190, 0, 'toilgas-tag red', 'ホルムズ海峡'],
      ['info', 30, 236, 740, 0, 'card blue toilgas-box', '']
    ].concat(J_ITEMS).concat([
      ['jax', 30, JB, 450, 2, 'toilgas-axis', ''],
      ['jlab', 30, 20, 450, 0, 'toilgas-axl toilgas-left', 'Hoshi Refining（架空） · 燃料販売指数 · 今から何年後'],
      ['dinfo', 510, 40, 270, 0, 'card amber toilgas-box', ''],
      ['n0', 30, 40, 360, 0, 'card green toilgas-box', hd('持続可能な航空燃料') + li('廃食油などから作るジェット燃料で、通常のジェット燃料に混ぜて使います。')],
      ['n1', 410, 40, 360, 0, 'card blue toilgas-box', hd('水素とアンモニア') + li('既存の港やタンクを使う、発電所・船・産業向けの新しい燃料です。')],
      ['n2', 30, 190, 360, 0, 'card purple toilgas-box', hd('化学品') + li('各バレルのより多くを、燃料ではなくプラスチックや素材に変えます。')],
      ['n3', 410, 190, 360, 0, 'card amber toilgas-box', hd('再生可能エネルギーと電力') + li('太陽光、風力、地熱、そして家庭や企業への電力販売です。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>今日は供給の安定、明日はより小さくグリーンな事業</span>']
    ]),
    wires: [['r0', 'M 210 47 L 600 105', 'toilgas-oil'], ['r1', 'M 210 119 L 600 119', 'toilgas-gas'], ['r2', 'M 210 191 L 600 133', 'toilgas-gas']],
    steps: [
      { k: ['h1', 'j1'], say: '日本は石油もガスもほとんど自前で生産しません。原油の<b>90%</b>超が<b>中東</b>からタンカーで届きます。',
        on: 'me jp info', w: 'r0', send: [['me', 'jp', '原油']],
        set: { info: hd('原油') + li('タンカーは湾岸から日本の製油所まで約3週間航海します。') + li('だから日本では<b>ドバイ / オマーン</b>の価格がとても重要なのです。') } },
      { k: 'j2', say: 'その原油の大半は<b>ホルムズ海峡</b>を通ります。供給途絶に備え、日本はIEAが加盟国に求める90日分を大きく上回る<b>備蓄</b>を持っています。',
        on: 'me jp hz info', w: 'r0', flash: 'hz', tone: { info: 'red' },
        set: { info: hd('エネルギー安全保障') + li('<b>国家</b>備蓄、企業に義務づけられた<b>民間</b>備蓄、そして産油国との共同備蓄です。') + li('供給が途絶えれば放出できます。') } },
      { k: ['h2', 'l1'], say: '日本には外国からのガスパイプラインがないため、輸入ガスはすべて<b>LNG</b>です。最大の供給国は<b>オーストラリア</b>で、多くの契約は長期で原油（JCC）に連動しています。',
        on: MAP + ' info', w: 'r0 r1 r2', send: [['au', 'jp', 'LNG'], ['ot', 'jp', 'LNG']], tone: { info: 'blue' },
        set: { info: hd('LNGの買い手') + li('大半は電力会社と都市ガス会社が買います。') + li('<b>長期</b>契約が安定をもたらし、<b>スポット</b>カーゴ（JKM）が不足分を埋めます。') } },
      { k: ['h3', 'd1'], say: F('国内では燃料需要が縮んでいます。人口減少、低燃費車、EVの増加です。販売が年2%減れば、精製会社の販売は10年で<b>{0}%</b>減ります。', (100 - IDX[10]).toFixed(1)),
        on: JCOLS + ' jv0 jv1 dinfo', tone: JOLD,
        set: { dinfo: hd('縮む市場') + li(F('指数 <b>{0} → {1}</b>（10年）', IDX[0], IDX[10])) + li('固定費は残るので、マージンが圧迫されます。') } },
      { k: 'd2', say: '業界は合併と閉鎖で応えてきました。今では少数の大手グループが精製の大半を担い、給油所の数は1990年代半ばから<b>ほぼ半減</b>しました。',
        on: JCOLS + ' jv0 jv1 dinfo', tone: JOLD,
        set: { dinfo: hd('業界再編') + li('余剰能力を減らすため、製油所は閉鎖・統合されました。') + li('地方では、近くに給油所がない「SS過疎地」が心配されています。') } },
      { k: ['h4', 'n1'], say: '石油会社は自社の拠点、港、顧客を生かして<b>新しい事業</b>を築いています。持続可能な航空燃料、水素とアンモニア、化学品、電力です。',
        on: 'n0 n1 n2 n3', wait: 4400 },
      { k: ['h5', 'w1'], say: '日本の顧客との仕事には忍耐が要ります。意思決定は<b>合意</b>で固め（根回しの後に正式な承認）、仕様は詳細で、付き合いは数十年続きます。',
        on: MAP + ' info', w: 'r0 r1 r2', tone: { info: 'purple' },
        set: { info: hd('プロジェクトの進み方') + li('会議の<b>前</b>に関係者一人ひとりと話し、会議では確認します。') + li('詳細な設計書（多くは日本語）と、入念なテストを想定しましょう。') } },
      { k: 'w2', say: 'よくあるIT案件：<b>合併</b>後のシステム統合、開示のための<b>炭素データ</b>、給油所やポイントのアプリ、ベテランの退職に備えたプラント<b>DX</b>です。',
        on: MAP + ' info', w: 'r0 r1 r2', tone: { info: 'green' },
        set: { info: hd('ITが役立つところ') + li('合併後の<b>統合</b> · <b>炭素</b>会計 · 顧客アプリ') + li('<b>プラントDX</b>：ベテランのノウハウをデータ、モデル、デジタル手順書に残す。') } },
      { k: ['h6', 't1'], say: '日本の石油・ガス事業には2つの仕事が同時にあります。今日の供給を<b>安定</b>させ、明日は<b>より小さくグリーンな</b>エネルギー事業へ変わることです。',
        on: MAP + ' moral', w: 'r0 r1 r2' }
    ]
  }));

  /* ======================= 3. Client project: a refinery margin dashboard ======================= */
  /* fictional client Hoshi Refining: crude run, days on stream, margin per barrel ($/bbl) */
  var RUN2 = 100000, DAYS = 350, PRODV = 92.40, CRUDEC = 76.10, VARC = 4.30, GM = Math.round((PRODV - CRUDEC - VARC) * 100) / 100;
  var GAIN = 0.10, VAL = Math.round(GAIN * RUN2 * DAYS), COST = 1400000, PAYBACK = Math.round(COST / VAL * 12 * 10) / 10;
  var PLAN = [['調査', 2, 'blue'], ['データパイプライン', 4, 'purple'], ['MVPダッシュボード', 6, 'amber'], ['展開', 4, 'green']];
  var WEEKS = sum(PLAN.map(function (p) { return p[1]; }));
  var LAG0 = 21, LAG1 = 1;
  if (GM !== 12 || VAL !== 3500000 || PAYBACK !== 4.8 || WEEKS !== 16) throw new Error('og-client: data drifted');
  var WK = 34, GX0 = 200, GT = [], wk0 = 0;
  PLAN.forEach(function (p, k) {
    GT.push(['gl' + k, 30, 58 + k * 46, 160, 0, 'toilgas-axl toilgas-left', F('<b>{0}</b> · {1}週', p[0], p[1])]);
    GT.push(['g' + k, GX0 + wk0 * WK, 50 + k * 46, p[1] * WK, 32, 'toilgas-bar ' + p[2], '']);
    wk0 += p[1];
  });
  var GANTT = GT.map(function (g) { return g[0]; }).join(' ') + ' gax glab';
  var SRC = [['トレーディングシステム', '原油コスト'], ['LPモデルとラボ', '収率'], ['市況データ', '製品価格'], ['ヒストリアンとERP', 'エネルギー、コスト']];
  var SRC_ITEMS = SRC.map(function (s, k) { return ['s' + k, 20, 20 + k * 62, 170, 50, 'toilgas-node gray', s[0] + '<small>' + s[1] + '</small>']; });
  var SRC_WIRES = SRC.map(function (s, k) { return ['sw' + k, 'M 190 ' + (45 + k * 62) + ' L 300 138', 'toilgas-gas toilgas-thin']; });
  var DATA = 's0 s1 s2 s3 dp dash', DATAW = 'sw0 sw1 sw2 sw3 dw';
  var LAGW = function (d) { return (d * 12) + 'px'; };
  S.push(lesson({
    level: 'pro', id: 'og-client', pre: 'p3', title: '顧客プロジェクト：日次の製油所マージンダッシュボード', pillar: '顧客プロジェクト', file: 'client-project.md',
    tag: 'ある精製会社はマージンを<b>3週間遅れ</b>で知ります。プロジェクトの目的は、4つのデータソースを結合し、マージンを<b>毎日</b>示すことです。',
    notes: [
      ['h1', '# 顧客'],
      ['c1', 'Hoshi Refining（架空）、日量100,000 bbl、日本'],
      ['c2', 'マージンがわかるのは月末から21日後、スプレッドシートで'],
      ['b1', ''],
      ['h2', '# 調査'],
      ['d1', '誰がマージンで何を決めるか？計画、トレーダー、操業、財務'],
      ['d2', '4つのデータソース：トレーディング、LPとラボ、市場価格、ヒストリアンとERP'],
      ['d3', 'マージン = 製品価値 − 原油コスト − 変動費'],
      ['b2', ''],
      ['h3', '# 計画、リスク、価値'],
      ['p1', '16週間：調査、データ、MVP、展開'],
      ['p2', 'リスク：ラボデータの遅れ、不明確な責任者、変更疲れ'],
      ['p3', '価値：より良い原油選択を、1バレルあたりで測る'],
      ['b3', ''],
      ['h4', '# 稼働後'],
      ['g1', 'マージンは翌朝わかる。利用状況を毎週追跡'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['t1', '顧客が早く下したい意思決定から始める']
    ],
    items: [
      ['mlab', 30, 40, 400, 0, 'toilgas-cap', '月末からマージン確定まで'],
      ['month', 30, 70, 300, 34, 'toilgas-bar blue', '原油処理の1か月'],
      ['lag', 330, 70, LAG0 * 12, 34, 'toilgas-bar red', ''],
      ['info', 30, 150, 740, 0, 'card blue toilgas-box', ''],
      ['hub', 330, 160, 140, 60, 'toilgas-node purple', '日次マージン<small>1つの数字</small>'],
      ['k0', 60, 40, 150, 0, 'toilgas-tag blue', '計画担当 · LP'],
      ['k1', 325, 40, 150, 0, 'toilgas-tag amber', 'トレーダー'],
      ['k2', 590, 40, 150, 0, 'toilgas-tag green', '操業'],
      ['k3', 60, 300, 150, 0, 'toilgas-tag purple', '財務'],
      ['k4', 590, 300, 150, 0, 'toilgas-tag gray', 'ITとデータ']
    ].concat(SRC_ITEMS).concat([
      ['dp', 300, 110, 140, 56, 'toilgas-node blue', 'データ基盤<small>毎日結合</small>'],
      ['dash', 300, 230, 140, 56, 'toilgas-node green', 'マージンダッシュボード<small>原油別、装置別</small>'],
      ['finfo', 470, 20, 310, 0, 'card green toilgas-box', ''],
      ['gax', GX0, 240, WEEKS * WK, 2, 'toilgas-axis', ''],
      ['glab', GX0, 248, WEEKS * WK, 0, 'toilgas-axl', F('{0}週', WEEKS)],
      ['ginfo', 30, 280, 740, 0, 'card amber toilgas-box', ''],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>顧客が早く下したい意思決定から始める</span>']
    ]).concat(GT),
    wires: SRC_WIRES.concat([['dw', 'M 370 166 L 370 230', 'toilgas-ok'], ['h0', 'M 135 64 L 330 175', 'toilgas-prod toilgas-thin'], ['h1', 'M 400 64 L 400 160', 'toilgas-prod toilgas-thin'],
      ['h2', 'M 665 64 L 470 175', 'toilgas-prod toilgas-thin'], ['h3', 'M 135 300 L 330 210', 'toilgas-prod toilgas-thin'], ['h4', 'M 665 300 L 470 210', 'toilgas-prod toilgas-thin']]),
    css0: { lag: { width: LAGW(LAG0) } },
    steps: [
      { k: ['h1', 'c1', 'c2'], say: F('<b>Hoshi Refining</b>は日量{0}バレルを処理します。原油別のマージンはスプレッドシートで作られ、わかるのは毎月末から<b>{1}日</b>後です。', fmt(RUN2), LAG0),
        on: 'mlab month lag info',
        set: { lag: F('スプレッドシートで{0}日', LAG0), info: hd('課題') + li('トレーダーは、先月どの原油が最も儲かったかを知らずに来月の原油を買っています。') + li('誰も1つの数字を信用しません。チームごとに自前のスプレッドシートがあります。') } },
      { k: ['h2', 'd1'], say: '調査はデータではなく人から始めます。日次マージンがあれば誰が違う<b>判断</b>をするか？計画、トレーダー、操業、財務の全員です。',
        on: 'hub k0 k1 k2 k3 k4', w: 'h0 h1 h2 h3 h4', flash: 'hub' },
      { k: 'd2', say: '次にデータです。原油コストは<b>トレーディングシステム</b>、収率は<b>LPモデルとラボ</b>、製品価格は<b>市況データ</b>、エネルギーとコストは<b>ヒストリアンとERP</b>から。',
        on: DATA + ' finfo', w: DATAW, send: [['s0', 'dp', '$'], ['s2', 'dp', '$']],
        set: { finfo: hd('4つのソース、4人の責任者') + li('各ソースには、毎日の共有に同意すべき<b>責任者</b>がいます。') + li('単位、原油名、タイムスタンプを先に対応づける必要があります。') } },
      { k: 'd3', say: F('式は早めに合意します。今日は：製品${0} − 原油${1} − 変動費${2} = <b>1バレル${3}</b>。', PRODV.toFixed(2), CRUDEC.toFixed(2), VARC.toFixed(2), GM.toFixed(2)),
        on: DATA + ' finfo', w: DATAW, tone: { dash: 'green', finfo: 'amber' }, flash: 'dash',
        set: { finfo: hd('1バレルあたりの粗利') + li(F('${0} − ${1} − ${2}', PRODV.toFixed(2), CRUDEC.toFixed(2), VARC.toFixed(2))) + '<div class="toilgas-big">$' + GM.toFixed(2) + ' / bbl</div>' + li('作り始める前に、財務が定義を承認します。') } },
      { k: ['h3', 'p1'], say: F('計画は4フェーズで<b>{0}週間</b>。{1}週目までに実際のユーザーが使えるダッシュボードを出します。', WEEKS, PLAN[0][1] + PLAN[1][1] + PLAN[2][1]),
        on: GANTT + ' ginfo', tone: { ginfo: 'blue' },
        set: { ginfo: hd('早く価値を見せる') + li('6週目に、1つの原油と1つの装置だけの最初のページをトレーダーに渡し、そこから広げます。') } },
      { k: 'p2', say: '主なリスクは人です。ラボデータの遅れ、データソースの責任者不在、忙しいプラントチームがツールの追加を嫌うこと。各リスクに責任者と計画をつけます。',
        on: GANTT + ' ginfo', tone: { ginfo: 'red', g1: 'red' },
        set: { ginfo: hd('リスクと対策') + li('<b>ラボデータの遅れ</b>：まずLPの収率を使い、ラボ結果で補正する。') + li('<b>賛同</b>：運営委員会の前に、プラント管理者と一人ずつ会う。') } },
      { k: 'p3', say: F('価値：より良い原油選択で1バレル<b>${0}</b>増えるだけでも、{1} × {2}日 = <b>年${3}</b>です。費用は${4}で、約<b>{5}か月</b>で回収できます。', GAIN.toFixed(2), fmt(RUN2), DAYS, fmt(VAL), fmt(COST), PAYBACK),
        on: GANTT + ' ginfo', tone: { ginfo: 'green' },
        set: { ginfo: hd('ビジネスケース') + li(F('${0} × {1} bbl × {2}日 = <b>年${3}</b>', GAIN.toFixed(2), fmt(RUN2), DAYS, fmt(VAL))) + li(F('費用<b>${0}</b> → 回収 ≈ <b>{1}か月</b>', fmt(COST), PAYBACK)) }, wait: 4800 },
      { k: ['h4', 'g1'], say: F('稼働後、マージンは{0}日後ではなく<b>翌朝</b>わかります。チームは毎週の利用者数と、どの判断に使われたかを追跡します。', LAG0),
        on: 'mlab month lag info', tone: { lag: 'green', info: 'green' }, css: { lag: { width: LAGW(LAG1) + '' } },
        set: { lag: '', info: hd('稼働後') + li(F('マージンの遅れ：<b>{0}日 → {1}日</b>', LAG0, LAG1)) + li('利用KPI：週間利用者数、検討した原油、変わった判断。') } },
      { k: ['h5', 't1'], say: 'ダッシュボードは目的ではありませんでした。目的は、皆が信頼できる数字で、より良い<b>原油の判断</b>をより早く下すことでした。',
        on: DATA + ' moral', w: DATAW, tone: { dash: 'green' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-incident': {
      facts: [['トリップ', '保護システムによる機械の自動停止'], ['生産繰延', '設備停止中に失われた、または遅れた生産'],
        ['期待コスト', '確率 × コストを、結果ごとに合計したもの'], ['なぜなぜ5回', '仕組みの原因が見えるまで「なぜ」を繰り返し問うこと'],
        ['状況報告（シットレップ）', '状況報告：短く定期的な現況の報告']],
      pitfalls: ['夜勤がプレッシャーを感じ、原因がわかる前に再起動する。', '根本原因分析を壊れた部品で止める。',
        'インシデント中に黙ってしまう。管理者は空白を推測で埋めます。'],
      uses: ['シフトリーダーはトリップ手順と再起動チェックリストを使います。', '信頼性チームは重要なトリップをすべて振り返り、対策を完了まで追跡します。'],
      interview: [{ q: '夜間に機械がトリップしました。最初に何をしますか？', a: 'プラントと人を安全にし、トリップ手順に従い、漏えいを確認します。それから初めて再起動の選択肢とコストを検討します。' },
        { q: 'なぜ期待コストで比べるのですか？', a: '早い再起動はタダに見えますが、小さな確率の重大な損傷は、短い点検よりはるかに高くつくことがあります。確率 × 影響でそれが見えます。' }]
    },
    'og-japan': {
      facts: [['中東の割合', '日本の原油輸入の90%超'], ['備蓄', '国家、民間、共同備蓄。IEAの90日水準を大きく上回る'],
        ['JCC', 'Japan Crude Cocktail：日本の原油輸入平均価格。LNG契約に使われる'], ['SAF', '持続可能な航空燃料'],
        ['根回し', '会議の前に関係者一人ひとりと話し、会議で決定を確認できるようにすること']],
      pitfalls: ['合意形成なしに「ビッグバン」型の変革を提案する。', '多くの仕様書やレビューが日本語であることを無視する。',
        '需要が戻ると思い込む。日本の計画は燃料市場の縮小を前提にしています。'],
      uses: ['精製会社は需要減少を前提に閉鎖と新事業を計画します。', '電力会社は長期LNG契約とスポットカーゴのバランスを取ります。'],
      interview: [{ q: '日本がこれほど大量の石油備蓄を持つのはなぜですか？', a: '石油のほぼすべてを輸入し、その大半が1つの狭い海峡を通る中東産だからです。供給が途絶えたとき、備蓄が時間を稼ぎます。' },
        { q: '日本の石油会社によくあるデジタル案件は何ですか？', a: '合併後のシステム統合、開示のための炭素会計、給油所の顧客アプリ、そしてベテラン退職に備えてノウハウを残すプラントDXです。' }]
    },
    'og-client': {
      facts: [['1バレルあたりの粗利', '製品価値 − 原油コスト − 変動費'], ['LPモデル', '原油の選択と装置の運転を計画する線形計画モデル'],
        ['MVP', '実用最小限の製品：実際のユーザーが使える最小の版'], ['回収期間', '効果が費用を回収するまでの月数'],
        ['データ責任者', 'データソースの品質と共有に責任を持つ人']],
      pitfalls: ['財務とマージンの式を合意する前にダッシュボードを作る。', '改善分ではなくマージン全体をプロジェクトの価値として主張する。',
        '稼働後の利用定着を成り行きに任せる。'],
      uses: ['精製会社は計画担当とトレーダーで毎日マージン会議を開きます。', 'コンサルタントは調査インタビューと価値仮説からプロジェクトを始めます。'],
      interview: [{ q: 'マージンダッシュボードの価値はどう見積もりますか？', a: 'より良い判断による1バレルあたりの改善を見積もり、量と日数を掛けて費用と比べます。控えめな数字を使い、稼働後に実測します。' },
        { q: 'このようなデータ案件で最初に何をしますか？', a: '意思決定とそれを下す人を見つけ、定義を合意し、それからデータソースと責任者を洗い出します。' }]
    }
  });
})();
