/* Digital Health & Telemedicine track: Real-world lessons (level 'pro'): a client project bringing online
 * follow-ups to a clinic group, the Japan market, and an outage incident with its postmortem.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: shared classes in core.css (tdigitalhea-*); ids tdigitalhea-r-*. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'r-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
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
  var bar = function (k, x, y, w, h, t, tn, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (out ? ' ' + C + 'out' : ' ' + C + 'mid') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 10. Client project: online follow-ups for a clinic group ======================= */
  var pjCode = [
    '# 依頼内容',
    '- ひかりクリニック（架空）：8 院、医師 40 人',
    '- 目標：病状の安定した慢性疾患の患者にオンライン再診',
    '- 理事会は 6 か月以内の成果を求めている',
    '',
    '# 現状調査',
    '- 慢性疾患の患者 9,000 人が毎月来院',
    '- 30% が 30 分以上離れた所に住む',
    '- 目標：月 1,500 件のオンライン再診',
    '',
    '# 作るか買うか',
    '- ビデオ基盤は買い、クリニックの記録との連携は作る',
    '',
    '# 段階的な展開',
    '- 試行：2 院で 8 週間、その後 go/no-go の判断',
    '- 次に 3 院、最後に残りの 3 院',
    '',
    '# 試行の結果',
    '- オンライン診療 600 件を予約、552 件を実施（92%）',
    '- 無断キャンセル：オンライン 8%、対面 15%',
    '- 医師の時間は同じ、患者の時間は 95 分の節約',
    '',
    '# うまくいった理由',
    '- 受付職員が説明し、予約し、通話をテストした',
    '- 高齢の患者：まずテスト通話、家族の同席も歓迎',
    '',
    '# まとめ',
    '小さく始め、測り、医師の周りの人を育てる'
  ];
  var pjAt = finder('dh-pro-clinic', pjCode);
  var PJ_PTS = 9000, PJ_FAR_PCT = 30, PJ_FAR = PJ_PTS * PJ_FAR_PCT / 100, PJ_TARGET = 1500, PJ_SQ = 30, PJ_PER = PJ_PTS / PJ_SQ;
  var PJ_SQ_FAR = PJ_FAR / PJ_PER, PJ_SQ_T = PJ_TARGET / PJ_PER;
  /* phases: [label, clinics, start week, end week, tone] */
  var PJ_PH = [['試行', 2, 0, 8, 'blue'], ['第 1 弾', 3, 10, 17, 'green'], ['第 2 弾', 3, 17, 24, 'purple']];
  var PJ_WK = 12;
  var PJ_BOOK = 600, PJ_HELD = 552, PJ_HPCT = 100 * PJ_HELD / PJ_BOOK, PJ_NS_ON = 8, PJ_NS_IN = 15, PJ_SAVED = 95;
  if (PJ_FAR !== 2700 || PJ_PER !== 300 || PJ_SQ_FAR !== 9 || PJ_SQ_T !== 5 || sum(PJ_PH.map(function (p) { return p[1]; })) !== 8 ||
    PJ_PH[2][3] > 26 || PJ_HPCT !== 92) throw new Error('dh-pro-clinic: data drifted');
  var PJ_SQS = ['sqh'].concat(keys('sq', PJ_SQ));
  var PJ_RM = ['rh', 'rgo'].concat(keys('rl', 3), keys('rb', 3), keys('rw', 4));
  var PJ_RS = ['xh', 'xl0', 'xl1', 'xb0', 'xb1'];
  var PJ_NS = ['nh', 'nl0', 'nl1', 'nb0', 'nb1', 'nt'];
  var PJ_ALL = PJ_SQS.concat(PJ_RM, PJ_RS, PJ_NS, ['brief', 'sqt0', 'sqt1', 'buy', 'build', 'l0', 'l1', 'side', 'moral']);
  var pjSq = function (a, far, tgt) {
    range(PJ_SQ).forEach(function (k) { tone(a, 'sq' + k, tgt && k < PJ_SQ_T ? 'green' : far && k < PJ_SQ_FAR ? 'amber' : 'gray'); });
  };
  S.push({
    level: 'pro', id: 'dh-pro-clinic', title: '顧客プロジェクト：クリニックグループのオンライン再診', pillar: 'プロジェクト', file: 'project.md',
    tag: 'クリニックグループがオンライン再診を加えます：<b>需要を測り、小さく試し、測定し</b>、職員を巻き込んで展開します。',
    code: pjCode.join('\n'),
    html: card('brief', 20, 50, 420, hd('ひかりクリニック（架空）・依頼内容') +
        li('<b>8 院</b>、医師 40 人、主に慢性疾患の診療：血圧、糖尿病。') +
        li('目標：病状の安定した患者に<b>オンライン再診</b>。') +
        li('理事会は <b>6 か月</b>以内の成果を求めている。'), 'blue') +
      cap('sqh', 20, 40, 420, f('慢性疾患の患者 月 {0} 人・1 マス = {1} 人', num(PJ_PTS), PJ_PER)) +
      range(PJ_SQ).map(function (k) { return I($('sq' + k), 20 + (k % 10) * 42, 76 + Math.floor(k / 10) * 42, '', { w: 36, h: 36, cls: C + 'sq gray hidden' }); }).join('') +
      tag('sqt0', 20, 214, 420, f('{0}% が 30 分以上離れて住む：{1} 人', PJ_FAR_PCT, num(PJ_FAR)), 'amber') +
      tag('sqt1', 20, 258, 420, f('目標：月 {0} 件のオンライン再診', num(PJ_TARGET)), 'green') +
      card('buy', 20, 60, 200, hd('買う') + li('ビデオ基盤') + li('セキュリティ、稼働率、サポート') + li('実績があり、すぐ始められる'), 'green') +
      card('build', 240, 60, 200, hd('作る') + li('クリニックの記録との連携') + li('クリニックごとの予約ルール') + li('ひかりならではの部分'), 'purple') +
      cap('rh', 20, 40, 420, '展開計画・週') +
      PJ_PH.map(function (p, k) {
        return lab('rl' + k, 20, 80 + k * 50, 110, 36, p[0]) +
          bar('rb' + k, 140 + p[2] * PJ_WK, 80 + k * 50, (p[3] - p[2]) * PJ_WK, 36, f('{0} 院', p[1]), p[4]);
      }).join('') +
      [0, 8, 16, 24].map(function (w, k) { return I($('rw' + k), 140 + w * PJ_WK - 20, 236, f('{0} 週', w), { w: 40, cls: C + 'xl hidden' }); }).join('') +
      tag('rgo', 140, 270, 300, '8 週目：go / no-go の判断', 'amber') +
      cap('xh', 20, 40, 420, '試行・2 院・8 週間') +
      lab('xl0', 20, 74, 110, 36, '予約') + bar('xb0', 140, 74, PJ_BOOK / 2, 36, num(PJ_BOOK), 'gray') +
      lab('xl1', 20, 118, 110, 36, '実施') + bar('xb1', 140, 118, PJ_HELD / 2, 36, f('{0} ({1}%)', PJ_HELD, PJ_HPCT), 'green') +
      cap('nh', 20, 180, 420, '無断キャンセル率') +
      lab('nl0', 20, 212, 110, 36, 'オンライン') + bar('nb0', 140, 212, PJ_NS_ON * 16, 36, f('{0}%', PJ_NS_ON), 'green', true) +
      lab('nl1', 20, 256, 110, 36, '対面') + bar('nb1', 140, 256, PJ_NS_IN * 16, 36, f('{0}%', PJ_NS_IN), 'red', true) +
      tag('nt', 20, 314, 420, f('医師の時間は同じ・患者の時間は 1 回 −{0} 分', PJ_SAVED), 'blue') +
      card('l0', 20, 60, 200, hd('受付') + li('受付時にサービスを説明') + li('次回をオンラインで予約') + li('2 分間のテスト通話'), 'amber') +
      card('l1', 240, 60, 200, hd('高齢の患者') + li('初回の前にテスト通話') + li('家族も参加できる') + li('チャットだけでなく電話の窓口'), 'amber') +
      side() + moral('小さく始め、測り、医師の周りの人を育てる'),
    steps: [
      { line: pjAt('# 依頼内容', '- ひかりクリニック（架空）：8 院、医師 40 人', '- 目標：病状の安定した慢性疾患の患者にオンライン再診', '- 理事会は 6 か月以内の成果を求めている'), say: '顧客は 8 院を持つ<b>ひかりクリニック</b>。病状の安定した慢性疾患の患者にオンライン再診を提供し、6 か月で成果を出したいと考えています。', run: function (a) {
        say(a, '最初の質問', ['どの患者の、どの受診か？', '理事会にとって「成果」とは何か？', '日々の運営は誰がするか？']);
        paint(a, PJ_ALL, ['brief', 'side']);
      }, wait: 3800 },
      { line: pjAt('# 現状調査', '- 慢性疾患の患者 9,000 人が毎月来院', '- 30% が 30 分以上離れた所に住む'), say: f('現状調査：毎月 {0} 人の慢性疾患の患者が来院し、<b>{1}%</b> が 30 分以上離れた所に住んでいます。', num(PJ_PTS), PJ_FAR_PCT), run: function (a) {
        say(a, '需要を測る', ['推測ではなく予約システムのデータ。', '遠方の患者がオンライン診療で最も得をする。', '患者と医師にも何人か話を聞く。']);
        pjSq(a, true, false);
        paint(a, PJ_ALL, PJ_SQS.concat(['sqt0', 'side']));
      }, wait: 4000 },
      { line: pjAt('- 目標：月 1,500 件のオンライン再診'), say: f('チームは月 <b>{0} 件のオンライン再診</b>という目標を立てます。遠方のグループの約半分です。', num(PJ_TARGET)), run: function (a) {
        say(a, '理事会が確認できる目標', ['具体的に：初診ではなく再診。', '対象となる患者は医師が合意する。', '初日から毎月測る。']);
        pjSq(a, true, true);
        paint(a, PJ_ALL, PJ_SQS.concat(['sqt0', 'sqt1', 'side']));
      }, wait: 4000 },
      { line: pjAt('# 作るか買うか', '- ビデオ基盤は買い、クリニックの記録との連携は作る'), say: '一般的なもの（ビデオ基盤）は<b>買い</b>、ひかりならではの部分だけを<b>作ります</b>：記録との連携と予約ルールです。', run: function (a) {
        say(a, 'ベンダーの確認', ['日本のルールに沿ったセキュリティとプライバシー。', '患者向けの日本語の画面とサポート。', '稼働率の約束と、データの移行計画。']);
        paint(a, PJ_ALL, ['buy', 'build', 'side']);
      }, wait: 4000 },
      { line: pjAt('# 段階的な展開', '- 試行：2 院で 8 週間、その後 go/no-go の判断', '- 次に 3 院、最後に残りの 3 院'), say: '<b>段階的に</b>展開します：2 院で試行し、go/no-go を判断し、それから 3 院ずつ 2 回に分けて。', run: function (a) {
        say(a, 'なぜ段階的に', ['問題は 8 院ではなく 2 院で表に出る。', '試行した職員が次の院を教える。', f('{1} 週目までに全 {0} 院が稼働、6 か月以内。', 8, PJ_PH[2][3])]);
        paint(a, PJ_ALL, PJ_RM.concat(['side']));
      }, wait: 4200 },
      { line: pjAt('# 試行の結果', '- オンライン診療 600 件を予約、552 件を実施（92%）'), say: f('試行：オンライン診療 <b>{0}</b> 件を予約し、<b>{1}</b> 件を実施（{2}%）。', PJ_BOOK, PJ_HELD, PJ_HPCT), run: function (a) {
        say(a, '差を読む', [f('{0} 件が実施されなかった：なぜ？', PJ_BOOK - PJ_HELD), '接続の問題、忘れた患者、対面への切り替え。', '原因ごとに担当者と対策を決める。']);
        paint(a, PJ_ALL, PJ_RS.concat(['side']));
      }, wait: 4000 },
      { line: pjAt('- 無断キャンセル：オンライン 8%、対面 15%', '- 医師の時間は同じ、患者の時間は 95 分の節約'), say: f('無断キャンセルは <b>{0}%</b> から <b>{1}%</b> に減り、患者は 1 回約 {2} 分を節約します。医師の時間は同じです。', PJ_NS_IN, PJ_NS_ON, PJ_SAVED), run: function (a) {
        say(a, 'go の判断', ['空き枠が減る：より多くの患者を診られる。', '患者の満足度が上がり、医師は遅くならない。', '理事会が第 1 弾を承認する。']);
        paint(a, PJ_ALL, PJ_RS.concat(PJ_NS, ['side']));
      }, wait: 4200 },
      { line: pjAt('# うまくいった理由', '- 受付職員が説明し、予約し、通話をテストした', '- 高齢の患者：まずテスト通話、家族の同席も歓迎'), say: 'うまくいった理由は<b>人</b>でした：説明して予約した受付職員と、高齢の患者への手厚い支援です。', run: function (a) {
        say(a, 'チェンジマネジメント', ['医師だけでなく受付と看護師も研修する。', '職員に台本と 2 分間のテスト通話を用意する。', '各院で早めの成功を祝う。']);
        paint(a, PJ_ALL, ['l0', 'l1', 'side']);
      }, wait: 4200 },
      { line: pjAt('# まとめ', '小さく始め、測り、医師の周りの人を育てる'), say: '小さく始め、初日から測り、<b>医師の周りの人</b>に投資しましょう。', run: function (a) {
        say(a, 'プロジェクトのチェックリスト', ['顧客が確認できる目標。', '一般的な部分は買い、独自の部分を作る。', '試行し、見直し、段階的に拡大する。']);
        paint(a, PJ_ALL, PJ_RM.concat(['side', 'moral']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. The Japan market ======================= */
  var jpCode = [
    '# 背景',
    '- 約 10 人に 3 人が 65 歳以上',
    '- 公的医療保険が全員をカバー',
    '- 患者は通常、窓口で 10～30% を払う',
    '- 医師の分布は不均等：地方や離島では少ない',
    '',
    '# そろっている基盤',
    '- マイナンバーカードが健康保険証として使える',
    '- オンライン診療は国の指針に従う',
    '- 電子処方箋は 2023 年に始まった',
    '- 薬剤師がオンラインで薬を説明できる',
    '',
    '# 誰が払うか',
    '- 保険診療：価格は国の診療報酬で決まる',
    '- 雇用主の健康保険組合が予防に資金を出す',
    '- 保険が適用される治療用アプリもある',
    '',
    '# 新しい企業として参入する',
    '- 日本語の画面、サポート、文書',
    '- 個人情報保護法と医療情報の安全管理ガイドラインに従う',
    '- クリニック、薬局、保険者と提携する',
    '',
    '# まとめ',
    '日本では、高齢の利用者と保険制度に合わせて設計する'
  ];
  var jpAt = finder('dh-pro-japan', jpCode);
  var JP_OLD = 3, JP_PP = 10, JP_BILL = 10000;
  /* co-payment rows: [who, patient %] */
  var JP_CO = [['現役世代の大人', 30], ['75 歳以上の多く', 10]];
  var JP_PX = 300 / JP_BILL;
  var JP_PAY = JP_CO.map(function (r) { return JP_BILL * r[1] / 100; });
  if (JP_PAY.join(',') !== '3000,1000' || JP_OLD / JP_PP !== 0.3) throw new Error('dh-pro-japan: data drifted');
  var JP_PEOPLE = ['ph'].concat(keys('pp', JP_PP), ['pt']);
  var JP_COS = ['ch', 'ct']; JP_CO.forEach(function (r, i) { JP_COS.push('cl' + i, 'cp' + i, 'ci' + i); });
  var JP_KS = keys('k', 4);
  var JP_ALL = JP_PEOPLE.concat(JP_COS, JP_KS, ['city', 'rural', 'y0', 'y1', 'y2', 'fit', 'side', 'moral']);
  var JP_W = keys('w', 3);
  S.push({
    level: 'pro', id: 'dh-pro-japan', title: '日本市場：高齢化、保険、オンライン医療', pillar: '日本', file: 'japan.md',
    tag: '日本は<b>高齢化</b>が進み、全員が保険に入り、オンライン医療のデジタル基盤がそろいつつあります。',
    code: jpCode.join('\n'),
    html: svg(range(3).map(function (k) { var x = 20 + k * 106 + 98; return wire($('w' + k), 'M ' + x + ' 120 L ' + (x + 6) + ' 120', {}); }).join('')) +
      cap('ph', 20, 40, 420, '日本の人口を 10 人で表すと') +
      range(JP_PP).map(function (k) { return I($('pp' + k), 20 + k * 42, 80, '', { w: 36, h: 56, cls: C + 'sq gray hidden' }); }).join('') +
      tag('pt', 20, 160, 420, f('約 {1} 人に {0} 人が 65 歳以上', JP_OLD, JP_PP), 'amber') +
      cap('ch', 20, 40, 420, f('{0} の保険診療：誰が払う？', yen(JP_BILL))) +
      JP_CO.map(function (r, i) {
        var y = 96 + i * 80, wp = Math.round(JP_PAY[i] * JP_PX);
        return cap('cl' + i, 20, y - 24, 420, r[0]) +
          bar('cp' + i, 20, y, wp, 40, f('{0}%', r[1]), 'amber') +
          bar('ci' + i, 20 + wp, y, 300 - wp, 40, f('保険 {0}', yen(JP_BILL - JP_PAY[i])), 'blue');
      }).join('') +
      tag('ct', 20, 260, 420, '残りは保険料と税金から', 'gray') +
      node('city', 20, 70, 200, 110, '都市', '歩いて行ける距離に多くのクリニック', 'blue') +
      node('rural', 240, 70, 200, 110, '地方と離島', '長い移動、少ない医師、高齢の患者', 'amber') +
      [['マイナンバーカード', '本人・保険の確認', 'blue'], ['オンライン診療', '国の指針', 'green'],
        ['e-Prescription', '2023 年から', 'purple'], ['オンライン服薬指導', 'その後に配送', 'amber']].map(function (b, k) {
        return node('k' + k, 20 + k * 106, 80, 98, 80, b[0], b[1], b[2]);
      }).join('') +
      node('y0', 20, 60, 130, 120, '公的保険', '価格は国の診療報酬で決まる', 'blue') +
      node('y1', 165, 60, 130, 120, '健康保険組合', '予防と健診に払う', 'green') +
      node('y2', 310, 60, 130, 120, '治療用アプリ', '一部は保険適用', 'purple') +
      card('fit', 20, 50, 420, hd('新規参入者のチェックリスト') +
        li('<b>日本語</b>の画面、サポート窓口、文書。大きな文字の選択肢。') +
        li('<b>個人情報保護法</b>と医療情報の安全管理ガイドラインに従う。') +
        li('クリニックと薬局の<b>業務の流れ</b>に合わせ、早めに提携する。') +
        li('<b>高齢の利用者</b>を想定する：電話の支援、家族のアクセス。'), 'purple') +
      side() + moral('高齢の利用者と保険制度に合わせて設計する'),
    steps: [
      { line: jpAt('# 背景', '- 約 10 人に 3 人が 65 歳以上'), say: f('日本は世界で最も高齢化が進んだ社会の一つです：約 <b>{1} 人に {0} 人</b>が 65 歳以上です。', JP_OLD, JP_PP), run: function (a) {
        say(a, '高齢化が意味すること', ['慢性疾患が増え、定期的な受診が増える。', '移動が大変な患者が増える。', '医療・介護で働く現役世代が減る。']);
        range(JP_PP).forEach(function (k) { tone(a, 'pp' + k, k < JP_OLD ? 'amber' : 'gray'); });
        paint(a, JP_ALL, JP_PEOPLE.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- 公的医療保険が全員をカバー', '- 患者は通常、窓口で 10～30% を払う'), say: '公的保険が全員をカバーします。窓口では、現役世代の大人は <b>30%</b>、75 歳以上の多くの人は <b>10%</b> を払います。', run: function (a) {
        say(a, '製品にとって重要な理由', ['患者は保険診療の費用が安いと期待する。', '自費のサービスは、はっきりした付加価値が必要。', '負担割合は年齢と所得で決まる。']);
        paint(a, JP_ALL, JP_COS.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('- 医師の分布は不均等：地方や離島では少ない'), say: '医師は<b>不均等に分布</b>しています：地方や離島では、受診が長い移動を意味することがあります。', run: function (a) {
        say(a, 'オンライン医療が最も役立つ場面', ['クリニックから遠い、病状の安定した慢性疾患の患者の再診。', '地域の医師への専門医の助言。', '冬や悪天候のときの移動が減る。']);
        paint(a, JP_ALL, ['city', 'rural', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# そろっている基盤', '- マイナンバーカードが健康保険証として使える', '- オンライン診療は国の指針に従う'), say: '基盤はそろっています：<b>マイナンバーカード</b>が保険証として使え、オンライン診療は<b>国の指針</b>に従います。', run: function (a) {
        say(a, '本人確認と医療行為', ['カードでクリニックが保険をオンラインで確認できる。', '同意があれば、過去の薬や健診の情報を共有できる。', '指針がオンライン診療の行い方を定めている。']);
        paint(a, JP_ALL, ['k0', 'k1', 'side']); wires(a, JP_W, ['w0']);
      }, wait: 4200 },
      { line: jpAt('- 電子処方箋は 2023 年に始まった', '- 薬剤師がオンラインで薬を説明できる'), say: '<b>電子処方箋</b>は 2023 年に始まり、薬剤師はオンラインで薬を説明できます。鎖が端から端までつながるようになりました。', run: function (a) {
        say(a, 'オンラインの鎖全体', ['本人確認 → 診察 → 電子処方箋 → 薬剤師 → 配送。', 'すべてのクリニックと薬局がまだつながっているわけではない。', '必要な所では紙の代替手段を設計する。']);
        paint(a, JP_ALL, JP_KS.concat(['side'])); wires(a, JP_W, JP_W);
        range(3).forEach(function (k) { a.later(k * 380, function () { a.send($('k' + k), $('k' + (k + 1)), '▪'); }); });
      }, wait: 4400 },
      { line: jpAt('# 誰が払うか', '- 保険診療：価格は国の診療報酬で決まる'), say: '保険診療の価格は 2 年ごとに改定される<b>国の診療報酬</b>で決まります。事業計画もそのルールに従います。', run: function (a) {
        say(a, '診療報酬', ['各サービスでクリニックが受け取る額を定める。', 'オンライン診療には専用の点数項目がある。', '改定で事業計画が一夜にして変わることもある。']);
        paint(a, JP_ALL, ['y0', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- 雇用主の健康保険組合が予防に資金を出す', '- 保険が適用される治療用アプリもある'), say: 'ほかの支払者：<b>健康保険組合</b>は加入者の予防に資金を出し、一部の<b>治療用アプリ</b>には保険が適用されます。', run: function (a) {
        say(a, '日本の B2B2C', ['健康保険組合が健診と健康プログラムを運営する。', '健診後の加入者を助けるアプリを購入する。', '治療用アプリは、まず医療機器の法律に基づく承認が必要。']);
        paint(a, JP_ALL, ['y0', 'y1', 'y2', 'side']); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('# 新しい企業として参入する', '- 日本語の画面、サポート、文書', '- 個人情報保護法と医療情報の安全管理ガイドラインに従う', '- クリニック、薬局、保険者と提携する'), say: '新しい企業には、<b>日本語</b>のサービス、厳格なデータの扱い、すでに患者から信頼されている<b>パートナー</b>が必要です。', run: function (a) {
        say(a, 'よくある失敗', ['アプリは翻訳しても、サポートは翻訳しない。', '海外の承認が日本でも通用すると思い込む。', 'クリニックの業務の流れに合わせずに医師に売る。']);
        paint(a, JP_ALL, ['fit', 'side']); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('# まとめ', '日本では、高齢の利用者と保険制度に合わせて設計する'), say: '日本では<b>高齢の利用者</b>と<b>保険制度</b>に合わせて設計し、すでにそろっている基盤を活用しましょう。', run: function (a) {
        say(a, '覚えておくこと', ['約 10 人に 3 人が 65 歳以上。', '保険診療は診療報酬に従う。', 'マイナンバーカード、電子処方箋、オンライン服薬指導はすぐ使える。']);
        paint(a, JP_ALL, JP_KS.concat(['side', 'moral'])); wires(a, JP_W, JP_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Incident: the video service goes down ======================= */
  var icCode = [
    '# 月曜 09:10、ひかりクリニック（架空）',
    '- 8 院すべてでビデオ通話がつながらない',
    '- 正午までにオンライン診療が 64 件予約されている',
    '',
    '# 最初の 15 分',
    '- インシデントを宣言し、1 人が指揮を執る',
    '- 各院は代替手段に切り替え：患者 1 人ずつに電話',
    '',
    '# 原因を見つける',
    '- ビデオ基盤は動いているが、ログインが失敗する',
    '- セキュリティ証明書が午前 0 時に期限切れ',
    '',
    '# 復旧',
    '- 10:05 新しい証明書を導入し、通話が復旧',
    '- 64 件：再予約 38、来院 18、遅れて参加 8',
    '',
    '# 患者が最優先',
    '- 再予約した 6 人は薬が 1 週間分もなかった',
    '- その日のうちに医師が全員に電話した',
    '',
    '# 非難しないポストモーテム',
    '- なぜ気づかれずに期限切れになった？担当者もアラートもなかった',
    '- 対策：証明書リスト、30 日前のアラート',
    '',
    '# まとめ',
    'システムだけでなく、医療の代替手段を計画する'
  ];
  var icAt = finder('dh-pro-incident', icCode);
  /* events: [minutes after 09:00, label] */
  var IC_EV = [[10, '09:10 通話失敗'], [18, '09:18 宣言'], [25, '09:25 代替手段'], [50, '09:50 原因判明'], [65, '10:05 復旧']];
  var IC_CL = 8, IC_VIS = 64;
  /* outcomes: [label, visits, tone] */
  var IC_OUT = [['再予約', 38, 'blue'], ['来院', 18, 'green'], ['遅れて参加', 8, 'amber']];
  var IC_LOW = 6, IC_DOWN = IC_EV[4][0] - IC_EV[0][0];
  if (sum(IC_OUT.map(function (o) { return o[1]; })) !== IC_VIS || IC_DOWN !== 55 || IC_LOW > IC_OUT[0][1]) throw new Error('dh-pro-incident: data drifted');
  var icX = function (m) { return 40 + (m - IC_EV[0][0]) * 6.5; };
  var IC_OPX = 6;
  var IC_TL = ['tline'].concat(keys('e', 5), keys('t', 5));
  var IC_CLS = ['chd'].concat(keys('c', IC_CL), ['cnt']);
  var IC_OB = ['oh'].concat(keys('o', 3), keys('ol', 3));
  var IC_Q = keys('q', 4);
  var IC_ALL = IC_TL.concat(IC_CLS, IC_OB, IC_Q, ['role', 'a0', 'a1', 'a2', 'safe', 'fix', 'side', 'moral']);
  var IC_W = ['wa0', 'wa1', 'wq0', 'wq1', 'wq2'];
  var icTl = function (n) { return ['tline'].concat(keys('e', n), keys('t', n)); };
  var icCl = function (a, t) { range(IC_CL).forEach(function (k) { tone(a, 'c' + k, t); }); return IC_CLS.slice(); };
  S.push({
    level: 'pro', id: 'dh-pro-incident', title: 'インシデント：月曜日にビデオサービスが止まる', pillar: '運用', file: 'incident.md',
    tag: 'オンライン診療が止まったら、最初の仕事は<b>患者のケア</b>です。それからシステムを直し、非難せずに学びます。',
    code: icCode.join('\n'),
    html: svg(wire($('wa0'), 'M 150 230 L 163 230', {}) + wire($('wa1'), 'M 295 230 L 308 230', {}) +
        wire($('wq0'), 'M 230 106 L 230 116', {}) + wire($('wq1'), 'M 230 182 L 230 192', {}) + wire($('wq2'), 'M 230 258 L 230 268', {})) +
      I($('tline'), 40, 76, '', { w: Math.round(icX(IC_EV[4][0]) - 40) + 14, h: 6, cls: C + 'bar red hidden' }) +
      IC_EV.map(function (e, k) {
        var x = icX(e[0]), lx = Math.max(20, Math.min(344, Math.round(x) - 44));
        return I($('e' + k), Math.round(x), 72, '', { w: 14, h: 14, cls: C + 'dot ' + (k === 4 ? 'green' : 'red') + ' hidden' }) +
          I($('t' + k), lx, [96, 40, 116, 40, 96][k], e[1], { w: 96, cls: C + 'xl hidden' });
      }).join('') +
      cap('chd', 20, 136, 420, 'ひかりの 8 院') +
      range(IC_CL).map(function (k) { return I($('c' + k), 20 + k * 52, 162, String(k + 1), { w: 46, h: 46, cls: C + 'sq red hidden' }); }).join('') +
      tag('cnt', 20, 224, 420, f('正午までにオンライン診療 {0} 件の予約', IC_VIS), 'red') +
      card('role', 20, 150, 420, hd('インシデントの役割') + li('<b>責任者</b>：判断し、時間を管理する。') + li('<b>連絡係</b>：各院、患者、理事会。') + li('<b>修正係</b>：ベンダーと原因を探す。'), 'purple') +
      node('a0', 20, 196, 130, 70, 'ビデオ基盤', '正常に動作', 'green') +
      node('a1', 165, 196, 130, 70, 'ログインサービス', 'すべてのログインを拒否', 'red') +
      node('a2', 310, 196, 130, 70, '証明書', '00:00 に期限切れ', 'red') +
      cap('oh', 20, 40, 420, f('{0} 件の診療はどうなったか', IC_VIS)) +
      (function () {
        var x = 20;
        return IC_OUT.map(function (o, k) {
          var h = bar('o' + k, x, 76, o[1] * IC_OPX, 48, String(o[1]), o[2]) +
            tag('ol' + k, 20 + k * 142, 140, 134, f('{0} {1}', o[1], o[0]), o[2]);
          x += o[1] * IC_OPX; return h;
        }).join('');
      })() +
      card('safe', 20, 200, 420, hd('患者が最優先') + li(f('再予約した患者のうち <b>{0}</b> 人は薬が 1 週間分もなかった。', IC_LOW)) + li('その日のうちに医師が全員に電話した。'), 'green') +
      node('q0', 100, 40, 260, 66, 'なぜログインが失敗した？', '証明書が期限切れだった', 'red') +
      node('q1', 100, 116, 260, 66, 'なぜ更新されなかった？', '担当者がいなかった', 'amber') +
      node('q2', 100, 192, 260, 66, 'なぜ警告がなかった？', '期限アラートもリストもなかった', 'amber') +
      node('q3', 100, 268, 260, 66, '仕組みを直す', '人を責めない', 'green') +
      card('fix', 20, 50, 420, hd('対策：それぞれに担当者と期日') +
        li('すべての証明書のリストと担当者。') + li('期限の <b>30 日</b>前にアラート、7 日前に再度。') +
        li('毎月 1 院で代替手段をテストする。') + li('すぐ送れる患者向けメッセージのひな形。'), 'blue') +
      side() + moral('システムだけでなく、医療の代替手段を計画する'),
    steps: [
      { line: icAt('# 月曜 09:10、ひかりクリニック（架空）', '- 8 院すべてでビデオ通話がつながらない', '- 正午までにオンライン診療が 64 件予約されている'), say: f('月曜 09:10：<b>{0} 院すべて</b>でビデオ通話が失敗し、正午までに {1} 件のオンライン診療が予約されています。', IC_CL, IC_VIS), run: function (a) {
        say(a, '最初の兆候', ['医師が次々にヘルプデスクへ電話する。', '患者は開かないバーチャル待合室で待っている。', '1 分ごとに待ち行列が伸びる。']);
        paint(a, IC_ALL, icTl(1).concat(icCl(a, 'red'), ['side']));
      }, wait: 4000 },
      { line: icAt('# 最初の 15 分', '- インシデントを宣言し、1 人が指揮を執る', '- 各院は代替手段に切り替え：患者 1 人ずつに電話'), say: '15 分以内に：<b>インシデントを宣言</b>し、責任者を 1 人決め、各院を代替手段に切り替えます。待っている患者 1 人ずつに電話します。', run: function (a) {
        say(a, '修正より先にケア', ['職員が患者に電話：待つ、再予約、または来院。', '緊急の患者はすぐに別の方法で診る。', '15 分ごとに全院へ 1 回の状況報告。']);
        paint(a, IC_ALL, icTl(3).concat(['role', 'side']));
      }, wait: 4200 },
      { line: icAt('# 原因を見つける', '- ビデオ基盤は動いているが、ログインが失敗する', '- セキュリティ証明書が午前 0 時に期限切れ'), say: '原因：ビデオ基盤は動いていますが、<b>ログインが失敗</b>しています。セキュリティ証明書が<b>午前 0 時に期限切れ</b>になっていました。', run: function (a) {
        say(a, '鎖をたどる', ['各つなぎ目を確認：アプリ、ログイン、ネットワーク、基盤。', 'ベンダーは自社サービスが正常だと確認する。', 'ログインサービスがすべての接続を拒否している。']);
        paint(a, IC_ALL, icTl(4).concat(['a0', 'a1', 'a2', 'side'])); wires(a, IC_W, ['wa0', 'wa1']);
      }, wait: 4200 },
      { line: icAt('# 復旧', '- 10:05 新しい証明書を導入し、通話が復旧'), say: f('10:05 に新しい証明書が導入され、通話が復旧します：<b>{0} 分間</b>の障害でした。', IC_DOWN), run: function (a) {
        say(a, '復旧を確かめる', ['全院で実際の通話を試す。', '各院と待っている患者に復旧を伝える。', '待ち行列が解消するまでインシデントを閉じない。']);
        paint(a, IC_ALL, icTl(5).concat(icCl(a, 'green'), ['side'])); wires(a, IC_W, []);
      }, wait: 4000 },
      { line: icAt('- 64 件：再予約 38、来院 18、遅れて参加 8'), say: f('{0} 件のうち：<b>{1}</b> 件が再予約、<b>{2}</b> 件が来院、{3} 件は通話の復旧後に遅れて参加しました。', IC_VIS, IC_OUT[0][1], IC_OUT[1][1], IC_OUT[2][1]), run: function (a) {
        say(a, '患者を 1 人残らず数える', ['電話なしで待たされたままの人はいない。', '再予約した診療は今週の優先枠に入れる。', '患者には短いお詫びと説明を送る。']);
        paint(a, IC_ALL, IC_OB.concat(['side'])); wires(a, IC_W, []);
      }, wait: 4200 },
      { line: icAt('# 患者が最優先', '- 再予約した 6 人は薬が 1 週間分もなかった', '- その日のうちに医師が全員に電話した'), say: f('再予約だけでは足りません：<b>{0} 人</b>は薬が切れてしまいます。その日のうちに医師が全員に電話しました。', IC_LOW), run: function (a) {
        say(a, '臨床リスクの確認', ['1 週間待てないのは誰か？', '薬、結果待ちの検査、気になる症状。', '臨床責任者がリストを承認する。']);
        paint(a, IC_ALL, IC_OB.concat(['safe', 'side'])); wires(a, IC_W, []);
      }, wait: 4200 },
      { line: icAt('# 非難しないポストモーテム', '- なぜ気づかれずに期限切れになった？担当者もアラートもなかった'), say: '<b>非難しないポストモーテム</b>は、仕組みにたどり着くまで「なぜ」を繰り返します：担当者がおらず、アラートもなかった。', run: function (a) {
        say(a, '非難しない', ['誰がミスしたかではなく、何がミスを起こしやすくしたかを問う。', '責められないとき、人は率直に話す。', '1 週間以内にまとめ、広く共有する。']);
        paint(a, IC_ALL, IC_Q.concat(['side'])); wires(a, IC_W, ['wq0', 'wq1', 'wq2']);
      }, wait: 4200 },
      { line: icAt('- 対策：証明書リスト、30 日前のアラート'), say: '対策：担当者つきの<b>証明書リスト</b>、<b>30 日</b>前のアラート、毎月の代替手段の訓練。', run: function (a) {
        say(a, 'よい対策', ['具体的で、担当者と期日がある。', '同じ種類の問題全体を防ぐ。', '次の月次レビューで確認する。']);
        paint(a, IC_ALL, ['fix', 'side']); wires(a, IC_W, []);
      }, wait: 4000 },
      { line: icAt('# まとめ', 'システムだけでなく、医療の代替手段を計画する'), say: '医療では、障害はまず<b>ケアの問題</b>です。患者のための代替手段を計画し、それからシステムを直しましょう。', run: function (a) {
        say(a, '次の月曜日までに', ['代替手段の手順を全院に印刷して置く。', '当日予約の患者の連絡先リスト。', '年 2 回の訓練。']);
        paint(a, IC_ALL, icTl(5).concat(icCl(a, 'green'), ['side', 'moral'])); wires(a, IC_W, []);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-pro-clinic': {
      facts: [['現状調査', '最初の段階：作る前に、データと聞き取りで需要を測る'],
        ['試行', '実際の利用でサービスを試す、小規模で期間を区切った展開'],
        ['go / no-go の判断', '合意した成功指標をもとに計画された判断の節目'],
        ['無断キャンセル率', '患者が来なかった予約 ÷ 予約全体'],
        ['チェンジマネジメント', '職員が新しい働き方を取り入れるための研修と支援']],
      pitfalls: ['医師だけを研修し、受付と看護師を忘れる。',
        '全院に一度に展開し、問題が全員に及ぶ。',
        '「オンライン診療をもっと使う」のような、誰も確認できない目標。',
        '実績あるものを買えるのに、ビデオ基盤を自作する。'],
      uses: ['クリニックや病院の顧客向けの提案書とプロジェクト計画。',
        '試行の結果と go/no-go の申請を含む運営委員会への報告。'],
      interview: [{ q: 'オンライン診療の試行で、予約の 92% が実施されました。拡大するのに十分ですか？', a: 'よい兆候ですが、さらに見ましょう：残る 8% はなぜ失敗したか、無断キャンセルと患者満足度は対面よりよいか、医師の時間は増えていないか、臨床の質は保たれたか（対面への切り替え、苦情）。試行前に合意した成功指標を満たし、失敗の原因に対策があれば、試行した職員が次の院の研修を手伝いながら段階的に拡大します。' }]
    },
    'dh-pro-japan': {
      facts: [['国民皆保険', '国民皆保険：全員が公的医療保険に入っている'],
        ['診療報酬', '保険診療の国の価格表。2 年ごとに改定'],
        ['マイナ保険証', '健康保険証として使うマイナンバーカード'],
        ['電子処方箋', '電子処方箋。2023 年から運用'],
        ['健康保険組合', '雇用主の健康保険組合。予防にも資金を出す']],
      pitfalls: ['診療報酬を確認せずに保険診療のサービスに値段をつける。',
        'スマホに慣れた若い利用者だけを想定して設計する。',
        '海外の承認や認証で日本でも十分だと思い込む。',
        'まだつながっていないクリニックや薬局があることを無視する。'],
      uses: ['海外のデジタルヘルス企業向けの市場参入調査。',
        '健康保険組合向けの B2B2C の提案を設計する。'],
      interview: [{ q: '海外の遠隔モニタリング企業から、日本への参入方法を聞かれました。最初に何を伝えますか？', a: '誰が払うかを見つけます：保険診療は国の診療報酬に従うので、どの点数項目が当てはまるかを確認するか、健康保険組合や雇用主に売ります。製品が日本の法律で医療機器に当たるかを確認し、承認を計画します。サポートを含めて完全に現地化し、個人情報保護法と医療情報の安全管理ガイドラインに従い、高齢の利用者向けに設計し、クリニックや信頼される日本企業と提携します。' }]
    },
    'dh-pro-incident': {
      facts: [['インシデントの責任者', 'インシデント中に判断し、時間を管理するただ 1 人'],
        ['代替手段', 'システムが止まったときに患者のケアを続けるための、事前に決めた方法'],
        ['証明書の期限切れ', 'セキュリティ証明書には期限があり、切れると安全な接続ができなくなる'],
        ['非難しないポストモーテム', '責める相手ではなく、仕組みの原因を探す振り返り'],
        ['アクションアイテム', '担当者と期日のある具体的な対策']],
      pitfalls: ['患者に知らせないまま、先にシステムを直す。',
        '待てない人を確認せずに全員を再予約する。',
        '「もっと注意する」で終わるポストモーテム。',
        '担当者のいない対策が、二度と確認されない。'],
      uses: ['遠隔診療の基盤やクリニックグループのインシデント対応。',
        '稼働前に運用手順書を書く。'],
      interview: [{ q: '全院でオンライン診療が止まりました。最初の 3 手は何ですか？', a: '第一に、インシデントを宣言して責任者を 1 人決め、判断を速くします。第二に、患者を守ります：各院を代替手段に切り替え、待っている患者に電話し、緊急の人や薬が切れそうな人を見つけます。第三に、ベンダーと鎖の各つなぎ目を確認して原因を探し、復旧まで各院に定期的に状況を伝えます。復旧後、担当者つきの対策を伴う非難しないポストモーテムを行います。' }]
    }
  });
})();
