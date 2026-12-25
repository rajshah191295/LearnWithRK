/* Transportation & Railways track: Advanced lessons (level 'adv'): rules, safety management and a risk register,
 * signalling and capacity (fixed block vs CBTC), and predictive maintenance with train data.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at), so the Japanese
 * copy stays aligned. Every step paints its full end state (kit().paint), so a deep link matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; Japan rules are stated in general terms, as of 2026.
 * CSS: advanced.css (shared classes in core.css). */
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

  /* ======================= 1. Rules, safety and risk ======================= */
  var N1 = notes('rw-rules', [
    ['h', '# ルールを決めるのは誰か（日本）'],
    ['mlit', '国土交通省（MLIT）が鉄道事業法に基づき鉄道事業者を許可します'],
    ['fare', '運賃：国土交通省が上限を認可し、その範囲内の運賃は届出で設定します'],
    ['sms', '運輸安全マネジメント：経営トップが安全に責任を持ち、国土交通省が確認します'],
    ['jtsb', '運輸安全委員会（JTSB）は再発防止のために重大事故を調査し、責任追及はしません'],
    ['b1', ''],
    ['h2', '# リスク登録簿'],
    ['matrix', 'スコア = 発生可能性（1–5）× 影響度（1–5）'],
    ['top', '上位リスク：ホームからの転落 16、踏切事故 15'],
    ['ctrl', '対策：ホームドア、踏切の削減、地震センサー、ネットワーク分離'],
    ['resid', '合計スコアは対策後に 65 → 31。毎年見直します']
  ]);
  /* [label, likelihood, impact, likelihood after, impact after, control] */
  var K_R = [['ホームからの転落', 4, 4, 2, 4, 'ホームドア'], ['踏切事故', 3, 5, 1, 5, '踏切の廃止、障害物検知'],
    ['地震', 2, 5, 2, 3, '地震センサーで送電停止、高架橋の補強'], ['サイバー攻撃', 3, 4, 2, 3, 'ネットワーク分離、監視'],
    ['信号故障', 4, 3, 3, 2, '機器の二重化、予備部品']];
  var K_B = K_R.map(function (r) { return r[1] * r[2]; }), K_A = K_R.map(function (r) { return r[3] * r[4]; });
  var K_UP = 250, K_FARE = 230;                    /* example approved upper limit and charged fare, ¥ */
  if (sum(K_B) !== 65 || sum(K_A) !== 31 || K_B[0] !== 16 || K_B[1] !== 15 || K_FARE > K_UP) throw new Error('rw-rules: data drifted');
  var kk = kit('rules');
  var MX = 70, MY = 50, MC = 56;
  var kCell = function (L, I2) { return [MX + (L - 1) * MC + MC / 2, MY + (5 - I2) * MC + MC / 2]; };
  var kGrid = '';
  for (var gi = 1; gi <= 5; gi++) for (var gl = 1; gl <= 5; gl++) {
    var sc = gi * gl;
    kGrid += kk.box('m' + gl + gi, MX + (gl - 1) * MC, MY + (5 - gi) * MC, '', { w: MC - 2, h: MC - 2, cls: 'trailways-cell ' + (sc >= 15 ? 'red' : sc >= 8 ? 'amber' : 'green') });
  }
  var K_GRID = []; for (gi = 1; gi <= 5; gi++) for (gl = 1; gl <= 5; gl++) K_GRID.push('m' + gl + gi);
  K_GRID = K_GRID.join(' ') + ' ax1 ax2';
  var K_DOTS = K_R.map(function (r, k) { return 'd' + k; }).join(' ');
  var kDots = function (a, after) {
    K_R.forEach(function (r, k) {
      var p = after ? kCell(r[3], r[4]) : kCell(r[1], r[2]);
      var off = [[-12, -12], [12, 12], [-12, 12], [12, -12], [0, 0]][k];
      a.move(kk.id('d' + k), p[0] - 12 + off[0], p[1] - 12 + off[1]);
    });
  };
  var kList = function (after) {
    return K_R.map(function (r, k) {
      return '<div class="field"><i>' + (k + 1) + ' ' + r[0] + '</i><b>' + (after ? K_B[k] + ' → ' + K_A[k] : K_B[k]) + '</b></div>';
    }).join('');
  };
  var K_REG = 'mlit op';
  S.push({
    level: 'adv', id: 'rw-rules', title: 'ルール、安全、リスク', pillar: '規制', file: 'rules.md',
    tag: '鉄道は<b>許可</b>、認可された<b>運賃上限</b>、自社の<b>安全管理</b>のもとで運行します。リスク登録簿は安全投資の優先順位を示します。',
    code: N1.code,
    html: svg(kk.wire('w0', 'M 250 92 L 318 92', {}) + kk.wire('w1', 'M 552 92 L 482 92', {})) +
      kk.box('mlit', 40, 40, '<span class="trailways-ico">🏛️</span><b>国土交通省</b><small>許可・基準・運賃</small>', { w: 210, h: 104, cls: 'trailways-node blue' }) +
      kk.box('op', 320, 40, '<span class="trailways-ico">🚆</span><b>星野鉄道</b><small>安全に運行し、事故等を報告</small>', { w: 160, h: 104, cls: 'trailways-node green' }) +
      kk.box('jtsb', 552, 40, '<span class="trailways-ico">🔍</span><b>運輸安全委員会</b><small>独立した事故調査</small>', { w: 210, h: 104, cls: 'trailways-node purple' }) +
      kk.box('c1', 40, 180, hd('許可') + li('路線の開業、経路、技術基準には国土交通省の承認が必要です。'), { w: 360, cls: 'card blue trailways-card' }) +
      kk.box('c2', 40, 180, hd('上限運賃の認可（上限認可）') + '<div class="field"><i>認可された上限</i><b>¥' + K_UP + '</b></div><div class="field"><i>実際の運賃（届出）</i><b>¥' + K_FARE + '</b></div>', { w: 400, cls: 'card amber trailways-card' }) +
      kk.box('c3', 40, 180, hd('安全管理') + li('安全の責任者は社長と取締役会であり、安全部門だけではありません。') + li('ヒヤリハットを報告し、原因を直し、効果を確かめます。'), { w: 420, cls: 'card green trailways-card' }) +
      kk.box('c4', 340, 180, hd('事故調査') + li('原因を究明して改善を勧告します。責任や処罰は判断しません。'), { w: 420, cls: 'card purple trailways-card' }) +
      kGrid +
      kk.box('ax1', MX, MY + 5 * MC + 4, '発生可能性 →', { w: 5 * MC, cls: 'trailways-ax trailways-c' }) +
      kk.box('ax2', 4, MY + 2 * MC, '影響度 ↑', { w: 60, cls: 'trailways-ax' }) +
      K_R.map(function (r, k) { var p = kCell(r[1], r[2]); return kk.box('d' + k, p[0] - 12, p[1] - 12, k + 1, { w: 24, h: 24, cls: 'trailways-x' }); }).join('') +
      kk.box('l1', 400, 50, hd('リスクスコア') + kList(false), { w: 370, cls: 'card gray trailways-card' }) +
      kk.box('l2', 400, 50, hd('対策後') + kList(true) + '<div class="field"><i>合計</i><b>' + sum(K_B) + ' → ' + sum(K_A) + '</b></div>', { w: 370, cls: 'card green trailways-card' }) +
      kk.box('ct', 400, 50, hd('対策') + K_R.map(function (r, k) { return li('<b>' + (k + 1) + '</b> ' + r[5]); }).join(''), { w: 370, cls: 'card blue trailways-card' }) +
      kk.moral('ルールは最低線。安全投資の行き先はリスク登録簿で決める'),
    steps: [
      { line: N1.at('h', 'mlit'), say: '日本では<b>国土交通省</b>（MLIT）が、<b>鉄道事業法</b>に基づいて鉄道事業者を許可します。', run: function (a) {
        kk.paint(a, K_REG + ' c1'); kk.wires(a, 'w0'); kDots(a, false);
      }, wait: 4000 },
      { line: N1.at('fare'), say: '運賃は<b>上限認可</b>制です。国土交通省が上限を認可し、鉄道会社はその範囲内で実際の運賃を届け出て決めます。', run: function (a) {
        kk.paint(a, K_REG + ' c2'); kk.wires(a, 'w0'); kDots(a, false);
      }, wait: 4000 },
      { line: N1.at('sms'), say: '2006年からの<b>運輸安全マネジメント</b>で、安全の責任は経営トップにあります。国土交通省は仕組みが実際に機能しているかを確認します。', run: function (a) {
        kk.paint(a, K_REG + ' c3'); kk.wires(a, 'w0'); kDots(a, false);
      }, wait: 4200 },
      { line: N1.at('jtsb'), say: '<b>運輸安全委員会</b>は重大な事故やインシデントを調査します。目的は原因を突き止めて再発を防ぐことで、責任追及ではありません。', run: function (a) {
        kk.paint(a, K_REG + ' jtsb c4'); kk.wires(a, 'w0 w1'); kDots(a, false);
      }, wait: 4200 },
      { line: N1.at('h2', 'matrix'), say: '社内では<b>リスク登録簿</b>で各リスクを採点します。発生可能性 × 影響度で、それぞれ1から5です。これは星野鉄道のリスク5件です。', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l1'); kk.wires(a, ''); kDots(a, false);
      }, wait: 4200 },
      { line: N1.at('top'), say: '上位2つは<b>ホームからの転落</b>（' + K_B[0] + '）と<b>踏切事故</b>（' + K_B[1] + '）です。予算と注意を最優先で振り向けます。', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l1'); kk.wires(a, ''); kDots(a, false); a.flash(kk.id('d0')); a.flash(kk.id('d1'));
      }, wait: 4000 },
      { line: N1.at('ctrl'), say: '対策で各リスクが動きます。<b>ホームドア</b>は転落を防ぎ、踏切の廃止は事故を減らし、地震センサーは揺れ始めに列車への送電を止めます。', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' ct'); kk.wires(a, ''); kDots(a, true);
      }, wait: 4400 },
      { line: N1.at('resid'), say: '合計スコアは<b>' + sum(K_B) + '</b> から <b>' + sum(K_A) + '</b>に下がりますが、ゼロにはなりません。信号や出改札のオンライン化で<b>サイバー</b>リスクは増えるため、登録簿は毎年見直します。', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l2'); kk.wires(a, ''); kDots(a, true);
      }, wait: 4400 },
      { line: N1.at('mlit', 'sms', 'resid'), say: '法律は最低限を決めるだけです。それを<b>超えて</b>何をするかは、安全管理の仕組みとリスク登録簿が決めます。', run: function (a) {
        kk.paint(a, K_GRID + ' ' + K_DOTS + ' l2 moral'); kk.wires(a, ''); kDots(a, true);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Signals and capacity ======================= */
  var N2 = notes('rw-signal', [
    ['h', '# 固定閉そく'],
    ['block', '線路をいくつもの閉そく区間に分け、1区間には1列車しか入れません'],
    ['aspect', '列車の後ろは赤、その次は黄、その次は青'],
    ['gap', '後続列車は少なくとも2区間の空きを保ちます'],
    ['fix', '間隔 3 × 400 m + 列車 200 m = 1,400 m ÷ 20 m/s = 70 秒。停車 40 秒 + 余裕 10 秒で 120 秒'],
    ['ats', 'ATS / ATC：赤信号や速度超過のとき自動でブレーキをかけます'],
    ['b1', ''],
    ['h2', '# 移動閉そく（CBTC）'],
    ['cbtc', '列車が無線で位置を報告し、安全な間隔が列車とともに動きます'],
    ['mov', '間隔 ブレーキ 250 m + 余裕 150 m + 列車 200 m = 600 m = 30 秒。+ 40 + 10 = 80 秒'],
    ['dwell', 'いまや 40 秒の停車が運転間隔の半分：ドアとホームが輸送力を決めます']
  ]);
  var G_BLK = 400, G_TRAIN = 200, G_V = 20, G_DWELL = 40, G_MARG = 10, G_BRAKE = 250, G_SAFE = 150;
  var G_FIX = (3 * G_BLK + G_TRAIN) / G_V + G_DWELL + G_MARG, G_MOV = (G_BRAKE + G_SAFE + G_TRAIN) / G_V + G_DWELL + G_MARG;
  if (G_FIX !== 120 || G_MOV !== 80 || 3600 / G_FIX !== 30 || 3600 / G_MOV !== 45 || G_DWELL * 2 !== G_MOV) throw new Error('rw-signal: data drifted');
  var kg = kit('sig');
  var G_PX = 0.3, GX0 = 40, GY = 160;                     /* px per metre; 400 m block = 120 px */
  var gBlocks = [0, 1, 2, 3, 4, 5].map(function (k) {
    return kg.box('b' + k, GX0 + k * G_BLK * G_PX, GY, 'B' + (k + 1), { w: G_BLK * G_PX - 4, h: 26, cls: 'trailways-gb gray' }) +
      kg.box('s' + k, GX0 + k * G_BLK * G_PX - 9, GY - 42, '', { w: 18, h: 18, cls: 'trailways-dot trailways-sig green' });
  }).join('');
  var G_BLKS = 'b0 b1 b2 b3 b4 b5', G_SIGS = 's0 s1 s2 s3 s4 s5';
  var gAspects = function (a, occ) {                        /* occ = index of A's block, or -1 for all green */
    for (var k = 0; k < 6; k++) {
      kg.tone(a, 's' + k, occ < 0 ? 'green' : k === occ ? 'red' : k === occ - 1 ? 'amber' : 'green');
      kg.tone(a, 'b' + k, occ >= 0 && k === occ ? 'red' : 'gray');
    }
  };
  var G_AX = 560, G_BFIX = 180, G_BMOV = G_AX - (G_BRAKE + G_SAFE) * G_PX - G_TRAIN * G_PX;
  S.push({
    level: 'adv', id: 'rw-signal', title: '信号と輸送力：固定閉そくから CBTC へ', pillar: 'デジタル', file: 'signal.md',
    tag: '信号方式は列車がどこまで近づけるかを決めます。無線による<b>移動閉そく</b>で間隔は縮まり、やがて<b>駅停車時間</b>が限界になります。',
    code: N2.code,
    html: kg.box('rail', GX0 - 10, GY + 32, '', { w: 740, h: 6, cls: 'trailways-rail' }) +
      gBlocks +
      kg.box('ta', G_AX, GY + 6, 'A', { w: G_TRAIN * G_PX, h: 16, cls: 'trailways-tok blue' }) +
      kg.box('tb', G_BFIX, GY + 6, 'B', { w: G_TRAIN * G_PX, h: 16, cls: 'trailways-tok amber' }) +
      kg.box('gap', GX0 + 2 * G_BLK * G_PX, GY + 46, '← 2区間の空き →', { w: 2 * G_BLK * G_PX, cls: 'trailways-ax trailways-c' }) +
      kg.box('gap2', G_BMOV + G_TRAIN * G_PX, GY + 46, '← 400 m →', { w: (G_BRAKE + G_SAFE) * G_PX, cls: 'trailways-ax trailways-c' }) +
      kg.box('radio', 330, 30, '<span class="trailways-ico">📡</span><b>列車制御コンピュータ</b>', { w: 200, h: 58, cls: 'trailways-node purple' }) +
      kg.box('brk', 120, 96, '自動ブレーキ！', { w: 120, cls: 'trailways-tag red' }) +
      kg.box('c1', 40, 236, hd('固定閉そくの運転間隔') + '<div class="field"><i>間隔（3区間 + 列車）</i><b>' + num(3 * G_BLK + G_TRAIN) + ' m · ' + (3 * G_BLK + G_TRAIN) / G_V + ' 秒</b></div><div class="field"><i>+ 停車 + 余裕</i><b>' + (G_DWELL + G_MARG) + ' 秒</b></div><div class="field"><i>運転間隔</i><b>' + G_FIX + ' 秒 = ' + 3600 / G_FIX + ' 本/時</b></div>', { w: 380, cls: 'card gray trailways-card' }) +
      kg.box('c2', 440, 236, hd('列車保安装置') + li('<b>ATS</b> は赤信号を越えた列車を止めます。') + li('<b>ATC</b> はさらに区間ごとの制限速度以下に速度を保ちます。'), { w: 320, cls: 'card red trailways-card' }) +
      kg.box('c3', 400, 236, hd('移動閉そくの運転間隔') + '<div class="field"><i>ブレーキ + 余裕 + 列車</i><b>' + (G_BRAKE + G_SAFE + G_TRAIN) + ' m · ' + (G_BRAKE + G_SAFE + G_TRAIN) / G_V + ' 秒</b></div><div class="field"><i>+ 停車 + 余裕</i><b>' + (G_DWELL + G_MARG) + ' 秒</b></div><div class="field"><i>運転間隔</i><b>' + G_MOV + ' 秒 = ' + 3600 / G_MOV + ' 本/時</b></div>', { w: 360, cls: 'card green trailways-card' }) +
      kg.box('c4', 40, 236, hd('今度は停車時間が限界') + '<div class="field"><i>駅停車</i><b>' + G_DWELL + ' / ' + G_MOV + ' 秒</b></div>' + li('幅広のドア、ホームドア、旅客を誘導する係員が停車時間を短く保ちます。'), { w: 340, cls: 'card amber trailways-card' }) +
      kg.moral('信号が間隔を決め、最後の限界は駅停車が決める'),
    steps: [
      { line: N2.at('h', 'block'), say: '従来の信号方式は線路を<b>閉そく区間</b>に分け、入口ごとに信号機を置きます。1つの区間に同時に入れるのは1列車だけです。', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS); gAspects(a, -1);
      }, wait: 3800 },
      { line: N2.at('aspect'), say: '列車Aは第5区間にいます。第5区間に入る信号は<b>赤</b>、その手前は<b>黄</b>（停止の準備）、ほかは<b>青</b>です。', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta'); gAspects(a, 4);
      }, wait: 4000 },
      { line: N2.at('gap'), say: '後ろの列車Bは、Aとの間に<b>2区間の空き</b>を保ちます。これで赤信号の手前で必ず止まれます。', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta tb gap'); gAspects(a, 4); a.move(kg.id('tb'), G_BFIX, GY + 6);
      }, wait: 3800 },
      { line: N2.at('fix'), say: '400 m の区間では、この間隔は 20 m/s で 70 秒です。40 秒の駅停車と余裕を足すと、運転間隔は<b>' + G_FIX + ' 秒</b>、つまり<b>' + 3600 / G_FIX + ' 本/時</b>です。', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta tb gap c1'); gAspects(a, 4); a.move(kg.id('tb'), G_BFIX, GY + 6);
      }, wait: 4400 },
      { line: N2.at('ats'), say: '運転士が赤信号を見落としても、<b>ATS</b> や <b>ATC</b> が自動でブレーキをかけます。日本の鉄道ではこうした装置が広く使われています。', run: function (a) {
        kg.paint(a, 'rail ' + G_BLKS + ' ' + G_SIGS + ' ta tb brk c1 c2'); gAspects(a, 4); a.move(kg.id('tb'), G_BFIX, GY + 6); a.flash(kg.id('brk'));
      }, wait: 4200 },
      { line: N2.at('h2', 'cbtc'), say: '<b>移動閉そく</b>（CBTC）では、列車が正確な位置を無線で報告します。安全な間隔は区間単位ではなくなり、前の列車とともに動きます。', run: function (a) {
        kg.paint(a, 'rail ta tb radio'); gAspects(a, -1); a.move(kg.id('tb'), G_BFIX, GY + 6);
        a.send(kg.id('ta'), kg.id('radio'), '位置'); a.later(700, function () { a.send(kg.id('radio'), kg.id('tb'), '制限'); });
      }, wait: 4200 },
      { line: N2.at('mov'), say: 'Bはブレーキ距離と余裕の分まで近づけます。運転間隔は<b>' + G_MOV + ' s</b>: <b>' + 3600 / G_MOV + ' 本/時</b>に増えます。線路は同じままです。', run: function (a) {
        kg.paint(a, 'rail ta tb radio gap2 c3'); gAspects(a, -1); a.move(kg.id('tb'), G_BMOV, GY + 6);
      }, wait: 4400 },
      { line: N2.at('dwell'), say: 'もう一度計算を見てください。<b>' + G_DWELL + ' 秒の停車</b>が運転間隔の半分です。ドア、ホーム、人の流れが実際の輸送力を決めます。', run: function (a) {
        kg.paint(a, 'rail ta tb radio gap2 c3 c4'); gAspects(a, -1); a.move(kg.id('tb'), G_BMOV, GY + 6);
      }, wait: 4200 },
      { line: N2.at('fix', 'mov', 'dwell'), say: '無線による列車制御は日本でも一部の路線で使われています。輸送力は増えますが、<b>駅停車時間の短縮</b>とセットで初めて効きます。', run: function (a) {
        kg.paint(a, 'rail ta tb radio gap2 c1 c3 moral'); gAspects(a, -1); a.move(kg.id('tb'), G_BMOV, GY + 6);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Predictive maintenance ======================= */
  var N3 = notes('rw-predict', [
    ['h', '# 保守の3つの方法'],
    ['rtf', '事後保全：壊れたら直す（遅延、乗客の不満）'],
    ['tbm', '時間基準：決まった周期で交換（まだ使える部品も交換）'],
    ['cbm', '状態基準：測って、摩耗しているものを直す'],
    ['b1', ''],
    ['h2', '# 3号車12番ドア：週ごとの開扉時間'],
    ['trend', '通常 3.0 秒、ゆっくり上昇'],
    ['alert', '3.4 秒で警報（第18週）：計画した夜間作業で修理'],
    ['pipe', '車上ロガー → 車両基地でアップロード → データ基盤 → モデル → 作業指示'],
    ['b2', ''],
    ['h3', '# 割に合うか（例、年間 ¥百万）'],
    ['cost', '時間基準 32 → 状態基準 17.5'],
    ['model', '警報 20 件中、本物 15 件：適合率 75%。故障 17 件中 15 件を検知：再現率 88%']
  ]);
  var P_WK = [3.00, 3.01, 3.00, 3.02, 3.03, 3.02, 3.04, 3.05, 3.07, 3.08, 3.10, 3.13, 3.16, 3.20, 3.25, 3.31, 3.38, 3.46, 3.55, 3.66];
  var P_TH = 3.4, P_ALERT = -1;
  for (var w = 0; w < P_WK.length; w++) if (P_WK[w] >= P_TH) { P_ALERT = w; break; }
  var P_DOORS = 400, P_UNIT = 0.05, P_FAIL = 1;              /* doors, ¥m per overhaul, ¥m per in-service failure */
  var P_T = [P_DOORS * P_UNIT, 12 * P_FAIL, 0], P_C = [150 * P_UNIT, 4 * P_FAIL, 6];
  var P_AL = 20, P_TP = 15, P_REAL = 17;
  var P_PREC = pct(P_TP, P_AL), P_REC = pct(P_TP, P_REAL);
  if (P_ALERT !== 17 || sum(P_T) !== 32 || sum(P_C) !== 17.5 || P_PREC !== 75 || P_REC !== 88) throw new Error('rw-predict: data drifted');
  var kq = kit('pdm');
  var QX = 60, QY = 70, QW = 380, QH = 250, QMIN = 2.9, QMAX = 3.8;
  var qX = function (k) { return Math.round(QX + 10 + k * (QW - 20) / (P_WK.length - 1)); };
  var qY = function (v) { return Math.round(QY + QH - (v - QMIN) / (QMAX - QMIN) * QH); };
  var qPts = P_WK.map(function (v, k) {
    return kq.box('p' + k, qX(k) - 5, qY(v) - 5, '', { w: 10, h: 10, cls: 'trailways-dot ' + (k >= P_ALERT ? 'red' : 'blue') });
  }).join('');
  var Q_P1 = P_WK.slice(0, 12).map(function (v, k) { return 'p' + k; }).join(' ');
  var Q_PA = P_WK.map(function (v, k) { return 'p' + k; }).join(' ');
  var Q_PTA = P_WK.slice(0, P_ALERT + 1).map(function (v, k) { return 'p' + k; }).join(' ');
  var Q_CH = 'grid yl xl';
  var qBar = function (k, y, parts, label) {
    var x = 40, out = kq.box(k + 'l', 40, y - 22, label + ' <b>¥' + sum(parts) + 'm</b>', { w: 400, cls: 'trailways-cap' });
    [['定期検査', 'blue'], ['故障', 'red'], ['センサー + 基盤', 'purple']].forEach(function (n, i) {
      if (!parts[i]) return;
      var wpx = Math.round(parts[i] * 12);
      out += kq.box(k + i, x, y, wpx >= 70 ? n[0] + '<br>' + parts[i] : parts[i], { w: wpx, h: 44, cls: 'trailways-seg ' + n[1] });
      x += wpx;
    });
    return out;
  };
  var Q_PIPE = [['log', '🚃', '車上ロガー'], ['up', '📶', '基地でアップロード'], ['plat', '🗄️', 'データ基盤'], ['mdl', '🤖', 'モデル'], ['wo', '🛠️', '作業指示']];
  S.push({
    level: 'adv', id: 'rw-predict', title: '車両データによる予知保全', pillar: 'AI とデータ', file: 'predict.md',
    tag: '車両のセンサーで部品の<b>摩耗</b>が故障前にわかります。朝のラッシュではなく夜間に修理できます。',
    code: N3.code,
    html: svg(Q_PIPE.slice(1).map(function (n, k) { return kq.wire('pw' + k, 'M ' + (162 + k * 152) + ' 84 L ' + (180 + k * 152) + ' 84', {}); }).join('')) +
      kq.box('s1', 40, 60, hd('事後保全') + li('安いのは、8時にドアが故障して全線が遅れるまでです。'), { w: 230, cls: 'card red trailways-card' }) +
      kq.box('s2', 285, 60, hd('時間基準') + li('摩耗の有無にかかわらず、毎年すべてのドアを検査します。'), { w: 230, cls: 'card amber trailways-card' }) +
      kq.box('s3', 530, 60, hd('状態基準') + li('すべてのドアを測り、摩耗しているものだけ直します。'), { w: 230, cls: 'card green trailways-card' }) +
      kq.box('grid', QX, QY, '', { w: QW, h: QH, cls: 'trailways-grid' }) +
      kq.box('yl', QX, QY - 26, '12番ドアの開扉時間（秒）、週平均', { w: QW, cls: 'trailways-cap' }) +
      kq.box('xl', QX, QY + QH + 6, '第1週 → 第 ' + P_WK.length, { w: QW, cls: 'trailways-ax trailways-c' }) +
      kq.box('th', QX, qY(P_TH), '', { w: QW, cls: 'trailways-line red' }) +
      kq.box('tht', QX + 6, qY(P_TH) - 22, '警報 ' + P_TH + ' s', { w: 110, cls: 'trailways-cap' }) +
      qPts +
      kq.box('fix', qX(P_ALERT) - 150, qY(P_TH) - 50, '夜間に修理', { w: 130, cls: 'trailways-tag green' }) +
      kq.box('k1', 470, 70, hd('通常の摩耗') + '<div class="field"><i>新品のドア</i><b>' + P_WK[0].toFixed(2) + ' 秒</b></div><div class="field"><i>第12週</i><b>' + P_WK[11].toFixed(2) + ' 秒</b></div>', { w: 300, cls: 'card blue trailways-card' }) +
      kq.box('k2', 470, 70, hd('警報') + '<div class="field"><i>第 ' + (P_ALERT + 1) + '</i><b>' + P_WK[P_ALERT].toFixed(2) + ' 秒</b></div>' + li('作業指示でその夜の修理を予約し、営業中の故障を防ぎます。'), { w: 300, cls: 'card red trailways-card' }) +
      Q_PIPE.map(function (n, k) { return kq.box(n[0], 30 + k * 152, 50, '<span class="trailways-ico">' + n[1] + '</span><b>' + n[2] + '</b>', { w: 132, h: 68, cls: 'trailways-node ' + (k === 3 ? 'purple' : 'blue') }); }).join('') +
      kq.box('geo', 30, 150, hd('線路でも同じ考え方') + li('営業列車に付けたセンサーで毎日線路を測ります。検測車で年に数回測るより頻繁です。'), { w: 740, cls: 'card gray trailways-card' }) +
      qBar('bt', 200, P_T, '時間基準') + qBar('bc', 300, P_C, '状態基準') +
      kq.box('m1', 470, 150, hd('モデルの精度') + '<div class="field"><i>適合率 ' + P_TP + ' ÷ ' + P_AL + '</i><b>' + P_PREC + '%</b></div><div class="field"><i>再現率 ' + P_TP + ' ÷ ' + P_REAL + '</i><b>' + P_REC + '%</b></div>' + li('誤報は作業員の時間を無駄にし、見逃しは乗客に影響します。'), { w: 300, cls: 'card purple trailways-card' }) +
      kq.moral('摩耗を測り、夜に直し、ラッシュを守る'),
    steps: [
      { line: N3.at('h', 'rtf'), say: '最も単純な方法は<b>事後保全</b>です。安く見えますが、朝のラッシュでドアが故障すると後ろの列車がすべて遅れます。', run: function (a) {
        kq.paint(a, 's1'); kq.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('tbm'), say: '<b>時間基準</b>保全は決まった周期で部品を交換します。故障は減りますが、まだ使える部品も早めに交換されます。', run: function (a) {
        kq.paint(a, 's1 s2'); kq.wires(a, '');
      }, wait: 3800 },
      { line: N3.at('cbm'), say: '<b>状態基準</b>（予知）保全は部品ごとに状態を測り、本当に摩耗しているものだけを直します。', run: function (a) {
        kq.paint(a, 's1 s2 s3'); kq.wires(a, ''); a.flash(kq.id('s3'));
      }, wait: 3800 },
      { line: N3.at('h2', 'trend'), say: '車上のロガーが<b>12番ドア</b>の開扉時間を毎回記録します。週平均はしばらく ' + P_WK[0].toFixed(1) + ' 秒前後ですが、やがて上がり始めます。', run: function (a) {
        kq.paint(a, Q_CH + ' ' + Q_P1 + ' k1'); kq.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('alert'), say: '第<b>' + (P_ALERT + 1) + '</b>週に<b>' + P_TH + ' 秒</b>の警報ラインを超えます。その夜に修理を予約し、営業中の故障を防ぎます。', run: function (a) {
        kq.paint(a, Q_CH + ' th tht ' + Q_PTA + ' k2 fix'); kq.wires(a, ''); a.flash(kq.id('p' + P_ALERT));
      }, wait: 4400 },
      { line: N3.at('pipe'), say: '裏には<b>データパイプライン</b>があります。ロガーが基地でアップロードし、基盤がデータを保存し、モデルが部品を採点して<b>作業指示</b>を出します。', run: function (a) {
        kq.paint(a, Q_PIPE.map(function (n) { return n[0]; }).join(' ') + ' geo'); kq.wires(a, 'pw0 pw1 pw2 pw3');
        a.send(kq.id('log'), kq.id('plat'), 'データ'); a.later(800, function () { a.send(kq.id('mdl'), kq.id('wo'), '指示'); });
      }, wait: 4400 },
      { line: N3.at('h3', 'cost'), say: 'ドア ' + P_DOORS + ' 枚の場合（例の数字）：時間基準は年間<b>¥' + sum(P_T) + 'm</b>、センサーと基盤を含む状態基準は<b>¥' + sum(P_C) + 'm</b>.', run: function (a) {
        kq.paint(a, Q_PIPE.map(function (n) { return n[0]; }).join(' ') + ' btl bt0 bt1 bcl bc0 bc1 bc2'); kq.wires(a, 'pw0 pw1 pw2 pw3');
      }, wait: 4400 },
      { line: N3.at('model'), say: 'モデルは2つの数字で評価します。<b>適合率</b>（警報のうち本物が' + P_PREC + '%）と<b>再現率</b>（本物の故障のうち検知できたのが' + P_REC + '%）です。', run: function (a) {
        kq.paint(a, Q_PIPE.map(function (n) { return n[0]; }).join(' ') + ' btl bt0 bt1 bcl bc0 bc1 bc2 m1'); kq.wires(a, 'pw0 pw1 pw2 pw3');
      }, wait: 4400 },
      { line: N3.at('cbm', 'alert', 'cost'), say: '予知保全は突然の故障を<b>計画的な夜間作業</b>に変え、朝のラッシュを守ります。', run: function (a) {
        kq.paint(a, Q_CH + ' th tht ' + Q_PA + ' fix moral'); kq.wires(a, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-rules': {
      facts: [
        ['国土交通省（MLIT）', '鉄道を許可し、技術基準を定め、運賃の上限を認可する国の省庁です。'],
        ['鉄道事業法', '鉄道事業の基本となる日本の法律：許可、運賃、運行。'],
        ['上限認可', '国土交通省が運賃の上限を認可し、それ以下の運賃は届出で設定します。'],
        ['運輸安全マネジメント', '2006年から：経営トップが機能する安全管理体制に責任を持ち、国土交通省が確認します。'],
        ['運輸安全委員会（JTSB）', '再発防止のために重大な事故やインシデントを調査する独立した機関です。']
      ],
      pitfalls: [
        '法令順守を目的にしてしまう：最低限のルールを満たしても、主なリスクが抑えられているとは限りません。',
        'リスクを一度採点して放置する：システム、人員、気候が変われば発生可能性も変わります。',
        '事故の後に個人を責め、それを許した仕組みを直さない。'
      ],
      uses: [
        '安全部門はリスク登録簿を管理し、上位リスクを取締役会に報告します。',
        '投資計画では、ホームドア、踏切廃止、地震対策を1円あたりのリスク低減で順位付けします。',
        'コンサルタントは原価データを使った運賃改定申請の準備を支援します。'
      ],
      interview: [
        { q: '日本では鉄道運賃はどう管理されていますか？', a: '国土交通省が原価をもとに上限を認可し、事業者はその上限以下で実際の運賃を届け出て設定します。' },
        { q: '発生可能性 4、影響度 4 で、対策により発生可能性が 2 になりました。新しいスコアは？', a: '2 × 4 = 8 で、16 から下がります。転落したときの結果は変わらないので、影響度は同じです。' }
      ]
    },
    'rw-signal': {
      facts: [
        ['固定閉そく', '線路を信号付きの区間に分け、1区間に1列車。'],
        ['信号現示', '赤 = 停止、黄 = 停止の準備、青 = 進行（簡略化）。'],
        ['ATS / ATC', '自動列車保安装置：赤信号でブレーキ（ATS）、または制限速度以下に保つ（ATC）。'],
        ['CBTC / 移動閉そく', '無線による制御。安全な間隔が固定区間ではなく前の列車に合わせて動きます。'],
        ['運転間隔', '列車と列車の最小の時間間隔。3600 ÷ 運転間隔（秒）= 1時間あたりの本数。']
      ],
      pitfalls: [
        '駅停車時間が長いまま、新しい信号だけで輸送力が増えると期待する。',
        '終点の折り返しを見落とす。駅停車と同じように輸送力の上限になり得ます。',
        '切り替えのリスクを甘く見る：営業線の信号更新には何年もの夜間作業が必要です。'
      ],
      uses: [
        '地下鉄や郊外鉄道は信号を更新して1時間あたりの本数を増やします。',
        '計画担当者は、ホーム、折り返し、電力が短い運転間隔に耐えられるかを確認します。',
        '安全性の論証で、新しいシステムがあらゆる故障の場面で列車を止められることを示します。'
      ],
      interview: [
        { q: '運転間隔 90 秒。1時間に何本？', a: '3600 ÷ 90 = 1時間に 40 本。' },
        { q: '移動閉そくで輸送力が増えるのはなぜですか？', a: '列車間の間隔が固定区間の単位ではなく、実際のブレーキ距離と位置で決まるため、安全なまま近づいて走れるからです。' }
      ]
    },
    'rw-predict': {
      facts: [
        ['時間基準保全（TBM）', '状態にかかわらず、時間や距離の決まった周期で行う作業。'],
        ['状態基準保全（CBM）', '摩耗や振動など、測った状態をきっかけに行う作業。'],
        ['適合率', '警報のうち本物の故障の割合。低いと作業員の時間を無駄にします。'],
        ['再現率', '本物の故障のうち検知できた割合。低いと故障が乗客に影響します。'],
        ['作業指示', '修理、人員、部品を手配する保守管理システムの記録。']
      ],
      pitfalls: [
        '使い道のないモデルを作る：警報は作業指示として保守管理システムに届く必要があります。',
        '安全ルールの要件を確かめずに時間基準のルールをやめる。',
        '故障例が少なすぎるデータで学習する：まれな故障からはモデルはほとんど学べません。'
      ],
      uses: [
        '営業中の車両のドア、ブレーキ、空調のデータ。',
        '営業列車のセンサーで測る軌道の状態。',
        '通過する列車の車軸の過熱や車輪の傷を見つける地上の検知装置。'
      ],
      interview: [
        { q: 'モデルが警報を 40 件出し、30 件が本物でした。本物の故障は 36 件。適合率と再現率は？', a: '適合率 30 ÷ 40 = 75%、再現率 30 ÷ 36 ≈ 83%。' },
        { q: '良いモデルのほかに何が必要ですか？', a: '車両からのきれいなデータ、保守管理システムとの連携、作業する人員と夜間の時間帯、そして安全ルールについての合意です。' }
      ]
    }
  });
})();
