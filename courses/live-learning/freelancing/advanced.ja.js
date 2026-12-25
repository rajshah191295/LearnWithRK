/* Freelancing & Consulting track: Advanced lessons (level 'adv'): contract essentials, stopping scope creep,
 * and cash flow. Stage is 800 x 450 px; NOTES panel lines are found by key (notes().at).
 * Every number on stage comes from the fixed data at the top of each lesson, with checks that throw.
 * Every step paints its visible items; jumping replays the steps. Classes and ids start with fz3-
 * (CSS: advanced.css; shared fz- pieces in core.css). People, companies and figures are fictional examples.
 * Contract content is general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var F = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (rows, name) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (ids) {
    var all = ids.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      a.hide(all.filter(function (x) { return on.indexOf(x) < 0; }));
      if (on.length) a.show(on);
    };
  };

  var S = [];

  /* ======================= 7. Contract Essentials ======================= */
  var ce = notes([
    ['h', '# 契約の基本'],
    ['h2', '関係が良好なうちに書面にする'],
    ['', ''],
    ['cl', '# 双方を守る条項'],
    ['k1', '- 範囲と成果物（含むもの・含まないもの）'],
    ['k2', '- 検収：確認期間を過ぎたら検収済み'],
    ['k3', '- 支払い：着手金、支払期日、遅延損害金'],
    ['k4', '- 変更依頼：書面で、料金と日程付き'],
    ['k5', '- 知的財産：支払い後は成果物はクライアントのもの、自分のツールは自分のもの'],
    ['k6', '- 秘密保持'],
    ['k7', '- 責任上限：通常は受け取った報酬額まで'],
    ['k8', '- 解約：予告期間、作業済み分は支払い'],
    ['', ''],
    ['st', '# 構成'],
    ['st1', '- 基本契約：法的条件を一度だけ締結'],
    ['st2', '- 個別契約（SOW）：プロジェクトごとに 1 枚'],
    ['', ''],
    ['ed', '# 注意'],
    ['ed1', '- 一般的な学習用の情報で、法的助言ではありません'],
    ['ed2', '- テンプレートは一度弁護士に確認してもらう']
  ], 'contract-essentials');
  var CE_K = ['当事者、日付、期間', '範囲と成果物', '検収：5 営業日', '支払い：着手金 30%、30 日以内',
    '変更依頼：書面＋見積もり', '知的財産：全額支払いで移転', '秘密保持', '責任上限：報酬額まで', '解約：14 日前に予告'];
  /* each event: [clause index, client says, how the clause helps, shield label] */
  var CE_EV = [
    [1, '「モバイルアプリも追加できますか？ちょっとしたものです」', 'アプリは<b>範囲外</b>です。独自の料金と日程を持つ変更依頼になります。', '範囲'],
    [2, '「確認は来月にします」', '<b>5 営業日</b>以内に指摘がなければ検収済みとなり、請求できます。', '検収'],
    [3, '「経理が忙しいので、支払いは 45 日遅れます」', '契約では<b>30 日以内</b>、遅延損害金ありです。30% の着手金があるので、リスクを全部負うことはありません。', '支払い'],
    [5, '「コードだけでなく、あなたの再利用ライブラリも欲しい」', '支払い後、<b>成果物はクライアントのもの</b>です。以前から持っている自分のツールは自分のもので、利用許諾を与えます。', 'IP'],
    [7, '「バグで売上が 500 万円減った。払ってほしい」', '<b>責任上限</b>により、支払う可能性のある額は、法律が認める範囲で、多くは受け取った報酬額までに限られます。保険も助けになります。', '責任'],
    [8, '「明日でプロジェクトを中止します」', '<b>解約</b>条項により、14 日前の予告と、それまでの作業分の支払いが受けられます。', '解約']
  ];
  if (CE_K.length !== 9 || CE_EV.length !== 6 || CE_EV.some(function (e) { return !CE_K[e[0]]; })) throw new Error('contract-essentials: data');
  var ceDoc = CE_K.map(function (k, j) { return '<div class="fz-line gray" id="fz3-ce-k' + j + '"><i>' + (j + 1) + '</i><span>' + k + '</span></div>'; }).join('');
  var ceShield = CE_EV.map(function (e, j) { return '<span class="chip green hidden" id="fz3-ce-s' + j + '">✓ ' + e[3] + '</span>'; }).join('');
  var CE_SH = CE_EV.map(function (e, j) { return 'fz3-ce-s' + j; });
  var cePaint = painter('fz3-ce-doc fz3-ce-ev fz3-ce-fx fz3-ce-sh fz3-ce-st fz3-ce-ed fz3-ce-moral ' + CE_SH.join(' '));
  var ceHi = function (a, j) {
    a.rm(CE_K.map(function (k, i) { return 'fz3-ce-k' + i; }), 'fz-hi'); tone(a, CE_K.map(function (k, i) { return 'fz3-ce-k' + i; }), 'gray');
    if (j !== null) { a.add('fz3-ce-k' + j, 'fz-hi'); tone(a, 'fz3-ce-k' + j, 'blue'); }
  };
  var ceEvent = function (a, n) {
    var e = CE_EV[n];
    cePaint(a, 'fz3-ce-doc fz3-ce-ev fz3-ce-fx fz3-ce-sh ' + CE_SH.slice(0, n + 1).join(' '));
    ceHi(a, e[0]);
    a.set('fz3-ce-evt', e[1]); a.text('fz3-ce-fxt', e[2]);
    tone(a, 'fz3-ce-ev', 'red');
    a.send('fz3-ce-k' + e[0], 'fz3-ce-fx', '§' + (e[0] + 1));
  };
  S.push({
    level: 'adv', id: 'contract-essentials', title: '契約の基本', pillar: '法務', file: 'contract-essentials.md',
    tag: '書面の契約があれば、よくある<b>フリーランスのトラブル</b>も、すでに合意した条項の話になります。',
    code: ce.code,
    html:
      I('fz3-ce-doc', 20, 24, '<div class="hd">契約書 · Hoshino Logistics</div>' + ceDoc, { w: 300, cls: 'card gray fz3-doc hidden' }) +
      I('fz3-ce-ev', 350, 24, '<div class="hd">クライアントの言葉</div><div class="fz3-ev" id="fz3-ce-evt"></div>', { w: 430, cls: 'card red hidden' }) +
      I('fz3-ce-fx', 350, 138, '<div class="hd">契約書の内容</div><div class="fz3-fx" id="fz3-ce-fxt"></div>', { w: 430, cls: 'card green hidden' }) +
      I('fz3-ce-sh', 350, 262, '<div class="fz-cap">守られたこと</div><div class="fz3-shield">' + ceShield + '</div>', { w: 430, cls: 'hidden' }) +
      I('fz3-ce-st', 350, 24, '<div class="hd">2 層構成</div><div class="fz3-two">' +
        '<div class="purple"><b>基本契約</b>法的条件：支払い、知的財産、責任、終了。一度だけ締結。</div>' +
        '<div class="blue"><b>案件ごとの SOW</b>範囲、成果物、料金、日程。毎回 1 枚。</div></div>', { w: 430, cls: 'card purple hidden' }) +
      I('fz3-ce-ed', 350, 150, '<div class="hd">テンプレートを使う前に</div><div class="fz3-fx">これは一般的な学習用の情報で、<b>法的助言ではありません</b>。法律は国によって違います。テンプレートを一度弁護士に確認してもらい、それを使い回しましょう。</div>',
        { w: 430, cls: 'card amber hidden' }) +
      moral('fz3-ce-moral', '関係が良好なうちに、難しい点を合意する'),
    steps: [
      { line: ce.at('h', 'h2'), say: 'クライアントは「とりあえず始めましょう、信頼していますから」と言います。信頼は大切ですが、<b>書面にしておく</b>ことで、問題が起きても信頼を保てます。', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-ev'); ceHi(a, null); tone(a, 'fz3-ce-ev', 'amber');
        a.text('fz3-ce-evt', '「とりあえず始めましょう。信頼していますから」');
      }, wait: 3800 },
      { line: ce.at('cl', 'k1', 'k4'), say: '話し合っていない依頼が来ました。<b>範囲</b>の条項で範囲外とわかるので、料金付きの<b>変更依頼</b>になります。', run: function (a) {
        ceEvent(a, 0); a.add('fz3-ce-k4', 'fz-hi'); tone(a, 'fz3-ce-k4', 'blue');
      }, wait: 4000 },
      { line: ce.at('k2'), say: '納品後、クライアントから返事がありません。<b>検収</b>期間があれば、沈黙のせいで請求がいつまでも止まることはありません。', run: function (a) {
        ceEvent(a, 1);
      }, wait: 3800 },
      { line: ce.at('k3'), say: '<b>支払い条件</b>：着手金、支払期日、遅延損害金を決めておけば、最初の請求の前に期待がそろいます。', run: function (a) {
        ceEvent(a, 2);
      }, wait: 3800 },
      { line: ce.at('k5'), say: '誰が何を持つ？ クライアントは<b>支払い後に成果物</b>を得て、再利用できるツールは自分のものです。', run: function (a) {
        ceEvent(a, 3);
      }, wait: 3800 },
      { line: ce.at('k7'), say: 'バグで大きな損失が出ました。<b>責任上限</b>があれば、一度のミスで事業が終わることはありません。', run: function (a) {
        ceEvent(a, 4);
      }, wait: 3800 },
      { line: ce.at('k8'), say: 'プロジェクトが突然止まります。<b>解約</b>条項で、予告期間と作業済み分の支払いが得られます。', run: function (a) {
        ceEvent(a, 5);
      }, wait: 3800 },
      { line: ce.at('st', 'st1', 'st2'), say: '<b>2 層</b>で軽く保ちましょう。一度だけ結ぶ基本契約と、案件ごとに 1 枚の個別契約（SOW）です。', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-st fz3-ce-sh ' + CE_SH.join(' ')); ceHi(a, null);
      }, wait: 4000 },
      { line: ce.at('ed', 'ed1', 'ed2'), say: '法律は国によって違うので、これはチェックリストとして使い、<b>法的助言ではありません</b>。テンプレートは一度弁護士に確認してもらいましょう。', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-st fz3-ce-ed'); ceHi(a, null);
      }, wait: 3800 },
      { say: '関係が良好なうちに<b>難しい点</b>を合意しましょう。', run: function (a) {
        cePaint(a, 'fz3-ce-doc fz3-ce-st fz3-ce-ed fz3-ce-moral'); ceHi(a, null);
      }, wait: 3200 }
    ]
  });

  /* ======================= 8. Stopping Scope Creep ======================= */
  var sc = notes([
    ['h', '# スコープクリープを止める'],
    ['h2', '小さな「ちょっとしたお願い」が積み重なり、大きな無償作業になる'],
    ['', ''],
    ['deal', '# 契約内容（料金の課より）'],
    ['deal1', '- 固定料金 ¥637,500、予算 75 時間'],
    ['deal2', '- 基本作業は 60 時間で完了：¥10,625/時'],
    ['', ''],
    ['asks', '# 追加の依頼'],
    ['a1', '- 「フィルターをもう 1 つ？」+4 時間'],
    ['a2', '- 「Excel 出力？」+6 時間 · 「色の変更？」+3 時間'],
    ['a3', '- 「ダッシュボードをもう 1 つ？」+8 時間 · 毎週の会議 +5 時間'],
    ['sum', '- 26 時間が無償：単価は ¥7,413/時に低下'],
    ['', ''],
    ['cr', '# 変更依頼の流れ'],
    ['cr1', '- 記録 → 見積もり → 料金 → 書面で承認 → 日程'],
    ['bill', '- 本当の変更は請求：19 時間 × ¥8,500 = ¥161,500'],
    ['gw', '- 小さなサービス（7 時間）は、はっきり伝える'],
    ['', ''],
    ['res', '# 結果'],
    ['res1', '- ¥799,000 ÷ 86 時間 = ¥9,291/時、最低単価を上回る']
  ], 'scope-creep');
  var SC_PRICE = 637500, SC_BUDGET = 75, SC_BASE = 60, SC_RATE = 8500, SC_FLOOR = 8300;
  var SC_ASK = [['フィルター追加', 4, 0], ['Excel 出力', 6, 1], ['色の変更', 3, 0], ['2 つ目のダッシュボード', 8, 1], ['毎週の会議', 5, 1]];
  var scSum = function (n) { var t = SC_BASE; for (var k = 0; k < n; k++) t += SC_ASK[k][1]; return t; };
  var SC_HOURS = scSum(5), SC_CREEP = SC_HOURS - SC_BASE;
  var SC_BILLH = SC_ASK.filter(function (x) { return x[2]; }).reduce(function (s, x) { return s + x[1]; }, 0);
  var SC_FREEH = SC_CREEP - SC_BILLH, SC_BILL = SC_BILLH * SC_RATE, SC_REV = SC_PRICE + SC_BILL;
  var scRate = function (rev, h) { return Math.round(rev / h); };
  if (SC_HOURS !== 86 || SC_CREEP !== 26 || SC_BILLH !== 19 || SC_FREEH !== 7 || SC_BILL !== 161500 || SC_REV !== 799000 ||
    scRate(SC_PRICE, SC_BASE) !== 10625 || scRate(SC_PRICE, SC_HOURS) !== 7413 || scRate(SC_REV, SC_HOURS) !== 9291 ||
    scRate(SC_PRICE, scSum(1)) !== 9961 || scRate(SC_PRICE, scSum(3)) !== 8733 || SC_CREEP * SC_RATE !== 221000) throw new Error('scope-creep: data');
  var SC_PX = 7; /* px per hour, 0..100 h */
  var scBlk = function (id, from, h, label, cls) {
    return '<div class="fz3-blk ' + cls + '" id="' + id + '" style="left:' + (from * SC_PX) + 'px;width:' + (h * SC_PX) + 'px">' + label + '</div>';
  };
  var scBlocks = scBlk('fz3-sc-b', 0, SC_BASE, F('基本作業 {h} 時間', { h: SC_BASE }), 'green') +
    SC_ASK.map(function (x, k) { return scBlk('fz3-sc-x' + k, scSum(k), x[1], '+' + x[1], 'amber hidden'); }).join('');
  var SC_X = SC_ASK.map(function (x, k) { return 'fz3-sc-x' + k; });
  var scList = SC_ASK.map(function (x, k) {
    return '<div class="fz-line amber fz3-ask hidden" id="fz3-sc-l' + k + '"><span>' + x[0] + ' · ' + x[1] + ' h</span><em id="fz3-sc-e' + k + '">無償？</em></div>';
  }).join('');
  var SC_L = SC_ASK.map(function (x, k) { return 'fz3-sc-l' + k; });
  var scPaint = painter('fz3-sc-bar fz3-sc-list fz3-sc-g fz3-sc-cr fz3-sc-moral ' + SC_X.join(' ') + ' ' + SC_L.join(' '));
  var scUpto = function (n) { return SC_X.slice(0, n).concat(SC_L.slice(0, n)).join(' '); };
  var scGauge = function (a, rev, h) {
    var r = scRate(rev, h);
    a.text('fz3-sc-rev', yen(rev)); a.text('fz3-sc-hrs', h + ' h'); a.set('fz3-sc-rate', yen(r));
    tone(a, 'fz3-sc-rl', r < SC_FLOOR ? 'red' : 'green');
  };
  var scScale = [0, 25, 50, 75, 100].map(function (h) { return '<span style="left:' + (h * SC_PX) + 'px">' + h + ' h</span>'; }).join('');
  S.push({
    level: 'adv', id: 'scope-creep', title: 'スコープクリープを止める', pillar: '納品', file: 'scope-creep.md',
    tag: '小さなお願いは積み重なります。<b>変更依頼</b>の習慣が、単価と関係の両方を守ります。',
    code: sc.code,
    html:
      I('fz3-sc-bar', 20, 26, '<div class="hd">固定料金案件の作業時間</div><div class="fz3-track" style="width:' + (100 * SC_PX) + 'px">' + scBlocks +
        '<div class="fz3-budget" style="left:' + (SC_BUDGET * SC_PX) + 'px"><span>' + F('予算 {h} 時間', { h: SC_BUDGET }) + '</span></div></div>' +
        '<div class="fz3-scale" style="width:' + (100 * SC_PX) + 'px">' + scScale + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('fz3-sc-list', 20, 150, '<div class="hd">「ちょっとだけ…？」</div>' + scList, { w: 350, cls: 'card amber hidden' }) +
      I('fz3-sc-g', 400, 150, '<div class="hd">実質単価</div>' +
        '<div class="fz-line gray"><span>売上</span><b id="fz3-sc-rev"></b></div>' +
        '<div class="fz-line gray"><span>作業時間</span><b id="fz3-sc-hrs"></b></div>' +
        '<div class="fz-line green fz-hi" id="fz3-sc-rl"><span>' + F('時間あたり（最低 {f}）', { f: yen(SC_FLOOR) }) + '</span><b id="fz3-sc-rate"></b></div>',
        { w: 380, cls: 'card blue hidden' }) +
      I('fz3-sc-cr', 400, 296, '<div class="hd">変更依頼</div><div class="fz3-flow">' +
        '<span class="chip blue">記録</span><b>→</b><span class="chip blue">見積もり</span><b>→</b><span class="chip blue">料金</span><b>→</b>' +
        '<span class="chip green">承認</span><b>→</b><span class="chip purple">日程</span></div>', { w: 380, cls: 'card purple hidden' }) +
      moral('fz3-sc-moral', '変更にはすべて、名前と料金と書面の承認を'),
    steps: [
      { line: sc.at('h', 'deal', 'deal1', 'deal2'), say: F('固定料金のダッシュボード：{p}、予算 75 時間。基本作業は {h} 時間で、時間あたり <b>{r}</b> でした。', { p: yen(SC_PRICE), h: SC_BASE, r: yen(scRate(SC_PRICE, SC_BASE)) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g'); scGauge(a, SC_PRICE, SC_BASE);
      }, wait: 3800 },
      { line: sc.at('asks', 'a1'), say: F('「<b>フィルターをもう 1 つ</b>追加できますか？」4 時間です。引き受けると感じよく思えます。単価：{r}。', { r: yen(scRate(SC_PRICE, scSum(1))) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(1)); scGauge(a, SC_PRICE, scSum(1));
      }, wait: 3600 },
      { line: sc.at('a2'), say: F('続いて <b>Excel 出力</b>と<b>色の変更</b>。さらに 9 時間、書類はまだなし。単価：{r}。', { r: yen(scRate(SC_PRICE, scSum(3))) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(3)); scGauge(a, SC_PRICE, scSum(3));
      }, wait: 3600 },
      { line: sc.at('a3', 'sum'), say: F('<b>2 つ目のダッシュボード</b>と毎週の会議で予算を超えます。{h} 時間では {r} で、<b>最低単価を下回ります</b>。', { h: SC_HOURS, r: yen(scRate(SC_PRICE, SC_HOURS)) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(5)); scGauge(a, SC_PRICE, SC_HOURS);
        tone(a, SC_X.slice(3).join(' '), 'red');
      }, wait: 4000 },
      { line: sc.at('sum'), say: F('どの依頼も大きくはなく、誰も数えていませんでした。合計 {h} 時間、約 <b>{v}</b> の無償作業です。', { h: SC_CREEP, v: yen(SC_CREEP * SC_RATE) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list ' + scUpto(5)); a.flash(SC_X.join(' '));
      }, wait: 3800 },
      { line: sc.at('cr', 'cr1'), say: '対策は軽い<b>変更依頼</b>の習慣です。依頼を記録し、見積もり、料金を出し、書面で承認をもらってから日程を決めます。', run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5));
      }, wait: 4000 },
      { line: sc.at('bill'), say: F('Excel 出力、2 つ目のダッシュボード、会議は本当の変更です：{h} 時間 × {r} = <b>{b}</b>。始める前にメールで合意します。', { h: SC_BILLH, r: yen(SC_RATE), b: yen(SC_BILL) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5));
        SC_ASK.forEach(function (x, k) {
          if (!x[2]) return;
          a.rm('fz3-sc-x' + k, 'amber red'); a.add('fz3-sc-x' + k, 'blue'); tone(a, 'fz3-sc-l' + k, 'blue'); a.text('fz3-sc-e' + k, '請求');
        });
      }, wait: 4000 },
      { line: sc.at('gw'), say: F('小さな 2 つ（{h} 時間）は<b>サービス</b>とし、「この 2 つは無料です」と伝えます。これで期待ではなく贈り物になります。', { h: SC_FREEH }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5));
        SC_ASK.forEach(function (x, k) {
          if (x[2]) return;
          a.rm('fz3-sc-x' + k, 'amber red'); a.add('fz3-sc-x' + k, 'gray'); tone(a, 'fz3-sc-l' + k, 'gray'); a.text('fz3-sc-e' + k, 'サービス');
        });
      }, wait: 4000 },
      { line: sc.at('res', 'res1'), say: F('同じ時間で結果が変わります：{h} 時間で {v}、時間あたり <b>{r}</b> で、最低単価を上回ります。', { v: yen(SC_REV), h: SC_HOURS, r: yen(scRate(SC_REV, SC_HOURS)) }), run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr ' + scUpto(5)); scGauge(a, SC_REV, SC_HOURS);
      }, wait: 3800 },
      { say: '変更にはすべて<b>名前と料金と書面の承認</b>を。', run: function (a) {
        scPaint(a, 'fz3-sc-bar fz3-sc-g fz3-sc-list fz3-sc-cr fz3-sc-moral ' + scUpto(5));
      }, wait: 3200 }
    ]
  });

  /* ======================= 9. Cash Flow and Getting Paid ======================= */
  var cf = notes([
    ['h', '# キャッシュフローと入金'],
    ['h2', '利益の出る案件でも、手元の現金がなくなることがある'],
    ['', ''],
    ['base', '# 出発点（例）'],
    ['base1', '- 費用：月 ¥450,000 · 貯金 ¥900,000'],
    ['base2', '- 案件：¥1,200,000、4 月〜6 月'],
    ['', ''],
    ['terms', '# 支払い条件'],
    ['terms1', '- 月末締め翌月末払い：月末で締め、'],
    ['terms2', '  翌月末に支払い'],
    ['', ''],
    ['a', '# A：最後に一括請求'],
    ['a1', '- 7 月 31 日入金 · 6 月残高 −¥450,000'],
    ['b', '# B：着手金 30%＋マイルストーン'],
    ['b1', '- 契約時に着手金、その後マイルストーンで 40% と 30%'],
    ['b2', '- 案件中の最低残高：¥390,000'],
    ['same', '- 合計は同じで、落ち込みなし'],
    ['', ''],
    ['hab', '# 習慣'],
    ['hab1', '- マイルストーンが検収された日に請求'],
    ['hab2', '- 新規クライアントからは着手金'],
    ['hab3', '- 支払期日の翌日に丁寧なリマインド'],
    ['run', '- 費用の 3〜6 か月分を蓄えておく']
  ], 'cash-flow');
  var CF_COST = 450, CF_START = 900, CF_PROJ = 1200; /* thousands of yen */
  var CF_M = ['4月', '5月', '6月', '7月'];
  var CF_INA = [0, 0, 0, 1200], CF_INB = [360, 480, 0, 360];
  var cfRun = function (ins) { var b = CF_START; return ins.map(function (v) { b += v - CF_COST; return b; }); };
  var CF_A = cfRun(CF_INA), CF_B = cfRun(CF_INB);
  var CF_RUNWAY = CF_START / CF_COST;
  var CF_BMIN = Math.min.apply(null, CF_B.slice(0, 3)); /* lowest balance while the project runs */
  if (CF_A.join() !== '450,0,-450,300' || CF_B.join() !== '810,840,390,300' || CF_RUNWAY !== 2 ||
    CF_INB.reduce(function (s, v) { return s + v; }, 0) !== CF_PROJ || CF_INB[0] !== Math.round(CF_PROJ * 0.3) || CF_INB[1] !== Math.round(CF_PROJ * 0.4) ||
    CF_BMIN !== 390) throw new Error('cash-flow: data');
  var k1 = function (v) { return (v < 0 ? '−¥' : '¥') + Math.abs(v * 1000).toLocaleString('en-US'); };
  var kM = function (v) { return '¥' + (v / 1000) + 'M'; };
  var kShort = function (v) { return (v < 0 ? '−' : '') + Math.abs(v) + 'k'; };
  /* chart: zero at y 140, 0.13 px per ¥1k */
  var CF_Z = 140, CF_K = 0.13;
  var cfGeo = function (v) { var h = Math.max(2, Math.round(Math.abs(v) * CF_K)); return v >= 0 ? { top: CF_Z - h, h: h } : { top: CF_Z, h: h }; };
  var cfBar = function (id, x, v, cls) {
    var g = cfGeo(v);
    return '<div class="fz3-cb ' + cls + '" id="' + id + '" style="left:' + x + 'px;top:' + g.top + 'px;height:' + g.h + 'px"></div>' +
      '<div class="fz3-cv ' + cls + '" id="' + id + 'v" style="left:' + (x - 15) + 'px;top:' + (v >= 0 ? g.top - 14 : g.top + g.h + 3) + 'px">' + kShort(v) + '</div>';
  };
  var cfX = function (g) { return 16 + g * 92; };
  var cfChart = cfBar('fz3-cf-s', cfX(0) + 21, CF_START, 'gray') + '<div class="fz3-cm" style="left:' + (cfX(0)) + 'px;top:214px">開始</div>' +
    CF_M.map(function (m, k) {
      var x = cfX(k + 1);
      return cfBar('fz3-cf-a' + k, x + 4, CF_A[k], CF_A[k] < 0 ? 'red hidden' : 'amber hidden') + cfBar('fz3-cf-b' + k, x + 38, CF_B[k], 'green hidden') +
        '<div class="fz3-cm" style="left:' + x + 'px;top:214px">' + m + '</div>';
    }).join('') + '<div class="fz3-zero" style="top:' + CF_Z + 'px"></div>';
  var CF_AIDS = [], CF_BIDS = [];
  CF_M.forEach(function (m, k) { CF_AIDS.push('fz3-cf-a' + k, 'fz3-cf-a' + k + 'v'); CF_BIDS.push('fz3-cf-b' + k, 'fz3-cf-b' + k + 'v'); });
  var cfPaint = painter('fz3-cf-chart fz3-cf-base fz3-cf-run fz3-cf-terms fz3-cf-hab fz3-cf-pa fz3-cf-pb fz3-cf-moral ' + CF_AIDS.join(' ') + ' ' + CF_BIDS.join(' '));
  var CF_AS = CF_AIDS.join(' '), CF_BS = CF_BIDS.join(' ');
  S.push({
    level: 'adv', id: 'cash-flow', title: 'キャッシュフローと入金', pillar: 'お金', file: 'cash-flow.md',
    tag: '利益は現金ではありません。<b>いつ</b>入金されるかで、家賃を払えるかが決まります。',
    code: cf.code,
    html:
      I('fz3-cf-chart', 20, 26, '<div class="hd">月末の口座残高</div>' +
        '<div class="fz3-leg"><span><i style="background:var(--amber)"></i>A：最後に一括請求</span><span><i style="background:var(--green)"></i>B：着手金＋マイルストーン</span></div>' +
        '<div class="fz3-cf">' + cfChart + '</div>', { w: 500, cls: 'card gray hidden' }) +
      I('fz3-cf-base', 540, 26, '<div class="hd">出発点</div>' +
        '<div class="field"><i>月の費用</i><b>' + k1(CF_COST) + '</b></div>' +
        '<div class="field"><i>貯金</i><b>' + k1(CF_START) + '</b></div>' +
        '<div class="field hidden" id="fz3-cf-proj"><i>案件</i><b>' + k1(CF_PROJ) + '</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('fz3-cf-terms', 540, 168, '<div class="hd">月末締め翌月末払い</div><div class="fz-cap">月末で締め、翌月末に支払い</div>' +
        '<div class="fz3-tl"><div class="blue"><b>6/30</b>最終請求</div><div class="green"><b>7/31</b>入金</div></div>', { w: 240, cls: 'card purple hidden' }) +
      I('fz3-cf-hab', 540, 168, '<div class="hd">習慣</div>' +
        '<div class="fz-line green"><span>検収日に請求</span></div>' +
        '<div class="fz-line green"><span>新規は着手金</span></div>' +
        '<div class="fz-line green"><span>期日後にリマインド</span></div>', { w: 240, cls: 'card green hidden' }) +
      I('fz3-cf-run', 540, 318, '<div class="fz-cap">蓄えの目標：3〜6 か月分</div><div class="fz-big" style="font-size:19px">' + kM(CF_COST * 3) + ' – ' + kM(CF_COST * 6) + '</div>', { w: 240, cls: 'card amber hidden' }) +
      I('fz3-cf-pa', 20, 336, '<span class="chip amber">A：7/31 ' + k1(CF_PROJ) + '</span>', { w: 500, cls: 'hidden' }) +
      I('fz3-cf-pb', 20, 366, '<span class="chip green">B：4/30 ' + k1(CF_INB[0]) + ' · 5/31 ' + k1(CF_INB[1]) + ' · 7/31 ' + k1(CF_INB[3]) + '</span>', { w: 500, cls: 'hidden' }) +
      moral('fz3-cf-moral', '利益だけでなく現金を計画する：段階的に入金を'),
    steps: [
      { line: cf.at('h', 'base', 'base1'), say: F('月の費用は {c}、貯金は {s}。余力は <b>{r} か月</b>です。', { c: k1(CF_COST), s: k1(CF_START), r: CF_RUNWAY }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base'); a.hide('fz3-cf-proj');
      }, wait: 3600 },
      { line: cf.at('base2'), say: F('朗報です。4 月から 6 月の <b>{p}</b> の案件です。費用を大きく上回るので、問題なし？', { p: k1(CF_PROJ) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base'); a.show('fz3-cf-proj'); a.flash('fz3-cf-proj');
      }, wait: 3400 },
      { line: cf.at('terms', 'terms1', 'terms2'), say: '日本企業の多くは<b>月末締め翌月末払い</b>です。月末で締め、翌月末に支払います。6 月 30 日の請求は 7 月 31 日に入金されます。', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms'); a.show('fz3-cf-proj');
      }, wait: 4200 },
      { line: cf.at('a', 'a1'), say: F('<b>プラン A</b>：案件の終わりに一括請求。毎月費用だけが出ていき、お金は 7 月に入ります。', {}), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa ' + CF_AS); a.show('fz3-cf-proj');
      }, wait: 3800 },
      { line: cf.at('a1'), say: F('6 月には残高が <b>{v}</b> になります。案件は黒字なのに、借りなければ家賃が払えません。', { v: k1(CF_A[2]) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa ' + CF_AS); a.show('fz3-cf-proj'); a.flash('fz3-cf-a2');
      }, wait: 3800 },
      { line: cf.at('b', 'b1'), say: 'プラン B：4 月の契約時に<b>着手金 30%</b>、4 月のマイルストーンで 40%、最後に 30%。後の 2 回は通常の支払い条件です。', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 4000 },
      { line: cf.at('b2', 'same'), say: F('どちらのプランも 7 月末は {e} です。しかし B は案件中、<b>{m}</b> を下回りません。同じお金で、危機なしです。', { e: k1(CF_B[3]), m: k1(CF_BMIN) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-terms fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj'); a.flash('fz3-cf-b2');
      }, wait: 3800 },
      { line: cf.at('hab', 'hab1', 'hab2', 'hab3'), say: '現金を回す<b>習慣</b>：検収された日に請求し、新規クライアントには着手金をお願いし、支払期日の翌日に丁寧なリマインドを送ります。', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-hab fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 4200 },
      { line: cf.at('run'), say: F('そして費用の 3〜6 か月分の<b>蓄え</b>を持ちましょう。ここでは {lo}〜{hi} です。2 か月では少なすぎました。', { lo: k1(CF_COST * 3), hi: k1(CF_COST * 6) }), run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-hab fz3-cf-run fz3-cf-pa fz3-cf-pb ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 3800 },
      { say: '利益だけでなく<b>現金</b>を計画する：段階的に入金を。', run: function (a) {
        cfPaint(a, 'fz3-cf-chart fz3-cf-base fz3-cf-hab fz3-cf-run fz3-cf-pa fz3-cf-pb fz3-cf-moral ' + CF_AS + ' ' + CF_BS); a.show('fz3-cf-proj');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'contract-essentials': {
      facts: [
        ['基本契約（MSA）', 'あなたとクライアントの長期的な法的条件。一度だけ締結'],
        ['個別契約（SOW）', '案件ごとの書類：範囲、成果物、料金、日程、検収'],
        ['検収条項', 'クライアントがいつまでに、どう納品を承認するか'],
        ['知的財産の譲渡', '成果物の権利がクライアントに移るとき。多くは全額支払い時'],
        ['責任上限', '一方が相手に請求できる額の上限']
      ],
      pitfalls: [
        '「クライアントが急いでいるから」と契約締結前に作業を始める。',
        '知的財産、責任、支払いの条項を読まずにクライアントのテンプレートに署名する。',
        '「Web サイト」「サポート」のようなあいまいな言葉だけで、成果物の一覧がない。'
      ],
      uses: [
        '使い回せるテンプレート：基本契約 1 つと、案件ごとに 1 枚の SOW。',
        '問題が起きたときの落ち着いた話し合い：「第 5 条で合意した内容を見てみましょう」。'
      ],
      interview: [
        { q: '独立した人にとって最も大切な契約条項は？', a: '範囲と成果物、検収、着手金付きの支払い条件、変更依頼、知的財産の帰属、責任上限、作業済み分の支払いを伴う解約です。テンプレートは一度弁護士に確認してもらいます。' }
      ]
    },
    'scope-creep': {
      facts: [
        ['スコープクリープ', '予算や期間を増やさずに、合意した範囲を超えて作業が少しずつ増えること'],
        ['変更依頼', '見積もり、料金、新しい日程を付けた、書面での変更の依頼'],
        ['変更ログ', 'すべての依頼と、その大きさ、状況をまとめたシンプルな一覧'],
        ['サービス（好意）', '意図して無料で行う小さな追加作業。そうだと伝える']
      ],
      pitfalls: [
        '会議で「いいですよ、問題ありません」と言い、費用は後で考える。',
        '範囲の話を対立と考える。明確で感じのよい変更手順なら、クライアントは普通受け入れます。',
        '無料の追加を黙って行い、それが当たり前になる。'
      ],
      uses: [
        '固定料金の案件。無償の 1 時間ごとに実質単価が下がります。',
        '顧問契約：毎月の依頼と、含まれる時間を比べる。'
      ],
      interview: [
        { q: 'クライアントが今週 3 回目の「ちょっとしたこと」を頼んできました。何と言いますか？', a: 'お礼を言い、変更ログに記録し、簡単な見積もりと料金を伝え、始める前に書面で OK をもらいます。ごく小さなものはサービスにすることもありますが、そうだとはっきり伝えます。' }
      ]
    },
    'cash-flow': {
      facts: [
        ['キャッシュフロー', '毎月実際に入ってくるお金と出ていくお金'],
        ['支払い条件', '請求書をいつまでに支払うか。例：請求日から 30 日以内'],
        ['月末締め翌月末払い', '日本の慣習：月末で締め、翌月末に支払い'],
        ['着手金', '作業開始前に支払われる報酬の一部。新規クライアントでは 30〜50% が多い'],
        ['余力（ランウェイ）', '収入がなくても貯金で費用を払える月数']
      ],
      pitfalls: [
        '長い案件の最後に一度だけ請求する。',
        '検収後、請求書を送るまで何週間も待つ。',
        '大きな入金をすぐに使い、後で払う税金を忘れる。'
      ],
      uses: [
        'すべての提案書と契約書で支払いスケジュールを決める。',
        'シンプルな月次の資金計画：入金予定、出ていく費用、月末残高。'
      ],
      interview: [
        { q: '案件は黒字なのに、口座がほぼ空です。何が問題でしたか？', a: 'タイミングです。収入が費用より遅れて入ってきます。着手金とマイルストーン払い、すぐの請求、明確な支払い条件、数か月分の蓄えで解決します。' }
      ]
    }
  });
})();
