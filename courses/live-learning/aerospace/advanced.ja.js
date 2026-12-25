/* Aerospace & Defence Basics track: Advanced lessons (level 'adv').
 * Regulations, risks, digital and AI: certification and safety targets, quality and nonconformance with export
 * control, and predictive maintenance with its limits.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark below), so a deep link or a jump looks like playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Rules are summarised for learning, not for compliance work.
 * CSS: core.css (shared kit classes aes-) and advanced.css (this level's ids and classes aea-). */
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
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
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
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Certification ======================= */
  /* failure condition severity: [name, exponent of the max probability per flight hour (null = no number), software level, tone] */
  var CE_SEV = [['壊滅的', -9, 'A', 'red'], ['危険', -7, 'B', 'amber'], ['重大', -5, 'C', 'purple'], ['軽微', null, 'D', 'blue'], ['安全への影響なし', null, 'E', 'gray']];
  var CE_FLEET = 1000, CE_FH = 3000, CE_HRS = CE_FLEET * CE_FH;
  var CE_EXP = CE_HRS * Math.pow(10, CE_SEV[0][1]);
  var CE_YRS = Math.round(1 / CE_EXP);
  if (CE_HRS !== 3000000 || Math.abs(CE_EXP - 0.003) > 1e-12 || CE_YRS !== 333) throw new Error('aero-certification: data');
  var ce = notes('aero-certification', [
    ['h1', '# 引き渡しの前と後にある4つの承認'],
    ['tc', '型式証明：設計が基準を満たしている'],
    ['pa', '製造承認：工場が設計どおりに製造する'],
    ['ac', '耐空証明：機体1機ごとに1枚'],
    ['ca', '継続的耐空性：承認された会社による整備'],
    ['b1', ''],
    ['h2', '# 誰が承認するか'],
    ['reg', 'FAA（米国）· EASA（EU）· JCAB（日本）'],
    ['val', '二国間協定：ある当局の審査を別の当局が認める'],
    ['b2', ''],
    ['h3', '# どこまで安全なら十分か'],
    ['sev', '影響が重いほど、許される確率は低い'],
    ['cat', '壊滅的：極めてまれ、飛行1時間あたり約10⁻⁹'],
    ['fleet', f('{0}機 × {1}時間 = 年間{2}時間 → 年間{3}件', num(CE_FLEET), num(CE_FH), num(CE_HRS), CE_EXP)],
    ['dal', 'ソフトウェアのレベルA〜Eも同じ尺度に従う'],
    ['b3', ''],
    ['jp', '# 型式証明 katashiki shōmei · 耐空証明 taikū shōmei']
  ]);
  var CE_GT = [['型式証明', '設計が承認される', 'purple'], ['製造承認', '工場が製造してよい', 'blue'],
    ['耐空証明', '機体1機ごと', 'green'], ['継続的耐空性', '一生にわたって安全', 'amber']];
  var CE_G = ids('aea-ce-g', 4), CE_W = ids('aea-ce-w', 3), CE_R = ids('aea-ce-r', 3);
  var CE_ALL = CE_G.concat(CE_R, ['aea-ce-tbl', 'aea-ce-fleet', 'aea-ce-side', 'aea-ce-moral']);
  var ceP = function (e) { return e === null ? '起こりうる' : '10<sup>' + e + '</sup>'; };
  /* table with the first n rows; hl = row to highlight */
  var ceTable = function (n, hl, dal) {
    return '<table><tr><th>故障の影響</th><th class="n">飛行1時間あたりの上限</th>' + (dal ? '<th class="n">ソフトウェア</th>' : '') + '</tr>' +
      CE_SEV.slice(0, n).map(function (r, k) {
        return '<tr' + (k === hl ? ' class="aes-hl"' : '') + '><td>' + r[0] + '</td><td class="n">' + (r[1] === null && k === 4 ? '—' : ceP(r[1])) + '</td>' +
          (dal ? '<td class="n">DAL ' + r[2] + '</td>' : '') + '</tr>';
      }).join('') + '</table>';
  };
  var CE_GATES = CE_G.join(' ');
  S.push({
    level: 'adv', id: 'aero-certification', title: '型式証明と安全目標', pillar: '規制', file: 'certification.md',
    tag: '<b>設計</b>、<b>工場</b>、1機ごとの<b>機体</b>、そしてその<b>整備</b>が承認されなければ、何も飛べません。',
    code: ce.code,
    html: svg(CE_W.map(function (w, k) { var x = 20 + k * 192 + 180; return wire(w, 'M ' + x + ' 57 L ' + (x + 10) + ' 57', {}); }).join('')) +
      CE_GT.map(function (r, k) { return box('aea-ce-g' + k, 20 + k * 192, 24, 180, 66, r[0], r[1], r[2]); }).join('') +
      [['FAA', '米国'], ['EASA', '欧州連合'], ['JCAB', '日本']].map(function (r, k) {
        return I('aea-ce-r' + k, 20 + k * 190, 104, '<b>' + r[0] + '</b> · ' + r[1], { w: 180, cls: 'aes-tag gray hidden' });
      }).join('') +
      I('aea-ce-tbl', 20, 150, '', { w: 430, cls: 'aes-tbl hidden' }) +
      I('aea-ce-fleet', 20, 330, '', { w: 430, cls: 'aes-tag purple hidden' }) +
      side('aea-ce-side', 470, 150, 310) +
      moral('aea-ce-moral', 0, 404, 800, '故障の影響が重いほど、より起こりにくくなければならず、その証明も難しくなる'),
    steps: [
      { line: ce.at('h1', 'tc'), say: 'まず<b>設計</b>が承認されます。メーカーは解析、試験、飛行試験で耐空性基準を満たすことを示します。これが<b>型式証明</b>です。', run: function (a) {
        a.text('aea-ce-side', hd('型式証明') + li('新しい旅客機では、これに<b>何年も</b>かかり、試験報告書は数千件にもなります。') +
          li('後からの設計変更にも、それぞれ承認が必要です。'));
        paint(a, CE_ALL, 'aea-ce-g0 aea-ce-side');
        wires(a, CE_W, '');
        mark(a, CE_G, ['aea-ce-g0'], 'aes-on');
      }, wait: 4000 },
      { line: ce.at('pa'), say: '次に、承認された設計どおりの機体を作れるよう、完全な品質システムを持つ<b>工場</b>が承認されます。', run: function (a) {
        a.text('aea-ce-side', hd('製造承認') + li('当局は品質システム、サプライヤー、記録を監査します。'));
        paint(a, CE_ALL, 'aea-ce-g0 aea-ce-g1 aea-ce-side');
        wires(a, CE_W, 'aea-ce-w0');
        mark(a, CE_G, ['aea-ce-g1'], 'aes-on');
      }, wait: 3600 },
      { line: ce.at('ac'), say: '完成した機体には1機ずつ<b>耐空証明</b>が出ます。この機体が設計どおりで、安全に飛べることの証明です。', run: function (a) {
        a.text('aea-ce-side', hd('耐空証明') + li('求められる<b>整備</b>が続けられている間だけ有効です。'));
        paint(a, CE_ALL, 'aea-ce-g0 aea-ce-g1 aea-ce-g2 aea-ce-side');
        wires(a, CE_W, 'aea-ce-w0 aea-ce-w1');
        mark(a, CE_G, ['aea-ce-g2'], 'aes-on');
      }, wait: 3600 },
      { line: ce.at('ca'), say: 'その後は<b>継続的耐空性</b>です。承認された整備組織が安全を保ち、すべての作業を記録します。', run: function (a) {
        a.text('aea-ce-side', hd('継続的耐空性') + li('当局が命じる必須の改修、<b>耐空性改善通報</b>（AD）も含まれます。'));
        paint(a, CE_ALL, CE_GATES + ' aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, ['aea-ce-g3'], 'aes-on');
      }, wait: 3800 },
      { line: ce.at('h2', 'reg', 'val'), say: '国ごとに当局があります。米国は<b>FAA</b>、欧州は<b>EASA</b>、日本は<b>JCAB</b>です。二国間協定により、同じ審査を二重に行わずに済みます。', run: function (a) {
        a.text('aea-ce-side', hd('航空当局') + li('設計国の当局が主導し、ほかの当局はその証明を<b>認証（バリデーション）</b>します。') +
          li('JCABは日本の国土交通省航空局です。'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4200 },
      { line: ce.at('h3', 'sev'), say: '設計の中で、起こりうる故障はすべてその<b>影響</b>で格付けされます。影響が重いほど、起こりにくくなければなりません。', run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, -1, false));
        a.text('aea-ce-side', hd('安全性評価') + li('技術者は故障状態を洗い出し、部品の故障率を組み合わせてそれぞれの確率を見積もります。'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4000 },
      { line: ce.at('cat'), say: '大型機では、<b>壊滅的</b>な故障状態は「極めてまれ」でなければなりません。目安は飛行<b>10億時間に1回</b>程度です。', run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, 0, false));
        a.text('aea-ce-side', hd('壊滅的') + li('10<sup>−9</sup> = 飛行1,000,000,000時間に1回。') +
          li('確率にかかわらず、単一の故障でそれが起きてはなりません。'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4200 },
      { line: ce.at('fleet'), say: f('なぜこれほど厳しいのでしょう。{0}機の機体は年間<b>{1}時間</b>飛びます。10⁻⁹なら年間{2}件、つまり<b>約{3}年に1回</b>です。', num(CE_FLEET), num(CE_HRS), CE_EXP, CE_YRS), run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, 0, false));
        a.text('aea-ce-fleet', f('{0}機 × {1}時間 = 年間{2}時間 × 10<sup>−9</sup> = 年間{3}件 ≈ {4}年に1回', num(CE_FLEET), num(CE_FH), num(CE_HRS), CE_EXP, CE_YRS));
        a.text('aea-ce-side', hd('機体全体で見る') + li('1機の航空機には多くの故障状態があるので、全体を安全にするには一つひとつを非常にまれにする必要があります。'));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-fleet aea-ce-side');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4400 },
      { line: ce.at('dal', 'jp'), say: 'ソフトウェアも同じ尺度に従います。故障が壊滅的になりうるコードは<b>レベルA</b>で、開発と試験が最も厳しくなります。', run: function (a) {
        a.text('aea-ce-tbl', ceTable(5, 0, true));
        a.text('aea-ce-fleet', f('{0}機 × {1}時間 = 年間{2}時間 × 10<sup>−9</sup> = 年間{3}件 ≈ {4}年に1回', num(CE_FLEET), num(CE_FH), num(CE_HRS), CE_EXP, CE_YRS));
        a.text('aea-ce-side', hd('ソフトウェアのレベル') + li('DAL = 設計保証レベル。A（最高）からEまで。') +
          li(jp('型式証明', 'katashiki shōmei', '型式証明')) + li(jp('耐空証明', 'taikū shōmei', '耐空証明')));
        paint(a, CE_ALL, CE_GATES + ' ' + CE_R.join(' ') + ' aea-ce-tbl aea-ce-fleet aea-ce-side aea-ce-moral');
        wires(a, CE_W, CE_W.join(' '));
        mark(a, CE_G, [], 'aes-on');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Quality, nonconformance and export control ======================= */
  var QR_INSP = 2000;
  var QR_DISP = [['そのまま使用', 10, 'blue'], ['手直し', 22, 'green'], ['修理', 8, 'amber'], ['廃却', 10, 'red']];
  var QR_NC = sum(QR_DISP.map(function (r) { return r[1]; }));
  var QR_PCT = (100 * QR_NC / QR_INSP).toFixed(1);
  var QR_SCOST = 1200, QR_SCRAP = QR_DISP[3][1] * QR_SCOST;
  if (QR_NC !== 50 || QR_PCT !== '2.5' || QR_SCRAP !== 12000) throw new Error('aero-quality-risk: data');
  var qr = notes('aero-quality-risk', [
    ['h1', '# 部品工場のある1か月（架空）'],
    ['insp', f('{0}個を検査 · 公差外{1}個（{2}%）', num(QR_INSP), QR_NC, QR_PCT)],
    ['quar', '隔離：札を付けて分け、決して混ぜない'],
    ['mrb', 'MRB：技術部門と品質部門が一緒に決める'],
    ['disp', f('そのまま使用{0} · 手直し{1} · 修理{2} · 廃却{3}', QR_DISP[0][1], QR_DISP[1][1], QR_DISP[2][1], QR_DISP[3][1])],
    ['scr', f('廃却：{0} × ${1} = ${2}、部品は破壊する', QR_DISP[3][1], num(QR_SCOST), num(QR_SCRAP))],
    ['rc', '根本原因と是正処置で再発を防ぐ'],
    ['b1', ''],
    ['h2', '# すべての部品への信頼'],
    ['trc', 'すべての部品に出荷証明書：EASA Form 1、FAA Form 8130-3'],
    ['sup', '未承認の疑いがある部品は報告し、使わない'],
    ['b2', ''],
    ['h3', '# 輸出管理'],
    ['exp', 'ITARとEAR（米国）· 外国為替及び外国貿易法（日本）'],
    ['b3', ''],
    ['jp', '# 不適合 futekigō · nonconformance']
  ]);
  var QR_FL = [['検査', '測定 · 比較', 'blue'], ['隔離', '赤札 · 施錠区域', 'red'], ['MRB', '審査委員会', 'purple']];
  var QR_F = ids('aea-qr-f', 3), QR_D = ids('aea-qr-d', 4), QR_S = ids('aea-qr-s', 4), QR_W = ids('aea-qr-w', 6);
  var QR_ALL = QR_F.concat(QR_D, QR_S, ['aea-qr-cap', 'aea-qr-trc', 'aea-qr-exp', 'aea-qr-side', 'aea-qr-moral']);
  var QR_PX = 10;
  var qrSeg = function () {
    var x = 20;
    return QR_DISP.map(function (r, k) { var w = r[1] * QR_PX, h = I('aea-qr-s' + k, x, 312, '<b>' + r[1] + '</b>', { w: w, h: 34, cls: 'aes-seg ' + r[2] + ' hidden' }); x += w; return h; }).join('');
  };
  var QR_TOP = QR_F.join(' ');
  S.push({
    level: 'adv', id: 'aero-quality-risk', title: '品質、不適合、輸出管理', pillar: 'リスク', file: 'quality-risk.md',
    tag: '図面と合わない部品は<b>止められ、審査され、追跡されます</b>。疑わしいものは機体に届きません。',
    code: qr.code,
    html: svg(wire('aea-qr-w0', 'M 180 56 L 198 56', {}) + wire('aea-qr-w1', 'M 360 56 L 378 56', {}) +
      QR_D.map(function (d, k) { return wire('aea-qr-w' + (k + 2), 'M 540 56 L 578 ' + (44 + k * 56), {}); }).join('')) +
      QR_FL.map(function (r, k) { return box('aea-qr-f' + k, 20 + k * 180, 24, 160, 64, r[0], r[1], r[2]); }).join('') +
      QR_DISP.map(function (r, k) { return box('aea-qr-d' + k, 580, 20 + k * 56, 200, 48, r[0], f('{0}個', r[1]), r[2]); }).join('') +
      I('aea-qr-cap', 20, 290, f('処置別の不適合品{0}個', QR_NC), { w: 500, cls: 'aes-cap hidden' }) + qrSeg() +
      I('aea-qr-trc', 20, 358, '出荷証明書：EASA Form 1 · FAA 8130-3', { w: 370, cls: 'aes-tag green hidden' }) +
      I('aea-qr-exp', 410, 358, '輸出管理：ITAR · EAR · 外為法', { w: 370, cls: 'aes-tag amber hidden' }) +
      side('aea-qr-side', 20, 106, 540) +
      moral('aea-qr-moral', 0, 404, 800, '止めて、証拠で決め、原因を直し、記録を残す'),
    steps: [
      { line: qr.at('h1', 'insp'), say: f('今月、工場は<b>{0}個</b>の部品を検査しました。{1}個が公差外で、<b>{2}%</b>です。', num(QR_INSP), QR_NC, QR_PCT), run: function (a) {
        a.text('aea-qr-side', hd('不適合') + li('図面や仕様との違いは、小さくてもすべて<b>不適合</b>です。'));
        paint(a, QR_ALL, 'aea-qr-f0 aea-qr-side');
        wires(a, QR_W, '');
        mark(a, QR_F, ['aea-qr-f0'], 'aes-on');
      }, wait: 3800 },
      { line: qr.at('quar'), say: '疑わしい部品には札を付けて<b>隔離</b>し、間違って使われないよう施錠します。', run: function (a) {
        a.text('aea-qr-side', hd('隔離') + li('赤札と、別の施錠された区域。良品と疑わしい部品が同じ棚に並ぶことはありません。'));
        paint(a, QR_ALL, 'aea-qr-f0 aea-qr-f1 aea-qr-side');
        wires(a, QR_W, 'aea-qr-w0');
        mark(a, QR_F, ['aea-qr-f1'], 'aes-on');
        a.send('aea-qr-f0', 'aea-qr-f1', 'NC');
      }, wait: 3600 },
      { line: qr.at('mrb'), say: '技術部門と品質部門からなる<b>MRB</b>（材料審査委員会）が、部品ごとに処置を決めます。', run: function (a) {
        a.text('aea-qr-side', hd('材料審査委員会') + li('技術部門は部品がまだ安全で組み付けられるかを判断し、品質部門は証拠と記録を確認します。'));
        paint(a, QR_ALL, QR_TOP + ' aea-qr-side');
        wires(a, QR_W, 'aea-qr-w0 aea-qr-w1');
        mark(a, QR_F, ['aea-qr-f2'], 'aes-on');
      }, wait: 3600 },
      { line: qr.at('disp'), say: '決定は4つです。<b>そのまま使用</b>、図面どおりに<b>手直し</b>、承認されたデータで<b>修理</b>、または<b>廃却</b>です。', run: function (a) {
        a.text('aea-qr-side', hd('4つの処置') + li('手直しは部品を図面どおりに戻し、修理は承認された別の方法で安全にします。') +
          li('そのまま使用と修理には技術部門の承認が必要です。'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
      }, wait: 4200 },
      { line: qr.at('scr'), say: f('今月の廃却品は<b>${0}</b>分です。どれも破壊し、「良品」として戻ってこないようにします。', num(QR_SCRAP)), run: function (a) {
        a.text('aea-qr-side', hd('廃却') + li(f('{0} × ${1} = ${2}', QR_DISP[3][1], num(QR_SCOST), num(QR_SCRAP))) +
          li('廃棄の前に切断やつぶし（損壊処理）をします。'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, ['aea-qr-d3'], 'aes-on');
        mark(a, QR_S, ['aea-qr-s0', 'aea-qr-s1', 'aea-qr-s2'], 'aes-dim');
      }, wait: 4000 },
      { line: qr.at('rc'), say: '部品を直すだけでは足りません。チームは<b>根本原因</b>（摩耗した工具、わかりにくい図面）を見つけ、工程を変えます。', run: function (a) {
        a.text('aea-qr-side', hd('是正処置') + li('なぜなぜ分析や8Dレポートなどの手法を使います。最悪なのは<b>流出</b>、つまり不良品が顧客に見つかることです。'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4000 },
      { line: qr.at('h2', 'trc', 'sup'), say: '取り付ける部品には必ず<b>出荷証明書</b>が付きます。信頼できる履歴のない部品は、未承認部品の疑いがあるとみなされます。', run: function (a) {
        a.text('aea-qr-side', hd('トレーサビリティ') + li('偽造品や書類のない部品は当局に報告し、使いません。') +
          li('記録は、各シリアル番号をメーカー、修理歴、取り付けた機体と結びつけます。'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-trc aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4000 },
      { line: qr.at('h3', 'exp'), say: '防衛技術や一部の民間技術は<b>輸出管理</b>の対象です。外国人の同僚に図面を見せるだけでも許可が必要な場合があります。', run: function (a) {
        a.text('aea-qr-side', hd('輸出管理') + li('米国の規則（ITAR、EAR）と日本の外為法（外国為替及び外国貿易法）。') +
          li('ITシステムで、管理対象データを見られる人を制限しなければなりません。'));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-trc aea-qr-exp aea-qr-side');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4200 },
      { line: qr.at('jp'), say: 'まとめ：航空宇宙では、品質は最後の検査だけでなく、止める・審査する・記録するという<b>仕組み</b>です。', run: function (a) {
        a.text('aea-qr-side', hd('日本語では') + li(jp('不適合', 'futekigō', 'nonconformance')) + li(jp('是正処置', 'zesei shochi', '是正処置')) +
          li(jp('トレーサビリティ', 'torēsabiriti', 'traceability')));
        paint(a, QR_ALL, QR_TOP + ' ' + QR_D.join(' ') + ' aea-qr-cap ' + QR_S.join(' ') + ' aea-qr-trc aea-qr-exp aea-qr-side aea-qr-moral');
        wires(a, QR_W, QR_W.join(' '));
        mark(a, QR_F, [], 'aes-on');
        mark(a, QR_D, [], 'aes-on');
        mark(a, QR_S, [], 'aes-dim');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Predictive maintenance and AI ======================= */
  /* fictional engine: EGT margin (deg C) measured every 500 cycles */
  var PM_C = [0, 500, 1000, 1500, 2000, 2500, 3000, 3500];
  var PM_M = [60, 55.5, 51, 46.5, 42, 37.5, 33, 28.5];
  var PM_LIM = 15, PM_DAY = 5;
  var pmFit = (function () {
    var n = PM_C.length, mx = sum(PM_C) / n, my = sum(PM_M) / n, sxy = 0, sxx = 0;
    PM_C.forEach(function (c, k) { sxy += (c - mx) * (PM_M[k] - my); sxx += (c - mx) * (c - mx); });
    var b = sxy / sxx; return { b: b, a: my - b * mx };
  })();
  var PM_SLOPE = Math.round(pmFit.b * 1e4) / 1e4, PM_A = Math.round(pmFit.a * 100) / 100;
  var PM_HIT = Math.round((PM_A - PM_LIM) / -PM_SLOPE);
  var PM_NOW = PM_C[PM_C.length - 1], PM_LEFT = PM_HIT - PM_NOW, PM_DAYS = PM_LEFT / PM_DAY;
  var PM_UNPL = 2.0, PM_PLAN = 1.4, PM_SAVE = Math.round((PM_UNPL - PM_PLAN) * 10) / 10;
  if (PM_SLOPE !== -0.009 || PM_A !== 60 || PM_HIT !== 5000 || PM_LEFT !== 1500 || PM_DAYS !== 300 || PM_SAVE !== 0.6) throw new Error('aero-ai-maintenance: data');
  var pm = notes('aero-ai-maintenance', [
    ['h1', '# エンジン1台のトレンドデータ（架空）'],
    ['egt', f('EGTマージン：新品{0} °C → {2}サイクル時点で{1} °C', PM_M[0], PM_M[PM_M.length - 1], num(PM_NOW))],
    ['lim', f('マージンが{0} °Cに達する前にエンジンを取り卸す', PM_LIM)],
    ['fit', f('傾向：1,000サイクルごとに−{0} °C → {1}サイクルで限界', -PM_SLOPE * 1000, num(PM_HIT))],
    ['left', f('残り{0}サイクル ÷ 1日{1}回 = {2}日', num(PM_LEFT), PM_DAY, PM_DAYS)],
    ['cost', f('計画外${0}M 対 計画${1}M → ${2}Mの節約', PM_UNPL.toFixed(1), PM_PLAN.toFixed(1), PM_SAVE)],
    ['b1', ''],
    ['h2', '# そのほかのAI活用'],
    ['ai', 'ボアスコープ画像 · ドローン点検 · 予備品の予測 · マニュアル検索'],
    ['b2', ''],
    ['h3', '# 限界'],
    ['lm1', 'データの質と十分な故障履歴'],
    ['lm2', '耐空性の判断は資格を持つ人が下す'],
    ['b3', ''],
    ['jp', '# 予知保全 yochi hozen · predictive maintenance']
  ]);
  var PM_X0 = 50, PM_XS = 0.08, PM_Y0 = 250, PM_YS = 3;
  var pmX = function (c) { return PM_X0 + c * PM_XS; }, pmY = function (m) { return PM_Y0 - m * PM_YS; };
  var PM_D = ids('aea-pm-d', PM_C.length), PM_T = ids('aea-pm-t', 6), PM_U = ids('aea-pm-u', 4);
  var PM_AI = [['ボアスコープ画像', '亀裂や焼損を見つける', 'blue'], ['ドローン点検', 'へこみ · 被雷の跡', 'purple'],
    ['予備品の需要予測', '必要な部品を必要な場所に', 'amber'], ['マニュアル検索', '該当作業をすばやく探す', 'green']];
  var PM_ALL = PM_D.concat(PM_T, PM_U, ['aea-pm-cap', 'aea-pm-axis', 'aea-pm-yax', 'aea-pm-lim', 'aea-pm-liml', 'aea-pm-now', 'aea-pm-side', 'aea-pm-moral']);
  var PM_WALL = ['aea-pm-trend'];
  var PM_FRAME = 'aea-pm-cap aea-pm-axis aea-pm-yax ' + PM_T.join(' ');
  S.push({
    level: 'adv', id: 'aero-ai-maintenance', title: '予知保全とAIの限界', pillar: 'デジタルとAI', file: 'ai-maintenance.md',
    tag: 'トレンドデータがあれば、エンジンの取り卸しを数か月前から<b>計画</b>できます。それでも最後に承認するのは資格を持つ人です。',
    code: pm.code,
    html: svg(wire('aea-pm-trend', 'M ' + pmX(0) + ' ' + pmY(PM_A) + ' L ' + pmX(PM_HIT) + ' ' + pmY(PM_LIM), { cls: 'dashed', marker: 'none' })) +
      I('aea-pm-cap', PM_X0 - 10, 30, 'エンジンサイクル別のEGTマージン（°C）· 架空', { w: 400, cls: 'aes-cap hidden' }) +
      I('aea-pm-axis', PM_X0, PM_Y0, '', { w: 404, h: 2, cls: 'aes-axis hidden' }) +
      I('aea-pm-yax', PM_X0, pmY(60) - 4, '', { w: 2, h: 60 * PM_YS + 6, cls: 'aes-axis hidden' }) +
      range(6).map(function (k) { return I('aea-pm-t' + k, pmX(k * 1000) - 24, PM_Y0 + 6, num(k * 1000), { w: 48, cls: 'aes-tick hidden' }); }).join('') +
      PM_C.map(function (c, k) { return I('aea-pm-d' + k, pmX(c) - 6, pmY(PM_M[k]) - 6, '', { w: 12, h: 12, cls: 'aea-dot blue hidden' }); }).join('') +
      I('aea-pm-lim', PM_X0, pmY(PM_LIM), '', { w: 404, h: 2, cls: 'aea-limit hidden' }) +
      I('aea-pm-liml', PM_X0 + 4, pmY(PM_LIM) - 24, f('限界 {0} °C', PM_LIM), { w: 110, cls: 'aes-tag red hidden' }) +
      I('aea-pm-now', pmX(PM_NOW) - 30, pmY(60) - 6, '現在', { w: 60, cls: 'aes-tag purple hidden' }) +
      PM_AI.map(function (r, k) { return box('aea-pm-u' + k, 20 + k * 192, 300, 180, 64, r[0], r[1], r[2]); }).join('') +
      side('aea-pm-side', 480, 20, 300) +
      moral('aea-pm-moral', 0, 404, 800, 'AIが早く警告し、人が判断し、記録がそれを証明する'),
    steps: [
      { line: pm.at('h1', 'egt'), say: 'エンジンの<b>EGTマージン</b>は、限界に達するまであとどれだけ高温で運転できるかを示します。部品が摩耗すると、マージンは小さくなります。', run: function (a) {
        a.text('aea-pm-side', hd('EGTマージン') + li('EGT = 排気ガス温度。摩耗したエンジンは、同じ推力を出すのにより高温で運転する必要があります。'));
        paint(a, PM_ALL, PM_FRAME + ' aea-pm-d0 aea-pm-side');
        wires(a, PM_WALL, '');
      }, wait: 3800 },
      { line: pm.at('egt'), say: f('毎回の飛行でデータが送られます。{0}サイクルでマージンは{1} °Cから<b>{2} °C</b>に下がりました。', num(PM_NOW), PM_M[0], PM_M[PM_M.length - 1]), run: function (a) {
        a.text('aea-pm-side', hd('トレンドデータ') + li('1サイクル = 離陸と着陸1回ずつ。') + li('各点は多くの飛行の平均です。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-side');
        wires(a, PM_WALL, '');
      }, wait: 3800 },
      { line: pm.at('lim'), say: f('<b>{0} °C</b>を下回ると、エンジンは翼から外してショップビジットに出さなければなりません。', PM_LIM), run: function (a) {
        a.text('aea-pm-side', hd('限界') + li('不意に限界に達すると、機体が基地から離れた場所で動けなくなることがあります。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, '');
      }, wait: 3600 },
      { line: pm.at('fit'), say: f('点を通る傾向線は1,000サイクルごとに{0} °C下がるので、約<b>{1}サイクル</b>で限界に達します。', -PM_SLOPE * 1000, num(PM_HIT)), run: function (a) {
        a.text('aea-pm-side', hd('予測') + li(f('({0} − {1}) ÷ 1サイクルあたり{2} = {3}サイクル', PM_A, PM_LIM, -PM_SLOPE, num(PM_HIT))) +
          li('実際のモデルは、振動、オイル、燃料流量など、さらに多くの信号を使います。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
      }, wait: 4200 },
      { line: pm.at('left'), say: f('残りは{0}サイクルです。1日{1}便なら約<b>{2}日</b>。よいタイミングで取り卸しを計画する時間があります。', num(PM_LEFT), PM_DAY, PM_DAYS), run: function (a) {
        a.text('aea-pm-side', hd('後追いでなく計画で') + li('ショップの枠、予備エンジン、本拠地の格納庫を予約します。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
        a.flash('aea-pm-now');
      }, wait: 4000 },
      { line: pm.at('cost'), say: f('計画外の取り卸しは混乱も含めて約<b>${0}M</b>、計画した場合は<b>${1}M</b>です。よい予測1回で${2}Mの節約になります。', PM_UNPL.toFixed(1), PM_PLAN.toFixed(1), PM_SAVE), run: function (a) {
        a.text('aea-pm-side', hd(f('${0}Mの節約', PM_SAVE)) + li('計画外とは、欠航、予備エンジンの空輸、残業のことです。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
      }, wait: 4000 },
      { line: pm.at('h2', 'ai'), say: 'AIはほかの場面でも役立ちます。<b>ボアスコープ</b>画像の読み取り、ドローンで撮った胴体写真の確認、予備品の予測、マニュアルの検索などです。', run: function (a) {
        a.text('aea-pm-side', hd('そのほかのAI活用') + li('ボアスコープは、エンジン内部に差し込む小さなカメラです。') +
          li('現在のAIの多くは、人を支える<b>地上のツール</b>です。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml ' + PM_U.join(' ') + ' aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
        mark(a, PM_U, [], 'aes-on');
      }, wait: 4200 },
      { line: pm.at('h3', 'lm1', 'lm2'), say: '限界もあります。モデルにはきれいなデータと十分な故障履歴が必要で、機体が耐空性を満たすかを決めるのは今も<b>資格を持つ人</b>です。', run: function (a) {
        a.text('aea-pm-side', hd('限界') + li('エンジンはめったに故障しないので、学習できる事例が少ないのです。') +
          li('安全に関わるシステムでの機械学習について、規制当局はまだガイダンスを作っている最中です。'));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml ' + PM_U.join(' ') + ' aea-pm-side');
        wires(a, PM_WALL, 'aea-pm-trend');
        mark(a, PM_U, ['aea-pm-u0', 'aea-pm-u1'], 'aes-on');
      }, wait: 4200 },
      { line: pm.at('jp'), say: 'まとめ：データを使って緊急になる前に整備を<b>計画</b>し、判断の責任は人が持ち続けます。', run: function (a) {
        a.text('aea-pm-side', hd('日本語では') + li(jp('予知保全', 'yochi hozen', '予知保全')) + li(jp('取り卸し', 'torioroshi', '機体からの取り卸し')));
        paint(a, PM_ALL, PM_FRAME + ' ' + PM_D.join(' ') + ' aea-pm-now aea-pm-lim aea-pm-liml ' + PM_U.join(' ') + ' aea-pm-side aea-pm-moral');
        wires(a, PM_WALL, 'aea-pm-trend');
        mark(a, PM_U, [], 'aes-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-certification': {
      facts: [['型式証明', '設計の承認：耐空性基準を満たしていること。'],
        ['製造承認', '承認された設計に適合する機体や部品を工場が製造するための承認。'],
        ['耐空証明', '機体ごとに発行され、求められる整備が続く間は有効。'],
        ['耐空性改善通報（AD）', '当局が命じる必須の点検や改修。'],
        ['DAL', '設計保証レベル。故障が及ぼしうる最悪の影響によってA〜Eが決まる。']],
      pitfalls: ['型式証明は引き渡しで終わると考えること。継続的耐空性は機体の一生続きます。',
        '機体全体で見ずに、10⁻⁹を「1機あたり十分安全」と読むこと。',
        'ソフトウェアは対象外と考えること。飛行ソフトウェアには独自の厳しい保証プロセスがあります。'],
      uses: ['新型機や設計変更の型式証明計画。', 'システムの安全性評価。',
        '運航者が外国登録の機体を輸入するときの適合確認。'],
      interview: [{ q: '航空機の一生にかかわる主な承認を挙げてください。', a: '設計には型式証明、工場には製造承認、機体ごとに耐空証明、その後は承認された整備による継続的耐空性です。' },
        { q: '壊滅的な故障が飛行1時間あたり約10⁻⁹でなければならないのはなぜですか。', a: '機体群は数百万時間飛び、1機には多くの故障状態があります。非常に低い確率でなければ、全体のリスクを許容範囲に保てません。' }]
    },
    'aero-quality-risk': {
      facts: [['不適合', '図面や仕様とのあらゆる違い。'],
        ['MRB', '材料審査委員会：技術部門と品質部門が処置を決める。'],
        ['処置', 'そのまま使用、手直し、修理、廃却。'],
        ['流出', '工場の外に出た後、多くは顧客によって見つかった不適合。'],
        ['輸出管理', '管理対象の物品、ソフトウェア、技術データを国境を越えて共有することに関する規則。']],
      pitfalls: ['MRBが決める前に「今回だけ」部品を使うこと。',
        '根本原因を見つけずに不適合を閉じること。',
        '許可が必要な人を含め、すべての技術者に管理対象の図面へのアクセスを与えること。'],
      uses: ['不適合のワークフローを持つ品質マネジメントシステム（QMS）。', 'サプライヤーの品質監査。',
        '輸出管理対象データについてのPLMやファイル共有のアクセス制御。'],
      interview: [{ q: '手直しと修理の違いは何ですか。', a: '手直しは部品を図面どおりに戻します。修理は承認された別の方法で使える状態にするので、技術部門の承認が必要です。' },
        { q: '廃却した部品を破壊するのはなぜですか。', a: '後で良品として売られたり取り付けられたりしないようにするためです。サプライチェーンに戻った廃却品は、未承認部品のよく知られた出どころです。' }]
    },
    'aero-ai-maintenance': {
      facts: [['EGTマージン', '排気ガス温度が限界をどれだけ下回っているか。エンジンが摩耗すると小さくなる。'],
        ['エンジンサイクル', '離陸と着陸1回ずつ。'],
        ['ショップビジット', 'エンジンを取り卸し、修復のためにショップへ送ること。'],
        ['ボアスコープ', 'エンジンを分解せずに内部を点検するため、差し込んで使う細いカメラ。'],
        ['予知保全', '限界や故障に達する前に、データの傾向から作業を計画すること。']],
      pitfalls: ['終わり近くで摩耗が速まるのに、直線を信じること。',
        '少なすぎる故障例でモデルを学習させ、その結果を正確だと言うこと。',
        '資格を持つ人ではなく、ツールに耐空性を判断させること。'],
      uses: ['エンジンメーカーや航空会社によるエンジンのトレンド監視。', '損傷に印を付け、検査員が確認する画像ツール。',
        '予備部品の需要予測。'],
      interview: [{ q: '予知保全はどのようにお金を節約しますか。', a: '欠航や急ぎの手配を伴う計画外の取り卸しを、都合のよい時期と場所での計画的な取り卸しに変えます。' },
        { q: '航空整備で、AIに最終判断をさせてはいけないのはどこですか。', a: '耐空性の判断です。資格を持つ人が証拠を確認し、整備完了の確認に署名しなければなりません。' }]
    }
  });
})();
