/* HTML & CSS track: Real-world lessons (level 'pro'): a client landing-page audit, layouts for Japanese text,
 * and a production layout incident. The incident's phone screen is a real flex row: each step applies the
 * same CSS fix as the code panel. Uses the kit window.HCK from core.js. Every class and id starts with hcx-
 * (CSS: realworld.css). People, companies, tickets and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.HCK, I = K.I, esc = K.esc;
  var S = [];

  /* ======================= 10. Auditing a client landing page ======================= */
  var U10 = { CLS: [0.31, 0.04], LCP: [4.1, 2.3], CLS_GOOD: 0.1, CLS_POOR: 0.25, LCP_GOOD: 2.5, LCP_POOR: 4.0,
    CLS_MAX: 0.4, LCP_MAX: 5, BAR: 300, MOBILE: 72, HERO_KB: [2400, 180], BUDGET_KB: 200 };
  var FIX10 = [2, 3, 4, 5, 6, 6];
  var good10 = function (v, g) { return v <= g; };
  if (good10(U10.CLS[0], U10.CLS_GOOD) || !good10(U10.CLS[1], U10.CLS_GOOD) || U10.CLS[0] <= U10.CLS_POOR ||
      good10(U10.LCP[0], U10.LCP_GOOD) || U10.LCP[0] <= U10.LCP_POOR || !good10(U10.LCP[1], U10.LCP_GOOD) ||
      U10.HERO_KB[1] > U10.BUDGET_KB || FIX10.length !== 6) throw new Error('landing-page-audit: data');
  var ISS10 = ['ヒーロー画像に width も height もない: ページがずれる', 'ヒーロー画像が 2.4 MB の JPEG', '画像3枚に alt テキストがない',
    'グレーの文字のコントラストが 2.85:1', 'メニューがクリックできる div で開く', 'フォーカスのアウトラインが消されている'];
  var CAT10 = ['性能', '性能', 'A11y', 'A11y', 'A11y', 'A11y'];
  var L10 = { code: [
    '<!-- Komorebi Bakery landing page: audit fixes -->',
    '<img src="hero-800.webp"',
    '     srcset="hero-800.webp 800w, hero-1600.webp 1600w"',
    '     sizes="100vw" width="1600" height="900"',
    '     fetchpriority="high" alt="Morning bread on the counter">',
    '<img src="divider.svg" alt="">     <!-- decorative -->',
    '<button type="button" aria-expanded="false"',
    '        aria-controls="menu">Menu</button>',
    '',
    '.hint { color: #595959; }          /* was #999: 2.85:1 */',
    ':focus-visible { outline: 3px solid #1d4ed8; }',
    '',
    '/* lab test: CLS 0.31 → 0.04, LCP 4.1 s → 2.3 s */'
  ] }.code;
  var FL10 = K.finder(L10);
  var R10 = function (a, k) {
    var open = 0;
    K.on(a, 'hcx-u10-br', k === 0);
    K.on(a, 'hcx-u10-mt hcx-u10-op', true);
    K.on(a, 'hcx-u10-bd', k >= 1);
    ISS10.forEach(function (t, i) {
      var fixed = k >= FIX10[i];
      if (!fixed) open++;
      K.cls(a, 'hcx-u10-i' + i, 'hcx-good', fixed);
      K.cls(a, 'hcx-u10-i' + i, 'hcx-hot', !fixed && k === FIX10[i] - 1 && k >= 1);
      K.on(a, 'hcx-u10-f' + i, fixed);
      K.on(a, 'hcx-u10-o' + i, !fixed);
    });
    var cls = k >= 2 ? U10.CLS[1] : U10.CLS[0], lcp = k >= 3 ? U10.LCP[1] : U10.LCP[0];
    a.css('hcx-u10-b0', 'width', Math.round(U10.BAR * cls / U10.CLS_MAX) + 'px');
    a.css('hcx-u10-b1', 'width', Math.round(U10.BAR * lcp / U10.LCP_MAX) + 'px');
    K.cls(a, 'hcx-u10-g0', 'good', cls <= U10.CLS_GOOD); K.cls(a, 'hcx-u10-g0', 'poor', cls > U10.CLS_GOOD);
    K.cls(a, 'hcx-u10-g1', 'good', lcp <= U10.LCP_GOOD); K.cls(a, 'hcx-u10-g1', 'poor', lcp > U10.LCP_GOOD);
    a.text('hcx-u10-v0', cls.toFixed(2));
    a.text('hcx-u10-v1', lcp.toFixed(1) + ' s');
    a.text('hcx-u10-n', String(open));
    K.tone(a, 'hcx-u10-op', open ? 'red' : 'green');
    K.on(a, 'hcx-u10-ci', k >= 7);
    K.on(a, 'hcx-u10-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'landing-page-audit', title: 'クライアントのランディングページを監査する', pillar: 'クライアントワーク', file: 'landing.html',
    tag: 'クライアントは新しいサイトがスマホで「ずれる」と言います。測り、<b>利用者への影響</b>の順に直し、結果を守って<b>直ったまま</b>にします。',
    code: L10.join('\n'),
    html:
      K.box('hcx-u10-br', 20, 16, 400, '<div class="hcx-hd">クライアントの依頼 · Komorebi Bakery</div>' +
        '<div>制作会社が作った新しいサイト。訪問の <b>' + U10.MOBILE + '%</b> がスマホからです。</div>' +
        '<div class="hcx-sub">店主: 「メニューをタップするとページがずれて、違うところを押してしまう」</div>', 'amber') +
      K.box('hcx-u10-bd', 20, 16, 400, '<div class="hcx-hd">監査の結果</div><div class="hcx-u10-iss">' +
        ISS10.map(function (t, i) {
          return K.field('hcx-u10-i' + i, t, K.mini(CAT10[i]) +
            K.mini('未対応', 'no', 'hcx-u10-o' + i) + K.mini('修正済み', 'ok', 'hcx-u10-f' + i));
        }).join('') + '</div>', 'gray') +
      K.box('hcx-u10-mt', 440, 16, 340, '<div class="hcx-hd">Core Web Vitals (ラボテスト、スマホ)</div>' +
        '<div class="hcx-sub">CLS: レイアウトのずれの量 · 良好 ≤ ' + U10.CLS_GOOD + '</div>' +
        '<div class="hcx-bar" id="hcx-u10-g0"><i id="hcx-u10-b0"></i><u style="left:' + Math.round(U10.BAR * U10.CLS_GOOD / U10.CLS_MAX) + 'px"></u></div>' +
        '<div class="hcx-big" id="hcx-u10-v0"></div>' +
        '<div class="hcx-sub">LCP: 主な内容が表示される時間 · 良好 ≤ ' + U10.LCP_GOOD + ' s</div>' +
        '<div class="hcx-bar" id="hcx-u10-g1"><i id="hcx-u10-b1"></i><u style="left:' + Math.round(U10.BAR * U10.LCP_GOOD / U10.LCP_MAX) + 'px"></u></div>' +
        '<div class="hcx-big" id="hcx-u10-v1"></div>', 'blue') +
      K.chip('hcx-u10-op', 440, 262, '未対応の問題: <b id="hcx-u10-n"></b> / ' + ISS10.length, 'red') +
      K.box('hcx-u10-ci', 440, 302, 340, '<div class="hcx-hd">直ったままにする</div>' +
        K.mini('プルリクエストごとのアクセシビリティチェック') + K.mini('ヒーロー画像の予算: ' + U10.BUDGET_KB + ' KB') + K.mini('リリース前のキーボードテスト'), 'green') +
      K.moral('hcx-u10-moral', '測って、利用者への影響順に直し、CI で結果を守る'),
    steps: K.steps(R10, [
      [FL10.ids('Komorebi Bakery landing'), '依頼内容: 訪問者の大半はスマホで、店主はタップするとページが<b>ずれる</b>と言います。推測ではなく、測ることから始めます。', 4000],
      [FL10.ids('Komorebi Bakery landing'), '監査で問題が6つ見つかりました。2つは<b>性能</b>、4つは<b>アクセシビリティ</b>の問題です。CLS 0.31 と LCP 4.1 秒は、どちらも<b>不良</b>の範囲です。', 4200, 'hcx-u10-mt'],
      [FL10.ids('width="1600" height="900"'), 'ずれの正体は<b>レイアウトシフト</b>です。ヒーロー画像にサイズがなく、読み込まれたときに文字が動きました。width と height で直り、CLS は <b>0.31 → 0.04</b>。', 4200, 'hcx-u10-v0'],
      [FL10.ids('<img src="hero-800', 'srcset=', 'fetchpriority'), '2.4 MB の JPEG を <b>srcset</b> 付きの WebP にし、スマホでは約 180 KB に。fetchpriority="high" で最初に読み込み、LCP は <b>2.3 秒</b>。', 4400, 'hcx-u10-v1'],
      [FL10.ids('fetchpriority', 'divider.svg'), '画像3枚に alt テキストを。写真には役立つ言葉を、飾りの区切り線には <b>alt=""</b> を。', 3800, 'hcx-u10-i2'],
      [FL10.ids('.hint {'), 'グレーのヒント文字は <b>7.00:1</b> のコントラストのトークンに変更。CSS の1か所の変更で全ページが直ります。', 3600, 'hcx-u10-i3'],
      [FL10.ids('<button type="button"', 'aria-controls', ':focus-visible'), 'メニューは aria-expanded 付きの本物の <b>button</b> になり、フォーカスも再び見えます。未対応の問題は <b>0</b>。', 4000, 'hcx-u10-op'],
      [FL10.ids('lab test'), 'ガードがないと修正は元に戻ります。プルリクエストごとのアクセシビリティチェック、画像の<b>予算</b>、リリースごとのキーボードテスト。', 4200, 'hcx-u10-ci'],
      [FL10.ids('lab test'), 'ラボの数値は目安です。実際の利用者のデータ (Core Web Vitals は訪問の75パーセンタイルで評価) で修正が効いたかがわかります。', 3800]
    ])
  });

  /* ======================= 11. Layouts for Japanese text ======================= */
  var J11 = { LH: [1.4, 1.8], VW: 56 };
  if (J11.LH[1] - J11.LH[0] < 0.3) throw new Error('japanese-layout: data');
  var C11 = { code: {
    title: '秋の新作 ほうじ茶ラテ',
    body: '京都の茶畑で育ったほうじ茶を香ばしく焙煎し、ミルクと合わせました。肌寒い朝や、仕事の合間のひと休みにどうぞ。',
    lang: '<html lang="ja">',
    stack: 'font-family: "Hiragino Sans", "Noto Sans JP",\n  "Yu Gothic", Meiryo, sans-serif;',
    lh: ['line-height: 1.4', 'line-height: 1.8'],
    kinBad: ['仕事の合間にカフェでち', 'ょっと一息。'], kinGood: ['仕事の合間にカフェで', 'ちょっと一息。'],
    phBad: ['秋の新作ほうじ茶ラ', 'テ'], phGood: ['秋の新作', 'ほうじ茶ラテ'],
    btnEn: 'Add to cart', btnJa: 'カートに入れる',
    form: [['姓', '山田'], ['名', '花子'], ['フリガナ', 'ヤマダ ハナコ'], ['〒', '123-4567']],
    zip: 'autocomplete="postal-code" inputmode="numeric"',
    vt: '秋の新作\nほうじ茶ラテ'
  } };
  var L11 = { code: [
    '<html lang="ja">',
    'body {',
    '  font-family: "Hiragino Sans", "Noto Sans JP",',
    '               "Yu Gothic", Meiryo, sans-serif;',
    '  line-height: 1.8;          /* 1.4 feels cramped */',
    '  line-break: strict;        /* stricter kinsoku */',
    '}',
    'h1   { word-break: auto-phrase; }  /* break at phrases */',
    '.btn { padding: 0.6em 1.2em; }     /* no fixed width */',
    '',
    '<input name="sei" autocomplete="family-name">  <!-- 姓 -->',
    '<input name="mei" autocomplete="given-name">   <!-- 名 -->',
    '<input name="kana">                            <!-- フリガナ -->',
    '<input name="zip" autocomplete="postal-code" inputmode="numeric">',
    '',
    '.tategaki { writing-mode: vertical-rl; }'
  ] }.code;
  var FL11 = K.finder(L11);
  var R11 = function (a, k) {
    K.on(a, 'hcx-j11-pv', true);
    a.css('hcx-j11-pg', 'line-height', String(k >= 2 ? J11.LH[1] : J11.LH[0]));
    a.text('hcx-j11-lh', esc(C11.code.lh[k >= 2 ? 1 : 0]));
    K.tone(a, 'hcx-j11-lh', k >= 2 ? 'green' : 'gray');
    ['lang', 'font', 'lhb', 'kin', 'ph', 'btn', 'form', 'vt'].forEach(function (n, i) { K.on(a, 'hcx-j11-' + n, k === i || (i === 7 && k >= 7)); });
    K.on(a, 'hcx-j11-moral', k >= 8);
  };
  var lines11 = function (arr, cls, mark) {
    return arr.map(function (l, i) {
      var t = esc(l);
      if (mark && i === 1) t = '<em>' + esc(l.charAt(0)) + '</em>' + esc(l.slice(1));
      return '<div class="hcx-j11-ln hcx-j11-jp ' + cls + '">' + t + '</div>';
    }).join('');
  };
  S.push({
    level: 'pro', id: 'japanese-layout', title: '日本語テキストのレイアウト', pillar: '日本市場', file: 'ja.css',
    tag: '日本語のページには独自の配慮が必要です。<b>lang</b> 属性、日本語フォント、広めの<b>行間</b>、改行の規則、柔軟な幅、日本の入力欄。',
    code: L11.join('\n'),
    html:
      K.box('hcx-j11-pv', 20, 16, 360, '<div class="hcx-j11-h hcx-j11-jp">' + esc(C11.code.title) + '</div>' +
        '<div class="hcx-j11-pg hcx-j11-jp" id="hcx-j11-pg">' + esc(C11.code.body) + '</div>' +
        '<div style="margin-top:10px"><span class="chip gray" id="hcx-j11-lh"></span></div>', 'gray') +
      K.box('hcx-j11-lang', 400, 16, 380, '<div class="hcx-hd">' + esc(C11.code.lang) + ' がブラウザーに伝えること:</div>' +
        K.mini('どの字形を使うか') + K.mini('どこで改行するか') + K.mini('どの声で読み上げるか') +
        '<div class="hcx-sub">中国語と日本語は多くの漢字を共有しますが、一部の字形が違います。lang が正しい形を選びます。</div>', 'blue') +
      K.box('hcx-j11-font', 400, 16, 380, '<div class="hcx-hd">日本語のフォント指定</div>' + K.code(C11.code.stack) +
        '<div class="hcx-sub">macOS と iOS にはヒラギノ、Windows には游ゴシックとメイリオがあります。日本語の Web フォントは数千字を含むので、サブセットを読み込みます。</div>', 'purple') +
      K.box('hcx-j11-lhb', 400, 16, 380, '<div class="hcx-hd">行の間にもっと余裕を</div>' +
        '<div>詰まった文字には余白が必要です。多くの日本語サイトは行間を約 <b>1.7 から 2</b> にしています。</div>', 'green') +
      K.box('hcx-j11-kin', 400, 16, 380, '<div class="hcx-hd">禁則: 小書きの仮名で行を始めない</div>' +
        lines11(C11.code.kinBad, 'bad', true) + '<div style="height:8px"></div>' + lines11(C11.code.kinGood, 'good') +
        '<div class="hcx-sub">line-break: strict は ょ のような小書きの仮名の前での改行も禁止します。</div>', 'amber') +
      K.box('hcx-j11-ph', 400, 16, 380, '<div class="hcx-hd">見出し: 文節の間で改行</div>' +
        lines11(C11.code.phBad, 'bad') + '<div style="height:8px"></div>' + lines11(C11.code.phGood, 'good') +
        '<div class="hcx-sub">word-break: auto-phrase は Chromium 系ブラウザーで動きます。ほかのブラウザーでは通常の改行になります。</div>', 'amber') +
      K.box('hcx-j11-btn', 400, 16, 380, '<div class="hcx-hd">ボタンの幅はラベルに合わせる</div><div class="hcx-j11-btns">' +
        '<span class="hcx-j11-btn">' + esc(C11.code.btnEn) + '</span><span class="hcx-j11-btn hcx-j11-jp">' + esc(C11.code.btnJa) + '</span>' +
        '<span class="hcx-j11-btn fixed hcx-j11-jp">' + esc(C11.code.btnJa) + '</span></div>' +
        '<div class="hcx-sub">赤いボタンは幅 ' + J11.VW + 'px に固定: ラベルが単語の途中で折れます。</div>', 'blue') +
      K.box('hcx-j11-form', 400, 16, 380, '<div class="hcx-hd">日本の入力フォーム</div><div class="hcx-j11-form hcx-j11-jp">' +
        C11.code.form.map(function (r, i) { return K.field('hcx-j11-f' + i, esc(r[0]), esc(r[1])); }).join('') + '</div>' +
        '<div class="hcx-sub">姓が先、フリガナ欄、7桁の郵便番号: ' + esc(C11.code.zip) + '</div>', 'purple') +
      K.box('hcx-j11-vt', 400, 16, 380, '<div class="hcx-hd">縦書き</div><div class="hcx-j11-vt hcx-j11-jp">' + esc(C11.code.vt).replace('\n', '<br>') + '</div>' +
        '<div class="hcx-sub">writing-mode: vertical-rl。読み物の見出し、メニュー、季節のキャンペーンに。</div>', 'green') +
      K.moral('hcx-j11-moral', '日本語の文章を最初から前提にデザインする。最後に翻訳を当てはめない'),
    steps: K.steps(R11, [
      [FL11.ids('<html lang'), 'ページに <b>lang="ja"</b> を設定します。ブラウザーは日本語の字形、日本語の改行、日本語の声を選びます。', 4000, 'hcx-j11-lang'],
      [FL11.ids('font-family', '"Yu Gothic"'), 'システムごとの日本語フォントを並べ、最後に総称ファミリーを書きます。日本語の Web フォントは大きいので、必要な文字だけを読み込みます。', 4000],
      [FL11.ids('line-height: 1.8'), '英語に合う 1.4 では日本語は窮屈に見えます。<b>1.8</b> にすると段落が読みやすくなります。', 3800, 'hcx-j11-pg'],
      [FL11.ids('line-break: strict'), '<b>禁則</b>の規則は、。や小書きの仮名で行が始まるのを防ぎます。<b>line-break: strict</b> はより厳しい規則を適用します。', 4200, 'hcx-j11-kin'],
      [FL11.ids('h1   {'), '日本語には空白がないので、見出しが単語の途中で折れることがあります。<b>word-break: auto-phrase</b> なら文節の間で改行します。', 4000, 'hcx-j11-ph'],
      [FL11.ids('.btn {'), 'ボタンの幅を英語のラベルに合わせて固定しないこと。パディングと自動の幅なら <b>Add to cart</b> にも <b>カートに入れる</b> にも合います。', 3800, 'hcx-j11-btn'],
      [FL11.ids('autocomplete="family-name"', 'autocomplete="given-name"', 'name="kana"', 'postal-code'), '日本のフォームは<b>姓が先</b>で、多くの場合<b>フリガナ</b>欄があり、郵便番号は7桁で数字キーボードを使います。', 4200, 'hcx-j11-form'],
      [FL11.ids('.tategaki'), '<b>writing-mode: vertical-rl</b> は文字を上から下、右から左に組みます。読み物や季節のデザインでよく使われます。', 3800, 'hcx-j11-vt'],
      [FL11.ids('<html lang', 'line-height: 1.8', 'line-break: strict'), 'すべての画面を早い段階で本物の日本語の文章で試しましょう。長さの違う仮の英語では足りません。', 3400]
    ])
  });

  /* ======================= 12. Incident: the vanishing pay button ======================= */
  var M12 = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
  var TL12 = ['10:12', '10:40', '11:05', '11:30'], TICKETS12 = 37, PHONES12 = [320, 390];
  if (M12(TL12[3]) - M12(TL12[0]) !== 78 || TL12.some(function (t, i) { return i && M12(t) <= M12(TL12[i - 1]); })) throw new Error('layout-incident: data');
  var TLK12 = [0, 1, 1, 2, 2, 2, 3, 3, 3];
  var C12 = { code: {
    name: 'Hojicha Latte Gift Set', sku: 'KITE_HOJICHA_LATTE_GIFTSET_2026_LTD_JP01',
    fixes: ['.name { min-width: 0; }', '.sku  { overflow-wrap: anywhere; }', '.buy  { flex-shrink: 0; }'],
    css: ['.row { display: flex; gap: 8px; }', '.name: min-width: auto', 'min-content width = the whole SKU']
  } };
  var TLT12 = ['<b>' + TL12[0] + '</b> チケット到着', '<b>' + TL12[1] + '</b> 再現', '<b>' + TL12[2] + '</b> 根本原因', '<b>' + TL12[3] + '</b> 修正公開'];
  var L12 = { code: [
    '<div class="row">',
    '  <div class="name">Hojicha Latte Gift Set',
    '    <div class="sku">KITE_HOJICHA_LATTE_GIFTSET_2026_LTD_JP01</div>',
    '  </div>',
    '  <button class="buy">Pay now</button>',
    '</div>',
    '',
    '.row  { display: flex; gap: 8px; }',
    '/* flex items default to min-width: auto */',
    '.name { min-width: 0; }               /* fix 1: may shrink */',
    '.sku  { overflow-wrap: anywhere; }    /* fix 2: may wrap */',
    '.buy  { flex-shrink: 0; }             /* fix 3: never squash */'
  ] }.code;
  var FL12 = K.finder(L12);
  var R12 = function (a, k) {
    TL12.forEach(function (t, i) { K.on(a, 'hcx-i12-t' + i, i <= TLK12[k]); K.tone(a, 'hcx-i12-t' + i, i === 3 ? 'green' : i === TLK12[k] ? 'amber' : 'gray'); });
    K.on(a, 'hcx-i12-ph', true);
    a.css('hcx-i12-name', 'min-width', k >= 4 ? '0' : 'auto');
    a.css('hcx-i12-sku', 'overflow-wrap', k >= 5 ? 'anywhere' : 'normal');
    a.css('hcx-i12-buy', 'flex-shrink', k >= 6 ? '0' : '1');
    K.cls(a, 'hcx-i12-buy', 'bad', k <= 5);
    K.cls(a, 'hcx-i12-buy', 'ok', k >= 6);
    ['tk', 'rp', 'dt', 'why', 'f0', 'f1', 'f2', 'pm'].forEach(function (n, i) { K.on(a, 'hcx-i12-' + n, k === i || (i === 7 && k >= 7)); });
    K.on(a, 'hcx-i12-moral', k >= 8);
  };
  S.push({
    level: 'pro', id: 'layout-incident', title: '障害対応: 消えた支払いボタン', pillar: '障害対応', file: 'cart-row.css',
    tag: '長い商品コードが小さなスマホから支払いボタンを押し出しました。再現し、<b>根本原因</b> (flex の <b>min-width: auto</b>) を見つけ、CSS で直し、再発を防ぎます。',
    code: L12.join('\n'),
    html:
      TLT12.map(function (t, i) { return K.chip('hcx-i12-t' + i, 20 + i * 190, 16, t, 'gray'); }).join('') +
      I('hcx-i12-ph', 20, 70, '<div class="hcx-i12-scr"><div class="hcx-i12-top"></div><div class="hcx-i12-row">' +
        '<div class="hcx-i12-name" id="hcx-i12-name">' + esc(C12.code.name) + '<div class="hcx-i12-sku" id="hcx-i12-sku">' + esc(C12.code.sku) + '</div></div>' +
        '<div class="hcx-i12-buy" id="hcx-i12-buy">支払う</div></div><div class="hcx-i12-top" style="width:60%"></div></div>',
        { cls: 'hcx-i12-ph hidden' }) +
      K.note('hcx-i12-tk', 500, 70, 280, '<b>' + TICKETS12 + ' 件のチケット</b>が1時間で: 「スマホで支払いボタンが見つからない」', 'red') +
      K.box('hcx-i12-rp', 500, 70, 280, '<div class="hcx-hd">DevTools で再現</div>' +
        K.field('hcx-i12-r0', PHONES12[1] + 'px', K.mini('OK', 'ok'), 'hcx-good') + K.field('hcx-i12-r1', PHONES12[0] + 'px', K.mini('崩れる', 'no'), 'hcx-bad') +
        '<div class="hcx-sub">新しい限定ギフトセットだけ。商品コードが長い商品です。</div>', 'amber') +
      K.box('hcx-i12-dt', 500, 70, 280, '<div class="hcx-hd">行を調べる</div>' + C12.code.css.map(function (c) { return K.code(c); }).join(''), 'blue') +
      K.note('hcx-i12-why', 500, 70, 280, 'フレックス項目は <b>min-content</b> の幅より小さく縮みません。コードには改行できる場所がないので、名前が縮まずボタンが押し出されます。', 'amber') +
      C12.code.fixes.map(function (f, i) {
        var sub = ['名前は縮めるようになりましたが、コードがまだボタンに重なります。', '長いコードが折り返します。ボタンは戻りましたが、つぶれています。', 'ボタンはサイズを保ちます。修正してデプロイ完了。'][i];
        return K.box('hcx-i12-f' + i, 500, 70, 280, '<div class="hcx-hd">修正 ' + (i + 1) + '</div>' + K.code(C12.code.fixes.slice(0, i + 1).join('\n')) +
          '<div class="hcx-sub">' + sub + '</div>', i === 2 ? 'green' : 'blue');
      }).join('') +
      K.box('hcx-i12-pm', 500, 70, 280, '<div class="hcx-hd">ポストモーテムの対策</div>' +
        K.mini('長い文字のテストデータ') + K.mini('320、375、768px でスクリーンショット') + K.mini('日本語と英語の文章') + K.mini('誰も責めない振り返り') , 'green') +
      K.moral('hcx-i12-moral', '最小の画面で、最も長い実際の内容を使ってレイアウトを試す'),
    steps: K.steps(R12, [
      [FL12.ids('<div class="row">', '<button class="buy">'), '月曜の朝、サポートに1時間で <b>' + TICKETS12 + ' 件のチケット</b>が届きます。一部のスマホで支払いボタンが消えています。', 4000, 'hcx-i12-buy'],
      [FL12.ids('class="sku"'), 'まず再現します。DevTools では 390px なら問題なく、<b>320px</b> で崩れ、しかもコードが長い1商品だけです。', 4000, 'hcx-i12-rp'],
      [FL12.ids('.row  {', 'min-width: auto'), '行を調べると、フレックスコンテナーです。名前の項目は既定の <b>min-width: auto</b> です。', 3800, 'hcx-i12-dt'],
      [FL12.ids('min-width: auto'), '根本原因: フレックス項目は <b>min-content</b> の幅より縮めず、商品コードは改行できない1つの単語です。', 4200, 'hcx-i12-why'],
      [FL12.ids('.name { min-width: 0'), '修正1: <b>min-width: 0</b> で名前が縮めるようになります。でもコードは箱からあふれ、ボタンに重なります。', 4000, 'hcx-i12-name'],
      [FL12.ids('overflow-wrap'), '修正2: <b>overflow-wrap: anywhere</b> で長いコードが折り返します。ボタンは戻りましたが、2行につぶれています。', 4000, 'hcx-i12-sku'],
      [FL12.ids('flex-shrink: 0'), '修正3: <b>flex-shrink: 0</b> でボタンは本来のサイズを保ちます。修正は ' + TL12[3] + 'に公開。最初のチケットから78分後です。', 4200, 'hcx-i12-buy'],
      [FL12.ids('<div class="row">', '<button class="buy">'), 'ポストモーテムでは<b>長い文字のテストデータ</b>と、小さな幅での日本語と英語のスクリーンショットテストを加えます。誰も責めません。', 4000, 'hcx-i12-pm'],
      [FL12.ids('.name { min-width', 'overflow-wrap', 'flex-shrink'), 'CSS 3行で直りました。長く効く対策は、最悪の実データで試すことです。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'landing-page-audit': {
      facts: [['CLS', 'Cumulative Layout Shift (累積レイアウトシフト): 0.1 以下が良好、0.25 超が不良'],
        ['LCP', 'Largest Contentful Paint (最大コンテンツの描画): 2.5 秒以下が良好、4 秒超が不良'],
        ['INP', 'Interaction to Next Paint (次の描画までの応答): 200 ms 以下が良好'],
        ['フィールドとラボ', 'Core Web Vitals は実際の訪問の75パーセンタイルで評価される。ラボテストは目安'],
        ['fetchpriority="high"', '画像 (ヒーローなど) を早く読み込むべきだと伝えるヒント']],
      pitfalls: ['ヒーロー画像に loading="lazy" を付ける: 最大のコンテンツが遅れます。',
        '利用者を一番困らせる問題ではなく、ツールの点数が大きいものから直す。',
        '実際の問題の前後比較なしに、クライアントに点数だけを報告する。',
        '一度直して CI にガードを置かず、次のリリースで問題が戻る。'],
      uses: ['制作会社やフリーランスは、このような監査からクライアントとの仕事を始めることがよくあります。',
        '検索エンジンはページ体験のシグナルを使うので、性能の改善は SEO にも役立ちます。',
        '多くの公共・企業プロジェクトでは、アクセシビリティ監査が検収の一部です。'],
      interview: [{ q: 'CLS が 0.3 のページ。まずどこを見る?', a: '場所を確保していない画像、広告、埋め込み、Web フォントの差し替え、既存の内容の上に差し込まれる内容。メディアには width と height か aspect-ratio を付け、後から来る内容の場所を確保します。' },
        { q: 'アクセシビリティの修正が後戻りしないようにするには?', a: 'プルリクエストごとの CI の自動チェック、キーボード操作の部品テスト、リリース前の短い手動チェックリスト、そしてコントラストを満たした色のデザイントークン。' }]
    },
    'japanese-layout': {
      facts: [['lang="ja"', 'ページの言語: フォント、改行、ハイフネーション、読み上げに影響'],
        ['禁則', '日本語の改行規則: 。、や閉じ括弧で行を始めない'],
        ['line-break: strict', '最も厳しい規則。例えば小書きの仮名の前で改行しない'],
        ['word-break: auto-phrase', '日本語の文章を自然な文節の境目で改行する (Chromium 系ブラウザー)'],
        ['writing-mode: vertical-rl', '縦の行を右から左へ読む']],
      pitfalls: ['英語のフォームからコピーした名/姓の順番1つだけ。',
        '英語にしか合わない固定幅のボタンやタブ。',
        '日本語の Web フォント全体 (数 MB) を全ページで読み込む。',
        'lang がない、または間違っているため、ページが中国語の字形で表示される。'],
      uses: ['フリガナと郵便番号の欄がある日本の通販、銀行、行政のフォーム。',
        '英語と日本語のラベルの長さが違う、インバウンド観光向けの2言語サイト。',
        '縦書きを使う読み物や季節のキャンペーンページ。'],
      interview: [{ q: 'レイアウトを日本向けにローカライズするとき、何が変わる?', a: 'lang="ja"、日本語のフォント指定、広めの行間、改行の規則、ラベルの柔軟な幅、フォームの名前の順とフリガナ、そして本物の日本語の文章での全体テスト。' },
        { q: '日本語の見出しがおかしな所で折れるのはなぜ?', a: '空白がないので、ブラウザーはどの2文字の間でも改行できるからです。auto-phrase、<wbr>、BudouX のような文節分割ライブラリーで文節をまとめられます。' }]
    },
    'layout-incident': {
      facts: [['min-width: auto', 'フレックス項目の既定値: min-content のサイズより縮まない'],
        ['min-content', 'あふれずに箱がなれる最小の幅: 最も長い改行できない部分'],
        ['overflow-wrap: anywhere', '長い単語の中での改行を許し、min-content の計算にも含める'],
        ['flex-shrink: 0', '項目は基準サイズを保ち、決して縮まない'],
        ['誰も責めないポストモーテム', '人ではなく、仕組みとプロセスに原因を探す振り返り']],
      pitfalls: ['あふれを overflow: hidden で隠す。ボタン自体が隠れることがあります。',
        '「Product name」のような短いサンプル文字だけでテストする。',
        'CSS ではなく、その1商品 (コードを短くする) だけを直す。',
        '開発者自身の大きなスマホだけでテストする。'],
      uses: ['商品名、メールアドレス、URL、長いドイツ語や日本語の単語も、同じようにフレックスの行を崩します。',
        'ビジュアルリグレッションのツールは、プルリクエストごとに決まった幅でスクリーンショットを撮ります。',
        '端末や幅の情報が付いたサポートチケットは、再現を早めます。'],
      interview: [{ q: 'フレックスの子の中の文字が text-overflow: ellipsis で省略されません。なぜ?', a: 'フレックス項目が min-width: auto のままなので、文字より狭くならないからです。項目に min-width: 0 を付け、文字に overflow: hidden、white-space: nowrap、text-overflow: ellipsis を付けます。' },
        { q: 'この障害のポストモーテムには何を書く?', a: '時系列、影響 (チケット数、失った注文)、根本原因 (改行できないコードと min-width: auto)、修正内容、そして対策: 長い文字のテストデータ、小さな幅のスクリーンショットテスト、レビューのチェックリスト。' }]
    }
  });
})();
