/* Medical Devices track — Real world lessons (level 'pro'): the Japan market (PMD Act, PMDA, routes, reimbursement),
 * a client case (moving complaint handling to an eQMS) and a field incident (a pump software fault). Notes panel; each
 * step highlights note lines found by their text (throws if missing). Every step paints its full end state (lesson()
 * shows exactly the listed items and draws exactly the listed wires). All numbers on stage come from the fixed data
 * below, with checks that throw if they drift. Japan facts are structural, as of 2026.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: realworld.css (every class and id prefixed tmedicaldev-r-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-r-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('medical-devices ' + name + ': note line not found: ' + arguments[k]);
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
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function () { return I($('side'), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (text) { return I($('moral'), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t, st) {
    return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden', style: st });
  };
  var tag = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: P + 'tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, html) { return I($(k), x, y, html, { w: w, cls: P + 'cap hidden' }); };
  var chip = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'pchip ' + (t || 'gray') + ' hidden' }); };
  var cell = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'cell ' + (t || 'gray') + ' hidden' }); };
  var hl = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'hl hidden' }); };
  var blab = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'blab hidden' }); };
  var bar = function (k, x, y, w, h, html, t) { return I($(k), x, y, '<span>' + html + '</span>', { w: w, h: h, cls: P + 'bar ' + (t || 'gray') + ' hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  /* lesson(all, W, at, reset) returns a step maker:
     st([note lines], say, side html, [shown keys], [drawn wires], extra(a), wait).
     Every step resets the lesson, shows exactly `shown` (+ the side card) and draws exactly `drawn`. */
  var lesson = function (all, W, at, reset) {
    return function (lines, say, sideHtml, on, ws, fx, wait) {
      return { line: at.apply(null, lines), say: say, run: function (a) {
        if (reset) reset(a);
        if (sideHtml) a.text($('side'), sideHtml);
        paint(a, all, sideHtml ? on.concat(['side']) : on);
        wires(a, W, ws || []);
        if (fx) fx(a);
      }, wait: wait || 3800 };
    };
  };

  var S = [];
  /* ======================= 1. The Japan market ======================= */
  var jpCode = [
    '# ルール：薬機法（PMD Act）',
    '- 厚生労働省が政策を決め、承認を与える',
    '- PMDA が申請を審査し、助言する',
    '',
    '# 誰が販売できるか',
    '- 許可を受けた製造販売業者（MAH）',
    '- 扱う最高クラスで許可が決まる：第一種（III–IV）· 第二種（II）· 第三種（I）',
    '- 海外メーカーは日本の製造販売業者を通じて販売する',
    '',
    '# クラスごとの道筋',
    '- クラス I：届出',
    '- 認証基準のあるクラス II と一部の III：認証',
    '- それ以外：PMDA の審査を経て承認',
    '- QMS 省令への適合は製品群ごとに確認',
    '',
    '# 支払いの仕組み',
    '- 公的保険が払う。価格は国が決める',
    '- 独自の価格を持つ機器もある（特定保険医療材料）',
    '- それ以外は手技料などに含まれて支払われる',
    '- 価格は定期的な改定で見直される',
    '',
    '# まとめ',
    '日本では製造販売業者が責任を負い、価格は国が決める'
  ];
  var jpAt = finder('md-japan', jpCode);
  var JP_LIC = [['第一種', 'クラス III–IV', 'red'], ['第二種', 'クラス II', 'blue'], ['第三種', 'クラス I', 'green']];
  var JP_CH = [['Kumo Medical Inc.', '海外メーカー', 'gray'], ['日本の製造販売業者', '許可あり、責任を負う', 'blue'], ['代理店', '配送、教育', 'amber'], ['病院', '機器を使う', 'green']];
  /* routes: [classes, route, japanese term + who, speed, tone] */
  var JP_RT = [['クラス I', '届出', '届出 · PMDA へ', '最速', 'green'],
    ['基準のあるクラス II–III', '認証', '認証 · 登録認証機関', '中程度', 'blue'],
    ['その他の II、III、IV', '承認', '承認 · PMDA 審査、厚労省', '最長', 'red']];
  /* example reimbursement price at launch and two revisions, −3% each (example prices) */
  var JP_P0 = 40000, JP_CUT = 3;
  var JP_PR = [JP_P0, Math.round(JP_P0 * (100 - JP_CUT) / 100), Math.round(JP_P0 * (100 - JP_CUT) * (100 - JP_CUT) / 10000)];
  if (JP_PR.join(',') !== '40000,38800,37636' || JP_RT.length !== 3) throw new Error('md-japan: data');
  var JP_PRL = ['発売時', '改定 1', '改定 2'];
  var JP_LANE = function (n) { var r = []; range(n).forEach(function (k) { r.push('rc' + k, 'rr' + k, 'rs' + k); }); return r; };
  var JP_LW = function (n) { return keys('lw', n); };
  var JP_ALL = ['law', 'mhlw', 'pmda', 'mah', 'fx', 'qm', 'hos', 'ins', 'cl', 'd0', 'd1', 'pc', 'side', 'moral']
    .concat(keys('t', 3), keys('ch', 4), JP_LANE(3), keys('p', 3), keys('pl', 3));
  var JP_W = ['mw', 'aw0', 'aw1', 'cw0', 'cw1', 'cw2', 'iw'].concat(keys('lw', 3));
  var jp = lesson(JP_ALL, JP_W, jpAt, function (a) { mark(a, keys('rr', 3), [], 'on'); });
  S.push({
    level: 'pro', id: 'md-japan', title: '日本市場：薬機法、PMDA、保険償還', pillar: '日本', file: 'japan.md',
    tag: '日本では許可を受けた<b>製造販売業者</b>が責任を負い、クラスが道筋を決め、<b>価格は国が決めます</b>。',
    code: jpCode.join('\n'),
    html: svg(wire($('mw'), 'M 220 95 L 240 95', {}) + wire($('aw0'), 'M 120 130 L 190 190', {}) + wire($('aw1'), 'M 345 130 L 270 190', {}) +
        range(3).map(function (k) { return wire($('cw' + k), 'M ' + (120 + k * 110) + ' 190 L ' + (130 + k * 110) + ' 190', {}); }).join('') +
        range(3).map(function (k) { return wire($('lw' + k), 'M 130 ' + (100 + k * 90) + ' L 170 ' + (100 + k * 90), {}); }).join('') +
        wire($('iw'), 'M 150 92 L 320 92', {})) +
      cap('law', 20, 28, 430, '薬機法 · 2026年時点の枠組み') +
      node('mhlw', 20, 60, 200, 70, '厚生労働省', '政策を決め、承認を与える', 'red') +
      node('pmda', 240, 60, 210, 70, 'PMDA', '審査、相談、安全対策', 'purple') +
      node('mah', 130, 190, 200, 70, 'Kumo Medical Japan K.K.', '製造販売業者', 'blue') +
      JP_LIC.map(function (l, k) { return tag('t' + k, 20 + k * 144, 290, 136, f('{0}: {1}', l[0], l[1]), l[2]); }).join('') +
      JP_CH.map(function (c, k) { return node('ch' + k, 20 + k * 110, 150, 100, 80, c[0], c[1], c[2]); }).join('') +
      tag('fx', 20, 260, 430, '日本では製造販売業者が承認、安全性の報告、回収を担う', 'blue') +
      JP_RT.map(function (r, k) {
        return node('rc' + k, 20, 70 + k * 90, 110, 60, r[0], '', r[4]) + node('rr' + k, 170, 66 + k * 90, 140, 68, r[1], r[2], r[4]) +
          tag('rs' + k, 330, 86 + k * 90, 120, r[3], r[4]);
      }).join('') +
      tag('qm', 20, 340, 430, 'QMS 省令（ISO 13485 と整合）、製品群ごとに確認', 'purple') +
      node('hos', 20, 60, 130, 64, '病院', '治療して請求', 'blue') + node('ins', 320, 60, 130, 64, '公的保険', '国の価格で支払う', 'green') +
      hl('cl', 180, 66, 110, 22, '請求') +
      node('d0', 20, 190, 200, 90, 'カテーテル（例）', '独自の償還価格がある', 'green') +
      node('d1', 240, 190, 210, 90, 'スキャナ（例）', '検査料に含まれて支払われる', 'blue') +
      JP_PR.map(function (p, k) {
        return blab('pl' + k, 20, 80 + k * 60, 100, 40, JP_PRL[k]) + bar('p' + k, 130, 80 + k * 60, Math.round(p / 125), 40, yen(p), k ? 'amber' : 'green');
      }).join('') +
      tag('pc', 20, 270, 430, f('例：改定ごとに −{0}%', JP_CUT), 'amber') +
      side() + moral('日本では製造販売業者が責任を負い、価格は国が決める'),
    steps: [
      jp(['# ルール：薬機法（PMD Act）', '- 厚生労働省が政策を決め、承認を与える', '- PMDA が申請を審査し、助言する'],
        '日本の医療機器は<b>薬機法</b>の対象です。<b>厚生労働省</b>が政策を決めて承認し、<b>PMDA</b> が審査と助言を行います。',
        hd('2つの機関') + li('PMDA は安全対策や、申請前の有料の相談も行います。') + li('早めの PMDA 相談で、後の数か月を節約できることが多い。'),
        ['law', 'mhlw', 'pmda'], ['mw'], null, 4200),
      jp(['# 誰が販売できるか', '- 許可を受けた製造販売業者（MAH）', '- 扱う最高クラスで許可が決まる：第一種（III–IV）· 第二種（II）· 第三種（I）'],
        '許可を受けた<b>製造販売業者</b>だけが機器を市場に出せます。許可の種類は扱う最も高いクラスで決まります。',
        hd('製造販売業の許可') + li('クラス III–IV は第一種、クラス II は第二種、クラス I は第三種。') + li('製造販売業者は、役割の決まった品質・安全管理の責任者を置きます。'),
        ['law', 'mhlw', 'pmda', 'mah'].concat(keys('t', 3)), ['mw', 'aw0', 'aw1'], null, 4200),
      jp(['- 海外メーカーは日本の製造販売業者を通じて販売する'],
        '海外メーカーは<b>日本の製造販売業者</b>を通じて販売します。自社の子会社か、許可を持つパートナーです。',
        hd('海外メーカー') + li('当局に対して責任を負うのは、海外の工場ではなく製造販売業者です。') + li('代理店は配送と使用者教育を行い、一次保守も担うことが多い。'),
        keys('ch', 4).concat(['fx']), ['cw0', 'cw1', 'cw2'], null, 4000),
      jp(['# クラスごとの道筋', '- クラス I：届出', '- 認証基準のあるクラス II と一部の III：認証'],
        'クラス I は<b>届出</b>。認証基準のあるクラス II と一部のクラス III は<b>登録認証機関</b>の認証を受けます。',
        hd('軽い道筋') + li('認証基準は、機器が満たすべき内容を定めています。') + li('クラス II の多くはこの道筋です。'),
        JP_LANE(2), JP_LW(2), null, 4200),
      jp(['- それ以外：PMDA の審査を経て承認'],
        'それ以外は<b>承認</b>が必要です。PMDA が審査し、厚生労働省が承認します。最も時間のかかる道筋です。',
        hd('承認') + li('新しい技術や高リスクのインプラントはこの道筋です。') + li('臨床データが必要になることが多い。'),
        JP_LANE(3), JP_LW(3), function (a) { mark(a, keys('rr', 3), ['rr2'], 'on'); }, 4000),
      jp(['- QMS 省令への適合は製品群ごとに確認'],
        'クラス I より上のどの道筋でも、メーカーは<b>QMS 省令</b>にも適合する必要があり、製品群ごとに確認されます。',
        hd('日本の QMS') + li('ISO 13485 と整合し、日本独自の義務が加わります。') + li('一度の調査で、似た製品のグループをまとめて確認できます。'),
        JP_LANE(3).concat(['qm']), JP_LW(3), null, 4000),
      jp(['# 支払いの仕組み', '- 公的保険が払う。価格は国が決める', '- 独自の価格を持つ機器もある（特定保険医療材料）', '- それ以外は手技料などに含まれて支払われる'],
        '公的保険は<b>国が決めた価格</b>で払います。独自の価格を持つ機器もあれば、手技料などに含まれる機器もあります。',
        hd('保険償還') + li('カテーテルのように患者に使い切る機器は、独自の価格を持つことが多い。') + li('装置の費用は、検査や治療の診療報酬を通じて回収されます。'),
        ['hos', 'ins', 'cl', 'd0', 'd1'], ['iw'], null, 4400),
      jp(['- 価格は定期的な改定で見直される'],
        f('価格は定期的な改定で見直されます。この例では {0} の価格が、{2}% の引き下げ2回で <b>{1}</b> になります。', yen(JP_P0), yen(JP_PR[2]), JP_CUT),
        hd('価格改定') + li('価格は実際の市場価格に近づくことが多い。') + li('メーカーは改定に合わせてコスト削減や新モデルを計画します。'),
        keys('p', 3).concat(keys('pl', 3), ['pc']), [], null, 4200),
      jp(['# まとめ', '日本では製造販売業者が責任を負い、価格は国が決める'],
        '日本は早めに計画を：<b>製造販売業者を決め、PMDA と道筋を確認し</b>、国の価格をモデル化します。',
        hd('覚えておくこと') + li('道筋と価格がビジネスケースを決めます。') + li('日本語の表示と添付文書が必要です。'),
        JP_LANE(3).concat(['moral']), JP_LW(3), function (a) { mark(a, keys('rr', 3), ['rr2'], 'on'); }, 4200)
    ]
  });

  /* ======================= 2. Client case: complaints into an eQMS ======================= */
  var caCode = [
    '# 顧客（架空）：Kumo Medical Japan',
    '- 年 1,100 件の苦情を表計算とメールで管理',
    '- 完了まで平均48日 · 報告要否の判断の9%が遅れ',
    '',
    '# 計画：9か月',
    '- 要件調査 1 · 設定 3 · バリデーション 2 · 移行 1 · 稼働と支援 2',
    '',
    '# 設計の選択',
    '- サービスコールは CRM から eQMS へ自動で流れる',
    '- ERP が各苦情にロットと顧客を付ける',
    '- 報告要否の期限は最初の連絡から計り始める',
    '- すべての記録に監査証跡と電子署名',
    '',
    '# 用途に応じてバリデーション',
    '- リスクに基づく試験：誤りが患者に害を及ぼしうる所に最も多く',
    '',
    '# 履歴を移行する',
    '- 3年分の苦情を抜き取りで確認',
    '',
    '# 6か月後の結果',
    '- 完了まで 48 → 21 日 · 判断の遅れ 9% → 1%',
    '',
    '# まとめ',
    '規制のある IT では、エビデンスも製品の一部'
  ];
  var caAt = finder('md-eqms-case', caCode);
  var CA_N = 1100, CA_D0 = 48, CA_D1 = 21, CA_L0 = 9, CA_L1 = 1;
  var CA_LN0 = CA_N * CA_L0 / 100, CA_LN1 = CA_N * CA_L1 / 100;
  var CA_PH = [['要件調査', 1, 'gray'], ['設定', 3, 'blue'], ['バリデーション', 2, 'purple'], ['移行', 1, 'amber'], ['稼働と支援', 2, 'green']];
  var CA_TOT = sum(CA_PH.map(function (p) { return p[1]; }));
  var CA_ST = []; (function () { var t = 0; CA_PH.forEach(function (p) { CA_ST.push(t); t += p[1]; }); })();
  var CA_TS = [['報告要否', 40, 'red'], ['苦情の受付', 25, 'amber'], ['レポート', 10, 'blue'], ['画面レイアウト', 3, 'gray']];
  var CA_TT = sum(CA_TS.map(function (t) { return t[1]; }));
  var CA_MG = [['1年目', 1050], ['2年目', 1120], ['3年目', 1100]], CA_MT = sum(CA_MG.map(function (m) { return m[1]; }));
  var CA_SMP = 125, CA_ERR = 0;
  if (CA_LN0 !== 99 || CA_LN1 !== 11 || CA_TOT !== 9 || CA_ST.join(',') !== '0,1,4,6,7' || CA_TT !== 78 || CA_MT !== 3270) throw new Error('md-eqms-case: data');
  var CA_PX = 260 / CA_TOT;
  var CA_MESS = [['メール', 20, 60], ['表計算', 170, 40], ['電話メモ', 40, 160], ['サービス報告', 190, 140]];
  var big = function (k, x, y, w, h, v, s, t) {
    return I($(k), x, y, '<div class="' + P + 'big">' + v + '<small>' + s + '</small></div>', { w: w, h: h, cls: 'card ' + t + ' ' + P + 'tile hidden' });
  };
  var CA_ALL = ['qa', 'b0', 'b1', 'crm', 'eq', 'erp', 'rep', 'ck', 'au', 'tt', 'smp', 'a0', 'a1', 'side', 'moral']
    .concat(keys('m', 4), keys('gl', 5), keys('g', 5), keys('tl', 4), keys('tb', 4), keys('ml', 3), keys('mb', 3));
  var CA_W = keys('mw', 4).concat(['dw0', 'dw1', 'dw2']);
  var CA_MS = keys('m', 4).concat(['qa']);
  var CA_DS = ['crm', 'eq', 'erp', 'rep'];
  var ca = lesson(CA_ALL, CA_W, caAt, null);
  S.push({
    level: 'pro', id: 'md-eqms-case', title: '顧客事例：苦情処理を eQMS へ移す', pillar: '事例', file: 'case.md',
    tag: '架空の顧客が表計算を <b>eQMS</b> に置き換えます。苦情の完了が早まり、判断は期限内に、監査員へのエビデンスもそろいます。',
    code: caCode.join('\n'),
    html: svg(CA_MESS.map(function (m, k) { return wire($('mw' + k), 'M ' + (m[1] + 120) + ' ' + (m[2] + 22) + ' L 320 135', {}); }).join('') +
        wire($('dw0'), 'M 140 112 L 170 112', {}) + wire($('dw1'), 'M 230 200 L 230 144', {}) + wire($('dw2'), 'M 290 112 L 320 112', {})) +
      CA_MESS.map(function (m, k) { return chip('m' + k, m[1], m[2], 120, 44, m[0], 'gray'); }).join('') +
      node('qa', 320, 100, 130, 70, '品質保証チーム', 'すべて入力し直し', 'amber') +
      big('b0', 20, 240, 200, 100, f('{0} 日', CA_D0), '完了までの平均', 'amber') +
      big('b1', 240, 240, 210, 100, f('{0}%', CA_L0), f('判断の遅れ（{1} 件中 {0} 件）', CA_LN0, num(CA_N)), 'red') +
      CA_PH.map(function (p, k) {
        return blab('gl' + k, 20, 70 + k * 46, 150, 36, p[0]) +
          bar('g' + k, 180 + Math.round(CA_ST[k] * CA_PX), 70 + k * 46, Math.max(26, Math.round(p[1] * CA_PX)), 36, p[1], p[2]);
      }).join('') +
      tag('tt', 20, 310, 430, f('キックオフから安定稼働まで {0} か月', CA_TOT), 'blue') +
      node('crm', 20, 80, 120, 64, 'CRM', 'サービスコール', 'gray') + node('eq', 170, 80, 120, 64, 'eQMS', '苦情の記録は1つ', 'green') +
      node('erp', 170, 200, 120, 64, 'ERP', 'ロットと顧客', 'amber') + node('rep', 320, 80, 130, 64, '報告の下書き', '規制当局向け', 'red') +
      tag('ck', 20, 290, 430, '報告要否の期限：すべての記録に期日を表示', 'red') +
      tag('au', 20, 334, 430, 'すべての変更に監査証跡と電子署名', 'purple') +
      CA_TS.map(function (t, k) {
        return blab('tl' + k, 20, 70 + k * 50, 140, 38, t[0]) + bar('tb' + k, 170, 70 + k * 50, Math.max(30, t[1] * 7), 38, t[1], t[2]);
      }).join('') +
      CA_MG.map(function (m, k) {
        return blab('ml' + k, 20, 80 + k * 56, 80, 40, m[0]) + bar('mb' + k, 110, 80 + k * 56, Math.round(m[1] * 0.3), 40, num(m[1]), 'blue');
      }).join('') +
      tag('smp', 20, 270, 430, f('{0} 件 · 抜き取り {1} 件 · 重大な誤り {2} 件', num(CA_MT), CA_SMP, CA_ERR), 'green') +
      big('a0', 20, 100, 200, 110, f('{0} → {1} 日', CA_D0, CA_D1), '完了までの平均', 'green') +
      big('a1', 240, 100, 210, 110, f('{0}% → {1}%', CA_L0, CA_L1), f('判断の遅れ（年 {0} → {1} 件）', CA_LN0, CA_LN1), 'green') +
      side() + moral('規制のある IT では、エビデンスも製品の一部'),
    steps: [
      ca(['# 顧客（架空）：Kumo Medical Japan', '- 年 1,100 件の苦情を表計算とメールで管理'],
        f('Kumo Medical Japan は年 {0} 件の苦情を<b>メール、表計算、メモ</b>で扱っています。品質保証チームはすべてを入力し直しています。', num(CA_N)),
        hd('出発点') + li('情報源ごとに形式がばらばら。') + li('未完了の苦情を一か所で見られる人がいない。'),
        CA_MS, keys('mw', 4), null, 4000),
      ca(['- 完了まで平均48日 · 報告要否の判断の9%が遅れ'],
        f('完了まで平均 {0} 日かかり、<b>報告要否の判断の {1}% が遅れています</b>：年 {2} 件です。', CA_D0, CA_L0, CA_LN0),
        hd('なぜ重要か') + li('判断が遅れると、当局への報告が遅れることがあります。') + li('調査員はまさにここを見ます。'),
        CA_MS.concat(['b0', 'b1']), keys('mw', 4), null, 4000),
      ca(['# 計画：9か月', '- 要件調査 1 · 設定 3 · バリデーション 2 · 移行 1 · 稼働と支援 2'],
        f('計画：5つのフェーズで<b>{0} か月</b>。バリデーションには専用の期間をとります。', CA_TOT),
        hd('計画') + li('一から作るのではなく、実績のある eQMS を設定して使います。') + li('バリデーションとデータ移行は、詰め込まずに計画します。'),
        keys('gl', 5).concat(keys('g', 5), ['tt']), [], null, 4000),
      ca(['# 設計の選択', '- サービスコールは CRM から eQMS へ自動で流れる', '- ERP が各苦情にロットと顧客を付ける'],
        'サービスコールは CRM から eQMS へ流れ、ERP がロットと顧客を付けます：<b>入力し直しはもうありません</b>。',
        hd('連携') + li('苦情の記録は一つ、作成は一度。') + li('ロットとのひも付けで、傾向分析と回収が速くなります。'),
        CA_DS, ['dw0', 'dw1', 'dw2'], function (a) { a.send($('crm'), $('eq'), '電話'); }, 4200),
      ca(['- 報告要否の期限は最初の連絡から計り始める', '- すべての記録に監査証跡と電子署名'],
        '<b>報告要否の期限</b>は最初の連絡から計り始め、すべての変更は署名され監査証跡に残ります。',
        hd('組み込まれた管理') + li('期限切れの判断はダッシュボードで赤になります。') + li('監査証跡：誰が、何を、いつ、なぜ変えたか。'),
        CA_DS.concat(['ck', 'au']), ['dw0', 'dw1', 'dw2'], function (a) { a.flash($('ck')); }, 4200),
      ca(['# 用途に応じてバリデーション', '- リスクに基づく試験：誤りが患者に害を及ぼしうる所に最も多く'],
        f('バリデーションはリスクに基づきます：試験スクリプト {1} 本のうち {0} 本が<b>報告要否</b>、画面レイアウトはわずか {2} 本です。', CA_TS[0][1], CA_TT, CA_TS[3][1]),
        hd('リスクに基づくバリデーション') + li('誤りが患者を傷つけたり報告漏れになったりする所を最も厳しく試験します。') + li('ベンダーの試験エビデンスは、合う所で再利用できます。'),
        keys('tl', 4).concat(keys('tb', 4)), [], null, 4200),
      ca(['# 履歴を移行する', '- 3年分の苦情を抜き取りで確認'],
        f('過去の苦情 {0} 件を移行し、{1} 件を抜き取って項目ごとに確認します。<b>重大な誤りは {2} 件</b>です。', num(CA_MT), CA_SMP, CA_ERR),
        hd('移行') + li('傾向分析には履歴が必要です。') + li('項目を対応づけ、試験ロードをして抜き取り確認し、本番ロードします。'),
        keys('ml', 3).concat(keys('mb', 3), ['smp']), [], null, 4200),
      ca(['# 6か月後の結果', '- 完了まで 48 → 21 日 · 判断の遅れ 9% → 1%'],
        f('稼働6か月後：完了までの日数は {0} から <b>{1} 日</b>に、判断の遅れは {2}% から {3}% に下がりました。', CA_D0, CA_D1, CA_L0, CA_L1),
        hd('結果') + li('同じチームで、入力し直しが減り、調査が増えました。') + li('マネジメントレビューはリアルタイムのデータを使うようになりました。'),
        ['a0', 'a1'], [], null, 4200),
      ca(['# まとめ', '規制のある IT では、エビデンスも製品の一部'],
        'システムだけでは不十分です。<b>バリデーション記録、移行の確認、教育訓練</b>がそろって調査に耐えられます。',
        hd('教訓') + li('品質保証と薬事を初日から巻き込む。') + li('バリデーションと移行を本物の作業として計画する。'),
        ['a0', 'a1', 'moral'], [], null, 4200)
    ]
  });

  /* ======================= 3. Incident: a pump software fault ======================= */
  var inCode = [
    '# 0日目：あおぞら病院（架空）からの電話',
    '- IP-3 ポンプが投与中にフリーズし、アラームが鳴って再起動 · 害はなし',
    '',
    '# 1〜3日目：1台の問題か、多数か？',
    '- 苦情検索：2週間で類似事象が3件',
    '- ラボ：ファームウェア 4.2 は72時間稼働でフリーズ',
    '',
    '# 4日目：リスクを評価する',
    '- 危害：重要な薬剤の投与が止まる',
    '- ファームウェア 4.2 の機器：140病院に 4,300 台',
    '',
    '# 5日目：決定して報告する',
    '- 安全性情報：更新まで48時間ごとにポンプを再起動',
    '- ファームウェア 4.3 で修正 · PMDA ほか必要な当局へ報告',
    '',
    '# 1〜4週目：すべての機器を直す',
    '- 更新済み：30% · 65% · 90% · 100%',
    '- UDI とサービス記録で、どの機器が済んだかわかる',
    '',
    '# トレードオフ',
    '- 不完全な事実で早く動くか、根本原因の解明を待つか',
    '',
    '# まとめ',
    'スピード、病院への明確な言葉、トレーサビリティが害を抑える'
  ];
  var inAt = finder('md-incident', inCode);
  var IN_EV = [['あおぞら', 76], ['みなと', 81], ['ひかり', 74], ['さくら', 90]], IN_LIM = 72;
  var IN_MEM = [[0, 40], [24, 62], [48, 84], [72, 100]];
  var IN_UNITS = 4300, IN_HOSP = 140;
  var IN_WK = [1290, 2795, 3870, 4300];
  var IN_PCT = IN_WK.map(function (n) { return Math.round(100 * n / IN_UNITS); });
  if (IN_EV.some(function (e) { return e[1] <= IN_LIM; }) || IN_PCT.join(',') !== '30,65,90,100' || IN_MEM[3][1] !== 100) throw new Error('md-incident: data');
  var IN_TL = ['0日目', '1〜3日目', '4日目', '5日目', '1〜4週目'];
  var IN_FLOW = [['技術者が UDI をスキャン', '更新時に', 'blue'], ['サービス記録', '4.3 導入済み', 'purple'], ['ダッシュボード', '病院ごとの完了', 'green']];
  var IN_ALL = ['hos', 'svc', 'nh', 'pat', 'frz', 'rk', 'sev', 'fsn', 'fix', 'reg', 'oth', 'utot', 'a0', 'a1', 'chs', 'side', 'moral']
    .concat(keys('t', 5), keys('e', 4), keys('mc', 4), keys('ml', 4), keys('wc', 4), keys('wl', 4), keys('fl', 3));
  var IN_W = ['hw', 'fw0', 'fw1'];
  var inT = function (k) { return function (a) { mark(a, keys('t', 5), ['t' + k], 'on'); }; };
  var inS = function (k, more) { return keys('t', 5).concat(more); };
  var ic = lesson(IN_ALL, IN_W, inAt, function (a) { mark(a, ['a0', 'a1'], [], 'on'); });
  S.push({
    level: 'pro', id: 'md-incident', title: 'インシデント：市場で起きたポンプのソフトウェア不具合', pillar: 'インシデント', file: 'incident.md',
    tag: '1本の電話が市場での対応になります：<b>パターンを見つけ、リスクを評価し、行動し、報告し、すべての機器を追跡</b>します。',
    code: inCode.join('\n'),
    html: svg(wire($('hw'), 'M 170 145 L 300 145', {}) + wire($('fw0'), 'M 150 160 L 170 160', {}) + wire($('fw1'), 'M 300 160 L 320 160', {})) +
      IN_TL.map(function (t, k) { return cell('t' + k, 20 + k * 88, 30, 82, 32, t, 'gray'); }).join('') +
      node('hos', 20, 110, 150, 70, 'あおぞら病院', 'ポンプがフリーズし再起動', 'blue') +
      node('svc', 300, 110, 150, 70, 'Kumo サービス窓口', '苦情として記録', 'purple') +
      tag('nh', 20, 220, 430, '害はないが、投与が止まった', 'amber') +
      IN_EV.map(function (e, k) { return cell('e' + k, 20, 86 + k * 50, 430, 40, f('{0} · ファームウェア 4.2 · {1} 時間稼働後にフリーズ', e[0], e[1]), 'amber'); }).join('') +
      tag('pat', 20, 300, 430, f('{0} 件、すべて 4.2、すべて {1} 時間超の稼働後', IN_EV.length, IN_LIM), 'red') +
      IN_MEM.map(function (m, k) {
        var h = Math.round(m[1] * 1.8);
        return I($('mc' + k), 80 + k * 90, 330 - h, '<span>' + m[1] + '%</span>', { w: 60, h: h, cls: P + 'col ' + (m[1] >= 100 ? 'red' : 'blue') + ' hidden' }) +
          hl('ml' + k, 70 + k * 90, 334, 80, 20, f('{0} h', m[0]));
      }).join('') +
      tag('frz', 250, 90, 200, '72時間でメモリ満杯 → フリーズ', 'red') +
      card('rk', 20, 80, 430, hd('リスク評価') +
        '<div class="field"><i>危害</i><b>重要な薬剤の投与停止</b></div>' +
        '<div class="field"><i>台数</i><b>' + f('{1} 病院に {0} 台', num(IN_UNITS), IN_HOSP) + '</b></div>' +
        '<div class="field"><i>いつ</i><b>' + f('{0} 時間稼働後', IN_LIM) + '</b></div>', 'amber') +
      tag('sev', 20, 270, 430, '重大：今すぐ動く。最終報告を待たない', 'red') +
      node('fsn', 20, 86, 200, 84, '安全性情報', '更新まで48時間ごとに再起動', 'amber') +
      node('fix', 240, 86, 210, 84, 'ファームウェア 4.3', 'メモリリークを修正', 'green') +
      node('reg', 20, 200, 200, 64, 'PMDA', '必要に応じて報告', 'red') +
      node('oth', 240, 200, 210, 64, '他の規制当局', '同じ事実を同じ日に', 'purple') +
      IN_WK.map(function (n, k) {
        var h = Math.round(IN_PCT[k] * 2);
        return I($('wc' + k), 80 + k * 90, 330 - h, '<span>' + IN_PCT[k] + '%</span>', { w: 60, h: h, cls: P + 'col ' + (IN_PCT[k] >= 100 ? 'green' : 'blue') + ' hidden' }) +
          hl('wl' + k, 70 + k * 90, 334, 80, 20, f('{0}週目', k + 1));
      }).join('') +
      IN_FLOW.map(function (s, k) { return node('fl' + k, 20 + k * 150, 120, 130, 80, s[0], s[1], s[2]); }).join('') +
      tag('utot', 20, 240, 430, f('{0} 台 · {1} 病院 · 不明 0', num(IN_UNITS), IN_HOSP), 'green') +
      card('a0', 20, 86, 205, hd('今すぐ動く') + li('患者を早く守れる') + li('事実がまだ変わるかも'), 'green') +
      card('a1', 245, 86, 205, hd('根本原因の解明を待つ') + li('一度で明確なメッセージ') + li('患者がさらされる期間が長い'), 'red') +
      tag('chs', 20, 300, 430, 'Kumo は5日目に暫定措置で動き、その後通知を更新する', 'blue') +
      side() + moral('スピード、病院への明確な言葉、トレーサビリティが害を抑える'),
    steps: [
      ic(['# 0日目：あおぞら病院（架空）からの電話', '- IP-3 ポンプが投与中にフリーズし、アラームが鳴って再起動 · 害はなし'],
        'あおぞら病院の看護師から電話：IP-3 ポンプが<b>投与中にフリーズ</b>し、アラームが鳴って再起動しました。けが人はいません。',
        hd('0日目') + li('サービス窓口はすぐに苦情として記録します。') + li('ポンプとログファイルを回収します。'),
        inS(0, ['hos', 'svc', 'nh']), ['hw'], function (a) { inT(0)(a); a.send($('hos'), $('svc'), '電話'); }, 4000),
      ic(['# 1〜3日目：1台の問題か、多数か？', '- 苦情検索：2週間で類似事象が3件'],
        f('検索すると、2週間で<b>類似事象が {0} 件</b>。すべてファームウェア 4.2 で、すべて長時間稼働の後です。', IN_EV.length - 1),
        hd('パターンを探す') + li('症状、バージョン、稼働時間で検索します。') + li('パターンがあると、1件の苦情がシグナルになります。'),
        inS(1, keys('e', 4).concat(['pat'])), [], inT(1), 4200),
      ic(['- ラボ：ファームウェア 4.2 は72時間稼働でフリーズ'],
        f('ラボで再現：メモリ使用量が増え続け、<b>{0} 時間</b>で満杯になるとポンプがフリーズします。', IN_LIM),
        hd('根本原因（第一報）') + li('ファームウェア 4.2 のメモリリーク。') + li('不具合の再現は最も強いエビデンスです。'),
        inS(1, keys('mc', 4).concat(keys('ml', 4), ['frz'])), [], inT(1), 4200),
      ic(['# 4日目：リスクを評価する', '- 危害：重要な薬剤の投与が止まる', '- ファームウェア 4.2 の機器：140病院に 4,300 台'],
        f('重要な薬剤の投与が止まれば患者に害が及びうるうえ、<b>{1} 病院の {0} 台</b>が 4.2 で動いています。', num(IN_UNITS), IN_HOSP),
        hd('4日目') + li('重大さは臨床の視点で、範囲は UDI とサービスデータで。') + li('新しいハザードでリスクファイルを更新します。'),
        inS(2, ['rk', 'sev']), [], inT(2), 4200),
      ic(['# 5日目：決定して報告する', '- 安全性情報：更新まで48時間ごとにポンプを再起動', '- ファームウェア 4.3 で修正 · PMDA ほか必要な当局へ報告'],
        '5日目：<b>安全性情報</b>で暫定措置を伝え、ファームウェア 4.3 を計画し、規制当局に報告します。',
        hd('5日目') + li('通知は短く、平易な日本語と英語で、手順を明確にします。') + li('報告は PMDA と、求めるすべての市場の当局へ。'),
        inS(3, ['fsn', 'fix', 'reg', 'oth']), [], inT(3), 4400),
      ic(['# 1〜4週目：すべての機器を直す', '- 更新済み：30% · 65% · 90% · 100%'],
        f('技術者が病院ごとにポンプを更新：4週目までに {0}%、{1}%、{2}%、<b>{3}%</b>。', IN_PCT[0], IN_PCT[1], IN_PCT[2], IN_PCT[3]),
        hd('市場での改修') + li('集中治療の病棟から先に。') + li('完了するまで進捗を規制当局に報告します。'),
        inS(4, keys('wc', 4).concat(keys('wl', 4))), [], inT(4), 4200),
      ic(['- UDI とサービス記録で、どの機器が済んだかわかる'],
        f('更新はポンプの UDI ごとに記録されるので、Kumo は <b>{0} 台</b>すべてが済み、不明な機器がないことを把握できます。', num(IN_UNITS)),
        hd('トレーサビリティが生きる') + li('UDI とサービス記録がなければ、機器が漏れます。') + li('病棟間で移動したポンプもシリアル番号で見つかります。'),
        inS(4, keys('fl', 3).concat(['utot'])), ['fw0', 'fw1'], inT(4), 4200),
      ic(['# トレードオフ', '- 不完全な事実で早く動くか、根本原因の解明を待つか'],
        '難しい判断は5日目でした：暫定措置とともに<b>不完全な事実で動く</b>か、確実になるまで待つか。',
        hd('トレードオフ') + li('早く動けば患者を守れます。通知は後で更新できます。') + li('待てばメッセージは一度で済みますが、リスクが残ったままです。'),
        inS(3, ['a0', 'a1', 'chs']), [], function (a) { inT(3)(a); mark(a, ['a0'], ['a0'], 'on'); }, 4400),
      ic(['# まとめ', 'スピード、病院への明確な言葉、トレーサビリティが害を抑える'],
        'スピード、<b>病院への明確な言葉</b>、トレーサビリティが、危険な不具合を管理された改修に変えました。',
        hd('覚えておくこと') + li('必要になる前に模擬回収で練習しておく。') + li('CAPA と有効性の確認で締めくくる。'),
        inS(4, keys('wc', 4).concat(keys('wl', 4), ['moral'])), [], function (a) { mark(a, keys('t', 5), keys('t', 5), 'on'); }, 4200)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-japan': {
      facts: [['薬機法', '医薬品、医療機器などを対象とする日本の法律'],
        ['厚生労働省 / PMDA', '政策を決め承認する省 / 審査、相談、安全性監視を行う機関'],
        ['製造販売業者（MAH）', '日本市場で機器に責任を持つ、許可を受けた会社'],
        ['届出 / 認証 / 承認', '届出 / 第三者認証 / 承認：クラスによる3つの道筋'],
        ['特定保険医療材料', '国が定めた独自の償還価格を持つ機器。多くのカテーテルやインプラントなど']],
      pitfalls: ['米国や EU の承認等がそのまま使えると思い込む。日本には独自の道筋と製造販売業者が必要。',
        '製造販売業者やパートナーの選定を、製品ができてからに回す。',
        '現在の償還価格でビジネスケースを作り、改定を無視する。'],
      uses: ['海外の機器メーカー向けに日本参入計画を作る。', 'PMDA 相談を製品ロードマップに組み込む。'],
      interview: [{ q: '海外の機器メーカーは日本でどう販売しますか？', a: '許可を受けた日本の製造販売業者（自社の子会社かパートナー）を通じてです。製造販売業者が規制上の責任を負い、適切な道筋で申請し、安全性情報の報告を担います。' },
        { q: '日本で市場への道筋は何で決まりますか？', a: '機器のクラスと認証基準の有無です。クラス I は届出、認証基準のあるクラス II（と一部の III）は第三者認証、それ以外は PMDA の審査を経た承認です。' }]
    },
    'md-eqms-case': {
      facts: [['eQMS', '苦情、CAPA、文書、教育訓練を持つ電子品質マネジメントシステム'],
        ['報告要否の判断', '苦情を規制当局へ報告すべきか、いつまでにかを決めること'],
        ['リスクに基づくバリデーション', '故障が患者安全や規制適合に影響しうる所を最も厳しく試験すること'],
        ['監査証跡', '誰が、いつ、なぜデータを作成・変更したかの安全な記録'],
        ['データ移行の確認', '過去の記録の項目対応づけ、試験ロード、抜き取り、照合']],
      pitfalls: ['先にツールを設定し、品質保証や薬事の仕事の進め方を後から聞く。',
        '画面の細部を報告要否のロジックと同じくらい厳しく試験する。',
        '未完了の苦情だけを移行し、傾向分析に必要な履歴を失う。'],
      uses: ['機器メーカーで苦情処理システムのプロジェクトを進める。', '設定して使う SaaS の品質ツールのバリデーション計画を書く。'],
      interview: [{ q: '設定して使う SaaS の eQMS を、どうバリデーションしますか？', a: '使用目的と要求事項を定め、機能ごとにリスクを評価し、適切な所でベンダーのエビデンスを再利用し、誤りが患者安全や報告に影響しうる設定と連携を最も厳しく試験し、記録を残します。' },
        { q: 'プロジェクトが成功したと示す KPI は？', a: '苦情完了までの平均日数、報告要否の判断の遅れの割合、未完了苦情の経過日数、監査指摘。稼働前後で測ります。' }]
    },
    'md-incident': {
      facts: [['安全性情報', '問題とすべきことを使用者に説明する連絡'],
        ['暫定措置', '本格的な修正が入るまでリスクを抑える一時的な手段'],
        ['市場での改修', '使われている場所で機器を直すこと。現地でのソフト更新など'],
        ['UDI トレーサビリティ', '各機器の識別子を、設置場所、バージョン、サービス履歴と結びつけること'],
        ['有効性の確認', '修正後に問題が再発していないことを示すエビデンス']],
      pitfalls: ['患者がさらされたまま、完全な確証を待つ。',
        '忙しい看護師が行動できない専門用語で通知を書く。',
        '病棟や病院の間で移動した機器を見失う。'],
      uses: ['回収・改修の対策本部を運営する。', '病院ごとの市場対応の進捗を示すダッシュボードを設計する。'],
      interview: [{ q: '病院からポンプ1台のフリーズの報告がありました。最初に何をしますか？', a: '苦情として記録し、機器とログを確保し、けが人がいないか確認したうえで、症状とバージョンで類似事象を探し、1台の問題かパターンかを確かめます。' },
        { q: '根本原因の解明前に通知を出すのはなぜですか？', a: 'リスクが重大なら、暫定措置で今すぐ患者を守れます。通知は調査が終わったら更新できます。待てば患者がさらされたままになります。' }]
    }
  });
})();
