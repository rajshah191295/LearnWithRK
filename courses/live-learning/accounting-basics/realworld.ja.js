/* Accounting & Finance for Non-finance People track: Real-world lessons (level 'pro'):
 * a business case with NPV and a ringi, reading a Japanese earnings summary (kessan tanshin),
 * and a team's budget season.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with taccounting- (CSS: core.css shared pieces + realworld.css).
 * People, companies and figures are fictional examples. General education, not financial, tax or
 * investment advice; for rules and filings, check the official source. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var keys = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      paint: function (a, shown) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); }
    };
    return st;
  };
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };
  var list = function (pre, n, from) { var o = []; for (var i = from || 0; i < n; i++) o.push(pre + i); return o.join(' '); };

  var S = [];

  /* ======================= 1. Making a Business Case ======================= */
  (function () {
    var st = stage('taccounting-p1-');
    var INV = 30, CF = 8, YEARS = 5, RATE = 0.06, CF_LOW = 6.5;
    var pv = function (c, t) { return c / Math.pow(1 + RATE, t); };
    var PV = []; for (var t = 1; t <= YEARS; t++) PV.push(pv(CF, t));
    var SUMPV = PV.reduce(function (s, v) { return s + v; }, 0), NPV = SUMPV - INV;
    var NPV_LOW = PV.reduce(function (s, v) { return s + v; }, 0) * CF_LOW / CF - INV;
    var PAYBACK = INV / CF;
    if (SUMPV.toFixed(2) !== '33.70' || NPV.toFixed(2) !== '3.70' || NPV_LOW.toFixed(2) !== '-2.62' || PAYBACK !== 3.75 || PV[4].toFixed(2) !== '5.98') throw new Error('business-case: data drifted');
    var N = notes('business-case', [
      ['t', '# 事業計画（ビジネスケース）を作る'],
      ['t2', 'Hoshi CoffeeのチームリーダーAoi Mori：2号店を出すべき？'],
      ['', ''],
      ['c', '# キャッシュ・フロー（単位：百万円）'],
      ['c1', '- 0年目：30を投資（内装、機械、保証金）'],
      ['c2', '- 1〜5年目：毎年の正味入金 8'],
      ['', ''],
      ['p', '# 回収期間'],
      ['p1', '- 30 ÷ 8 = 3.75年（タイミングを無視）'],
      ['', ''],
      ['n', '# 6%での正味現在価値'],
      ['n1', '- t年目の8は、今の 8 ÷ 1.06^t の価値'],
      ['n2', '- 合計 33.70 − 30 = NPV +3.70'],
      ['', ''],
      ['s', '# 感応度'],
      ['s1', '- 入金が年6.5なら → NPV −2.62'],
      ['', ''],
      ['r', '# 承認を得る'],
      ['r1', '- 1枚に：課題、数字、リスク、お願い'],
      ['r2', '- 稟議：承認者が順に確認して押印する'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 現金、タイミング、リスクで判断する']
    ]);
    var X0 = 30, DX = 72, BW = 46, YB = 186, K = 5;
    var cx = function (i) { return X0 + i * DX + (DX - BW) / 2; };
    var html = st.I('base', X0, YB, '', { w: DX * 6, cls: 'taccounting-base' }) +
      st.I('b0', cx(0), YB, '<span class="taccounting-inbar">−30.0</span>', { w: BW, h: INV * K, cls: 'taccounting-bar red' });
    for (var i = 0; i <= YEARS; i++) html += st.I('y' + i, X0 + i * DX, i ? YB + 6 : YB + INV * K + 6, T('{n}年目', { n: i }), { w: DX, cls: 'taccounting-lbl' });
    for (var j = 1; j <= YEARS; j++) {
      html += st.I('b' + j, cx(j), YB - CF * K, '', { w: BW, h: CF * K, cls: 'taccounting-bar green' }) +
        st.I('p' + j, cx(j) + 6, YB - PV[j - 1] * K, '', { w: BW - 12, h: PV[j - 1] * K, cls: 'taccounting-bar purple' }) +
        st.I('v' + j, X0 + j * DX, YB - CF * K - 19, '+8.0', { w: DX, cls: 'taccounting-val' }) +
        st.I('pv' + j, X0 + j * DX, YB - CF * K - 19, PV[j - 1].toFixed(2), { w: DX, cls: 'taccounting-val taccounting-pvv' });
    }
    html += st.I('pay', X0 + DX, 250, '<span class="taccounting-tag amber">回収期間 3.75年</span>', { w: DX * 5, cls: 'taccounting-chips' }) +
      st.I('rate', X0 + DX, 250, '<span class="taccounting-tag purple">6%での現在価値：5年目の¥8.0M = 今の¥5.98M</span>', { w: DX * 5, cls: 'taccounting-chips' }) +
      st.I('ask', 474, 14, '<div class="hd">提案：2号店</div>' +
        '<div class="taccounting-ln"><span>投資額（0年目）</span><b>¥30.0M</b></div>' +
        '<div class="taccounting-ln"><span>正味入金（1〜5年目）</span><b>毎年¥8.0M</b></div>' +
        '<div class="taccounting-ln"><span>ハードルレート</span><b>6%</b></div>', { w: 310, cls: 'card blue' }) +
      st.I('npv', 474, 150, '<div class="hd">正味現在価値（NPV）</div>' +
        '<div class="taccounting-ln"><span>入金の現在価値</span><b>¥33.70M</b></div>' +
        '<div class="taccounting-ln"><span>NPV = −30.00 + 33.70</span><b class="taccounting-pos">+¥3.70M</b></div>', { w: 310, cls: 'card green' }) +
      st.I('sens', 474, 262, '<div class="hd">売上が弱かったら？</div>' +
        '<div class="taccounting-ln"><span>入金が年¥6.5M</span><b class="taccounting-neg">NPV −¥2.62M</b></div>', { w: 310, cls: 'card red' }) +
      st.I('one', 474, 150, '<div class="hd">1枚の提案書</div><div class="taccounting-chips">' +
        '<span class="chip blue">課題</span><span class="chip green">数字</span><span class="chip red">リスク</span><span class="chip amber">お願い＋期限</span></div>' +
        '<div class="taccounting-note" style="margin-top:6px">リスク：売上予測、家賃の上昇、バリスタの採用。</div>', { w: 310, cls: 'card purple' }) +
      st.I('ringi', 474, 150, '<div class="hd">稟議の回付ルート</div><div class="taccounting-stamps">' +
        '<span id="taccounting-p1-s0">Aoi</span><span id="taccounting-p1-s1">課長</span><span id="taccounting-p1-s2">部長</span><span id="taccounting-p1-s3">CFO</span></div>', { w: 310, cls: 'card amber' }) +
      st.moral('現金、タイミング、リスクで判断する：回収期間、NPV、感応度分析');
    var BARS = 'base b0 ' + list('y', 6) + ' ' + list('b', 6, 1);
    var stamps = function (a, on) {
      for (var k = 0; k < 4; k++) {
        var id = 'taccounting-p1-s' + k;
        if (!on) a.rm(id, 'taccounting-on');
        else (function (idk, d) { a.later(d, function () { a.add(idk, 'taccounting-on'); }); })(id, 350 * k);
      }
    };
    S.push({
      level: 'pro', id: 'business-case', title: '事業計画（ビジネスケース）を作る', pillar: '投資', file: 'business-case.md',
      tag: 'アイデアを、上司が承認できる数字に変えます：<b>キャッシュ・フロー</b>、<b>回収期間</b>、<b>NPV</b>、<b>感応度</b>分析、そして稟議。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'c', 'c1'), say: 'Hoshi CoffeeのチームリーダーAoiが2号店を提案します。0年目：開店に<b>¥30M</b>かかります。', run: function (a) {
          st.paint(a, 'base b0 y0 ask'); stamps(a, false);
        }, wait: 3400 },
        { line: N.at('c2'), say: '家賃、人件費、豆代を払った後で、5年間、毎年<b>¥8M</b>の正味入金を見込んでいます。', run: function (a) {
          st.paint(a, BARS + ' ' + list('v', 6, 1) + ' ask'); stamps(a, false);
        }, wait: 3400 },
        { line: N.at('p', 'p1'), say: '<b>回収期間</b>：¥30M ÷ ¥8M = 3.75年。説明しやすいですが、タイミングも回収後の現金も無視しています。', run: function (a) {
          st.paint(a, BARS + ' ' + list('v', 6, 1) + ' ask pay'); stamps(a, false);
        }, wait: 3800 },
        { line: N.at('n', 'n1'), say: '後のお金は今のお金より価値が低い。Hoshiの<b>ハードルレート6%</b>では、5年目の¥8Mは今の¥5.98Mの価値しかありません。', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate'); stamps(a, false);
        }, wait: 4000 },
        { line: N.at('n2'), say: '現在価値を足すと¥33.70M。<b>NPV</b> = −¥30M + ¥33.70M = <b>+¥3.70M</b>。プラスなので、6%のハードルを超えます。', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate npv'); stamps(a, false); a.flash(st.id('npv'));
        }, wait: 4000 },
        { line: N.at('s', 's1'), say: '次に主な前提を試します：年<b>¥6.5M</b>だとNPVは<b>−¥2.62M</b>。判断は売上予測にかかっています。', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate npv sens'); stamps(a, false); a.flash(st.id('sens'));
        }, wait: 4000 },
        { line: N.at('r', 'r1'), say: 'Aoiは<b>1枚</b>にまとめます：課題、数字、リスク、お願い。実際の売上を6か月後に見直すことも提案します。', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate one'); stamps(a, false);
        }, wait: 3800 },
        { line: N.at('r2'), say: '日本の多くの会社では、提案は<b>稟議</b>として回ります。承認者が順に内容を確認し、押印していきます。', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask rate ringi'); stamps(a, true);
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: '良い提案は<b>現金、タイミング、リスク</b>を示します。承認者は、完璧な予測より正直な悲観ケースを信頼します。', run: function (a) {
          st.paint(a, BARS + ' ' + list('p', 6, 1) + ' ' + list('pv', 6, 1) + ' ask ringi moral'); stamps(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Reading a Japanese Earnings Summary ======================= */
  (function () {
    var st = stage('taccounting-p2-');
    /* ¥ millions, April–December cumulative; prior year in brackets */
    var R = [['sales', '売上高', 46200, 42000], ['op', '営業利益', 3600, 3000], ['ord', '経常利益', 3700, 3200], ['np', '親会社株主に帰属する当期純利益', 2400, 2000]];
    var FC = { sales: 62000, op: 4500 };
    var yoy = function (r) { return (Math.round((r[2] - r[3]) / r[3] * 1000) / 10).toFixed(1); };
    var Y = R.map(yoy);
    var M0 = (R[1][3] / R[0][3] * 100).toFixed(1), M1 = (R[1][2] / R[0][2] * 100).toFixed(1);
    var PS = (R[0][2] / FC.sales * 100).toFixed(1), PO = (R[1][2] / FC.op * 100).toFixed(1);
    if (Y.join(' ') !== '10.0 20.0 15.6 20.0' || M0 !== '7.1' || M1 !== '7.8' || PS !== '74.5' || PO !== '80.0') throw new Error('kessan-tanshin: data drifted');
    var fmt = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var N = notes('kessan-tanshin', [
      ['t', '# 日本の決算短信を読む'],
      ['t2', 'Sakura Foods（架空）、第3四半期、単位：百万円'],
      ['', ''],
      ['w', '# どんなものか'],
      ['w1', '- 決算短信：決算の要約'],
      ['w2', '- 上場企業がTDnet（東証）に掲載'],
      ['w3', '- 決算期は3月末。第3四半期 = 4月〜12月'],
      ['', ''],
      ['y', '# 前年同期比'],
      ['y1', '- 売上高 46,200（+10.0%）'],
      ['y2', '- 営業利益 3,600（+20.0%）'],
      ['y3', '- 営業利益率 7.1% → 7.8%'],
      ['', ''],
      ['f', '# 通期業績予想'],
      ['f1', '- 売上高 62,000 · 営業利益 4,500'],
      ['f2', '- 進捗率：74.5%と80.0%'],
      ['f3', '- 季節性と予想の修正に注意'],
      ['', ''],
      ['e', '# さらに深く'],
      ['e1', '- 有価証券報告書はEDINETで'],
      ['e2', '- IFRSの会社には経常利益がない'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 前年比、利益率、進捗率、そして現金']
    ]);
    var html = st.I('doc', 20, 12, '<div class="hd">Sakura Foods株式会社（架空）</div><div class="taccounting-q">第3四半期決算短信 · 日本基準 · 連結 · 単位：百万円</div>', { w: 440, cls: 'card gray' }) +
      st.I('per', 20, 84, '<span class="taccounting-tag blue">4月〜12月（9か月）· 決算期末は3月31日</span>', { w: 440, cls: 'taccounting-chips' }) +
      st.I('th', 20, 116, '<div class="taccounting-p2-row taccounting-p2-th"><span></span><span>4〜12月</span><span>前年比</span></div>', { w: 440 });
    R.forEach(function (r, i) {
      html += st.I('r' + i, 20, 138 + i * 40, '<div class="taccounting-p2-row"><span>' + r[1] + '</span><b>' + fmt(r[2]) + '</b><span class="taccounting-tag green">+' + Y[i] + '%</span></div>', { w: 440 });
    });
    html += st.I('fc', 20, 304, '<div class="hd">通期業績予想</div>' +
        '<div class="taccounting-ln"><span>売上高</span><b>62,000</b></div>' +
        '<div class="taccounting-ln"><span>営業利益</span><b>4,500</b></div>', { w: 440, cls: 'card purple' }) +
      st.I('mg', 480, 12, '<div class="hd">営業利益率</div><div class="taccounting-big">7.1% → 7.8%</div><div class="taccounting-q">利益は売上の2倍の速さで伸びた</div>', { w: 300, cls: 'card green' }) +
      st.I('pr', 480, 120, '<div class="hd">予想に対する進捗</div>' +
        '<div class="taccounting-prog"><span>売上高</span><i><em style="width:74.5%"></em><u></u></i><b>74.5%</b></div>' +
        '<div class="taccounting-prog"><span>営業利益</span><i><em style="width:80%"></em><u></u></i><b>80.0%</b></div>' +
        '<div class="taccounting-q">目印 = 75%、1年の4分の3</div>', { w: 300, cls: 'card amber' }) +
      st.I('cau', 480, 250, '<div class="hd">結論を出す前に</div><div class="taccounting-note">第4四半期は季節的に強い？弱い？予想は<b>修正</b>された？</div>', { w: 300, cls: 'card red' }) +
      st.I('src', 480, 250, '<div class="hd">さらに深く</div><div class="taccounting-note">年次の有価証券報告書は<b>EDINET</b>で。IFRSの会社には経常利益がありません。</div>', { w: 300, cls: 'card blue' }) +
      st.moral('前年比、利益率、予想に対する進捗を読み、それから現金を確かめる');
    var TB = 'doc per th ' + list('r', 1);
    S.push({
      level: 'pro', id: 'kessan-tanshin', title: '日本の決算短信を読む', pillar: '日本市場', file: 'kessan-tanshin.md',
      tag: '<b>決算短信</b>を5分で：前年同期比、利益率、そして<b>予想に対する進捗</b>。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'w', 'w1', 'w2'), say: '日本の上場企業は、決算の要約である<b>決算短信</b>を証券取引所のTDnetで公表します。これは架空の例です。', run: function (a) {
          st.paint(a, 'doc');
        }, wait: 3800 },
        { line: N.at('w3'), say: 'Sakura Foodsの決算期末は、多くの日本企業と同じく<b>3月</b>。第3四半期の数字は4月から12月までの累計です。', run: function (a) {
          st.paint(a, 'doc per');
        }, wait: 3600 },
        { line: N.at('y', 'y1'), say: '売上高：¥46,200M、前年同期比（YoY）<b>+10.0%</b>。前年の同じ9か月と比べています。', run: function (a) {
          st.paint(a, TB);
        }, wait: 3400 },
        { line: N.at('y2', 'y3'), say: '営業利益は売上の2倍の<b>20.0%</b>増。営業利益率は7.1%から7.8%に上がりました。経常利益と親会社株主に帰属する当期純利益が続きます。', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg'); a.flash(st.id('mg'));
        }, wait: 4400 },
        { line: N.at('f', 'f1'), say: '短信には会社自身の<b>通期業績予想</b>も載っています：売上高¥62,000M、営業利益¥4,500M。', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc');
        }, wait: 3800 },
        { line: N.at('f2'), say: '<b>進捗率</b>：営業利益 3,600 ÷ 4,500 = 3四半期で<b>80.0%</b>。単純な75%のペースより先行しています。売上高は74.5%。', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr'); a.flash(st.id('pr'));
        }, wait: 4200 },
        { line: N.at('f3'), say: '注意：多くの事業には<b>季節性</b>があり、第4四半期は強いことも弱いこともあります。予想が修正されたか、その理由も確かめましょう。', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr cau');
        }, wait: 3800 },
        { line: N.at('e', 'e1', 'e2'), say: 'キャッシュ・フローを含む全体像は、EDINETの年次の<b>有価証券報告書</b>で読みます。IFRSの会社には経常利益がありません。', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr src');
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: '短信を5分で：<b>前年比</b>、<b>利益率</b>、予想に対する<b>進捗</b>、そして現金。判断の前には正式な開示書類を確かめましょう。', run: function (a) {
          st.paint(a, 'doc per th ' + list('r', 4) + ' mg fc pr moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. Your Team's Budget Season ======================= */
  (function () {
    var st = stage('taccounting-p3-');
    var HEAD = 6, LOADED = 9.0, MONTH = 0.6, BONUS = 0.9; /* per person: 12 × 0.6 + 2 × 0.9 = 9.0 (example) */
    var CAT = [['ppl', '人件費', 54.0, 'blue'], ['con', '外注費', 6.5, 'purple'], ['tool', 'ツール', 6.0, 'green'], ['trav', '出張', 2.0, 'amber'], ['trn', '研修', 1.5, 'gray']];
    var TOTAL = CAT.reduce(function (s, c) { return s + c[2]; }, 0), TARGET = TOTAL * 0.9;
    var HIRE_FULL = 12 * MONTH + 2 * BONUS, HIRE_OCT = 6 * MONTH, CUT_A = HIRE_FULL - HIRE_OCT, CUT_B = 1.6;
    var AFTER = { ppl: 54.0 - CUT_A, con: 6.5 - CUT_B, tool: 6.0, trav: 2.0, trn: 1.5 };
    /* monthly people cost, April..March: 5 people, 6th from October; bonuses in June and December for the 5 */
    var MONTHS = ['4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月'];
    var PH = MONTHS.map(function (m, i) { return (i < 6 ? 5 : 6) * MONTH + (i === 2 || i === 8 ? 5 * BONUS : 0); });
    var PHSUM = PH.reduce(function (s, v) { return s + v; }, 0);
    var afterTotal = Object.keys(AFTER).reduce(function (s, k) { return s + AFTER[k]; }, 0);
    if (!near(HEAD * LOADED, 54) || !near(HIRE_FULL, LOADED) || !near(TOTAL, 70) || !near(TARGET, 63) || !near(CUT_A, 5.4) || !near(afterTotal, 63) || !near(PHSUM, AFTER.ppl) || !near(PH[8], 8.1)) throw new Error('team-budget: data drifted');
    var N = notes('team-budget', [
      ['t', '# チームの予算シーズン'],
      ['t2', 'Kaze Systems（架空）のRen Ito、会計年度は4月〜3月'],
      ['', ''],
      ['d', '# 予算案：¥70.0M'],
      ['d1', '- 人件費 54.0 = 6 × 9.0 フルコスト（例）'],
      ['d2', '- 外注 6.5 · ツール 6.0 · 出張 2.0 · 研修 1.5'],
      ['', ''],
      ['g', '# 目標：−10% = ¥63.0M'],
      ['g1', '- 案A：6人目の採用を10月から：−5.4'],
      ['g2', '- 案B：外注の時間を減らす：−1.6'],
      ['g3', '- 不採用：研修をすべて削る（スキル、士気）'],
      ['', ''],
      ['p', '# 月別に配分する'],
      ['p1', '- 人件費は月¥3.0M、10月から¥3.6M'],
      ['p2', '- 賞与月：6月と12月（例）'],
      ['', ''],
      ['r', '# レビュー'],
      ['r1', '- 合計だけでなくトレードオフを示す'],
      ['r2', '- 毎月、実績と予算を比べる'],
      ['', ''],
      ['k', '# まとめ'],
      ['k1', '- 予算は選択を含んだ計画']
    ]);
    var X0 = 40, KB = 10, BY = 62, BH = 44;
    var html = '', x = X0;
    CAT.forEach(function (c) {
      html += st.I(c[0], x, BY, '', { w: c[2] * KB, h: BH, cls: 'taccounting-bar taccounting-seg ' + c[3] });
      x += c[2] * KB;
    });
    html += st.I('tot', X0, 30, '<b id="taccounting-p3-tt">予算案 ¥70.0M</b>', { w: 300, cls: 'taccounting-note' }) +
      st.I('ppll', X0 + 10, BY + 13, '人件費 ¥54.0M · 77%', { w: 300, cls: 'taccounting-note taccounting-onbar' }) +
      st.I('leg', X0, 114, '<span class="chip blue">人件費</span><span class="chip purple" id="taccounting-p3-lc">外注 ¥6.5M</span><span class="chip green">ツール ¥6.0M</span><span class="chip amber">出張 ¥2.0M</span><span class="chip gray">研修 ¥1.5M</span>', { w: 720, cls: 'taccounting-chips' }) +
      st.I('tgt', X0 + TARGET * KB - 1, BY - 12, '', { w: 3, h: BH + 24, cls: 'taccounting-tline' }) +
      st.I('tgtl', X0 + TARGET * KB - 160, 30, '<span class="taccounting-tag red">目標 ¥63.0M</span>', { w: 160, cls: 'taccounting-chips taccounting-right' });
    var opt = function (k, xx, hd, cut, risk, t) {
      return st.I(k, xx, 164, '<div class="hd">' + hd + '</div><div class="taccounting-big">' + cut + '</div><div class="taccounting-q">' + risk + '</div>', { w: 240, cls: 'card ' + t });
    };
    html += opt('oa', 20, 'A · 6人目の採用を10月から', '−¥5.4M', 'リスク：新プロジェクトの立ち上がりが遅れる。', 'blue') +
      opt('ob', 280, 'B · 外注の時間を減らす', '−¥1.6M', 'リスク：チームのサポート業務が増える。', 'purple') +
      opt('oc', 540, '不採用 · 研修なし', '−¥1.5M', 'スキルと士気が犠牲になる。', 'gray') +
      st.I('ok', 20, 290, '<span class="taccounting-tag green">70.0 − 5.4 − 1.6 = 63.0 ✓ 目標達成</span>', { w: 500, cls: 'taccounting-chips' });
    var PX = 70, PDX = 58, PBW = 38, PY = 372, PK = 11;
    PH.forEach(function (v, i) {
      html += st.I('m' + i, PX + i * PDX, PY - v * PK, '', { w: PBW, h: v * PK, cls: 'taccounting-bar ' + (i === 2 || i === 8 ? 'amber' : 'blue') }) +
        st.I('ml' + i, PX + i * PDX - 10, PY + 3, MONTHS[i], { w: PBW + 20, cls: 'taccounting-lbl' });
    });
    html += st.I('mb', PX + 2 * PDX - 40, PY - PH[2] * PK - 24, '<span class="taccounting-tag amber">賞与</span>', { w: PBW + 80, cls: 'taccounting-chips' }) +
      st.I('mb2', PX + 8 * PDX - 40, PY - PH[8] * PK - 24, '<span class="taccounting-tag amber">賞与</span>', { w: PBW + 80, cls: 'taccounting-chips' }) +
      st.I('mh', PX + 6 * PDX - 40, PY - PH[6] * PK - 24, '<span class="taccounting-tag blue">+1人採用</span>', { w: PBW + 80, cls: 'taccounting-chips' }) +
      st.I('rev', 290, 150, '<div class="hd">予算レビュー</div><div class="taccounting-note">合計だけでなく、案とリスクを示す。そのうえで<b>毎月</b>実績と予算を比べる。</div>', { w: 490, cls: 'card green' }) +
      st.moral('予算は選択を含んだ計画：トレードオフを示し、追いかける');
    var BAR = 'ppl con tool trav trn tot leg';
    var PHASE = list('m', 12) + ' ' + list('ml', 12) + ' mb mb2 mh';
    var lay = function (a, cut) {
      var xx = X0;
      CAT.forEach(function (c) {
        var v = cut ? AFTER[c[0]] : c[2];
        a.css(st.id(c[0]), 'left', xx + 'px'); a.css(st.id(c[0]), 'width', (v * KB) + 'px'); xx += v * KB;
      });
      a.text('taccounting-p3-tt', cut ? '新しい合計 ¥63.0M' : '予算案 ¥70.0M');
      a.text('taccounting-p3-lc', cut ? '外注 ¥4.9M' : '外注 ¥6.5M');
      a.text(st.id('ppll'), cut ? '人件費 ¥48.6M' : '人件費 ¥54.0M · 77%');
    };
    S.push({
      level: 'pro', id: 'team-budget', title: 'チームの予算シーズン', pillar: '計画', file: 'team-budget.md',
      tag: 'チームの予算を作り、明確なトレードオフで<b>−10%の目標</b>を達成し、月別に<b>配分</b>します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'd'), say: 'Ren ItoはKaze Systems（架空）で6人のチームを率いています。会計年度は4月〜3月。予算案は<b>¥70.0M</b>です。', run: function (a) {
          st.paint(a, BAR); lay(a, false);
        }, wait: 3600 },
        { line: N.at('d1', 'd2'), say: '人件費は<b>¥54.0M</b>で全体の77%：6人 × ¥9.0M の<b>フルコスト</b>。給与、賞与、会社負担の社会保険料、福利厚生を含みます（例の数字）。', run: function (a) {
          st.paint(a, BAR + ' ppll'); lay(a, false); a.flash(st.id('ppl'));
        }, wait: 4200 },
        { line: N.at('g'), say: '経理はすべてのチームに<b>−10%</b>を求めています：目標は¥63.0M。Renは¥7.0Mを見つけなければなりません。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl'); lay(a, false); a.flash(st.id('tgtl'));
        }, wait: 3600 },
        { line: N.at('g1'), say: '案A：予定している6人目の採用を4月ではなく<b>10月</b>に。給与は6か月分で、最初の半年は賞与なし：<b>−¥5.4M</b>。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl oa'); lay(a, false);
        }, wait: 4000 },
        { line: N.at('g2'), say: '案B：外注の時間を減らして<b>−¥1.6M</b>。¥70.0M − 5.4 − 1.6 = <b>¥63.0M</b>：目標達成です。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl oa ob ok'); lay(a, true);
        }, wait: 3800 },
        { line: N.at('g3'), say: '研修をすべて削れば¥1.5M減りますが、スキルと士気が犠牲になります。Renは研修を<b>残し</b>、その理由を説明します。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl oa ob oc ok'); lay(a, true);
        }, wait: 3800 },
        { line: N.at('p', 'p1', 'p2'), say: '次に月別に<b>配分</b>します：人件費は月¥3.0M、10月から¥3.6M、6月と12月は賞与月（例）。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl ' + PHASE); lay(a, true);
        }, wait: 4200 },
        { line: N.at('r', 'r1', 'r2'), say: '予算レビューでは、合計だけでなく<b>トレードオフ</b>を示します。そして毎月、実績と予算を比べていきます。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl rev ' + PHASE); lay(a, true); a.flash(st.id('rev'));
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: '予算は<b>選択を含んだ計画</b>です。トレードオフを明示し、正直に配分し、そして追いかけましょう。', run: function (a) {
          st.paint(a, BAR + ' ppll tgt tgtl moral ' + PHASE); lay(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'business-case': {
      facts: [
        ['回収期間', '累積の入金が投資額を回収するまでの期間'],
        ['ハードルレート', '会社が事業に求める最低限のリターン。経理・財務が決める'],
        ['現在価値', '将来の現金 ÷ (1 + 率)^年数：今の価値'],
        ['NPV（正味現在価値）', '入金の現在価値 − 投資額。ゼロを超えればハードルレートを上回る'],
        ['感応度分析', '前提を1つ変えて、結果がどう動くかを見ること'],
        ['稟議', '承認者に回付され、それぞれが確認して押印する日本の承認文書。事前の非公式な合意（根回し）の後に回すことが多い']
      ],
      pitfalls: [
        '悲観ケースのない楽観的な予測。',
        '現金ではなく利益で数えること、または保証金や運転資本を忘れること。',
        '根回しを省くこと：日本では、正式な段階で承認者を驚かせると、良い提案でも止まることがあります。'
      ],
      uses: [
        '新しいシステム、ツール、採用のための予算を申請する。',
        'ソフトウェアの自社開発と購入を比べる。',
        '拠点を開く、サービスを始める、市場に参入するかを決める。'
      ],
      interview: [
        { q: '回収期間は3年なのにNPVがマイナスの事業があります。なぜ？', a: '回収期間はお金の時間価値も回収後の現金も無視するからです。回収直後に入金が止まる場合や、ハードルレートが高い場合、割り引いた価値が投資額に届かないことがあります。' },
        { q: '事業計画の信頼性をどう高めますか？', a: '前提を率直に示し、基本ケースと悲観ケース、主なリスクと対策、そして実績を確かめる見直しの時点つきの明確なお願いを示します。' }
      ]
    },
    'kessan-tanshin': {
      facts: [
        ['決算短信', '上場企業が四半期ごとに公表する、証券取引所の決算要約の様式'],
        ['TDnet', '決算短信が掲載される、東京証券取引所の適時開示システム'],
        ['有価証券報告書', 'EDINET（金融庁が運営）に提出する、年次の法定の報告書'],
        ['親会社株主に帰属する当期純利益', '親会社株主に帰属する当期純利益：非支配株主の持ち分を除いたグループの利益'],
        ['進捗率', '期首からの累計実績 ÷ 通期予想'],
        ['業績予想の修正', '会社は予想を変えるときに公表する']
      ],
      pitfalls: [
        '季節性のある事業で、四半期ごとに単純に25%ずつで進捗を判断すること。',
        '経常利益を、その段階がないIFRSで報告する会社と比べること。',
        '要約だけで投資判断をすること：正式な開示書類を読み、公式の情報源を確認しましょう。'
      ],
      uses: [
        '上場している顧客や提携先との会議に備える。',
        '大きな契約の前に顧客の健全性を確かめる。',
        '競合の決算を四半期ごとに追う。'
      ],
      interview: [
        { q: '第3四半期の営業利益が通期予想の80%です。会社は予想を上回っていますか？', a: 'かもしれません。3四半期で80%は、均等な75%のペースより先行していますが、過去の季節性、一時的な項目、経営陣が予想を修正・説明したかを確認します。' },
        { q: '日本の上場企業の年次の財務諸表一式はどこにありますか？', a: 'EDINETの有価証券報告書です。ふつうは会社のウェブサイトの投資家向け情報（IR）のページにもあります。' }
      ]
    },
    'team-budget': {
      facts: [
        ['フルコスト', '給与に加えて、賞与、会社負担の社会保険料、福利厚生、場合によっては執務スペースや機器'],
        ['月次配分（フェージング）', '年間予算を、実際にコストが発生する月に合わせて配分すること'],
        ['会計年度', '多くの日本企業は4月〜3月なので、予算は冬から春に作られる'],
        ['賞与', '多くの日本企業は年2回、夏と冬に支給することが多い'],
        ['ランレート', '年度末時点の月額コスト。翌年に持ち越される']
      ],
      pitfalls: [
        '給与だけで予算を組み、会社負担のコストを忘れること。',
        '賞与や採用で凸凹があるのに、12等分で均等に配分すること。',
        '最も影響の小さいものではなく、削りやすいもの（研修）を削ること。',
        'ランレートを忘れること：10月の採用は今年は半分のコストでも、来年は1年分かかります。'
      ],
      uses: [
        'チームの年間予算の申請を準備する。',
        '期中の支出削減の依頼に応える。',
        '実は月次配分の違いである月の予算超過を説明する。'
      ],
      interview: [
        { q: '経理から10%削減を求められました。どう進めますか？', a: '削減額とリスクつきで案を並べ、能力を損なう削減より先送りや効率化を優先し、来年へのランレートの影響を示し、レビューの前に上司とトレードオフを合意します。' },
        { q: 'チームが6月に予算を¥2M超過しました。悪いことですか？', a: 'まず月次配分を確認します：予算では別の月に置いた夏の賞与や年間ライセンスが6月に入っているかもしれません。本当の超過なら、原因と挽回の計画を説明します。' }
      ]
    }
  });
})();
