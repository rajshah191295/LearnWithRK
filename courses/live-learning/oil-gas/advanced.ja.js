/* Oil & Gas track: Advanced lessons (level 'adv'): process safety and the bow-tie, predictive maintenance with AI, and emissions, methane and regulation.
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

  /* ======================= 1. Process safety: barriers and the bow-tie ======================= */
  /* fictional Kaze refinery, one year: hours worked, recordable injuries, safety-critical barriers and overdue tests */
  var HRS = 2000000, INJ = 3, TRIR = INJ * 200000 / HRS, SCE = 30, OVERDUE = 4, OVER_PCT = Math.round(100 * OVERDUE / SCE);
  if (TRIR !== 0.3 || OVER_PCT !== 13) throw new Error('og-process-safety: data drifted');
  var TH = [['腐食', '管壁の減肉'], ['過圧', '出口の閉塞'], ['バルブ誤操作', '人的ミス']];
  var PB = ['検査', '安全弁', '作業許可と確認'];
  var CQ = [['火災', '噴出・液面火災'], ['爆発', 'ガス雲に着火'], ['有毒ガス', '人的被害']];
  var MB = ['ガス検知', '緊急遮断', '消火用水'];
  var BT_ITEMS = [], BT_WIRES = [];
  TH.forEach(function (t, k) {
    var y = 40 + k * 82, cy = y + 25;
    BT_ITEMS.push(['th' + k, 8, y, 120, 50, 'toilgas-node amber', t[0] + '<small>' + t[1] + '</small>']);
    BT_ITEMS.push(['pb' + k, 152, cy - 15, 132, 0, 'toilgas-tag green', PB[k]]);
    BT_ITEMS.push(['cq' + k, 672, y, 120, 50, 'toilgas-node red', CQ[k][0] + '<small>' + CQ[k][1] + '</small>']);
    BT_ITEMS.push(['mb' + k, 516, cy - 15, 132, 0, 'toilgas-tag blue', MB[k]]);
    BT_WIRES.push(['tw' + k, 'M 128 ' + cy + ' L 306 ' + cy + ' L 306 147 L 330 147', 'toilgas-hot toilgas-thin']);
    BT_WIRES.push(['cw' + k, 'M 470 147 L 494 147 L 494 ' + cy + ' L 672 ' + cy, 'toilgas-hot toilgas-thin']);
  });
  var THR = 'th0 th1 th2', PBS = 'pb0 pb1 pb2', CQS = 'cq0 cq1 cq2', MBS = 'mb0 mb1 mb2';
  var TW = 'tw0 tw1 tw2', CW2 = 'cw0 cw1 cw2';
  S.push(lesson({
    level: 'adv', id: 'og-process-safety', pre: 'a1', title: 'プロセス安全：バリアとボウタイ', pillar: '安全', file: 'process-safety.md',
    tag: '大事故は<b>漏えい（封じ込めの喪失）</b>から始まります。ボウタイ図は、それを防ぐ<b>バリア</b>と被害を抑えるバリアを示します。',
    notes: [
      ['h1', '# 2種類の安全'],
      ['p1', '労働安全：転倒、墜落、切り傷（頻繁で小さい）'],
      ['p2', 'プロセス安全：漏えい、火災、爆発（まれで深刻）'],
      ['b1', ''],
      ['h2', '# ボウタイ図'],
      ['w1', '中央：トップイベント（漏えい）'],
      ['w2', '左：それを引き起こしうる脅威'],
      ['w3', '予防バリアは脅威がトップイベントになるのを止める'],
      ['w4', '右：起きた場合の結果'],
      ['w5', '緩和バリアは被害を抑える'],
      ['b2', ''],
      ['h3', '# バリアは劣化する'],
      ['s1', '検査の遅れやバイパスはバリアに穴を開ける'],
      ['b3', ''],
      ['h4', '# バリアを健全に保つ仕組み'],
      ['c1', 'HAZOP：チームが設計を1ラインずつ検討する'],
      ['c2', '作業許可：危険な作業には書面での承認が必要'],
      ['c3', '変更管理（MOC）：すべての変更を事前に審査する'],
      ['b4', ''],
      ['h5', '# 正しいものを測る'],
      ['k1', 'TRIR = 記録対象災害件数 × 200,000 ÷ 総労働時間'],
      ['k2', '先行指標：遅れているバリア試験、未完了の安全対策'],
      ['t1', '災害率が低くても、プラントが安全とは限らない']
    ],
    items: [
      ['ps', 30, 40, 350, 0, 'card green toilgas-box', hd('労働安全') + li('つまずき、転倒、墜落、切り傷、落下物。') + li('<b>頻繁に</b>起き、たいてい被害者は1人です。') + li('災害率で測ります。')],
      ['pr', 420, 40, 350, 0, 'card red toilgas-box', hd('プロセス安全') + li('石油やガスの漏えいが<b>火災・爆発</b>や有毒ガスの雲につながります。') + li('<b>めったに</b>起きませんが、多くの人命とプラントを奪いえます。') + li('独自のバリアと独自の指標が必要です。')],
      ['top', 330, 112, 140, 70, 'toilgas-node red', '漏えい<small>トップイベント</small>']
    ].concat(BT_ITEMS).concat([
      ['info', 30, 292, 740, 0, 'card blue toilgas-box', ''],
      ['hz', 30, 40, 236, 0, 'card purple toilgas-box', hd('HAZOP') + li('設計段階で、チームが各ラインについて「もし〜なら？」を問います。流量増、流量ゼロ、圧力上昇…') + li('足りないバリアをプラント建設<b>前</b>に見つけます。')],
      ['ptw', 282, 40, 236, 0, 'card amber toilgas-box', hd('作業許可') + li('火気作業、タンク内作業、配管の開放には<b>書面の許可</b>が必要です。') + li('事前にガス濃度を測定し、設備を隔離します。')],
      ['moc', 534, 40, 236, 0, 'card blue toilgas-box', hd('変更管理') + li('設備・設定・手順の変更は、すべて事前に<b>審査</b>します。') + li('多くの事故は、誰も確認しなかった小さな変更から始まりました。')],
      ['k0', 30, 60, 350, 0, 'card green toilgas-box', hd('遅行指標：災害率') + '<div class="toilgas-big">TRIR ' + TRIR + '</div>' + li(F('{1}時間で記録対象災害{0}件', INJ, fmt(HRS))) + li('とても良く見えます。')],
      ['k1', 420, 60, 350, 0, 'card red toilgas-box', hd('先行指標：バリアの健全性') + '<div class="toilgas-big">' + F('{1}件中{0}件が期限切れ', OVERDUE, SCE) + '</div>' + li(F('安全上重要なバリア試験の{0}%が遅れています', OVER_PCT)) + li('これが警告サインです。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>災害率が低くても、プラントが安全とは限らない</span>']
    ]),
    wires: BT_WIRES,
    steps: [
      { k: ['h1', 'p1', 'p2'], say: '石油・ガスの現場は2種類の安全を管理します。<b>労働安全</b>は日常のけが、<b>プロセス安全</b>は大惨事になりうるまれな漏えいを扱います。',
        on: 'ps pr', wait: 4400 },
      { k: ['h2', 'w1'], say: '<b>ボウタイ</b>図は中央に1つの事象を置きます。石油やガスが配管や容器から漏れ出す<b>漏えい</b>です。',
        on: 'top info', flash: 'top',
        set: { info: hd('トップイベント') + li('炭化水素が本来あるべき設備の外に出る瞬間です。') } },
      { k: 'w2', say: '左側には、それを引き起こしうる<b>脅威</b>が並びます。腐食、過圧、誤って開けたバルブです。',
        on: 'top ' + THR + ' info', w: TW,
        set: { info: hd('脅威') + li('左から中央への各ラインが、事象が起きる1つの経路です。') } },
      { k: 'w3', say: '各ラインには<b>予防バリア</b>があります。検査は薄くなった管壁を見つけ、安全弁は過圧を逃がし、許可とチェックリストは人的ミスを防ぎます。',
        on: 'top ' + THR + ' ' + PBS + ' info', w: TW, flash: PBS,
        set: { info: hd('予防バリア') + li('バリアは単独でそのラインを<b>止められる</b>ものでなければならず、責任者が必要です。') } },
      { k: 'w4', say: '右側には、ガスが漏れた場合の<b>結果</b>が並びます。火災、爆発、人を傷つける有毒ガスの雲です。',
        on: 'top ' + THR + ' ' + PBS + ' ' + CQS + ' info', w: TW + ' ' + CW2,
        set: { info: hd('結果') + li('最悪のケースはまれですが、一度に多くの人を傷つけえます。') } },
      { k: 'w5', say: '<b>緩和バリア</b>は被害を抑えます。ガス検知器が警報を出し、緊急遮断弁が漏えい箇所を隔離し、消火用水が冷却・防護します。',
        on: 'top ' + THR + ' ' + PBS + ' ' + CQS + ' ' + MBS + ' info', w: TW + ' ' + CW2, flash: MBS,
        set: { info: hd('緩和バリア') + li('漏えいの発生は止めませんが、大惨事になるのを止めます。') } },
      { k: ['h3', 's1'], say: 'バリアは<b>劣化</b>します。安全弁の試験が期限切れで、作動するか誰にもわかりません。複数のバリアの穴が重なると、事故が通り抜けます。',
        on: 'top ' + THR + ' ' + PBS + ' ' + CQS + ' ' + MBS + ' info', w: TW + ' ' + CW2, tone: { pb1: 'red', info: 'red' }, flash: 'pb1',
        set: { pb1: '安全弁 ✗', info: hd('バリアの穴') + li('期限切れの試験、バイパスされた警報、欠けた手順はすべて穴です。') } },
      { k: ['h4', 'c1', 'c2', 'c3'], say: 'バリアを健全に保つ3つの仕組み：設計時の<b>HAZOP</b>、危険作業の<b>作業許可</b>、すべての変更に対する<b>変更管理</b>です。',
        on: 'hz ptw moc', wait: 4600 },
      { k: ['h5', 'k1', 'k2', 't1'], say: F('この現場のTRIRはわずか<b>{0}</b>ですが、バリア試験は<b>{2}件中{1}件</b>が期限切れです。災害率は過去を、バリアの健全性は未来を見ます。', TRIR, OVERDUE, SCE),
        on: 'k0 k1 moral', wait: 4600 }
    ]
  }));

  /* ======================= 2. Digital and AI: predicting a compressor trip ======================= */
  /* daily vibration of fictional gas compressor K-101 (mm/s); fixed alarm; the day the model raised an alert */
  var VIB = [2.0, 2.1, 1.9, 2.0, 2.2, 2.3, 2.9, 3.4, 3.9, 4.5, 5.2, 6.0, 7.1, 7.6];
  var ALARM = 7.1, ALERT_DAY = 7;
  var ALARM_DAY = 0; VIB.forEach(function (v, k) { if (!ALARM_DAY && v >= ALARM) ALARM_DAY = k + 1; });
  var LEAD = ALARM_DAY - ALERT_DAY;
  /* economics: lost boe/day while down, price, days lost unplanned vs planned */
  var LOST = 12000, PRICE = 70, D_UN = 2, D_PL = 0.5, C_UN = LOST * PRICE * D_UN, C_PL = LOST * PRICE * D_PL;
  /* model record over a year: alerts raised, true alerts, real failures */
  var ALERTS = 20, TRUE_A = 14, FAILS = 16, PREC = Math.round(100 * TRUE_A / ALERTS), RECALL = Math.round(100 * TRUE_A / FAILS);
  if (ALARM_DAY !== 13 || LEAD !== 6 || C_UN !== 1680000 || C_PL !== 420000 || PREC !== 70 || RECALL !== 88) throw new Error('og-predictive: data drifted');
  var VB = 340, VS = 30, vx = function (k) { return 40 + k * 30; };
  var V_ITEMS = [];
  VIB.forEach(function (v, k) {
    var h = Math.round(v * VS);
    V_ITEMS.push(['v' + k, vx(k), VB - h, 24, h, 'toilgas-col blue', '']);
    V_ITEMS.push(['d' + k, vx(k) - 4, VB + 5, 32, 0, 'toilgas-axl', 'D' + (k + 1)]);
  });
  var VCH = V_ITEMS.map(function (v) { return v[0]; }).join(' ') + ' vax vlab';
  var LATE = { v12: 'red', v13: 'red' };
  var EARLY = { v6: 'amber', v7: 'amber', v8: 'amber', v9: 'amber', v10: 'amber', v11: 'amber', v12: 'red', v13: 'red' };
  var FLOW = [['アラート', 'モデル'], ['エンジニア', 'データを確認'], ['作業指示', 'ERPで'], ['計画停止', '部品を準備']];
  var FL_ITEMS = FLOW.map(function (f, k) { return ['f' + k, 30 + k * 190, 60, 160, 60, 'toilgas-node gray', f[0] + '<small>' + f[1] + '</small>']; });
  var FL_WIRES = FLOW.slice(0, 3).map(function (f, k) { var x = 30 + k * 190 + 160; return ['fw' + k, 'M ' + x + ' 90 L ' + (x + 30) + ' 90', 'toilgas-ok']; });
  S.push(lesson({
    level: 'adv', id: 'og-predictive', pre: 'a2', title: 'デジタルとAI：コンプレッサーのトリップを予測する', pillar: 'デジタル & AI', file: 'predictive.md',
    tag: '<b>正常</b>な挙動を学んだモデルは固定警報より何日も早く警告できます。ただし、その警告が<b>計画作業</b>につながった場合に限ります。',
    notes: [
      ['h1', '# プラントからの信号'],
      ['s1', 'ガスコンプレッサーK-101の毎日の振動（mm/s）'],
      ['s2', '固定警報は値がすでに高くなってから鳴る'],
      ['b1', ''],
      ['h2', '# 正常を知るモデル'],
      ['m1', '振動・温度・圧力・流量がどう連動するかを学ぶ'],
      ['m2', '変化を早く検知：数日のリードタイム'],
      ['b2', ''],
      ['h3', '# 価値はあるか'],
      ['v1', '計画外トリップと計画修理を比べる'],
      ['v2', '適合率：本物だったアラートの割合、再現率：捉えた故障の割合'],
      ['b3', ''],
      ['h4', '# アラートから行動へ'],
      ['w1', 'アラート → エンジニア確認 → 作業指示 → 計画停止'],
      ['b4', ''],
      ['h5', '# 石油・ガスでの他のAI活用'],
      ['u1', '地震探査の解釈、生産の調整、メタン検知、文書検索'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['t1', 'アラートは、間に合う行動につながってこそ価値がある']
    ],
    items: V_ITEMS.concat([
      ['vax', 30, VB, 430, 2, 'toilgas-axis', ''],
      ['vlab', 30, 20, 430, 0, 'toilgas-axl toilgas-left', 'K-101の振動 · mm/s · 14日間'],
      ['alarm', 30, VB - Math.round(ALARM * VS), 430, 2, 'toilgas-hline red', F('<span>固定警報 {0}</span>', ALARM)],
      ['alert', vx(ALERT_DAY - 1) + 12, 70, 3, 270, 'toilgas-vline green', '<span>model alert</span>'],
      ['lead', vx(ALERT_DAY - 1) + 12, 372, vx(ALARM_DAY - 1) - vx(ALERT_DAY - 1), 22, 'toilgas-bar green', F('{0}日前の警告', LEAD)],
      ['info', 490, 40, 290, 0, 'card blue toilgas-box', '']
    ]).concat(FL_ITEMS).concat([
      ['finfo', 30, 160, 740, 0, 'card green toilgas-box', hd('ループを閉じる') + li('モデルがアラートを出し、信頼性エンジニアがトレンドを確認して判断します。') +
        li('ERPの<b>作業指示</b>で部品を手配し、修理を計画停止に組み込みます。') + li('結果（本当の故障か誤報か）をフィードバックしてモデルを改善します。')],
      ['u0', 30, 40, 360, 0, 'card purple toilgas-box', hd('地震探査の解釈') + li('モデルが巨大な3D探査データから断層や地層の判別を助けます。')],
      ['u1', 410, 40, 360, 0, 'card blue toilgas-box', hd('生産の最適化') + li('ガスリフト、チョーク、ポンプを調整し、1日あたりの産油量を最大にします。')],
      ['u2', 30, 190, 360, 0, 'card green toilgas-box', hd('メタン検知') + li('カメラ、ドローン、衛星が漏えいを見つけ、モデルが本物の漏えいとノイズを区別します。')],
      ['u3', 410, 190, 360, 0, 'card amber toilgas-box', hd('文書検索') + li('数十年分の報告書、図面、手順書からAIアシスタントで答えを探します。')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>アラートは、間に合う行動につながってこそ価値がある</span>']
    ]),
    wires: FL_WIRES,
    steps: [
      { k: ['h1', 's1'], say: 'ガスコンプレッサー<b>K-101</b>の14日間の振動です。落ち着いて見えますが、やがてじわじわ上がり始めます。',
        on: VCH + ' info',
        set: { info: hd('コンプレッサーK-101') + li('ガスを出荷側へ送ります。トリップすると、プラットフォームの生産が落ちます。') + li(F('通常の振動：約<b>{0} mm/s</b>。', VIB[0].toFixed(1))) } },
      { k: 's2', say: F('固定警報は<b>{0} mm/s</b>に設定されています。鳴るのは<b>{1}</b>日目で、機械がトリップするまでほとんど時間がありません。', ALARM, ALARM_DAY),
        on: VCH + ' alarm info', tone: LATE, flash: 'v12',
        set: { info: hd('固定警報') + li(F('<b>{0}</b>日目に発報。', ALARM_DAY)) + li('部品の手配にも停止の計画にも遅すぎます。') } },
      { k: ['h2', 'm1'], say: '数か月分のデータで学習したモデルは、振動・温度・圧力・流量が普段どう<b>連動</b>するかを知っています。そのパターンの小さな変化が目立ちます。',
        on: VCH + ' alarm info', tone: LATE,
        set: { info: hd('異常検知') + li('しきい値を人が手で決める必要はありません。') + li('モデルは多くの信号を同時に使い、各時間がどれだけ<b>普段と違う</b>かを採点します。') } },
      { k: 'm2', say: F('モデルは振動がまだ低い<b>{0}</b>日目にアラートを出します。<b>{1}日</b>前の警告になります。', ALERT_DAY, LEAD),
        on: VCH + ' alarm alert lead info', tone: EARLY, flash: 'lead',
        set: { info: hd('リードタイム') + '<div class="toilgas-big">' + F('{0}日', LEAD) + '</div>' + li('ベアリングを手配し、短い停止を計画するのに十分です。') } },
      { k: ['h3', 'v1'], say: F('計画外トリップでは1日{1} boeを{0}日失い、<b>${2}</b>です。半日の計画修理なら<b>${3}</b>で済みます。', D_UN, fmt(LOST), fmt(C_UN), fmt(C_PL)),
        on: VCH + ' alarm alert lead info', tone: { v6: 'amber', v7: 'amber', v8: 'amber', v9: 'amber', v10: 'amber', v11: 'amber', v12: 'red', v13: 'red', info: 'green' },
        set: { info: hd('早期警告1回の価値') + li(F('トリップ：{0} × {1}日 × ${2} = <b>${3}</b>', fmt(LOST), D_UN, PRICE, fmt(C_UN))) +
          li(F('計画修理：{0} × {1}日 × ${2} = <b>${3}</b>', fmt(LOST), D_PL, PRICE, fmt(C_PL))) + li(F('節約：<b>${0}</b>', fmt(C_UN - C_PL))) }, wait: 4600 },
      { k: 'v2', say: F('1年間でモデルは{0}回アラートを出し、{1}回が本物でした。適合率は<b>{2}%</b>。{3}件の故障のうち{1}件を捉え、再現率は約<b>{4}%</b>です。', ALERTS, TRUE_A, PREC, FAILS, RECALL),
        on: VCH + ' alarm alert lead info', tone: { v6: 'amber', v7: 'amber', v8: 'amber', v9: 'amber', v10: 'amber', v11: 'amber', v12: 'red', v13: 'red', info: 'purple' },
        set: { info: hd('モデルは信頼されているか') + li(F('適合率：{0} ÷ {1} = <b>{2}%</b>', TRUE_A, ALERTS, PREC)) + li(F('再現率：{0} ÷ {1} ≈ <b>{2}%</b>', TRUE_A, FAILS, RECALL)) +
          li('誤報が多すぎると、エンジニアは見なくなります。') }, wait: 4600 },
      { k: ['h4', 'w1'], say: '価値が生まれるのは、アラートが<b>計画作業</b>になったときだけです。エンジニアが確認し、作業指示で部品と人を確保し、修理を計画停止に収めます。',
        on: 'f0 f1 f2 f3 finfo', w: 'fw0 fw1 fw2', tone: { f0: 'amber', f1: 'blue', f2: 'blue', f3: 'green' }, send: [['f0', 'f1', '警告'], ['f1', 'f2', 'OK'], ['f2', 'f3', '計画']] },
      { k: ['h5', 'u1'], say: 'データからパターンを学ぶという同じ発想は、業界中で使われています。地震探査、生産の調整、メタン検知、古い文書の検索です。',
        on: 'u0 u1 u2 u3', wait: 4400 },
      { k: ['h6', 't1'], say: 'AIのアイデアは、それが変える<b>意思決定</b>と、行動する人から考え始めましょう。誰も行動しない賢いモデルは、何も節約しません。',
        on: VCH + ' alarm alert lead moral', tone: EARLY }
    ]
  }));

  /* ======================= 3. Emissions and the energy transition ======================= */
  /* fictional Sakura Oil, one year, million tonnes CO2e: scope 1, 2, 3; production (million boe) */
  var SC = [['スコープ1', 6, 'red', 'own operations'], ['スコープ2', 1, 'amber', 'bought power'], ['スコープ3', 93, 'purple', '顧客が燃料を燃やす']];
  var SC_TOT = sum(SC.map(function (s) { return s[1]; })), PROD = 120, INT = Math.round((SC[0][1] + SC[1][1]) * 1000 / PROD);
  /* abatement options: [name, Mt CO2e a year, cost $ per tonne, tone]; carbon price $/t */
  var AB = [['漏えいの発見と修理', 0.8, -10, 'green'], ['コンプレッサーの電化', 1.2, 40, 'blue'], ['CO2回収・貯留（CCS）', 2.0, 90, 'purple']];
  var CPRICE = 50, PAYS = sum(AB.filter(function (a) { return a[2] < CPRICE; }).map(function (a) { return a[1]; }));
  if (SC_TOT !== 100 || INT !== 58 || Math.abs(PAYS - 2.0) > 1e-9) throw new Error('og-emissions: data drifted');
  var SX = 50, SW = 7, SC_ITEMS = [], sx = SX;
  SC.forEach(function (s, k) {
    SC_ITEMS.push(['sb' + k, sx, 70, s[1] * SW, 44, 'toilgas-bar ' + s[2], k === 2 ? F('スコープ3 · {0} Mt', s[1]) : '']);
    sx += s[1] * SW;
  });
  SC_ITEMS.push(['sl0', 40, 122, 300, 0, 'toilgas-axl toilgas-left', F('<b>スコープ1</b> · {0} Mt · 自社の操業', SC[0][1])]);
  SC_ITEMS.push(['sl1', 40, 140, 300, 0, 'toilgas-axl toilgas-left', F('<b>スコープ2</b> · {0} Mt · 購入電力', SC[1][1])]);
  SC_ITEMS.push(['shd', 40, 30, 600, 0, 'toilgas-cap', F('Sakura Oil · 排出量 · 年{0} Mt CO2e', SC_TOT)]);
  var AZ = 300, AXS = 150, AYS = 1.5, AB_ITEMS = [], ax = 80;
  AB.forEach(function (a, k) {
    var w = Math.round(a[1] * AXS), h = Math.round(Math.abs(a[2]) * AYS);
    AB_ITEMS.push(['ab' + k, ax, a[2] >= 0 ? AZ - h : AZ, w, h, 'toilgas-col ' + a[3], '']);
    AB_ITEMS.push(['al' + k, ax, AZ + 22, w, 0, 'toilgas-axl', F('<b>{0}</b><br>{1} Mt · ${2}/t', a[0], a[1].toFixed(1), a[2])]);
    ax += w;
  });
  var MAC = 'zax ' + AB_ITEMS.map(function (a) { return a[0]; }).join(' ');
  var SCOPES = 'shd sb0 sb1 sb2 sl0 sl1';
  S.push(lesson({
    level: 'adv', id: 'og-emissions', pre: 'a3', title: '排出量、メタン、エネルギー転換', pillar: '規制', file: 'emissions.md',
    tag: '石油会社の排出の大半は<b>顧客が燃料を燃やすこと</b>から生じます。自社分は小さいものの、削減を完全に自分でコントロールできるのはそこです。',
    notes: [
      ['h1', '# 排出量の3つのスコープ'],
      ['s1', 'スコープ1：自社の操業（フレア、ベント、現場で燃やす燃料）'],
      ['s2', 'スコープ2：購入する電気と熱'],
      ['s3', 'スコープ3：主に顧客が製品を燃やすこと'],
      ['b1', ''],
      ['h2', '# 原単位'],
      ['i1', '炭素原単位 = （スコープ1 + 2）÷ 生産量（バレル）'],
      ['b2', ''],
      ['h3', '# メタン'],
      ['m1', '漏えい、ベント、不完全なフレアでメタンが放出される'],
      ['m2', '発見して直す：カメラ、ドローン、衛星（LDAR）'],
      ['b3', ''],
      ['h4', '# どの削減策が採算に合うか'],
      ['a1', '削減コスト曲線：トン当たりコスト順に並べた対策'],
      ['a2', '炭素価格より安い対策は元が取れる'],
      ['b4', ''],
      ['h5', '# 規制は厳しくなっている'],
      ['r1', 'メタン規制、カーボンプライシング、気候関連開示'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['t1', 'まず自社の排出を、安い1トンから減らす']
    ],
    items: SC_ITEMS.concat([
      ['info', 30, 180, 740, 0, 'card blue toilgas-box', ''],
      ['cinfo', 30, 20, 740, 0, 'card blue toilgas-box', ''],
      ['zax', 70, AZ, 640, 2, 'toilgas-axis', ''],
      ['cp', 70, AZ - Math.round(CPRICE * AYS), 640, 2, 'toilgas-hline amber', F('<span>炭素価格 ${0}/t</span>', CPRICE)]
    ]).concat(AB_ITEMS).concat([
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>まず自社の排出を、安い1トンから減らす</span>']
    ]),
    steps: [
      { k: ['h1', 's1'], say: F('<b>スコープ1</b>は会社自身の排出です。フレア、ベント、現場で燃やす燃料です。Sakura Oilでは年<b>{0} Mt</b> CO2eです。', SC[0][1]),
        on: 'shd sb0 sl0 info',
        set: { info: hd('スコープ1 · 直接排出') + li('ガスフレア、放出ガス、燃料を燃やすタービンや加熱炉。') + li('会社が完全にコントロールできます。') } },
      { k: 's2', say: F('<b>スコープ2</b>は購入する電気と熱から生じます：<b>{0} Mt</b>。', SC[1][1]),
        on: 'shd sb0 sb1 sl0 sl1 info',
        set: { info: hd('スコープ2 · 購入エネルギー') + li('購入電力がクリーンになるか、使用量が減ると下がります。') } },
      { k: 's3', say: F('<b>スコープ3</b>は主に顧客がガソリン、軽油、ガスを燃やすことによるものです：<b>{0} Mt</b>、全体の{0}%です。', SC[2][1]),
        on: SCOPES + ' info', flash: 'sb2', tone: { info: 'purple' },
        set: { info: hd('スコープ3 · バリューチェーン') + li('石油・ガス会社では、これが圧倒的に<b>最大</b>の部分です。') + li('顧客が燃料を減らすか、エネルギーを切り替えないと減りません。') } },
      { k: ['h2', 'i1'], say: F('投資家は生産者を<b>炭素原単位</b>で比べます：（{0} + {1}）Mt ÷ {2}百万boe = 約<b>{3} kg CO2e/boe</b>。', SC[0][1], SC[1][1], PROD, INT),
        on: SCOPES + ' info', tone: { info: 'amber' },
        set: { info: hd('炭素原単位') + li(F('{0} Mt ÷ {1}百万boe', SC[0][1] + SC[1][1], PROD)) + '<div class="toilgas-big">' + F('≈ {0} kg CO2e / boe', INT) + '</div>' } },
      { k: ['h3', 'm1'], say: '天然ガスの主成分は<b>メタン</b>で、最初の数十年はCO2よりはるかに多くの熱を閉じ込めます。漏えい、ベント、燃焼の悪いフレアから逃げ出します。',
        on: SCOPES + ' info', tone: { info: 'red' },
        set: { info: hd('メタンが逃げる場所') + li('バルブ、シール、古い配管からの<b>漏えい</b>。') + li('<b>ベント</b>：保守作業時などに意図的に放出するガス。') + li('ガスを燃やしきれない<b>フレア</b>。') } },
      { k: 'm2', say: '漏えい検知・修理（<b>LDAR</b>）プログラムは、特殊カメラ、ドローン、衛星で漏えいを見つけ、すぐに直します。回収したガスは販売できます。',
        on: SCOPES + ' info', tone: { info: 'green' },
        set: { info: hd('LDAR') + li('<b>光学式ガス可視化</b>カメラで漏れるガスが見えます。') + li('衛星は宇宙から非常に大きな漏えいを見つけられます。') + li('直した漏えいの分だけ、ガスを販売に回せます。') } },
      { k: ['h4', 'a1'], say: '<b>削減コスト曲線</b>は対策をトン当たりコスト順に並べます。幅は年間削減量、高さはコストです。漏えいの修理は<b>お金が浮く</b>ほどです。',
        on: MAC + ' cinfo', wait: 4400,
        set: { cinfo: hd('削減の選択肢') + li(AB.map(function (a) { return F('{0}：{1} Mt、${2}/t', a[0], a[1].toFixed(1), a[2]); }).join(' · ')) } },
      { k: 'a2', say: F('炭素価格がトン当たり<b>${0}</b>なら、線より下の対策はすべて元が取れます：年<b>{1} Mt</b>。${2}のCO2回収には、より高い価格か支援が必要です。', CPRICE, PAYS.toFixed(1), AB[2][2]),
        on: MAC + ' cp cinfo', tone: { ab2: 'red', cinfo: 'green' },
        set: { cinfo: hd(F('炭素価格 ${0}/t', CPRICE)) + li(F('線より下：年<b>{0} Mt</b>が自ら元を取ります。', PAYS.toFixed(1))) + li('線より上：より高い価格、補助金、新技術が必要です。') }, wait: 4400 },
      { k: ['h5', 'r1'], say: '規制は厳しくなり続けています。石油・ガスのメタン規制（EUでは輸入品にも及びます）、カーボンプライシング、投資家が比較できる気候関連開示です。',
        on: SCOPES + ' info', tone: { info: 'purple' },
        set: { info: hd('規制と開示') + li('<b>EU</b>：測定、漏えい修理、フレアに関するメタン規制。輸入される石油・ガスにも要件があります。') +
          li('<b>日本</b>：SSBJのサステナビリティ開示基準。GX-ETSの排出量取引は、大規模排出者について任意参加から義務化へ移行中です。') } },
      { k: ['h6', 't1'], say: '信頼できる計画は、会社がコントロールできることから始まります。スコープ1と2を正しく測り、まずメタンを直し、それからコスト曲線を上っていきます。',
        on: MAC + ' cp moral', tone: { ab2: 'red' } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-process-safety': {
      facts: [['漏えい（封じ込めの喪失）', '石油、ガス、化学品が本来あるべき設備から漏れ出すこと'], ['ボウタイ', '脅威、予防バリア、トップイベント、緩和バリア、結果を示す図'],
        ['HAZOP', 'ハザード・オペラビリティ・スタディ：設計を体系的に「もし〜なら」と検討するレビュー'], ['MOC', '変更管理：あらゆる変更の前に審査と承認を行うこと'],
        ['Tier 1 事象', 'API RP 754やIOGPのガイダンスで定義される重大なプロセス安全事象']],
      pitfalls: ['災害率だけでプロセス安全を判断する。', '研修のように、単独では脅威を止められないものを「バリア」に数える。',
        '一時的なバイパスや期限切れの試験を積み上げてしまう。'],
      uses: ['ボウタイ図はセーフティケースや制御室スタッフの訓練で使われます。', 'バリア健全性ダッシュボードは、現場ごとに期限切れの試験と未完了の対策を示します。'],
      interview: [{ q: '労働安全とプロセス安全の違いは何ですか？', a: '労働安全は1人に起きる日常のけがを扱います。プロセス安全は火災や爆発につながるまれな漏えいを扱うため、独自のバリアと指標が必要です。' },
        { q: 'プロセス安全の先行指標を1つ挙げてください。', a: '安全上重要なバリア試験のうち期限切れの割合、または監査やHAZOPで出た未完了の対策の数です。' }]
    },
    'og-predictive': {
      facts: [['異常検知', '通常の履歴と異なる挙動を検知するモデル'], ['リードタイム', '最初の警告から故障までの日数'],
        ['適合率', '本物のアラート ÷ 全アラート'], ['再現率', '捉えた故障 ÷ 全故障'],
        ['デジタルツイン', 'プラントや機械をデータで動かす生きたモデル。変更の試験に使う']],
      pitfalls: ['アラートに対応できるチームなしでモデルを作る。', '故障履歴が少なすぎる状態で学習し、モデルが本物の故障を見たことがない。',
        '記録を確認せずに、回避したトリップをすべて節約額として数える。'],
      uses: ['遠隔監視センターが多くの現場の回転機械を見守ります。', '信頼性チームは、生産損失と修理費で問題機器を順位付けします。'],
      interview: [{ q: 'エンジニアが予測モデルを無視するのはなぜですか？', a: '誤報が多すぎる、アラートの理由がわからない、行動する時間や部品がない、などです。精度と同じくらい、適合率と明確な業務フローが大切です。' },
        { q: '予知保全プロジェクトの価値はどう評価しますか？', a: '計画外故障のコスト（生産損失と修理）と計画修理のコストの差に、モデルが実際に捉える故障の数を掛け、運用コストを引きます。' }]
    },
    'og-emissions': {
      facts: [['スコープ1、2、3', '直接排出、購入エネルギー、それ以外のバリューチェーン'], ['炭素原単位', '生産単位あたりの排出量。例：kg CO2e/boe'],
        ['LDAR', '漏えい検知・修理'], ['フレア / ベント', '使えない・売れないガスを燃やす / 放出すること'],
        ['MACカーブ', '限界削減費用曲線：トン当たりコスト順に並べた対策']],
      pitfalls: ['スコープ1と2だけを報告して、低炭素企業と名乗る。', 'メタンのトン数とCO2eのトン数を換算せずに混ぜる。',
        '削減はすべてお金がかかると思い込む。漏えい修理はたいてい元が取れます。'],
      uses: ['企業は原単位とメタンの目標を設定し、毎年報告します。', '計画担当者は削減コスト曲線を作り、資金を出す案件を選びます。'],
      interview: [{ q: '石油会社のスコープ3が大きいのはなぜですか？', a: '排出の大半は顧客が燃料を燃やすときに起きるからです。自社の操業は全体のごく一部です。' },
        { q: 'メタンが優先課題なのはなぜですか？', a: '短期的にはCO2よりはるかに多くの熱を閉じ込め、多くの漏えいは安く直せ、回収したガスは販売できるからです。' }]
    }
  });
})();
