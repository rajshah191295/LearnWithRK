/* Environment & ESG Reporting track: Real world (level 'pro'). A client readiness project for Japan's
 * SSBJ standards, a customer's request for Scope 3 supplier data, and an incident where the assurer finds
 * a gap in last year's numbers.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose [from, to] step range covers
 * the step, then each()/run() set every changing value). Every number on stage comes from the fixed data at
 * the top of each lesson, and a check throws if it drifts. Every class and id starts with sesg-
 * (CSS: core.css, intermediate.css for the legend, realworld.css for this level).
 * Japan rules described at the level of structure as of 2026; check the FSA's current rules before relying
 * on dates. General education, not legal advice. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {}, E = o.each;
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires; delete o.each;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var hl = function (a, id, on, cls) { a.rm(id, 'sesg-hl sesg-ok sesg-bad'); if (on) a.add(id, cls || 'sesg-hl'); };
  var tco2 = function (n) { return fmt(n) + ' t'; };
  var S = [];
  var pctOf = function (a, b) { return Math.round(a / b * 1000) / 10; };

  /* ======================= 1. Client project: SSBJ readiness ======================= */
  var N1 = notes('esg-ssbj-readiness', [
    ['h', '# クライアント案件：SSBJ対応の準備'],
    ['ex', 'クライアント：クモイ精機、精密部品、プライム市場'],
    ['', ''],
    ['hc', '# 出発点'],
    ['now', '- GRI報告書 + 有報の気候の記載'],
    ['rule', '- SSBJ基準（2025年3月）、規模に応じて段階適用'],
    ['', ''],
    ['hg', '# ギャップ評価'],
    ['gap', '- 40の要求事項を採点：対応済み、一部、未対応'],
    ['top', '- 最大のギャップ：スコープ3、シナリオ、財務的影響'],
    ['time', '- タイミング：有報は決算日から3か月以内に提出'],
    ['', ''],
    ['hp', '# 計画'],
    ['ph', '- 設計、ドライラン、初回提出、そして保証'],
    ['own', '- 責任者はCFO。決算と同じように運営'],
    ['', ''],
    ['hl', '# 教訓'],
    ['les', '- 早く始める。難しいのはデータの締め'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- サステナビリティ開示を決算の一部として扱う']
  ]);
  var GAP = { all: 40, met: 18, part: 14, miss: 8 };
  if (GAP.met + GAP.part + GAP.miss !== GAP.all || pctOf(GAP.met, GAP.all) !== 45) throw new Error('esg-ssbj-readiness: data drifted');
  var gw = function (n) { return Math.round(n / GAP.all * 756) + 'px'; };
  var PH = [['2年前', 'ギャップ評価、データと統制の設計'], ['1年前', '前年のデータでドライラン'], ['初年度', '有報での初回提出'], ['翌年', '保証の開始']];
  S.push(lesson({
    level: 'pro', id: 'esg-ssbj-readiness', title: 'クライアント案件：日本でのSSBJ対応の準備', pillar: '日本', file: 'ssbj-readiness.md',
    tag: 'コンサルティングの事例：プライム市場のメーカーが、有価証券報告書で<b>日本のSSBJ基準</b>に沿って報告する準備をします。',
    code: N1.code,
    html:
      card('sesg-r1-cl', 10, 10, 380, 'amber', '<div class="hd">クライアント：クモイ精機</div>' +
        row('sesg-r1-c0', '上場市場', 'プライム市場') + row('sesg-r1-c1', '決算日', '3月31日') + row('sesg-r1-c2', '現状', 'GRI + TCFD型')) +
      card('sesg-r1-ru', 410, 10, 380, 'blue', '<div class="hd">ルール</div>' +
        '<div class="sesg-xs">2023年3月期から：有価証券報告書（有報）にサステナビリティの記載欄</div>' +
        '<div class="sesg-xs">2025年3月：SSBJがIFRS S1・S2に基づく基準を公表</div>' +
        '<div class="sesg-xs">金融庁の方針：プライム企業に段階的に義務化、大企業から。保証も続く</div>') +
      card('sesg-r1-gp', 10, 150, 780, 'gray', '<div class="hd">' + fill('ギャップ評価：開示要求事項{n}件', { n: GAP.all }) + '</div>' +
        '<div class="sesg-stk2"><i id="sesg-r1-g0" class="green"></i><i id="sesg-r1-g1" class="amber"></i><i id="sesg-r1-g2" class="red"></i></div>' +
        '<div class="sesg-legend"><span class="green"><i></i>対応済み <b>' + GAP.met + '</b></span><span class="amber" id="sesg-r1-l1"><i></i>一部 <b>' + GAP.part + '</b></span>' +
        '<span class="red" id="sesg-r1-l2"><i></i>未対応 <b>' + GAP.miss + '</b></span></div>') +
      card('sesg-r1-tp', 10, 256, 380, 'red', '<div class="hd">最大のギャップ</div>' +
        row('sesg-r1-t0', 'スコープ3：全15カテゴリー', '未対応') + row('sesg-r1-t1', '数字を伴うシナリオ分析', '未対応') +
        row('sesg-r1-t2', '気候リスクの財務的影響', '一部')) +
      card('sesg-r1-tm', 410, 256, 380, 'purple', '<div class="hd">タイミングの問題</div>' +
        row('sesg-r1-m0', '有報の提出', '6月末') + row('sesg-r1-m1', '現在ESGデータがそろう時期', '9月', 'sesg-bad') +
        row('sesg-r1-m2', 'ESGデータの必要時期', '5月中旬', 'sesg-ok')) +
      card('sesg-r1-ph', 10, 256, 780, 'green', '<div class="hd">計画</div><div class="sesg-phase">' +
        PH.map(function (p, j) { return '<div id="sesg-r1-p' + j + '"><b>' + p[0] + '</b>' + p[1] + '</div>'; }).join('') + '</div>') +
      box('sesg-r1-own', 10, 366, 780, chip('amber', '責任者：CFO') + chip('blue', 'サステナビリティチーム') + chip('gray', 'IT') + chip('purple', '内部監査') +
        '<span class="sesg-xs">毎月のステアリング会議</span>', 'sesg-chips') +
      moral('sesg-r1-moral', 'サステナビリティ開示を決算の一部として扱う'),
    vis: { 'sesg-r1-cl': 0, 'sesg-r1-ru': 1, 'sesg-r1-gp': 2, 'sesg-r1-l1': 3, 'sesg-r1-l2': 3, 'sesg-r1-tp': [4, 5], 'sesg-r1-tm': [5, 5],
      'sesg-r1-ph': 6, 'sesg-r1-own': [7, 8], 'sesg-r1-moral': 9 },
    each: function (a, k) {
      a.css('sesg-r1-g0', 'width', k >= 2 ? gw(GAP.met) : '0px');
      a.css('sesg-r1-g1', 'width', k >= 3 ? gw(GAP.part) : '0px');
      a.css('sesg-r1-g2', 'width', k >= 3 ? gw(GAP.miss) : '0px');
      PH.forEach(function (p, j) { a.rm('sesg-r1-p' + j, 'sesg-dimrow'); if (k === 6 && j > 0) a.add('sesg-r1-p' + j, 'sesg-dimrow'); });
      hl(a, 'sesg-r1-c2', k === 0);
    },
    steps: [
      { line: N1.at('h', 'ex', 'hc', 'now'), say: 'クライアントは<b>クモイ精機</b>。プライム市場に上場する架空の精密部品メーカーです。すでにGRI報告書と、TCFD型の気候の記載を作っています。', wait: 4200 },
      { line: N1.at('rule'), say: 'ルール：<b>有価証券報告書</b>（有報）には2023年からサステナビリティの記載欄があります。<b>SSBJ</b>は2025年3月に基準を公表し、金融庁は大企業から段階的に適用する方針です。', wait: 4800 },
      { line: N1.at('hg', 'gap'), say: fill('1〜8週目：<b>ギャップ評価</b>。{n}件の開示要求事項をそれぞれ採点します。現時点で完全に満たしているのは{m}件だけです。', { n: GAP.all, m: GAP.met }) },
      { line: N1.at('gap'), say: fill('{p}件は一部対応、<b>{x}件は未対応</b>です。GRI報告書は役立ちますが、別の読み手のために書かれたものです。', { p: GAP.part, x: GAP.miss }) },
      { line: N1.at('top'), say: '最大のギャップ：全カテゴリーの<b>スコープ3</b>、数字を伴う<b>シナリオ分析</b>、そして気候リスクが事業に与える<b>財務的影響</b>です。', wait: 4200 },
      { line: N1.at('time'), say: '最も難しいギャップは<b>タイミング</b>です。有報は決算日から3か月以内に提出しますが、今のESGデータがそろうのは9月。5月中旬までにそろえる必要があります。', wait: 4600 },
      { line: N1.at('hp', 'ph'), say: '計画：<b>2年前</b>にデータと統制を設計し、1年前に前年のデータでドライラン、初年度に初回提出、その後に保証です。' },
      { line: N1.at('own'), say: '責任体制が大事です。<b>CFO</b>が責任を持ち、サステナビリティチーム、IT、内部監査が加わり、毎月ステアリング会議を開きます。決算と同じように運営します。', wait: 4400 },
      { line: N1.at('hl', 'les'), say: '似たプロジェクトからの教訓：基準は簡単な部分です。時間がかかるのは<b>データの締め</b>、つまり責任者、締め切り、統制です。2年前に始めましょう。', wait: 4400 },
      { line: N1.at('hk', 'k'), say: 'サステナビリティ開示を、決算のあとに書く報告書ではなく、<b>財務の決算の一部</b>として扱います。' }
    ]
  }));

  /* ======================= 2. Case: a customer asks for Scope 3 data ======================= */
  var N2 = notes('esg-supplier-scope3', [
    ['h', '# 事例：顧客がスコープ3のデータを求める'],
    ['ex', '大手小売のアオゾラマートがホシゾラに依頼'],
    ['', ''],
    ['hs', '# 手元のデータから始める'],
    ['sp', '- 購入した物品の支出ベースの推計'],
    ['par', '- 少数のサプライヤーが大半のトン数を占める'],
    ['', ''],
    ['ha', '# 適切なサプライヤーに聞く'],
    ['tpl', '- 簡単なテンプレート、明確な締め切り、中小企業の支援'],
    ['resp', '- 推計をサプライヤーのデータに置き換える'],
    ['new', '- カテゴリーを再計算する'],
    ['', ''],
    ['hm', '# 変化を明記する'],
    ['meth', '- 減ったのは算定方法のためで、実際の削減ではない'],
    ['', ''],
    ['hr', '# 回答'],
    ['rep', '- 数字 + 算定方法 + サプライヤーデータの割合'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- トン数の多いところから始め、算定方法の変更は明記する']
  ]);
  var SUP = { all: 400, top: 20, resp: 14 };
  var C1 = { est: 110000, top: 77000, cov: 55000, real: 43000 };
  var C1_NEW = C1.est - C1.cov + C1.real, C1_DIFF = C1.est - C1_NEW, TOP_P = C1.top / C1.est * 100, COV_P = C1.cov / C1.est * 100, DIFF_P = Math.round(C1_DIFF / C1.est * 100);
  if (C1_NEW !== 98000 || C1_DIFF !== 12000 || TOP_P !== 70 || COV_P !== 50 || DIFF_P !== 11) throw new Error('esg-supplier-scope3: data drifted');
  var pw = function (v) { return Math.round(v / C1.est * 356) + 'px'; };
  S.push(lesson({
    level: 'pro', id: 'esg-supplier-scope3', title: '事例：顧客がスコープ3のデータを求める', pillar: 'バリューチェーン', file: 'supplier-scope3.md',
    tag: '大口顧客が実際のサプライヤーデータを求めます。ホシゾラは<b>トン数の多いところから始め</b>、何が変わったかを正直に示します。',
    code: N2.code,
    html:
      card('sesg-r2-rq', 10, 10, 380, 'blue', '<div class="hd">アオゾラマートからの依頼</div>' +
        '<div class="sesg-q">「当社のスコープ3のため、購入した物品の排出量を、できる限りサプライヤーのデータに基づいて、目標とともに送ってください」</div>' +
        '<div class="sesg-xs">締め切り：3か月</div>') +
      card('sesg-r2-pa', 410, 10, 380, 'purple', '<div class="hd">トン数はどこにあるか</div>' +
        '<div class="sesg-stk2"><i id="sesg-r2-b0" class="purple"></i><i id="sesg-r2-b1" class="gray"></i></div>' +
        row('sesg-r2-a0', fill('{a}社中、上位{t}社', { t: SUP.top, a: SUP.all }), TOP_P + '%') + row('sesg-r2-a1', 'その他 ' + (SUP.all - SUP.top), (100 - TOP_P) + '%')) +
      card('sesg-r2-c1', 10, 136, 380, 'green', '<div class="hd">購入した物品、t CO2e</div>' +
        row('sesg-r2-n0', '支出ベースの推計', tco2(C1.est)) +
        row('sesg-r2-n1', fill('{r}社：推計', { r: SUP.resp }), tco2(C1.cov)) +
        row('sesg-r2-n2', '同じ会社：自社データ', tco2(C1.real)) +
        row('sesg-r2-n3', '<b>新しい合計</b>', tco2(C1_NEW))) +
      card('sesg-r2-tp', 410, 150, 380, 'amber', '<div class="hd">サプライヤー用テンプレート</div>' +
        '<div class="sesg-xs">1ページ：エネルギー、燃料、排出量、算定方法 · 6週間</div><div class="sesg-xs">小さなサプライヤー向けの短いオンライン説明会</div>' +
        row('sesg-r2-t0', 'データで回答', fill('{t}社中{r}社', { r: SUP.resp, t: SUP.top }))) +
      card('sesg-r2-mt', 410, 150, 380, 'red', '<div class="hd">変化を明記する</div>' +
        row('sesg-r2-m0', '変化', '−' + tco2(C1_DIFF) + ' (−' + DIFF_P + '%)') + row('sesg-r2-m1', '原因', '算定方法') +
        '<div class="sesg-xs">基準年も同じ方法で再計算し、傾向を公正に保つ。</div>') +
      card('sesg-r2-re', 10, 302, 780, 'gray', '<div class="hd">アオゾラマートへの回答</div><div class="sesg-flex">' +
        '<div class="sesg-mini"><i>購入した物品</i><b>' + tco2(C1_NEW) + '</b></div><div class="sesg-mini"><i>サプライヤーデータ</i><b>' + COV_P + '%</b></div>' +
        '<div class="sesg-mini"><i>算定方法</i><b>ハイブリッド</b></div><div class="sesg-mini"><i>来年</i><b>上位50社</b></div></div>') +
      moral('sesg-r2-moral', 'トン数の多いところから始め、算定方法の変更は明記する'),
    vis: { 'sesg-r2-rq': 0, 'sesg-r2-c1': 1, 'sesg-r2-n0': 1, 'sesg-r2-pa': 2, 'sesg-r2-tp': [3, 4], 'sesg-r2-t0': 4, 'sesg-r2-n1': 4,
      'sesg-r2-n2': 5, 'sesg-r2-n3': 5, 'sesg-r2-mt': 6, 'sesg-r2-re': 7, 'sesg-r2-moral': 9 },
    each: function (a, k) {
      a.css('sesg-r2-b0', 'width', k >= 2 ? pw(C1.top) : '0px');
      a.css('sesg-r2-b1', 'width', k >= 2 ? pw(C1.est - C1.top) : '0px');
      hl(a, 'sesg-r2-a0', k === 2); hl(a, 'sesg-r2-n3', k >= 5, 'sesg-ok'); hl(a, 'sesg-r2-m1', k === 6, 'sesg-bad');
    },
    steps: [
      { line: N2.at('h', 'ex'), say: '架空の小売で、ホシゾラの最大の顧客である<b>アオゾラマート</b>は、自社のスコープ3のためにサプライヤーのデータを必要としています。実際のサプライヤーデータに基づく数字と、目標を求めています。', wait: 4400 },
      { line: N2.at('hs', 'sp'), say: fill('ホシゾラはまず<b>支出ベースの推計</b>から始めます。支出額 × 平均係数 = 購入した物品で{t}。日本の環境省はこうした係数を公表しています。', { t: tco2(C1.est) }), wait: 4400 },
      { line: N2.at('par'), say: fill('<b>パレート</b>の見方：{a}社のうち上位{n}社が、そのトン数の<b>{p}%</b>を占めます。{a}社すべてに聞くのは、皆の時間の無駄です。', { n: SUP.top, a: SUP.all, p: TOP_P }) },
      { line: N2.at('ha', 'tpl'), say: '<b>1ページのテンプレート</b>を6週間の締め切りで送り、排出量を測ったことのない小さなサプライヤー向けに短いオンライン説明会を開きます。' },
      { line: N2.at('resp'), say: fill('{n}社中{r}社がデータで回答しました。その支出ベースの推計は{c}で、カテゴリーの半分がサプライヤーのデータでカバーされました。', { r: SUP.resp, n: SUP.top, c: tco2(C1.cov) }) },
      { line: N2.at('new'), say: fill('各社の自社データは{c}ではなく<b>{x}</b>でした。置き換えると、カテゴリーは<b>{t}</b>に下がります。', { x: tco2(C1.real), c: tco2(C1.cov), t: tco2(C1_NEW) }) },
      { line: N2.at('hm', 'meth'), say: fill('注意：{d}の減少は実際の削減ではなく、<b>より良い算定方法</b>によるものです。明記し、基準年も同じ方法で再計算しないと、傾向がうそになります。', { d: tco2(C1_DIFF) }), wait: 4400 },
      { line: N2.at('hr', 'rep'), say: fill('<b>回答</b>には、数字、算定方法、サプライヤーデータの割合（{p}%）、そして来年は上位50社に広げる計画を書きます。', { p: COV_P }) },
      { line: N2.at('rep'), say: '顧客はホシゾラのデータを自社の報告に使え、ホシゾラはどこを減らすべきかがよく見えるようになりました。<b>正直で明記されたデータ</b>で双方が得をします。' },
      { line: N2.at('hk', 'k'), say: '<b>トン数の多いところ</b>から始め、サプライヤーの回答を支援し、算定方法の変更は必ず明記します。' }
    ]
  }));

  /* ======================= 3. Incident: the assurer finds a gap ======================= */
  var N3 = notes('esg-restatement', [
    ['h', '# インシデント：保証機関が漏れを見つける'],
    ['ex', 'ホシゾラの報告書の公表3週間前'],
    ['', ''],
    ['hf', '# 見つけて封じ込める'],
    ['find', '- サンプル：第4工場のガス、FY2024の1〜3月が欠落'],
    ['scan', '- 両年度のすべての拠点 × 月を確かめる'],
    ['', ''],
    ['hs', '# 大きさを測り、判断する'],
    ['size', '- 600 tの漏れ：修正後の数字の6%'],
    ['pol', '- 方針：影響が5%を超えたら修正再表示'],
    ['', ''],
    ['hr', '# 根本原因と対策'],
    ['why', '- 責任者が退職、引き継ぎなし、漏れチェックなし'],
    ['fix', '- 拠点 × 月の自動チェック、責任者ごとに代理'],
    ['', ''],
    ['hc', '# はっきり伝える'],
    ['com', '- 監査委員会、保証機関、報告書の注記'],
    ['', ''],
    ['hk', '# まとめ'],
    ['k', '- 見つけ、大きさを測り、統制を直し、はっきり伝える']
  ]);
  var R = { rep: 9400, miss: 600, thr: 5 }, R_NEW = R.rep + R.miss, R_P = R.miss / R_NEW * 100;
  var SITES = 6, GAPS = [[3, 9], [3, 10], [3, 11]]; /* [site index, month index] in FY2024, April = 0 */
  var S12 = { rep: 25500 }, S12_NEW = S12.rep + R.miss;
  if (R_NEW !== 10000 || R_P !== 6 || R_P <= R.thr || S12_NEW !== 26100 || GAPS.length !== 3) throw new Error('esg-restatement: data drifted');
  var MON = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
  var grid = '<div class="sesg-g12"><span></span>' + MON.map(function (m) { return '<span>' + m + '</span>'; }).join('');
  for (var si = 0; si < SITES; si++) {
    grid += '<span>P' + (si + 1) + '</span>';
    for (var mi = 0; mi < 12; mi++) grid += '<i id="sesg-r3-g' + si + '-' + mi + '"></i>';
  }
  grid += '</div>';
  var gapIds = GAPS.map(function (g) { return 'sesg-r3-g' + g[0] + '-' + g[1]; }).join(' ');
  S.push(lesson({
    level: 'pro', id: 'esg-restatement', title: 'インシデント：保証機関が漏れを見つける', pillar: 'インシデント', file: 'restatement.md',
    tag: '公表の3週間前、サンプルから<b>前年の数字のデータ漏れ</b>が見つかります。良いチームの対応を見ます。',
    code: N3.code,
    html:
      card('sesg-r3-fd', 10, 10, 380, 'red', '<div class="hd">保証機関の指摘</div>' +
        row('sesg-r3-f0', '拠点と出所', '第4工場 · 都市ガス') + row('sesg-r3-f1', '欠落した月', 'FY2024の1〜3月') +
        row('sesg-r3-f2', '請求書はある？', 'ある、未入力')) +
      card('sesg-r3-gd', 410, 10, 380, 'gray', '<div class="hd">FY2024のガスデータ：拠点 × 月</div>' + grid +
        '<div class="sesg-xs" id="sesg-r3-gx">FY2025も確認：漏れなし</div>') +
      card('sesg-r3-sz', 10, 156, 380, 'amber', '<div class="hd">大きさ：スコープ1、FY2024</div>' +
        row('sesg-r3-s0', '報告値', tco2(R.rep)) + row('sesg-r3-s1', '漏れたガス', '+' + tco2(R.miss)) +
        row('sesg-r3-s2', '修正後', tco2(R_NEW)) + row('sesg-r3-s3', '影響と方針（' + R.thr + '%)', R_P + '%')) +
      card('sesg-r3-rc', 410, 196, 380, 'purple', '<div class="hd">根本原因 → 対策</div>' +
        row('sesg-r3-w0', '責任者が退職', '担当ごとに代理') + row('sesg-r3-w1', 'メールで収集', '基盤にアップロード') +
        row('sesg-r3-w2', '漏れチェックなし', '拠点 × 月のルール')) +
      box('sesg-r3-cm', 10, 340, 780, chip('amber', 'CFO + 監査委員会') + chip('blue', '保証機関が対策に合意') +
        chip('green', '注記：FY2024スコープ1を修正再表示、+' + tco2(R.miss)) + chip('gray', '提出済みなら法務に相談'), 'sesg-chips') +
      moral('sesg-r3-moral', '見つけ、大きさを測り、統制を直し、はっきり伝える'),
    vis: { 'sesg-r3-fd': 0, 'sesg-r3-f1': 1, 'sesg-r3-f2': 1, 'sesg-r3-gd': 2, 'sesg-r3-gx': 3, 'sesg-r3-sz': 4, 'sesg-r3-s3': 5,
      'sesg-r3-rc': 6, 'sesg-r3-w2': 7, 'sesg-r3-cm': 8, 'sesg-r3-moral': 9 },
    each: function (a, k) {
      a.rm(gapIds, 'sesg-gap'); if (k >= 2) a.add(gapIds, 'sesg-gap');
      hl(a, 'sesg-r3-s2', k >= 4, 'sesg-ok'); hl(a, 'sesg-r3-s3', k >= 5, 'sesg-bad'); hl(a, 'sesg-r3-w2', k === 7);
    },
    steps: [
      { line: N3.at('h', 'ex'), say: 'ホシゾラの報告書の公表3週間前、<b>保証機関</b>がサンプルの記録を請求書までたどります。1件が合いません。' },
      { line: N3.at('hf', 'find'), say: '指摘：<b>第4工場のFY2024の1月から3月のガスの請求書</b>はあるのに、入力されていませんでした。公表済みの前年の数字は少なすぎます。', wait: 4200 },
      { line: N3.at('scan'), say: fill('まず<b>封じ込め</b>：すべての拠点 × 月で漏れを確かめます。FY2024で空いているのはこの{g}マスだけです。1マスだけ直して済ませてはいけません。', { g: GAPS.length }) },
      { line: N3.at('scan'), say: '次に<b>今年</b>も同じように確かめます。FY2025は漏れなし。これで問題の大きさがわかり、ここで初めて数字の話をします。' },
      { line: N3.at('hs', 'size'), say: fill('<b>大きさを測る</b>：漏れたガスは{m}。FY2024のスコープ1は{r}から<b>{n}</b>になります。', { m: tco2(R.miss), r: tco2(R.rep), n: tco2(R_NEW) }) },
      { line: N3.at('pol'), say: fill('これは修正後の数字の<b>{p}%</b>です。書面の方針では影響が{t}%を超えたら修正再表示なので、FY2024を注記つきで<b>修正再表示</b>します。', { p: R_P, t: R.thr }), wait: 4200 },
      { line: N3.at('hr', 'why'), say: '責めるのではなく<b>根本原因</b>を：データ責任者が退職し、引き継ぎがなく、データはメールで届き、欠けた月を誰も確かめていませんでした。' },
      { line: N3.at('fix'), say: '<b>対策は統制</b>です。すべての責任者に代理を置き、データは基盤にアップロードし、空いた拠点 × 月を自動のルールで知らせます。' },
      { line: N3.at('hc', 'com'), say: 'そして<b>はっきり伝えます</b>。まずCFOと監査委員会に、保証機関は対策に合意し、報告書で修正再表示を説明します。提出済みの書類に載っていた数字なら、訂正について法務に相談します。', wait: 4800 },
      { line: N3.at('hk', 'k'), say: '<b>見つけ、大きさを測り、統制を直し、はっきり伝える。</b>誤りは起きます。信頼を壊すのは、それを隠すことです。' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-ssbj-readiness': {
      facts: [
        ['SSBJ', 'サステナビリティ基準委員会。IFRS S1・S2に基づく日本のサステナビリティ開示基準を2025年3月に公表'],
        ['Yūhō (有価証券報告書)', '金融庁に提出する年次の有価証券報告書。決算日から3か月以内に提出'],
        ['サステナビリティの記載欄', '2023年3月31日以後に終了する事業年度から有報で必要'],
        ['ギャップ評価', '現在の開示とデータを各要求事項と照らして採点すること：対応済み、一部、未対応'],
        ['ドライラン', '義務化の初年度より前に、前年のデータで開示一式を作ってみること']
      ],
      pitfalls: [
        '義務化の初回提出の1年前に始める。データと統制にはもっと時間がかかる。',
        '財務が締めの責任を持たず、サステナビリティチームだけに任せる。',
        '段階適用の日付を記憶で語る。会社の規模ごとに金融庁の最新の規則を確かめる。'
      ],
      uses: [
        '上場している日本企業向けに準備プロジェクトの範囲と価格を決める。',
        '保証に耐えるデータで終わるロードマップを作る。',
        'なぜESGデータを数か月ではなく数週間で締める必要があるのかを取締役会に説明する。'
      ],
      interview: [
        { q: '多くの会社にとって、SSBJ対応の準備で最も難しいのはどこですか？', a: '基準の文章ではなく、データの締めです。信頼できるスコープ3、シナリオの数字、財務的影響を、有報の日程の中で、保証に耐える責任者と統制とともにそろえることです。' },
        { q: 'SSBJ基準とISSBの関係は？', a: 'IFRS S1とS2に基づき、日本独自の選択肢がいくつか加わっています。SSBJへの準備は、ほぼISSB型の開示への準備になります。' }
      ]
    },
    'esg-supplier-scope3': {
      facts: [
        ['支出ベースの方法', 'カテゴリーごとの支出 × 通貨単位あたりの平均排出係数。速いが粗い'],
        ['サプライヤー個別の方法', '購入した物品について、サプライヤー自身の排出データを使う方法。より正確'],
        ['ハイブリッドの方法', '手に入るところはサプライヤーのデータ、残りは推計'],
        ['サプライヤー・エンゲージメント', 'サプライヤーに排出の測定と削減を依頼し、支援し、求めること'],
        ['算定方法の変更', '数字の計算方法の変更。説明し、影響が大きければ基準年を再計算する']
      ],
      pitfalls: [
        'すべてのサプライヤーに100問の調査を送り、回答がほとんど来ない。',
        '新しい算定方法による減少を実際の削減として示す。',
        '算定方法やバウンダリーが書かれていないサプライヤーの数字を受け入れる。'
      ],
      uses: [
        '顧客やCDP型の依頼に一貫した数字で答える。',
        '最大のサプライヤーから始めて、スコープ3の質を年々高める。',
        '削減に一緒に取り組むサプライヤーを選ぶ。'
      ],
      interview: [
        { q: 'サプライヤーが400社、期間は3か月。どこから始めますか？', a: '支出だけでなく推計排出量で順位をつけます。上位グループに短いテンプレートと支援で依頼し、残りの多数は推計を使い、サプライヤーデータでカバーした割合を報告します。' },
        { q: 'サプライヤーのデータでスコープ3が11%減りました。何を報告しますか？', a: '新しい数字を、算定方法の変更とはっきり明記して報告します。基準年も同じ方法で再計算し、傾向が実際の変化だけを示すようにします。' }
      ]
    },
    'esg-restatement': {
      facts: [
        ['修正再表示', '過去に公表した数字を訂正し、その理由を説明すること'],
        ['修正再表示の方針', 'いつ修正再表示するかの書面のルール。5%のような割合の基準が多い'],
        ['漏れチェック', '結果を計算する前に、すべての拠点と月にデータがあるかを調べるテスト'],
        ['根本原因分析', '誤りがなぜ起きたかを見つけ、統制で再発を防げるようにすること'],
        ['監査委員会', '報告と保証を監督する取締役会の委員会']
      ],
      pitfalls: [
        'サンプルで見つかった1件だけを直し、似た誤りがないか確かめない。',
        '読み手への注記なしに、前年の数字を黙って変える。',
        '欠けていた統制を直さずに、人を責める。'
      ],
      uses: [
        '保証で誤りが見つかったときにインシデントの振り返りを行う。',
        'サステナビリティ報告書に修正再表示の注記を書く。',
        'ESGデータ基盤に漏れチェックの統制を設計する。'
      ],
      interview: [
        { q: '提出の3週間前に保証機関が誤りを見つけました。最初に何をしますか？', a: '封じ込めです。同じ種類の誤りが他にないか（全拠点、全月、両年度）を確かめます。次に大きさを測り、修正再表示の方針を当てはめ、根本原因を直し、経営、監査委員会、保証機関に早めに伝えます。' },
        { q: 'なぜ修正再表示の基準を設けるのですか？', a: '判断を一貫させ、プレッシャーの中で場当たり的に決めないためです。小さな誤りは当年度で訂正し、基準を超える誤りは過去の数字を修正再表示して説明します。' }
      ]
    }
  });
})();
