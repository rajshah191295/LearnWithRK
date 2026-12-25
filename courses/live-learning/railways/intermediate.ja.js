/* Transportation & Railways track: Intermediate lessons (level 'mid'): the train diagram and knock-on delays,
 * sizing the fleet and crews, and IC-card fare data with a sample architecture (gate → clearing → warehouse → KPIs).
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at), so the Japanese
 * copy stays aligned. Every step paints its full end state (kit().paint), so a deep link matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: intermediate.css (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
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

  /* ======================= 1. The train diagram (ダイヤ) ======================= */
  var N1 = notes('rw-diagram', [
    ['h', '# 列車ダイヤ'],
    ['axes', '横軸が時間、縦軸が駅'],
    ['line', '1列車 = 1本の線：傾き = 速さ、水平部分 = 駅に停車'],
    ['head', '運転間隔：6 分ごとに1本 = 1時間 10 本'],
    ['b1', ''],
    ['h2', '# 遅れが広がる'],
    ['delay', '3番目の列車が緑駅で 7 分止まる（ドア故障）'],
    ['rule', 'ルール：列車は少なくとも 2 分あける'],
    ['knock', '4番目の列車は 7 − (6 − 2) = 3 分止められる'],
    ['absorb', '5番目の列車は定時：余裕時分が残りを吸収'],
    ['b2', ''],
    ['h3', '# 回復の手段'],
    ['tools', '列車の抑止、早めの折り返し、通過、運休']
  ]);
  /* Hoshino line, outbound: run minutes between 5 stations, 1-minute stops, a train every 6 minutes */
  var D_STN = ['中央', '北', '緑', '丘', '桜'];
  var D_RUN = [4, 4, 3, 4], D_DWELL = 1, D_H = 6, D_SEP = 2, D_DEP = [0, 6, 12, 18, 24, 30, 36, 42];
  var D_LATE = 7, D_AT = 2;                     /* train 3 (index 2) held 7 extra minutes at Midori */
  var D_TRIP = sum(D_RUN) + D_DWELL * (D_RUN.length - 1);
  var dTimes = function (t0, extra) {             /* [[t, station]] corner points of one train path; extra = {station: minutes} */
    var t = t0, pts = [[t, 0]];
    for (var i = 0; i < D_RUN.length; i++) {
      t += D_RUN[i]; pts.push([t, i + 1]);
      if (i < D_RUN.length - 1) { t += D_DWELL + ((extra || {})[i + 1] || 0); pts.push([t, i + 1]); }
    }
    return pts;
  };
  var dDepart = function (pts, s) { for (var k = pts.length - 1; k >= 0; k--) if (pts[k][1] === s) return pts[k][0]; return -1; };
  var D_KNOCK = Math.max(0, D_LATE - (D_H - D_SEP));
  var dLead = dTimes(D_DEP[2], (function () { var o = {}; o[D_AT] = D_LATE; return o; })());
  var dFollow = dTimes(D_DEP[3], { 1: D_KNOCK });        /* held at Kita, so it reaches Midori after the late train left */
  var dNext = dTimes(D_DEP[4]);
  if (D_TRIP !== 18 || D_KNOCK !== 3 || 60 / D_H !== 10 ||
      dDepart(dFollow, D_AT) - dDepart(dLead, D_AT) < D_SEP || dDepart(dFollow, D_AT) - dDepart(dLead, D_AT) > D_SEP + 1 ||
      dDepart(dNext, D_AT) - dDepart(dFollow, D_AT) < D_SEP || D_DEP[7] + D_TRIP !== 60) throw new Error('rw-diagram: data drifted');
  var kd = kit('dia');
  var DX = function (t) { return 110 + t * 8; }, DY = function (s) { return 50 + s * 70; };
  var dPath = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + DX(p[0]) + ' ' + DY(p[1]); }).join(' '); };
  var D_ALLT = D_DEP.map(function (t, k) { return 't' + k; }).join(' ');
  var D_AX = 'g0 g1 g2 g3 g4 n0 n1 n2 n3 n4 v0 v1 v2 v3 v4 v5 v6 x0 x1 x2 x3 x4 x5 x6';
  S.push({
    level: 'mid', id: 'rw-diagram', title: '列車ダイヤ：目で見る時刻表', pillar: '運行', file: 'diagram.md',
    tag: '鉄道は<b>時間–距離のダイヤ</b>で計画します。1列車が1本の線になり、線と線のすき間が遅れを吸収する<b>余裕</b>です。',
    code: N1.code,
    html: svg(D_DEP.map(function (t, k) { return kd.wire('t' + k, dPath(dTimes(t)), { cls: 'trailways-wblue trailways-thick', marker: 'none' }); }).join('') +
        kd.wire('late', dPath(dLead), { cls: 'trailways-wred trailways-thick', marker: 'none' }) +
        kd.wire('knock', dPath(dFollow), { cls: 'trailways-wamber trailways-thick', marker: 'none' })) +
      D_STN.map(function (n, s) {
        return kd.box('g' + s, 110, DY(s), '', { w: 480, cls: 'trailways-hl' }) +
          kd.box('n' + s, 6, DY(s) - 9, n, { w: 96, cls: 'trailways-st trailways-r' });
      }).join('') +
      [0, 10, 20, 30, 40, 50, 60].map(function (t, k) {
        return kd.box('v' + k, DX(t), DY(0), '', { w: 1, h: DY(4) - DY(0), cls: 'trailways-vline' }) +
          kd.box('x' + k, DX(t) - 24, DY(4) + 10, t === 60 ? '08:00' : '07:' + (t < 10 ? '0' : '') + t, { w: 48, cls: 'trailways-ax trailways-c' });
      }).join('') +
      kd.box('mk', DX((dLead[3][0] + dLead[4][0]) / 2) - 11, DY(D_AT) - 30, '!', { w: 22, h: 22, cls: 'trailways-x' }) +
      kd.box('c1', 605, 50, hd('1本の列車') + '<div class="field"><i>走行</i><b>' + sum(D_RUN) + ' 分</b></div><div class="field"><i>停車 3 回</i><b>' + D_DWELL * 3 + ' 分</b></div><div class="field"><i>所要</i><b>' + D_TRIP + ' 分</b></div>', { w: 185, cls: 'card blue trailways-card' }) +
      kd.box('c2', 605, 50, hd('運転間隔') + '<div class="field"><i>間隔</i><b>' + D_H + ' 分</b></div><div class="field"><i>1時間あたり</i><b>' + 60 / D_H + '</b></div>', { w: 185, cls: 'card blue trailways-card' }) +
      kd.box('c3', 605, 50, hd('遅れの波及') + li('遅れ <b>' + D_LATE + '</b>') + li('余裕 ' + D_H + ' − ' + D_SEP + ' = <b>' + (D_H - D_SEP) + '</b>') + li('次の列車 <b>+' + D_KNOCK + ' 分</b>'), { w: 185, cls: 'card amber trailways-card' }) +
      kd.box('c4', 605, 50, hd('5番目の列車') + li('通常の間隔で足りる：<b>定時</b>。'), { w: 185, cls: 'card green trailways-card' }) +
      kd.box('c5', 605, 50, hd('回復の手段') + li('列車を抑止') + li('早めに折り返し') + li('駅を通過') + li('運休'), { w: 185, cls: 'card purple trailways-card' }) +
      kd.moral('線と線の間の余裕が遅れを吸収する'),
    steps: [
      { line: N1.at('h', 'axes'), say: '<b>列車ダイヤ</b>は横に時間、縦に駅を並べます。日本の鉄道が時刻表を<b>ダイヤ</b>と呼ぶのは、英語の “diagram” から来ています。', run: function (a) {
        kd.paint(a, D_AX); kd.wires(a, '');
      }, wait: 3800 },
      { line: N1.at('line'), say: '1本の列車は1本の線です。<b>急な</b>部分は速く走っていて、<b>水平な</b>部分は駅に止まっています。', run: function (a) {
        kd.paint(a, D_AX + ' c1'); kd.wires(a, 't0');
      }, wait: 3800 },
      { line: N1.at('head'), say: 'この線を<b>' + D_H + ' 分</b>ごとに繰り返すと運行計画になります：<b>' + 60 / D_H + ' 本/時</b>。等しい間隔が<b>運転間隔</b>です。', run: function (a) {
        kd.paint(a, D_AX + ' c2'); kd.wires(a, D_ALLT);
      }, wait: 4000 },
      { line: N1.at('h2', 'delay'), say: 'ドア故障で<b>3番目の列車</b>が緑駅に<b>' + D_LATE + ' 分余分に</b>止まります。線は水平になり、その後は遅れたまま進みます。', run: function (a) {
        kd.paint(a, D_AX + ' mk'); kd.wires(a, D_ALLT.replace('t2 ', '') + ' late'); a.flash(kd.id('mk'));
      }, wait: 4000 },
      { line: N1.at('rule'), say: '信号は列車の間を少なくとも<b>' + D_SEP + ' 分</b>あけるので、次の列車は計画どおりには走れません。', run: function (a) {
        kd.paint(a, D_AX + ' mk'); kd.wires(a, D_ALLT.replace('t2 ', '') + ' late');
      }, wait: 3600 },
      { line: N1.at('knock'), say: '4番目の列車には<b>' + (D_H - D_SEP) + ' 分</b>の余裕があったので、止められるのは<b>' + D_KNOCK + ' 分</b>だけです（北駅で）。これが<b>遅れの波及</b>です。', run: function (a) {
        kd.paint(a, D_AX + ' mk c3'); kd.wires(a, D_ALLT.replace('t2 ', '').replace('t3 ', '') + ' late knock');
      }, wait: 4200 },
      { line: N1.at('absorb'), say: '5番目の列車は4番目との間にもともと通常の間隔があるので、<b>定時</b>で走ります。残りの遅れは余裕が吸収しました。', run: function (a) {
        kd.paint(a, D_AX + ' mk c4'); kd.wires(a, D_ALLT.replace('t2 ', '').replace('t3 ', '') + ' late knock'); a.flash(kd.id('c4'));
      }, wait: 3800 },
      { line: N1.at('h3', 'tools'), say: '遅れが大きいと、指令は間隔をそろえるために列車を<b>抑止</b>し、早めに<b>折り返し</b>、駅を通過させ、運休させます。', run: function (a) {
        kd.paint(a, D_AX + ' mk c5'); kd.wires(a, D_ALLT.replace('t2 ', '').replace('t3 ', '') + ' late knock');
      }, wait: 4000 },
      { line: N1.at('head', 'knock'), say: '詰まったダイヤは多くの列車を運べますが、ゆとりのあるダイヤは早く回復します。計画担当者は意図して余裕を選びます。', run: function (a) {
        kd.paint(a, D_AX + ' moral'); kd.wires(a, D_ALLT);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. How many trains and crews ======================= */
  var N2 = notes('rw-fleet', [
    ['h', '# 列車は何本必要か'],
    ['cycle', 'サイクルタイム = 往路 18 + 折り返し 6 + 復路 18 + 折り返し 6 = 48 分'],
    ['formula', '運用中の列車数 = サイクルタイム ÷ 運転間隔'],
    ['peak', 'ピーク：3 分ごと → 16 本'],
    ['spare', '故障と保守の予備：+10% → 保有 18 編成'],
    ['b1', ''],
    ['h2', '# 保守'],
    ['mid', '日中：走るのは 8 本だけなので、残りを点検できます'],
    ['ladder', '数日ごとの短い点検、月数や走行キロごとの検査、数年ごとの全般検査'],
    ['b2', ''],
    ['h3', '# 乗務員'],
    ['crew', '1日 180 列車時間 ÷ 1勤務の運転 4.5 時間 = 40 勤務'],
    ['roster', '休日、休暇、訓練：× 1.5 = 運転士 60 人'],
    ['turn', '折り返しを 6 分から 3 分に：14 本で済み、2 編成少なく買える']
  ]);
  var F_RUN = 18, F_TURN = 6, F_HOFF = 6, F_HPK = 3, F_SPARE = 0.10;
  var F_CYC = 2 * (F_RUN + F_TURN), F_OFF = F_CYC / F_HOFF, F_PK = F_CYC / F_HPK, F_FLEET = Math.ceil(F_PK * (1 + F_SPARE));
  var F_CYC2 = 2 * (F_RUN + 3), F_PK2 = F_CYC2 / F_HPK;
  var F_DAY = [[4, 16], [12, 8], [4, 5]];                  /* hours a day × trains running */
  var F_TH = sum(F_DAY.map(function (r) { return r[0] * r[1]; })), F_DRIVE = 4.5, F_SHIFTS = F_TH / F_DRIVE, F_DRV = F_SHIFTS * 1.5;
  if (F_CYC !== 48 || F_OFF !== 8 || F_PK !== 16 || F_FLEET !== 18 || F_TH !== 180 || F_SHIFTS !== 40 || F_DRV !== 60 ||
      F_CYC2 !== 42 || F_PK2 !== 14) throw new Error('rw-fleet: data drifted');
  var kf = kit('fleet');
  var LX = 40, LY = 70, LW = 360, LH = 200, LP = 2 * (LW + LH);
  var fAt = function (p) {                                   /* point on the loop at fraction p (top edge goes right) */
    var d = (p % 1) * LP;
    if (d < LW) return [LX + d, LY];
    if (d < LW + LH) return [LX + LW, LY + d - LW];
    if (d < 2 * LW + LH) return [LX + LW - (d - LW - LH), LY + LH];
    return [LX, LY + LH - (d - 2 * LW - LH)];
  };
  var F_MAX = F_FLEET;
  var fDepot = function (k) { return [54 + (k % 10) * 34, 332 + Math.floor(k / 10) * 24]; };
  /* place: n trains on the loop, the next d trains in the depot, the rest hidden */
  var fPlace = function (a, n, d) {
    var on = [];
    for (var k = 0; k < F_MAX; k++) {
      var p = k < n ? fAt(k / n) : fDepot(k - n);
      a.move(kf.id('u' + k), Math.round(p[0] - 14), Math.round(p[1] - 9));
      kf.tone(a, 'u' + k, k < n ? 'blue' : 'amber');
      if (k < n + d) on.push('u' + k);
    }
    return on.join(' ');
  };
  var fUnits = ''; for (var u = 0; u < F_MAX; u++) fUnits += kf.box('u' + u, fDepot(u)[0] - 14, fDepot(u)[1] - 9, u + 1, { w: 28, h: 18, cls: 'trailways-tok blue' });
  var F_BASE = 'loop c t1 t2 dp';
  S.push({
    level: 'mid', id: 'rw-fleet', title: '列車と乗務員：車両数を見積もる', pillar: 'リソース', file: 'fleet.md',
    tag: '必要な列車数は<b>サイクルタイム ÷ 運転間隔</b>に予備を足すだけです。乗務員数は列車時間から決まります。',
    code: N2.code,
    html: kf.box('loop', LX, LY, '', { w: LW, h: LH, cls: 'trailways-loop' }) +
      kf.box('t1', LX - 30, LY + LH / 2 - 30, '<b>中央</b>', { w: 70, h: 60, cls: 'trailways-node blue' }) +
      kf.box('t2', LX + LW - 40, LY + LH / 2 - 30, '<b>桜</b>', { w: 70, h: 60, cls: 'trailways-node blue' }) +
      kf.box('c', LX + 100, LY + LH / 2 - 22, '往路 ' + F_RUN + ' → 折り返し ' + F_TURN + '<br>復路 ' + F_RUN + ' → 折り返し ' + F_TURN, { w: 160, cls: 'trailways-cap trailways-c' }) +
      kf.box('dp', 40, 296, '<b>車両基地</b>', { w: 360, h: 82, cls: 'trailways-depot' }) +
      fUnits +
      kf.box('k1', 430, 60, hd('サイクルタイム') + '<div class="field"><i>往復</i><b>' + 2 * F_RUN + ' 分</b></div><div class="field"><i>折り返し 2 回</i><b>' + 2 * F_TURN + ' 分</b></div><div class="field"><i>合計</i><b>' + F_CYC + ' 分</b></div>', { w: 340, cls: 'card blue trailways-card' }) +
      kf.box('k2', 430, 60, hd('運用中の列車') + '<div class="field"><i>間隔 ' + F_HOFF + ' 分</i><b>' + F_CYC + ' ÷ ' + F_HOFF + ' = ' + F_OFF + '</b></div>', { w: 340, cls: 'card blue trailways-card' }) +
      kf.box('k3', 430, 60, hd('朝のピーク') + '<div class="field"><i>間隔 ' + F_HPK + ' 分</i><b>' + F_CYC + ' ÷ ' + F_HPK + ' = ' + F_PK + '</b></div>', { w: 340, cls: 'card red trailways-card' }) +
      kf.box('k4', 430, 60, hd('購入する編成数') + '<div class="field"><i>ピークの列車</i><b>' + F_PK + '</b></div><div class="field"><i>予備 +10%</i><b>' + (F_FLEET - F_PK) + '</b></div><div class="field"><i>保有</i><b>' + F_FLEET + '</b></div>', { w: 340, cls: 'card amber trailways-card' }) +
      kf.box('k5', 430, 60, hd('日中の時間帯') + li('<b>' + F_OFF + '</b> 本が走り、<b>' + (F_FLEET - F_OFF) + '</b> 本は車両基地で待機：点検と清掃の時間です。'), { w: 340, cls: 'card green trailways-card' }) +
      kf.box('k6', 430, 60, hd('保守のはしご') + li('<b>短い点検</b>：数日ごと') + li('<b>定期検査</b>：月数や走行キロごと') + li('<b>全般検査</b>：数年ごと'), { w: 340, cls: 'card purple trailways-card' }) +
      kf.box('k7', 430, 60, hd('運転士') + '<div class="field"><i>1日の列車時間</i><b>' + F_TH + '</b></div><div class="field"><i>÷ ' + F_DRIVE + ' 時間/勤務</i><b>' + F_SHIFTS + ' 勤務</b></div><div class="field"><i>× 1.5 休日・休暇</i><b>' + F_DRV + ' 人</b></div>', { w: 340, cls: 'card gray trailways-card' }) +
      kf.box('k8', 430, 60, hd('折り返しの短縮') + '<div class="field"><i>サイクル</i><b>' + F_CYC2 + ' 分</b></div><div class="field"><i>ピークの列車</i><b>' + F_CYC2 + ' ÷ ' + F_HPK + ' = ' + F_PK2 + '</b></div>' + li('<b>' + (F_PK - F_PK2) + ' 本少ない</b>列車で購入も保守も済む'), { w: 340, cls: 'card green trailways-card' }) +
      kf.moral('列車数 = サイクルタイム ÷ 運転間隔。折り返しの1分が列車を増やす'),
    steps: [
      { line: N2.at('h', 'cycle'), say: '列車は桜駅まで走り、折り返し、戻ってまた折り返します。この1往復に<b>' + F_CYC + ' 分</b>かかります。これが<b>サイクルタイム</b>です。', run: function (a) {
        var u = fPlace(a, 1, 0); kf.paint(a, F_BASE + ' k1 ' + u);
      }, wait: 3800 },
      { line: N2.at('formula'), say: '<b>' + F_HOFF + ' 分</b>ごとに1本走らせるには、 ' + F_CYC + ' ÷ ' + F_HOFF + ' = <b>' + F_OFF + ' 本</b>が同時に環の上にいる必要があります。', run: function (a) {
        var u = fPlace(a, F_OFF, 0); kf.paint(a, F_BASE + ' k2 ' + u);
      }, wait: 3800 },
      { line: N2.at('peak'), say: '朝のピークは<b>' + F_HPK + ' 分</b>ごとに1本必要です： ' + F_CYC + ' ÷ ' + F_HPK + ' = <b>' + F_PK + ' 本</b>が同時に走ります。', run: function (a) {
        var u = fPlace(a, F_PK, 0); kf.paint(a, F_BASE + ' k3 ' + u);
      }, wait: 3800 },
      { line: N2.at('spare'), say: '修理や点検で入場している列車が常にあるので、約<b>10%</b>の予備を足します。購入する編成数は<b>' + F_FLEET + '</b>.', run: function (a) {
        var u = fPlace(a, F_PK, F_FLEET - F_PK); kf.paint(a, F_BASE + ' k4 ' + u);
      }, wait: 4000 },
      { line: N2.at('h2', 'mid'), say: '日中に走るのは<b>' + F_OFF + '</b> 本だけです。残りの<b>' + (F_FLEET - F_OFF) + '</b> 本は車両基地に入り、毎日の点検と清掃の時間ができます。', run: function (a) {
        var u = fPlace(a, F_OFF, F_FLEET - F_OFF); kf.paint(a, F_BASE + ' k5 ' + u);
      }, wait: 4000 },
      { line: N2.at('ladder'), say: '保守は<b>はしご</b>のような構造です。数日ごとの短い点検、時間や距離ごとの大きな検査、数年ごとの全般検査です。', run: function (a) {
        var u = fPlace(a, F_OFF, F_FLEET - F_OFF); kf.paint(a, F_BASE + ' k6 ' + u);
      }, wait: 4000 },
      { line: N2.at('h3', 'crew', 'roster'), say: '乗務員は列車に従います。1日<b>' + F_TH + ' 列車時間</b>は ' + F_SHIFTS + ' の運転勤務になり、休日と休暇を加えると<b>' + F_DRV + ' 人の運転士</b>が必要です。', run: function (a) {
        var u = fPlace(a, F_PK, F_FLEET - F_PK); kf.paint(a, F_BASE + ' k7 ' + u);
      }, wait: 4400 },
      { line: N2.at('turn'), say: '折り返しを ' + F_TURN + ' 分から 3 分に縮めるとサイクルは<b>' + F_CYC2 + '</b>に下がり、同じピークに必要なのは<b>' + F_PK2 + ' 本</b>だけになります。', run: function (a) {
        var u = fPlace(a, F_PK2, 0); kf.paint(a, F_BASE + ' k8 ' + u);
      }, wait: 4200 },
      { line: N2.at('formula', 'turn'), say: '車両数、車両基地、乗務員はすべて1つの計算から出てきます。折り返しと停車を短くすると<b>列車まるごと</b>節約できます。', run: function (a) {
        var u = fPlace(a, F_PK, F_FLEET - F_PK); kf.paint(a, F_BASE + ' moral ' + u);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. IC cards, gates and fare data ======================= */
  var N3 = notes('rw-fare', [
    ['h', '# 1回の乗車、タッチして入ってタッチして出る'],
    ['in', '北駅で入場タッチ：改札機が入場駅をカードに書き込みます'],
    ['out', '中央駅で出場タッチ：改札機が運賃を計算し、カードから引き落とします'],
    ['batch', '改札機は乗車記録を駅サーバーへ、さらに中央の運賃システムへ送ります'],
    ['b1', ''],
    ['h2', '# 2社をまたいでも、タッチは1回'],
    ['clear', '直通の乗車：精算システムが各社に取り分を支払います'],
    ['b2', ''],
    ['h3', '# タッチから判断へ'],
    ['od', '入場と出場の組が OD（起終点）表になります'],
    ['kpi', 'KPI：乗客数、運賃収入、定時率、混雑率'],
    ['privacy', '乗車履歴は個人情報：共有の前に匿名化します']
  ]);
  var R_BAL = 2000, R_FARE = 230, R_A = 200, R_B = 180;      /* ¥ */
  var R_OD = [[0, 1800, 900, 6200], [1500, 0, 400, 5100], [700, 300, 0, 3900], [5600, 4800, 3500, 0]];
  var R_ODN = ['桜', '丘', '北', '中央'];
  var R_TOT = sum(R_OD.map(sum)), R_MAX = Math.max.apply(null, R_OD.map(function (r) { return Math.max.apply(null, r); }));
  var R_PLAN = 1040, R_LATE = 31;                            /* trains a day; trains 1 minute late or more */
  var R_OTP = Math.round(1000 * (R_PLAN - R_LATE) / R_PLAN) / 10;
  if (R_BAL - R_FARE !== 1770 || R_A + R_B !== 380 || R_TOT !== 34700 || R_MAX !== 6200 || R_OTP !== 97) throw new Error('rw-fare: data drifted');
  var kr = kit('fare');
  var R_NODES = [['card', 20, '🪪', 'IC カード', '残高を記録'], ['gate', 180, '🚧', '改札機', 'オフラインで動作'], ['srv', 340, '🖥️', '駅サーバー', '記録を収集'],
    ['cfs', 500, '🏢', '中央運賃システム', '全乗車'], ['clr', 660, '⚖️', '精算', '運賃を配分']];
  var rNodes = R_NODES.map(function (n) {
    return kr.box(n[0], n[1], 30, '<span class="trailways-ico">' + n[2] + '</span><b>' + n[3] + '</b><small>' + n[4] + '</small>', { w: 130, h: 84, cls: 'trailways-node blue' });
  }).join('') +
    kr.box('dwh', 500, 150, '<span class="trailways-ico">🗄️</span><b>データウェアハウス</b>', { w: 130, h: 64, cls: 'trailways-node purple' }) +
    kr.box('bi', 300, 150, '<span class="trailways-ico">📊</span><b>KPI ダッシュボード</b>', { w: 150, h: 64, cls: 'trailways-node green' }) +
    kr.box('opb', 660, 150, '<span class="trailways-ico">🚆</span><b>B 社</b>', { w: 130, h: 64, cls: 'trailways-node amber' });
  var rOd = '<table class="trailways-od"><tr><th>発 \\ 着</th>' + R_ODN.map(function (n) { return '<th>' + n + '</th>'; }).join('') + '</tr>' +
    R_OD.map(function (r, i) {
      return '<tr><th>' + R_ODN[i] + '</th>' + r.map(function (v) { return '<td' + (v === R_MAX ? ' class="trailways-hot"' : '') + '>' + (v ? num(v) : '–') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
  var R_ARCH = 'card gate srv cfs clr';
  S.push({
    level: 'mid', id: 'rw-fare', title: 'IC カード、改札、運賃データ', pillar: 'システムとデータ', file: 'fare.md',
    tag: '改札でのタッチが<b>データの連鎖</b>を始めます。運賃、事業者間の精算、<b>OD 表</b>、そして経営陣が見る KPI です。',
    code: N3.code,
    html: svg(kr.wire('w0', 'M 150 72 L 178 72', {}) + kr.wire('w1', 'M 310 72 L 338 72', {}) + kr.wire('w2', 'M 470 72 L 498 72', {}) +
        kr.wire('w3', 'M 630 72 L 658 72', {}) + kr.wire('w4', 'M 725 114 L 725 148', {}) + kr.wire('w5', 'M 565 114 L 565 148', {}) +
        kr.wire('w6', 'M 498 182 L 452 182', {})) +
      rNodes +
      kr.box('bal', 20, 236, hd('北駅の改札でのカード') + '<div class="field"><i>残高</i><b>¥' + num(R_BAL) + '</b></div><div class="field"><i>入場</i><b>北 07:52</b></div>', { w: 300, cls: 'card blue trailways-card' }) +
      kr.box('bal2', 20, 236, hd('中央駅の改札でのカード') + '<div class="field"><i>運賃</i><b>−¥' + R_FARE + '</b></div><div class="field"><i>残高</i><b>¥' + num(R_BAL - R_FARE) + '</b></div>' + li('すべてカード上：改札機はネットワーク不要です。'), { w: 300, cls: 'card green trailways-card' }) +
      kr.box('rec', 340, 236, hd('乗車記録') + '<div class="trailways-cap">カード ID · 北 → 中央 · 07:52–08:09 · ¥' + R_FARE + '</div>', { w: 300, cls: 'card gray trailways-card' }) +
      kr.box('split', 20, 236, hd('直通の乗車、¥' + (R_A + R_B)) + '<div class="field"><i>星野鉄道の分</i><b>¥' + R_A + '</b></div><div class="field"><i>B 社の分</i><b>¥' + R_B + '</b></div>' + li('精算システムが B 社に取り分を支払います。'), { w: 340, cls: 'card amber trailways-card' }) +
      kr.box('od', 20, 228, hd('OD 表 · 1日の乗車数') + rOd, { w: 470, cls: 'card purple trailways-card' }) +
      kr.box('kpi', 510, 236, hd('KPI') + '<div class="field"><i>1日の乗車数</i><b>' + num(R_TOT) + '</b></div><div class="field"><i>定時率</i><b>' + R_OTP + '%</b></div>' + li(R_LATE + ' / ' + num(R_PLAN) + ' 本が 1 分以上遅れました。'), { w: 270, cls: 'card green trailways-card' }) +
      kr.box('priv', 510, 236, hd('プライバシー') + li('カード ID と乗車履歴があれば、住む場所と働く場所がわかります。') + li('共有するのは<b>集計した</b>数だけです。'), { w: 270, cls: 'card red trailways-card' }) +
      kr.moral('タッチ1回が運賃であり、支払いであり、データでもある'),
    steps: [
      { line: N3.at('h', 'in'), say: '乗客が北駅で <b>IC カード</b>をタッチします。Suica などの日本のカードは<b>残高をカード自体に記録</b>し、改札機が入場駅を書き込みます。', run: function (a) {
        kr.paint(a, 'card gate bal'); kr.wires(a, 'w0'); kr.mark(a, R_ARCH, 'card gate', 'trailways-on');
      }, wait: 4000 },
      { line: N3.at('out'), say: '中央駅では改札機が入場記録を読み、<b>¥' + R_FARE + '</b> の運賃を計算して新しい残高を書き込みます。ネットワークに問い合わせず、一瞬で終わります。', run: function (a) {
        kr.paint(a, 'card gate bal2'); kr.wires(a, 'w0'); kr.mark(a, R_ARCH, 'gate', 'trailways-on'); a.flash(kr.id('bal2'));
      }, wait: 4200 },
      { line: N3.at('batch'), say: 'その後、改札機は<b>乗車記録</b>を駅サーバーへ送り、そこからすべての乗車を持つ<b>中央運賃システム</b>へ送ります。', run: function (a) {
        kr.paint(a, 'card gate srv cfs rec'); kr.wires(a, 'w0 w1 w2'); kr.mark(a, R_ARCH, 'srv cfs', 'trailways-on');
        a.send(kr.id('gate'), kr.id('srv'), '記録'); a.later(800, function () { a.send(kr.id('srv'), kr.id('cfs'), '記録'); });
      }, wait: 4000 },
      { line: N3.at('h2', 'clear'), say: '多くの乗車は<b>他社線</b>へ直通します。乗客はタッチ1回で ¥' + (R_A + R_B) + ' を払い、<b>精算</b>システムが B 社に取り分の ¥' + R_B + '.', run: function (a) {
        kr.paint(a, R_ARCH + ' opb split'); kr.wires(a, 'w0 w1 w2 w3 w4'); kr.mark(a, R_ARCH, 'clr', 'trailways-on');
        a.send(kr.id('clr'), kr.id('opb'), '¥' + R_B);
      }, wait: 4200 },
      { line: N3.at('h3', 'od'), say: '<b>データウェアハウス</b>では入場と出場の組が<b>OD 表</b>になります。どの駅からどの駅へ何人が移動したかです。', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh od'); kr.wires(a, 'w0 w1 w2 w3 w4 w5'); kr.mark(a, R_ARCH, '', 'trailways-on');
      }, wait: 4200 },
      { line: N3.at('od'), say: '最も多いマス、<b>桜 → 中央</b>の ' + num(R_MAX) + ' 回は、長い編成や急行停車が最も効く場所を示します。', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh od'); kr.wires(a, 'w0 w1 w2 w3 w4 w5'); a.flash(kr.id('od'));
      }, wait: 4000 },
      { line: N3.at('kpi'), say: 'ダッシュボードはデータを<b>KPI</b>に変えます。乗車数、収入、混雑、そして<b>定時率</b>で、ここでは列車の ' + R_OTP + '% が 1 分未満の遅れです。', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh bi od kpi'); kr.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); kr.mark(a, R_ARCH, '', 'trailways-on');
      }, wait: 4200 },
      { line: N3.at('privacy'), say: '乗車履歴は日本の個人情報保護法上の<b>個人情報</b>です。明確な同意なく乗車データを共有して社会的に批判された例もあるため、共有は集計値だけにします。', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh bi od priv'); kr.wires(a, 'w0 w1 w2 w3 w4 w5 w6');
      }, wait: 4400 },
      { line: N3.at('in', 'clear', 'kpi'), say: '改札、精算、データウェアハウスは1つのアーキテクチャです。タッチ1回で運賃を集め、会社間で精算し、あらゆる計画に使われます。', run: function (a) {
        kr.paint(a, R_ARCH + ' opb dwh bi moral'); kr.wires(a, 'w0 w1 w2 w3 w4 w5 w6'); kr.mark(a, R_ARCH, R_ARCH, 'trailways-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-diagram': {
      facts: [
        ['列車ダイヤ', '時間–距離の図：1列車に1本の線。運転用の時刻表はこの上で作成・確認します。'],
        ['運転間隔', '同じ地点を通る2本の列車の時間間隔。6 分 = 1時間 10 本。'],
        ['停車時間', '列車が駅に止まっている時間。混雑駅での長い停車が路線全体の上限になることがよくあります。'],
        ['余裕時分 / 回復余裕', '小さな遅れが広がらないよう計画に組み込む余分な時間。'],
        ['遅れの波及', '後続列車が間隔を保つ必要があるために受け継ぐ遅れ。']
      ],
      pitfalls: [
        '余裕ゼロで計画する：ダイヤは効率的に見えますが、小さな遅れがすべて路線に広がります。',
        '遅れた列車だけを見る：後ろの列車の乗客も時間を失っています。',
        '最混雑駅を確認せずに列車を増やす：その駅の停車時間が実際の運転間隔の上限になります。'
      ],
      uses: [
        'ダイヤ担当者はダイヤ改正のたびに新しいダイヤを作成し確認します。',
        '指令員は列車の現在位置を計画ダイヤと比べ、遅れを早く見つけます。',
        '遅延分析の担当者は、遅れがどこで始まりどこまで広がったかをたどります。'
      ],
      interview: [
        { q: '運転間隔 6 分、最小間隔 2 分、ある列車が 7 分遅れています。次の列車は何分遅れますか？', a: '7 − (6 − 2) = 3 分。4 分の余裕が遅れの一部を吸収します。' },
        { q: 'できるだけ詰めたダイヤにしないのはなぜですか？', a: '余裕がないと小さな遅れがすべて後続列車に広がり、回復にずっと時間がかかるからです。' }
      ]
    },
    'rw-fleet': {
      facts: [
        ['サイクルタイム', '両端の折り返しを含む1往復の時間。'],
        ['運用中の列車', 'サイクルタイム ÷ 運転間隔。48 ÷ 3 = 16。'],
        ['予備率', '故障と保守のための余分な列車。10% 前後が多い（例の数字）。'],
        ['車両運用', '1本の列車が1日に担当する乗車の計画された順序。'],
        ['乗務員運用', '労働時間のルールの範囲で、どの運転士と車掌がどの列車に乗るか。']
      ],
      pitfalls: [
        'ピークではなく平均の時間帯に合わせて車両数を決める。',
        '予備を忘れる：ピーク時に1件故障すれば運休になります。',
        '乗務員を人数ではなく勤務数で数える：休日、休暇、訓練の分だけ人が必要です。'
      ],
      uses: [
        '新車両の事業計画はサイクルタイムとピークの運転間隔から始まります。',
        '運行部門は折り返しと停車を短くして、同じ車両数でより多くの列車を走らせます。',
        '車両基地の計画担当は日中の空き時間を点検と清掃に使います。'
      ],
      interview: [
        { q: 'サイクルタイム 60 分、運転間隔 4 分。運用中の列車は何本？', a: '60 ÷ 4 = 15 本、これに保守と故障の予備を足します。' },
        { q: '列車を買わずに本数を増やすには？', a: 'サイクルを短くします。折り返しを速くし、停車時間を短くし、速度を上げれば、1本の列車がより多く往復できます。' }
      ]
    },
    'rw-fare': {
      facts: [
        ['交通系 IC カード', '残高を記録する非接触カード。日本の地域ごとのカードは 2013 年から互いのエリアで使えます。'],
        ['カード内の残高', '残高はカードの中にあるので、改札機はネットワークに問い合わせなくても動きます。'],
        ['精算', '会社をまたぐ乗車について、事業者間でお金を清算すること。'],
        ['OD 表', '各出発地から各目的地への乗車数の表。需要計画の基礎です。'],
        ['定時率', '決められた遅れ以内（例：1 分未満）の列車の割合（定義は事業者により異なる）。']
      ],
      pitfalls: [
        '改札の入場数を乗客数とみなす：駅構内の乗り換えや定期券利用者を見落としたり二重に数えたりします。',
        '生の乗車履歴を共有する：名前がなくても、パターンから個人を特定できます。',
        '「遅れ」の定義が違う事業者の定時率を比べる。'
      ],
      uses: [
        '計画担当は OD データで急行の停車駅や編成の長さを決めます。',
        '経理部門は改札データと精算結果を毎日照合します。',
        'マーケティング部門はオフピークの施策を試し、OD データの変化を測ります。'
      ],
      interview: [
        { q: '日本の IC 改札がネットワーク障害時でも動くのはなぜですか？', a: '残高と入場記録がカードにあるので、改札機がその場で運賃を計算し、記録は後でアップロードするからです。' },
        { q: 'OD 表は何に使いますか？', a: '人が実際にどこへ移動しているかを知り、運行本数、急行停車駅、編成の長さ、運賃を計画するためです。' }
      ]
    }
  });
})();
