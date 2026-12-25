/* Media & Entertainment track: Real-world lessons (level 'pro').
 * Real work situations: Japan's anime production committee and its windows, an incident during a live concert
 * stream, and a client case (license a catalogue overseas or launch a direct service).
 * The right-hand panel is a NOTES panel; steps find their lines by fixed key with N.at('key').
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. People, companies and figures are fictional examples. General education, not
 * legal or financial advice. CSS: core.css (shared kit classes mde-) and realworld.css (this level's ids mdr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. The anime production committee ======================= */
  /* "Sky Lantern" (fictional TV anime). Members: [name, stake %, window they handle, ¥m earned in that window, tone] */
  var PCM = [['出版社', 30, '海外ライセンス', 140, 'purple'], ['テレビ・配信', 25, '国内配信', 70, 'blue'],
    ['音楽レーベル', 15, '音楽', 30, 'green'], ['玩具メーカー', 20, '商品化', 90, 'amber'], ['スタジオ', 10, 'ディスク', 20, 'red']];
  var PCM_BUD = 240, PCM_FEE = 20;                   /* production budget ¥m, window fee % kept by the handling member */
  var pcmInv = function (r) { return PCM_BUD * r[1] / 100; };
  var pcmFee = function (r) { return r[3] * PCM_FEE / 100; };
  var PCM_REV = sum(PCM.map(function (r) { return r[3]; }));
  var PCM_FEES = sum(PCM.map(pcmFee));
  var PCM_POOL = PCM_REV - PCM_FEES, PCM_PROFIT = PCM_POOL - PCM_BUD;
  var pcmShare = function (r) { return PCM_PROFIT * r[1] / 100; };
  var pcmGot = function (r) { return pcmFee(r) + pcmShare(r); };
  if (sum(PCM.map(function (r) { return r[1]; })) !== 100 || PCM_REV !== 350 || PCM_FEES !== 70 || PCM_POOL !== 280 || PCM_PROFIT !== 40 ||
    pcmGot(PCM[0]) !== 40 || pcmGot(PCM[4]) !== 8 || pcmInv(PCM[0]) !== 72) throw new Error('me-production-committee: data');
  var pc = notes('me-production-committee', [
    ['h1', '# Sky Lantern・製作委員会'],
    ['m1', f('製作費¥{0}m、5社で分担', PCM_BUD)],
    ['m2', '各メンバーは出資して持分（%）を得る'],
    ['m3', 'スタジオは製作費を受け取って作品を作る'],
    ['b1', ''],
    ['h2', '# 窓口（ウィンドウ）'],
    ['w1', '各メンバーが1つのチャネルを担当'],
    ['w2', f('収益 ¥{0}m・窓口手数料 {1}% ＝ ¥{2}m', PCM_REV, PCM_FEE, PCM_FEES)],
    ['w3', f('分配原資 ¥{0}m − 製作費 ¥{1}m ＝ 利益 ¥{2}m', PCM_POOL, PCM_BUD, PCM_PROFIT)],
    ['w4', '利益は出資比率で分配'],
    ['b2', ''],
    ['h3', '# トレードオフ'],
    ['t1', 'リスク分担、多くのチャネル、遅い意思決定'],
    ['t2', '出資が小さい → スタジオの伸びしろも小さい'],
    ['take', '→ 誰が窓口を持つかで、誰が稼ぐかが決まる']
  ]);
  var PCM_M = ids('mdr-pc-m', 5), PCM_R = ids('mdr-pc-r', 5);
  var PCM_ALL = PCM_M.concat(PCM_R, ['mdr-pc-bud', 'mdr-pc-std', 'mdr-pc-pool', 'mdr-pc-tbl', 'mdr-pc-side', 'mdr-pc-moral']);
  var PCM_RX = 150, PCM_PX = 1.5;
  /* member card: st 0 stake, 1 + window, 2 + revenue */
  var pcmCards = function (a, st) {
    PCM.forEach(function (r, k) {
      a.text('mdr-pc-m' + k, '<b>' + r[0] + '</b><small>' + f('{0}% · ¥{1}m', r[1], pcmInv(r)) + '</small>');
      a.text('mdr-pc-r' + k, '<span>' + r[2] + (st >= 2 ? ' · ¥' + r[3] + 'm' : '') + '</span>');
      a.css('mdr-pc-r' + k, 'width', (st >= 2 ? Math.round(r[3] * PCM_PX) + 120 : 200) + 'px');
    });
  };
  var pcmTable = function (split) {
    return '<table><tr><th>メンバー</th><th class="n">出資</th><th class="n">窓口手数料</th><th class="n">利益分配</th><th class="n">合計</th></tr>' +
      PCM.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td class="n">' + pcmInv(r) + '</td><td class="n">' + pcmFee(r) + '</td><td class="n">' + (split ? pcmShare(r) : '?') + '</td><td class="n">' + (split ? pcmGot(r) : '?') + '</td></tr>';
      }).join('') + '</table>';
  };
  var PCM_CARDS = PCM_M.join(' ');
  var pcStep = scene(pc, PCM_ALL, [], 'mdr-pc-side');
  S.push({
    level: 'pro', id: 'me-production-committee', title: '日本のアニメ製作委員会', pillar: '日本', file: 'committee.md',
    tag: '日本のアニメの多くは<b>製作委員会</b>が出資しています。複数の会社がリスクを分け合い、それぞれが事業の<b>1つの窓口</b>を担当します。',
    code: pc.code,
    html:
      I('mdr-pc-bud', 0, 8, f('<b>Sky Lantern</b>・テレビアニメ・製作費<b>¥{0}m</b>', PCM_BUD), { w: 486, cls: 'mde-tag purple hidden' }) +
      PCM.map(function (r, k) {
        var y = 52 + k * 50;
        return I('mdr-pc-m' + k, 0, y, '', { w: 140, h: 42, cls: 'mde-box ' + r[4] + ' hidden' }) +
          I('mdr-pc-r' + k, PCM_RX, y + 7, '', { w: 200, h: 28, cls: 'mde-bar ' + r[4] + ' hidden' });
      }).join('') +
      I('mdr-pc-std', 150, 302, f('スタジオは¥{0}mを受け取ってシリーズを制作', PCM_BUD), { w: 336, cls: 'mde-tag red hidden' }) +
      I('mdr-pc-pool', 0, 302, '', { w: 486, cls: 'mde-tag green hidden' }) +
      I('mdr-pc-tbl', 0, 44, '', { w: 486, cls: 'mde-tbl hidden' }) +
      side('mdr-pc-side') +
      moral('mdr-pc-moral', '誰が窓口を持ち、どれだけ出資したかで、誰が稼ぐかが決まる'),
    steps: [
      pcStep({ k: ['h1', 'm1'], say: f('出版社がヒットマンガ<b>Sky Lantern</b>をテレビアニメにしたいと考えています。製作費は<b>¥{0}m</b>で、1社で負うにはリスクが大きすぎます。', PCM_BUD),
        h: 'なぜ委員会なのか', li: ['<b>製作委員会</b>は、複数の会社が共同で1つの作品に出資する仕組みです。', '作品が失敗しても、1社だけが損失のすべてを負うことはありません。'],
        on: 'mdr-pc-bud', pre: function (a) { pcmCards(a, 0); }, wait: 3800 }),
      pcStep({ k: ['m2'], say: '5社が参加し、それぞれ出資して<b>持分</b>を得ます。出版社、テレビ・配信グループ、音楽レーベル、玩具メーカー、そしてスタジオです。',
        h: 'メンバーと出資比率', li: [f('出版社 {0}% ＝ ¥{1}m、スタジオ {2}% ＝ ¥{3}m。', PCM[0][1], pcmInv(PCM[0]), PCM[4][1], pcmInv(PCM[4])), 'メンバーはお金だけでなく、持ち込めるものによって選ばれます。'],
        on: 'mdr-pc-bud ' + PCM_CARDS, pre: function (a) { pcmCards(a, 0); } }),
      pcStep({ k: ['m3'], say: f('委員会は<b>スタジオ</b>に¥{0}mを払ってシリーズを作ってもらいます。このお金は製作費をまかなうもので、利益ではありません。', PCM_BUD),
        h: 'スタジオの立場', li: ['スタジオは出資が小さいか、まったくない受託先であることが多いです。', 'シリーズがヒットしても、伸びしろの大半は出資者のものになります。'],
        on: 'mdr-pc-bud mdr-pc-std ' + PCM_CARDS, pre: function (a) { pcmCards(a, 0); }, fx: function (a) { a.flash('mdr-pc-m4'); } }),
      pcStep({ k: ['h2', 'w1'], say: '各メンバーは<b>窓口</b>も担当します。海外ライセンス、配信、音楽、グッズなど、1つのチャネルを運営する権利です。',
        h: '窓口権', li: ['窓口を担当するメンバーは実務を行い、<b>手数料</b>を受け取ります。', 'だからメンバーは参加します。出資比率より窓口の方が重要なこともあるのです。'],
        on: 'mdr-pc-bud ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 1); } }),
      pcStep({ k: ['w2'], say: f('シリーズはヒットしました。5つの窓口で合計<b>¥{0}m</b>を稼ぎ、海外ライセンス（¥{1}m）と商品化（¥{2}m）がけん引します。', PCM_REV, PCM[0][3], PCM[3][3]),
        h: '窓口別の収益', li: ['海外でのアニメ需要があるので、ライセンスは大きな窓口になります。', '商品化は人気に応じて、何年も続くことがよくあります。'],
        on: 'mdr-pc-bud ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 2); } }),
      pcStep({ k: ['w2', 'w3'], say: f('各窓口のメンバーは{0}%の手数料（合計¥{1}m）を受け取り、残りを委員会に渡します。分配原資は<b>¥{2}m</b>です。', PCM_FEE, PCM_FEES, PCM_POOL),
        h: '手数料が先', li: ['手数料は利益より先に支払われるので、作品がとんとんでも窓口は稼げます。', '手数料率や費用は委員会の契約で決めます。'],
        on: 'mdr-pc-bud mdr-pc-pool ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-pool', f('¥{0}m − 手数料 ¥{1}m ＝ 分配原資 <b>¥{2}m</b>', PCM_REV, PCM_FEES, PCM_POOL)); } }),
      pcStep({ k: ['w3'], say: f('分配原資はまず製作費¥{0}mを<b>回収</b>します。残りの<b>¥{1}m</b>が出資者の利益です。', PCM_BUD, PCM_PROFIT),
        h: '回収（リクープ）', li: ['出資が回収されるまで、誰も利益を分け合いません。', f('分配原資 ¥{0}m − 製作費 ¥{1}m ＝ ¥{2}m。', PCM_POOL, PCM_BUD, PCM_PROFIT)],
        on: 'mdr-pc-bud mdr-pc-pool ' + PCM_CARDS + ' ' + PCM_R.join(' '), pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-pool', f('分配原資 ¥{0}m − 製作費 ¥{1}m ＝ 利益 <b>¥{2}m</b>', PCM_POOL, PCM_BUD, PCM_PROFIT)); }, fx: function (a) { a.flash('mdr-pc-pool'); } }),
      pcStep({ k: ['w4'], say: f('利益は出資比率で分けます。出版社は手数料¥{0}m ＋ 分配¥{1}m ＝ <b>¥{2}m</b>、スタジオはわずか<b>¥{3}m</b>です。', pcmFee(PCM[0]), pcmShare(PCM[0]), pcmGot(PCM[0]), pcmGot(PCM[4])),
        h: '誰が稼ぐか', li: ['収益の大きな窓口ほど、担当者に大きな手数料をもたらします。', '金額の単位は¥百万。'],
        on: 'mdr-pc-bud mdr-pc-tbl', pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-tbl', pcmTable(true)); } }),
      pcStep({ k: ['h3', 't1', 't2', 'take'], say: 'この仕組みはリスクをうまく分け合いますが、意思決定には<b>全メンバー</b>の合意が必要で、スタジオはヒットからほとんど得られません。今では自ら出資するスタジオもあります。',
        h: 'トレードオフ', li: ['海外権利を変えるには委員会全体の同意が必要なことがあります。', '今では1つのプラットフォームやスタジオ自身が出資する作品もあります。'],
        on: 'mdr-pc-bud mdr-pc-tbl mdr-pc-moral', pre: function (a) { pcmCards(a, 2); a.text('mdr-pc-tbl', pcmTable(true)); }, wait: 4200 })
    ]
  });

  /* ======================= 2. Incident: a live concert stream ======================= */
  var LV_PLAN = 250000, LV_ACT = 380000, LV_TOP = 5, LV_CAP_TOP = 3.5;    /* viewers, average Mbps before/after the cap */
  var LV_CDN = [['CDN A', 1000], ['CDN B', 600]];                         /* committed capacity, Gbps */
  var LV_CAP = sum(LV_CDN.map(function (r) { return r[1]; }));
  var LV_D_PLAN = LV_PLAN * LV_TOP / 1000, LV_D_ACT = LV_ACT * LV_TOP / 1000, LV_D_FIX = LV_ACT * LV_CAP_TOP / 1000;
  var LV_REBUF = [0.5, 4.0, 0.7];                                         /* rebuffering ratio % normal / peak / after fix */
  var LV_HEAD = Math.round((LV_CAP - LV_D_PLAN) * 100 / LV_CAP);
  if (LV_CAP !== 1600 || LV_D_PLAN !== 1250 || LV_D_ACT !== 1900 || LV_D_FIX !== 1330 || LV_HEAD !== 22 || LV_D_ACT <= LV_CAP || LV_D_FIX >= LV_CAP) throw new Error('me-live-incident: data');
  var lv = notes('me-live-incident', [
    ['h1', '# Kumo Live・土曜日のコンサート配信'],
    ['p1', f('計画：{0}人 × {1} Mbps ＝ {2} Gbps', num(LV_PLAN), LV_TOP, num(LV_D_PLAN))],
    ['p2', f('容量：CDN A {0} ＋ CDN B {1} ＝ {2} Gbps', num(LV_CDN[0][1]), LV_CDN[1][1], num(LV_CAP))],
    ['b1', ''],
    ['h2', '# 時系列'],
    ['t1', '19:30・ログイン集中、チケット確認が遅延'],
    ['t2', f('20:00・{0}人 ＝ {1} Gbps ＞ 容量', num(LV_ACT), num(LV_D_ACT))],
    ['t3', f('20:04・再バッファリング{0}%（通常{1}%）', LV_REBUF[1].toFixed(1), LV_REBUF[0].toFixed(1))],
    ['t4', f('20:09・最高画質を制限 → {0} Gbps', num(LV_D_FIX))],
    ['t5', '20:15・状況ページ ＋ 見逃し配信を延長'],
    ['b2', ''],
    ['h3', '# レビュー（ブレームレス）'],
    ['r1', '直前のチケット販売が容量計画に反映されていなかった'],
    ['r2', '対策：販売と容量を連動、2倍で試験'],
    ['take', '→ 起こりうるピークに備えて計画する']
  ]);
  var LV_BX = [['計画', LV_D_PLAN, 'blue'], ['実績', LV_D_ACT, 'red'], ['対処後', LV_D_FIX, 'green']];
  var LV_B = ids('mdr-lv-b', 3), LV_BL = ids('mdr-lv-l', 3);
  var LV_ALL = LV_B.concat(LV_BL, ['mdr-lv-cap', 'mdr-lv-capl', 'mdr-lv-ax', 'mdr-lv-ic', 'mdr-lv-q', 'mdr-lv-k0', 'mdr-lv-k1', 'mdr-lv-k2', 'mdr-lv-side', 'mdr-lv-moral']);
  var LV_BASE = 300, LV_PX = 0.12, LV_X = 30;
  var lvH = function (g) { return Math.round(g * LV_PX); };
  /* tiles: viewers, Gbps, rebuffer for phase p: 0 plan, 1 peak, 2 fixed */
  var lvTiles = function (a, p) {
    var v = p === 0 ? LV_PLAN : LV_ACT, g = [LV_D_PLAN, LV_D_ACT, LV_D_FIX][p], r = LV_REBUF[p];
    a.text('mdr-lv-k0', '<small>視聴者数</small><b>' + num(v) + '</b><i>' + (p === 0 ? '予測' : 'ライブ') + '</i>');
    a.text('mdr-lv-k1', '<small>通信量</small><b>' + num(g) + '</b><i>' + f('Gbps（容量 {0}）', num(LV_CAP)) + '</i>');
    a.text('mdr-lv-k2', '<small>再バッファリング</small><b>' + r.toFixed(1) + '%</b><i>視聴時間に占める割合</i>');
    tone(a, 'mdr-lv-k1', g > LV_CAP ? 'red' : 'green');
    tone(a, 'mdr-lv-k2', r > 1 ? 'red' : 'green');
  };
  var lvBars = function (n) { return LV_B.slice(0, n).concat(LV_BL.slice(0, n)).join(' ') + ' mdr-lv-cap mdr-lv-capl mdr-lv-ax'; };
  var LV_K = 'mdr-lv-k0 mdr-lv-k1 mdr-lv-k2';
  var lvStep = scene(lv, LV_ALL, [], 'mdr-lv-side');
  S.push({
    level: 'pro', id: 'me-live-incident', title: 'インシデント：ピーク時のライブコンサート配信', pillar: '運用', file: 'live-incident.md',
    tag: 'ライブイベントは容量計画を壊します。<b>ボトルネック</b>を見つけ、素早く需要を減らし、視聴者に伝え、後で<b>プロセス</b>を直します。',
    code: lv.code,
    html:
      LV_BX.map(function (r, k) {
        var h = lvH(r[1]);
        return I('mdr-lv-b' + k, LV_X + 20 + k * 100, LV_BASE - h, '<span>' + num(r[1]) + '</span>', { w: 70, h: h, cls: 'mde-bar mde-vbar ' + r[2] + ' hidden' }) +
          I('mdr-lv-l' + k, LV_X + 5 + k * 100, LV_BASE + 6, r[0], { w: 100, cls: 'mde-tick hidden' });
      }).join('') +
      I('mdr-lv-ax', LV_X, LV_BASE, '', { w: 320, h: 2, cls: 'mde-axis hidden' }) +
      I('mdr-lv-cap', LV_X, LV_BASE - lvH(LV_CAP), '', { w: 320, h: 2, cls: 'mdr-lv-capline hidden' }) +
      I('mdr-lv-capl', LV_X + 200, LV_BASE - lvH(LV_CAP) - 22, f('容量 {0} Gbps', num(LV_CAP)), { w: 120, cls: 'mde-tick hidden' }) +
      I('mdr-lv-k0', 372, 60, '', { w: 116, cls: 'mde-kpi blue hidden' }) +
      I('mdr-lv-k1', 372, 150, '', { w: 116, cls: 'mde-kpi green hidden' }) +
      I('mdr-lv-k2', 372, 240, '', { w: 116, cls: 'mde-kpi green hidden' }) +
      I('mdr-lv-ic', 0, 10, '', { w: 360, cls: 'mde-tag red hidden' }) +
      I('mdr-lv-q', 0, 340, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      side('mdr-lv-side') +
      moral('mdr-lv-moral', '起こりうるピークに備え、販売データを容量と連動させる'),
    steps: [
      lvStep({ k: ['h1', 'p1', 'p2'], say: f('Kumo Liveは土曜日のコンサートのオンラインチケットを販売しています。計画は{0}人 × {1} Mbps ＝ <b>{2} Gbps</b>で、2つのCDNの合計容量は{3} Gbpsです。', num(LV_PLAN), LV_TOP, num(LV_D_PLAN), num(LV_CAP)),
        h: '容量計画', li: [f('余裕：({0} − {1}) ÷ {0} ＝ {2}%。', num(LV_CAP), num(LV_D_PLAN), LV_HEAD), 'CDNが2つあれば、1つが落ちても通信をもう1つに移せます。'],
        on: lvBars(1) + ' ' + LV_K, pre: function (a) { lvTiles(a, 0); }, wait: 4000 }),
      lvStep({ k: ['h2', 't1'], say: '開演30分前の19:30、全員が一斉にログインします。<b>チケット確認</b>（視聴権）サービスが遅くなり、一部のログインが失敗します。',
        h: '最初の警告', li: ['<b>待合室</b>は、視聴者を一度にではなく一定のペースで入れます。', '映像配信だけでなく、ログインと視聴権も負荷試験が必要です。'],
        on: lvBars(1) + ' ' + LV_K + ' mdr-lv-q', pre: function (a) { lvTiles(a, 0); a.text('mdr-lv-q', '19:30・ログインエラー増加 → 待合室を有効化'); } }),
      lvStep({ k: ['t2'], say: f('20:00、視聴者は{1}人ではなく<b>{0}</b>人です。需要は{2} Gbpsで、容量{3} Gbpsを超えています。', num(LV_ACT), num(LV_PLAN), num(LV_D_ACT), num(LV_CAP)),
        h: '容量オーバー', li: ['エッジサーバーが満杯になり、プレーヤーがセグメントを間に合うように取得できません。', '視聴者には回転するアイコンが表示されます：<b>再バッファリング</b>。'],
        on: lvBars(2) + ' ' + LV_K, pre: function (a) { lvTiles(a, 1); }, fx: function (a) { a.flash('mdr-lv-b1'); } }),
      lvStep({ k: ['t3'], say: f('再バッファリングが{0}%から<b>{1}%</b>に跳ね上がります。当番のリーダーが<b>インシデント</b>を宣言し、インシデントコマンダーを指名します。', LV_REBUF[0].toFixed(1), LV_REBUF[1].toFixed(1)),
        h: 'インシデントを宣言する', li: ['指揮官1人が決め、他のメンバーが調査し、1人が連絡を担当します。', '対応しながら時系列を書き残します。レビューに使います。'],
        on: lvBars(2) + ' ' + LV_K + ' mdr-lv-ic', pre: function (a) { lvTiles(a, 1); a.text('mdr-lv-ic', 'インシデント・重大度1・ライブイベントの品質低下'); } }),
      lvStep({ k: ['t4'], say: f('最も速く安全な対処：<b>最高画質を制限</b>します。平均{0} Mbpsなら、{1}人に必要なのは{2} Gbpsで、容量に収まります。', LV_CAP_TOP, num(LV_ACT), num(LV_D_FIX)),
        h: 'まず需要を減らす', li: ['ABRラダーの最上段を外すのは設定変更1つです。', '少しぼやけた映像は、止まった映像よりずっとましです。'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-ic', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-ic', 'インシデント・緩和済み・最高画質を制限'); }, fx: function (a) { a.flash('mdr-lv-b2'); } }),
      lvStep({ k: ['t4'], say: f('通信は容量に応じて2つのCDNに振り分け直されます。再バッファリングは数分で<b>{0}%</b>に下がります。', LV_REBUF[2].toFixed(1)),
        h: '負荷を分散する', li: [f('CDN Aが{0}%、CDN Bが{1}%を担います。', LV_CDN[0][1] * 100 / LV_CAP, LV_CDN[1][1] * 100 / LV_CAP), '安定と判断する前に、15分間指標を見守ります。'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-ic', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-ic', 'インシデント・緩和済み・最高画質を制限'); } }),
      lvStep({ k: ['t5'], say: '連絡：アプリ内の状況メッセージ、SNSへの投稿、そしてチケット購入者がもう一度見られるよう<b>見逃し配信</b>の期間を延長します。',
        h: '視聴者を大切にする', li: ['何が起きて何をしているかを、平易な言葉で伝えます。', 'お金を払った視聴者は、公正な救済策が素早く決まることを期待します。'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-q', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-q', '20:15・状況メッセージ送信・見逃し配信を14日間に延長'); } }),
      lvStep({ k: ['h3', 'r1'], say: '<b>ブレームレス・レビュー</b>で根本原因がわかります。最後の2日間でチケット販売が急増したのに、容量計画は1週間前の数字を使っていました。',
        h: '根本原因', li: ['ブレームレス：責める人ではなく、プロセスの穴を探します。', '技術的な対処はうまくいき、計画のプロセスが失敗していました。'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-q', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-q', '根本原因：容量計画が開演7日前に固定されていた'); } }),
      lvStep({ k: ['r2', 'take'], say: '対策：リアルタイムのチケット販売を容量計画に反映し、ログインと映像を予測の<b>2倍</b>で負荷試験し、画質制限をランブックの手順として事前に合意しておきます。',
        h: 'まとめ', li: ['ライブはやり直しがきかない：起こりうるピークに備えて計画する。', '需要を減らす打ち手を開演前に用意しておく。'],
        on: lvBars(3) + ' ' + LV_K + ' mdr-lv-q mdr-lv-moral', pre: function (a) { lvTiles(a, 2); a.text('mdr-lv-q', '対策：販売 → 容量・2倍で試験・画質制限をランブックに'); }, wait: 4200 })
    ]
  });

  /* ======================= 3. Client case: license or go direct overseas ======================= */
  /* Hoshi Comics (fictional publisher). Three years, ¥ million. */
  var GL_LIC = 300, GL_TEAM = 20;                                   /* licence fee a year, small rights team a year */
  var GL_SUBS = [100, 250, 400];                                    /* thousand subscribers (base case) */
  var GL_ARPU = 7200, GL_TECH = 500, GL_MKT = [800, 700, 600], GL_FEE = 10;   /* ¥ a year per subscriber, platform ¥m/yr, marketing, payment fees % */
  var glA = function () { return [0, 1, 2].map(function () { return GL_LIC - GL_TEAM; }); };
  var glB = function (scale) {
    return GL_SUBS.map(function (s, y) { var rev = s * scale * GL_ARPU / 1000; return rev - GL_TECH - GL_MKT[y] - rev * GL_FEE / 100; });
  };
  var GL_AN = glA(), GL_BN = glB(1), GL_BL = glB(0.5);
  var GL_AT = sum(GL_AN), GL_BT = sum(GL_BN), GL_LT = sum(GL_BL);
  if (GL_AT !== 840 || GL_BN.join() !== '-652,420,1492' || GL_BT !== 1260 || GL_BL.join() !== '-976,-390,196' || GL_LT !== -1170) throw new Error('me-global-launch: data');
  var gl = notes('me-global-launch', [
    ['h1', '# クライアント：Hoshi Comics・海外展開'],
    ['q1', 'カタログをライセンスするか、自社サービスを始めるか？'],
    ['b1', ''],
    ['h2', '# 案A・グローバルプラットフォームにライセンス'],
    ['a1', f('年¥{0}m − チーム ¥{1}m → 3年で¥{2}m', GL_LIC, GL_TEAM, GL_AT)],
    ['h3', '# 案B・消費者に直接販売（D2C）'],
    ['b2', f('会員 {0}k → {1}k → {2}k、年¥{3}', GL_SUBS[0], GL_SUBS[1], GL_SUBS[2], num(GL_ARPU))],
    ['b3', f('費用：プラットフォーム¥{0}m、マーケティング、手数料{1}%', GL_TECH, GL_FEE)],
    ['b4', f('純額 {0} / {1} / {2} → 3年で¥{3}m', GL_BN[0], GL_BN[1], num(GL_BN[2]), num(GL_BT))],
    ['b5', f('会員が半分 → ¥{0}m', num(GL_LT))],
    ['b6', ''],
    ['h4', '# 隠れた制約'],
    ['c1', '委員会作品：全メンバーの合意が必要'],
    ['c2', '既存の独占ライセンスが一部の地域をふさぐ'],
    ['b7', ''],
    ['h5', '# 提案'],
    ['r1', 'ハイブリッド：広くライセンスし、1地域でD2Cを試す'],
    ['r2', 'ゲート：1年目の目標を達成した場合のみ拡大'],
    ['take', '→ 1つの予測ではなく、上振れと下振れを比べる']
  ]);
  var GL_Z = 200, GL_PX = 0.08, GL_X0 = 40;
  var glBar = function (id, y, v, k, tone_) {
    var h = Math.max(2, Math.round(Math.abs(v) * GL_PX));
    return I(id, GL_X0 + y * 150 + k * 44, v >= 0 ? GL_Z - h : GL_Z, '', { w: 40, h: h, cls: 'mde-bar mde-vbar ' + tone_ + ' hidden' });
  };
  var GL_A = ids('mdr-gl-a', 3), GL_B = ids('mdr-gl-b', 3), GL_L = ids('mdr-gl-l', 3), GL_Y = ids('mdr-gl-y', 3), GL_V = ids('mdr-gl-v', 9);
  var GL_ALL = GL_A.concat(GL_B, GL_L, GL_Y, GL_V, ['mdr-gl-ax', 'mdr-gl-brief', 'mdr-gl-ta', 'mdr-gl-tb', 'mdr-gl-tl', 'mdr-gl-con', 'mdr-gl-rec', 'mdr-gl-side', 'mdr-gl-moral']);
  /* value labels above or below each bar */
  var glLab = function (a, set) {
    [GL_AN, GL_BN, GL_BL].forEach(function (arr, k) {
      arr.forEach(function (v, y) {
        var h = Math.max(2, Math.round(Math.abs(v) * GL_PX)), id = 'mdr-gl-v' + (k * 3 + y);
        a.text(id, num(v));
        a.css(id, 'left', (GL_X0 + y * 150 + k * 44 - 10) + 'px');
        a.css(id, 'top', (v >= 0 ? GL_Z - h - 16 : GL_Z + h + 2) + 'px');
      });
    });
  };
  var glVals = function (sets) { var o = []; sets.forEach(function (k) { o = o.concat(GL_V.slice(k * 3, k * 3 + 3)); }); return o.join(' '); };
  var GL_AX = 'mdr-gl-ax ' + GL_Y.join(' ');
  var glStep = scene(gl, GL_ALL, [], 'mdr-gl-side');
  S.push({
    level: 'pro', id: 'me-global-launch', title: 'クライアント事例：海外はライセンスか直接展開か？', pillar: '戦略', file: 'global-launch.md',
    tag: '日本の出版社が海外のファンを求めています。<b>ライセンス</b>は安全な使用料をもたらし、<b>直接サービス</b>はもっと稼げる可能性がある一方、大きく損をすることもあります。',
    code: gl.code,
    html:
      I('mdr-gl-brief', 0, 8, '<b>Hoshi Comics</b>・アニメ40作品・2つの選択肢', { w: 486, cls: 'mde-tag purple hidden' }) +
      I('mdr-gl-ax', GL_X0 - 10, GL_Z, '', { w: 450, h: 2, cls: 'mde-axis hidden' }) +
      [0, 1, 2].map(function (y) {
        return glBar('mdr-gl-a' + y, y, GL_AN[y], 0, 'blue') + glBar('mdr-gl-b' + y, y, GL_BN[y], 1, 'green') + glBar('mdr-gl-l' + y, y, GL_BL[y], 2, 'red') +
          I('mdr-gl-y' + y, GL_X0 + y * 150, 296, f('{0}年目', y + 1), { w: 150, cls: 'mde-tick hidden' });
      }).join('') +
      GL_V.map(function (id) { return I(id, 0, 0, '', { w: 60, cls: 'mde-tick hidden' }); }).join('') +
      I('mdr-gl-ta', 0, 318, f('A・ライセンス：<b>¥{0}m</b>', GL_AT), { w: 240, cls: 'mde-tag blue hidden' }) +
      I('mdr-gl-tb', 246, 318, f('B・D2C基本：<b>¥{0}m</b>', num(GL_BT)), { w: 240, cls: 'mde-tag green hidden' }) +
      I('mdr-gl-tl', 246, 358, f('B・ユーザー半分：<b>−¥{0}m</b>', num(-GL_LT)), { w: 240, cls: 'mde-tag red hidden' }) +
      I('mdr-gl-con', 0, 46, '', { w: 486, cls: 'card amber hidden' }) +
      I('mdr-gl-rec', 0, 46, '', { w: 486, cls: 'card green hidden' }) +
      side('mdr-gl-side') +
      moral('mdr-gl-moral', '上振れと下振れを比べ、そのうえでゲートを設ける'),
    steps: [
      glStep({ k: ['h1', 'q1'], say: 'クライアントの<b>Hoshi Comics</b>は、海外のファンが求めるアニメを40作品持っています。グローバルプラットフォームに<b>ライセンス</b>すべきか、<b>自社</b>サービスを始めるべきでしょうか。',
        h: '依頼内容', li: ['あなたはコンサルタントです。数字と提案をまとめます。', 'まずクライアントと問いと期間（3年）を合意します。'],
        on: 'mdr-gl-brief', pre: function (a) { glLab(a); }, wait: 3800 }),
      glStep({ k: ['h2', 'a1'], say: f('案A：グローバルプラットフォームが<b>年¥{0}m</b>を払います。小さな権利チームの費用を引くとHoshiの手元に年¥{1}m、3年で<b>¥{2}m</b>です。', GL_LIC, GL_LIC - GL_TEAM, GL_AT),
        h: '案A・ライセンス', li: ['安全でシンプル：使用料は契約で固定です。', 'ただし、視聴者とそのデータはプラットフォームのものになります。'],
        on: 'mdr-gl-brief mdr-gl-ta ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + glVals([0]), pre: function (a) { glLab(a); } }),
      glStep({ k: ['h3', 'b2'], say: f('案B：<b>消費者に直接販売する</b>サービスを始めます。計画は{0}k、{1}k、そして{2}k人の会員が年¥{3}を払うというものです。', GL_SUBS[0], GL_SUBS[1], GL_SUBS[2], num(GL_ARPU)),
        h: '案B・D2C', li: ['Hoshiがファン、データ、ブランドを持てます。', 'その代わり、プラットフォーム、マーケティング、決済の費用を払います。'],
        on: 'mdr-gl-brief mdr-gl-ta ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + glVals([0]), pre: function (a) { glLab(a); } }),
      glStep({ k: ['b3', 'b4'], say: f('1年目は<b>¥{0}m</b>の赤字（プラットフォームと立ち上げのマーケティング）ですが、その後黒字になり、基本ケースでは3年で<b>¥{1}m</b>です。', -GL_BN[0], num(GL_BT)),
        h: 'Jカーブ', li: [f('1年目：収益¥{0}m − プラットフォーム¥{1}m − マーケティング¥{2}m − 手数料。', num(GL_SUBS[0] * GL_ARPU / 1000), GL_TECH, GL_MKT[0]), '最初は赤字、後で利益：典型的なJカーブです。'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + glVals([0, 1]), pre: function (a) { glLab(a); }, fx: function (a) { a.flash('mdr-gl-b0'); } }),
      glStep({ k: ['b4', 'a1'], say: f('基本ケースではBがAを<b>¥{0}m</b>上回ります。しかし基本ケースは1つの予測にすぎません。', num(GL_BT - GL_AT)),
        h: 'ここで止まらない', li: ['新サービスの予測は楽観的すぎることがよくあります。', '会員が計画の半分だったら？と問いましょう。'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + glVals([0, 1]), pre: function (a) { glLab(a); } }),
      glStep({ k: ['b5'], say: f('<b>会員が半分</b>だと、Bは3年で<b>¥{0}m</b>の赤字です。上振れと下振れの差はとても大きいです。', num(-GL_LT)),
        h: '下振れケース', li: ['固定費（プラットフォーム、マーケティング）はユーザーが減っても縮みません。', 'クライアントには1つの数字ではなく、幅を示します。'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb mdr-gl-tl ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + GL_L.join(' ') + ' ' + glVals([0, 1, 2]), pre: function (a) { glLab(a); }, fx: function (a) { a.flash('mdr-gl-tl'); } }),
      glStep({ k: ['h4', 'c1', 'c2'], say: '次に日本特有の落とし穴です。多くの作品は<b>製作委員会</b>のもので、一部の地域は<b>独占ライセンス</b>でふさがっています。',
        h: 'まず権利', li: ['海外権利を変える前に、委員会の全メンバーの同意が必要なことがあります。', '正式な決定の前に、非公式に合意を固める<b>根回し</b>の時間を見込みましょう。'],
        on: 'mdr-gl-brief mdr-gl-con', pre: function (a) { glLab(a); a.text('mdr-gl-con', hd('隠れた制約') + li('委員会作品：海外権利はメンバー1社の窓口にあることが多い') + li('一部の地域で独占ライセンスがまだ続いている') + li('言語ごとの字幕と吹き替えに費用と時間がかかる')); } }),
      glStep({ k: ['h5', 'r1', 'r2'], say: '提案は<b>ハイブリッド</b>です。ほとんどの地域ではライセンスを続け、Hoshiが明確な権利を持つ1地域で直接サービスを試し、<b>継続・中止のゲート</b>を設けます。',
        h: '提案', li: ['パイロットで、大きな支出の前に実際の会員数を確かめます。', 'ゲート：1年目の会員数と解約率が合意した目標に達した場合のみ拡大します。'],
        on: 'mdr-gl-brief mdr-gl-rec', pre: function (a) { glLab(a); a.text('mdr-gl-rec', hd('ハイブリッド案') + li('ほとんどの地域でライセンスを更新（安全な収入）') + li('権利のはっきりした1地域でD2Cを試す') + li('12か月後のゲート：会員数、解約率、CACを計画と比較')); } }),
      glStep({ k: ['take'], say: 'クライアントワークの教訓：<b>両方のケース</b>を示し、<b>権利の制約</b>を早めに明らかにし、大きな賭けをゲート付きの段階に分けることです。',
        h: 'まとめ', li: ['1つの予測ではなく、上振れと下振れ。', '日本では、権利と合意形成がスケジュールを左右することがあります。'],
        on: 'mdr-gl-brief mdr-gl-ta mdr-gl-tb mdr-gl-tl mdr-gl-moral ' + GL_AX + ' ' + GL_A.join(' ') + ' ' + GL_B.join(' ') + ' ' + GL_L.join(' ') + ' ' + glVals([0, 1, 2]), pre: function (a) { glLab(a); }, wait: 4200 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-production-committee': {
      facts: [['製作委員会（せいさくいいんかい）', '製作委員会：共同で作品に出資し、その権利を分け合う会社の集まり'], ['窓口（まどぐち）', '1つのチャネル（ウィンドウ）を運営し、手数料を受け取るメンバーの権利'],
        ['回収（リクープ）', '利益を分ける前に出資を回収すること'], ['出資比率（持分）', '出資に占めるメンバーの割合。利益の取り分にもなる']],
      pitfalls: ['スタジオのヒットをスタジオの利益と読む。スタジオの出資はわずか、またはゼロのことがあります。',
        'どのメンバーがその窓口を持つか確認せずに、海外取引を計画する。',
        '窓口手数料が利益分配より先に支払われることを忘れる。'],
      uses: ['日本の作品のライセンスに誰が署名できるかを、海外パートナーに説明する。', 'ヒットや失敗のときに各メンバーが得る額をモデル化する。'],
      interview: [{ q: '利益の取り分が小さいのに、会社が製作委員会に参加するのはなぜですか？', a: '窓口のためです。玩具メーカーは商品化権を、音楽レーベルはサウンドトラックを得て、分け合う利益が小さくても、それぞれの分野で手数料と事業を得ます。共同出資は失敗のリスクも分散します。' }]
    },
    'me-live-incident': {
      facts: [['再バッファリング率', '映像の読み込みを待っていた時間が視聴時間に占める割合'], ['インシデントコマンダー', '対応を指揮し、意思決定をする1人'],
        ['待合室', 'ユーザーを制御したペースで入れる行列'], ['ブレームレス・レビュー', '責める人ではなく、プロセスの原因を探す事後レビュー'],
        ['マルチCDN', '複数のCDNを使い、通信を分散したり移したりできるようにすること']],
      pitfalls: ['映像配信は負荷試験するのに、ログインと視聴権はしない。',
        '販売が動いているのに、ライブイベントの数日前に容量計画を固定する。',
        '黙って対処し、お金を払った視聴者に何も伝えない。'],
      uses: ['スポーツ、コンサート、eスポーツのライブ配信を運営する。', '大型プレミア公開のランブックを書く。'],
      interview: [{ q: 'ライブイベント中に需要がCDNの容量を超えました。最初の一手は何ですか？', a: 'たとえば最高ビットレートを制限して、素早く安全に需要を減らし、CDN間で通信を振り分け直します。それから安定させ、視聴者に伝え、レビューで原因となった計画の穴を直します。' }]
    },
    'me-global-launch': {
      facts: [['D2C', 'D2C（Direct-to-consumer）：自社サービスで視聴者に直接販売すること'], ['Jカーブ', '最初の数年は赤字で、その後利益が増えていくこと'],
        ['下振れケース', '弱めの前提を置いた予測。どれだけ失う可能性があるかを見るために使う'], ['ステージゲート', '合意した結果に基づく、あらかじめ決めた継続・中止の判断'],
        ['根回し（ねまわし）', '正式な決定の前に、非公式に合意を固めること']],
      pitfalls: ['クライアントに基本ケースだけを示す。',
        '会員数が足りなくても固定費は変わらないことを無視する。',
        '各作品の海外権利を誰が持つか確認する前に、立ち上げを計画する。'],
      uses: ['出版社、スタジオ、放送局に国際戦略を助言する。', '大きな投資をゲート付きのパイロットとして組み立てる。'],
      interview: [{ q: 'クライアントはD2Cの上振れに夢中です。判断のバランスをどう保ちますか？', a: '基本ケースと下振れケースを並べ、それを左右する前提を明示し、明確なゲート基準のあるパイロットを提案します。そうすれば上振れの可能性を残しつつ、予測が外れたときの損失に上限を設けられます。' }]
    }
  });
})();
