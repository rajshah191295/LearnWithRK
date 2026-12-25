/* Asset & Wealth Management track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: the front-to-back trade flow (the sample architecture), client onboarding
 * and suitability, and performance measurement with attribution.
 * Same conventions as core.js: notes panel with keyed lines (N.at), paint() paints the full end state, numbers come
 * from fixed data with checks that throw. People, companies and figures are fictional. Not investment advice.
 * CSS: core.css (shared kit awm-) and intermediate.css (this level, awi-). */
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
  var li = function (html, cls) { return '<div class="awm-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral awm-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="awm-jp">' + j + '</span> <span class="awm-ro">' + r + '</span>' + (e ? ' <span class="awm-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('wealth-management ' + name + ': notes key not found: ' + arguments[k]);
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

  /* ======================= 1. Front to back: how a trade flows ======================= */
  /* Sakuragi Balanced Fund (fictional, net assets ¥1,000 m) buys 20,000 shares of Kitahama Robotics (fictional) */
  var FB_FUND = 1000000000, FB_SH = 20000, FB_LIMIT = 10, FB_HOLD = 30000000;
  var FB_FILLS = [[10000, 2499], [6000, 2503], [4000, 2503]];   /* [shares, ¥ price] */
  var FB_COM_BP = 5;
  var FB_VAL = sum(FB_FILLS.map(function (r) { return r[0] * r[1]; }));
  var FB_AVG = FB_VAL / FB_SH, FB_COM = FB_VAL * FB_COM_BP / 10000, FB_PAY = FB_VAL + FB_COM;
  var FB_P0 = 100 * FB_HOLD / FB_FUND, FB_ADD = Math.round(100 * 2500 * FB_SH / FB_FUND), FB_P1 = FB_P0 + FB_ADD;
  if (sum(FB_FILLS.map(function (r) { return r[0]; })) !== FB_SH || FB_VAL !== 50020000 || FB_AVG !== 2501 || FB_COM !== 25010 || FB_PAY !== 50045010 ||
    FB_P0 !== 3 || FB_ADD !== 5 || FB_P1 !== 8 || FB_P1 > FB_LIMIT) throw new Error('front-to-back: data');
  var fb = notes('front-to-back', [
    ['h1', '# フロントオフィス'],
    ['pm', 'ポートフォリオマネージャーが決定：キタハマ・ロボティクスを20,000株買う'],
    ['oms', 'OMS：注文管理システム。発注前コンプライアンスつき'],
    ['ems', 'EMS / 証券会社：市場で注文を執行する'],
    ['b1', ''],
    ['h2', '# ミドル・バックオフィス'],
    ['mat', '照合：運用会社と証券会社が同じ内容を確認する'],
    ['set', 'カストディアンで決済：株式と現金を交換、T+2'],
    ['acc', '会計：トレーダー向けのIBOR、公式帳簿のABOR'],
    ['rec', 'リコンサイル：自社の記録 vs カストディアンの記録'],
    ['nav', '顧客と当局向けの基準価額とレポート'],
    ['b2', ''],
    ['h3', '# 共有データ'],
    ['dat', '銘柄マスター、価格、ベンチマーク、顧客・ファンドデータ'],
    ['b3', ''],
    ['jp', '# 発注 · 約定 · 照合 · 受渡']
  ]);
  var FB_X = function (k) { return 10 + k * 120; };
  var FB_R1 = [['運用担当者', '判断する', 'purple'], ['OMS', '注文 · 審査', 'blue'], ['EMS・証券', '執行する', 'blue'], ['取引所', '約定', 'gray']];
  var FB_R2 = [['基準価額', '顧客 · 当局', 'green'], ['会計', 'IBOR · ABOR', 'amber'], ['カストディアン', 'T+2で決済', 'amber'], ['照合', '約定を確認', 'amber']];
  var FB_A = ids('awi-fb-a', 4), FB_B = ids('awi-fb-b', 4), FB_W = ids('awi-fb-w', 7);
  var FB_ALL = FB_A.concat(FB_B, ['awi-fb-r0', 'awi-fb-r1', 'awi-fb-dat', 'awi-fb-tk', 'awi-fb-side', 'awi-fb-moral']);
  var FB_BOX = FB_A.concat(FB_B);
  /* wires 0-2 along row 1, 3 down, 4-6 back along row 2 */
  var fbWire = function (k) {
    if (k < 3) { var x = FB_X(k) + 104; return 'M ' + x + ' 89 L ' + (x + 14) + ' 89'; }
    if (k === 3) return 'M 422 126 L 422 184';
    var c = 6 - k + 1;   /* 3, 2, 1 */
    return 'M ' + FB_X(c) + ' 223 L ' + (FB_X(c - 1) + 106) + ' 223';
  };
  var fbStep = function (a, on, nWire, hot, tk) {
    paint(a, FB_ALL, 'awi-fb-r0 awi-fb-r1 awi-fb-side ' + on + (tk ? ' awi-fb-tk' : ''));
    wires(a, FB_W, FB_W.slice(0, nWire).join(' '));
    mark(a, FB_BOX, hot, 'awm-on');
    if (tk) a.text('awi-fb-tk', tk);
  };
  S.push({
    level: 'mid', id: 'front-to-back', title: 'フロントからバックへ：取引の流れ', pillar: 'オペレーション', file: 'front-to-back.md',
    tag: '1件の買い注文が<b>多くのシステム</b>を通ります。判断、コンプライアンス、執行、照合、決済、会計、そして基準価額。これが運用会社のアーキテクチャです。',
    code: fb.code,
    html: svg(range(7).map(function (k) { return wire('awi-fb-w' + k, fbWire(k), {}); }).join('')) +
      I('awi-fb-r0', 2, 24, '<div class="awm-region-l">フロントオフィス</div>', { w: 476, h: 114, cls: 'awm-region hidden' }) +
      I('awi-fb-r1', 2, 158, '<div class="awm-region-l">ミドル &amp; バックオフィス</div>', { w: 476, h: 114, cls: 'awm-region hidden' }) +
      FB_R1.map(function (r, k) { return I('awi-fb-a' + k, FB_X(k), 52, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 104, h: 74, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      FB_R2.map(function (r, k) { return I('awi-fb-b' + k, FB_X(k), 186, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 104, h: 74, cls: 'awm-box ' + r[2] + ' hidden' }); }).join('') +
      I('awi-fb-dat', 2, 284, '<b>共有データ</b>：銘柄マスター · 価格 · ベンチマーク · 顧客・ファンドデータ', { w: 476, cls: 'awm-tag gray hidden' }) +
      I('awi-fb-tk', 2, 340, '', { w: 476, cls: 'awm-tag blue hidden' }) +
      I('awi-fb-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awi-fb-moral', 0, 404, 800, 'どの取引もフロント、ミドル、バックを通る。受け渡しのたびにデータが一致していなければならない'),
    steps: [
      { line: fb.at('h1', 'pm'), say: f('¥{0} mのファンドの運用担当者が、キタハマ・ロボティクスを<b>{1}株</b>買うと決めます。ファンドの約{2}%です。', num(FB_FUND / 1e6), num(FB_SH), FB_ADD), run: function (a) {
        a.text('awi-fb-side', hd('判断') + li('調査、ファンドのモデル、顧客の運用指図から生まれます。') +
          li('運用担当者は判断しますが、現金や株には触れません。それは他のチームとシステムが行います。'));
        fbStep(a, 'awi-fb-a0', 0, ['awi-fb-a0'], f('注文案：キタハマ・ロボティクスを{0}株買い、1株約¥2,500', num(FB_SH)));
      }, wait: 3800 },
      { line: fb.at('oms'), say: f('注文は<b>OMS</b>に入ります。出す前に<b>発注前コンプライアンス</b>がファンドのルールを確認します：{0}% + {1}% = {2}%、1社あたりの上限{3}%以内です。', FB_P0, FB_ADD, FB_P1, FB_LIMIT), run: function (a) {
        a.text('awi-fb-side', hd('発注前コンプライアンス') + li('ファンドの書類と法律のルール：1社あたり・業種あたりの上限、禁止銘柄リスト。') +
          li('違反すると注文は<b>止まり</b>、記録を残した例外承認が必要になります。'));
        fbStep(a, 'awi-fb-a0 awi-fb-a1', 1, ['awi-fb-a1'], f('確認：保有{0}% + {1}% = {2}% ≤ 上限{3}% · OK', FB_P0, FB_ADD, FB_P1, FB_LIMIT));
        a.send('awi-fb-a0', 'awi-fb-a1', '▶');
      }, wait: 4200 },
      { line: fb.at('ems'), say: f('トレーダーは<b>EMS</b>で証券会社に注文を送り、証券会社は{0}回に分けて買います。平均価格は<b>¥{1}</b>です。', FB_FILLS.length, num(FB_AVG)), run: function (a) {
        a.text('awi-fb-side', hd('執行') + FB_FILLS.map(function (r) { return li(f('{0}株 @ ¥{1}', num(r[0]), num(r[1]))); }).join('') +
          li('<b>最良執行</b>：会社は一番楽な方法ではなく、ファンドにとって最良の結果を目指さなければなりません。'));
        fbStep(a, 'awi-fb-a0 awi-fb-a1 awi-fb-a2', 2, ['awi-fb-a2'], f('{0}株約定 · 平均¥{1} · 金額¥{2}', num(FB_SH), num(FB_AVG), num(FB_VAL)));
        a.send('awi-fb-a1', 'awi-fb-a2', '▶');
      }, wait: 4200 },
      { line: fb.at('ems'), say: f('取引所で取引が成立しました。約定日が<b>T</b>です。手数料{0} bpを含め、ファンドの支払額は<b>¥{1}</b>です。', FB_COM_BP, num(FB_PAY)), run: function (a) {
        a.text('awi-fb-side', hd('約定日（T）') + li(f('金額 ¥{0}', num(FB_VAL))) + li(f('手数料 {0} bp = ¥{1}', FB_COM_BP, num(FB_COM))) +
          li(f('支払合計<b>¥{0}</b>', num(FB_PAY))));
        fbStep(a, FB_A.join(' '), 3, ['awi-fb-a3'], f('Tに約定 · 支払額¥{0}', num(FB_PAY)));
        a.send('awi-fb-a2', 'awi-fb-a3', '▶');
      }, wait: 4000 },
      { line: fb.at('h2', 'mat'), say: 'ここから<b>ミドルオフィス</b>の出番です。運用会社と証券会社がそれぞれ取引内容を送り、<b>照合</b>で一致を確認します。', run: function (a) {
        a.text('awi-fb-side', hd('照合') + li('株数、価格、手数料、決済日、口座がすべて同じでなければなりません。') +
          li('不一致は<b>ブレイク</b>です。決済前に直さないと、取引は決済できません。'));
        fbStep(a, FB_A.join(' ') + ' awi-fb-b3', 4, ['awi-fb-b3'], '自社：20,000株 @ ¥2,501 · 証券会社：20,000株 @ ¥2,501 · 一致');
      }, wait: 4000 },
      { line: fb.at('set'), say: '2営業日後（<b>T+2</b>、日本株のルール）、カストディアンが現金と株を同時に交換します。これが<b>DVP（資金と証券の同時決済）</b>です。', run: function (a) {
        a.text('awi-fb-side', hd('決済') + li('<b>DVP</b>：株と現金が同時に動くので、どちらかだけが何も受け取れない事態を防げます。') +
          li('カストディアンは運用会社とは別に、ファンドのために株を保管します。'));
        fbStep(a, FB_A.join(' ') + ' awi-fb-b3 awi-fb-b2', 5, ['awi-fb-b2'], f('T+2：¥{0}支払 · {1}株受取', num(FB_PAY), num(FB_SH)));
        a.send('awi-fb-b3', 'awi-fb-b2', '¥');
      }, wait: 4200 },
      { line: fb.at('acc', 'rec'), say: '会計は取引を2回記帳します。トレーダー向けにリアルタイムのポジションを持つ<b>IBOR</b>と、公式帳簿の<b>ABOR</b>です。毎日どちらもカストディアンと<b>照合（リコンサイル）</b>します。', run: function (a) {
        a.text('awi-fb-side', hd('2つの帳簿') + li('<b>IBOR</b>：投資帳簿。取引のたびに更新されます。') +
          li('<b>ABOR</b>：会計帳簿。基準価額に使います。') + li('<b>リコンサイル</b>：ポジションと現金がカストディアンの記録と一致しなければなりません。'));
        fbStep(a, FB_A.join(' ') + ' awi-fb-b3 awi-fb-b2 awi-fb-b1', 6, ['awi-fb-b1'], 'リコンサイル：自社20,000 = カストディアン20,000 · 現金も一致');
      }, wait: 4400 },
      { line: fb.at('nav', 'h3', 'dat'), say: '最後に基準価額とレポートが出ます。すべての段階の下に<b>共有データ</b>があります。銘柄マスターと価格ソースが1つでないと、システム同士が食い違います。', run: function (a) {
        a.text('awi-fb-side', hd('データがつなぎ役') + li('<b>銘柄マスター</b>：銘柄ごとに1つのレコード。コードや条件を持ちます。') +
          li('この一連の流れを1つのプラットフォームとして売るベンダーも多く、最適なシステムを組み合わせる会社もあります。'));
        fbStep(a, FB_BOX.join(' ') + ' awi-fb-dat', 7, ['awi-fb-b0'], f('ファンドはキタハマ・ロボティクスを{0}%保有 · 今夜基準価額を算出', FB_P1));
        a.send('awi-fb-b1', 'awi-fb-b0', '▶');
      }, wait: 4200 },
      { line: fb.at('jp'), say: '日本のオペレーションでは、注文を出すことを<b>発注</b>、取引の成立を<b>約定</b>、照合を<b>照合</b>、決済を<b>受渡</b>と呼びます。', run: function (a) {
        a.text('awi-fb-side', hd('日本語では') + li(jp('発注', 'hacchuu', 'order')) + li(jp('約定日', 'yakujou bi', 'trade date')) +
          li(jp('受渡日', 'ukewatashi bi', 'settlement date')) + li(jp('照合', 'shougou', 'matching')));
        fbStep(a, FB_BOX.join(' ') + ' awi-fb-dat awi-fb-moral', 7, [], '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Onboarding and suitability ======================= */
  /* Ms Aoi Mori (fictional), 45, wants to invest ¥20 m for retirement. Five answers, each scored 1-5. */
  var OB_Q = [['お金が必要になるまでの年数', '15年', 4], ['投資経験', '投資信託の保有経験あり', 3], ['ポートフォリオが20%下がったら', '保有して待つ', 3],
    ['収入の安定性', 'とても安定', 4], ['貯蓄のうち投資に回す割合', '約60%', 2]];
  var OB_BANDS = [['安定型', 5, 9], ['慎重型', 10, 13], ['バランス型', 14, 17], ['成長型', 18, 21], ['積極型', 22, 25]];
  var OB_MIX = [['株式', 50, 'purple'], ['債券', 40, 'blue'], ['現金', 10, 'gray']];
  var OB_AMT = 20000000;
  var OB_SCORE = sum(OB_Q.map(function (r) { return r[2]; }));
  var OB_BAND = OB_BANDS.map(function (b) { return OB_SCORE >= b[1] && OB_SCORE <= b[2]; }).indexOf(true);
  var obYen = function (p) { return OB_AMT * p / 100; };
  if (OB_SCORE !== 16 || OB_BAND !== 2 || sum(OB_MIX.map(function (r) { return r[1]; })) !== 100 || obYen(50) !== 10000000 || obYen(40) !== 8000000 || obYen(10) !== 2000000) throw new Error('onboarding: data');
  var ob = notes('onboarding', [
    ['h1', '# 顧客確認（KYC）'],
    ['id', '本人確認と住所確認'],
    ['aml', '資金の出所。制裁リストとPEPのスクリーニング'],
    ['b1', ''],
    ['h2', '# 顧客の状況を知る'],
    ['goal', '目標、投資期間、収入、その他の資産'],
    ['q', 'リスク質問票：5つの回答を1〜5で採点'],
    ['band', f('スコア{0} / 25：区分{1} / 5', OB_SCORE, OB_BAND + 1)],
    ['cap', '損失許容力：下落に耐えられるか？'],
    ['b2', ''],
    ['h3', '# 提案と記録'],
    ['mix', 'バランス型モデル：株式50% · 債券40% · 現金10%'],
    ['rec', '顧客に合う理由を書き残し、毎年見直す'],
    ['b3', ''],
    ['jp', '# 本人確認 · 適合性の原則 · リスク許容度']
  ]);
  var OB_R = ids('awi-ob-q', 5), OB_BD = ids('awi-ob-d', 5), OB_M = ids('awi-ob-m', 3);
  var OB_ALL = OB_R.concat(OB_BD, OB_M, ['awi-ob-kyc', 'awi-ob-cl', 'awi-ob-sc', 'awi-ob-cap', 'awi-ob-rec', 'awi-ob-side', 'awi-ob-moral']);
  var OB_QS = OB_R.join(' '), OB_BS = OB_BD.join(' '), OB_MS = OB_M.join(' ');
  var obRows = function (a, n) {
    range(5).forEach(function (k) {
      a.text('awi-ob-q' + k, '<span class="awi-ob-ql">' + OB_Q[k][0] + '</span><span class="awi-ob-qa">' + OB_Q[k][1] + '</span><b>' + (k < n ? OB_Q[k][2] : '') + '</b>');
    });
    a.text('awi-ob-sc', f('スコア {0} / 25', sum(OB_Q.slice(0, n).map(function (r) { return r[2]; }))));
  };
  S.push({
    level: 'mid', id: 'onboarding', title: '顧客の受け入れ：KYCとリスクプロファイル', pillar: 'プロセス', file: 'onboarding.md',
    tag: '助言の前に、顧客が<b>誰か</b>を確認し、<b>状況</b>を知り、<b>リスクプロファイル</b>を測り、それから提案して、なぜ合うのかを記録します。',
    code: ob.code,
    html:
      I('awi-ob-cl', 10, 26, '<b>森 葵さん</b> · 45歳 · 会社員 · 老後に向けて¥20 mを投資', { w: 470, cls: 'awm-tag purple hidden' }) +
      I('awi-ob-kyc', 10, 70, '', { w: 470, cls: 'card gray hidden' }) +
      OB_Q.map(function (r, k) { return I('awi-ob-q' + k, 10, 70 + k * 38, '', { w: 470, h: 32, cls: 'awi-ob-row hidden' }); }).join('') +
      I('awi-ob-sc', 330, 262, '', { w: 150, cls: 'awm-tag blue hidden' }) +
      OB_BANDS.map(function (b, k) { return I('awi-ob-d' + k, 10 + k * 95, 322, '<b>' + (k + 1) + '</b><small>' + b[0] + '</small><small>' + b[1] + '–' + b[2] + '</small>', { w: 90, h: 66, cls: 'awm-box gray hidden' }); }).join('') +
      OB_MIX.map(function (r, k) {
        return I('awi-ob-m' + k, 10 + k * 161, 322, '<small>' + r[0] + '</small><b>' + r[1] + '%</b><i>' + f('¥{0}', num(obYen(r[1]))) + '</i>', { w: 148, cls: 'awm-kpi ' + r[2] + ' hidden' });
      }).join('') +
      I('awi-ob-cap', 10, 262, '許容力の確認：生活費6か月分を現金で確保 · 借入なし · OK', { w: 310, cls: 'awm-tag green hidden' }) +
      I('awi-ob-rec', 10, 262, '適合性の記録を保存 · 次回見直しは12か月後', { w: 310, cls: 'awm-tag green hidden' }) +
      I('awi-ob-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awi-ob-moral', 0, 404, 800, '顧客を知り、リスクを測り、提案し、理由を書き残す'),
    steps: [
      { line: ob.at('h1', 'id', 'aml'), say: '新しい顧客が来ました。まずは<b>KYC</b>です。本人確認をし、お金の出所を尋ね、<b>制裁</b>リストと照合します。', run: function (a) {
        a.text('awi-ob-kyc', hd('KYCチェックリスト') + li('本人確認書類を確認', 'awm-ok') + li('住所を確認', 'awm-ok') +
          li('資金の出所：給与と相続', 'awm-ok') + li('制裁・PEPスクリーニング：該当なし', 'awm-ok'));
        a.text('awi-ob-side', hd('KYCの理由') + li('犯罪収益移転防止のため、口座開設前に法律で求められています。') +
          li('<b>PEP</b>：重要な公的地位にある人。追加の確認が必要です。'));
        paint(a, OB_ALL, 'awi-ob-cl awi-ob-kyc awi-ob-side');
      }, wait: 4000 },
      { line: ob.at('h2', 'goal'), say: '次に彼女の<b>状況</b>です。15年後に退職、安定した給与、住宅ローンは完済、その時まで使わない¥20 m。', run: function (a) {
        a.text('awi-ob-kyc', hd('ヒアリング') + li('目標：老後の追加収入') + li('投資期間：15年') + li('収入：安定。支出は月¥300,000') +
          li('その他の資産：自宅、企業年金'));
        a.text('awi-ob-side', hd('ヒアリング') + li('助言は、目の前のお金だけでなく全体像で決まります。') +
          li('期日のある目標は、ばくぜんとした願いを計画できるものに変えます。'));
        paint(a, OB_ALL, 'awi-ob-cl awi-ob-kyc awi-ob-side');
      }, wait: 4000 },
      { line: ob.at('q'), say: '次に<b>リスク質問票</b>です。各回答は1〜5点。投資期間が長いと高く、貯蓄の大半をリスクにさらすと低くなります。', run: function (a) {
        obRows(a, 0);
        a.text('awi-ob-side', hd('リスク質問票') + li('リスクを取る<b>意思</b>（許容度）と、それを制限する事実を測ります。') +
          li('良い質問は気持ちだけでなく、行動（「どうしますか？」）を尋ねます。'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-side');
      }, wait: 3800 },
      { line: ob.at('q', 'band'), say: f('5つの回答の合計は<b>25点中{0}点</b>です。', OB_SCORE), run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('スコア') + OB_Q.map(function (r) { return li(f('{0}: <b>{1}</b>', r[1], r[2])); }).join(''));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-sc awi-ob-side');
        a.flash('awi-ob-sc');
      }, wait: 3800 },
      { line: ob.at('band'), say: f('スコアは区分<b>{0}：{1}</b>（{2}–{3}）に入ります。各区分は1つのモデルポートフォリオに対応します。', OB_BAND + 1, OB_BANDS[OB_BAND][0], OB_BANDS[OB_BAND][1], OB_BANDS[OB_BAND][2]), run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('リスク区分') + li('安定型から積極型までの5区分。') +
          li('区分と対応するポートフォリオは会社が一元的に決めるので、アドバイザーの助言がそろいます。'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-sc ' + OB_BS + ' awi-ob-side');
        range(5).forEach(function (k) { tone(a, 'awi-ob-d' + k, k === OB_BAND ? 'blue' : 'gray'); });
        mark(a, OB_BD, ['awi-ob-d' + OB_BAND], 'awm-on');
      }, wait: 4000 },
      { line: ob.at('cap'), say: '意思だけでは足りません。アドバイザーは<b>損失許容力</b>を確認します。大きな下落に耐えられるか。2つが食い違えば、<b>低いほう</b>を使います。', run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('許容度 vs 許容力') + li('<b>許容度</b>：どれだけリスクを取りたいか。') +
          li('<b>許容力</b>：生活を変えずにどれだけの損失に耐えられるか。') +
          li('意欲的でも緊急資金のない投資家は、1つ下の区分にします。'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' ' + OB_BS + ' awi-ob-cap awi-ob-side');
        range(5).forEach(function (k) { tone(a, 'awi-ob-d' + k, k === OB_BAND ? 'blue' : 'gray'); });
        mark(a, OB_BD, ['awi-ob-d' + OB_BAND], 'awm-on');
      }, wait: 4200 },
      { line: ob.at('h3', 'mix'), say: f('区分3は<b>バランス型</b>モデルに対応します：株式ファンドに¥{0}、債券に¥{1}、現金に¥{2}。', num(obYen(50)), num(obYen(40)), num(obYen(10))), run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('モデルポートフォリオ') + OB_MIX.map(function (r) { return li(f('{0} {1}% = <b>¥{2}</b>', r[0], r[1], num(obYen(r[1])))); }).join('') +
          li('その後アドバイザーが、各部分のファンドを、多くの場合複数の運用会社から選びます。'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-cap ' + OB_MS + ' awi-ob-side');
        a.flash(OB_MS);
      }, wait: 4200 },
      { line: ob.at('rec'), say: '最後に、アドバイザーは助言が彼女に合う理由を<b>記録</b>し、見直しの予定を入れます。日本の<b>適合性の原則</b>は、助言が顧客の知識、経験、財産、目的に合うことを求めています。', run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('記録') + li('記録には、事実、プロファイル、商品、理由を残します。') +
          li('毎年、そして転職、出産、相続などのライフイベントの後に見直します。') +
          li('金融庁の<b>顧客本位の原則</b>は、顧客の利益を第一にするよう会社に求めています。'));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-rec ' + OB_MS + ' awi-ob-side');
      }, wait: 4400 },
      { line: ob.at('jp'), say: '日本語では、identity checksは<b>本人確認</b>、suitability principleは<b>適合性の原則</b>、risk toleranceは<b>リスク許容度</b>です。', run: function (a) {
        obRows(a, 5);
        a.text('awi-ob-side', hd('日本語では') + li(jp('本人確認', 'honnin kakunin', 'identity check')) + li(jp('適合性の原則', 'tekigousei no gensoku', 'suitability')) +
          li(jp('リスク許容度', 'risuku kyoyoudo', 'risk tolerance')) + li(jp('顧客本位', 'kokyaku honi', 'client first')));
        paint(a, OB_ALL, 'awi-ob-cl ' + OB_QS + ' awi-ob-rec ' + OB_MS + ' awi-ob-side awi-ob-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Performance and attribution ======================= */
  /* Sakuragi Balanced Fund vs its benchmark for one year. Weights in %, returns in bp. */
  var PA_SEG = [['株式', 'purple'], ['債券', 'blue']];
  var PA_WP = [70, 30], PA_WB = [60, 40], PA_RP = [1000, 200], PA_RB = [800, 300];
  var PA_FEE = 80;   /* bp a year */
  var paDot = function (w, r) { return (w[0] * r[0] + w[1] * r[1]) / 100; };
  var PA_P = paDot(PA_WP, PA_RP), PA_B = paDot(PA_WB, PA_RB), PA_X = PA_P - PA_B, PA_NET = PA_P - PA_FEE;
  var PA_AL = [0, 1].map(function (i) { return (PA_WP[i] - PA_WB[i]) * (PA_RB[i] - PA_B) / 100; });
  var PA_SE = [0, 1].map(function (i) { return PA_WB[i] * (PA_RP[i] - PA_RB[i]) / 100; });
  var PA_IN = [0, 1].map(function (i) { return (PA_WP[i] - PA_WB[i]) * (PA_RP[i] - PA_RB[i]) / 100; });
  var PA_E = [sum(PA_AL), sum(PA_SE), sum(PA_IN)];
  if (PA_P !== 760 || PA_B !== 600 || PA_X !== 160 || PA_NET !== 680 || PA_E[0] !== 50 || PA_E[1] !== 80 || PA_E[2] !== 30 || sum(PA_E) !== PA_X) throw new Error('perf-attribution: data');
  var pc = function (bp) { return (bp / 100).toFixed(1); };
  var pa = notes('perf-attribution', [
    ['h1', '# リターン vs ベンチマーク'],
    ['w', '配分：ファンドは株式70% / 債券30%、ベンチマークは60 / 40'],
    ['r', 'リターン：ファンドの株式10.0%、債券2.0%、ベンチマークは8.0%、3.0%'],
    ['x', f('ファンド{0}% − ベンチマーク{1}% = 超過{2}%', pc(PA_P), pc(PA_B), pc(PA_X))],
    ['net', f('手数料0.8%控除後：{0}%、つまり{1}%上回る', pc(PA_NET), pc(PA_NET - PA_B))],
    ['b1', ''],
    ['h2', '# 要因分析：1.6%はどこから来たか？'],
    ['al', '配分効果：ある資産を多めや少なめに持つこと'],
    ['se', '銘柄選択効果：資産の中でより良い銘柄を選ぶこと'],
    ['in', '複合効果：その両方が重なる部分'],
    ['b2', ''],
    ['h3', '# KPI'],
    ['k1', '時間加重収益率：運用者を評価する'],
    ['k2', '金額加重収益率：顧客が実際に得たもの'],
    ['k3', 'トラッキングエラーとインフォメーションレシオ'],
    ['b3', ''],
    ['jp', '# ベンチマーク · 超過収益 · 要因分析']
  ]);
  /* waterfall: benchmark, allocation, selection, interaction, fund; 18 px per 1% */
  var PA_PX = 0.18, PA_BASE = 384, PA_COLX = function (k) { return 20 + k * 92; };
  var PA_COLS = [['ベンチマーク', 0, PA_B, 'gray'], ['配分', PA_B, PA_E[0], 'amber'], ['銘柄選択', PA_B + PA_E[0], PA_E[1], 'green'],
    ['複合', PA_B + PA_E[0] + PA_E[1], PA_E[2], 'blue'], ['ファンド', 0, PA_P, 'purple']];
  var PA_C = ids('awi-pa-c', 5), PA_L = ids('awi-pa-l', 5), PA_T = ids('awi-pa-t', 2);
  var PA_ALL = PA_C.concat(PA_L, PA_T, ['awi-pa-k0', 'awi-pa-k1', 'awi-pa-k2', 'awi-pa-side', 'awi-pa-moral']);
  var paTable = function (ret) {
    return '<table><tr><th></th><th class="n">ファンド比率</th><th class="n">指数比率</th>' + (ret ? '<th class="n">ファンド収益</th><th class="n">指数収益</th>' : '') + '</tr>' +
      PA_SEG.map(function (s, i) {
        return '<tr><td>' + s[0] + '</td><td class="n">' + PA_WP[i] + '%</td><td class="n">' + PA_WB[i] + '%</td>' +
          (ret ? '<td class="n">' + pc(PA_RP[i]) + '%</td><td class="n">' + pc(PA_RB[i]) + '%</td>' : '') + '</tr>';
      }).join('') + '</table>';
  };
  var paCols = function (a, n) {
    range(5).forEach(function (k) {
      var c = PA_COLS[k], h = Math.max(6, Math.round(c[2] * PA_PX)), top = PA_BASE - Math.round((c[1] + c[2]) * PA_PX);
      a.css('awi-pa-c' + k, 'top', top + 'px');
      a.css('awi-pa-c' + k, 'height', h + 'px');
      a.text('awi-pa-l' + k, '<b>' + (k > 0 && k < 4 ? '+' : '') + pc(c[2]) + '%</b><small>' + c[0] + '</small>');
      a.css('awi-pa-l' + k, 'top', (top - 40) + 'px');
    });
    a.text('awi-pa-t1', hd('配分とリターン') + '<div class="awm-tbl">' + paTable(true) + '</div>');
    var on = PA_C.slice(0, n).concat(PA_L.slice(0, n), ['awi-pa-t1']);
    return on.join(' ');
  };
  var paKpi = function (a) {
    a.text('awi-pa-k0', '<small>ファンド</small><b>' + pc(PA_P) + '%</b><i>手数料控除前</i>');
    a.text('awi-pa-k1', '<small>ベンチマーク</small><b>' + pc(PA_B) + '%</b><i>60 / 40の指数ミックス</i>');
    a.text('awi-pa-k2', '<small>超過収益</small><b>+' + pc(PA_X) + '%</b><i>' + f('{0} − {1}', pc(PA_P), pc(PA_B)) + '</i>');
  };
  S.push({
    level: 'mid', id: 'perf-attribution', title: '運用成果の測定：ベンチマークと要因分析', pillar: 'KPIs', file: 'performance.md',
    tag: 'リターンは単独ではあまり意味がありません。<b>ベンチマーク</b>と比べ、<b>要因分析</b>で、運用者が配分で勝ったのか銘柄選択で勝ったのかを見ます。',
    code: pa.code,
    html:
      I('awi-pa-t0', 10, 26, '', { w: 300, cls: 'card blue hidden' }) +
      I('awi-pa-t1', 10, 26, '', { w: 470, cls: 'card blue hidden' }) +
      I('awi-pa-k0', 10, 150, '', { w: 148, cls: 'awm-kpi purple hidden' }) +
      I('awi-pa-k1', 171, 150, '', { w: 148, cls: 'awm-kpi gray hidden' }) +
      I('awi-pa-k2', 332, 150, '', { w: 148, cls: 'awm-kpi green hidden' }) +
      PA_COLS.map(function (c, k) {
        return I('awi-pa-c' + k, PA_COLX(k), 300, '', { w: 70, h: 20, cls: 'awm-bar awi-pa-col ' + c[3] + ' hidden' }) +
          I('awi-pa-l' + k, PA_COLX(k) - 10, 260, '', { w: 90, cls: 'awi-pa-lab hidden' });
      }).join('') +
      I('awi-pa-side', 506, 30, '', { w: 274, cls: 'card gray awm-side hidden' }) +
      moral('awi-pa-moral', 0, 404, 800, '運用者はベンチマークと手数料控除後で比べ、差がどこから来たかを知る'),
    steps: [
      { line: pa.at('h1', 'w'), say: 'ファンドの<b>ベンチマーク</b>は株式指数と債券指数の60 / 40です。運用者は代わりに<b>70 / 30</b>を選びました。', run: function (a) {
        a.text('awi-pa-t0', hd('配分') + '<div class="awm-tbl">' + paTable(false) + '</div>');
        a.text('awi-pa-side', hd('ベンチマーク') + li('ファンドを比べる指数で、事前に決めておきます。') +
          li('ベンチマークから離れることが運用者の<b>アクティブな賭け</b>です。ここでは株式を多めに。'));
        paint(a, PA_ALL, 'awi-pa-t0 awi-pa-side');
      }, wait: 3800 },
      { line: pa.at('r'), say: 'この1年、株式は好調で債券はそれほどでもありませんでした。ファンドの株式は指数に勝ち、債券は負けました。', run: function (a) {
        a.text('awi-pa-t1', hd('配分とリターン') + '<div class="awm-tbl">' + paTable(true) + '</div>');
        a.text('awi-pa-side', hd('資産ごとのリターン') + li('株式：ファンド10.0% vs 指数8.0%。') + li('債券：ファンド2.0% vs 指数3.0%。'));
        paint(a, PA_ALL, 'awi-pa-t1 awi-pa-side');
      }, wait: 3800 },
      { line: pa.at('x'), say: f('加重すると、ファンドは<b>{0}%</b>、ベンチマークは<b>{1}%</b>。超過収益は<b>{2}%</b>です。', pc(PA_P), pc(PA_B), pc(PA_X)), run: function (a) {
        paKpi(a);
        a.text('awi-pa-side', hd('加重リターン') + li('ファンド：70% × 10.0 + 30% × 2.0 = <b>7.6%</b>') + li('ベンチマーク：60% × 8.0 + 40% × 3.0 = <b>6.0%</b>'));
        paint(a, PA_ALL, 'awi-pa-t1 awi-pa-k0 awi-pa-k1 awi-pa-k2 awi-pa-side');
        a.flash('awi-pa-k2');
      }, wait: 4000 },
      { line: pa.at('net'), say: f('顧客が受け取るのは<b>手数料控除後</b>のリターンです。0.8%の手数料を引くとファンドは{0}%で、まだ{1}%上回ります。手数料控除後にベンチマークに勝てないアクティブファンドも多くあります。', pc(PA_NET), pc(PA_NET - PA_B)), run: function (a) {
        paKpi(a);
        a.text('awi-pa-side', hd('グロス vs ネット') + li(f('グロス{0}% − 手数料0.8% = <b>ネット{1}%</b>', pc(PA_P), pc(PA_NET))) +
          li('レポートがどちらを示しているか、必ず確認しましょう。'));
        paint(a, PA_ALL, 'awi-pa-t1 awi-pa-k0 awi-pa-k1 awi-pa-k2 awi-pa-side');
      }, wait: 4000 },
      { line: pa.at('h2', 'al'), say: f('<b>配分効果</b>：ベンチマーク全体の6.0%を上回った株式を多めに、下回った債券を少なめに持ちました。効果は<b>+{0}%</b>です。', pc(PA_E[0])), run: function (a) {
        var on = paCols(a, 2);
        a.text('awi-pa-side', hd('配分効果') + li('（ファンド比率 − ベンチマーク比率）×（資産の指数リターン − ベンチマーク全体のリターン）') +
          li(f('株式 +10% × (8.0 − 6.0) = +{0}', pc(PA_AL[0]))) + li(f('債券 −10% × (3.0 − 6.0) = +{0}', pc(PA_AL[1]))));
        paint(a, PA_ALL, on + ' awi-pa-side');
      }, wait: 4400 },
      { line: pa.at('se'), say: f('<b>銘柄選択効果</b>：各資産の中で、運用者の選んだ銘柄は指数に勝ったか？株式は良く、債券は弱く、合計<b>+{0}%</b>です。', pc(PA_E[1])), run: function (a) {
        var on = paCols(a, 3);
        a.text('awi-pa-side', hd('銘柄選択効果') + li('ベンチマーク比率 ×（ファンドの資産リターン − 指数リターン）') +
          li(f('株式 60% × (10.0 − 8.0) = +{0}', pc(PA_SE[0]))) + li(f('債券 40% × (2.0 − 3.0) = {0}', pc(PA_SE[1]))));
        paint(a, PA_ALL, on + ' awi-pa-side');
      }, wait: 4400 },
      { line: pa.at('in'), say: f('<b>複合効果</b>は重なりの部分です。選択がうまくいった資産を多めに持ったことで<b>+{0}%</b>。3つを足すとちょうど{1}%になります。', pc(PA_E[2]), pc(PA_X)), run: function (a) {
        var on = paCols(a, 5);
        a.text('awi-pa-side', hd('合計が一致') + li(f('{0} + {1} + {2} = <b>{3}%</b>', pc(PA_E[0]), pc(PA_E[1]), pc(PA_E[2]), pc(PA_X))) +
          li('これが<b>ブリンソン</b>法で、バランスファンドの結果を説明する標準的な方法です。'));
        paint(a, PA_ALL, on + ' awi-pa-side');
        a.flash('awi-pa-c4');
      }, wait: 4400 },
      { line: pa.at('h3', 'k1', 'k2', 'k3'), say: '成果のKPI：<b>時間加重</b>収益率は顧客の入出金の影響を除くので運用者の評価に使い、<b>金額加重</b>収益率は1人の顧客が実際に得たものを示します。', run: function (a) {
        var on = paCols(a, 5);
        a.text('awi-pa-side', hd('その他のKPI') + li('<b>トラッキングエラー</b>：ファンドのリターンがベンチマークからどれだけぶれるか。') +
          li('<b>インフォメーションレシオ</b>：超過収益 ÷ トラッキングエラー。高いほど良い。'));
        paint(a, PA_ALL, on + ' awi-pa-side');
      }, wait: 4400 },
      { line: pa.at('jp'), say: '日本のレポートでは、benchmarkは<b>ベンチマーク</b>、excess returnは<b>超過収益</b>、attributionは<b>要因分析</b>です。', run: function (a) {
        var on = paCols(a, 5);
        a.text('awi-pa-side', hd('日本語では') + li(jp('ベンチマーク', 'benchimaaku', 'benchmark')) + li(jp('超過収益', 'chouka shuueki', 'excess return')) +
          li(jp('要因分析', 'youin bunseki', 'attribution')) + li(jp('運用報告書', 'unyou houkokusho', 'fund report')));
        paint(a, PA_ALL, on + ' awi-pa-side awi-pa-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'front-to-back': {
      facts: [['OMS', '注文管理システム：注文、ポジション、発注前コンプライアンス'], ['EMS', '執行管理システム：証券会社や市場へ注文を回す'],
        ['T+2', '約定日の2営業日後に決済'], ['DVP', '資金と証券の同時決済：証券と現金が同時に動く'],
        ['IBOR / ABOR', '投資帳簿（リアルタイム、トレーダー向け）vs 会計帳簿（公式、基準価額用）'], ['銘柄マスター', 'すべての銘柄に対する唯一の参照レコード']],
      pitfalls: ['2つのシステムに2つの銘柄マスター：同じ債券に2つの価格がつき、基準価額が狂う。', 'リコンサイルのブレイクを何日も放置する：小さなブレイクが本当の損失を隠す。',
        '発注前コンプライアンスの例外承認を日常扱いする：例外にはすべて理由と2人目の承認者が必要。'],
      uses: ['新しいファンドプラットフォームの目標アーキテクチャを描く。', '決済できなかった取引の根本原因を探す。', 'OMSの入れ替えの要件を書く。'],
      interview: [{ q: '運用会社での取引のライフサイクルを説明してください。', a: '運用担当者の判断、発注前コンプライアンスつきのOMSへの注文、EMSと証券会社による執行、照合と確認、カストディアンでのDVP決済、IBORとABORへの記帳、日々のリコンサイル、そして基準価額とレポートです。' },
        { q: 'IBORとABORの両方を持つのはなぜですか？', a: 'トレーダーは未決済の取引も含め、日中のリアルタイムのポジションが必要です。ABORは管理された日次の記録で、公式の基準価額と会計に使います。' }]
    },
    'onboarding': {
      facts: [['KYC', '顧客確認：本人、住所、資金の出所'], ['PEP', '重要な公的地位にある人：強化された確認が必要'],
        ['リスク許容度', '顧客がどれだけリスクを取りたいか'], ['損失許容力', '顧客がどれだけの損失に耐えられるか'],
        ['モデルポートフォリオ', 'リスク区分ごとに決めた標準の資産配分'], ['適合性の原則', '日本の金融法制における適合性の原則']],
      pitfalls: ['望むプロファイルになるまで顧客に質問票を答え直させる。', '許容力を無視する：意欲的でも緊急資金のない投資家は成長型の顧客ではない。',
        'プロファイルを見直さない：仕事、子ども、年齢で状況は変わる。'],
      uses: ['デジタルの口座開設の流れを設計する。', '区分とモデルポートフォリオを持つリスクプロファイリングエンジンを作る。', '適合性の記録が欠けた助言ファイルを監査する。'],
      interview: [{ q: 'リスク許容度と損失許容力の違いは何ですか？', a: '許容度は値動きを受け入れる意思、許容力は損害なしに損失を吸収できる経済的な力です。良い助言は2つのうち低いほうを使います。' },
        { q: '適合性の記録には何が必要ですか？', a: '顧客の事実と目標、リスクプロファイル、提案、それがその顧客に合う理由、そして次回見直しの日付です。' }]
    },
    'perf-attribution': {
      facts: [['ベンチマーク', 'ファンドを比べる基準となる指数'], ['超過収益', 'ファンドのリターン − ベンチマークのリターン'], ['配分効果', '資産を多めや少なめに持つことによる収益'],
        ['銘柄選択効果', '資産の中でより良い銘柄を選ぶことによる収益'], ['TWR', '時間加重収益率。顧客の資金フローの影響を受けない'], ['インフォメーションレシオ', '超過収益 ÷ トラッキングエラー']],
      pitfalls: ['間違ったベンチマークと比べる。たとえば世界株ファンドを日本の指数と比べる。', 'ネットのリターンを得る顧客にグロスのリターンを見せる。',
        '1年で運用者を評価する：短い期間では運が大部分を占める。'],
      uses: ['顧客への月次運用レポート。', '投資委員会での各ファンドの評価。', 'ウェルスマネジメント会社が採用リストに残す外部運用会社の選定。'],
      interview: [{ q: 'ファンドがベンチマークを1.6%上回りました。どこから来たかをどう説明しますか？', a: 'ブリンソンの要因分析で、超過収益を配分効果（ベンチマークと違う比率）、銘柄選択効果（各資産内のより良い銘柄）、複合効果に分けます。ここでは0.5 + 0.8 + 0.3です。' },
        { q: '金額加重収益率はいつ使いますか？', a: '顧客自身の入金・出金のタイミングを含めて、実際にいくら得たかを示すときです。運用者を評価するには時間加重を使います。' }]
    }
  });
})();
