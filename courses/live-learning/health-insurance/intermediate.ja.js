/* Health Insurance & Claims track: Intermediate lessons (level 'mid'): the monthly claim cycle, the systems and
 * data behind it (sample architecture), and the KPIs an insurer and a provider watch.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Classes reuse the shared hic1- look (core.css); ids and own classes start with hic2.
 * People, companies and figures are fictional examples. Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var pct = function (a, b) { return Math.round(1000 * a / b) / 10; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="hic1-li">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hic1-c hidden' }); };
  var node = function (id, x, y, w, h, t, html) { return I(id, x, y, html, { w: w, h: h, cls: 'hic1-node ' + t + ' hidden' }); };
  var tag = function (id, x, y, w, t, html) { return I(id, x, y, html, { w: w, cls: 'hic1-tag ' + t + ' hidden' }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hic1-moral hidden' }); };
  var sidebox = function (id) { return I(id, 540, 16, '', { w: 244, cls: 'card gray hic1-side hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('health-insurance ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var list = function (on) { return (Array.isArray(on) ? on.join(' ') : on).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {}, shown = list(on);
    shown.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. The monthly claim cycle (レセプト) ======================= */
  var ccCode = [
    '# 1回の受診',
    '- 診療の各項目には点数があり、1点 = ¥10',
    '- 患者は窓口で自己負担を払う',
    '',
    '# 患者1人・1か月に1件の請求',
    '- レセプトは1人の患者・1つの保険者の1か月分の診療を記載',
    '- あおぞら診療所の5月(架空): 請求900件、1,350,000点',
    '',
    '# 10日までに送る',
    '- 翌月10日までにオンラインで請求',
    '- 被用者保険: 社会保険診療報酬支払基金(支払基金)',
    '- 国保と後期高齢者: 国民健康保険団体連合会(国保連)',
    '',
    '# 審査、そして保険者へ',
    '- 審査機関がすべての請求を確認: 返戻か査定',
    '- 保険者も再度確認し、再審査を申し出ることがある',
    '',
    '# 約2か月後に支払い',
    '- 5月に診療、6月に請求、7月に入金',
    '',
    '# まとめ',
    '- 今日診療、翌月請求、その翌月に入金'
  ];
  var ccAt = finder('claim-cycle', ccCode);
  /* one visit, example point values (not the official fee table) */
  var CC_VISIT = [['診察', 290], ['血液検査', 410], ['X線', 300]];
  var CC_PTS = sum(CC_VISIT.map(function (v) { return v[1]; }));
  var CC_YEN = CC_PTS * 10, CC_PAT = CC_YEN * 30 / 100, CC_INS = CC_YEN - CC_PAT;
  /* the clinic's month */
  var CC = { claims: 900, points: 1350000, retN: 18, retPct: 2, redPct: 0.3 };
  var CC_TOTAL = CC.points * 10, CC_DESK = CC_TOTAL * 30 / 100, CC_CLAIM = CC_TOTAL - CC_DESK;
  var CC_RET = CC_CLAIM * CC.retPct / 100, CC_RED = Math.round(CC_CLAIM * CC.redPct / 100);
  var CC_PAID = CC_CLAIM - CC_RET - CC_RED;
  if (CC_PTS !== 1000 || CC_PAT !== 3000 || CC_INS !== 7000 || CC_TOTAL !== 13500000 || CC_CLAIM !== 9450000 ||
    CC.retN !== CC.claims * CC.retPct / 100 || CC_RET !== 189000 || CC_RED !== 28350 || CC_PAID !== 9232650) throw new Error('claim-cycle: data');
  var CC_MON = [['5月', '診療'], ['6月10日', '請求'], ['6月', '審査'], ['7月', '入金']];
  var CC_M = ids('hic2c-m', 4), CC_W = ids('hic2c-w', 4);
  var CC_N = ['hic2c-clinic', 'hic2c-body', 'hic2c-ins'];
  var CC_ALL = CC_M.concat(CC_N, ['hic2c-pt', 'hic2c-visit', 'hic2c-rc', 'hic2c-month', 'hic2c-two', 'hic2c-ret', 'hic2c-red', 'hic2c-ins2', 'hic2c-paid', 'hic2c-side', 'hic2c-moral']);
  var ccRows = function (rows) {
    return '<table class="hic1-tbl">' + rows.map(function (r) {
      return '<tr' + (r[2] ? ' class="hic1-sum"' : '') + '><td>' + r[0] + '</td><td class="hic1-n">' + r[1] + '</td></tr>';
    }).join('') + '</table>';
  };
  S.push({
    level: 'mid', id: 'hik-claim-cycle', title: '毎月の請求サイクル(レセプト)', pillar: 'プロセス', file: 'claims.md',
    tag: '診療は<b>点数</b>で値付けされ、<b>患者1人・1か月に1件の請求</b>にまとめられ、審査を経て約2か月後に支払われます。',
    code: ccCode.join('\n'),
    html:
      svg(wire('hic2c-w0', 'M 160 64 L 196 64', {}) + wire('hic2c-w1', 'M 346 64 L 382 64', {}) +
        wire('hic2c-w2', 'M 382 98 L 346 98', { cls: 'dashed' }) + wire('hic2c-w3', 'M 196 98 L 160 98', { cls: 'dashed' })) +
      node('hic2c-clinic', 20, 34, 140, 90, 'blue', '<b>あおぞら診療所</b><small>医療機関</small>') +
      node('hic2c-body', 196, 34, 150, 90, 'purple', '<b>審査機関</b><small>支払基金 · 国保連</small>') +
      node('hic2c-ins', 382, 34, 130, 90, 'green', '<b>保険者</b><small>健保組合 · 国保 · 後期</small>') +
      I('hic2c-pt', 30, 150, '<div class="hic1-who">🧑</div>', { w: 60, cls: 'hidden' }) +
      card('hic2c-visit', 100, 140, 300, 'blue', hd('1回の受診(例の点数)') + ccRows(CC_VISIT.map(function (v) { return [v[0], num(v[1])]; }).concat([
        [f('{0}点 × ¥10', num(CC_PTS)), yen(CC_YEN), 1],
        ['患者3割(窓口)', yen(CC_PAT)],
        ['保険者への請求', yen(CC_INS)]]))) +
      card('hic2c-rc', 20, 140, 180, 'gray', hd('レセプト · 5月') + '<small class="hic1-cap">' + '患者 · 保険者番号 · 傷病名 · その月の全項目 · 点数' + '</small>') +
      card('hic2c-month', 214, 140, 300, 'blue', hd('あおぞら診療所、5月') + ccRows([
        ['請求', num(CC.claims)],
        ['点数', num(CC.points)],
        ['総額', yen(CC_TOTAL)],
        ['窓口で受領', yen(CC_DESK)],
        ['請求額', yen(CC_CLAIM), 1]])) +
      tag('hic2c-two', 196, 132, 150, 'purple', '審査機関は保険者の種類で2つ') +
      tag('hic2c-ret', 20, 306, 240, 'amber', f('<b>返戻</b> · {0}件({1}%) · {2}', CC.retN, CC.retPct, yen(CC_RET))) +
      tag('hic2c-red', 274, 306, 240, 'red', f('<b>査定</b> · 金額の{0}% · {1}', CC.redPct, yen(CC_RED))) +
      tag('hic2c-ins2', 382, 132, 130, 'green', '2回目の確認 · 再審査') +
      card('hic2c-paid', 20, 140, 300, 'green', hd('7月に入金') + ccRows([
        ['請求額', yen(CC_CLAIM)],
        ['返戻(再請求)', '− ' + yen(CC_RET)],
        ['査定', '− ' + yen(CC_RED)],
        ['入金', yen(CC_PAID), 1]])) +
      CC_MON.map(function (m, k) {
        return I(CC_M[k], 20 + k * 124, 352, '<b>' + m[0] + '</b> · ' + m[1], { w: 116, cls: 'hic1-step hidden' });
      }).join('') +
      sidebox('hic2c-side') +
      moral('hic2c-moral', '今日診療、翌月請求、その翌月に入金'),
    steps: [
      { line: ccAt('# 1回の受診', '- 診療の各項目には点数があり、1点 = ¥10'), say: f('保険診療の各項目には、全国共通の点数表で<b>点数</b>が決まっています。<b>1点 = ¥10</b>なので、{0}点のこの受診は{1}です。', num(CC_PTS), yen(CC_YEN)), run: function (a) {
        side(a, 'hic2c-side', '点数表', ['診療報酬点数表: 保険診療の全国共通の価格表。', '同じ項目はどの医療機関でも同じ価格。', '2年ごとに改定されます。']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-pt hic2c-visit hic2c-side'); wires(a, CC_W, ''); mark(a, CC_M, '', 'hic1-hl');
      }, wait: 4000 },
      { line: ccAt('- 患者は窓口で自己負担を払う'), say: f('患者は窓口で<b>{0}</b>(3割)を払います。残りの<b>{1}</b>は医療機関が後で請求します。', yen(CC_PAT), yen(CC_INS)), run: function (a) {
        side(a, 'hic2c-side', '2人の支払者', ['患者は今払う。', '保険者は後で、請求を通じて払う。', 'それまでの差額は医療機関が負担。']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-pt hic2c-visit hic2c-side'); wires(a, CC_W, ''); mark(a, CC_M, CC_M[0], 'hic1-hl');
        a.flash('hic2c-visit');
      }, wait: 3800 },
      { line: ccAt('# 患者1人・1か月に1件の請求', '- レセプトは1人の患者・1つの保険者の1か月分の診療を記載'), say: '月末に、1人の患者の1つの保険者に対する診療がすべて<b>1件の請求</b>、つまりレセプトになります。', run: function (a) {
        side(a, 'hic2c-side', 'レセプト', ['患者1人・1か月・保険者1つにつき1件。', '傷病名と全項目を点数付きで記載。', '医科、歯科、調剤の請求は別々。']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-rc hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, ''); mark(a, CC_M, CC_M[0], 'hic1-hl');
      }, wait: 3800 },
      { line: ccAt('- あおぞら診療所の5月(架空): 請求900件、1,350,000点'), say: f('5月、架空の<b>あおぞら診療所</b>は{1}点分の請求を{0}件作ります。窓口の受領分を除くと、請求額は<b>{2}</b>です。', num(CC.claims), num(CC.points), yen(CC_CLAIM)), run: function (a) {
        side(a, 'hic2c-side', '1か月の仕事', ['計算を簡単にするため、全員3割とします。', 'このお金は稼いだが、まだ入っていない。']);
        paint(a, CC_ALL, 'hic2c-clinic hic2c-rc hic2c-month hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, ''); mark(a, CC_M, CC_M[0], 'hic1-hl');
      }, wait: 4000 },
      { line: ccAt('# 10日までに送る', '- 翌月10日までにオンラインで請求'), say: '<b>6月10日</b>までに、診療所は5月分の請求を各保険者ではなく<b>審査支払機関</b>にオンラインで送ります。', run: function (a) {
        side(a, 'hic2c-side', 'オンライン請求', ['オンライン請求: 安全なネットワークで請求を送る。', '何千もの保険者ではなく、送り先は1か所。']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-month hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0'); mark(a, CC_M, CC_M[1], 'hic1-hl');
        a.send('hic2c-clinic', 'hic2c-body', f('請求{0}件', num(CC.claims)));
      }, wait: 3800 },
      { line: ccAt('- 被用者保険: 社会保険診療報酬支払基金(支払基金)', '- 国保と後期高齢者: 国民健康保険団体連合会(国保連)'), say: '審査機関は2種類: 被用者保険の<b>支払基金</b>と、国保と後期高齢者医療のための各都道府県の<b>国保連</b>です。', run: function (a) {
        side(a, 'hic2c-side', '2つの審査機関', ['支払基金: 社会保険診療報酬支払基金。', '国保連: 都道府県ごとの国保の保険者の連合会。', '請求上の保険者番号で送り先が決まる。']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-two hic2c-month hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0'); mark(a, CC_M, CC_M[1], 'hic1-hl');
      }, wait: 4000 },
      { line: ccAt('# 審査、そして保険者へ', '- 審査機関がすべての請求を確認: 返戻か査定'), say: f('6月、すべての請求が審査されます。{0}件は<b>返戻</b>されて直して再請求、一部の項目は<b>査定</b>され、{1}が減額されます。', CC.retN, yen(CC_RED)), run: function (a) {
        side(a, 'hic2c-side', '「通過」以外の2つの結果', ['<b>返戻</b>: 支払われずに戻る。直して翌月に請求。', '<b>査定</b>: 項目が削られるか減額され、残りは支払われる。', 'レッスン「レセプト審査」で詳しく。']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-month hic2c-ret hic2c-red hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0'); mark(a, CC_M, CC_M[2], 'hic1-hl');
        a.flash('hic2c-ret hic2c-red');
      }, wait: 4200 },
      { line: ccAt('- 保険者も再度確認し、再審査を申し出ることがある'), say: '審査機関は各<b>保険者</b>に請求します。保険者も請求を再確認し、おかしな点があれば<b>再審査</b>を申し出られます。', run: function (a) {
        side(a, 'hic2c-side', '保険者の確認', ['その月、本当にうちの加入者?', '同じ人の他の請求と矛盾しない?', '再審査で後から支払いが減ることも。']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-ins2 hic2c-month hic2c-ret hic2c-red hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, 'hic2c-w0 hic2c-w1'); mark(a, CC_M, CC_M[2], 'hic1-hl');
        a.send('hic2c-body', 'hic2c-ins', '請求');
      }, wait: 4000 },
      { line: ccAt('# 約2か月後に支払い', '- 5月に診療、6月に請求、7月に入金'), say: f('保険者が審査機関に払い、審査機関が<b>7月</b>に診療所へ払います: <b>{0}</b>、診療の約2か月後です。', yen(CC_PAID)), run: function (a) {
        side(a, 'hic2c-side', '入金のタイミング', ['医療機関は常に約2か月分の仕事を立て替えている。', '返戻があるとさらに1か月以上遅れる。', 'だから返戻率が重要(次のレッスン)。']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-paid hic2c-side ' + CC_M.join(' ')); wires(a, CC_W, CC_W.join(' ')); mark(a, CC_M, CC_M[3], 'hic1-hl');
        a.send('hic2c-body', 'hic2c-clinic', '入金', 'ok');
      }, wait: 4000 },
      { line: ccAt('# まとめ', '- 今日診療、翌月請求、その翌月に入金'), say: '制度全体がこの<b>月のリズム</b>で動きます: 診療、10日までの請求、審査、支払い。', run: function (a) {
        side(a, 'hic2c-side', '覚えておくこと', ['点数 × ¥10 = 価格。', '患者1人・1か月・保険者1つにつき1件の請求。', '返戻と査定で入金が遅れたり減ったりする。']);
        paint(a, CC_ALL, CC_N.join(' ') + ' hic2c-paid hic2c-side hic2c-moral ' + CC_M.join(' ')); wires(a, CC_W, CC_W.join(' ')); mark(a, CC_M, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Systems and data: a sample architecture ======================= */
  var syCode = [
    '# 医療機関で',
    '- 電子カルテ: 医師が行ったこと',
    '- レセコン: 診療を点数と請求に変える',
    '- カードリーダー: マイナンバーカードでオンライン資格確認',
    '',
    '# 全国共通のサービス',
    '- オンライン資格確認のサービス: すべての保険者が加入者を登録',
    '- 審査機関へのオンライン請求ネットワーク',
    '',
    '# 保険者で',
    '- 適用: 誰がいつからいつまで加入者か',
    '- 給付: 支払った請求、高額療養費の払い戻し',
    '- 徴収と、保健事業のためのデータウェアハウス',
    '',
    '# 動くデータ',
    '- 資格の記録: 保険者番号、記号・番号、期間',
    '- 請求の記録: 患者、月、傷病名、項目、点数',
    '',
    '# まとめ',
    '- 資格が入り、請求が出る: 2つのデータの流れがすべての請求で出会う'
  ];
  var syAt = finder('systems', syCode);
  /* [id suffix, x, y, w, tone, title, sub] */
  var SY_N = [
    ['emr', 20, 40, 120, 'blue', '電子カルテ', 'medical record'],
    ['rece', 20, 150, 120, 'blue', 'レセコン', 'claims computer'],
    ['card', 20, 260, 120, 'blue', 'カードリーダー', 'マイナンバーカード'],
    ['elig', 186, 230, 140, 'purple', '資格確認サービス', '全国・オンライン'],
    ['net', 186, 120, 140, 'purple', '審査機関', 'claims network'],
    ['iapp', 372, 230, 140, 'green', '適用', 'insurer'],
    ['iben', 372, 120, 140, 'green', '給付', 'insurer'],
    ['idwh', 372, 30, 140, 'green', 'データウェアハウス', '保険料 · 健診']
  ];
  var SY_ID = SY_N.map(function (n) { return 'hic2s-' + n[0]; });
  /* wires: [path, dashed] */
  var SY_WP = [
    ['M 80 104 L 80 146', 0],   /* emr → rece */
    ['M 140 286 L 182 274', 0], /* card → elig */
    ['M 372 268 L 330 268', 0], /* iapp → elig (upload) */
    ['M 140 176 L 182 160', 0], /* rece → net */
    ['M 326 160 L 368 160', 0], /* net → iben */
    ['M 442 120 L 442 98', 0],  /* iben → dwh */
    ['M 442 230 L 442 194', 1]  /* iapp → iben (who is a member) */
  ];
  var SY_W = ids('hic2s-w', SY_WP.length);
  if (SY_N.length !== 8 || SY_WP.length !== 7) throw new Error('systems: data');
  var SY_ALL = SY_ID.concat(['hic2s-rec1', 'hic2s-rec2', 'hic2s-zone', 'hic2s-side', 'hic2s-moral']);
  S.push({
    level: 'mid', id: 'hik-systems', title: 'システムとデータ: 窓口から保険者まで', pillar: 'システム', file: 'systems.md',
    tag: '制度を動かすのは2つのデータの流れです: 保険者から医療機関への<b>資格</b>と、医療機関から保険者への<b>請求</b>です。',
    code: syCode.join('\n'),
    html:
      svg(SY_WP.map(function (w, k) { return wire(SY_W[k], w[0], { cls: w[1] ? 'dashed' : '' }); }).join('')) +
      SY_N.map(function (n, k) { return node(SY_ID[k], n[1], n[2], n[3], 68, n[4], '<b>' + n[5] + '</b><small>' + n[6] + '</small>'); }).join('') +
      tag('hic2s-zone', 186, 340, 326, 'purple', '共通サービスはすべての医療機関と保険者に') +
      card('hic2s-rec1', 160, 20, 200, 'purple', hd('資格の記録') +
        fld('保険者番号', '06xxxxxx') + fld('記号 · 番号', 'A12 · 345') + fld('有効期間', '開始 · 終了')) +
      card('hic2s-rec2', 160, 20, 200, 'blue', hd('請求の記録') +
        fld('患者 · 月', '2026-05') + fld('傷病名', 'coded') + fld('項目', 'points')) +
      sidebox('hic2s-side') +
      moral('hic2s-moral', '資格が入り、請求が出る: 2つのデータの流れがすべての請求で出会う'),
    steps: [
      { line: syAt('# 医療機関で', '- 電子カルテ: 医師が行ったこと'), say: 'まず医療機関から。<b>電子カルテ</b>には医師が診て行ったことが記録されます。', run: function (a) {
        side(a, 'hic2s-side', '診療記録', ['記録、オーダー、処方、結果。', '請求ではなく診療のためのもの。', '小さな診療所では今も紙カルテが多い。']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-side'); wires(a, SY_W, ''); mark(a, SY_ID, 'hic2s-emr', 'hic1-hl');
      }, wait: 3400 },
      { line: syAt('- レセコン: 診療を点数と請求に変える'), say: '<b>レセコン</b>は各オーダーを点数表の項目と点数に変え、毎月の請求を作ります。', run: function (a) {
        side(a, 'hic2s-side', 'レセコン', ['点数表、薬価、チェックルールを保持。', '窓口の領収書を印刷。', '改定のたびに更新が必要。']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-side'); wires(a, SY_W, 'hic2s-w0'); mark(a, SY_ID, 'hic2s-rece', 'hic1-hl');
      }, wait: 3600 },
      { line: syAt('- カードリーダー: マイナンバーカードでオンライン資格確認'), say: '受付では<b>カードリーダー</b>がマイナンバーカードを読み、全国のサービスに問い合わせます: この人は今日加入しているか、どの保険者か?', run: function (a) {
        side(a, 'hic2s-side', 'オンライン資格確認', ['オンライン資格確認: 数秒で回答。', '最新の保険者番号と患者の負担割合を返す。', '同意があれば、過去の薬や健診も。']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-card hic2s-elig hic2s-side'); wires(a, SY_W, 'hic2s-w0 hic2s-w1'); mark(a, SY_ID, 'hic2s-card hic2s-elig', 'hic1-hl');
        a.send('hic2s-card', 'hic2s-elig', '加入?');
      }, wait: 4000 },
      { line: syAt('# 全国共通のサービス', '- オンライン資格確認のサービス: すべての保険者が加入者を登録'), say: 'そのサービスが知っているのは<b>保険者が登録した</b>情報だけです。各保険者は自分の適用システムから加入・喪失を送ります。', run: function (a) {
        side(a, 'hic2s-side', '保険者が支える', ['加入、喪失、情報の変更: すべて登録が必要。', '登録が遅れると医療機関では「記録なし」。', 'このつながりが実践の障害レッスンで壊れます。']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-card hic2s-elig hic2s-iapp hic2s-zone hic2s-side'); wires(a, SY_W, 'hic2s-w0 hic2s-w1 hic2s-w2'); mark(a, SY_ID, 'hic2s-iapp hic2s-elig', 'hic1-hl');
        a.send('hic2s-iapp', 'hic2s-elig', '加入者');
      }, wait: 4000 },
      { line: syAt('- 審査機関へのオンライン請求ネットワーク'), say: '毎月、レセコンは<b>オンライン請求ネットワーク</b>で請求を審査機関に送ります。', run: function (a) {
        side(a, 'hic2s-side', '請求ネットワーク', ['一般のインターネットではない閉じたネットワーク。', '請求はコンピュータ、次に人が確認。']);
        paint(a, SY_ALL, 'hic2s-emr hic2s-rece hic2s-card hic2s-elig hic2s-iapp hic2s-net hic2s-zone hic2s-side'); wires(a, SY_W, 'hic2s-w0 hic2s-w1 hic2s-w2 hic2s-w3'); mark(a, SY_ID, 'hic2s-net', 'hic1-hl');
        a.send('hic2s-rece', 'hic2s-net', '請求');
      }, wait: 3600 },
      { line: syAt('# 保険者で', '- 適用: 誰がいつからいつまで加入者か', '- 給付: 支払った請求、高額療養費の払い戻し'), say: '審査済みの請求は保険者の<b>給付</b>システムに届き、支払う前に<b>適用</b>データと照合されます。', run: function (a) {
        side(a, 'hic2s-side', '保険者の基幹システム', ['適用: 被保険者、被扶養者、期間。', '給付: 請求、支払い、高額療養費。', '点線: 「この人はその月うちの加入者だった?」']);
        paint(a, SY_ALL, SY_ID.slice(0, 7).join(' ') + ' hic2s-zone hic2s-side'); wires(a, SY_W, SY_W.slice(0, 5).concat('hic2s-w6').join(' ')); mark(a, SY_ID, 'hic2s-iben hic2s-iapp', 'hic1-hl');
        a.send('hic2s-net', 'hic2s-iben', '請求');
      }, wait: 4200 },
      { line: syAt('- 徴収と、保健事業のためのデータウェアハウス'), say: '請求と健診結果は<b>データウェアハウス</b>に集まり、保健事業と翌年の保険料率に生かされます。', run: function (a) {
        side(a, 'hic2s-side', '判断のためのデータ', ['請求 + 健診 = 保険者のいちばん豊かなデータ。', 'データヘルス計画に使われます。', '健康データは要配慮個人情報です。']);
        paint(a, SY_ALL, SY_ID.join(' ') + ' hic2s-zone hic2s-side'); wires(a, SY_W, SY_W.join(' ')); mark(a, SY_ID, 'hic2s-idwh', 'hic1-hl');
      }, wait: 4000 },
      { line: syAt('# 動くデータ', '- 資格の記録: 保険者番号、記号・番号、期間'), say: '<b>資格の記録</b>は小さく、保険者番号、記号・番号、保障の期間だけです。', run: function (a) {
        side(a, 'hic2s-side', '資格の記録', ['保険者番号が請求の送り先を決める。', '期間がどの日をどの保険者が払うかを決める。', 'ここの値は例として作ったものです。']);
        paint(a, SY_ALL, 'hic2s-card hic2s-elig hic2s-iapp hic2s-rec1 hic2s-side'); wires(a, SY_W, 'hic2s-w1 hic2s-w2'); mark(a, SY_ID, 'hic2s-elig', 'hic1-hl');
      }, wait: 3800 },
      { line: syAt('- 請求の記録: 患者、月、傷病名、項目、点数'), say: '<b>請求の記録</b>には、患者、月、コード化された傷病名、全項目と点数が載ります。', run: function (a) {
        side(a, 'hic2s-side', '請求の記録', ['傷病名はすべての請求項目を裏付ける必要があります。', '保険者番号を誤ると別の支払者に届く。', 'コードは全国共通のマスターです。']);
        paint(a, SY_ALL, 'hic2s-rece hic2s-net hic2s-iben hic2s-rec2 hic2s-side'); wires(a, SY_W, 'hic2s-w3 hic2s-w4'); mark(a, SY_ID, 'hic2s-net', 'hic1-hl');
      }, wait: 3800 },
      { line: syAt('# まとめ', '- 資格が入り、請求が出る: 2つのデータの流れがすべての請求で出会う'), say: 'すべての請求は2つの流れをつなぎます: <b>誰が加入しているか</b>(資格)と<b>何をしたか</b>(診療)。誤りの多くはその接点にあります。', run: function (a) {
        side(a, 'hic2s-side', '覚えておくこと', ['医療機関: カルテ、レセコン、カードリーダー。', '共通: 資格確認サービス、請求ネットワーク。', '保険者: 適用、給付、データ。']);
        paint(a, SY_ALL, SY_ID.join(' ') + ' hic2s-zone hic2s-side hic2s-moral'); wires(a, SY_W, SY_W.join(' ')); mark(a, SY_ID, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. KPIs: reading the dashboard ======================= */
  var kpCode = [
    '# サクラシステムズ健保(架空)、昨年度',
    '- 加入者21,000人; 保険給付¥2,600百万',
    '',
    '# 費用',
    '- 1人あたり給付費 = 保険給付 ÷ 加入者数',
    '',
    '# 予防',
    '- 健診受診率 = 受診者 ÷ 40〜74歳の加入者',
    '- 保健指導の完了率 = 完了者 ÷ 指導が必要な人',
    '',
    '# 薬剤費',
    '- 後発医薬品の割合 = 後発品の数量 ÷ 後発品がある薬の数量',
    '- 国の目標: 80%以上',
    '',
    '# 医療機関側',
    '- 返戻率 = 返戻された請求 ÷ 送った請求',
    '- 入金までの日数 = 診療から支払いまでの日数',
    '',
    '# まとめ',
    '- KPIは計算式と分母があって初めて役に立つ'
  ];
  var kpAt = finder('kpis', kpCode);
  var KP = { people: 21000, ben: 2600, age40: 8000, checked: 5920, needG: 1100, doneG: 330, gen: 8420, genAll: 10000, sent: 900, ret: 18 };
  var KP_PER = Math.round(KP.ben * 1e6 / KP.people);
  /* [label, value %, target %, tone] */
  var KP_BARS = [
    ['健診受診率', pct(KP.checked, KP.age40), 80, 'blue'],
    ['保健指導の完了率', pct(KP.doneG, KP.needG), 35, 'purple'],
    ['後発医薬品の割合', pct(KP.gen, KP.genAll), 80, 'green'],
    ['返戻率(診療所)', pct(KP.ret, KP.sent), 1, 'amber']
  ];
  if (KP_PER !== 123810 || KP_BARS[0][1] !== 74 || KP_BARS[1][1] !== 30 || KP_BARS[2][1] !== 84.2 || KP_BARS[3][1] !== 2) throw new Error('kpis: data');
  var KP_MAX = [100, 100, 100, 5]; /* axis of each row, in % */
  var kpPx = function (k, v) { return Math.round(v * 320 / KP_MAX[k]); };
  var KP_B = ids('hic2k-b', 4), KP_T = ids('hic2k-t', 4), KP_L = ids('hic2k-l', 4);
  var KP_ALL = KP_B.concat(KP_T, KP_L, ['hic2k-soc', 'hic2k-per', 'hic2k-fx', 'hic2k-days', 'hic2k-side', 'hic2k-moral']);
  var kpBars = function (a, n) {
    KP_BARS.forEach(function (b, k) {
      var on = k < n;
      tone(a, KP_B[k], b[3]);
      a.css(KP_B[k], 'width', (on ? kpPx(k, b[1]) : 0) + 'px');
      a.text(KP_B[k], on ? b[1] + '%' : '');
    });
    return KP_B.slice(0, n).concat(KP_T.slice(0, n), KP_L.slice(0, n)).join(' ');
  };
  var kpRowY = function (k) { return 178 + k * 56; };
  var kpTone = function (k) { var b = KP_BARS[k]; return k === 3 ? (b[1] <= b[2] ? 'green' : 'red') : (b[1] >= b[2] ? 'green' : 'red'); };
  S.push({
    level: 'mid', id: 'hik-kpis', title: '保険者と医療機関のKPI', pillar: 'データ', file: 'kpis.md',
    tag: 'いくつかの比率で保険者と診療所の状態が分かります。<b>計算式と分母を知っていれば</b>です。',
    code: kpCode.join('\n'),
    html:
      card('hic2k-soc', 20, 20, 240, 'blue', hd('サクラシステムズ健保') + fld('加入者数', num(KP.people)) + fld('保険給付', f('¥{0}百万', num(KP.ben)))) +
      card('hic2k-per', 280, 20, 230, 'gray', hd('1人あたり給付費') + '<div class="hic1-big">' + yen(KP_PER) + '</div><small class="hic1-cap">' + '年額 · 前年と比べる' + '</small>') +
      KP_BARS.map(function (b, k) {
        return I(KP_L[k], 20, kpRowY(k) - 18, f('{0} · 目標 {1}{2} · 軸 0〜{3}%', b[0], k === 3 ? '≤ ' : '≥ ', b[2] + '%', KP_MAX[k]), { w: 340, cls: 'hic1-cap hidden' }) +
          I(KP_B[k], 20, kpRowY(k), '', { w: 10, h: 28, cls: 'hic1-bar ' + b[3] + ' hidden' }) +
          I(KP_T[k], 20 + kpPx(k, b[2]), kpRowY(k) - 4, '', { w: 3, h: 36, cls: 'hic2-tick hidden' });
      }).join('') +
      card('hic2k-fx', 360, 140, 160, 'gray', '') +
      card('hic2k-days', 360, 300, 160, 'amber', hd('入金までの日数') + '<div class="hic1-big">≈ 60</div><small class="hic1-cap">' + '5月診療 → 7月入金' + '</small>') +
      sidebox('hic2k-side') +
      moral('hic2k-moral', 'KPIは計算式と分母があって初めて役に立つ'),
    steps: [
      { line: kpAt('# サクラシステムズ健保(架空)、昨年度', '- 加入者21,000人; 保険給付¥2,600百万'), say: f('架空の<b>サクラシステムズ</b>健保組合に戻ります: 昨年度の加入者は{0}人、保険給付は¥{1}百万です。', num(KP.people), num(KP.ben)), run: function (a) {
        side(a, 'hic2k-side', '1つのダッシュボード', ['保険者はKPIを組合会と国に報告します。', '診療所は自分の請求KPIを見ます。']);
        a.text('hic2k-fx', '');
        kpBars(a, 0); paint(a, KP_ALL, 'hic2k-soc hic2k-side');
      }, wait: 3400 },
      { line: kpAt('# 費用', '- 1人あたり給付費 = 保険給付 ÷ 加入者数'), say: f('<b>1人あたり給付費</b>は基本の費用KPIです: ¥{0}百万 ÷ {1} = 年<b>{2}</b>。', num(KP.ben), num(KP.people), yen(KP_PER)), run: function (a) {
        side(a, 'hic2k-side', '1人あたり費用', ['被保険者<b>と</b>被扶養者を数える。', '年齢構成が左右する: 高齢の加入者ほど高い。', '1年ではなく推移を見る。']);
        kpBars(a, 0); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-side');
      }, wait: 3800 },
      { line: kpAt('# 予防', '- 健診受診率 = 受診者 ÷ 40〜74歳の加入者'), say: f('<b>健診受診率</b>: 40〜74歳の{1}人のうち{0}人が受診し、<b>{2}%</b>。組合独自の目標は80%です。', num(KP.checked), num(KP.age40), KP_BARS[0][1]), run: function (a) {
        side(a, 'hic2k-side', '特定健診の受診率', ['分母: 40〜74歳の加入者。被扶養者も含む。', '被扶養者がいちばん届きにくい層。']);
        a.text('hic2k-fx', hd('健診') + fld('受診', num(KP.checked)) + fld('40〜74歳', num(KP.age40)));
        var on = kpBars(a, 1); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(0));
      }, wait: 4000 },
      { line: kpAt('- 保健指導の完了率 = 完了者 ÷ 指導が必要な人'), say: f('<b>保健指導の完了率</b>: 結果から保健指導が必要になった{0}人のうち、{1}人が完了し、<b>{2}%</b>です。', num(KP.needG), num(KP.doneG), KP_BARS[1][1]), run: function (a) {
        side(a, 'hic2k-side', '特定保健指導', ['結果に生活習慣のリスクがあると案内されます。', '完了率が低いのはよくあること。難しいKPIです。', '目標は組合が設定(架空)。']);
        a.text('hic2k-fx', hd('保健指導') + fld('完了', num(KP.doneG)) + fld('対象者', num(KP.needG)));
        var on = kpBars(a, 2); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(1));
      }, wait: 4000 },
      { line: kpAt('# 薬剤費', '- 後発医薬品の割合 = 後発品の数量 ÷ 後発品がある薬の数量', '- 国の目標: 80%以上'), say: f('<b>後発医薬品の割合</b>: 後発品がある{1}単位のうち{0}単位が後発品で<b>{2}%</b>、国の目標80%を上回ります。', num(KP.gen), num(KP.genAll), KP_BARS[2][1]), run: function (a) {
        side(a, 'hic2k-side', '後発医薬品', ['数量で、後発品がある薬だけを数える。', '保険者は差額を示す通知を加入者に送る。']);
        a.text('hic2k-fx', hd('後発医薬品') + fld('後発品', num(KP.gen)) + fld('切替可能', num(KP.genAll)));
        var on = kpBars(a, 3); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(2));
      }, wait: 4000 },
      { line: kpAt('# 医療機関側', '- 返戻率 = 返戻された請求 ÷ 送った請求'), say: f('次は診療所の視点。あおぞらは{0}件を請求し{1}件が戻りました: <b>返戻率{2}%</b>、目標1%の2倍です。', num(KP.sent), KP.ret, KP_BARS[3][1]), run: function (a) {
        side(a, 'hic2k-side', '返戻率', ['低いほどよい。', '件数か金額か、どちらで数えたかを示す。', '返戻1件ごとに入金が1か月以上遅れる。']);
        a.text('hic2k-fx', hd('返戻') + fld('返戻件数', KP.ret) + fld('請求件数', num(KP.sent)));
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-fx hic2k-side ' + on);
        tone(a, 'hic2k-fx', kpTone(3));
      }, wait: 4000 },
      { line: kpAt('- 入金までの日数 = 診療から支払いまでの日数'), say: '<b>入金までの日数</b>は問題のない請求で約60日、返戻されるとさらに延びます。', run: function (a) {
        side(a, 'hic2k-side', '資金繰り', ['診療月から支払いまでの日数。', '返戻率が高いと延びる。', '銀行は病院に融資するときに見る。']);
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-days hic2k-side ' + on);
      }, wait: 3600 },
      { line: kpAt('# 予防', '# 薬剤費', '# 医療機関側'), say: '色で読みます: <b>緑</b>は目標達成、<b>赤</b>は要対応。ここでは後発品は良好、健診・保健指導・返戻は改善が必要です。', run: function (a) {
        side(a, 'hic2k-side', '次にすること', ['健診: 被扶養者に届ける。', '保健指導: 完了しやすくする。', '返戻: 原因を探す(実践のケース)。']);
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-side ' + on);
        KP_B.forEach(function (id, k) { tone(a, id, kpTone(k)); });
      }, wait: 4200 },
      { line: kpAt('# まとめ', '- KPIは計算式と分母があって初めて役に立つ'), say: '必ず<b>計算式</b>と<b>分母</b>を示しましょう。「74%」は、誰の74%かが分かるまで意味がありません。', run: function (a) {
        side(a, 'hic2k-side', '覚えておくこと', ['費用: 1人あたり給付費。', '予防: 健診と保健指導。', '薬: 後発品の割合。診療所: 返戻、入金までの日数。']);
        var on = kpBars(a, 4); paint(a, KP_ALL, 'hic2k-soc hic2k-per hic2k-side hic2k-moral ' + on);
        KP_B.forEach(function (id, k) { tone(a, id, kpTone(k)); });
      }, wait: 3600 }
    ]
  });
  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-claim-cycle': {
      facts: [
        ['診療報酬点数表', '全国共通の点数表: 保険診療の各項目に点数があり、1点 = ¥10。2年ごとに改定。'],
        ['レセプト (診療報酬明細書)', '毎月の請求: 患者1人・1か月・保険者1つにつき1件。医科、歯科、調剤は別。'],
        ['支払基金', '社会保険診療報酬支払基金: 被用者保険の請求を審査し支払う。'],
        ['国保連', '国民健康保険団体連合会。都道府県ごとに1つ: 国保と後期高齢者医療の請求を審査。'],
        ['返戻 / 査定', '返戻: 訂正のため支払われずに戻る。査定: 項目が削られるか減額され、残りは支払われる。'],
        ['再審査', '保険者(または査定に納得しない医療機関)が申し出る再審査。']
      ],
      pitfalls: [
        '診療所が各保険者に直接請求すると考える: 請求は審査機関を通ります。',
        '2か月の入金のずれを忘れる: 新しい診療所にはその資金が必要です。',
        '返戻を失われたものとみなす: 直して再請求できますが、入金は後になります。'
      ],
      uses: [
        '診療所の職員が毎月10日までに全請求を点検する。',
        '病院の経理が送った請求と支払予定日から入金を予測する。',
        '保険者が審査機関の請求から毎月の支払いを計画する。'
      ],
      interview: [
        { q: '診療所が5月28日に患者を診ました。いつ支払われますか?', a: '5月分の請求は6月10日までに送られ、6月に審査され、7月に支払われます。返戻されなければ診療の約2か月後です。' },
        { q: '返戻と査定の違いは何ですか?', a: '返戻は請求全体を支払わずに戻し、直して再請求させます。査定は特定の項目を削るか減額し、残りを支払います。' }
      ]
    },
    'hik-systems': {
      facts: [
        ['電子カルテ', '電子カルテ: 診療の記録。'],
        ['レセコン', 'レセコン: 点数表を適用し、領収書を印刷し、毎月の請求を作る。'],
        ['オンライン資格確認', 'オンライン資格確認: 医療機関が全国のサービスに、その日の患者の保険者を問い合わせる。'],
        ['オンライン請求', 'オンライン請求: 閉じたネットワークで審査機関に請求を送ること。'],
        ['適用 / 給付 / 徴収', '保険者の基幹システム: 適用、給付、保険料の徴収。'],
        ['要配慮個人情報', '日本の個人情報保護法(APPI)の要配慮個人情報: 病歴はここに含まれます。']
      ],
      pitfalls: [
        '全国の資格確認サービスが常に正しいと考える: 各保険者の登録と同じだけしか新しくありません。',
        '電子カルテとレセコンを1つのシステムとみなす: ベンダーが違うことが多く、整合を保つ必要があります。',
        '管理なしに請求データを分析に複製する: 機微な個人情報です。'
      ],
      uses: [
        'ベンダーが電子カルテをレセコンやカードリーダーとつなぐ。',
        '保険者のIT部門が毎晩資格を登録し、件数を突き合わせる。',
        'データ担当が請求と健診のデータから保健事業の対象を選ぶ。'
      ],
      interview: [
        { q: '転職したばかりの患者で、診療所のカードリーダーが「記録なし」と表示します。なぜですか?', a: '新しい保険者がまだ全国の資格確認サービスに加入者を登録していないからです。診療所は別の方法で確認できますが、根本原因は保険者の登録のタイミングです。' },
        { q: '請求の誤りの多くはどこから来ますか?', a: '資格と診療のデータが出会うところです: 誤った、または古い保険者情報と、請求項目を裏付けない傷病名です。' }
      ]
    },
    'hik-kpis': {
      facts: [
        ['一人当たり医療費', '加入者1人あたり医療費: 保険給付 ÷ 加入者数。'],
        ['特定健診実施率', '健診受診率: 受診者 ÷ 40〜74歳の加入者。'],
        ['特定保健指導実施率', '保健指導の完了率: 完了者 ÷ 指導が必要な人。'],
        ['後発医薬品使用割合', '後発品がある薬に対する数量ベースの後発品の割合。国の目標は80%とされてきました。'],
        ['返戻率 / 査定率', '医療機関の請求の返戻率と査定率。件数ベースか金額ベース。']
      ],
      pitfalls: [
        '分母なしで率を示す(被保険者だけ? 被扶養者も?)。',
        '年齢構成が大きく違う保険者どうしで1人あたり費用を比べる。',
        '件数ベースと金額ベースの返戻率を混ぜる。'
      ],
      uses: [
        '組合会が保険料率を決める前にKPIを確認する。',
        '診療所の管理者が毎月返戻率と査定率を追う。',
        'コンサルタントが組合を似た組合と比較する。'
      ],
      interview: [
        { q: 'ある組合が健診受診率74%と報告しています。何を尋ねますか?', a: '分母は何か(被扶養者を含む40〜74歳の加入者か)、前年や目標と比べてどうか、被保険者と被扶養者でどう違うかです。' },
        { q: '医療がうまく使われていても1人あたり費用が上がるのはなぜですか?', a: '加入者の高齢化、高額な新しい治療の保険適用、点数表の改定などのためです。判断の前に年齢構成と要因を確認します。' }
      ]
    }
  });
})();
