/* React track: Real world lessons (level 'pro'): a stale-closure / effect-loop incident, accessible components,
 * testing components, structuring a mid-size app.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and every step sets its values),
 * so jumping lands on the same picture as playback. Every class and id starts with treact-p- (CSS: realworld.css).
 * All people, companies and figures are fictional examples; numbers come from the fixed data and are checked. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.split(' ');
      var off = all.split(' ').filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      a.show(shown);
    };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'treact-p-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };
  var S = [];

  /* ======================= 1. Incident: stale closure & effect loop ======================= */
  var SC_TICKS = [1, 2, 3, 4, 5];                       /* seconds after mount */
  var SC_EXP = SC_TICKS.map(function (t) { return 0 + t; });
  var SC_STALE = SC_TICKS.map(function () { return 0 + 1; });   /* count is always 0 in the closure */
  var SC_LAT_MS = 200, SC_TABS = 6, SC_BEFORE = 12;      /* one round trip per 200 ms, 6 open tabs, normal rate */
  var SC_LOOP = 60000 / SC_LAT_MS * SC_TABS;
  var SC_REQ = [SC_BEFORE, SC_LOOP, SC_BEFORE];
  if (SC_LOOP !== 1800 || SC_LOOP / SC_BEFORE !== 150 || SC_EXP.join() !== '1,2,3,4,5' || SC_STALE.join() !== '1,1,1,1,1') throw new Error('stale-closure: data');
  var scCells = ids('treact-p-sc-a', SC_TICKS.length);
  var scNodes = ids('treact-p-sc-n', 4), scWires = ids('treact-p-sc-w', 4);
  var SC_ALL = 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt treact-p-sc-moral ' + scNodes.join(' ');
  var scPaint = painter(SC_ALL);
  var scTicks = function (a, vals, tn) { scCells.forEach(function (id, i) { a.text(id, vals ? String(vals[i]) : '–'); tone(a, id, vals ? tn : ''); }); };
  var scBars = function (a, n) {
    SC_REQ.forEach(function (v, i) {
      a.css('treact-p-sc-r' + i + 'b', 'width', i < n ? (100 * v / SC_LOOP).toFixed(1) + '%' : '0%');
      a.text('treact-p-sc-r' + i + 'v', i < n ? comma(v) : '–');
    });
  };
  var scLoop = function (a, on, tn) {
    if (on) { a.show(scNodes); a.add(scWires, 'drawn'); tone(a, scNodes, tn); } else { a.hide(scNodes); a.rm(scWires, 'drawn'); }
  };
  var tickRow = function (label, vals, idp) {
    return '<div class="treact-p-trow"><span class="treact-p-k">' + label + '</span>' + vals.map(function (v, i) {
      return '<span class="treact-p-tk"' + (idp ? ' id="' + idp + i + '"' : '') + '>' + v + '</span>';
    }).join('') + '</div>';
  };
  var NODE = [[420, 44, 'render'], [640, 44, 'effect runs'], [640, 176, 'fetchSales()'], [420, 176, 'setRows(data)']];

  S.push({
    level: 'pro', id: 'stale-closure', title: '障害対応：古いクロージャとエフェクトのループ', pillar: 'デバッグ', file: 'Dashboard.jsx',
    tag: '1 回のデプロイで起きた典型的なフックのバグ 2 つ：<b>古い値</b>を読み続けるインターバルと、毎回のレンダーで依存値が変わり<b>フェッチのループ</b>を起こすエフェクトです。',
    code: [
      '// KumoMart ops dashboard (fictional)',
      'function LiveOrders() {',
      '  const [count, setCount] = useState(0);',
      '  useEffect(() => {',
      '    const id = setInterval(() => {',
      '      setCount(count + 1); // BUG: count is 0 here',
      '    }, 1000);',
      '    return () => clearInterval(id);',
      '  }, []);',
      '  // FIX: setCount(c => c + 1)',
      '}',
      '',
      'function Sales({ region }) {',
      '  const [rows, setRows] = useState([]);',
      '  const filters = { region, days: 7 }; // new each render',
      '  useEffect(() => {',
      '    fetchSales(filters).then(setRows);',
      '  }, [filters]); // BUG: always a new object',
      '  // FIX: useEffect(() => {',
      '  //   fetchSales({ region, days: 7 }).then(setRows);',
      '  // }, [region]);',
      '}'
    ].join('\n'),
    html: svg(
      wire('treact-p-sc-w0', 'M 542 62 L 638 62') +
      wire('treact-p-sc-w1', 'M 740 82 L 740 174') +
      wire('treact-p-sc-w2', 'M 638 194 L 542 194') +
      wire('treact-p-sc-w3', 'M 440 174 L 440 82')) +
      I('treact-p-sc-hl', 20, 8, 'KumoMart 運用ダッシュボード · 障害 <b>INC-214</b>（架空）', { cls: 'label hidden' }) +
      I('treact-p-sc-tk', 20, 34, '<div class="hd">&lt;LiveOrders /&gt; · 1 秒ごとに更新</div>' +
        tickRow('秒', SC_TICKS) + tickRow('期待値', SC_EXP) + tickRow('画面の表示', SC_TICKS.map(function () { return '–'; }), 'treact-p-sc-a'),
        { w: 370, cls: 'card blue hidden' }) +
      I('treact-p-sc-rq', 20, 214, '<div class="hd">&lt;Sales /&gt; · 1 分あたりの API リクエスト</div>' +
        ['デプロイ前', 'デプロイ後', '修正後'].map(function (l, i) {
          return '<div class="treact-p-brow"><span class="treact-p-bl">' + l + '</span><span class="treact-p-bar"><i id="treact-p-sc-r' + i + 'b"></i></span>' +
            '<b class="treact-p-bv" id="treact-p-sc-r' + i + 'v">–</b></div>';
        }).join(''), { w: 370, cls: 'card purple hidden' }) +
      NODE.map(function (n, i) { return I('treact-p-sc-n' + i, n[0], n[1], n[2], { w: 120, h: 36, cls: 'treact-p-node hidden' }); }).join('') +
      I('treact-p-sc-obj', 470, 106, '<span id="treact-p-sc-objt">–</span>', { w: 250, cls: 'treact-p-chip red hidden' }) +
      noteBox('treact-p-sc-nt', 410, 240, 370) +
      moral('treact-p-sc-moral', '古い値なら更新関数を。ループなら毎回変わるものを探す。'),
    steps: [
      { line: [0, 1, 2], say: '<b>KumoMart</b>（架空）の障害です。月曜のデプロイ後、注文数のライブカウンターが <b>1</b> のまま止まり、API の通信量が急増しました。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-nt'); scLoop(a, false); scTicks(a, null); scBars(a, 0);
        note(a, 'treact-p-sc-nt', 'amber', '1 回のデプロイで症状が 2 つ。まずカウンター、次に通信量と、1 つずつ調べます。');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8], say: 'インターバルは 1 回だけ作られる（依存配列 <code>[]</code>）ため、コールバックは <code>count</code> が 0 だった最初のレンダーを閉じ込めた<b>クロージャ</b>です。毎回 0 + 1 = <b>1</b> をセットします。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-nt'); scLoop(a, false); scBars(a, 0);
        scTicks(a, SC_STALE, 'red');
        note(a, 'treact-p-sc-nt', 'red', 'コールバックはレンダー 1 の <code>count = 0</code> を見たままです。React は再レンダーしますが、この古い関数に新しい値は届きません。');
      }, wait: 3600 },
      { line: [5, 9], say: '修正は<b>関数型の更新</b> <code>setCount(c =&gt; c + 1)</code> です。React が最新の値を渡すので、コールバックは <code>count</code> を読む必要がなくなります。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-nt'); scLoop(a, false); scBars(a, 0);
        scTicks(a, SC_EXP, 'green');
        note(a, 'treact-p-sc-nt', 'green', 'カウンターは 1, 2, 3, 4, 5 と正しく増えます。依存値は増えないので、インターバルは今も 1 回だけ作られます。');
      }, wait: 3400 },
      { line: [12, 13, 16], say: '2 つ目の症状は売上パネルです。1 分あたりのリクエストが <b>' + comma(SC_BEFORE) + '</b> から <b>' + comma(SC_LOOP) + '</b> に増えました。通常の ' + (SC_LOOP / SC_BEFORE) + ' 倍です。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-nt'); scLoop(a, false); scTicks(a, SC_EXP, 'green');
        a.later(250, function () { scBars(a, 2); });
        note(a, 'treact-p-sc-nt', 'red', 'API チームの観測では、ダッシュボードだけで 1 分に ' + comma(SC_LOOP) + ' リクエスト。誰も何もクリックしていません。');
      }, wait: 3400 },
      { line: [14], say: '<code>filters</code> は<b>レンダーのたびに新しいオブジェクト</b>です。React は依存値を <code>Object.is</code> で比べるので、いつも「変わった」と判断されます。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt'); scLoop(a, false); scTicks(a, SC_EXP, 'green'); scBars(a, 2);
        tone(a, 'treact-p-sc-obj', 'red'); a.text('treact-p-sc-objt', 'Object.is(oldFilters, newFilters) → <b>false</b>');
        note(a, 'treact-p-sc-nt', 'amber', '中身は同じでも、毎回別のオブジェクトです。レンダー中に作るオブジェクト・配列・関数はすべて同じ動きをします。');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'エフェクトがフェッチし、<code>setRows</code> がレンダーを起こし、レンダーが新しい <code>filters</code> を作り、エフェクトがまた動く。<b>終わらないループ</b>です。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt ' + scNodes.join(' ')); scTicks(a, SC_EXP, 'green'); scBars(a, 2);
        scLoop(a, true, 'red');
        tone(a, 'treact-p-sc-obj', 'red'); a.text('treact-p-sc-objt', 'Object.is(oldFilters, newFilters) → <b>false</b>');
        a.send('treact-p-sc-n2', 'treact-p-sc-n3', 'rows', 'bad');
        note(a, 'treact-p-sc-nt', 'red', '1 往復 ' + SC_LAT_MS + ' ms → タブ 1 つで 1 分に ' + (60000 / SC_LAT_MS) + ' 回。× ' + SC_TABS + ' タブ = <b>' + comma(SC_LOOP) + '</b> リクエスト／分。');
      }, wait: 3800 },
      { line: [18, 19, 20], say: '修正：<b>プリミティブ値</b>（<code>[region]</code>）に依存させ、オブジェクトはエフェクトの中で作るか <code>useMemo</code> で包みます。region が同じならエフェクトはスキップされます。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-obj treact-p-sc-nt ' + scNodes.join(' ')); scTicks(a, SC_EXP, 'green');
        scLoop(a, true, 'green'); a.rm('treact-p-sc-w3', 'drawn');
        scBars(a, 3);
        tone(a, 'treact-p-sc-obj', 'green'); a.text('treact-p-sc-objt', 'Object.is("kanto", "kanto") → <b>true</b> · スキップ');
        note(a, 'treact-p-sc-nt', 'green', 'レンダーでエフェクトが再実行されなくなりました。通信量は 1 分あたり ' + comma(SC_BEFORE) + ' リクエストに戻りました。');
      }, wait: 3600 },
      { line: [3, 17], say: '再発防止：CI で <b>exhaustive-deps</b> の lint ルールをエラーにし、1 分あたりのリクエスト数にアラートを設定して、ループを数分で検知します。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-nt'); scTicks(a, SC_EXP, 'green'); scBars(a, 3); scLoop(a, false);
        note(a, 'treact-p-sc-nt', 'blue', '<b>eslint-plugin-react-hooks</b> は両方のバグを指摘します：抜けている <code>count</code> の依存値と、毎回変わるオブジェクトです。遅れて届くレスポンスを無視するクリーンアップも追加しましょう。');
      }, wait: 3800 },
      { line: [9, 20], say: '2 つのバグの根は同じです。エフェクトが見るのは<b>自分を作ったレンダー</b>の値です。', run: function (a) {
        scPaint(a, 'treact-p-sc-hl treact-p-sc-tk treact-p-sc-rq treact-p-sc-nt treact-p-sc-moral'); scTicks(a, SC_EXP, 'green'); scBars(a, 3); scLoop(a, false);
        note(a, 'treact-p-sc-nt', 'blue', '<b>eslint-plugin-react-hooks</b> は両方のバグを指摘します：抜けている <code>count</code> の依存値と、毎回変わるオブジェクトです。遅れて届くレスポンスを無視するクリーンアップも追加しましょう。');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Accessible components ======================= */
  var AY_SEV = ['red', 'amber', 'amber', 'blue', 'blue'];       /* critical, high, high, medium, medium */
  var AY_TASKS = 4, AY_KB_BEFORE = 1, AY_KB_AFTER = 4;
  var AY_CR = [3.1, 4.5, 7.2];                                   /* before, AA minimum, after */
  if (AY_KB_AFTER !== AY_TASKS || !(AY_CR[0] < AY_CR[1] && AY_CR[1] < AY_CR[2]) || AY_SEV.length !== 5) throw new Error('a11y: data');
  var AY_SEVL = ['重大', '高', '高', '中', '中'];
  var AY_TXT = [
    '予約ボタンが <code>&lt;div onClick&gt;</code>：フォーカスも Enter キーも不可',
    'カード番号の入力欄にラベルがない',
    '予約ダイアログ：フォーカスが背後のページに残る',
    '予約結果が読み上げられない',
    '灰色の補足テキストのコントラストが 3.1:1'
  ];
  var ayRows = ids('treact-p-ay-r', 5);
  var AY_ALL = 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt treact-p-ay-moral';
  var ayPaint = painter(AY_ALL);
  var ayFix = function (a, n) {
    ayRows.forEach(function (id, i) {
      a.text(id + 's', i < n ? '修正済' : '未対応');
      tone(a, id + 's', i < n ? 'green' : 'red');
    });
  };
  var aySr = function (a, html) { a.text('treact-p-ay-srt', html); };
  var ayFocus = function (a, n) {
    ['treact-p-ay-f0', 'treact-p-ay-f1', 'treact-p-ay-f2'].forEach(function (id, i) { tone(a, id, i < n ? (i === 1 ? 'purple' : 'green') : 'gray'); if (i < n) a.rm(id, 'dim'); else a.add(id, 'dim'); });
  };
  var ayScore = function (a, n) {
    a.text('treact-p-ay-c0', n > 0 ? AY_CR[0] + ':1 → <b>' + AY_CR[2] + ':1</b>' : AY_CR[0] + ':1');
    a.text('treact-p-ay-k0', n > 1 ? AY_KB_BEFORE + ' / ' + AY_TASKS + ' → <b>' + AY_KB_AFTER + ' / ' + AY_TASKS + '</b>' : AY_KB_BEFORE + ' / ' + AY_TASKS);
  };

  S.push({
    level: 'pro', id: 'a11y', title: 'アクセシブルなコンポーネント', pillar: 'アクセシビリティ', file: 'Booking.jsx',
    tag: '公立図書館の予約ページの監査です。<b>ネイティブ要素</b>を使い、すべての入力にラベルを付け、ダイアログの<b>フォーカス</b>を管理し、結果を読み上げ、キーボードで再テストします。',
    code: [
      '// Hikari City Library booking (fictional)',
      '// BEFORE: <div onClick={reserve}>Reserve</div>',
      '<button type="button" onClick={openDialog}>',
      '  Reserve',
      '</button>',
      '',
      '<label htmlFor="card">Library card no.</label>',
      '<input id="card" value={card} onChange={onCard} />',
      '',
      'function BookingDialog({ open, onClose, children }) {',
      '  const ref = useRef(null);',
      '  useEffect(() => {',
      '    if (open) ref.current.showModal();',
      '    else ref.current.close();',
      '  }, [open]);',
      '  return <dialog ref={ref} onClose={onClose}>{children}</dialog>;',
      '}',
      '',
      '<p role="status">{message}</p>  // polite live region'
    ].join('\n'),
    html:
      I('treact-p-ay-hl', 20, 8, 'ひかり市立図書館（架空）· 公開前のアクセシビリティ監査', { cls: 'label hidden' }) +
      I('treact-p-ay-tb', 20, 34, '<div class="hd">監査の指摘事項</div>' + AY_TXT.map(function (t, i) {
        return '<div class="treact-p-arow" id="treact-p-ay-r' + i + '"><span class="treact-p-an">' + (i + 1) + '</span><span class="treact-p-at">' + t + '</span>' +
          '<span class="treact-p-sev ' + AY_SEV[i] + '">' + AY_SEVL[i] + '</span><span class="treact-p-st red" id="treact-p-ay-r' + i + 's">未対応</span></div>';
      }).join(''), { w: 470, cls: 'card gray hidden' }) +
      I('treact-p-ay-sr', 510, 34, '<div class="hd">スクリーンリーダーの読み上げ</div><div class="treact-p-say" id="treact-p-ay-srt">–</div>', { w: 270, cls: 'card purple hidden' }) +
      I('treact-p-ay-fc', 510, 150, '<div class="hd">キーボードフォーカス</div><div class="treact-p-fpath">' +
        '<span class="treact-p-chip" id="treact-p-ay-f0">Reserve</span><i>→</i><span class="treact-p-chip" id="treact-p-ay-f1">dialog</span><i>→</i>' +
        '<span class="treact-p-chip" id="treact-p-ay-f2">Reserve</span></div>', { w: 270, cls: 'card blue hidden' }) +
      I('treact-p-ay-sc', 20, 306, '<div class="field"><i>補足文のコントラスト（AA: 4.5:1）</i><b id="treact-p-ay-c0">–</b></div>' +
        '<div class="field"><i>キーボードだけでできる操作</i><b id="treact-p-ay-k0">–</b></div>', { w: 470, cls: 'card green hidden' }) +
      noteBox('treact-p-ay-nt', 510, 252, 270) +
      moral('treact-p-ay-moral', 'まずネイティブ要素。ARIA は足りない所だけに。'),
    steps: [
      { line: [0], say: 'ひかり市（架空）は公立図書館を運営しています。公開前に、日本のウェブアクセシビリティ規格 <b>JIS X 8341-3</b> に基づく監査で、予約コンポーネントに <b>5</b> 件の問題が見つかりました。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-nt'); ayFix(a, 0); ayFocus(a, 0); ayScore(a, 0);
        note(a, 'treact-p-ay-nt', 'amber', '日本の公共機関のサイトにはこの規格への対応が求められます。内容は WCAG 2.0 と一致するので、同じ修正が世界中で通用します。');
      }, wait: 3800 },
      { line: [1, 2, 3, 4], say: '<code>onClick</code> を付けた <code>&lt;div&gt;</code> は Tab で移動できず、Enter も効きません。本物の <code>&lt;button&gt;</code> なら、フォーカス・キー操作・ロールが最初から付いてきます。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-nt'); ayFix(a, 1); ayFocus(a, 0); ayScore(a, 0);
        aySr(a, '修正前：「Reserve」（Tab で飛ばされる）<br>修正後：「Reserve、<b>ボタン</b>」');
        note(a, 'treact-p-ay-nt', 'green', '指摘 1 はタグ 1 つで解決。div に <code>role</code>・<code>tabIndex</code>・キー処理を足すと、はるかに多くのコードが要ります。');
      }, wait: 3600 },
      { line: [6, 7], say: '<code>htmlFor</code> と <code>id</code> で <code>&lt;label&gt;</code> を入力欄に結び付けます。スクリーンリーダーが何を入力するか読み上げ、ラベルをクリックすると入力欄にフォーカスが移ります。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-nt'); ayFix(a, 2); ayFocus(a, 0); ayScore(a, 0);
        aySr(a, '「図書館カード番号、<b>編集テキスト</b>」');
        note(a, 'treact-p-ay-nt', 'green', 'プレースホルダーはラベルの代わりになりません。入力を始めると消えてしまいます。');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13, 14, 15], say: '<code>showModal()</code> で開いたネイティブの <code>&lt;dialog&gt;</code> は、フォーカスを中へ移し、背後のページを<b>操作不可（inert）</b>にし、Escape で閉じます。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-nt'); ayFix(a, 2); ayFocus(a, 2); ayScore(a, 0);
        aySr(a, '「枠を予約、<b>ダイアログ</b>」');
        note(a, 'treact-p-ay-nt', 'blue', 'Tab はダイアログの中だけを巡回します。div で自作した「モーダル」では、独自のフォーカストラップが必要です。');
      }, wait: 3600 },
      { line: [13, 15], say: 'ダイアログを閉じると、フォーカスは開いた<b>ボタンに戻ります</b>。キーボード利用者がページ上の位置を見失いません。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-nt'); ayFix(a, 3); ayFocus(a, 3); ayScore(a, 0);
        aySr(a, '「Reserve、<b>ボタン</b>」');
        note(a, 'treact-p-ay-nt', 'green', '指摘 3 を解決。開いて Escape を押し、フォーカスリングの位置を確かめましょう。');
      }, wait: 3400 },
      { line: [18], say: '状況メッセージは<b>ライブリージョン</b>に入れます。<code>role="status"</code> は控えめ（polite）で、フォーカスを動かさず、今の読み上げが終わってから読まれます。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-nt'); ayFix(a, 4); ayFocus(a, 3); ayScore(a, 0);
        aySr(a, '「予約完了：12月2日 14:00」');
        note(a, 'treact-p-ay-nt', 'amber', '空のリージョンをページ読み込み時に描画し、テキストだけを変えます。メッセージと同時に追加したリージョンは読まれないことがよくあります。');
      }, wait: 3800 },
      { line: [0], say: '通常のテキストには <b>' + AY_CR[1] + ':1</b> 以上のコントラスト比が必要です（レベル AA）。灰色の補足テキストは ' + AY_CR[0] + ':1 で不合格。新しい色では ' + AY_CR[2] + ':1 になります。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt'); ayFix(a, 5); ayFocus(a, 3); ayScore(a, 1);
        aySr(a, '「予約完了：12月2日 14:00」');
        note(a, 'treact-p-ay-nt', 'green', '指摘 5 件すべて解決。色はデザイントークンにまとめ、修正が全コンポーネントに届くようにします。');
      }, wait: 3600 },
      { line: [2, 7, 15, 18], say: '利用者のように再テストします。<b>キーボードだけ</b>でも ' + AY_KB_AFTER + ' / ' + AY_TASKS + ' の操作ができるようになりました（修正前は ' + AY_KB_BEFORE + '）。次に NVDA や VoiceOver など実際のスクリーンリーダーで試します。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt'); ayFix(a, 5); ayFocus(a, 3); ayScore(a, 2);
        aySr(a, '「予約完了：12月2日 14:00」');
        note(a, 'treact-p-ay-nt', 'blue', 'axe などの自動チェッカーが見つけるのは問題の一部だけです。フォーカス順や読み上げは人が確かめます。');
      }, wait: 3800 },
      { line: [2, 18], say: '修正の大半は追加ライブラリではなく<b>素の HTML</b> でした：button、label、dialog、ライブリージョン。', run: function (a) {
        ayPaint(a, 'treact-p-ay-hl treact-p-ay-tb treact-p-ay-sr treact-p-ay-fc treact-p-ay-sc treact-p-ay-nt treact-p-ay-moral'); ayFix(a, 5); ayFocus(a, 3); ayScore(a, 2);
        aySr(a, '「予約完了：12月2日 14:00」');
        note(a, 'treact-p-ay-nt', 'blue', 'axe などの自動チェッカーが見つけるのは問題の一部だけです。フォーカス順や読み上げは人が確かめます。');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Testing components ======================= */
  var TS_SUITE = [['ユニット', 140, 2], ['コンポーネント', 60, 9], ['E2E', 8, 95]];   /* tests, seconds in CI */
  var TS_TOTAL = TS_SUITE.reduce(function (s, r) { return s + r[1]; }, 0);
  var TS_BRITTLE = 14, TS_USER = 0, TS_PRICE = 480;
  if (TS_TOTAL !== 208 || TS_SUITE[0][1] / TS_TOTAL < 0.6 || TS_BRITTLE !== 14) throw new Error('testing: data');
  var tsFlow = ids('treact-p-ts-f', 4);
  var TS_ALL = 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-ms treact-p-ts-q treact-p-ts-br treact-p-ts-su treact-p-ts-nt treact-p-ts-moral';
  var tsPaint = painter(TS_ALL);
  var tsSteps = function (a, n) {
    tsFlow.forEach(function (id, i) { a.text(id + 's', i < n ? '✓' : '·'); tone(a, id, i < n ? 'green' : 'gray'); });
  };
  var tsBadge = function (a, done) {
    a.text('treact-p-ts-bd', done ? '1 item in cart' : '0 items in cart'); tone(a, 'treact-p-ts-bd', done ? 'green' : 'gray');
  };
  var tsBars = function (a, on) {
    TS_SUITE.forEach(function (r, i) { a.css('treact-p-ts-u' + i + 'b', 'width', on ? (100 * r[1] / TS_SUITE[0][1]).toFixed(1) + '%' : '0%'); });
  };
  var FLOW = ['render(&lt;Menu /&gt;)', 'getByRole(\'button\')', 'user.click(button)', 'findByText(/1 item/)'];

  S.push({
    level: 'pro', id: 'testing', title: 'コンポーネントのテスト', pillar: '品質', file: 'Menu.test.jsx',
    tag: '利用者に見えるものをテストします。レンダーし、<b>ロール</b>で探し、<b>userEvent</b> で操作し、<b>MSW</b> でネットワークをモックし、結果を待ちます。実装の詳細はテストしません。',
    code: [
      '// Menu.test.jsx · Vitest + React Testing Library',
      'import { render, screen } from \'@testing-library/react\';',
      'import userEvent from \'@testing-library/user-event\';',
      'import { http, HttpResponse } from \'msw\';',
      'import { server } from \'./mocks/server\';',
      '',
      'test(\'adds a latte to the cart\', async () => {',
      '  server.use(http.post(\'/api/cart\', () =>',
      '    HttpResponse.json({ items: 1 })));',
      '  const user = userEvent.setup();',
      '  render(<Menu />);',
      '  await user.click(',
      '    screen.getByRole(\'button\', { name: /add latte/i }));',
      '  expect(await screen.findByText(/1 item in cart/i))',
      '    .toBeInTheDocument();',
      '});'
    ].join('\n'),
    html:
      I('treact-p-ts-hl', 20, 8, 'Sakura Coffee（架空）· 注文アプリ', { cls: 'label hidden' }) +
      I('treact-p-ts-ph', 20, 34, '<div class="hd">Sakura Coffee</div><div class="field"><i>Latte</i><b>¥' + TS_PRICE + '</b></div>' +
        '<div class="treact-p-btnrow"><span class="treact-p-btn" id="treact-p-ts-btn">' + 'Add latte' + '</span></div>' +
        '<div class="treact-p-btnrow"><span class="treact-p-st" id="treact-p-ts-bd">–</span></div>', { w: 220, cls: 'card amber hidden' }) +
      I('treact-p-ts-fl', 260, 34, '<div class="hd">テストの手順</div>' + FLOW.map(function (f, i) {
        return '<div class="treact-p-frow" id="treact-p-ts-f' + i + '"><code>' + f + '</code><b id="treact-p-ts-f' + i + 's">·</b></div>';
      }).join(''), { w: 260, cls: 'card blue hidden' }) +
      I('treact-p-ts-ms', 540, 34, '<div class="hd">MSW · モック API</div><code class="treact-p-mono">POST /api/cart → { items: 1 }</code>', { w: 240, cls: 'card purple hidden' }) +
      I('treact-p-ts-q', 540, 120, '<div class="hd">クエリの優先順位</div>' +
        '<div class="treact-p-ql"><b>1</b> getByRole</div><div class="treact-p-ql"><b>2</b> getByLabelText</div>' +
        '<div class="treact-p-ql"><b>3</b> getByText</div><div class="treact-p-ql"><b>4</b> getByTestId <small>（最後の手段）</small></div>', { w: 240, cls: 'card green hidden' }) +
      I('treact-p-ts-br', 260, 244, '<div class="hd">リファクタ：useState → useReducer</div>' +
        '<div class="field"><i>内部状態を読むテスト</i><b class="treact-p-st red">' + TS_BRITTLE + ' 件が失敗</b></div>' +
        '<div class="field"><i>利用者のように操作するテスト</i><b class="treact-p-st green">' + TS_USER + ' 件が失敗</b></div>', { w: 520, cls: 'card red hidden' }) +
      I('treact-p-ts-su', 260, 244, '<div class="hd">テストスイート · ' + TS_TOTAL + ' 件</div>' + TS_SUITE.map(function (r, i) {
        return '<div class="treact-p-brow"><span class="treact-p-bl">' + r[0] + '</span><span class="treact-p-bar"><i id="treact-p-ts-u' + i + 'b"></i></span>' +
          '<b class="treact-p-bv">' + r[1] + '</b><small class="treact-p-bs">' + r[2] + ' 秒</small></div>';
      }).join(''), { w: 520, cls: 'card blue hidden' }) +
      noteBox('treact-p-ts-nt', 20, 244, 220) +
      moral('treact-p-ts-moral', '実装ではなく振る舞いをテスト。ロールで探し、利用者のように操作。'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Sakura Coffee（架空）が <b>Add latte</b> ボタンを公開します。テストでは <b>Vitest</b> と <b>React Testing Library</b> を使い、お客さまに見えるものを確かめます。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-fl treact-p-ts-nt'); tsSteps(a, 0); tsBadge(a, false); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'amber', '人と同じ 4 ステップ：メニューを開き、ボタンを探し、クリックし、カートを確認します。');
      }, wait: 3400 },
      { line: [10], say: '<code>render()</code> はコンポーネントを <b>jsdom</b>（擬似的なブラウザ DOM）にマウントします。ウィンドウは開きませんが、React は本当にレンダーします。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-nt'); tsSteps(a, 1); tsBadge(a, false); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'blue', 'アプリと同じプロバイダー（ルーター、クエリクライアント）で包まないと、コンポーネントはレンダーできません。');
      }, wait: 3200 },
      { line: [11, 12], say: '利用者と同じ方法で要素を探します：アクセシブルネーム付きの <code>getByRole</code> です。テストがロールでボタンを見つけられないなら、スクリーンリーダー利用者も見つけられません。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-q treact-p-ts-nt'); tsSteps(a, 2); tsBadge(a, false); tsBars(a, false); a.add('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'green', 'ロールのクエリを使えば、テストがそのままアクセシビリティのチェックになります。');
      }, wait: 3600 },
      { line: [9, 11], say: '<code>user.click</code> は実際のクリックと同じ一連のイベント（ポインター、フォーカス、クリック）を発生させるので、ハンドラーはブラウザと同じように動きます。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-q treact-p-ts-nt'); tsSteps(a, 3); tsBadge(a, false); tsBars(a, false); a.add('treact-p-ts-btn', 'glow');
        a.flash('treact-p-ts-btn');
        note(a, 'treact-p-ts-nt', 'blue', '<code>fireEvent</code> より <code>userEvent</code> を使いましょう。1 回の呼び出しで、現実的な一連の操作になります。');
      }, wait: 3200 },
      { line: [7, 8], say: 'クリックでリクエストが送られます。<b>MSW</b>（Mock Service Worker）がネットワーク層で受け取り、<code>{ items: 1 }</code> を返します。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-ms treact-p-ts-nt'); tsSteps(a, 3); tsBadge(a, false); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        a.send('treact-p-ts-btn', 'treact-p-ts-ms', 'POST');
        a.later(800, function () { a.send('treact-p-ts-ms', 'treact-p-ts-bd', '{ items: 1 }', 'ok'); });
        note(a, 'treact-p-ts-nt', 'purple', 'コンポーネントのコードは変更なしで動き、中で fetch をモックしません。同じハンドラーを開発サーバーでも使えます。');
      }, wait: 3600 },
      { line: [13, 14], say: '<code>findByText</code> は非同期の更新を待ちます（既定では最大 1 秒再試行）。カートに「1 item」と表示され、テストは<b>成功</b>します。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-ms treact-p-ts-nt'); tsSteps(a, 4); tsBadge(a, true); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'green', '後から現れるものには <code>findBy</code>、存在しないことの確認には <code>queryBy</code> を使います。');
      }, wait: 3400 },
      { line: [6], say: '<b>実装の詳細</b>はテストしません。チームが useState から useReducer に移行したとき、内部状態を読むテストが ' + TS_BRITTLE + ' 件壊れました。アプリは正常に動いていたのにです。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-br treact-p-ts-nt'); tsSteps(a, 4); tsBadge(a, true); tsBars(a, false); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'red', '正しいコードで失敗するテストは、赤いビルドを無視する習慣をチームに植え付けます。');
      }, wait: 3600 },
      { line: [0], say: 'スイートの形：速い<b>ユニット・コンポーネント</b>テストを多く、遅い <b>E2E</b> テスト（例：Playwright）は主要な導線だけに少数。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-su treact-p-ts-nt'); tsSteps(a, 4); tsBadge(a, true); a.rm('treact-p-ts-btn', 'glow');
        a.later(250, function () { tsBars(a, true); });
        note(a, 'treact-p-ts-nt', 'blue', TS_SUITE[2][1] + ' 件の E2E テストに ' + TS_SUITE[2][2] + ' 秒かかり、' + (TS_SUITE[0][1] + TS_SUITE[1][1]) + ' 件のユニット・コンポーネントテストは ' + (TS_SUITE[0][2] + TS_SUITE[1][2]) + ' 秒で済みます。');
      }, wait: 3600 },
      { line: [12, 13], say: '良いコンポーネントテストはユーザーストーリーのように読め、リファクタにも耐えます。', run: function (a) {
        tsPaint(a, 'treact-p-ts-hl treact-p-ts-ph treact-p-ts-fl treact-p-ts-su treact-p-ts-nt treact-p-ts-moral'); tsSteps(a, 4); tsBadge(a, true); tsBars(a, true); a.rm('treact-p-ts-btn', 'glow');
        note(a, 'treact-p-ts-nt', 'blue', TS_SUITE[2][1] + ' 件の E2E テストに ' + TS_SUITE[2][2] + ' 秒かかり、' + (TS_SUITE[0][1] + TS_SUITE[1][1]) + ' 件のユニット・コンポーネントテストは ' + (TS_SUITE[0][2] + TS_SUITE[1][2]) + ' 秒で済みます。');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Structuring a mid-size app ======================= */
  var AS_Q = ['Q1', 'Q2', 'Q3', 'Q4'];
  var AS_N = [20, 45, 80, 120];                          /* components at the end of each quarter */
  var AS_TYPE = ['src/', '  components/（120 ファイル）', '  hooks/', '  services/', '  utils/', '  pages/'];
  var AS_TYPE_HOT = [1, 2, 3, 4, 5];                     /* folders a shipment-filter change touches */
  var AS_FEAT = ['src/', '  app/', '  features/', '    shipments/', '    invoices/', '    auth/', '  shared/ui/', '  shared/lib/'];
  var AS_FEAT_HOT = [3];
  if (AS_N[0] !== 20 || AS_N[3] !== 120 || AS_TYPE_HOT.length !== 5 || AS_FEAT_HOT.length !== 1 || AS_TYPE[1].indexOf(String(AS_N[3])) < 0) throw new Error('app-structure: data');
  var AS_ALL = 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt treact-p-as-moral';
  var asPaint = painter(AS_ALL);
  var asTyIds = ids('treact-p-as-t', AS_TYPE.length), asFeIds = ids('treact-p-as-f', AS_FEAT.length), asSpIds = ids('treact-p-as-s', 4);
  var asHot = function (a, list, hot, tn) { list.forEach(function (id, i) { if (hot.indexOf(i) >= 0) { a.add(id, 'treact-p-hot'); tone(a, id, tn); } else { a.rm(id, 'treact-p-hot'); tone(a, id, ''); } }); };
  var asGrow = function (a, on) { AS_N.forEach(function (n, i) { a.css('treact-p-as-g' + i + 'b', 'height', on ? (100 * n / AS_N[3]).toFixed(1) + '%' : '0%'); }); };
  var asState = function (a, n) { asSpIds.forEach(function (id, i) { if (i < n) a.rm(id, 'dim'); else a.add(id, 'dim'); }); };

  S.push({
    level: 'pro', id: 'app-structure', title: '中規模アプリの構成', pillar: 'アーキテクチャ', file: 'structure.js',
    tag: 'コンポーネントが 20 から 120 に増えたら：コードを<b>機能</b>ごとにまとめ、共有 UI はシンプルに保ち、状態の種類ごとに<b>置き場所を 1 つ</b>決め、境界を守ります。',
    code: [
      '// src/ · feature folders (Minato portal, fictional)',
      '// app/          routes, providers, layout',
      '// features/',
      '//   shipments/  components/, hooks/, api.js, index.js',
      '//   invoices/   components/, hooks/, api.js, index.js',
      '//   auth/',
      '// shared/ui/    Button, Table, Dialog (no business logic)',
      '// shared/lib/   http client, date helpers',
      '',
      '// features/shipments/api.js · server state',
      'export function useShipments(filters) {',
      '  return useQuery({',
      '    queryKey: [\'shipments\', filters],',
      '    queryFn: () => http.get(\'/shipments\', { params: filters }),',
      '  });',
      '}',
      '',
      '// features/shipments/index.js · the public API',
      'export { ShipmentTable } from \'./components/ShipmentTable\';',
      'export { useShipments } from \'./api\';',
      '',
      '// lint: import other features only via their index.js'
    ].join('\n'),
    html:
      I('treact-p-as-hl', 20, 8, 'Minato Logistics（架空）· 法人向け配送ポータル', { cls: 'label hidden' }) +
      I('treact-p-as-gr', 20, 34, '<div class="hd">アプリのコンポーネント数</div><div class="treact-p-gcols">' + AS_Q.map(function (q, i) {
        return '<div class="treact-p-gcol"><b>' + AS_N[i] + '</b><span class="treact-p-gbar"><i id="treact-p-as-g' + i + 'b"></i></span><small>' + q + '</small></div>';
      }).join('') + '</div>', { w: 500, cls: 'card blue hidden' }) +
      I('treact-p-as-ty', 20, 158, '<div class="hd">種類別</div>' + AS_TYPE.map(function (l, i) {
        return '<div class="treact-p-tree" id="treact-p-as-t' + i + '">' + l + '</div>';
      }).join(''), { w: 240, cls: 'card gray hidden' }) +
      I('treact-p-as-fe', 280, 158, '<div class="hd">機能別</div>' + AS_FEAT.map(function (l, i) {
        return '<div class="treact-p-tree" id="treact-p-as-f' + i + '">' + l + '</div>';
      }).join(''), { w: 240, cls: 'card green hidden' }) +
      I('treact-p-as-sp', 540, 34, '<div class="hd">状態の置き場所</div>' +
        [['サーバーのデータ', 'TanStack Query'], ['絞り込み、ページ', 'URL'], ['開閉', 'useState'], ['ユーザー、テーマ', 'context']].map(function (r, i) {
          return '<div class="treact-p-srow" id="treact-p-as-s' + i + '"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
        }).join(''), { w: 240, cls: 'card purple hidden' }) +
      I('treact-p-as-bd', 540, 250, '<div class="hd">invoices/ からの import</div>' +
        '<div class="treact-p-imp green"><code>shipments/index.js</code><b>✓</b></div>' +
        '<div class="treact-p-imp red"><code>shipments/components</code><b>✗</b></div>', { w: 240, cls: 'card amber hidden' }) +
      noteBox('treact-p-as-nt', 20, 346, 500) +
      moral('treact-p-as-moral', '機能でまとめ、共有 UI はシンプルに、状態ごとに置き場所を 1 つ。'),
    steps: [
      { line: [0], say: 'Minato Logistics（架空）の配送ポータル：公開時 <b>' + AS_N[0] + '</b> 個だったコンポーネントが 1 年後に <b>' + AS_N[3] + '</b> 個。3 つのチームが開発しています。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-nt');
        a.later(250, function () { asGrow(a, true); });
        note(a, 'treact-p-as-nt', 'amber', 'レビューに時間がかかり、変更がぶつかります。構成を見直す時です。');
      }, wait: 3400 },
      { line: [0], say: '<b>種類別</b>のフォルダー（components/、hooks/ …）は最初は整って見えます。しかし今は配送の絞り込みを 1 つ変えるだけで <b>' + AS_TYPE_HOT.length + '</b> つのフォルダーに手が入ります。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-nt'); asGrow(a, true);
        asHot(a, asTyIds, AS_TYPE_HOT, 'red');
        note(a, 'treact-p-as-nt', 'red', 'どのチームも同じフォルダーを編集するので、プルリクエストが重なります。');
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5], say: '<b>機能別</b>のフォルダー：配送に関するものは一か所にまとまります。同じ変更は <b>' + AS_FEAT_HOT.length + '</b> つのフォルダーで完結し、1 つのチームが担当できます。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-fe treact-p-as-nt'); asGrow(a, true);
        asHot(a, asTyIds, AS_TYPE_HOT, 'red'); asHot(a, asFeIds, AS_FEAT_HOT, 'green');
        note(a, 'treact-p-as-nt', 'green', '機能の削除は、フォルダーを 1 つ消すだけになります。');
      }, wait: 3400 },
      { line: [6, 7], say: '<code>shared/ui</code> にはシンプルな部品（Button、Table、Dialog）だけを置きます。データ取得も業務ルールも入れないので、どの機能からも使えます。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-ty treact-p-as-fe treact-p-as-nt'); asGrow(a, true);
        asHot(a, asTyIds, AS_TYPE_HOT, 'red'); asHot(a, asFeIds, [6, 7], 'blue');
        note(a, 'treact-p-as-nt', 'blue', 'shared/ に移すのは、2 つ目の機能が必要としたときだけです。');
      }, wait: 3400 },
      { line: [9, 10, 11, 12, 13, 14, 15], say: '<b>サーバーのデータ</b>は TanStack Query などのデータ層に置きます。キャッシュ・読み込み・再取得を 1 つのフックにまとめ、コンポーネントに fetch を散らばらせません。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-nt');
        asHot(a, asTyIds, [], ''); asHot(a, asFeIds, AS_FEAT_HOT, 'green'); asState(a, 1);
        note(a, 'treact-p-as-nt', 'purple', 'クエリキーに絞り込み条件を含めるので、条件ごとに別々にキャッシュされます。');
      }, wait: 3600 },
      { line: [12], say: 'ほかの状態にも置き場所を 1 つずつ：絞り込みは <b>URL</b>（共有できるリンク）、開閉は <b>useState</b>、現在のユーザーは <b>context</b> です。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-nt');
        asHot(a, asTyIds, [], ''); asHot(a, asFeIds, AS_FEAT_HOT, 'green'); asState(a, 4);
        note(a, 'treact-p-as-nt', 'purple', 'サーバーのデータをグローバルストアにコピーすると、古い画面が表示される原因になりがちです。');
      }, wait: 3600 },
      { line: [17, 18, 19, 21], say: '各機能は <code>index.js</code> で<b>公開 API</b> を提供します。lint ルールで、ほかの機能の内部への import を禁止します。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-ty treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt');
        asHot(a, asTyIds, [], ''); asHot(a, asFeIds, [3, 4], 'amber'); asState(a, 4);
        note(a, 'treact-p-as-nt', 'amber', '配送チームはファイル名を自由に変えられます。約束は index.js だけです。');
      }, wait: 3600 },
      { line: [0], say: 'トレードオフ：この構成には準備の手間がかかります。アプリとチームの成長に合わせて移行し、コンポーネントが ' + AS_N[0] + ' 個しかない初日から始める必要はありません。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt'); asGrow(a, true);
        asHot(a, asFeIds, [], ''); asState(a, 4);
        note(a, 'treact-p-as-nt', 'blue', '小さなアプリはページごとのフォルダーで始め、後で分ければ十分です。');
      }, wait: 3400 },
      { line: [3, 10, 18], say: '構成は<b>人</b>のためのものです。各チームがほかのチームの邪魔をせずに自分の機能を変えられます。', run: function (a) {
        asPaint(a, 'treact-p-as-hl treact-p-as-gr treact-p-as-fe treact-p-as-sp treact-p-as-bd treact-p-as-nt treact-p-as-moral'); asGrow(a, true);
        asHot(a, asFeIds, [], ''); asState(a, 4);
        note(a, 'treact-p-as-nt', 'blue', '小さなアプリはページごとのフォルダーで始め、後で分ければ十分です。');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stale-closure': {
      facts: [
        ['古いクロージャ', '新しいレンダーの後も、自分が作られたレンダーの値を持ち続ける関数。'],
        ['関数型の更新', '<code>setX(prev =&gt; next)</code>：React が最新の状態を渡すので、コールバックに依存値は要りません。'],
        ['Object.is', 'React が依存値を比べる方法。新しいオブジェクトや配列は、古いものと等しくなることはありません。'],
        ['exhaustive-deps', 'eslint-plugin-react-hooks に含まれる、エフェクトの依存配列を検査する lint ルール。']
      ],
      pitfalls: [
        '警告の原因を直さず、空の <code>[]</code> で lint ルールを黙らせる。',
        'レンダー中に作ったオブジェクト・配列・インライン関数を依存配列に入れる。',
        'クリーンアップを忘れる：古いリクエストの遅れたレスポンスが新しいデータを上書きします。'
      ],
      uses: [
        'ライブダッシュボードのタイマー、ポーリング、WebSocket。',
        '絞り込み変更時のデータ取得。障害になると API の通信量が何倍にもなります。'
      ],
      interview: [
        { q: '依存配列が空の <code>setInterval</code> の中の <code>setCount(count + 1)</code> が 1 で止まるのはなぜですか？', a: 'コールバックが最初のレンダーの <code>count</code>（0）を閉じ込めたまま、作り直されないからです。<code>setCount(c =&gt; c + 1)</code> を使います。' },
        { q: '毎回のレンダー後に動いてしまうエフェクトはどう止めますか？', a: 'レンダーのたびに作り直される依存値を探します。プリミティブ値に依存させる、オブジェクトをエフェクト内で作る、または <code>useMemo</code> でメモ化します。' }
      ]
    },
    'a11y': {
      facts: [
        ['アクセシブルネーム', 'スクリーンリーダーが要素について読み上げる名前：ボタンの文字、ラベル、aria-label など。'],
        ['ライブリージョン', '変化が読み上げられる要素。<code>role="status"</code> は控えめ、<code>role="alert"</code> は読み上げに割り込みます。'],
        ['コントラスト（AA）', '通常のテキストは 4.5:1 以上、大きなテキストは 3:1 以上。'],
        ['JIS X 8341-3', '日本のウェブアクセシビリティ規格。2016 年版は WCAG 2.0 と一致します。']
      ],
      pitfalls: [
        '<code>button</code> やリンクの代わりに、クリックできる <code>div</code> や <code>span</code> を使う。',
        'プレースホルダーだけをラベル代わりにする。',
        '自作のモーダルで、フォーカスが背後に残る、または閉じても戻らない。',
        '自動チェッカーのスコアだけを信じる。'
      ],
      uses: [
        'アクセシビリティ規格が契約に含まれる、公共機関や教育機関のサイト。',
        'デザインシステム：Button や Dialog を一度直せば、すべての画面が良くなります。'
      ],
      interview: [
        { q: 'ARIA 属性はいつ使うべきですか？', a: 'ネイティブの HTML 要素で実現できないときです。ネイティブ要素はロール・フォーカス・キーボード操作を備えますが、ARIA は意味を加えるだけで、動作は加えません。' },
        { q: 'モーダルダイアログはフォーカスをどう扱う必要がありますか？', a: '開いたらフォーカスを中へ移し、開いている間は Tab を中に留め、Escape で閉じ、開いた要素にフォーカスを戻します。' }
      ]
    },
    'testing': {
      facts: [
        ['React Testing Library', 'コンポーネントをレンダーし、利用者と同じようにロール・ラベル・テキストで要素を探します。'],
        ['userEvent', '単発の DOM イベントではなく、利用者の操作全体（ポインター、キーボード、フォーカス）を再現します。'],
        ['findBy / queryBy', '<code>findBy</code> は要素が現れるのを待ち、<code>queryBy</code> は存在しないとき null を返します。'],
        ['MSW', 'Mock Service Worker：テストやブラウザで、アプリのコードの外側でネットワークリクエストを横取りします。']
      ],
      pitfalls: [
        '状態変数・フックの呼び出し・CSS クラス名を検証する。リファクタのたびにテストが壊れます。',
        'どこでも <code>getByTestId</code> を使い、テストがアクセシビリティを確かめなくなる。',
        '<code>findBy</code> や <code>waitFor</code> の代わりに固定の待ち時間を入れ、テストが遅く不安定になる。'
      ],
      uses: [
        'プルリクエストごとに CI で動くコンポーネントテスト（Vitest または Jest）。',
        'ログインや購入など主要な導線のための、少数の E2E テスト（Playwright、Cypress）。'
      ],
      interview: [
        { q: 'コンポーネントテストでいう「実装の詳細」とは何ですか？', a: '利用者が見たり操作したりできないもの全部です：状態の名前、内部関数、どのフックを使うか。代わりに入力と目に見える出力をテストします。' },
        { q: 'fetch をモックせず、MSW でネットワークをモックするのはなぜですか？', a: 'コンポーネントが本物のコードの流れで動き、モックを開発でも再利用でき、HTTP クライアントを替えてもテストが壊れないからです。' }
      ]
    },
    'app-structure': {
      facts: [
        ['機能フォルダー', '業務機能ごとに 1 つのフォルダー。中にその機能のコンポーネント・フック・API 呼び出しを置きます。'],
        ['公開 API', 'ほかの機能が import してよいものを並べた index.js。それ以外はすべて非公開です。'],
        ['サーバー状態', 'サーバーが持つデータ。ストアにコピーせず、データライブラリ（TanStack Query、SWR）でキャッシュします。'],
        ['URL 状態', '絞り込み・並び順・ページを URL に入れると、リンクを共有でき、戻るボタンも効きます。']
      ],
      pitfalls: [
        '小さなアプリに重いアーキテクチャから始める。',
        'shared/ フォルダーに少しずつ業務ロジックがたまっていく。',
        'サーバーのデータをグローバル状態にコピーし、最新に保つのに苦労する。',
        'ほかの機能の内部へ深い相対パスで import する。'
      ],
      uses: [
        '複数のチームが何年もかけて拡張する顧客ポータルや管理アプリ。',
        '機能フォルダーごとに CODEOWNERS で担当を分ける。'
      ],
      interview: [
        { q: '機能別フォルダーと種類別フォルダー、どちらをなぜ選びますか？', a: '小さいうちは種類別で十分です。アプリが大きくなると、機能別フォルダーは関連するコードをまとめ、チーム間の衝突を減らし、機能の削除も簡単にします。' },
        { q: '一覧の絞り込み条件はどこに置くべきですか？', a: '多くの場合 URL の検索パラメーターです。再読み込みしても残り、共有でき、戻るボタンも効きます。' }
      ]
    }
  });
})();
