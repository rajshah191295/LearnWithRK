/* Project Management track — Intermediate lessons (level 'mid'): scheduling and the critical path,
 * the risk register, and stakeholder & communication planning.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step paints its full end state, so a deep link or fast-forward lands on the same picture as playback.
 * Same fictional running example as the Foundations lessons: Tidewell Clinic's booking website.
 * CSS: intermediate.css (prefix pmg-a-; the shared pieces such as pmg-a-kv live in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, nm) { if (!ok) throw new Error('project-management ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found: ' + arguments[k]);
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
  var money = function (v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pmg-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pmg-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pmg-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pmg-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="pmg-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pmg-a-mo pmg-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pmg-a-mo pmg-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pmg-a-mo pmg-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, nm, role, cls) {
    return I(id, x, y, FIG + '<b>' + nm + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pmg-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'pmg-a-hap pmg-a-sad'); if (m) a.add(id, 'pmg-a-' + m); };

  var S = [];

  /* ======================= 4. Scheduling & the critical path ======================= */
  var cpCode = [
    '# スケジューリングとクリティカルパス',
    '- アクティビティ、所要期間、依存関係を洗い出す',
    '- ネットワーク図を描く：ボックスと矢印',
    '',
    '# フォワードパス（最早日程）',
    '- ES = 直前のボックスの EF のうち最も遅い値',
    '- EF = ES + 所要期間',
    '# バックワードパス（最遅日程）',
    '- LF = 直後のボックスの LS のうち最も早い値',
    '- LS = LF − 所要期間',
    '',
    '# フロート = LS − ES',
    '- タスクが遅れても、プロジェクトを',
    '  遅らせずに済む日数',
    '# クリティカルパス：フロート = 0',
    '- 最長のパスが終了日を決める',
    '- ここで遅れる = プロジェクトが遅れる',
    '',
    '# スケジュール短縮',
    '- クラッシング：クリティカルなタスクに人を足す',
    '- ファストトラッキング：タスクを重ねる（リスク増）',
    '- 準クリティカルなパスにも注意'
  ];
  var cpAt = finder(cpCode, 'critical-path');
  /* activities in working days, in an order where every predecessor comes first; c/r = column/row on stage */
  var CP = [
    { k: 'A', n: '要件定義', d: 5, pre: [], c: 0, r: 1 },
    { k: 'B', n: '設計', d: 8, pre: ['A'], c: 1, r: 0 },
    { k: 'E', n: 'コンテンツ', d: 6, pre: ['A'], c: 1, r: 2 },
    { k: 'C', n: 'バックエンド', d: 12, pre: ['B'], c: 2, r: 0 },
    { k: 'D', n: 'フロントエンド', d: 9, pre: ['B'], c: 2, r: 1 },
    { k: 'F', n: 'テスト', d: 7, pre: ['C', 'D', 'E'], c: 3, r: 1 },
    { k: 'G', n: '公開', d: 2, pre: ['F'], c: 4, r: 1 }
  ];
  var CP_BY = {};
  CP.forEach(function (x) { CP_BY[x.k] = x; });
  var cpm = function (dur) {
    var es = {}, ef = {}, ls = {}, lf = {}, fl = {}, end = 0;
    CP.forEach(function (x) {
      es[x.k] = x.pre.length ? Math.max.apply(null, x.pre.map(function (p) { return ef[p]; })) : 0;
      ef[x.k] = es[x.k] + dur[x.k];
      end = Math.max(end, ef[x.k]);
    });
    CP.slice().reverse().forEach(function (x) {
      var succ = CP.filter(function (y) { return y.pre.indexOf(x.k) !== -1; });
      lf[x.k] = succ.length ? Math.min.apply(null, succ.map(function (y) { return ls[y.k]; })) : end;
      ls[x.k] = lf[x.k] - dur[x.k];
      fl[x.k] = ls[x.k] - es[x.k];
    });
    return { es: es, ef: ef, ls: ls, lf: lf, fl: fl, end: end };
  };
  var CP_BASE = {};
  CP.forEach(function (x) { CP_BASE[x.k] = x.d; });
  var withDur = function (k, v) { var d = {}; CP.forEach(function (x) { d[x.k] = x.k === k ? v : CP_BASE[x.k]; }); return d; };
  var R0 = cpm(CP_BASE);
  var CP_CRIT = CP.filter(function (x) { return R0.fl[x.k] === 0; }).map(function (x) { return x.k; });
  check(R0.end === 34 && CP_CRIT.join('') === 'ABCFG' && R0.fl.E === 14 && R0.fl.D === 3, 'critical-path base');
  check(R0.es.F === 25 && R0.ef.C === 25 && R0.ef.D === 22 && R0.ef.E === 11, 'critical-path merge');
  check(sum(CP_CRIT.map(function (k) { return CP_BASE[k]; })) === R0.end, 'critical-path length');
  var SLIP_E = 5, SLIP_C = 2;
  var R_E = cpm(withDur('E', CP_BASE.E + SLIP_E)), R_C = cpm(withDur('C', CP_BASE.C + SLIP_C));
  check(R_E.end === 34 && R_C.end === 36, 'critical-path slips');
  var CRASH = 9, DUR_X = withDur('C', CRASH), RX = cpm(DUR_X);
  var CP_CRITX = CP.filter(function (x) { return RX.fl[x.k] === 0; }).map(function (x) { return x.k; });
  check(RX.end === 31 && CP_CRITX.join('') === 'ABCDFG' && RX.fl.E === 11, 'critical-path crash');

  var NX = function (x) { return 16 + x.c * 156; }, NY = function (x) { return 50 + x.r * 100; };
  var CP_W = 128, CP_H = 70;
  var CP_EDGES = [];
  CP.forEach(function (x) { x.pre.forEach(function (p) { CP_EDGES.push([p, x.k]); }); });
  var edgeId = function (e) { return 'pmg-a-cp-w' + e[0] + e[1]; };
  var edgePath = function (e) {
    var f = CP_BY[e[0]], t = CP_BY[e[1]];
    var fx = NX(f) + CP_W, fy = NY(f) + CP_H / 2, tx = NX(t), ty = NY(t) + CP_H / 2;
    return fy === ty ? 'M' + fx + ' ' + fy + ' H' + tx : 'M' + fx + ' ' + fy + ' H' + (tx - 14) + ' V' + ty + ' H' + tx;
  };
  /* phase 0 names only · 1 + early dates · 2 + late dates · 3 + float · crit: colour the critical path */
  var cpNet = function (a, dur, phase, crit) {
    var R = cpm(dur);
    CP.forEach(function (x) {
      a.text('pmg-a-cp-d' + x.k, dur[x.k] + 'd');
      a.text('pmg-a-cp-es' + x.k, phase >= 1 ? String(R.es[x.k]) : '');
      a.text('pmg-a-cp-ef' + x.k, phase >= 1 ? String(R.ef[x.k]) : '');
      a.text('pmg-a-cp-ls' + x.k, phase >= 2 ? String(R.ls[x.k]) : '');
      a.text('pmg-a-cp-lf' + x.k, phase >= 2 ? String(R.lf[x.k]) : '');
      a.text('pmg-a-cp-fl' + x.k, phase >= 3 ? 'フロート ' + R.fl[x.k] : '');
      var on = crit && R.fl[x.k] === 0;
      if (on) a.add('pmg-a-cp-n' + x.k, 'pmg-a-crit'); else a.rm('pmg-a-cp-n' + x.k, 'pmg-a-crit');
      if (phase >= 3 && R.fl[x.k] > 0) a.add('pmg-a-cp-n' + x.k, 'pmg-a-slack'); else a.rm('pmg-a-cp-n' + x.k, 'pmg-a-slack');
    });
    CP_EDGES.forEach(function (e) {
      var on = crit && R.fl[e[0]] === 0 && R.fl[e[1]] === 0 && R.ef[e[0]] === R.es[e[1]];
      if (on) a.add(edgeId(e), 'pmg-a-critw'); else a.rm(edgeId(e), 'pmg-a-critw');
    });
  };
  var cpWires = function (a, on) { var w = CP_EDGES.map(edgeId); if (on) a.add(w, 'drawn'); else a.rm(w, 'drawn'); };
  var cpGlow = function (a, k) { a.rm(CP.map(function (x) { return 'pmg-a-cp-n' + x.k; }), 'glow'); if (k) a.add('pmg-a-cp-n' + k, 'glow'); };
  var CP_STRIPS = ['list', 'dep', 'fwd', 'merge', 'bwd', 'float', 'crit', 'slip', 'crash'];
  var CP_ALL = CP_STRIPS.map(function (s) { return 'pmg-a-cp-s-' + s; }).concat(['pmg-a-cp-key', 'pmg-a-cp-moral']);
  var strip = function (key, html, t) { return I('pmg-a-cp-s-' + key, 16, 336, html, { w: 752, cls: 'card pmg-a-strip ' + (t || 'gray') + ' hidden' }); };
  var critStr = function (ks) { return ks.join(' → '); };

  S.push({
    level: 'mid', id: 'critical-path', title: 'スケジューリングとクリティカルパス', pillar: 'スケジューリング', file: 'schedule.md',
    tag: 'ネットワークを 2 回たどると、すべてのタスクの<b>フロート</b>がわかります。フロートがゼロの連なりが<b>クリティカルパス</b>です。',
    code: cpCode.join('\n'),
    html: svg(CP_EDGES.map(function (e) { return wire(edgeId(e), edgePath(e), { cls: 'pmg-a-cpw' }); }).join('')) +
      CP.map(function (x) {
        return I('pmg-a-cp-n' + x.k, NX(x), NY(x),
          '<div class="pmg-a-cr"><span id="pmg-a-cp-es' + x.k + '"></span><b id="pmg-a-cp-d' + x.k + '">' + x.d + 'd</b><span id="pmg-a-cp-ef' + x.k + '"></span></div>' +
          '<div class="pmg-a-cn"><i>' + x.k + '</i>' + x.n + '</div>' +
          '<div class="pmg-a-cr pmg-a-cr2"><span id="pmg-a-cp-ls' + x.k + '"></span><b id="pmg-a-cp-fl' + x.k + '"></b><span id="pmg-a-cp-lf' + x.k + '"></span></div>',
          { w: CP_W, h: CP_H, cls: 'pmg-a-cpn' });
      }).join('') +
      I('pmg-a-cp-key', 640, 268, '<div class="pmg-a-cpn pmg-a-keyn"><div class="pmg-a-cr"><span>ES</span><b>期間</b><span>EF</span></div><div class="pmg-a-cn">アクティビティ</div>' +
        '<div class="pmg-a-cr pmg-a-cr2"><span>LS</span><b>フロート</b><span>LF</span></div></div>', { w: CP_W, cls: 'hidden' }) +
      strip('list', '<b>' + CP.length + ' 個のアクティビティ</b>（WBS から）· 所要期間は稼働日 · Ben、Chen、Dana が見積もり', 'blue') +
      strip('dep', '矢印は<b>「先に終わっていなければならない」</b>という意味です。テストにはバックエンド、フロントエンド、<i>そして</i>コンテンツが必要です。', 'blue') +
      strip('fwd', '<b>フォワードパス：</b>0 日目から開始 · EF = ES + 所要期間 · 最短の終了日：<b> ' + R0.end + '</b>', 'blue') +
      strip('merge', '<b>合流点：</b>テストは、直前のボックスのうち最も遅いものを待ちます：max(' + R0.ef.C + ', ' + R0.ef.D + ', ' + R0.ef.E + ') = <b>' + R0.es.F + '</b>', 'amber') +
      strip('bwd', '<b>バックワードパス：</b>開始は ' + R0.end + ' 日目 · LS = LF − 所要期間 · ボックスの LF = 直後の LS のうち最も早い値', 'purple') +
      strip('float', '<b>フロート = LS − ES：</b>コンテンツは <b>' + R0.fl.E + ' 日</b>遅れても大丈夫、フロントエンドは ' + R0.fl.D + ' 日、残りは <b>0</b>', 'green') +
      strip('crit', '<b>クリティカルパス</b> ' + critStr(CP_CRIT) + ' = ' + CP_CRIT.map(function (k) { return CP_BASE[k]; }).join(' + ') + ' = <b>' + R0.end + ' 日</b>', 'red') +
      strip('slip', 'コンテンツが ' + SLIP_E + ' 日遅れる → 終了は <b>' + R_E.end + '</b> のまま（フロートが吸収）· バックエンドが ' + SLIP_C + ' 日遅れる → <b>' + R_C.end + '</b>', 'red') +
      strip('crash', '<b>クラッシング</b> バックエンド ' + CP_BASE.C + ' → ' + CRASH + ' 日（開発者を 1 人追加）： ' + R0.end + ' → <b>' + RX.end + ' 日</b> · クリティカルパスが <b>2 本</b>に', 'amber') +
      moral('pmg-a-cp-moral', '自分のクリティカルパスを知る。そして、そのすぐ後ろのパスも'),
    steps: [
      { line: cpAt('# スケジューリング', '- アクティビティ'), say: 'WBS から始めます：<b>アクティビティ</b>を洗い出し、それぞれの所要期間と、何に依存するかを書きます。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-list'); cpWires(a, false); cpNet(a, CP_BASE, 0, false); cpGlow(a, '');
      }, wait: 3200 },
      { line: cpAt('- ネットワーク図'), say: '<b>ネットワーク図</b>を描きます：矢印は「先に終わっていなければならない」という意味です。テストの前に 3 つが終わっている必要があります。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-dep'); cpWires(a, true); cpNet(a, CP_BASE, 0, false); cpGlow(a, 'F');
      }, wait: 3400 },
      { line: cpAt('# フォワードパス', '- ES =', '- EF ='), say: '<b>フォワードパス</b>：0 日目から各所要期間を足して、最早開始と最早終了を求めます。終了日：<b> ' + R0.end + '</b>.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-fwd pmg-a-cp-key'); cpWires(a, true); cpGlow(a, '');
        cpNet(a, CP_BASE, 0, false);
        a.later(400, function () { cpNet(a, CP_BASE, 1, false); a.flash(CP.map(function (x) { return 'pmg-a-cp-ef' + x.k; })); });
      }, wait: 3800 },
      { line: cpAt('- ES ='), say: '矢印が合流する所では<b>最も遅い</b>値を取ります：テストを開始できるのは、バックエンドが終わる <b>' + R0.es.F + '</b> 日目です。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-merge pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 1, false); cpGlow(a, 'F');
        a.flash('pmg-a-cp-esF');
      }, wait: 3600 },
      { line: cpAt('# バックワードパス', '- LF =', '- LS ='), say: '<b>バックワードパス</b>： ' + R0.end + '日目から逆にたどり、各タスクの最遅開始と最遅終了を求めます。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-bwd pmg-a-cp-key'); cpWires(a, true); cpGlow(a, '');
        cpNet(a, CP_BASE, 1, false);
        a.later(400, function () { cpNet(a, CP_BASE, 2, false); a.flash(CP.map(function (x) { return 'pmg-a-cp-ls' + x.k; })); });
      }, wait: 3800 },
      { line: cpAt('# フロート', '- タスクが', '  遅らせずに済む日数'), say: '<b>フロート</b> = LS − ES。コンテンツには <b>' + R0.fl.E + ' 日</b>の余裕があり、フロントエンドは ' + R0.fl.D + '日。ほかには余裕がありません。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-float pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 3, false); cpGlow(a, '');
      }, wait: 3600 },
      { line: cpAt('# クリティカルパス', '- 最長のパス'), say: 'フロートがゼロの連なりが<b>クリティカルパス</b>です： ' + critStr(CP_CRIT) + ', <b>' + R0.end + ' 日</b>。最も長いパスであり、これがプロジェクトの最短期間です。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-crit pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 3, true); cpGlow(a, '');
      }, wait: 3800 },
      { line: cpAt('- ここで遅れる'), say: '試してみます：コンテンツが ' + SLIP_E + ' 日遅れても変化なし。バックエンドはわずか ' + SLIP_C + ' 日の遅れで、終了日が <b>' + R_C.end + '</b>.', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-slip pmg-a-cp-key'); cpWires(a, true); cpNet(a, CP_BASE, 3, true); cpGlow(a, '');
        a.flash('pmg-a-cp-nE'); a.later(900, function () { a.flash('pmg-a-cp-nC', 'shake'); });
      }, wait: 3800 },
      { line: cpAt('# スケジュール短縮', '- クラッシング', '- ファストトラッキング', '- 準クリティカル'), say: '早く終えるには、クリティカルなタスクを<b>クラッシング</b>します：バックエンドを ' + CP_BASE.C + ' → ' + CRASH + ' 日にすると <b>' + RX.end + '</b> 日になります。今度はフロントエンドもクリティカルです。', run: function (a) {
        paint(a, CP_ALL, 'pmg-a-cp-s-crash pmg-a-cp-key'); cpWires(a, true); cpNet(a, DUR_X, 3, true); cpGlow(a, '');
        a.flash('pmg-a-cp-dC'); a.later(1200, function () { a.show('pmg-a-cp-moral'); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 5. Risks & responses ======================= */
  var rrCode = [
    '# リスクと対応策',
    '- リスク：不確かな事象のうち、',
    '  起きれば目標に影響するもの',
    '- 課題：すでに起きたこと',
    '',
    '# 特定',
    '- ワークショップ、チェックリスト、過去のプロジェクト',
    '- 書き方：原因 → リスク → 影響',
    '# 評価：発生確率 × 影響度（1〜5）',
    '- 15 以上は赤 · 8〜14 は黄 · 7 以下は緑',
    '',
    '# 脅威への対応',
    '- 回避 · 転嫁 · 軽減 · 受容',
    '# 好機への対応',
    '- 活用 · 共有 · 強化 · 受容',
    '',
    '# 予備：受容したリスクのために',
    '- 期待値 = 発生確率 × コスト',
    '# リスク登録簿',
    '- ID、リスク、P、I、スコア、担当者、対応策',
    '- 毎週見直す。トリガーを監視する'
  ];
  var rrAt = finder(rrCode, 'risk-register');
  /* [id, risk, probability 1–5, impact 1–5, response key, response detail, owner] */
  var RESP = ['回避', '転嫁', '軽減', '受容'];
  var RR = [
    ['R2', '予約コードを知るのは Ben だけ', 4, 4, 2, 'ペア作業 + ドキュメント', 'Asha'],
    ['R1', '決済 API が終盤に変わる', 3, 4, 2, '早期スパイク', 'Ben'],
    ['R3', '旧記録の移行に失敗', 4, 3, 2, '試行', 'Chen'],
    ['R5', '健康メモをサイトに保存', 2, 5, 0, '保存しない', 'Dana'],
    ['R6', '受付スタッフの定着が遅い', 3, 2, 3, '予備', 'Chen'],
    ['R4', '公開時にホストが障害', 1, 5, 1, 'ホスティング SLA', 'Asha']
  ];
  var score = function (r) { return r[2] * r[3]; };
  var band = function (s) { return s >= 15 ? 'red' : s >= 8 ? 'amber' : 'green'; };
  var RR_S = RR.map(score);
  check(RR_S.join(',') === '16,12,12,10,6,5', 'risk-register scores (sorted)');
  var RR_BANDS = { red: 0, amber: 0, green: 0 };
  RR_S.forEach(function (s) { RR_BANDS[band(s)]++; });
  check(RR_BANDS.red === 1 && RR_BANDS.amber === 3 && RR_BANDS.green === 2, 'risk-register bands');
  var MIT_P = 2, MIT_S = MIT_P * RR[0][3];
  check(MIT_S === 8 && band(MIT_S) === 'amber', 'risk-register mitigation');
  /* contingency reserve: [row index, probability %, cost if it happens] for the risks kept in the budget */
  var EV = [[1, 30, 8000], [2, 40, 6000], [4, 30, 5000]];
  var EV_V = EV.map(function (e) { return e[1] * e[2] / 100; });
  var EV_T = sum(EV_V);
  check(EV_V.join(',') === '2400,2400,1500' && EV_T === 6300, 'risk-register reserve');
  /* heat map geometry */
  var GX = function (i) { return 44 + (i - 1) * 46; }, GY = function (p) { return 36 + (5 - p) * 46; };
  var rrDot = function (a, k, p) { a.move('pmg-a-rr-d' + k, 20 + GX(RR[k][3]) + 5, 48 + GY(p) + 5); };
  /* mitigated: 0 or 1 (R2 after pairing) */
  var rrState = function (a, mit) {
    var p = mit ? MIT_P : RR[0][2], s = p * RR[0][3];
    a.text('pmg-a-rr-p0', String(p)); a.text('pmg-a-rr-s0', String(s));
    tone(a, 'pmg-a-rr-s0 pmg-a-rr-d0', band(s));
    rrDot(a, 0, p);
  };
  var rrRows = function (a, on) {
    var r = RR.map(function (_, k) { return 'pmg-a-rr-row' + k; }), d = RR.map(function (_, k) { return 'pmg-a-rr-d' + k; });
    if (on) { a.show(r); a.show(d); } else { a.hide(r); a.hide(d); }
  };
  var rrResp = function (a, on) { var r = RR.map(function (_, k) { return 'pmg-a-rr-rs' + k; }).concat(['pmg-a-rr-rh']); if (on) a.show(r); else a.hide(r); };
  var rrTint = function (a, on) { if (on) a.add('pmg-a-rr-grid pmg-a-rr-reg', 'pmg-a-tint'); else a.rm('pmg-a-rr-grid pmg-a-rr-reg', 'pmg-a-tint'); };
  var RR_CARDS = ['ri', 'src', 'id', 'sc', 'band', 'resp', 'mit', 'opp', 'ev', 'rev'];
  var RR_ALL = RR_CARDS.map(function (c) { return 'pmg-a-rr-' + c; }).concat(['pmg-a-rr-reg', 'pmg-a-rr-leg', 'pmg-a-rr-moral']);
  var RR_RC = [['purple', '回避', 'R5：健康メモを一切保存しない'], ['blue', '転嫁', 'R4：障害時はホストの SLA で補償'], ['amber', '軽減', 'R1 R2 R3：早めに P か I を下げる'], ['gray', '受容', 'R6：予備を確保し、監視する']];

  S.push({
    level: 'mid', id: 'risk-register', title: 'リスクと対応策', pillar: 'リスク', file: 'risk-register.md',
    tag: '各リスクを<b>発生確率 × 影響度</b>で採点し、担当者付きの対応策を選び、登録簿を毎週見直します。',
    code: rrCode.join('\n'),
    html: svg('') +
      I('pmg-a-rr-ylab', 20, 22, '発生確率 ↑', { cls: 'label' }) +
      I('pmg-a-rr-grid', 20, 48, range(25).map(function (n) {
        var p = 5 - Math.floor(n / 5), i = n % 5 + 1;
        return '<div class="pmg-a-cell ' + band(p * i) + '" style="left:' + GX(i) + 'px;top:' + GY(p) + 'px"></div>';
      }).join('') +
        range(5).map(function (k) { return '<div class="pmg-a-gn" style="left:14px;top:' + (GY(k + 1) + 13) + 'px">' + (k + 1) + '</div><div class="pmg-a-gn" style="left:' + (GX(k + 1) + 15) + 'px;top:268px">' + (k + 1) + '</div>'; }).join(''),
        { w: 280, h: 290 }) +
      I('pmg-a-rr-xlab', 64, 336, '影響度 →', { cls: 'label' }) +
      RR.map(function (r, k) {
        return I('pmg-a-rr-d' + k, 20 + GX(r[3]) + 5, 48 + GY(r[2]) + 5, r[0], { w: 34, h: 34, cls: 'pmg-a-dot ' + band(score(r)) + ' hidden' });
      }).join('') +
      I('pmg-a-rr-leg', 150, 336, '<span class="pmg-a-lg red">15+</span><span class="pmg-a-lg amber">8–14</span><span class="pmg-a-lg green">≤ 7</span>', { cls: 'hidden' }) +
      I('pmg-a-rr-reg', 316, 46, '<table class="pmg-a-tbl pmg-a-rtbl"><tr><th>ID</th><th>リスク</th><th>P</th><th>I</th><th>スコア</th>' +
        '<th><span class="hidden" id="pmg-a-rr-rh">対応策</span></th><th>担当者</th></tr>' +
        RR.map(function (r, k) {
          return '<tr class="hidden" id="pmg-a-rr-row' + k + '"><td>' + r[0] + '</td><td>' + r[1] + '</td><td id="pmg-a-rr-p' + k + '">' + r[2] + '</td><td>' + r[3] + '</td>' +
            '<td><span class="pmg-a-sc2 ' + band(score(r)) + '" id="pmg-a-rr-s' + k + '">' + score(r) + '</span></td>' +
            '<td><span class="pmg-a-rsp hidden" id="pmg-a-rr-rs' + k + '"><b class="' + RR_RC[r[4]][0] + '">' + RESP[r[4]] + '</b> ' + r[5] + '</span></td><td>' + r[6] + '</td></tr>';
        }).join('') + '</table>', { w: 464, cls: 'card gray hidden' }) +
      I('pmg-a-rr-ri', 316, 48, '<div class="hd">リスクか課題か？</div>' +
        '<div class="pmg-a-kv amber"><i>リスク · 起きるかもしれない</i><b>決済 API が変わるかもしれない</b></div>' +
        '<div class="pmg-a-kv red"><i>課題 · すでに起きた</i><b>今日はテストサーバーが停止中</b></div>' +
        '<div class="pmg-a-note">リスクはリスク登録簿に載せて対応策を決めます。課題は課題管理表に載せて、今すぐ解決します。</div>', { w: 464, cls: 'card amber hidden' }) +
      I('pmg-a-rr-src', 316, 48, '<div class="hd">リスクの見つけ方</div>' +
        '<div class="pmg-a-chips"><span class="chip">リスクワークショップ</span><span class="chip">チェックリスト</span><span class="chip">過去の教訓</span><span class="chip">計画の前提条件</span><span class="chip">WBS を 1 行ずつ</span></div>', { w: 464, cls: 'card blue hidden' }) +
      I('pmg-a-rr-id', 316, 190, '<div class="hd">原因 → リスク → 影響</div>' +
        '<div class="pmg-a-step"><i>1</i><span>予約コードを知るのが Ben だけ<b>なので</b>、</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>大事な時期に<b>彼が不在になる</b>かもしれず、</span></div>' +
        '<div class="pmg-a-step"><i>3</i><span><b>そうなると</b>公開が数週間遅れる。</span></div>' +
        '<div class="pmg-a-note">手を打てる原因、事象、そしてそれが目標に与える影響。</div>', { w: 464, cls: 'card purple hidden' }) +
      I('pmg-a-rr-sc', 316, 268, '<div class="hd">スコア = P × I</div>' +
        '<div class="pmg-a-calc">' + RR[0][0] + ': ' + RR[0][2] + ' × ' + RR[0][3] + ' = ' + RR_S[0] + '</div>' +
        '<div class="pmg-a-calc">' + RR[5][0] + ': ' + RR[5][2] + ' × ' + RR[5][3] + ' = ' + RR_S[5] + '</div>' +
        '<div class="pmg-a-note">1〜5 の尺度はわざと大まかです。リストを並べ替えるためのもので、厳密な計算ではありません。</div>', { w: 464, cls: 'card blue hidden' }) +
      I('pmg-a-rr-band', 316, 268, '<div class="hd">区分帯</div>' +
        '<div class="pmg-a-kv red"><i>赤 · すぐ対処</i><b>' + RR_BANDS.red + ' 件</b></div>' +
        '<div class="pmg-a-kv amber"><i>黄 · 対応策を計画</i><b>' + RR_BANDS.amber + ' 件</b></div>' +
        '<div class="pmg-a-kv green"><i>緑 · 監視</i><b>' + RR_BANDS.green + ' 件</b></div>', { w: 464, cls: 'card gray hidden' }) +
      I('pmg-a-rr-resp', 316, 268, '<div class="hd">脅威への 4 つの対応</div><div class="pmg-a-grid2">' +
        RR_RC.map(function (c) { return '<div class="pmg-a-kv ' + c[0] + '"><i>' + c[1] + '</i><b>' + c[2] + '</b></div>'; }).join('') + '</div>', { w: 464, cls: 'card gray hidden' }) +
      I('pmg-a-rr-mit', 316, 268, '<div class="hd">最上位のリスクを軽減する</div>' +
        '<div class="pmg-a-sub">Chen が 2 週間 Ben とペアで作業し、Ben はコードの短いガイドを書きます。</div>' +
        '<div class="pmg-a-kv green"><i>' + RR[0][0] + ' の発生確率</i><b>' + RR[0][2] + ' → ' + MIT_P + '</b></div>' +
        '<div class="pmg-a-kv green"><i>スコア</i><b>' + RR_S[0] + ' → ' + MIT_S + ' · 赤 → 黄</b></div>', { w: 464, cls: 'card green hidden' }) +
      I('pmg-a-rr-opp', 316, 268, '<div class="hd">好機もリスクの一種</div>' +
        '<div class="pmg-a-kv green"><i>O1</i><b>姉妹クリニックの予約ウィジェットを再利用できるかもしれない</b></div>' +
        '<div class="pmg-a-kv green"><i>活用</i><b>Ben が第 1 週に確認する</b></div>' +
        '<div class="pmg-a-note">ほかの対応：共有（パートナーと組む）、強化（起きやすくする）、受容。</div>', { w: 464, cls: 'card green hidden' }) +
      I('pmg-a-rr-ev', 316, 268, '<div class="hd">コンティンジェンシー予備</div>' +
        EV.map(function (e, k) { return '<div class="pmg-a-kv"><i>' + RR[e[0]][0] + ' · ' + e[1] + '% × ' + money(e[2]) + '</i><b>' + money(EV_V[k]) + '</b></div>'; }).join('') +
        '<div class="pmg-a-kv amber"><i>予算内の予備</i><b>' + money(EV_T) + '</b></div>', { w: 464, cls: 'card amber hidden' }) +
      I('pmg-a-rr-rev', 316, 268, '<div class="hd">生きた文書に保つ</div>' +
        '<div class="pmg-a-step"><i>1</i><span>毎週：採点し直し、新しいリスクを追加し、古いものを閉じる</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>各リスクに <b>担当者</b> 1 人と <b>トリガー</b></span></div>' +
        '<div class="pmg-a-step"><i>3</i><span>トリガー発生 → 対応策を開始し、課題として記録</span></div>', { w: 464, cls: 'card blue hidden' }) +
      moral('pmg-a-rr-moral', '名前を付け、採点し、担当を決め、見直す'),
    steps: [
      { line: rrAt('# リスクと対応策', '- リスク：', '  起きれば目標に', '- 課題：'), say: '<b>リスク</b>は起きるかもしれないもの、<b>課題</b>はすでに起きたものです。リスクには対応策を計画し、課題は今すぐ解決します。', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-ri'); rrRows(a, false); rrResp(a, false); rrTint(a, false); rrState(a, 0);
      }, wait: 3400 },
      { line: rrAt('# 特定', '- ワークショップ', '- 書き方：'), say: 'チーム、チェックリスト、過去のプロジェクトからリスクを見つけます。それぞれを<b>原因 → リスク → 影響</b>の形で書きます。', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-src pmg-a-rr-id'); rrRows(a, false); rrResp(a, false); rrTint(a, false); rrState(a, 0);
      }, wait: 3600 },
      { line: rrAt('# 評価'), say: 'それぞれを<b>発生確率 × 影響度</b>（どちらも 1〜5）で採点します。「予約コードを知るのは Ben だけ」のスコアは <b>' + RR_S[0] + '</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-sc'); rrResp(a, false); rrTint(a, false); rrState(a, 0);
        rrRows(a, false);
        RR.forEach(function (_, k) { a.later(k * 250, function () { a.show('pmg-a-rr-row' + k); a.show('pmg-a-rr-d' + k); }); });
      }, wait: 3800 },
      { line: rrAt('- 15 以上は赤'), say: 'マップを色分けします：<b>' + RR_BANDS.red + ' 件が赤</b>、 ' + RR_BANDS.amber + ' 件が黄、 ' + RR_BANDS.green + ' 件が緑。右上が最初に注意を向ける場所です。', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-band pmg-a-rr-leg'); rrRows(a, true); rrResp(a, false); rrState(a, 0);
        rrTint(a, false); a.later(300, function () { rrTint(a, true); });
      }, wait: 3600 },
      { line: rrAt('# 脅威への対応', '- 回避'), say: '4 つの対応：<b>回避</b>（計画を変える）、<b>転嫁</b>（契約や保険）、<b>軽減</b>（P か I を下げる）、<b>受容</b>。', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-resp pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrState(a, 0);
        rrResp(a, false); RR.forEach(function (_, k) { a.later(k * 200, function () { a.show('pmg-a-rr-rs' + k); a.show('pmg-a-rr-rh'); }); });
      }, wait: 4000 },
      { line: rrAt('- 回避 · 転嫁 · 軽減'), say: '最上位のリスクを軽減します：Chen が Ben とペアで作業します。発生確率 ' + RR[0][2] + ' → ' + MIT_P + '、スコアは <b>' + RR_S[0] + ' → ' + MIT_S + '</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-mit pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true);
        rrState(a, 0); a.later(500, function () { rrState(a, 1); a.flash('pmg-a-rr-s0'); });
      }, wait: 3800 },
      { line: rrAt('# 好機への対応', '- 活用'), say: '不確実性は味方にもなります。<b>好機</b>：姉妹クリニックのウィジェットを再利用する。これを活用し、第 1 週に確認します。', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-opp pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true); rrState(a, 1);
      }, wait: 3600 },
      { line: rrAt('# 予備', '- 期待値'), say: '残すリスクには<b>予備</b>を予算化します：発生確率 × コスト。3 つのリスクの合計は <b>' + money(EV_T) + '</b>.', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-ev pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true); rrState(a, 1);
      }, wait: 3800 },
      { line: rrAt('# リスク登録簿', '- ID、リスク', '- 毎週見直す'), say: '<b>登録簿</b>は生きたリストです：リスクごとに担当者 1 人とトリガーを決め、毎週見直します。', run: function (a) {
        paint(a, RR_ALL, 'pmg-a-rr-reg pmg-a-rr-rev pmg-a-rr-leg'); rrRows(a, true); rrTint(a, true); rrResp(a, true); rrState(a, 1);
        a.later(800, function () { a.show('pmg-a-rr-moral'); });
      }, wait: 3800 }
    ]
  });

  /* ======================= 6. Stakeholders & communication ======================= */
  var shCode = [
    '# ステークホルダーとコミュニケーション',
    '- プロジェクトの影響を受ける人、または',
    '  プロジェクトに影響を与えうる人',
    '',
    '# 1. 特定：全員を早い段階で',
    '- 誰が払う？ 使う？ 承認する？ 止められる？',
    '# 2. 分析：権力 × 関心度',
    '- 権力 高・関心度 高：重点的に管理する',
    '- 権力 高・関心度 低：満足を維持する',
    '- 権力 低・関心度 高：情報を提供し続ける',
    '- 権力 低・関心度 低：監視する',
    '# 3. エンゲージメント：現在 vs 必要',
    '- 不認識 · 抵抗 · 中立 ·',
    '  supportive（支援）· leading（指導）',
    '- ギャップを埋める：何を恐れているか聞く',
    '# 4. コミュニケーション計画',
    '- 誰に、何を、どう、どの頻度で、担当者',
    '- 双方向型：会議、ワークショップ',
    '- プッシュ型：メール、レポート',
    '- プル型：Wiki、ダッシュボード',
    '# マップを毎月見直す',
    '- （RACI の役割：「チームのマネジメント」トラック）'
  ];
  var shAt = finder(shCode, 'stakeholder-plan');
  /* quadrants: tl = high power / low interest, tr = high / high, bl = low / low, br = low power / high interest */
  var SH = [
    { n: 'Dr Okafor', r: 'スポンサー', t: 'purple', q: 'tr', x: 300 },
    { n: 'Lin', r: '財務', t: 'blue', q: 'tl', x: 70 },
    { n: 'Ruiz', r: 'プライバシー', t: 'amber', q: 'tl', x: 160 },
    { n: '受付', r: 'スタッフ 4 人', t: 'green', q: 'br', x: 260 },
    { n: '患者', r: '利用者', t: 'blue', q: 'br', x: 350 },
    { n: 'ホスティング会社', r: 'ベンダー', t: 'gray', q: 'bl', x: 110 }
  ];
  var QY = { tl: 92, tr: 92, bl: 240, br: 240 };
  var QCOUNT = { tl: 0, tr: 0, bl: 0, br: 0 };
  SH.forEach(function (s) { QCOUNT[s.q]++; });
  check(QCOUNT.tr === 1 && QCOUNT.tl === 2 && QCOUNT.br === 2 && QCOUNT.bl === 1, 'stakeholder-plan quadrants');
  var RUIZ = 2, FD = 3, RUIZ_X2 = 370;
  var startX = function (k) { return 70 + (k % 3) * 120; }, startY = function (k) { return k < 3 ? 100 : 230; };
  var shPlace = function (a, mode) {
    /* mode 0: in a row (not analysed) · 1: on the grid · 2: on the grid, Ruiz moved up to manage closely */
    SH.forEach(function (s, k) {
      if (mode === 0) a.move('pmg-a-sh-f' + k, startX(k), startY(k));
      else if (mode === 2 && k === RUIZ) a.move('pmg-a-sh-f' + k, RUIZ_X2, QY.tr);
      else a.move('pmg-a-sh-f' + k, s.x, QY[s.q]);
    });
  };
  var LEVELS = ['不認識', '抵抗', '中立', '支援', '指導'];
  /* engagement: [stakeholder index, current level, desired level] */
  var ENG = [[0, 3, 4], [1, 2, 3], [3, 1, 3], [2, 0, 2]];
  var ENG_GAP = ENG.map(function (e) { return e[2] - e[1]; });
  check(ENG_GAP.join(',') === '1,1,2,2' && ENG.filter(function (e) { return e[1] !== e[2]; }).length === 4, 'stakeholder-plan engagement');
  var HOW = [['purple', '対面'], ['blue', 'プッシュ'], ['green', 'プル']];
  /* plan rows: [stakeholder index, what, how key, when] */
  var PLAN = [[0, 'ステアリング報告', 0, '2 週間ごと'], [1, '予算の 1 枚資料', 1, '毎月'], [2, 'プライバシーレビュー', 0, '設計時 + 公開時'],
    [3, 'デモ + Q&amp;A', 0, 'スプリントごと'], [4, '「オンライン予約」のお知らせ', 1, '2 週間前'], [5, 'ステータスダッシュボード', 2, '随時']];
  check(PLAN.length === SH.length, 'stakeholder-plan plan rows');
  var HOW_N = [0, 1, 2].map(function (h) { return PLAN.filter(function (p) { return p[2] === h; }).length; });
  check(HOW_N.join(',') === '3,2,1', 'stakeholder-plan channels');
  var SH_FIGS = SH.map(function (_, k) { return 'pmg-a-sh-f' + k; });
  var SH_GRID = ['pmg-a-sh-q-tl', 'pmg-a-sh-q-tr', 'pmg-a-sh-q-bl', 'pmg-a-sh-q-br', 'pmg-a-sh-ax', 'pmg-a-sh-ay'];
  var SH_ALL = SH_GRID.concat(['pmg-a-sh-def', 'pmg-a-sh-who', 'pmg-a-sh-grid', 'pmg-a-sh-eng', 'pmg-a-sh-fd', 'pmg-a-sh-plan', 'pmg-a-sh-rev',
    'pmg-a-sh-bub', 'pmg-a-sh-bub2', 'pmg-a-sh-moral']);
  var shStrat = function (a, on) { var q = ['tl', 'tr', 'bl', 'br'].map(function (x) { return 'pmg-a-sh-st-' + x; }); if (on) a.show(q); else a.hide(q); };
  var shHow = function (a, on) { var h = PLAN.map(function (_, k) { return 'pmg-a-sh-h' + k; }).concat(['pmg-a-sh-hh', 'pmg-a-sh-hl']); if (on) a.show(h); else a.hide(h); };
  var shRoles = function (a, on) { if (on) a.add(SH_FIGS, 'pmg-a-roles'); else a.rm(SH_FIGS, 'pmg-a-roles'); };
  var quad = function (q, x, y, lab, st) {
    return I('pmg-a-sh-q-' + q, x, y, '<span class="region-l">' + lab + '</span><span class="pmg-a-st hidden" id="pmg-a-sh-st-' + q + '">' + st + '</span>', { w: 196, h: 146, cls: 'region pmg-a-quad pmg-a-q' + q + ' hidden' });
  };

  S.push({
    level: 'mid', id: 'stakeholder-plan', title: 'ステークホルダーとコミュニケーション', pillar: 'ステークホルダー', file: 'stakeholders.md',
    tag: 'ステークホルダーを<b>権力と関心度</b>でマッピングし、エンゲージメントのギャップを埋め、誰に何をどう、いつ伝えるかを計画します。',
    code: shCode.join('\n'),
    html: svg('') +
      quad('tl', 40, 48, '権力 高 · 関心度 低', '満足を保つ') +
      quad('tr', 240, 48, '権力 高 · 関心度 高', '密接に関与する') +
      quad('bl', 40, 198, '権力 低 · 関心度 低', '監視') +
      quad('br', 240, 198, '権力 低 · 関心度 高', '情報を共有し続ける') +
      I('pmg-a-sh-ax', 40, 352, '関心度 →', { cls: 'label hidden' }) +
      I('pmg-a-sh-ay', 6, 30, '権力 ↑', { cls: 'label hidden' }) +
      SH.map(function (s, k) { return fig('pmg-a-sh-f' + k, startX(k), startY(k), s.n, s.r, s.t); }).join('') +
      I('pmg-a-sh-bub', 252, 160, 'これって、私たちへの<b>電話が増える</b>ってこと？', { w: 190, cls: 'pmg-a-bub green hidden' }) +
      I('pmg-a-sh-bub2', 252, 160, '先に私たちがテストするのね。<b>いいわ</b>。', { w: 190, cls: 'pmg-a-bub green hidden' }) +
      I('pmg-a-sh-def', 460, 48, '<div class="hd">ステークホルダーとは？</div>' +
        '<div class="pmg-a-sub">予約サイトが影響を与える人、またはサイトに影響を与えうる人すべて。</div>' +
        '<div class="pmg-a-note">早い段階での見落としは安く直せます。公開時に初めて顔を合わせるのでは手遅れです。</div>', { w: 320, cls: 'card blue hidden' }) +
      I('pmg-a-sh-who', 460, 48, '<div class="hd">4 つの質問</div>' +
        [['誰が払う？', 'Dr Okafor、Lin'], ['誰が使う？', '患者、受付'], ['誰が承認する？', 'Ruiz（プライバシー）'], ['誰が止められる？', '上記の全員']].map(function (q) {
          return '<div class="pmg-a-kv"><i>' + q[0] + '</i><b>' + q[1] + '</b></div>';
        }).join('') + '<div class="pmg-a-note">さらにサプライヤー：ホスティング会社。</div>', { w: 320, cls: 'card blue hidden' }) +
      I('pmg-a-sh-grid', 460, 48, '<div class="hd">権力 × 関心度</div>' +
        '<div class="pmg-a-kv purple"><i>密接に関与する</i><b>' + QCOUNT.tr + '</b></div>' +
        '<div class="pmg-a-kv blue"><i>満足を保つ</i><b>' + QCOUNT.tl + '</b></div>' +
        '<div class="pmg-a-kv green"><i>情報を共有し続ける</i><b>' + QCOUNT.br + '</b></div>' +
        '<div class="pmg-a-kv"><i>監視</i><b>' + QCOUNT.bl + '</b></div>' +
        '<div class="pmg-a-note">Lin と Ruiz はプロジェクトについてめったに尋ねませんが、どちらもプロジェクトを止められます。本人の手間を少なくしつつ、満足を維持します。</div>', { w: 320, cls: 'card purple hidden' }) +
      I('pmg-a-sh-eng', 460, 48, '<div class="hd">エンゲージメント：現在 ● vs 必要 ○</div>' +
        '<table class="pmg-a-eng"><tr><th></th>' + LEVELS.map(function (l, j) { return '<th>' + l + '</th>'; }).join('') + '</tr>' +
        ENG.map(function (e, k) {
          return '<tr id="pmg-a-sh-er' + k + '"><td>' + SH[e[0]].n + '</td>' + LEVELS.map(function (_, j) {
            return '<td>' + (j === e[1] ? '<i class="pmg-a-now">●</i>' : '') + (j === e[2] ? '<i class="pmg-a-need">○</i>' : '') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</table>' +
        '<div class="pmg-a-note">最大のギャップ：受付（抵抗）と Ruiz（不認識）。全員が主導する必要はありません。</div>', { w: 320, cls: 'card amber hidden' }) +
      I('pmg-a-sh-fd', 460, 48, '<div class="hd">ギャップを埋める：受付</div>' +
        '<div class="pmg-a-kv red"><i>不安</i><b>切り替え中の二重作業</b></div>' +
        '<div class="pmg-a-step"><i>1</i><span>スタッフ 2 人がユーザーテストに参加</span></div>' +
        '<div class="pmg-a-step"><i>2</i><span>1 ページのガイドを一緒に作成</span></div>' +
        '<div class="pmg-a-step"><i>3</i><span>公開週は追加でサポート</span></div>' +
        '<div class="pmg-a-kv green"><i>目標</i><b>' + LEVELS[ENG[2][1]] + ' → ' + LEVELS[ENG[2][2]] + '</b></div>', { w: 320, cls: 'card green hidden' }) +
      I('pmg-a-sh-plan', 460, 48, '<div class="hd">コミュニケーション計画</div><table class="pmg-a-tbl pmg-a-ptbl"><tr><th>誰に</th><th>何を</th>' +
        '<th><span class="hidden" id="pmg-a-sh-hh">方法</span></th><th>いつ</th></tr>' +
        PLAN.map(function (p, k) {
          return '<tr><td>' + SH[p[0]].n + '</td><td>' + p[1] + '</td><td><span class="pmg-a-how ' + HOW[p[2]][0] + ' hidden" id="pmg-a-sh-h' + k + '">' + HOW[p[2]][1] + '</span></td><td>' + p[3] + '</td></tr>';
        }).join('') + '</table>' +
        '<div class="pmg-a-note hidden" id="pmg-a-sh-hl">' + HOW_N[0] + ' 件が対面（双方向）· ' + HOW_N[1] + ' 件がプッシュ（こちらから送る）· ' + HOW_N[2] + ' 件がプル（相手が見に来る）。すべての行の担当者：Asha。</div>', { w: 320, cls: 'card blue hidden' }) +
      I('pmg-a-sh-rev', 460, 48, '<div class="hd">マップを見直す</div>' +
        '<div class="pmg-a-sub">3 か月目：患者から、自分のデータがどう保存されているのか質問が来ます。Ruiz の関心度が急上昇。</div>' +
        '<div class="pmg-a-kv amber"><i>Ruiz</i><b>満足を維持 → 重点的に管理</b></div>' +
        '<div class="pmg-a-kv"><i>計画の変更</i><b>毎週 15 分のプライバシー確認</b></div>' +
        '<div class="pmg-a-note">人はマップ上を移動します。毎月見直し、移動したら計画を更新します。</div>', { w: 320, cls: 'card amber hidden' }) +
      moral('pmg-a-sh-moral', '適切な人に · 適切なメッセージを · 適切なチャネルで · 適切なタイミングで'),
    steps: [
      { line: shAt('# ステークホルダー', '- プロジェクトの影響を', '  プロジェクトに影響を'), say: '<b>ステークホルダー</b>とは、プロジェクトの影響を受ける人、またはプロジェクトに影響を与えうる人すべてです。Tidewell には 6 つのグループがあります。', run: function (a) {
        paint(a, SH_ALL, 'pmg-a-sh-def'); a.show(SH_FIGS); shPlace(a, 0); shRoles(a, false); shStrat(a, false); shHow(a, false); mood(a, SH_FIGS, '');
      }, wait: 3200 },
      { line: shAt('# 1. 特定', '- 誰が払う'), say: '4 つの質問で早めに見つけます：誰が<b>払う</b>のか、誰が<b>使う</b>のか、誰が<b>承認する</b>のか、誰が<b>止められる</b>のか？', run: function (a) {
        paint(a, SH_ALL, 'pmg-a-sh-who'); a.show(SH_FIGS); shPlace(a, 0); shRoles(a, true); shStrat(a, false); shHow(a, false); mood(a, SH_FIGS, '');
      }, wait: 3400 },
      { line: shAt('# 2. 分析'), say: 'それぞれを<b>権力 × 関心度</b>のグリッドに配置します。スポンサーの Dr Okafor は両方とも高い位置です。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-grid'); a.show(SH_FIGS); shRoles(a, true); shStrat(a, false); shHow(a, false); mood(a, SH_FIGS, '');
        shPlace(a, 0); a.later(300, function () { shPlace(a, 1); });
      }, wait: 3600 },
      { line: shAt('- 権力 高・関心度 高', '- 権力 高・関心度 低', '- 権力 低・関心度 高', '- 権力 低・関心度 低'), say: '各象限に戦略があります：<b>重点的に管理</b>、満足を維持、情報を提供、または監視のみ。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-grid'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shHow(a, false); mood(a, SH_FIGS, '');
        shStrat(a, false); ['tr', 'tl', 'br', 'bl'].forEach(function (q, j) { a.later(j * 300, function () { a.show('pmg-a-sh-st-' + q); }); });
      }, wait: 3600 },
      { line: shAt('# 3. エンゲージメント', '- 不認識', '  supportive'), say: '各ステークホルダーの<b>現在</b>の関与度を、プロジェクトに<b>必要</b>な関与度と比べます。受付は抵抗しています。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-eng'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'sad');
      }, wait: 3600 },
      { line: shAt('- ギャップを埋める'), say: '何を恐れているかを聞きます：<b>二重作業</b>です。そこで 2 人がテストに参加し、ガイド作りを手伝い、公開時には追加のサポートを受けます。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-fd pmg-a-sh-bub'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'sad');
        a.later(1600, function () { a.hide('pmg-a-sh-bub'); a.show('pmg-a-sh-bub2'); mood(a, 'pmg-a-sh-f' + FD, 'hap'); });
      }, wait: 4200 },
      { line: shAt('# 4. コミュニケーション計画', '- 誰に、何を'), say: '<b>コミュニケーション計画</b>：ステークホルダーごとに、何を、どうやって、どの頻度で受け取るか、そして誰が送るかを決めます。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-plan'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'hap');
      }, wait: 3600 },
      { line: shAt('- 双方向型', '- プッシュ型', '- プル型'), say: 'チャネルを選びます：双方向の対話には<b>対面</b>、送り届けるなら<b>プッシュ</b>、必要なときに自分で見る人には<b>プル</b>。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-plan'); a.show(SH_FIGS); shPlace(a, 1); shRoles(a, true); shStrat(a, true);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'hap');
        shHow(a, false); PLAN.forEach(function (_, k) { a.later(k * 200, function () { a.show('pmg-a-sh-h' + k); }); });
        a.later(PLAN.length * 200, function () { a.show('pmg-a-sh-hh pmg-a-sh-hl'); });
      }, wait: 3800 },
      { line: shAt('# マップ', '- （RACI'), say: '人は動きます。プライバシーが注目の話題になると、Ruiz は<b>重点的に管理</b>する位置へ移り、計画もそれに合わせて変わります。', run: function (a) {
        paint(a, SH_ALL, SH_GRID.join(' ') + ' pmg-a-sh-rev'); a.show(SH_FIGS); shRoles(a, true); shStrat(a, true); shHow(a, false);
        mood(a, SH_FIGS, ''); mood(a, 'pmg-a-sh-f' + FD, 'hap');
        shPlace(a, 1); a.later(400, function () { shPlace(a, 2); });
        a.later(1400, function () { a.show('pmg-a-sh-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'critical-path': {
      facts: [
        ['クリティカルパス法（CPM）', 'アクティビティのネットワークをフォワードパスとバックワードパスでたどり、最早日程と最遅日程を求める'],
        ['フロート（トータルフロート）', 'LS − ES：終了日を動かさずにタスクが遅れてよい期間'],
        ['クリティカルパス', 'フロートがゼロのタスクの連なり。ネットワーク上の最長パス'],
        ['クラッシング', 'クリティカルなタスクに資源を追加して短縮する。コストは増える'],
        ['ファストトラッキング', '順番に行う計画だったタスクを並行して行う。リスクと手戻りが増える']
      ],
      pitfalls: [
        'クリティカルパス上にないタスクをクラッシングする：お金を使っても 1 日も短くならない。',
        'あるパスを短くすると、別のパスがクリティカルになりうることを忘れる。',
        'フロートを自由時間とみなし、早々に使ってしまう。',
        '依存関係（人、承認、サプライヤー）を見落とし、ネットワークが楽観的すぎる。',
        'スケジュールを一度作ったきりで、実績日で更新しない。'
      ],
      uses: [
        'どのタスクが終了日を決めるかを見極める。',
        '追加の人員や残業が実際に効く場所を判断する。',
        '1 つのタスクの小さな遅れがなぜ公開日を動かすのかを、スポンサーに説明する。'
      ],
      interview: [
        { q: 'フロートが 10 日あるタスクが 4 日遅れました。プロジェクトはどうなりますか？', a: '終了日は変わりません：10 日のフロートのうち 4 日を使います。ただしそのパスの残りは<b>6 日</b>だけなので、注意して見ます。クリティカルになる一歩手前です。' },
        { q: 'プロジェクトの終了日を前倒しするにはどうしますか？', a: '<b>クリティカルパス</b>上だけに手を打ちます：クリティカルなタスクをクラッシング（人を増やす、残業）するか、ファストトラッキング（重ねる）します。変更のたびに再計算します。準クリティカルなパスがクリティカルになり、効果が頭打ちになることがあります。' }
      ]
    },
    'risk-register': {
      facts: [
        ['リスク', '起きた場合に少なくとも 1 つのプロジェクト目標に影響する、不確かな事象または状態（脅威の場合も好機の場合もある）'],
        ['発生確率 × 影響度', 'リスクを順位づけるための簡単なスコア。1〜5 の尺度がよく使われる'],
        ['脅威への対応', '回避、転嫁、軽減、受容（プロジェクトの管理外ならエスカレーション）'],
        ['好機への対応', '活用、共有、強化、受容'],
        ['コンティンジェンシー予備', '受容したリスクのために確保するお金や時間。期待値から見積もることが多い']
      ],
      pitfalls: [
        'キックオフで作ったきり、二度と開かれない登録簿。',
        '担当者のいないリスク、または担当が「チーム」のリスク。',
        '原因も影響もない、あいまいなリスク（「スケジュールが遅れるかもしれない」）。',
        '課題（すでに起きた）とリスク（起きるかもしれない）を混同する。',
        '脅威だけを並べ、好機を見落とす。'
      ],
      uses: [
        'プロジェクト会議での毎週 15 分のリスクレビュー。',
        '予算や見積書でのコンティンジェンシーの算定。',
        'プロジェクトのどこにリスクがあり、何をしているかをスポンサーに説明する。'
      ],
      interview: [
        { q: 'リスクの軽減と転嫁の違いは何ですか？', a: '<b>軽減</b>：発生確率か影響度を下げる行動をとる（例：ペアプログラミングで特定の人への依存リスクを減らす）。<b>転嫁</b>：金銭的な影響を他者に移す（契約、保証、SLA、保険）。リスクそのものは起こりえます。' },
        { q: 'コンティンジェンシー予備の大きさはどう決めますか？', a: '受容したリスク、または軽減後に残るリスクについて、発生確率とコストを掛け合わせ（期待値）、合計します。リスクが閉じたり新たに現れたりしたら見直します。' }
      ]
    },
    'stakeholder-plan': {
      facts: [
        ['ステークホルダー', 'プロジェクトに影響を与える、影響を受ける、または影響を受けると考える個人やグループ'],
        ['権力/関心度グリッド', '重点的に管理、満足を維持、情報を提供、監視（Mendelow によるものとされることが多い）'],
        ['エンゲージメントのレベル', '不認識、抵抗、中立、支援、指導。現在と望ましい状態を比べる'],
        ['コミュニケーションの方法', '双方向型（会議）、プッシュ型（送る）、プル型（相手が見に行く）'],
        ['コミュニケーション計画', '誰に、何を、どうやって、どの頻度で、そして各メッセージの担当者']
      ],
      pitfalls: [
        '重要なステークホルダー（プライバシー、法務、実際に使う人々）を後になって見つける。',
        '同じ長いレポートを全員に送る。',
        '抵抗を、理解すべき懸念ではなく、問題のある人として扱う。',
        '「権力 高・関心度 低」の人が詳細を求めていると思い込む。求めているのは短く明確な報告です。',
        'マップを一度作ったきりで更新しない。'
      ],
      uses: [
        'キックオフと最初の 1 か月のコミュニケーションを計画する。',
        '誰をステアリング会議に呼び、誰に書面で報告するかを決める。',
        '変化への備え：誰が、なぜ抵抗するか。'
      ],
      interview: [
        { q: '権力のあるステークホルダーがプロジェクトにほとんど関心を示しません。どうしますか？', a: '<b>満足</b>を維持します：本人にとって重要なこと（コスト、リスク、担当領域）に絞った短い定期報告を送り、本人が必要な意思決定には早めに巻き込みます。関心度の変化にも注意します。' },
        { q: 'システムの将来のユーザーが抵抗しています。どう対処しますか？', a: '理由を探ります。多くは作業が増える不安や、スキルが無駄になる不安です。テスト、ガイド作り、公開日の決定などに<b>巻き込みます</b>。公開時には追加のサポートを用意し、早めに成果を見せます。' }
      ]
    }
  });
})();
