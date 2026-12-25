/* Logistics & Warehousing track: Real world lessons (level 'pro'): the last mile, Japan's 2024 logistics
 * problem, and a client case rescuing a late-shipping DC.
 * Stage is 800 x 450 px. Notes panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Japan rules and estimates are stated as of 2026 in general terms: general education, not legal advice.
 * People, companies and figures are fictional examples. CSS: realworld.css (every class and id starts with lgp-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lgp-li' + (c ? ' lgp-' + c : '') + '">' + h + '</div>'; };
  var hhmm = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; };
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
  /* one lesson's stage kit: every id is lgp-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lgp-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lgp-moral hidden' }); },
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

  /* ======================= 10. The last mile ======================= */
  var N10 = notes('lg-last-mile', [
    ['h', '# ラストマイル'],
    ['cost', 'バン 1 台とドライバーのコストは毎日ほぼ同じ'],
    ['per', '1 個あたりコスト = 1 日のコスト ÷ 配達個数'],
    ['dense', '密度の高い地域：km あたりの個数が多く、1 個あたりのコストが低い'],
    ['b1', ''],
    ['h2', '# 配達の失敗'],
    ['fail', '不在 → 荷物は持ち帰られ、また持ち出される'],
    ['jp', '日本では再配達がよく知られた全国的な課題'],
    ['opt', '対策：時間指定、ロッカー、店舗受け取り、置き配'],
    ['b2', ''],
    ['h3', '# ロッカーと受け取り拠点'],
    ['lock', '多くの荷物を 1 回の立ち寄りで、不在なし'],
    ['after', '立ち寄りと不在が減る → 1 個あたりのコストが下がる'],
    ['trade', 'トレードオフ：盗難や天候のリスク、ロッカーの賃料、お客さまの選択'],
    ['b3', ''],
    ['take', '1 回で確実に届ける']
  ]);
  var L_DAY = 30000;                              /* example cost of one van + driver per day, ¥ */
  /* [area, parcels, failed first attempts] */
  var L_AREA = [['都市部', 150, 18, 'green'], ['郊外', 90, 9, 'amber'], ['地方', 50, 3, 'red']];
  var lPer = function (r) { return Math.round(L_DAY / (r[1] - r[2])); };
  var L_PER = L_AREA.map(lPer);
  var L_FAILPCT = Math.round(100 * L_AREA[0][2] / L_AREA[0][1]);
  var L_LOCK = 30, L_FAIL2 = 6, L_DEL2 = L_AREA[0][1] - L_FAIL2, L_PER2 = Math.round(L_DAY / L_DEL2);
  var L_STOPS = 110, L_STOPS2 = L_STOPS - 29 + 1;
  var L_PD = 6;                                   /* parcels per dot on the map */
  var L_DOTS = L_AREA[0][1] / L_PD, L_FD = L_AREA[0][2] / L_PD, L_LD = L_LOCK / L_PD, L_FD2 = L_FAIL2 / L_PD;
  if (L_PER.join() !== '227,370,638' || L_FAILPCT !== 12 || L_DEL2 !== 144 || L_PER2 !== 208 || L_STOPS2 !== 82 || L_DOTS !== 25 || L_FD !== 3 || L_LD !== 5 || L_FD2 !== 1) throw new Error('lg-last-mile: data drifted');
  var kl = kit('l');
  var lX = function (k) { return 40 + (k % 5) * 80; }, lY = function (k) { return 56 + Math.floor(k / 5) * 52; };
  var L_DOTK = []; for (var q = 0; q < L_DOTS; q++) L_DOTK.push('d' + q);
  var L_FAILK = [3, 11, 22], L_LOCKK = [0, 1, 5, 6, 10], L_FAIL2K = [22];
  var L_LOCKER = [180, 330];
  /* paint the 25 house dots: mode 'plain' | 'fail' | 'locker' | 'after' */
  var lDots = function (a, mode) {
    L_DOTK.forEach(function (key, k) {
      var t = 'blue';
      if (mode === 'fail' && L_FAILK.indexOf(k) >= 0) t = 'red';
      if ((mode === 'locker' || mode === 'after') && L_LOCKK.indexOf(k) >= 0) t = 'gray';
      if (mode === 'after' && L_FAIL2K.indexOf(k) >= 0) t = 'red';
      kl.tone(a, key, t);
    });
  };
  S.push({
    level: 'pro', id: 'lg-last-mile', title: 'ラストマイル：密度、不在、ロッカー', pillar: 'ラストマイル', file: 'last-mile.md',
    tag: 'ラストマイルは 1 個あたりのコストが最も高く、<b>密度</b>と<b>初回配達</b>が価格を決めます。',
    code: N10.code,
    html: kl.box('area', 20, 40, '', { w: 440, h: 340, cls: 'lgp-zone gray' }) +
      L_DOTK.map(function (key, k) { return kl.box(key, lX(k), lY(k), '🏠', { w: 34, h: 34, cls: 'lgp-dot blue' }); }).join('') +
      kl.box('van', 340, 336, '🚐 バン', { w: 90, h: 32, cls: 'lgp-tok amber' }) +
      kl.box('lk', L_LOCKER[0], L_LOCKER[1], '<b>ロッカー</b>', { w: 110, h: 36, cls: 'lgp-node purple' }) +
      kl.box('key', 30, 388, '家 1 軒 = ' + L_PD + ' 個 · ' + L_AREA[0][0] + ' ルート： ' + L_AREA[0][1] + ' 個', { w: 420, cls: 'lgp-ax' }) +
      kl.box('dc', 480, 48, hd('バン 1 台の 1 日') + '<div class="lgp-big">' + yen(L_DAY) + '</div>' + li('ドライバー、バン、燃料、保険：1 日のコストの<b>例</b>') + li('1 個あたりコスト = ' + yen(L_DAY) + ' ÷ 配達個数'), { w: 300, cls: 'card blue lgp-card' }) +
      kl.box('bh', 480, 48, '配達 1 個あたりのコスト', { w: 300, cls: 'lgp-cap' }) +
      L_AREA.map(function (r, k) {
        return kl.box('bl' + k, 480, 80 + k * 62, r[0] + '<br><small>' + (r[1] - r[2]) + ' 個配達</small>', { w: 90, h: 46, cls: 'lgp-blab' }) +
          kl.box('bb' + k, 580, 80 + k * 62, '<span>' + yen(L_PER[k]) + '</span>', { w: Math.round(L_PER[k] / 3.4), h: 46, cls: 'lgp-bar ' + r[3] });
      }).join('') +
      kl.box('ft', 480, 48, hd('初回配達の失敗') + '<div class="lgp-big">' + L_AREA[0][2] + ' 個</div>' + li(L_FAILPCT + '%（都市部ルート）：不在') + li('それぞれ翌日に<b>また</b>持ち出され、バンの枠をもう 1 つ使う', 'bad'), { w: 300, cls: 'card red lgp-card' }) +
      kl.box('jp', 480, 48, hd('日本：再配達') + li('よく知られた全国的な課題：ドライバーの時間と CO₂ のむだ') + li('政府も削減の呼びかけを行っている') + li('対策：<b>時間指定</b>、<b>宅配ボックス</b>、<b>店舗受け取り</b>、<b>置き配</b>'), { w: 300, cls: 'card amber lgp-card' }) +
      kl.box('lt', 480, 48, hd('ロッカー') + li('<b>' + L_LOCK + ' 個</b>を 1 回の立ち寄りで') + li('お客さまが好きなときに受け取る：不在なし', 'ok'), { w: 300, cls: 'card purple lgp-card' }) +
      kl.box('af', 480, 48, hd('都市部ルート、改善後') +
        '<div class="field"><i>立ち寄り</i><b>' + L_STOPS + ' → ' + L_STOPS2 + '</b></div><div class="field"><i>不在</i><b>' + L_AREA[0][2] + ' → ' + L_FAIL2 + '</b></div>' +
        '<div class="field"><i>配達</i><b>' + (L_AREA[0][1] - L_AREA[0][2]) + ' → ' + L_DEL2 + '</b></div><div class="field"><i>1 個あたりコスト</i><b>' + yen(L_PER[0]) + ' → ' + yen(L_PER2) + '</b></div>', { w: 300, cls: 'card green lgp-card' }) +
      kl.box('tr', 480, 48, hd('トレードオフ') + li('置き配：盗難や雨のリスク。写真と明確なルールが必要') + li('ロッカー：賃料とスペース。歩きたがらないお客さまもいる') + li('時間指定：枠が狭いとルートの効率が落ちる') + li('到着予定の通知はどの方法にも効く', 'ok'), { w: 300, cls: 'card gray lgp-card' }) +
      kl.moral('1 回で確実に届ける'),
    steps: [
      { line: N10.at('h', 'cost'), say: 'バンとドライバー 1 組のコストは毎日ほぼ同じです：ここでは例として <b>' + yen(L_DAY) + '</b>.', run: function (a) {
        kl.paint(a, 'area van key dc ' + L_DOTK.join(' ')); lDots(a, 'plain'); a.move(kl.id('van'), 340, 336);
      }, wait: 3400 },
      { line: N10.at('per'), say: 'だから<b>1 個あたりのコスト</b>は、その日に何個配達できるかで決まります。都市部ルートの配達数は ' + (L_AREA[0][1] - L_AREA[0][2]) + ': <b>' + yen(L_PER[0]) + '</b>（1 個あたり）。', run: function (a) {
        kl.paint(a, 'area van key dc ' + L_DOTK.join(' ')); lDots(a, 'plain');
        a.move(kl.id('van'), 340, 336); a.later(300, function () { a.move(kl.id('van'), 40, 336); });
      }, wait: 3800 },
      { line: N10.at('dense'), say: '<b>密度</b>が価格を決めます：同じ 1 日のコストを少ない個数で割ると、地方では 1 個あたり <b>' + yen(L_PER[2]) + '</b> になります。', run: function (a) {
        kl.paint(a, 'area van key bh bl0 bl1 bl2 bb0 bb1 bb2 ' + L_DOTK.join(' ')); lDots(a, 'plain'); a.move(kl.id('van'), 40, 336);
      }, wait: 3800 },
      { line: N10.at('h2', 'fail'), say: '<b>' + L_AREA[0][2] + ' 個</b>（' + L_FAILPCT + '%）が不在で届きません。それぞれ翌日にまた持ち出され、バンの枠をもう 1 つ使います。', run: function (a) {
        kl.paint(a, 'area van key ft ' + L_DOTK.join(' ')); lDots(a, 'fail'); a.move(kl.id('van'), 40, 336);
        L_FAILK.forEach(function (k) { a.flash(kl.id('d' + k)); });
      }, wait: 3800 },
      { line: N10.at('jp', 'opt'), say: '日本では<b>再配達</b>が全国的な課題です。時間指定、ロッカー、店舗受け取り、<b>置き配</b>がどれも役立ちます。', run: function (a) {
        kl.paint(a, 'area van key jp ' + L_DOTK.join(' ')); lDots(a, 'fail'); a.move(kl.id('van'), 40, 336);
      }, wait: 4000 },
      { line: N10.at('h3', 'lock'), say: '<b>ロッカー</b>は ' + L_LOCK + ' 個を 1 回の立ち寄りで受け入れ、お客さまは好きなときに受け取ります：不在はありません。', run: function (a) {
        kl.paint(a, 'area van key lk lt ' + L_DOTK.join(' ')); lDots(a, 'locker'); a.move(kl.id('van'), 40, 336);
        L_LOCKK.forEach(function (k, n) { a.later(120 * n, function () { a.send(kl.id('d' + k), kl.id('lk'), '📦'); }); });
      }, wait: 3800 },
      { line: N10.at('after'), say: 'ロッカー、時間指定、到着予定の通知のあと：不在は ' + L_AREA[0][2] + ' → <b>' + L_FAIL2 + '</b>、1 個あたりのコストは ' + yen(L_PER[0]) + ' → <b>' + yen(L_PER2) + '</b>.', run: function (a) {
        kl.paint(a, 'area van key lk af ' + L_DOTK.join(' ')); lDots(a, 'after'); a.move(kl.id('van'), 40, 336);
      }, wait: 4000 },
      { line: N10.at('trade'), say: 'どの対策にも<b>トレードオフ</b>があります：置き配には盗難と雨、ロッカーには賃料、狭い時間指定には効率の低下。', run: function (a) {
        kl.paint(a, 'area van key lk tr ' + L_DOTK.join(' ')); lDots(a, 'after'); a.move(kl.id('van'), 40, 336);
      }, wait: 3800 },
      { line: N10.at('take'), say: 'いちばん安い配達は、<b>1 回目で</b>成功する配達です。', run: function (a) {
        kl.paint(a, 'area van key lk af moral ' + L_DOTK.join(' ')); lDots(a, 'after'); a.move(kl.id('van'), 40, 336);
      }, wait: 3400 }
    ]
  });

  /* ======================= 11. Japan's 2024 logistics problem ======================= */
  var N11 = notes('lg-japan-2024', [
    ['h', '# 日本の「2024 年問題」（2026 年時点）'],
    ['cap', '2024 年 4 月から：トラックドライバーの時間外労働は年 960 時間が上限'],
    ['gen', '（ほとんどの他の労働者：同じ改革で年 720 時間）'],
    ['std', 'ドライバーの労働時間の基準（改善基準告示）も厳しくなった'],
    ['gap', '政府の試算：何もしなければ輸送力は 2024 年に約 14%、2030 年に約 34% 不足'],
    ['b1', ''],
    ['h2', '# 1 人のドライバー、東京 → 大阪（約 500 km）'],
    ['wait', '荷主のバースでの荷待ちが時間を奪う'],
    ['fix', 'バース予約とパレットで荷待ちと手積みを減らす'],
    ['relay', '中継輸送：中間でトレーラーを交換し、2 人とも家へ帰る'],
    ['b2', ''],
    ['h3', '# その他の対応'],
    ['modal', '鉄道・船へのモーダルシフト、共同配送、適正な運賃'],
    ['law', '改正物流法：荷主と運送会社に効率化の義務'],
    ['clo', '大手の荷主は物流統括管理者を選任（2025〜2026 年に段階的に施行）'],
    ['b3', ''],
    ['note', '一般的な学習用の情報であり、法的助言ではありません'],
    ['take', '荷待ち時間は失われた輸送力：荷主も解決の一部']
  ]);
  var J_OT = [['ほとんどの労働者', 720, 'gray'], ['トラックドライバー', 960, 'amber']];
  var J_GAP = [['2024', 14], ['2030', 34]];
  /* one-way day, hours: [label, hours, tone] */
  var J_KM = 500, J_KMH = 62.5, J_DRIVE = J_KM / J_KMH;
  var J_OLD = [['点検', 0.5, 'gray'], ['荷待ち', 2, 'red'], ['手積み', 1, 'amber'], ['運転', J_DRIVE, 'blue'], ['休憩', 1, 'gray'], ['荷降ろし', 1, 'amber'], ['点検', 0.5, 'gray']];
  var J_NEW = [['点検', 0.5, 'gray'], ['荷待ち', 0.5, 'red'], ['パレット', 0.5, 'amber'], ['運転', J_DRIVE, 'blue'], ['休憩', 1, 'gray'], ['パレット', 0.5, 'amber'], ['点検', 0.5, 'gray']];
  var J_RELAY = [['点検', 0.5, 'gray'], ['積込', 0.5, 'amber'], ['運転', J_DRIVE / 2, 'blue'], ['交換', 1, 'purple'], ['帰路', J_DRIVE / 2, 'blue'], ['荷降ろし', 0.5, 'amber'], ['点検', 0.5, 'gray']];
  var J_DAYMAX = 13;                              /* basic daily limit on restraint time, hours */
  var jSum = function (r) { return sum(r.map(function (x) { return x[1]; })); };
  var J_T = [jSum(J_OLD), jSum(J_NEW), jSum(J_RELAY)];
  if (J_DRIVE !== 8 || J_T[0] !== 14 || J_T[1] !== 11.5 || J_T[2] !== 11 || J_OT[1][1] - J_OT[0][1] !== 240) throw new Error('lg-japan-2024: data drifted');
  var kj = kit('j');
  var J_HPX = 50, J_X0 = 30;
  var jBars = function (pre, y, rows) {
    var x = J_X0, out = '';
    rows.forEach(function (r, k) {
      out += kj.box(pre + k, x, y, r[1] >= 1 ? r[0] + '<br>' + r[1] + ' h' : '', { w: r[1] * J_HPX - 2, h: 46, cls: 'lgp-seg ' + r[2] });
      x += r[1] * J_HPX;
    });
    return out;
  };
  var jk = function (pre, n) { var o = []; for (var k = 0; k < n; k++) o.push(pre + k); return o.join(' '); };
  var J_MAP = 'tok osk line';
  S.push({
    level: 'pro', id: 'lg-japan-2024', title: '日本の物流 2024 年問題', pillar: '日本市場', file: 'japan-2024.md',
    tag: '2024 年 4 月からトラックドライバーの労働時間に上限がつき、<b>荷待ち時間、中継輸送、荷主</b>がモノが動き続けるかを左右します。',
    code: N11.code,
    html: svg(kj.wire('rd', 'M 110 80 L 690 80', { cls: 'lgp-thick', marker: 'none' })) +
      kj.box('tok', 20, 58, '<b>東京</b>', { w: 90, h: 44, cls: 'lgp-node blue' }) +
      kj.box('osk', 690, 58, '<b>大阪</b>', { w: 90, h: 44, cls: 'lgp-node blue' }) +
      kj.box('line', 300, 32, '~' + J_KM + ' km（高速道路）', { w: 200, cls: 'lgp-ax lgp-c' }) +
      kj.box('mid', 355, 58, '<b>中継</b>', { w: 90, h: 44, cls: 'lgp-node purple' }) +
      kj.box('t1', 112, 64, '🚛', { w: 44, h: 32, cls: 'lgp-tok amber' }) +
      kj.box('t2', 644, 64, '🚛', { w: 44, h: 32, cls: 'lgp-tok green' }) +
      kj.box('oth', 30, 140, '', { w: 740, cls: 'lgp-cap' }) +
      J_OT.map(function (r, k) {
        return kj.box('ol' + k, 30, 180 + k * 64, r[0], { w: 130, h: 48, cls: 'lgp-blab' }) +
          kj.box('ob' + k, 170, 180 + k * 64, '<span>' + r[1] + ' h</span>', { w: Math.round(r[1] * 0.6), h: 48, cls: 'lgp-bar ' + r[2] });
      }).join('') +
      kj.box('std', 30, 140, hd('トラックドライバーの労働時間の基準（2024 年 4 月から）') +
        li('拘束時間（勤務中で休憩を含む）：原則<b>年 3,300 時間</b>') +
        li('1 日：基本は<b>13 時間</b>以内、場合により最大 15 時間') +
        li('勤務間の休息：<b>11 時間</b>以上を基本とし、<b>9 時間</b>を下回らない') +
        li('運転：4 時間以内ごとに 30 分の休憩'), { w: 740, cls: 'card blue lgp-card' }) +
      J_GAP.map(function (g, k) {
        return kj.box('gl' + k, 30, 180 + k * 64, g[0], { w: 80, h: 48, cls: 'lgp-blab' }) +
          kj.box('gb' + k, 120, 180 + k * 64, '<span>−' + g[1] + '%</span>', { w: g[1] * 12, h: 48, cls: 'lgp-bar red' });
      }).join('') +
      kj.box('gt', 30, 320, '何もしない場合のトラック輸送力不足の推計（政府の試算）', { w: 740, cls: 'lgp-tag red' }) +
      jBars('o', 190, J_OLD) + jBars('n', 190, J_NEW) + jBars('r', 190, J_RELAY) +
      kj.box('lim', J_X0 + J_DAYMAX * J_HPX - 1, 150, '', { w: 4, h: 130, cls: 'lgp-bar red', style: 'padding:0' }) +
      kj.box('liml', J_X0 + J_DAYMAX * J_HPX - 70, 284, J_DAYMAX + ' 時間：1 日の基本上限', { w: 140, cls: 'lgp-ax lgp-c' }) +
      kj.box('tt', 30, 316, '', { w: 740, cls: 'lgp-tag gray' }) +
      kj.box('resp', 30, 140, hd('その他の対応') + li('<b>モーダルシフト</b>：長距離区間を鉄道や内航船で') + li('<b>共同配送</b>：荷の少ないルートで競合どうしがトラックを共有') + li('荷待ちや荷役の作業にも支払う<b>適正な運賃</b>'), { w: 360, cls: 'card green lgp-card' }) +
      kj.box('law', 410, 140, hd('法律（2026 年時点）') + li('改正物流法（物流効率化法、2024 年）は<b>荷主と運送会社</b>に効率化の義務を課す') + li('大手の荷主は<b>物流統括管理者</b>を選任する（2025〜2026 年に段階的に施行）') + li('一般的な学習用の情報であり、法的助言ではありません'), { w: 360, cls: 'card purple lgp-card' }) +
      kj.moral('荷待ち時間は失われた輸送力'),
    steps: [
      { line: N11.at('h', 'cap'), say: '<b>2024 年 4 月</b>から、働き方改革の時間外労働の上限がトラックドライバーにも適用されました：<b>年 960 時間</b>。', run: function (a) {
        kj.paint(a, J_MAP + ' oth ol1 ob1'); kj.wires(a, 'rd'); a.text(kj.id('oth'), '年間の時間外労働の上限（2024 年 4 月から）');
        a.move(kj.id('t1'), 112, 64);
      }, wait: 4000 },
      { line: N11.at('gen'), say: 'ほとんどの他の労働者には、それ以前から<b>720 時間</b>の上限がありました。ドライバーには高めの上限と 5 年の猶予が与えられました。', run: function (a) {
        kj.paint(a, J_MAP + ' oth ol0 ob0 ol1 ob1'); kj.wires(a, 'rd'); a.text(kj.id('oth'), '年間の時間外労働の上限（2024 年 4 月から）');
      }, wait: 3800 },
      { line: N11.at('std'), say: '同時に、ドライバーの<b>労働時間の基準</b>（改善基準告示）も厳しくなりました：年間、1 日、休息の上限です。', run: function (a) {
        kj.paint(a, J_MAP + ' std'); kj.wires(a, 'rd');
      }, wait: 4400 },
      { line: N11.at('gap'), say: '政府の試算では、何も対策をしなければトラック輸送力は <b>2024 年に約 14%</b>、<b>2030 年に約 34%</b> 不足するとされました。', run: function (a) {
        kj.paint(a, J_MAP + ' gl0 gb0 gl1 gb1 gt'); kj.wires(a, 'rd');
      }, wait: 4200 },
      { line: N11.at('h2', 'wait'), say: '架空の片道 1 日、東京から大阪：<b>2 時間の荷待ち</b>と手積みで、1 日は <b>' + J_T[0] + ' 時間</b>になり、基本の 13 時間を超えます。', run: function (a) {
        kj.paint(a, J_MAP + ' t1 lim liml tt ' + jk('o', J_OLD.length)); kj.wires(a, 'rd');
        a.text(kj.id('tt'), '1 人のドライバー、片道：拘束 <b>' + J_T[0] + ' 時間</b>、今日は家に帰れない'); kj.tone(a, 'tt', 'red');
        a.move(kj.id('t1'), 112, 64); a.later(300, function () { a.move(kj.id('t1'), 644, 64); });
      }, wait: 4400 },
      { line: N11.at('fix'), say: 'バース予約で荷待ちは 30 分になり、<b>パレット</b>で手積みがなくなります：<b>' + J_T[1] + ' 時間</b>。その多くは荷主が左右できます。', run: function (a) {
        kj.paint(a, J_MAP + ' t1 lim liml tt ' + jk('n', J_NEW.length)); kj.wires(a, 'rd');
        a.text(kj.id('tt'), '予約とパレットで同じ便を運ぶと：<b>' + J_T[1] + ' h</b>'); kj.tone(a, 'tt', 'amber');
        a.move(kj.id('t1'), 644, 64);
      }, wait: 4200 },
      { line: N11.at('relay'), say: '<b>中継輸送</b>：東京と大阪のドライバーが中間で会い、トレーラーを交換して家へ帰ります。それぞれ 1 日 <b>' + J_T[2] + ' 時間</b>です。', run: function (a) {
        kj.paint(a, J_MAP + ' mid t1 t2 lim liml tt ' + jk('r', J_RELAY.length)); kj.wires(a, 'rd');
        a.text(kj.id('tt'), '中継：各ドライバー <b>' + J_T[2] + ' 時間</b>、毎晩帰宅'); kj.tone(a, 'tt', 'green');
        a.move(kj.id('t1'), 112, 64); a.move(kj.id('t2'), 644, 64);
        a.later(300, function () { a.move(kj.id('t1'), 306, 64); a.move(kj.id('t2'), 450, 64); });
      }, wait: 4600 },
      { line: N11.at('h3', 'modal', 'law', 'clo'), say: 'その他の対応：<b>モーダルシフト</b>、共同配送、適正な運賃。改正された法律は、運送会社だけでなく<b>荷主</b>にも義務を課しています。', run: function (a) {
        kj.paint(a, J_MAP + ' mid t1 t2 resp law'); kj.wires(a, 'rd'); a.move(kj.id('t1'), 306, 64); a.move(kj.id('t2'), 450, 64);
      }, wait: 4600 },
      { line: N11.at('note', 'take'), say: '日本でのどんなプロジェクトにも通じる教訓：ドライバーの時間は貴重なので、<b>荷待ち時間は失われた輸送力</b>であり、荷主も解決の一部です。', run: function (a) {
        kj.paint(a, J_MAP + ' mid t1 t2 resp law moral'); kj.wires(a, 'rd'); a.move(kj.id('t1'), 306, 64); a.move(kj.id('t2'), 450, 64);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Client case: rescuing a late-shipping DC ======================= */
  var N12 = notes('lg-client-case', [
    ['h', '# 顧客：Kumo Mart（架空）、千葉の DC'],
    ['brief', '1 日 6,000 件のネット注文、運送会社の締めは 15:00'],
    ['goal', '定時出荷は 88% のみ。年末ピーク前に 98% が目標'],
    ['b1', ''],
    ['h2', '# データで診断する'],
    ['curve', '注文は山なりに届くのに、人員は 1 日中一定'],
    ['backlog', '残りは 09:00 から増え、15:00 になっても残っている'],
    ['slot', 'よく動く品目が梱包場から遠い：生産性は 85 行/時どまり'],
    ['b2', ''],
    ['h3', '# 3 つのフェーズで計画'],
    ['plan', '1 人員を曲線に合わせる · 2 A 品目を再配置 · 3 バースの計画'],
    ['result', '結果：少ない作業時間で定時 98%'],
    ['b3', ''],
    ['h4', '# 引き継ぎ'],
    ['hand', 'ピーク前に変更を凍結、標準作業手順書、週次 KPI レビュー'],
    ['take', '測り、原因を 1 つずつ直し、仕組みを残す']
  ]);
  var K_HR = ['07', '08', '09', '10', '11', '12', '13', '14'];
  var K_ARR = [300, 600, 900, 1100, 1100, 900, 700, 400];
  var K_CAP1 = [730, 730, 730, 730, 730, 730, 730, 730];
  var K_CAP2 = [450, 650, 850, 1000, 1000, 850, 700, 580];
  var kSim = function (cap) { var b = 0; return K_ARR.map(function (x, k) { b += x; b -= Math.min(b, cap[k]); return b; }); };
  var K_B1 = kSim(K_CAP1), K_B2 = kSim(K_CAP2);
  var K_ORD = sum(K_ARR), K_LATE1 = K_B1[7], K_LATE2 = K_B2[7];
  var K_OT1 = (100 * (K_ORD - K_LATE1) / K_ORD).toFixed(1), K_OT2 = (100 * (K_ORD - K_LATE2) / K_ORD).toFixed(1);
  var K_LPO = 3, K_RATE = [85, 110], K_WAGE = 2000;
  var K_HRS = [sum(K_CAP1) * K_LPO / K_RATE[0], sum(K_CAP2) * K_LPO / K_RATE[1]];
  var K_CPO = K_HRS.map(function (h) { return (h * K_WAGE / K_ORD).toFixed(1); });
  if (K_ORD !== 6000 || K_LATE1 !== 720 || K_LATE2 !== 120 || K_OT1 !== '88.0' || K_OT2 !== '98.0' || K_HRS[0].toFixed(1) !== '206.1' || K_HRS[1].toFixed(1) !== '165.8' ||
    K_CPO.join() !== '68.7,55.3') throw new Error('lg-client-case: data drifted');
  var kc = kit('c');
  var K_SC = 0.2, K_BASE = 340;
  var kBar = function (pre, k, v, dx, tone) {
    var h = Math.round(v * K_SC);
    return kc.box(pre + k, 40 + k * 52 + dx, K_BASE - h, '', { w: 20, h: h, cls: 'lgp-bar ' + tone });
  };
  /* bars that change height between steps: set height and top for each */
  var kSet = function (a, pre, vals) {
    vals.forEach(function (v, k) { var h = Math.round(v * K_SC); a.css(kc.id(pre + k), 'height', h + 'px'); a.move(kc.id(pre + k), 40 + k * 52 + 22, K_BASE - h); });
  };
  var K_AX = K_HR.map(function (h, k) { return 'x' + k; }).join(' ');
  var K_A = jkC('a'), K_C = jkC('p'), K_BL = jkC('b');
  function jkC(pre) { return K_HR.map(function (h, k) { return pre + k; }).join(' '); }
  S.push({
    level: 'pro', id: 'lg-client-case', title: '顧客事例：出荷が遅れる DC を立て直す', pillar: '顧客プロジェクト', file: 'client-case.md',
    tag: 'コンサルタントの進め方：問題を<b>測り</b>、データから原因を見つけ、<b>フェーズ</b>に分けて直し、仕組みを引き継ぎます。',
    code: N12.code,
    html: kc.box('brief', 30, 50, hd('概要 · Kumo Mart、千葉 DC') +
        '<div class="field"><i>1 日の注文</i><b>' + num(K_ORD) + '</b></div><div class="field"><i>運送会社の締め</i><b>15:00</b></div>' +
        '<div class="field"><i>定時出荷</i><b>' + K_OT1 + '%</b></div><div class="field"><i>ピーク前の目標</i><b>98%</b></div>' +
        li('依頼：「年末ピーク前、10 週間で直してほしい」'), { w: 380, cls: 'card blue lgp-card' }) +
      kc.box('ch', 30, 44, '', { w: 430, cls: 'lgp-cap' }) +
      K_HR.map(function (h, k) {
        return kBar('a', k, K_ARR[k], 0, 'blue') + kBar('p', k, K_CAP1[k], 22, 'green') + kBar('b', k, K_B1[k], 0, 'red') +
          kc.box('x' + k, 30 + k * 52, K_BASE + 6, h + ':00', { w: 62, cls: 'lgp-ax lgp-c' });
      }).join('') +
      kc.box('leg', 30, 376, '', { w: 430, cls: 'lgp-ax' }) +
      kc.box('late', 480, 60, '', { w: 300, cls: 'card red lgp-card' }) +
      kc.box('slot', 480, 60, hd('原因 2 · スロッティング') + li('売れ筋が奥の通路に保管されている') + li('ピッキング時間の約 3 分の 2 が歩行') + li('生産性はわずか <b>' + K_RATE[0] + ' 行/時</b>', 'bad'), { w: 300, cls: 'card amber lgp-card' }) +
      kc.box('dock', 480, 60, hd('原因 3 · バース') + li('運送会社の集荷は 15:00 の 1 回だけ') + li('積み込みの開始が遅く、トラックが門で待つ') + li('遅れた注文に次のチャンスがない', 'bad'), { w: 300, cls: 'card amber lgp-card' }) +
      kc.box('plan', 480, 50, hd('計画 · 10 週間') + li('<b>1〜3 週目</b>：出勤時刻をずらして注文の曲線に合わせ、第 1 ウェーブを 07:00 に') + li('<b>4〜7 週目</b>：ABC で再配置し、A 品目を梱包場の隣へ') + li('<b>8〜10 週目</b>：バース予約。遅い注文用に 16:30 の 2 回目の集荷') + li('その後、ピークに向けて変更を<b>凍結</b>'), { w: 300, cls: 'card purple lgp-card' }) +
      kc.box('res', 480, 50, hd('10 週間後') +
        '<div class="field"><i>定時率</i><b>' + K_OT1 + '% → ' + K_OT2 + '%</b></div><div class="field"><i>1 日の遅れ注文</i><b>' + K_LATE1 + ' → ' + K_LATE2 + '</b></div>' +
        '<div class="field"><i>生産性（行/時）</i><b>' + K_RATE[0] + ' → ' + K_RATE[1] + '</b></div><div class="field"><i>1 日のピッカー作業時間</i><b>' + K_HRS[0].toFixed(1) + ' → ' + K_HRS[1].toFixed(1) + '</b></div>' +
        '<div class="field"><i>注文あたりピッキングコスト</i><b>¥' + K_CPO[0] + ' → ¥' + K_CPO[1] + '</b></div>', { w: 300, cls: 'card green lgp-card' }) +
      kc.box('hand', 480, 50, hd('引き継ぎ') + li('<b>リスク</b>：ピークの物量、臨時スタッフ、現場の変化疲れ') + li('班長を巻き込み、朝礼で変更を説明する') + li('標準作業手順書、KPI ダッシュボード、現場が自分で回す<b>週次レビュー</b>を残す', 'ok'), { w: 300, cls: 'card gray lgp-card' }) +
      kc.moral('測り、原因を 1 つずつ直し、仕組みを残す'),
    steps: [
      { line: N12.at('h', 'brief', 'goal'), say: 'Kumo Mart の DC が 15:00 の締めまでに出荷できるのは <b>' + K_OT1 + '%</b>（1 日 ' + num(K_ORD) + ' 件の注文のうち）だけです。目標はピーク前に <b>98%</b>。', run: function (a) {
        kc.paint(a, 'brief');
      }, wait: 4000 },
      { line: N12.at('h2', 'curve'), say: 'まずデータです。注文は<b>山なり</b>（青）に届き 10〜11 時がピークですが、ピッキングの処理能力は 1 日中<b>一定</b>（緑）です。', run: function (a) {
        kc.paint(a, 'ch leg ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP1);
        a.text(kc.id('ch'), '時間帯別の注文：到着（青）と処理能力（緑）'); a.text(kc.id('leg'), '処理能力 ' + K_CAP1[0] + ' 件/時（全時間帯）');
      }, wait: 4200 },
      { line: N12.at('backlog'), say: 'そのため 09:00 から<b>残り</b>（赤）が増えます。15:00 になっても <b>' + K_LATE1 + ' 件</b>が待っていて、トラックに間に合いません。', run: function (a) {
        kc.paint(a, 'ch leg late ' + K_AX + ' ' + K_BL + ' ' + K_C); kSet(a, 'p', K_CAP1); kSet(a, 'b', K_B1); kc.tone(a, 'late', 'red');
        K_B1.forEach(function (v, k) { a.move(kc.id('b' + k), 40 + k * 52, K_BASE - Math.round(v * K_SC)); });
        a.text(kc.id('ch'), '各時間帯の終わりの残り（赤）'); a.text(kc.id('leg'), '処理能力 ' + K_CAP1[0] + ' 件/時（全時間帯）');
        a.text(kc.id('late'), hd('原因 1 · 人員配置') + li('15:00 の残り：<b>' + K_LATE1 + '</b> 件', 'bad') + li('定時率 = (' + num(K_ORD) + ' − ' + K_LATE1 + ') ÷ ' + num(K_ORD) + ' = <b>' + K_OT1 + '%</b>'));
      }, wait: 4400 },
      { line: N12.at('slot'), say: '2 つ目の原因：売れ筋が奥の通路にあります。歩行が大半を占め、生産性はわずか <b>' + K_RATE[0] + '</b> 行/時です。', run: function (a) {
        kc.paint(a, 'ch leg slot ' + K_AX + ' ' + K_BL + ' ' + K_C); kSet(a, 'p', K_CAP1); kSet(a, 'b', K_B1);
        K_B1.forEach(function (v, k) { a.move(kc.id('b' + k), 40 + k * 52, K_BASE - Math.round(v * K_SC)); });
        a.text(kc.id('ch'), '各時間帯の終わりの残り（赤）'); a.text(kc.id('leg'), '処理能力 ' + K_CAP1[0] + ' 件/時（全時間帯）');
      }, wait: 4000 },
      { line: N12.at('slot'), say: '3 つ目の原因：<b>運送会社の集荷が 1 回</b>しかなく、積み込みの開始も遅いので、ラッシュの後の注文には次のチャンスがありません。', run: function (a) {
        kc.paint(a, 'ch leg dock ' + K_AX + ' ' + K_BL + ' ' + K_C); kSet(a, 'p', K_CAP1); kSet(a, 'b', K_B1);
        K_B1.forEach(function (v, k) { a.move(kc.id('b' + k), 40 + k * 52, K_BASE - Math.round(v * K_SC)); });
        a.text(kc.id('ch'), '各時間帯の終わりの残り（赤）'); a.text(kc.id('leg'), '処理能力 ' + K_CAP1[0] + ' 件/時（全時間帯）');
      }, wait: 4000 },
      { line: N12.at('h3', 'plan'), say: '計画は<b>3 つのフェーズ</b>で、それぞれ原因 1 つずつ。次へ進む前に、変化を一つずつ測れます。', run: function (a) {
        kc.paint(a, 'ch leg plan ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP1);
        a.text(kc.id('ch'), '時間帯別の注文：到着（青）と処理能力（緑）'); a.text(kc.id('leg'), '処理能力 ' + K_CAP1[0] + ' 件/時（全時間帯）');
      }, wait: 4200 },
      { line: N12.at('result'), say: '処理能力が<b>曲線に沿う</b>ようになりました。15:00 の残りは ' + K_LATE1 + ' → <b>' + K_LATE2 + '</b>: <b>' + K_OT2 + '%</b> が定時です。', run: function (a) {
        kc.paint(a, 'ch leg ' + K_AX + ' ' + K_A + ' ' + K_C + ' late'); kSet(a, 'p', K_CAP2);
        a.text(kc.id('ch'), '時間帯別の注文：到着（青）と新しい処理能力（緑）'); a.text(kc.id('leg'), '人数は同じ、出勤時刻を変更：処理能力が注文に沿う');
        a.text(kc.id('late'), hd('フェーズ 1 の結果') + li('15:00 の残り：<b>' + K_LATE2 + '</b> 件', 'ok') + li('定時率 = (' + num(K_ORD) + ' − ' + K_LATE2 + ') ÷ ' + num(K_ORD) + ' = <b>' + K_OT2 + '%</b>'));
        kc.tone(a, 'late', 'green');
      }, wait: 4400 },
      { line: N12.at('result'), say: '再配置で生産性は <b>' + K_RATE[1] + '</b> に上がり、ピッカーの作業時間は ' + K_HRS[0].toFixed(1) + ' → <b>' + K_HRS[1].toFixed(1) + '</b>（1 日あたり）に減ります。', run: function (a) {
        kc.paint(a, 'ch leg res ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP2); kc.tone(a, 'late', 'red');
        a.text(kc.id('ch'), '時間帯別の注文：到着（青）と新しい処理能力（緑）'); a.text(kc.id('leg'), '人数は同じ、出勤時刻を変更：処理能力が注文に沿う');
      }, wait: 4200 },
      { line: N12.at('h4', 'hand', 'take'), say: 'ピーク前に変更を<b>凍結</b>し、標準作業手順書と、現場チームが自分で回す週次 KPI レビューを引き継ぎます。', run: function (a) {
        kc.paint(a, 'ch leg hand moral ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP2); kc.tone(a, 'late', 'red');
        a.text(kc.id('ch'), '時間帯別の注文：到着（青）と新しい処理能力（緑）'); a.text(kc.id('leg'), '人数は同じ、出勤時刻を変更：処理能力が注文に沿う');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-last-mile': {
      facts: [
        ['ラストマイル（ラストワンマイル）', 'お客さまへの最後の配送区間。1 個あたりのコストが最も高いことが多い。'],
        ['配達密度', 'km あたりや時間あたりの個数・立ち寄り数。1 個あたりコストの最大の要因。'],
        ['初回配達率', '1 回目で配達できた荷物の割合。'],
        ['再配達', '不在のあとの 2 回目の配達。日本で長く続く社会的な課題。'],
        ['置き配', 'サインなしで、玄関や合意した場所に荷物を置くこと。']
      ],
      pitfalls: [
        '密度を考えずに、地域間で 1 個あたりのコストを比べる。',
        'とても狭い時間指定を無料で提供する：ルートが非効率になる。',
        '写真による証明や、盗難・破損のルールなしで置き配を始める。'
      ],
      uses: [
        'ネットショップの配送料を地域別に決める。',
        'ロッカーや受け取り拠点の設置場所を選ぶ。',
        '不在を減らすお客さま向け通知（到着予定、日時変更リンク）を設計する。'
      ],
      interview: [
        { q: '配達の失敗をどう減らしますか？', a: 'バンが出る前にお客さまに選択肢を渡します：時間指定、日時変更リンク、ロッカー、店舗受け取り、置き配。当日は到着予定を送ります。初回配達の成功率をエリアと方法ごとに測ります。' },
        { q: 'なぜラストマイルはそんなに高いのですか？', a: '1 回の立ち寄りで届けるのは 1 個か数個だけなので、ドライバーの時間、バン、玄関までの歩きを、ごくわずかな量で分け合うからです。不在があれば、立ち寄りがまるごと増えます。' }
      ]
    },
    'lg-japan-2024': {
      facts: [
        ['物流の2024年問題', '「2024 年問題」：2024 年 4 月にトラックドライバーへ時間外労働の上限が適用されたことによる、輸送力不足のリスク。'],
        ['時間外労働の上限', 'トラックドライバーは年 960 時間（同じ改革で、ほとんどの労働者は 720 時間）。'],
        ['改善基準告示', 'ドライバーの労働時間の基準：拘束時間、休息期間、運転時間。'],
        ['荷待ち', '積み込みや荷降ろしの前に、荷主や荷受人の敷地で待つこと。'],
        ['中継輸送', '中継輸送：ドライバーが中間地点で荷物やトレーラーを交換し、それぞれ家へ帰れるようにする。'],
        ['物流統括管理者', '改正法のもとで大手の荷主が選任しなければならない物流の責任者。']
      ],
      pitfalls: [
        '運送会社だけの問題として扱う：荷待ち時間や荷役作業は荷主が決めている。',
        '古い数字を最新として引用する：ルールや推計は変わるので、最新の公式情報を確認する。',
        '上限を破らないと成り立たない、1 人運転の長距離ルートを計画する。'
      ],
      uses: [
        '予約システムで荷主のバースの計画を作り直す。',
        '長距離路線の中継輸送やモーダルシフトの計画を作る。',
        '運賃やリードタイムが変わった理由を顧客に説明する。'
      ],
      interview: [
        { q: '日本の物流 2024 年問題とは何ですか？', a: '2024 年 4 月からトラックドライバーに時間外労働の上限（年 960 時間）が適用され、労働時間の基準も厳しくなりました。ドライバーは高齢化し減っているので、同じ荷物を運ぶにはより多くのドライバーかより効率的な働き方が必要になり、輸送力とリードタイムが危うくなっています。' },
        { q: '荷主に何ができますか？', a: 'バース予約で荷待ちを減らし、手積みの代わりにパレットを使い、早めに満載に近い単位で発注し、できる範囲で長めのリードタイムを受け入れ、中継輸送やモーダルシフトを支え、適正な運賃を払うことです。大手の荷主は物流統括管理者の選任も必要です。' }
      ]
    },
    'lg-client-case': {
      facts: [
        ['定時出荷率', '運送会社の締めまでに出荷した注文 ÷ その日に出荷すべき注文。'],
        ['受注特性', '1 日の中で注文がどう届くか、その大きさ。人員配置を左右する。'],
        ['人員計画', '一定のシフトではなく、見込まれる作業量の曲線に人員を合わせること。'],
        ['ピーク前の凍結', 'ピークの前の数週間とピーク中は、プロセスやシステムを変更しないこと。'],
        ['SOP（標準作業手順書）', '標準作業手順書：作業の決められたやり方。']
      ],
      pitfalls: [
        '原因を測る前に解決策（人を増やす、新しいシステム）から始める。',
        '全部を一度に変える：どの変化が効いたのか誰にも分からない。',
        '仕組みを残さずに去る：プロジェクトチームがいなくなると成果が薄れる。'
      ],
      uses: [
        '顧客向けに 3PL の改善プロジェクトを進める。',
        '拠点を年末のピークに備えさせる。',
        '運営委員会で改善前後の事例を発表する。'
      ],
      interview: [
        { q: 'ある DC が毎日締めに遅れます。どこから始めますか？', a: '時間帯ごとの注文の到着と処理能力を比べ、次にピッキングとバースで時間がどこに使われているかを見ます。最大の原因から直し、また測ります。' },
        { q: '日本の現場で改善を定着させるには？', a: '早めに班長を巻き込み、変更は一つずつ朝礼で説明し、現場チームとシンプルな手順書を作り、自分がいなくても現場で回せる週次 KPI レビューを引き継ぎます。' }
      ]
    }
  });
})();
