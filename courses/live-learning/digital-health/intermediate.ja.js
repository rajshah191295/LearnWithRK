/* Digital Health & Telemedicine track: Intermediate lessons (level 'mid'): e-prescriptions and pharmacy
 * delivery, remote patient monitoring with a sample architecture, and engagement metrics.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: shared classes in core.css (tdigitalhea-*); ids tdigitalhea-m-*. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'm-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Saved {0} minutes', 95): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + C + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('digital-health ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), C + 'on'); else a.rm($(k), C + 'on'); }); };
  var node = function (k, x, y, w, h, t, s, tn) {
    return I($(k), x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: C + 'node ' + tn + ' hidden' });
  };
  var bar = function (k, x, y, w, h, t, tn, mid) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (mid ? ' ' + C + 'mid' : '') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];
  var col = function (k, x, base, w, h, t, tn) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'col ' + tn + ' hidden' }); };

  /* ======================= 4. E-prescriptions and pharmacy delivery ======================= */
  var rxCode = [
    '# 紙の処方箋',
    '- 医師が印刷し、患者が持ち運び、薬局がもう一度入力する',
    '- 紛失、読みにくい字、入力ミス',
    '',
    '# 電子処方箋',
    '- 医師が中央のサービスに電子署名して登録する',
    '- 患者は好きな薬局を選び、鍵（カードまたはコード）を渡す',
    '- 薬局が処方箋を取り込み、確認する',
    '- 調剤した内容がサービスに戻る',
    '',
    '# 中央のサービスで可能になる確認',
    '- 2 つのクリニックからの重複投薬',
    '- 別の医師の薬との相互作用',
    '',
    '# オンライン診療後の配送',
    '- 薬剤師がビデオで説明し、それから発送する',
    '- 要冷蔵の薬や規制薬は特別な扱いが必要',
    '',
    '# かえで薬局の KPI（架空の 1 か月）',
    '- 処方箋 1,200 枚、うち電子 480 枚（40%）',
    '- 再入力なし：480 × 2 分 = 16 時間の節約',
    '- 重複アラート 18 件、うち 12 件で処方が変更',
    '',
    '# まとめ',
    '処方箋がデータになり、患者が飲む前に確認できる'
  ];
  var rxAt = finder('dh-erx', rxCode);
  var RX_ALL_N = 1200, RX_E = 480, RX_EPCT = 100 * RX_E / RX_ALL_N, RX_MIN = 2, RX_HOURS = RX_E * RX_MIN / 60;
  var RX_ALERTS = 18, RX_CHANGED = 12, RX_CPCT = Math.round(100 * RX_CHANGED / RX_ALERTS);
  if (RX_EPCT !== 40 || RX_HOURS !== 16 || RX_CPCT !== 67) throw new Error('dh-erx: data drifted');
  var RX_PX = 300 / RX_ALL_N, RX_APX = 12;
  var RX_ACT = ['doc', 'doc2', 'svc', 'pha', 'pt', 'cour'];
  var RX_KPI = ['kh', 'kl0', 'kl1', 'kb0', 'kb1', 'kt0', 'ah', 'al0', 'al1', 'ab0', 'ab1'];
  var RX_ALL = RX_ACT.concat(RX_KPI, ['retype', 'dup', 'side', 'moral']);
  var RX_W = keys('w', 5);
  S.push({
    level: 'mid', id: 'dh-erx', title: '電子処方箋と薬局からの配送', pillar: 'プロセス', file: 'erx.md',
    tag: '電子処方箋は紙の処方箋を<b>共有データ</b>に変えます。どの薬局でも取り込め、先に確認を行えます。',
    code: rxCode.join('\n'),
    html: svg(wire($('w0'), 'M 140 70 L 196 138', {}) + wire($('w1'), 'M 140 180 L 163 180', {}) + wire($('w2'), 'M 297 180 L 318 180', {}) +
        wire($('w3'), 'M 280 290 L 338 210', {}) + wire($('w4'), 'M 140 320 L 163 320', {})) +
      node('doc', 20, 40, 120, 60, '医師', 'クリニック 1', 'green') +
      node('doc2', 20, 150, 120, 60, '別の医師', 'クリニック 2', 'gray') +
      node('svc', 165, 140, 130, 80, '電子処方箋サービス', '中央サーバー', 'purple') +
      node('pha', 320, 150, 120, 60, '薬局', 'かえで（架空）', 'blue') +
      node('pt', 165, 290, 130, 60, '患者', 'どの薬局でも', 'amber') +
      node('cour', 20, 290, 120, 60, '配送業者', '自宅配送', 'gray') +
      tag('retype', 320, 80, 120, '手で再入力', 'red') +
      tag('dup', 150, 232, 160, '重複：同じ薬、クリニック 2', 'red') +
      cap('kh', 20, 40, 420, 'かえで薬局・1 か月（架空）') +
      lab('kl0', 20, 74, 110, 34, '全体') + bar('kb0', 140, 74, Math.round(RX_ALL_N * RX_PX), 34, num(RX_ALL_N), 'gray') +
      lab('kl1', 20, 116, 110, 34, '電子') + bar('kb1', 140, 116, Math.round(RX_E * RX_PX), 34, f('{0} ({1}%)', RX_E, RX_EPCT), 'purple', true) +
      tag('kt0', 20, 164, 420, f('再入力なし：{0} × {1} 分 = {2} 時間の節約', RX_E, RX_MIN, RX_HOURS), 'green') +
      cap('ah', 20, 220, 420, '今月の重複投薬アラート') +
      lab('al0', 20, 252, 110, 34, 'アラート') + bar('ab0', 140, 252, RX_ALERTS * RX_APX, 34, RX_ALERTS, 'amber') +
      lab('al1', 20, 294, 110, 34, '処方を変更') + bar('ab1', 140, 294, RX_CHANGED * RX_APX, 34, f('{0} ({1}%)', RX_CHANGED, RX_CPCT), 'green', true) +
      side() + moral('データとしての処方箋：患者に届く前に確認される'),
    steps: [
      { line: rxAt('# 紙の処方箋', '- 医師が印刷し、患者が持ち運び、薬局がもう一度入力する', '- 紛失、読みにくい字、入力ミス'), say: '紙では、医師が処方箋を印刷し、患者が持ち運び、薬局が<b>もう一度入力</b>します。', run: function (a) {
        say(a, '紙の弱点', ['処方箋をなくしたり、家に忘れたりする。', '再入力は時間がかかり、ミスが入りうる。', 'ほかのクリニックの処方は誰にも見えない。']);
        paint(a, RX_ALL, ['doc', 'pha', 'pt', 'retype', 'side']); wires(a, RX_W, []);
        a.send($('doc'), $('pt'), '紙');
        a.later(900, function () { a.send($('pt'), $('pha'), '紙'); });
      }, wait: 3800 },
      { line: rxAt('# 電子処方箋', '- 医師が中央のサービスに電子署名して登録する'), say: '電子処方箋では、医師が<b>電子署名</b>して、人ではなく中央のサービスに送ります。', run: function (a) {
        say(a, '工程 1・発行', ['医師のシステムが構造化された処方を送る：薬、用量、日数。', '電子署名で誰が発行したかを証明する。', '患者は紙の薬のリストではなく、鍵（ID カードまたはコード）を受け取る。']);
        mark(a, RX_ACT, ['svc']);
        paint(a, RX_ALL, ['doc', 'svc', 'side']); wires(a, RX_W, ['w0']);
        a.send($('doc'), $('svc'), 'Rx');
      }, wait: 3800 },
      { line: rxAt('- 患者は好きな薬局を選び、鍵（カードまたはコード）を渡す'), say: '患者は<b>どの薬局でも</b>選んで鍵を渡せます。持ち運ぶものもなくすものもありません。', run: function (a) {
        say(a, '工程 2・選ぶ', ['自宅や職場の近く、または配送してくれる薬局。', '鍵があればその薬局だけがこの処方箋を開ける。']);
        mark(a, RX_ACT, ['pt']);
        paint(a, RX_ALL, ['doc', 'svc', 'pha', 'pt', 'side']); wires(a, RX_W, ['w0', 'w3']);
        a.send($('pt'), $('pha'), '鍵');
      }, wait: 3600 },
      { line: rxAt('- 薬局が処方箋を取り込み、確認する'), say: '薬局はサービスから<b>処方箋を取り込みます</b>。再入力はなく、薬剤師が確認します。', run: function (a) {
        say(a, '工程 3・調剤', ['データは送られたとおりに薬局システムに届く。', '薬剤師が用量、アレルギー、相互作用を確認する。', '疑問点はこれまでどおり医師に問い合わせる。']);
        mark(a, RX_ACT, ['pha']);
        paint(a, RX_ALL, ['doc', 'svc', 'pha', 'pt', 'side']); wires(a, RX_W, ['w0', 'w2', 'w3']);
        a.send($('svc'), $('pha'), 'Rx');
      }, wait: 3600 },
      { line: rxAt('- 調剤した内容がサービスに戻る'), say: '調剤後、薬局は<b>実際に渡したもの</b>を送り返します。これで記録が完成します。', run: function (a) {
        say(a, '工程 4・ループを閉じる', ['調剤データは処方と違うことがある（例：後発医薬品）。', '次の医師や薬剤師が最近の薬を確認できる。']);
        mark(a, RX_ACT, ['svc']);
        paint(a, RX_ALL, ['doc', 'svc', 'pha', 'pt', 'side']); wires(a, RX_W, ['w0', 'w2', 'w3']);
        a.send($('pha'), $('svc'), '調剤済み');
      }, wait: 3600 },
      { line: rxAt('# 中央のサービスで可能になる確認', '- 2 つのクリニックからの重複投薬', '- 別の医師の薬との相互作用'), say: 'すべての処方箋が 1 か所に集まるので、サービスは別のクリニックとの<b>重複投薬</b>を知らせることができます。', run: function (a) {
        say(a, 'クリニックをまたいだ確認', ['クリニック 2 が先週すでに同じ薬を処方していた。', '調剤の前に医師や薬剤師にアラートが届く。', '紙ではこれは決して見えなかった。']);
        mark(a, RX_ACT, ['doc2']);
        paint(a, RX_ALL, ['doc', 'doc2', 'svc', 'pha', 'pt', 'dup', 'side']); wires(a, RX_W, ['w0', 'w1', 'w2', 'w3']);
        a.send($('doc2'), $('svc'), 'Rx');
        a.flash($('dup'));
      }, wait: 4000 },
      { line: rxAt('# オンライン診療後の配送', '- 薬剤師がビデオで説明し、それから発送する', '- 要冷蔵の薬や規制薬は特別な扱いが必要'), say: 'オンライン診療の後、薬剤師が<b>ビデオで薬を説明</b>し、配送業者が届けます。', run: function (a) {
        say(a, '配送', ['オンラインでも、説明は引き続き薬剤師の義務。', '冷蔵が必要な薬や、厳しく管理される薬もある。', '配送を追跡する：「薬はどこ？」は苦情の上位。']);
        mark(a, RX_ACT, ['cour']);
        paint(a, RX_ALL, RX_ACT.filter(function (k) { return k !== 'doc2'; }).concat(['side'])); wires(a, RX_W, ['w0', 'w2', 'w3', 'w4']);
        a.send($('pha'), $('pt'), 'ビデオ');
        a.later(900, function () { a.send($('cour'), $('pt'), '薬'); });
      }, wait: 4000 },
      { line: rxAt('# かえで薬局の KPI（架空の 1 か月）', '- 処方箋 1,200 枚、うち電子 480 枚（40%）', '- 再入力なし：480 × 2 分 = 16 時間の節約', '- 重複アラート 18 件、うち 12 件で処方が変更'), say: f('かえで薬局では処方箋の <b>{0}%</b> が電子です。入力が {1} 時間減り、{2} 件のアラートで処方が変わりました。', RX_EPCT, RX_HOURS, RX_CHANGED), run: function (a) {
        say(a, '何を測るか', ['<b>電子の割合</b>：クリニックの参加とともにしか増えない。', '<b>節約時間</b>：入力、電話、処方箋の紛失。', '<b>対応されたアラート</b>：無視されるアラートが多いならノイズ。']);
        mark(a, RX_ACT, []);
        paint(a, RX_ALL, RX_KPI.concat(['side'])); wires(a, RX_W, []);
      }, wait: 4200 },
      { line: rxAt('# まとめ', '処方箋がデータになり、患者が飲む前に確認できる'), say: '大きな変化は速さではありません。処方箋が<b>データ</b>になり、患者が薬を飲む<b>前に</b>安全確認ができることです。', run: function (a) {
        say(a, '価値にはネットワークが必要', ['クリニックや薬局が参加するほど、確認はより完全になる。', '大半が参加するまでは、紙と電子が並行して動く。']);
        mark(a, RX_ACT, ['svc']);
        paint(a, RX_ALL, RX_ACT.concat(['side', 'moral'])); wires(a, RX_W, RX_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Remote patient monitoring and wearables ======================= */
  var rmCode = [
    '# 遠隔患者モニタリング（RPM）',
    '- 自宅で測り、クリニックで確認する',
    '- 血圧、体重、血糖、酸素、心拍リズム',
    '',
    '# 構成例',
    '- 機器 → スマホアプリ（Bluetooth）→ クラウド API',
    '- ルールエンジン：患者ごとのしきい値',
    '- 看護師ダッシュボード：アラート、傾向、電話リスト',
    '- 電子カルテ：全測定値ではなく要約',
    '',
    '# 心不全プログラム（あおば病院、架空）',
    '- 150 人の患者が毎朝体重を測る',
    '- ルール：3 日で +2 kg → 看護師が電話する',
    '- 1 か月：予定 4,500 件、受信 4,050 件（90%）',
    '- アラート 60 件、対応が必要だったのは 15 件',
    '',
    '# データの欠落も情報',
    '- 150 人中 20 人が 1 週間何も送らなかった',
    '- その人たちにも電話：体重計の故障か、悪化しているのか？',
    '',
    '# 誰が作業するか',
    '- アラート：60 × 10 分 = 月 10 時間',
    '- 毎日の確認：20 分 × 30 日 = 10 時間',
    '',
    '# まとめ',
    'RPM は機器だけでなく、人が運営するサービス'
  ];
  var rmAt = finder('dh-rpm', rmCode);
  var RM_PTS = 150, RM_DAYS = 30, RM_EXP = RM_PTS * RM_DAYS, RM_GOT = 4050, RM_GPCT = 100 * RM_GOT / RM_EXP;
  var RM_ALERTS = 60, RM_ACT = 15, RM_APCT = 100 * RM_ACT / RM_ALERTS, RM_SILENT = 20;
  var RM_ALERT_MIN = 10, RM_REVIEW_MIN = 20, RM_H1 = RM_ALERTS * RM_ALERT_MIN / 60, RM_H2 = RM_REVIEW_MIN * RM_DAYS / 60;
  var RM_HOURS = RM_H1 + RM_H2, RM_PER_PT = RM_HOURS * 60 / RM_PTS;
  /* one patient's morning weights (kg); rule: rise of 2 kg or more versus 3 days earlier */
  var RM_WT = [68.0, 68.2, 67.9, 68.1, 68.4, 69.3, 70.4], RM_RULE = 2, RM_LAG = 3;
  var RM_HIT = -1;
  RM_WT.forEach(function (w, k) { if (RM_HIT < 0 && k >= RM_LAG && w - RM_WT[k - RM_LAG] >= RM_RULE - 1e-9) RM_HIT = k; });
  var RM_RISE = (RM_WT[RM_HIT] - RM_WT[RM_HIT - RM_LAG]).toFixed(1);
  var RM_SQ = 15, RM_PER_SQ = RM_PTS / RM_SQ, RM_SQ_OFF = RM_SILENT / RM_PER_SQ;
  if (RM_EXP !== 4500 || RM_GPCT !== 90 || RM_APCT !== 25 || RM_HIT !== 6 || RM_RISE !== '2.3' || RM_HOURS !== 20 || RM_PER_PT !== 8 ||
    RM_PER_SQ !== 10 || RM_SQ_OFF !== 2) throw new Error('dh-rpm: data drifted');
  /* architecture: [key, title, note, x, y, tone]; snake: top row left→right, bottom row right→left */
  var RM_ARCH = [['dev', '体重計・血圧計', 'at home', 20, 50, 'blue'], ['app', 'スマホアプリ', 'Bluetooth', 165, 50, 'blue'], ['api', 'クラウド API', 'stores readings', 310, 50, 'purple'],
    ['rules', 'ルールエンジン', 'thresholds', 310, 170, 'amber'], ['dash', '看護師ダッシュボード', 'アラート、電話リスト', 165, 170, 'green'], ['ehr', '電子カルテ', 'summary note', 20, 170, 'gray']];
  var RM_AK = RM_ARCH.map(function (r) { return r[0]; });
  var RM_BASE = 340, RM_KG = 60, RM_MIN = 67;
  var RM_CHART = keys('d', 7).concat(keys('dx', 7), ['ch', 'rule', 'hit']);
  var RM_MONTH = ['mh', 'ml0', 'ml1', 'mb0', 'mb1', 'ah', 'al0', 'al1', 'ab0', 'ab1'];
  var RM_WORK = ['wh', 'wl0', 'wl1', 'wb0', 'wb1', 'wt'];
  var RM_ALL = RM_AK.concat(RM_CHART, RM_MONTH, keys('sq', RM_SQ), ['sqh', 'sqt'], RM_WORK, ['home', 'side', 'moral']);
  var RM_W = keys('w', 5);
  var rmChart = function (a, upto) {
    range(7).forEach(function (k) { tone(a, 'd' + k, k === RM_HIT && upto >= RM_HIT ? 'red' : 'blue'); });
    return keys('d', upto + 1).concat(keys('dx', 7), ['ch', 'rule']).concat(upto >= RM_HIT ? ['hit'] : []);
  };
  var rmSq = function (a) { range(RM_SQ).forEach(function (k) { tone(a, 'sq' + k, k < RM_SQ_OFF ? 'red' : 'green'); }); };
  S.push({
    level: 'mid', id: 'dh-rpm', title: '遠隔患者モニタリングとウェアラブル', pillar: 'システム', file: 'rpm.md',
    tag: '自宅の機器が<b>ルールエンジン</b>と<b>看護師ダッシュボード</b>に測定値を送り、人がデータを医療に変えます。',
    code: rmCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 80 L 163 80', {}) + wire($('w1'), 'M 295 80 L 308 80', {}) + wire($('w2'), 'M 375 110 L 375 168', {}) +
        wire($('w3'), 'M 310 200 L 297 200', {}) + wire($('w4'), 'M 165 200 L 152 200', {})) +
      RM_ARCH.map(function (r) { return node(r[0], r[3], r[4], 130, 60, r[1], r[2], r[5]); }).join('') +
      card('home', 20, 260, 420, hd('自宅での主な測定') + li('血圧・体重・血糖・酸素（SpO₂）・心拍リズム（心電図パッチやウォッチ）'), 'blue') +
      cap('ch', 20, 40, 420, '上田さんの朝の体重、kg（架空）') +
      tag('rule', 20, 70, 420, f('ルール：{1} 日以内に +{0} kg → 看護師が電話する', RM_RULE, RM_LAG), 'amber') +
      RM_WT.map(function (w, k) { return col('d' + k, 40 + k * 58, RM_BASE, 44, Math.round((w - RM_MIN) * RM_KG), w.toFixed(1), 'blue'); }).join('') +
      RM_WT.map(function (w, k) { return I($('dx' + k), 40 + k * 58, RM_BASE + 6, f('{0} 日目', k + 1), { w: 44, cls: C + 'xl hidden' }); }).join('') +
      tag('hit', 250, 118, 190, f('{0} 日目：{2} 日で +{1} kg → アラート', RM_HIT + 1, RM_RISE, RM_LAG), 'red') +
      cap('mh', 20, 40, 420, f('あおば病院・患者 {0} 人・1 か月', RM_PTS)) +
      lab('ml0', 20, 72, 110, 34, '予定') + bar('mb0', 140, 72, 300, 34, num(RM_EXP), 'gray') +
      lab('ml1', 20, 114, 110, 34, '受信') + bar('mb1', 140, 114, Math.round(300 * RM_GPCT / 100), 34, f('{0} ({1}%)', num(RM_GOT), RM_GPCT), 'blue') +
      cap('ah', 20, 180, 420, 'ルールエンジンからのアラート') +
      lab('al0', 20, 212, 110, 34, 'アラート') + bar('ab0', 140, 212, RM_ALERTS * 4, 34, RM_ALERTS, 'amber') +
      lab('al1', 20, 254, 110, 34, '対応が必要') + bar('ab1', 140, 254, RM_ACT * 4, 34, f('{0} ({1}%)', RM_ACT, RM_APCT), 'red', true) +
      cap('sqh', 20, 40, 420, f('患者 {0} 人・1 マス = {1} 人', RM_PTS, RM_PER_SQ)) +
      range(RM_SQ).map(function (k) { return I($('sq' + k), 20 + (k % 5) * 60, 76 + Math.floor(k / 5) * 60, '', { w: 50, h: 50, cls: C + 'sq green hidden' }); }).join('') +
      tag('sqt', 20, 270, 420, f('患者 {1} 人中 {0} 人が 1 週間何も送らなかった', RM_SILENT, RM_PTS), 'red') +
      cap('wh', 20, 40, 420, '月あたりの看護師の時間') +
      lab('wl0', 20, 74, 110, 40, 'アラート電話') + bar('wb0', 140, 74, RM_H1 * 20, 40, f('{0} h', RM_H1), 'amber') +
      lab('wl1', 20, 124, 110, 40, '毎日の確認') + bar('wb1', 140, 124, RM_H2 * 20, 40, f('{0} h', RM_H2), 'green') +
      tag('wt', 20, 184, 420, f('看護師が月 {0} 時間 ≈ 患者 1 人あたり {1} 分', RM_HOURS, RM_PER_PT), 'purple') +
      side() + moral('RPM は、毎日アラートを担当する人がいてこそ機能する'),
    steps: [
      { line: rmAt('# 遠隔患者モニタリング（RPM）', '- 自宅で測り、クリニックで確認する', '- 血圧、体重、血糖、酸素、心拍リズム'), say: '<b>遠隔患者モニタリング</b>：患者が自宅で測り、ケアチームが受診と受診の間に数値を確認します。', run: function (a) {
        say(a, 'なぜ RPM か', ['慢性疾患は受診時ではなく、受診の間に変化する。', '救急になる前に、数日早く問題を見つける。', '心不全、高血圧、糖尿病、COPD でよく使われる。']);
        mark(a, RM_AK, ['dev']);
        paint(a, RM_ALL, ['dev', 'home', 'side']); wires(a, RM_W, []);
      }, wait: 3800 },
      { line: rmAt('# 構成例', '- 機器 → スマホアプリ（Bluetooth）→ クラウド API'), say: '構成例：機器が測定値を <b>Bluetooth</b> でスマホアプリに送り、アプリが<b>クラウド API</b> にアップロードします。', run: function (a) {
        say(a, 'データを取り込む', ['スマホの代わりに携帯回線のハブを使う機器もある：高齢の患者に使いやすい。', '各測定値には時刻、機器 ID、患者 ID がつく。', '生の測定値を保存し、黙って「修正」しない。']);
        mark(a, RM_AK, ['app', 'api']);
        paint(a, RM_ALL, ['dev', 'app', 'api', 'side']); wires(a, RM_W, ['w0', 'w1']);
        a.send($('dev'), $('app'), '70.4');
        a.later(800, function () { a.send($('app'), $('api'), '70.4'); });
      }, wait: 4000 },
      { line: rmAt('- ルールエンジン：患者ごとのしきい値', '- 看護師ダッシュボード：アラート、傾向、電話リスト', '- 電子カルテ：全測定値ではなく要約'), say: '<b>ルールエンジン</b>が各測定値を患者のしきい値と比べます。アラートは<b>看護師ダッシュボード</b>へ、電子カルテには要約だけが入ります。', run: function (a) {
        say(a, 'データを業務に変える', ['<b>ルール</b>：医師が患者ごとに設定（例：体重、血圧の上限）。', '<b>ダッシュボード</b>：今日電話すべき人を、リスク順に。', '<b>電子カルテ</b>：週ごとの要約。何千もの生データは記録を埋もれさせる。']);
        mark(a, RM_AK, ['rules', 'dash']);
        paint(a, RM_ALL, RM_AK.concat(['side'])); wires(a, RM_W, RM_W);
        range(4).forEach(function (k) { a.later(k * 380, function () { a.send($(RM_AK[k + 1]), $(RM_AK[k + 2]), '▪'); }); });
      }, wait: 4400 },
      { line: rmAt('# 心不全プログラム（あおば病院、架空）', '- 150 人の患者が毎朝体重を測る', '- ルール：3 日で +2 kg → 看護師が電話する'), say: f('心不全では、急な体重増加は体に水がたまっているサインのことが多いです。上田さんは <b>{1} 日で {0} kg</b> 増え、{2} 日目にルールが作動します。', RM_RISE, RM_LAG, RM_HIT + 1), run: function (a) {
        say(a, '1 人の患者', ['1～5 日目：通常の小さな上下。', f('{0} 日目：{1} kg、3 日前は {2} kg。', RM_HIT + 1, RM_WT[RM_HIT].toFixed(1), RM_WT[RM_HIT - RM_LAG].toFixed(1)), '看護師が電話し、医師が利尿薬を調整することも。入院を避けられるかもしれない。']);
        mark(a, RM_AK, []);
        paint(a, RM_ALL, rmChart(a, 6).concat(['side'])); wires(a, RM_W, []);
        a.flash($('d' + RM_HIT));
      }, wait: 4400 },
      { line: rmAt('- 1 か月：予定 4,500 件、受信 4,050 件（90%）', '- アラート 60 件、対応が必要だったのは 15 件'), say: f('1 か月で測定値の {0}% が届き、対応が必要なのは<b>アラート {2} 件中 {1} 件</b>だけ。残りは仕分けるべきノイズです。', RM_GPCT, RM_ACT, RM_ALERTS), run: function (a) {
        say(a, 'ルールを調整する', ['厳しすぎる：看護師がアラートに埋もれ、無視し始める。', '緩すぎる：本当の問題を見逃す。', 'アラートの結果を毎月見直し、患者ごとに調整する。']);
        paint(a, RM_ALL, RM_MONTH.concat(['side'])); wires(a, RM_W, []);
      }, wait: 4200 },
      { line: rmAt('# データの欠落も情報', '- 150 人中 20 人が 1 週間何も送らなかった', '- その人たちにも電話：体重計の故障か、悪化しているのか？'), say: f('沈黙もサインです：<b>{0} 人</b>が 1 週間何も送りませんでした。電池切れの人もいれば、体重計に乗れないほど具合が悪い人もいるかもしれません。', RM_SILENT), run: function (a) {
        say(a, '空白に注意', ['値のルールの横に「N 日間データなし」のルールを加える。', '患者ごとに継続率を追い、機器に苦労する人を手助けする。', '消費者向けウェアラブルは処方される機器より空白が多い。']);
        rmSq(a);
        paint(a, RM_ALL, keys('sq', RM_SQ).concat(['sqh', 'sqt', 'side'])); wires(a, RM_W, []);
      }, wait: 4200 },
      { line: rmAt('# 誰が作業するか', '- アラート：60 × 10 分 = 月 10 時間', '- 毎日の確認：20 分 × 30 日 = 10 時間'), say: f('誰かが作業しなければなりません：月に約 <b>{0} 時間</b>の看護師の時間、患者 1 人あたりおよそ {1} 分です。', RM_HOURS, RM_PER_PT), run: function (a) {
        say(a, '人員を計画する', ['週末や祝日は誰が確認する？', '赤のアラートへの対応時間は？', '職員の時間に予算がなければ、プログラムは静かに止まる。']);
        paint(a, RM_ALL, RM_WORK.concat(['side'])); wires(a, RM_W, []);
      }, wait: 4000 },
      { line: rmAt('# まとめ', 'RPM は機器だけでなく、人が運営するサービス'), say: 'RPM は<b>サービス</b>です：機器、データの流れ、ルール、<b>そして</b>すべてのアラートに応えるチーム。', run: function (a) {
        say(a, '医療用か、消費者向けか？', ['処方される機器：精度が検証済み、空白が少ない。', '消費者向けウェアラブル：安くて人気だが、精度はまちまち。', 'そのデータで下す判断に合った機器を選ぶ。']);
        mark(a, RM_AK, ['dash']);
        paint(a, RM_ALL, RM_AK.concat(['side', 'moral'])); wires(a, RM_W, RM_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Engagement metrics ======================= */
  var enCode = [
    '# ファネル（ホシ睡眠、架空のコホート）',
    '- ダウンロード 10,000 件',
    '- 4,000 人が初期設定を完了（40%）',
    '- 4 週目も使っているのは 1,600 人（16%）',
    '- 90 日目に使っているのは 700 人（7%）',
    '',
    '# よく使う指標',
    '- アクティベーション：初期設定完了 ÷ ダウンロード',
    '- 継続率：N 日目のアクティブ ÷ 開始者',
    '- DAU/MAU：日次 500 ÷ 月次 2,000 人 = 25%',
    '',
    '# コホート曲線',
    '- 多くの人は最初の 2 週間で離れる',
    '- その後、曲線は平らになる：残った人が本当の利用者',
    '',
    '# 見栄えの指標か、価値の指標か？',
    '- ダウンロード数や利用時間は資料映えする',
    '- 支払者が求めるのは成果：睡眠、血圧、病欠日数',
    '',
    '# 継続利用は手段',
    '- このプログラムには週 3 回を 6 週間続ける必要がある',
    '- 4,000 人中 1,000 人がその量に達した（25%）',
    '',
    '# まとめ',
    '継続利用は成果を説明するために測るもので、成果の代わりではない'
  ];
  var enAt = finder('dh-engagement', enCode);
  /* funnel: [label, users, tone] */
  var EN_F = [['ダウンロード', 10000, 'gray'], ['初期設定完了', 4000, 'blue'], ['4 週目', 1600, 'green'], ['90 日目', 700, 'purple']];
  var EN_PCT = EN_F.map(function (s) { return Math.round(100 * s[1] / EN_F[0][1]); });
  var EN_DAU = 500, EN_MAU = 2000, EN_STICK = 100 * EN_DAU / EN_MAU, EN_DOSE = 1000, EN_DPCT = 100 * EN_DOSE / EN_F[1][1];
  /* weekly retention of onboarded users (%), week 0 to week 12 */
  var EN_RET = [100, 70, 55, 46, 40, 35, 31, 28, 25, 23, 21, 19, 18];
  if (EN_PCT.join(',') !== '100,40,16,7' || EN_STICK !== 25 || EN_DPCT !== 25 || EN_RET[4] !== Math.round(100 * EN_F[2][1] / EN_F[1][1]) ||
    EN_RET[12] !== Math.round(100 * EN_F[3][1] / EN_F[1][1])) throw new Error('dh-engagement: data drifted');
  var EN_PX = 300 / EN_F[0][1], EN_BASE = 330, EN_RPX = 2.4;
  var EN_FUN = ['fh'].concat(keys('fl', 4), keys('fb', 4));
  var EN_CUR = ['rh'].concat(keys('r', 13), keys('rx', 13));
  var EN_ALL = EN_FUN.concat(EN_CUR, ['stick', 'drop', 'flat', 'van', 'val', 'dose', 'dt', 'side', 'moral']);
  var enFun = function (n) { return ['fh'].concat(keys('fl', n), keys('fb', n)); };
  var enCurve = function (a, hi) {
    range(13).forEach(function (k) { tone(a, 'r' + k, hi === 'drop' && k >= 1 && k <= 2 ? 'red' : hi === 'flat' && k >= 8 ? 'green' : 'blue'); });
    return EN_CUR.slice();
  };
  S.push({
    level: 'mid', id: 'dh-engagement', title: '継続利用の指標：ダウンロードから成果まで', pillar: 'KPIs', file: 'engagement.md',
    tag: '多くの利用者は最初の数週間で離れます。<b>ファネルと継続率</b>を測りつつ、売るのは<b>成果</b>です。',
    code: enCode.join('\n'),
    html: cap('fh', 20, 40, 420, 'ホシ睡眠・ある月のダウンロードのコホート') +
      EN_F.map(function (s, k) {
        return lab('fl' + k, 20, 76 + k * 52, 100, 40, s[0]) +
          I($('fb' + k), 130, 76 + k * 52, '<span>' + f('{0} ({1}%)', num(s[1]), EN_PCT[k]) + '</span>', { w: Math.max(14, Math.round(s[1] * EN_PX)), h: 40, cls: C + 'bar ' + C + 'out ' + s[2] + ' hidden' });
      }).join('') +
      tag('stick', 20, 300, 420, f('DAU/MAU = {0} ÷ {1} = {2}%：月次利用者の 4 分の 1 が普段の日に訪れる', EN_DAU, num(EN_MAU), EN_STICK), 'amber') +
      cap('rh', 20, 40, 420, '初期設定を終えた利用者の週ごとの継続率（%）') +
      EN_RET.map(function (r, k) { return col('r' + k, 24 + k * 32, EN_BASE, 26, Math.round(r * EN_RPX), r, 'blue'); }).join('') +
      EN_RET.map(function (r, k) { return I($('rx' + k), 24 + k * 32, EN_BASE + 6, 'W' + k, { w: 26, cls: C + 'xl hidden' }); }).join('') +
      tag('drop', 150, 70, 290, f('1～2 週目：{0}% から {1}% へ低下', EN_RET[0], EN_RET[2]), 'red') +
      tag('flat', 150, 70, 290, f('8～12 週目：わずか {0}% → {1}%', EN_RET[8], EN_RET[12]), 'green') +
      card('van', 20, 40, 420, hd('見栄えの指標') + li('ダウンロード数、登録数、アプリの総利用時間。') + li('広告で簡単に増やせるが、健康についてはほとんど語らない。'), 'gray') +
      card('val', 20, 190, 420, hd('価値の指標') + li('成果：睡眠の質、血圧、HbA1c、病欠日数。') + li('プログラムが効くために必要な継続利用。'), 'green') +
      card('dose', 20, 40, 420, hd('プログラムの「用量」') + li('ホシの睡眠プログラムには<b>週 3 回を 6 週間</b>が必要です。') +
        li('毎日の起動ではなく、その用量に達した利用者の割合を測る。') + li('使うほどよいとは限らない：確認しすぎると不安が増すこともある。'), 'purple') +
      tag('dt', 20, 230, 420, f('初期設定を終えた {1} 人中 {0} 人が用量に到達（{2}%）', num(EN_DOSE), num(EN_F[1][1]), EN_DPCT), 'purple') +
      side() + moral('継続利用は成果を説明するが、成果の代わりにはならない'),
    steps: [
      { line: enAt('# ファネル（ホシ睡眠、架空のコホート）', '- ダウンロード 10,000 件', '- 4,000 人が初期設定を完了（40%）'), say: f('ダウンロード {0} 件のうち、初期設定を終えるのは <b>{1}%</b> だけ。最初の画面ですでに大半を失います。', num(EN_F[0][1]), EN_PCT[1]), run: function (a) {
        say(a, '初期設定', ['長い登録フォームや同意画面で人が離れる。', '最初のセッションに必要なことだけを聞く。', 'それでも健康アプリはデータの使い方をはっきり説明する必要がある。']);
        paint(a, EN_ALL, enFun(2).concat(['side']));
      }, wait: 3800 },
      { line: enAt('- 4 週目も使っているのは 1,600 人（16%）', '- 90 日目に使っているのは 700 人（7%）'), say: f('4 週目にはダウンロードの <b>{0}%</b> が使い続けていますが、90 日目にはわずか <b>{1}%</b> です。', EN_PCT[2], EN_PCT[3]), run: function (a) {
        say(a, '健康アプリでは普通', ['多くのアプリは 1 か月以内に利用者の大半を失う。', '健康の変化には数週間から数か月かかる：離脱は成果も損なう。']);
        paint(a, EN_ALL, enFun(4).concat(['side']));
        a.flash($('fb3'));
      }, wait: 3800 },
      { line: enAt('# よく使う指標', '- アクティベーション：初期設定完了 ÷ ダウンロード', '- 継続率：N 日目のアクティブ ÷ 開始者'), say: '標準的な 2 つの指標：<b>アクティベーション</b>（きちんと始めたか？）と<b>継続率</b>（N 日目もいるか？）。', run: function (a) {
        say(a, '定義は一度だけ', [f('アクティベーション = {0} ÷ {1} = {2}%。', num(EN_F[1][1]), num(EN_F[0][1]), EN_PCT[1]), '継続率：「アクティブ」の意味を決める（起動した？セッションを終えた？）。', '後で定義を変えると、推移が意味を失う。']);
        paint(a, EN_ALL, enFun(4).concat(['side']));
      }, wait: 4000 },
      { line: enAt('- DAU/MAU：日次 500 ÷ 月次 2,000 人 = 25%'), say: f('<b>DAU/MAU</b> は定着度を示します：月次 {1} 人のうち日次 {0} 人で <b>{2}%</b>。', EN_DAU, num(EN_MAU), EN_STICK), run: function (a) {
        say(a, 'DAU/MAU', ['日次アクティブ ÷ 月次アクティブ利用者。', '毎日の習慣のアプリ（睡眠、食事）に役立つ。', '週 1 回のプログラムや月 1 回の血液検査には意味がない。']);
        paint(a, EN_ALL, enFun(4).concat(['stick', 'side']));
      }, wait: 3800 },
      { line: enAt('# コホート曲線', '- 多くの人は最初の 2 週間で離れる'), say: f('<b>コホート曲線</b>は 1 つのグループを時間とともに追います。継続率はわずか 2 週間で 100% から <b>{0}%</b> に落ちます。', EN_RET[2]), run: function (a) {
        say(a, 'コホートを読む', ['コホート = 同じ週や月に始めた利用者。', 'コホートを比べて、変更が効いたかを見る。', '急な部分は、初期設定と最初の 1 週間で直すべき場所を示す。']);
        paint(a, EN_ALL, enCurve(a, 'drop').concat(['drop', 'side']));
      }, wait: 4000 },
      { line: enAt('- その後、曲線は平らになる：残った人が本当の利用者'), say: f('その後、曲線は<b>平らになります</b>：8 週目から 12 週目で {0}% から {1}% に下がるだけ。これが本当の利用者です。', EN_RET[8], EN_RET[12]), run: function (a) {
        say(a, '平らな部分', ['その高さが本当の価値の最良のサイン。', '役立つリマインダー、人によるコーチング、ケアチームで高める。', 'この利用者たちから、続ける理由を学ぶ。']);
        paint(a, EN_ALL, enCurve(a, 'flat').concat(['flat', 'side']));
      }, wait: 4000 },
      { line: enAt('# 見栄えの指標か、価値の指標か？', '- ダウンロード数や利用時間は資料映えする', '- 支払者が求めるのは成果：睡眠、血圧、病欠日数'), say: '<b>見栄えの指標</b>はスライド映えします。支払者が求めるのは<b>価値</b>：健康やコストは変わったか？', run: function (a) {
        say(a, '相手ごとの関心', ['投資家：成長と継続率。', '雇用主と保険者：成果とコスト。', '臨床医：安全性と臨床結果。']);
        paint(a, EN_ALL, ['van', 'val', 'side']);
      }, wait: 4000 },
      { line: enAt('# 継続利用は手段', '- このプログラムには週 3 回を 6 週間続ける必要がある', '- 4,000 人中 1,000 人がその量に達した（25%）'), say: f('プログラムに必要な<b>用量</b>を定め、誰が達したかを測ります：ここでは初期設定を終えた利用者の {0}%。', EN_DPCT), run: function (a) {
        say(a, '落とし穴', ['用量に達した人は、単に意欲が高いだけかもしれない。', 'だから「最後まで続けた人は改善した」はアプリが効く証明にならない。', '公平な試験には比較グループが必要で、理想は無作為化です。']);
        paint(a, EN_ALL, ['dose', 'dt', 'side']);
      }, wait: 4200 },
      { line: enAt('# まとめ', '継続利用は成果を説明するために測るもので、成果の代わりではない'), say: 'ファネルと継続率は製品の改善に使い、払う人には<b>成果</b>を報告しましょう。', run: function (a) {
        say(a, 'よいダッシュボード', ['製品チーム向けのファネルとコホート曲線。', 'プログラムごとの用量到達。', '支払者向けの成果とコスト、比較グループ付き。']);
        paint(a, EN_ALL, enCurve(a, '').concat(['side', 'moral']));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-erx': {
      facts: [['e-Prescription', '中央のサービスでデータとして発行・署名される処方箋'],
        ['アクセスキー', '選んだ薬局が処方箋を開けるようにする ID カードやコード'],
        ['調剤記録', '薬局が実際に渡したもの。サービスに送り返される'],
        ['重複・相互作用の確認', '2 つの処方が重なったり衝突したりするときのアラート'],
        ['コールドチェーン', '薬局から患者まで薬を冷たいまま保つこと']],
      pitfalls: ['一部のクリニックと薬局しかつながっていないのに、完全な安全確認を期待する。',
        '小さな重なりにも毎回アラートが出て、薬剤師がクリックで飛ばすようになる。',
        '配送サービスで薬剤師の説明を忘れる：説明は引き続き必要。'],
      uses: ['クリニックの紙から電子処方箋への切り替えを計画する。',
        'オンライン診療サービスの薬局工程を設計する。'],
      interview: [{ q: '中央の電子処方箋サービスは、速さ以外に何をもたらしますか？', a: 'すべての処方箋と調剤記録が 1 か所に集まるので、医師や薬剤師はほかのクリニックの最近の薬を確認でき、調剤前に重複や相互作用のアラートを受け取れます。再入力のミスもなくなり、患者はつながっているどの薬局でも選べます。参加するクリニックと薬局が増えるほど価値が高まります。' }]
    },
    'dh-rpm': {
      facts: [['RPM', '遠隔患者モニタリング：自宅での測定値をケアチームが確認する'],
        ['ルールエンジン', '測定値を患者ごとのしきい値と比べ、アラートを出すソフト'],
        ['アラート疲れ', '誤りや軽微なものが多すぎて、職員がアラートを無視すること'],
        ['アドヒアランス', '患者が計画どおりに実際に測っているか'],
        ['ゲートウェイ', '機器の測定値をクラウドに転送するスマホや携帯回線のハブ']],
      pitfalls: ['アラートを確認する看護師の時間に予算をつけずに機器を買う。',
        'すべての測定値を電子カルテにコピーし、記録を埋もれさせる。',
        'データを送らなくなった患者を放置する：沈黙は機器の故障や病状の悪化を意味しうる。',
        '検証された精度が必要な判断に、消費者向けの測定値を使う。'],
      uses: ['退院後の心不全、高血圧、糖尿病、COPD のプログラム。',
        '病院の在宅モニタリングサービスのデータの流れと人員体制を設計する。'],
      interview: [{ q: 'ある RPM プログラムでは月 60 件のアラートがあり、対応が必要なのは 15 件だけです。どうしますか？', a: '対応不要だった 45 件を原因別に見直します：不適切なしきい値、機器のエラー、既知の患者の傾向。医師と患者ごとにしきい値を調整し、ありえない測定値のチェックを加え、データなしのルールは残します。調整で本当の問題が隠れないよう、対応が必要なアラートの割合と見逃した事象を毎月追います。' }]
    },
    'dh-engagement': {
      facts: [['アクティベーション', '新規利用者のうち、初期設定や最初の重要な行動を終えた割合'],
        ['継続率（N 日目）', '開始から N 日後も使っているコホートの割合'],
        ['DAU/MAU', '日次 ÷ 月次アクティブ利用者：毎日の習慣のアプリの定着度'],
        ['コホート', '同じ期間に始めた利用者を、時間とともに追うもの'],
        ['用量', 'プログラムが効果を出すのに必要な利用量']],
      pitfalls: ['成果を尋ねた支払者に、ダウンロード数と利用時間を報告する。',
        '「アクティブ」の定義を変えて、新旧の数字を比べる。',
        '最後まで続けた人のほうが改善したからアプリは効く、と主張する（選択バイアス）。',
        '利用者を困らせたり不安にさせたりする通知で、継続利用そのものを目的にする。'],
      uses: ['健康アプリのチーム向けに製品ダッシュボードを作る。',
        '雇用主や保険者の顧客向けに更新時の報告書を準備する。'],
      interview: [{ q: '「プログラムを完了した利用者のほうが改善した」が弱い証拠なのはなぜですか？', a: '完了する人はもともと意欲が高い、健康である、支えがあることが多く、どのみち改善したかもしれません。公平な比較、理想的には無作為化した対照群が必要で、完了した人だけでなく、プログラムを提供された全員を分析すべきです。' }]
    }
  });
})();
