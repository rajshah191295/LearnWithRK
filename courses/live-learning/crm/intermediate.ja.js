/* CRM & Customer Service track — Intermediate (level 'mid'): service desks and tickets, SLAs, contact
 * centres (IVR, queues, AHT, FCR) and omnichannel support. Stage is 800 x 450 px. Notes panel; steps find
 * their note lines by a fixed KEY. Every number on stage is computed from the data at the top of each
 * lesson, with a check that throws if it drifts. Every step sets its own end state.
 * All companies, people and figures are fictional. Every class and id starts with tcrm-m- (intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var pc = function (x) { return Math.round(x) + '%'; };

  var S = [];

  /* ======================= 5. Service Desks & Tickets ======================= */
  var tN = [
    ['t', '# サービスデスクとチケット'],
    ['t1', 'すべての依頼が1件のチケットになる'],
    ['', ''],
    ['f', '# チケットの内容'],
    ['f1', '- 依頼者(CRMの取引先に紐づく)'],
    ['f2', '- 件名、チャネル、優先度'],
    ['f3', '- グループ、担当者、ステータス、履歴'],
    ['', ''],
    ['p', '# 優先度 = 影響度 × 緊急度'],
    ['p1', '- 影響度: 何人に影響するか'],
    ['p2', '- 緊急度: どれだけ早く困るか'],
    ['', ''],
    ['l', '# ライフサイクル'],
    ['l1', '- 新規 -> 対応中 -> 保留中 -> 解決済み'],
    ['l2', '  -> クローズ'],
    ['l3', '- 保留中 = 顧客の返答待ち'],
    ['', ''],
    ['e', '# エスカレーション'],
    ['e1', '- 機能的: より専門的な担当へ'],
    ['e2', '- 階層的: マネージャーへ']
  ];
  var tAt = finder(tN, 'tickets');
  var T_ST = ['新規', '対応中', '保留中', '解決済み', 'クローズ'];
  var T_IMP = ['高', '中', '低'], T_URG = ['高', '中', '低'];
  var T_P = [[1, 2, 3], [2, 3, 4], [3, 4, 5]];
  var T_HIT = [1, 0];   /* impact Medium (one site), urgency High (orders stopped) */
  var T_PRI = T_P[T_HIT[0]][T_HIT[1]];
  var T_AUTO = 3;       /* days before a solved ticket closes */
  if (T_PRI !== 2 || T_ST.length !== 5) throw new Error('tickets: data');
  var tStX = function (k) { return 20 + k * 154; };
  S.push({
    level: 'mid', id: 'tickets', title: 'サービスデスクとチケット', pillar: 'サービス', file: 'tickets.md',
    tag: '各依頼は、優先度、担当者、そしてクローズまで進む<b>ステータス</b>を持つ<b>チケット</b>になります。',
    code: notes(tN),
    html:
      svg(T_ST.slice(0, 4).map(function (s, k) { return wire('tcrm-m-t-w' + k, 'M' + (tStX(k) + 132) + ' 58 L' + (tStX(k + 1) - 2) + ' 58'); }).join('')) +
      T_ST.map(function (s, k) { return I('tcrm-m-t-s' + k, tStX(k), 38, s, { w: 130, cls: 'tcrm-m-st gray hidden' }); }).join('') +
      I('tcrm-m-t-cust', 20, 110, '<div class="hd">受信メール</div><b>Ms. Mori · Hoshi Parts</b><div class="tcrm-m-sub">「スキャナー40台の同期が止まりました。注文が滞っています。」</div>', { w: 220, cls: 'card amber hidden' }) +
      I('tcrm-m-t-tk', 270, 100, '<div class="hd">チケット #4821</div>' +
        '<div class="field"><i>依頼者</i><b>Ms. Mori</b></div>' +
        '<div class="field"><i>取引先</i><b>Hoshi Parts</b></div>' +
        '<div class="field"><i>チャネル</i><b>メール</b></div>' +
        '<div class="field"><i>優先度</i><b id="tcrm-m-t-pri">—</b></div>' +
        '<div class="field"><i>グループ</i><b id="tcrm-m-t-grp">—</b></div>' +
        '<div class="field"><i>ステータス</i><b id="tcrm-m-t-stv">新規</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I('tcrm-m-t-mx', 550, 100, '<div class="hd">影響度 × 緊急度</div><table class="tcrm-m-mx"><tr><th></th>' +
        T_URG.map(function (u) { return '<th>' + u + '</th>'; }).join('') + '</tr>' +
        T_IMP.map(function (im, r) {
          return '<tr><th>' + im + '</th>' + T_P[r].map(function (p, c) { return '<td id="tcrm-m-t-m' + r + c + '">P' + p + '</td>'; }).join('') + '</tr>';
        }).join('') + '</table><div class="tcrm-m-sub">行: 影響度 · 列: 緊急度</div>', { w: 230, cls: 'card gray hidden' }) +
      I('tcrm-m-t-tiers', 550, 100, '<div class="hd">エスカレーション</div>' +
        '<div class="tcrm-m-tier" id="tcrm-m-t-t1">一次対応 · サービスデスク</div><div class="tcrm-m-tier" id="tcrm-m-t-t2">二次対応 · 機器の専門担当</div>' +
        '<div class="tcrm-m-tier" id="tcrm-m-t-t3">マネージャー · P1またはSLAが期限間近の場合</div>', { w: 230, cls: 'card purple hidden' }) +
      I('tcrm-m-t-note', 20, 290, '<b>Ben:</b> 「同期ログを送ってください。」', { w: 220, cls: 'card gray hidden' }) +
      moral('tcrm-m-t-moral', '1依頼につき1チケット。担当者と明確なステータスを持つ'),
    steps: [
      { line: tAt('t', 't1'), say: 'Ms. Moriがサービスデスクにメールします。依頼は<b>1件のチケット</b>になり、受信箱で埋もれません。', run: function (a) {
        a.show('tcrm-m-t-s0 tcrm-m-t-s1 tcrm-m-t-s2 tcrm-m-t-s3 tcrm-m-t-s4 tcrm-m-t-cust tcrm-m-t-tk');
        a.draw('tcrm-m-t-w0 tcrm-m-t-w1 tcrm-m-t-w2 tcrm-m-t-w3');
        a.hide('tcrm-m-t-mx tcrm-m-t-tiers tcrm-m-t-note tcrm-m-t-moral');
        T_ST.forEach(function (s, k) { tone(a, 'tcrm-m-t-s' + k, k === 0 ? 'blue' : 'gray'); });
        a.text('tcrm-m-t-pri tcrm-m-t-grp', '—'); a.text('tcrm-m-t-stv', T_ST[0]);
        a.send('tcrm-m-t-cust', 'tcrm-m-t-tk', '✉');
      }, wait: 3400 },
      { line: tAt('f', 'f1', 'f2', 'f3'), say: 'チケットは<b>CRMの取引先</b>に紐づくので、オペレーターはHoshi Partsの契約と過去の問題を確認できます。', run: function (a) {
        a.flash('tcrm-m-t-tk');
      }, wait: 3200 },
      { line: tAt('p', 'p1', 'p2'), say: f('優先度 = <b>影響度 × 緊急度</b>。影響は1拠点(中)ですが、注文が止まっています(高): <b>P{p}</b>。', { p: T_PRI }), run: function (a) {
        a.show('tcrm-m-t-mx'); a.hide('tcrm-m-t-tiers');
        a.add('tcrm-m-t-m' + T_HIT[0] + T_HIT[1], 'tcrm-m-hit'); a.set('tcrm-m-t-pri', 'P' + T_PRI);
      }, wait: 3800 },
      { line: tAt('f3', 'l', 'l1'), say: '<b>デバイス</b>グループに振り分けられ、Benが担当します。ステータスは<b>対応中</b>になります。', run: function (a) {
        a.set('tcrm-m-t-grp', 'デバイス · Ben'); a.set('tcrm-m-t-stv', T_ST[1]);
        tone(a, 'tcrm-m-t-s0', 'gray'); tone(a, 'tcrm-m-t-s1', 'blue');
      }, wait: 3400 },
      { line: tAt('l3'), say: 'Benは同期ログが必要なので、チケットは<b>保留中</b>になります。ボールは顧客側にあります。', run: function (a) {
        a.show('tcrm-m-t-note'); a.set('tcrm-m-t-stv', T_ST[2]);
        tone(a, 'tcrm-m-t-s1', 'gray'); tone(a, 'tcrm-m-t-s2', 'amber');
        a.send('tcrm-m-t-tk', 'tcrm-m-t-cust', '?');
      }, wait: 3400 },
      { line: tAt('l1'), say: 'Ms. Moriがログを返信します。チケットは自動的に<b>対応中に戻ります</b>。', run: function (a) {
        a.hide('tcrm-m-t-note'); a.set('tcrm-m-t-stv', T_ST[1]);
        tone(a, 'tcrm-m-t-s2', 'gray'); tone(a, 'tcrm-m-t-s1', 'blue');
        a.send('tcrm-m-t-cust', 'tcrm-m-t-tk', '📄');
      }, wait: 3200 },
      { line: tAt('e', 'e1', 'e2'), say: 'ログからファームウェアのバグが分かりました。Benは二次対応のデバイス専門担当に<b>エスカレーション</b>します。マネージャーが加わるのはP1の場合だけです。', run: function (a) {
        a.hide('tcrm-m-t-mx'); a.show('tcrm-m-t-tiers');
        a.add('tcrm-m-t-t1', 'tcrm-m-done'); a.add('tcrm-m-t-t2', 'tcrm-m-now');
        a.set('tcrm-m-t-grp', '二次対応 · デバイス');
      }, wait: 3800 },
      { line: tAt('l1', 'l2'), say: f('二次対応が修正を適用し、Ms. Moriが確認します。<b>解決済み</b>になり、再オープンされなければ{d}日後にクローズします。', { d: T_AUTO }), run: function (a) {
        a.set('tcrm-m-t-stv', T_ST[3]); tone(a, 'tcrm-m-t-s1', 'gray'); tone(a, 'tcrm-m-t-s3', 'green');
        tone(a, 'tcrm-m-t-cust', 'green');
        a.later(1500, function () { a.set('tcrm-m-t-stv', T_ST[4]); tone(a, 'tcrm-m-t-s4', 'green'); });
      }, wait: 3800 },
      { say: '1依頼につき1チケット。<b>担当者</b>と明確な<b>ステータス</b>を持つ。', run: function (a) { a.show('tcrm-m-t-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 6. SLAs ======================= */
  var sN = [
    ['t', '# SLA(サービスレベル契約)'],
    ['t1', '約束: どれだけ早く応答し、解決するか'],
    ['', ''],
    ['g', '# 優先度ごとの目標'],
    ['g1', '- P1: 応答15分、解決4時間'],
    ['g2', '- P2: 応答1時間、解決8時間'],
    ['g3', '- P3: 応答4時間、解決3日'],
    ['', ''],
    ['b', '# 営業時間'],
    ['b1', '- 時計は月〜金 9:00-18:00に進む'],
    ['b2', '- 保留中は時計を止める'],
    ['', ''],
    ['w', '# 違反する前に警告する'],
    ['w1', '- 経過時間が75%で期限間近'],
    ['', ''],
    ['m', '# 月次で報告する'],
    ['m1', '- 達成率 = 達成数 / 全チケット数'],
    ['m2', '- OLA: 社内チームそれぞれの目標']
  ];
  var sAt = finder(sN, 'slas');
  /* times are business-hour offsets on a 2-day axis: 0 = Mon 9:00, 9 = Tue 9:00, 18 = Tue 18:00 */
  var SL_C = 7, SL_RESP = 1, SL_FIRST = 7 + 40 / 60, SL_RES = 8, SL_P0 = 10, SL_P1 = 12, SL_DONE = 16.5, SL_RISK = 0.75;
  var SL_DUE0 = SL_C + SL_RES, SL_DUE = SL_DUE0 + (SL_P1 - SL_P0), SL_AT = SL_C + SL_RES * SL_RISK + (SL_P1 - SL_P0);
  var SL_USED = SL_DONE - SL_C - (SL_P1 - SL_P0);
  var SL_N = 40, SL_MET = 34, SL_GOAL = 90;
  if (SL_DUE0 !== 15 || SL_DUE !== 17 || SL_AT !== 15 || SL_USED !== 7.5 || !(SL_FIRST - SL_C <= SL_RESP) || pc(SL_MET / SL_N * 100) !== '85%') throw new Error('slas: data');
  var slX = function (t) { return 40 + t * 40; };
  var slT = function (t) {
    var d = t < 9 ? '月' : '火', h = 9 + (t < 9 ? t : t - 9), hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return d + ' ' + hh + ':' + (mm < 10 ? '0' : '') + mm;
  };
  S.push({
    level: 'mid', id: 'slas', title: 'SLA(サービスレベル契約)', pillar: 'サービス', file: 'slas.md',
    tag: '<b>SLA</b>は応答と解決の目標を定めます。時計は<b>営業時間</b>だけを数え、保留中は止まります。',
    code: notes(sN),
    html:
      I('tcrm-m-s-tbl', 20, 30, '<div class="hd">目標</div><table class="tcrm-m-tbl"><tr><th></th><th>応答</th><th>解決</th></tr>' +
        '<tr id="tcrm-m-s-r1"><th>P1</th><td>15分</td><td>4時間</td></tr><tr id="tcrm-m-s-r2"><th>P2</th><td>1時間</td><td>8時間</td></tr>' +
        '<tr id="tcrm-m-s-r3"><th>P3</th><td>4時間</td><td>3日</td></tr></table>', { w: 260, cls: 'card gray hidden' }) +
      I('tcrm-m-s-tk', 300, 30, '<div class="hd">チケット #5107 · P2</div><div class="field"><i>初回返信</i><b id="tcrm-m-s-v0">—</b></div><div class="field"><i>期限</i><b id="tcrm-m-s-v1">—</b></div><div class="field"><i>結果</i><b id="tcrm-m-s-v2">—</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('tcrm-m-s-mon', 570, 30, '<div class="hd">今月 · P2</div><b class="tcrm-m-big" id="tcrm-m-s-pct">—</b><div class="tcrm-m-sub" id="tcrm-m-s-pcs">—</div>', { w: 210, cls: 'card gray hidden' }) +
      I('tcrm-m-s-axis', 40, 230, '<div class="tcrm-m-day">月 9:00–18:00</div><div class="tcrm-m-day">火 9:00–18:00</div>', { w: 720, cls: 'tcrm-m-axis hidden' }) +
      I('tcrm-m-s-night', slX(9) - 14, 222, '夜間', { w: 28, cls: 'tcrm-m-night hidden' }) +
      I('tcrm-m-s-pause', slX(SL_P0), 226, '停止中', { w: (SL_P1 - SL_P0) * 40, cls: 'tcrm-m-pause hidden' }) +
      I('tcrm-m-s-run', slX(SL_C), 232, '', { w: 0, cls: 'tcrm-m-run hidden' }) +
      I('tcrm-m-s-mc', slX(SL_C) - 50, 270, '▲ ' + slT(SL_C) + '<br>作成', { w: 100, cls: 'tcrm-m-mk blue hidden' }) +
      I('tcrm-m-s-mf', slX(SL_FIRST) - 50, 186, f('初回返信<br>{t} ▼', { t: slT(SL_FIRST) }), { w: 100, cls: 'tcrm-m-mk green hidden' }) +
      I('tcrm-m-s-md', slX(SL_DUE0) - 50, 270, '▲ ' + slT(SL_DUE0) + '<br>期限', { w: 100, cls: 'tcrm-m-mk amber hidden' }) +
      I('tcrm-m-s-mr', slX(SL_AT) - 50, 316, f('▲ {t}<br>期限間近', { t: slT(SL_AT) }), { w: 100, cls: 'tcrm-m-mk red hidden' }) +
      I('tcrm-m-s-ms', slX(SL_DONE) - 70, 186, f('解決<br>{t} ▼', { t: slT(SL_DONE) }), { w: 100, cls: 'tcrm-m-mk green hidden' }) +
      I('tcrm-m-s-ola', 20, 330, '<b>OLA</b> · 二次対応がデスクへ2時間以内に回答することに同意するので、デスクはSLAを守れる', { w: 520, cls: 'card purple hidden' }) +
      moral('tcrm-m-s-moral', '明確な目標、公平な時計、早めの警告'),
    steps: [
      { line: sAt('t', 't1', 'g', 'g1', 'g2', 'g3'), say: '<b>SLA</b>(サービスレベル契約)は、優先度ごとにどれだけ早く<b>応答</b>し<b>解決</b>するかを約束します。', run: function (a) {
        a.show('tcrm-m-s-tbl'); a.rm('tcrm-m-s-r2', 'tcrm-m-hl');
        a.hide('tcrm-m-s-tk tcrm-m-s-mon tcrm-m-s-axis tcrm-m-s-night tcrm-m-s-pause tcrm-m-s-run tcrm-m-s-mc tcrm-m-s-mf tcrm-m-s-md tcrm-m-s-mr tcrm-m-s-ms tcrm-m-s-ola tcrm-m-s-moral');
      }, wait: 3400 },
      { line: sAt('b', 'b1'), say: '時計は<b>営業時間</b>だけを数えます。夜間と週末は目標の時間を消費しません。', run: function (a) {
        a.show('tcrm-m-s-axis tcrm-m-s-night'); a.flash('tcrm-m-s-night');
      }, wait: 3200 },
      { line: sAt('g2'), say: f('P2のチケットが{c}に届きます。応答目標は1時間で、Benは{r}に返信し、<b>40分</b>後でした。達成です。', { c: slT(SL_C), r: slT(SL_FIRST) }), run: function (a) {
        a.add('tcrm-m-s-r2', 'tcrm-m-hl'); a.show('tcrm-m-s-tk tcrm-m-s-mc tcrm-m-s-mf tcrm-m-s-run');
        a.css('tcrm-m-s-run', 'width', Math.round((SL_FIRST - SL_C) * 40) + 'px');
        a.set('tcrm-m-s-v0', '40分 ✓');
      }, wait: 3600 },
      { line: sAt('g2', 'b1'), say: f('営業時間の8時間以内に解決します。月曜に2時間、火曜に6時間。期限は真夜中ではなく<b>{d}</b>です。', { d: slT(SL_DUE0) }), run: function (a) {
        a.show('tcrm-m-s-md'); a.move('tcrm-m-s-md', slX(SL_DUE0) - 50, 270); a.text('tcrm-m-s-md', '▲ ' + slT(SL_DUE0) + '<br>期限');
        a.set('tcrm-m-s-v1', slT(SL_DUE0));
      }, wait: 3600 },
      { line: sAt('b2'), say: f('火曜10:00から12:00は、チケットが顧客待ちで<b>保留中</b>です。時計が止まるので、期限は<b>{d}</b>に移ります。', { d: slT(SL_DUE) }), run: function (a) {
        a.show('tcrm-m-s-pause'); a.move('tcrm-m-s-md', slX(SL_DUE) - 50, 270); a.text('tcrm-m-s-md', '▲ ' + slT(SL_DUE) + '<br>期限');
        a.set('tcrm-m-s-v1', slT(SL_DUE));
        a.css('tcrm-m-s-run', 'width', Math.round((SL_P0 - SL_C) * 40) + 'px');
      }, wait: 3800 },
      { line: sAt('w', 'w1'), say: f('使用時間が75%({t})になると、チケットは<b>期限間近</b>になり、チームリーダーに通知されます。', { t: slT(SL_AT) }), run: function (a) {
        a.show('tcrm-m-s-mr'); a.css('tcrm-m-s-run', 'width', Math.round((SL_AT - SL_C) * 40) + 'px'); a.add('tcrm-m-s-run', 'tcrm-m-warn');
        tone(a, 'tcrm-m-s-tk', 'amber');
      }, wait: 3600 },
      { line: sAt('g2'), say: f('{t}に解決: 8時間のうち<b>営業時間{u}時間</b>を使用しました。SLAは達成です。', { t: slT(SL_DONE), u: SL_USED }), run: function (a) {
        a.show('tcrm-m-s-ms'); a.css('tcrm-m-s-run', 'width', Math.round((SL_DONE - SL_C) * 40) + 'px'); a.rm('tcrm-m-s-run', 'tcrm-m-warn');
        tone(a, 'tcrm-m-s-tk', 'green'); a.set('tcrm-m-s-v2', f('達成 · {u}時間', { u: SL_USED }));
      }, wait: 3600 },
      { line: sAt('m', 'm1'), say: f('今月、P2チケットは{m}件({n}件中)が目標を達成: <b>{p}</b>で、目標{g}%を下回っています。原因を調べる時です。', { m: SL_MET, n: SL_N, p: pc(SL_MET / SL_N * 100), g: SL_GOAL }), run: function (a) {
        a.show('tcrm-m-s-mon'); tone(a, 'tcrm-m-s-mon', 'red');
        a.set('tcrm-m-s-pct', pc(SL_MET / SL_N * 100)); a.text('tcrm-m-s-pcs', f('{m}件達成({n}件中) · 目標{g}%', { m: SL_MET, n: SL_N, g: SL_GOAL }));
      }, wait: 3800 },
      { line: sAt('m2'), say: '未達の多くは二次対応待ちでした。<b>OLA</b>(運用レベル契約)は、社内チームにそれぞれの目標を与えます。', run: function (a) {
        a.show('tcrm-m-s-ola'); a.flash('tcrm-m-s-ola');
      }, wait: 3600 },
      { say: '明確な<b>目標</b>、公平な<b>時計</b>、早めの<b>警告</b>。', run: function (a) { a.show('tcrm-m-s-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 7. Contact Centres ======================= */
  var cN = [
    ['t', '# コンタクトセンター'],
    ['t1', '電話は多く、オペレーターは少ない: フローを設計する'],
    ['', ''],
    ['i', '# IVR(電話の自動音声メニュー)'],
    ['i1', '- 「注文は1、修理は2を押してください」'],
    ['i2', '- 自己解決して電話を切る人もいる'],
    ['', ''],
    ['q', '# キューとルーティング'],
    ['q1', '- 理由ごとに1つのキュー'],
    ['q2', '- スキルベース: 適切なオペレーターに適切な電話'],
    ['', ''],
    ['k', '# 主な数値'],
    ['k1', '- AHT = 通話 + 保留 + 後処理'],
    ['k2', '- 業務量 = 着信数 x AHT'],
    ['k3', '- サービスレベル: 20秒以内に応答した割合'],
    ['k4', '- 放棄率: 待っている間に切られた割合'],
    ['k5', '- FCR: 最初の対応で解決した割合'],
    ['', ''],
    ['b', '# バランス'],
    ['b1', '- 急ぐとAHTは下がるがFCRも下がる']
  ];
  var cAt = finder(cN, 'contact-centre');
  var C_CALLS = 120, C_TALK = 300, C_HOLD = 30, C_ACW = 60;   /* per hour; seconds */
  var C_AHT = C_TALK + C_HOLD + C_ACW;
  var C_WORK = C_CALLS * C_AHT / 3600;                          /* agent-hours of work per hour */
  var C_AGENTS = 17;                                            /* Erlang C result for 80/20 at 13 Erlangs */
  var C_IN20 = 96, C_ABAN = 6, C_FCR_N = 100, C_FCR_OK = 70;
  var C_Q = [['1 · 注文', 50, 'green'], ['2 · 修理', 40, 'amber'], ['3 · 請求', 30, 'purple']];
  if (C_AHT !== 390 || C_WORK !== 13 || pc(C_IN20 / C_CALLS * 100) !== '80%' || pc(C_ABAN / C_CALLS * 100) !== '5%' ||
      pc(C_WORK / C_AGENTS * 100) !== '76%' || C_Q.reduce(function (s, q) { return s + q[1]; }, 0) !== C_CALLS) throw new Error('contact-centre: data');
  S.push({
    level: 'mid', id: 'contact-centre', title: 'コンタクトセンター: IVR、キュー、AHT、FCR', pillar: 'コンタクトセンター', file: 'contact-centre.md',
    tag: '着信は<b>IVR</b>を経て<b>キュー</b>とオペレーターに流れます。AHT、サービスレベル、<b>FCR</b>で運営の良し悪しが分かります。',
    code: notes(cN),
    html:
      svg(wire('tcrm-m-c-w0', 'M130 150 L178 150') + C_Q.map(function (q, k) { return wire('tcrm-m-c-wq' + k, 'M318 150 L368 ' + (78 + k * 64)); }).join('') +
        C_Q.map(function (q, k) { return wire('tcrm-m-c-wa' + k, 'M548 ' + (78 + k * 64) + ' L598 ' + (78 + k * 64)); }).join('')) +
      I('tcrm-m-c-in', 20, 110, '<div class="hd">着信</div><b class="tcrm-m-big">' + C_CALLS + '</b><div class="tcrm-m-sub">1時間あたり、10:00–11:00</div>', { w: 110, cls: 'card gray hidden' }) +
      I('tcrm-m-c-ivr', 180, 96, '<div class="hd">IVR</div><div class="tcrm-m-sub">1 注文<br>2 修理<br>3 請求<br>✓ 電話で注文状況を確認</div>', { w: 138, cls: 'card blue hidden' }) +
      C_Q.map(function (q, k) {
        return I('tcrm-m-c-q' + k, 370, 54 + k * 64, '<b>' + q[0] + '</b><span class="tcrm-m-qd" id="tcrm-m-c-qd' + k + '"></span><em>' + q[1] + '/h</em>', { w: 178, cls: 'tcrm-m-q ' + q[2] + ' hidden' }) +
          I('tcrm-m-c-a' + k, 600, 54 + k * 64, '<b>' + ['オペレーター: 注文', 'オペレーター: 修理', 'オペレーター: 請求'][k] + '</b><span>' + ['スキル: 注文', 'スキル: 機器', 'スキル: 請求 + 中国語'][k] + '</span>', { w: 180, cls: 'tcrm-m-ag ' + q[2] + ' hidden' });
      }).join('') +
      I('tcrm-m-c-k0', 20, 262, '<div class="hd">平均処理時間(AHT)</div><b class="tcrm-m-big" id="tcrm-m-c-v0">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s0"></div>', { w: 180, cls: 'card gray hidden' }) +
      I('tcrm-m-c-k1', 214, 262, '<div class="hd">業務量</div><b class="tcrm-m-big" id="tcrm-m-c-v1">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s1"></div>', { w: 180, cls: 'card gray hidden' }) +
      I('tcrm-m-c-k2', 408, 262, '<div class="hd">サービスレベル</div><b class="tcrm-m-big" id="tcrm-m-c-v2">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s2"></div>', { w: 180, cls: 'card gray hidden' }) +
      I('tcrm-m-c-k3', 602, 262, '<div class="hd">一次解決率(FCR)</div><b class="tcrm-m-big" id="tcrm-m-c-v3">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s3"></div>', { w: 178, cls: 'card gray hidden' }) +
      moral('tcrm-m-c-moral', '業務量に合わせて人員を配置し、1回目で解決する'),
    steps: [
      { line: cAt('t', 't1'), say: f('Kumo Toolsのサポート窓口には、10:00から11:00の間に<b>{n}件の着信</b>があります。素早く適切な担当者につなぐ必要があります。', { n: C_CALLS }), run: function (a) {
        a.show('tcrm-m-c-in');
        a.hide('tcrm-m-c-ivr tcrm-m-c-q0 tcrm-m-c-q1 tcrm-m-c-q2 tcrm-m-c-a0 tcrm-m-c-a1 tcrm-m-c-a2 tcrm-m-c-k0 tcrm-m-c-k1 tcrm-m-c-k2 tcrm-m-c-k3 tcrm-m-c-moral');
        a.rm('tcrm-m-c-w0 tcrm-m-c-wq0 tcrm-m-c-wq1 tcrm-m-c-wq2 tcrm-m-c-wa0 tcrm-m-c-wa1 tcrm-m-c-wa2', 'drawn');
      }, wait: 3200 },
      { line: cAt('i', 'i1', 'i2'), say: '<b>IVR</b>(自動音声応答)が用件を尋ねます。注文状況を確認するだけで、オペレーターが不要な人もいます。', run: function (a) {
        a.show('tcrm-m-c-ivr'); a.draw('tcrm-m-c-w0'); a.send('tcrm-m-c-in', 'tcrm-m-c-ivr', '☎');
      }, wait: 3600 },
      { line: cAt('q', 'q1'), say: '発信者は<b>理由ごとに1つのキュー</b>(注文、修理、請求)で待ちます。', run: function (a) {
        a.show('tcrm-m-c-q0 tcrm-m-c-q1 tcrm-m-c-q2'); a.draw('tcrm-m-c-wq0 tcrm-m-c-wq1 tcrm-m-c-wq2');
        [0, 1, 2].forEach(function (k) { a.text('tcrm-m-c-qd' + k, ['●●●●', '●●●', '●●'][k]); });
      }, wait: 3200 },
      { line: cAt('q2'), say: '<b>スキルベースルーティング</b>は、機器や言語など適切なスキルを持つオペレーターに各通話をつなぎます。', run: function (a) {
        a.show('tcrm-m-c-a0 tcrm-m-c-a1 tcrm-m-c-a2'); a.draw('tcrm-m-c-wa0 tcrm-m-c-wa1 tcrm-m-c-wa2');
        [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.send('tcrm-m-c-q' + k, 'tcrm-m-c-a' + k, '☎'); }); });
      }, wait: 3600 },
      { line: cAt('k', 'k1'), say: f('<b>AHT</b>(平均処理時間) = 通話{t}秒 + 保留{h}秒 + 後処理{w}秒 = <b>{a}秒</b>。', { t: C_TALK, h: C_HOLD, w: C_ACW, a: C_AHT }), run: function (a) {
        a.show('tcrm-m-c-k0'); a.set('tcrm-m-c-v0', C_AHT + ' s'); a.text('tcrm-m-c-s0', f('{t} + {h} + {w} s', { t: C_TALK, h: C_HOLD, w: C_ACW }));
      }, wait: 3600 },
      { line: cAt('k2'), say: f('{n}件 × {a}秒 = 毎時<b>{w}時間</b>分の業務量です。素早く応答するには{w}人より多いオペレーターが必要で、アーランCでは<b>{g}</b>人です。', { n: C_CALLS, a: C_AHT, w: C_WORK, g: C_AGENTS }), run: function (a) {
        a.show('tcrm-m-c-k1'); a.set('tcrm-m-c-v1', C_WORK + ' h/h'); a.text('tcrm-m-c-s1', f('オペレーター{g}人 · 対応中{o}人', { g: C_AGENTS, o: pc(C_WORK / C_AGENTS * 100) }));
      }, wait: 4000 },
      { line: cAt('k3', 'k4'), say: f('20秒以内に応答できたのは{i}件(着信{n}件中)で、<b>サービスレベルは{p}</b>です。{b}人が待っている間に切りました({r})。', { i: C_IN20, n: C_CALLS, p: pc(C_IN20 / C_CALLS * 100), b: C_ABAN, r: pc(C_ABAN / C_CALLS * 100) }), run: function (a) {
        a.show('tcrm-m-c-k2'); tone(a, 'tcrm-m-c-k2', 'green'); a.set('tcrm-m-c-v2', pc(C_IN20 / C_CALLS * 100));
        a.text('tcrm-m-c-s2', f('20秒以内 · 放棄{r}', { r: pc(C_ABAN / C_CALLS * 100) }));
      }, wait: 4000 },
      { line: cAt('k5'), say: f('<b>FCR</b>(一次解決率): 調査した発信者のうち{o}人(対象{n}人)が1回で解決し、<b>{p}</b>です。残りは再び電話します。', { o: C_FCR_OK, n: C_FCR_N, p: pc(C_FCR_OK / C_FCR_N * 100) }), run: function (a) {
        a.show('tcrm-m-c-k3'); tone(a, 'tcrm-m-c-k3', 'amber'); a.set('tcrm-m-c-v3', pc(C_FCR_OK / C_FCR_N * 100)); a.text('tcrm-m-c-s3', '再着信が負荷を増やす');
      }, wait: 3800 },
      { line: cAt('b', 'b1'), say: 'オペレーターにAHTの短縮を迫ると逆効果です。急いだ通話は解決せず、<b>FCRが下がり</b>、同じ顧客が電話をかけ直します。', run: function (a) {
        a.flash('tcrm-m-c-k0 tcrm-m-c-k3'); tone(a, 'tcrm-m-c-k0', 'red');
      }, wait: 3600 },
      { say: '<b>業務量</b>に合わせて人員を配置し、<b>1回目</b>で解決する。', run: function (a) { a.show('tcrm-m-c-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 8. Omnichannel Support ======================= */
  var oN = [
    ['t', '# オムニチャネルサポート'],
    ['t1', '多くのチャネル、1つの会話'],
    ['', ''],
    ['c', '# チャネル'],
    ['c1', '- 電話、メール、Webチャット、LINE、SNS'],
    ['', ''],
    ['m', '# マルチチャネル(サイロ)'],
    ['m1', '- チャネルごとに別のツールとチーム'],
    ['m2', '- 顧客は同じ説明を繰り返す'],
    ['', ''],
    ['o', '# オムニチャネル'],
    ['o1', '- すべてのチャネルを1つのプラットフォームに'],
    ['o2', '- CRMレコードに1つの履歴'],
    ['o3', '- 文脈が顧客についてくる'],
    ['', ''],
    ['a', '# アーキテクチャ'],
    ['a1', '- チャネル -> ルーティング -> オペレーター画面'],
    ['a2', '- 画面がCRM、注文、ナレッジを読む'],
    ['', ''],
    ['k', '# 効果測定'],
    ['k1', '- 問い合わせ単位で、チャネルをまたいで']
  ];
  var oAt = finder(oN, 'omnichannel');
  var O_CH = ['電話', 'メール', 'Webチャット', 'LINE', 'SNS'];
  var O_PATH = [2, 1, 0];      /* Aiko: chat, then email, then phone */
  var O_MIN0 = 9, O_MIN1 = 5;  /* phone call minutes without / with context */
  if (O_CH.length !== 5 || O_PATH.length !== 3 || O_MIN1 >= O_MIN0) throw new Error('omnichannel: data');
  var oY = function (k) { return 40 + k * 62; };
  S.push({
    level: 'mid', id: 'omnichannel', title: 'オムニチャネルサポート', pillar: 'チャネル', file: 'omnichannel.md',
    tag: 'すべてのチャネルが顧客レコード上の<b>1つの会話</b>につながり、文脈が顧客についてきます。',
    code: notes(oN),
    html:
      svg(O_CH.map(function (c, k) { return wire('tcrm-m-o-w' + k, 'M150 ' + (oY(k) + 20) + ' L318 ' + (150 + (k - 2) * 12)); }).join('') +
        wire('tcrm-m-o-wd', 'M470 152 L528 152') + wire('tcrm-m-o-wc', 'M394 182 L394 262', { marker: 'none' }) +
        wire('tcrm-m-o-wk', 'M394 262 L548 262', { marker: 'none' }) + wire('tcrm-m-o-wr', 'M394 262 L230 262', { marker: 'none' })) +
      O_CH.map(function (c, k) { return I('tcrm-m-o-c' + k, 20, oY(k), c, { w: 130, cls: 'tcrm-m-ch gray hidden' }); }).join('') +
      O_CH.map(function (c, k) {
        return I('tcrm-m-o-t' + k, 190, oY(k), ['電話チーム', 'メールチーム', 'チャットチーム', 'LINEチーム', 'SNSチーム'][k], { w: 130, cls: 'tcrm-m-silo hidden' });
      }).join('') +
      I('tcrm-m-o-aiko', 600, 40, '<div class="hd">顧客</div><b>Aiko Ueda</b><div class="tcrm-m-sub">スキャナー故障</div><div class="tcrm-m-rep">説明を繰り返した回数: <b id="tcrm-m-o-rep">0</b>×</div>', { w: 180, cls: 'card amber hidden' }) +
      I('tcrm-m-o-hub', 320, 110, '<div class="hd">サービスプラットフォーム</div><div class="tcrm-m-sub">ルーティング · 1つのキュー</div>', { w: 150, cls: 'card blue hidden' }) +
      I('tcrm-m-o-desk', 530, 110, '<div class="hd">オペレーター画面</div><div class="tcrm-m-tl" id="tcrm-m-o-tl"><div>◷ チャット: スキャナーが起動しない</div><div>✉ メール: エラーの写真</div><div>☎ 電話: 今</div></div>', { w: 250, cls: 'card green hidden' }) +
      I('tcrm-m-o-crm', 172, 274, '<b>CRMレコード</b><span>履歴</span>', { w: 116, cls: 'tcrm-m-sys hidden' }) +
      I('tcrm-m-o-ord', 336, 274, '<b>注文</b><span>保証</span>', { w: 116, cls: 'tcrm-m-sys hidden' }) +
      I('tcrm-m-o-kb', 490, 274, '<b>ナレッジベース</b><span>対処法</span>', { w: 116, cls: 'tcrm-m-sys hidden' }) +
      I('tcrm-m-o-call', 618, 296, '<div class="hd">電話</div><b class="tcrm-m-big" id="tcrm-m-o-min">—</b><div class="tcrm-m-sub" id="tcrm-m-o-was"></div>', { w: 162, cls: 'card gray hidden' }) +
      I('tcrm-m-o-kpi', 20, 350, '<b>問い合わせ単位で測る:</b> 1件 · 接触3回 · 解決 ✓', { w: 520, cls: 'card purple hidden' }) +
      moral('tcrm-m-o-moral', '多くのチャネル、1つの会話、繰り返しなし'),
    steps: [
      { line: oAt('t', 'c', 'c1'), say: '顧客は<b>電話、メール、チャット、LINE、SNS</b>で連絡してきます。日本では、LINEは主要なメッセージングチャネルです。', run: function (a) {
        a.show('tcrm-m-o-c0 tcrm-m-o-c1 tcrm-m-o-c2 tcrm-m-o-c3 tcrm-m-o-c4');
        a.hide('tcrm-m-o-t0 tcrm-m-o-t1 tcrm-m-o-t2 tcrm-m-o-t3 tcrm-m-o-t4 tcrm-m-o-aiko tcrm-m-o-hub tcrm-m-o-desk tcrm-m-o-crm tcrm-m-o-ord tcrm-m-o-kb tcrm-m-o-call tcrm-m-o-kpi tcrm-m-o-moral');
        a.rm('tcrm-m-o-w0 tcrm-m-o-w1 tcrm-m-o-w2 tcrm-m-o-w3 tcrm-m-o-w4 tcrm-m-o-wd tcrm-m-o-wc tcrm-m-o-wk tcrm-m-o-wr', 'drawn');
        a.text('tcrm-m-o-rep', '0');
      }, wait: 3600 },
      { line: oAt('m', 'm1'), say: '<b>マルチチャネル</b>のサポートでは、チャネルごとに別のチームとツールがあります。互いの会話を見ることはできません。', run: function (a) {
        a.show('tcrm-m-o-t0 tcrm-m-o-t1 tcrm-m-o-t2 tcrm-m-o-t3 tcrm-m-o-t4');
      }, wait: 3400 },
      { line: oAt('m2'), say: 'Aikoはチャットし、次に写真をメールし、最後に電話します。各チームはゼロから始め、彼女は<b>3回</b>説明します。', run: function (a) {
        a.show('tcrm-m-o-aiko'); tone(a, 'tcrm-m-o-aiko', 'red'); a.text('tcrm-m-o-rep', '0');
        O_PATH.forEach(function (c, k) { a.later(700 * k, function () { a.send('tcrm-m-o-aiko', 'tcrm-m-o-t' + c, '!'); a.flash('tcrm-m-o-t' + c); a.set('tcrm-m-o-rep', String(k + 1)); }); });
      }, wait: 3800 },
      { line: oAt('o', 'o1'), say: '<b>オムニチャネル</b>のサポートでは、すべてのチャネルが1つのキューを持つ<b>1つのプラットフォーム</b>に流れ込みます。', run: function (a) {
        a.hide('tcrm-m-o-t0 tcrm-m-o-t1 tcrm-m-o-t2 tcrm-m-o-t3 tcrm-m-o-t4'); tone(a, 'tcrm-m-o-aiko', 'amber'); a.text('tcrm-m-o-rep', '0');
        a.show('tcrm-m-o-hub'); a.draw('tcrm-m-o-w0 tcrm-m-o-w1 tcrm-m-o-w2 tcrm-m-o-w3 tcrm-m-o-w4');
      }, wait: 3400 },
      { line: oAt('a', 'a1', 'a2'), say: 'シンプルな構成: チャネル → <b>ルーティング</b> → オペレーター画面。画面はCRMレコード、注文、<b>ナレッジベース</b>を読みます。', run: function (a) {
        a.show('tcrm-m-o-desk tcrm-m-o-crm tcrm-m-o-ord tcrm-m-o-kb'); a.draw('tcrm-m-o-wd tcrm-m-o-wc tcrm-m-o-wk tcrm-m-o-wr');
        a.hide('tcrm-m-o-aiko');
      }, wait: 4000 },
      { line: oAt('o2', 'o3'), say: '今はAikoのチャットとメールが<b>1つのタイムライン</b>にあります。彼女が電話すると、オペレーターはすでに経緯を把握しています。', run: function (a) {
        a.flash('tcrm-m-o-tl'); a.send('tcrm-m-o-c0', 'tcrm-m-o-hub', '☎'); a.later(700, function () { a.send('tcrm-m-o-hub', 'tcrm-m-o-desk', '☎'); });
      }, wait: 3600 },
      { line: oAt('o3'), say: f('彼女は何も繰り返さず、通話は<b>{b}分</b>で済みます({a}分から短縮)。オペレーターが保証で交換品を送ります。', { a: O_MIN0, b: O_MIN1 }), run: function (a) {
        a.show('tcrm-m-o-call'); tone(a, 'tcrm-m-o-call', 'green');
        a.set('tcrm-m-o-min', f('{b}分', { b: O_MIN1 })); a.text('tcrm-m-o-was', f('従来 {a}分', { a: O_MIN0 }));
      }, wait: 3800 },
      { line: oAt('k', 'k1'), say: 'チャネルごとではなく<b>問い合わせ</b>単位で測ります。1件、接触3回、解決。チャネルごとに数えると、繰り返しが見えなくなります。', run: function (a) {
        a.show('tcrm-m-o-kpi'); a.flash('tcrm-m-o-kpi');
      }, wait: 3600 },
      { say: '多くのチャネル、<b>1つの会話</b>、繰り返しなし。', run: function (a) { a.show('tcrm-m-o-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tickets': {
      facts: [
        ['チケット(ケース)', '顧客の依頼や問題1件につき1つのレコード。担当者とステータスを持つ'],
        ['インシデントとサービス要求', 'インシデントは壊れたもの、サービス要求は何かを頼むこと(ITILの用語)'],
        ['優先度マトリクス', '影響度(何人に影響するか)と緊急度(どれだけ早く困るか)から決める優先度'],
        ['保留中 / 一時停止', '顧客や第三者の返答待ち。多くの場合SLAの時計を止める'],
        ['機能的エスカレーション', 'チケットをより専門的なチーム(二次対応、三次対応)に渡すこと'],
        ['階層的エスカレーション', 'マネージャーを巻き込むこと。例: P1や不満を持つ主要顧客の場合']
      ],
      pitfalls: [
        'すべてのチケットを高優先度にして、優先度の意味をなくすこと。',
        '時計を止めるため、チケットを何週間も保留中にしておくこと。',
        'メモなしでエスカレーションし、二次対応が顧客に同じ質問をもう一度すること。',
        '顧客が修正を確認しないままチケットをクローズすること。'
      ],
      uses: [
        'ITサービスデスク(ServiceNow、Jira Service Management)とカスタマーサポートツール(Zendesk、Freshdesk、Salesforce Service Cloud)。',
        '製品と言語でチケットをグループに自動振り分けすること。',
        'カテゴリごとのチケット件数レポートで、最も手間がかかる製品を見つける。'
      ],
      interview: [
        { q: 'チケットの優先度はどのように決めますか?', a: '影響度と緊急度から決めます。何人のユーザーや事業のどれだけが影響を受けるか、被害がどれだけ早く広がるかです。マトリクスで両者をP1〜P5に変換するので、誰が評価しても同じ結果になります。' },
        { q: '解決済みとクローズの違いは何ですか?', a: '解決済みは、オペレーターが直ったと考えている状態で、顧客はまだ再オープンできます。クローズは最終で、多くは解決済みの数日後に自動で設定されます。新しい問題には新しいチケットが必要です。' }
      ]
    },
    'slas': {
      facts: [
        ['SLA', 'SLA（サービスレベル契約）：応答と解決について合意した目標。多くは契約に含まれる'],
        ['初回応答時間', 'チケット作成から人による最初の返信までの時間'],
        ['解決時間', '作成から解決済みまでの時間。営業時間で数え、一時停止分は除く'],
        ['営業時間', '時計が進むカレンダー。祝日を含む（例：日本の祝日）'],
        ['OLA', 'OLA（運用レベル契約）：SLAを支える社内チーム間の目標'],
        ['SLA達成率', '目標を満たしたチケット ÷ 期間内の全チケット']
      ],
      pitfalls: [
        '平均だけを測ること：非常に遅れた1件のP1が、良好な平均の中に隠れてしまいます。',
        '偽の「保留中」状態で時計を操作すること。',
        '契約では24時間365日の目標を約束しながら、人員は営業時間内しか配置しないこと。',
        'SLAレポートは緑なのに顧客は不満のまま：満足度も測りましょう。'
      ],
      uses: [
        '目標未達の場合にサービスクレジットが発生するB2Bのサポート契約。',
        '違反する前に、期限間近のチケットをチームリーダーに示すダッシュボード。',
        'SLAレポートをもとにした、主要顧客との月次サービスレビュー。'
      ],
      interview: [
        { q: 'P2チケットが月曜16:00に届きます。解決目標は営業時間8時間（9:00–18:00）です。期限はいつですか？', a: '月曜に2時間（16:00–18:00）、火曜の9:00から6時間で、火曜15:00です。顧客待ちで保留中だった時間があれば、その分が加わります。' },
        { q: 'SLAに加えてOLAも必要なのはなぜですか？', a: '一次対応のデスクは他チームに頼ることが多くあります。二次対応や外部ベンダーに目標がなければ、デスクは約束を守れません。OLAは社内の各ステップに目標を与え、合計でSLAになります。' }
      ]
    },
    'contact-centre': {
      facts: [
        ['IVR', 'IVR（自動音声応答）：発信者を振り分けたりセルフサービスで対応したりする電話メニュー'],
        ['ACD', 'ACD（自動着信呼分配）：着信をキューに入れ、空いているオペレーターにつなぐ'],
        ['AHT', '平均処理時間 = 通話 + 保留 + 後処理'],
        ['サービスレベル', '一定時間内に応答した着信の割合。例：80/20 = 20秒以内に80%'],
        ['Erlang C', 'サービスレベルを満たすために必要なオペレーター数を見積もる待ち行列の公式'],
        ['FCR', '一次解決率（FCR）：顧客が再度連絡しなくても解決できた問い合わせ']
      ],
      pitfalls: [
        '階層の深いIVRメニュー：発信者は0を押すか電話を切ってしまいます。',
        '平均処理時間だけを目標にすると、一次解決率と満足度が下がります。',
        '一日の平均に合わせて人員を配置し、最も忙しい30分を見落とすこと。',
        '放棄された着信を無視すること：そうした顧客は折り返し電話してくることが多く、負荷が増えます。'
      ],
      uses: [
        'ワークフォースマネジメントのツールで、30分ごとの着信数を予測し、シフト計画を作成します。',
        'キューで長く待たせる代わりに、コールバック（「折り返しお電話します」）を提供します。',
        'キューの長さとサービスレベルを表示するリアルタイムのウォールボード。'
      ],
      interview: [
        { q: '1時間に120件の着信、平均処理時間390秒。業務量はいくらですか？', a: '120 × 390 = 46,800秒 = 毎時13時間分の業務です。つまり最低13人のオペレーターが常にフル稼働で、素早く応答するにはさらに必要になります。アーランCでは80/20で約17人です。' },
        { q: '平均処理時間を下げると、かえって悪化することがあるのはなぜですか？', a: 'オペレーターが急いで問題を解決しないため、一次解決率が下がり、顧客が再度電話してきます。1件あたりは短くても、総業務量と顧客の手間は増えます。' }
      ]
    },
    'omnichannel': {
      facts: [
        ['マルチチャネル', '複数のチャネルをそれぞれ別々に運用し、履歴も分断される'],
        ['オムニチャネル', '全チャネルが1つのプラットフォーム、キュー、顧客履歴を共有する'],
        ['チャネルのエスカレーション', '同じやり取りを、文脈を失わずにチャットから通話へ移すこと'],
        ['オペレーター画面', '会話、CRMレコード、注文、ナレッジを1画面に表示'],
        ['ナレッジベース', 'オペレーターと顧客がよくある問題の解決に使う、承認済みの記事'],
        ['LINE', '日本で広く使われているメッセージアプリ。多くの企業が公式アカウントでサポートを提供している']
      ],
      pitfalls: [
        'チームが十分に対応できる速さを超えてチャネルを増やすこと。',
        '顧客を照合せずにチャネルをつなぐこと：チャットと電話の記録が結び付かないままになります。',
        '各チームが別々のナレッジを持つため、チャネルごとに回答が異なること。',
        '各チャネルの速さは測っても、問題が解決したかどうかは測らないこと。'
      ],
      uses: [
        '顧客がWebチャットで始め、チャットボットが会話履歴をオペレーターに渡し、オペレーターが折り返し電話します。',
        'ソーシャルメディア上の苦情を、メールと同じキューのチケットにします。',
        '日本の小売業者は配送に関する質問をLINEで受け付け、CRMレコードに記録します。'
      ],
      interview: [
        { q: 'マルチチャネルとオムニチャネルのサポートの違いは何ですか？', a: 'マルチチャネルは多くのチャネルを提供しますが、別々のサイロとして運用します。オムニチャネルはそれらをつなぎます。キューも顧客履歴も1つで、文脈がチャネル間で顧客に付いていきます。' },
        { q: 'チャットと電話を同じ顧客に結び付けるには何が必要ですか？', a: '各チャネルで顧客を識別する方法（ログイン、電話番号、メール、LINE ID）と、それを1つのCRMレコードに照合する仕組み、そしてすべてのやり取りをそのレコードに保存するプラットフォームです。' }
      ]
    }
  });
})();
