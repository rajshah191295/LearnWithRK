/* HTML & CSS track: Advanced lessons (level 'adv'): accessibility, positioning and stacking, custom properties.
 * Contrast ratios are computed with the WCAG formula from the colours below; the stacking and theming demos
 * are real CSS (z-index, custom properties) changed step by step. Uses the kit window.HCK from core.js.
 * Every class and id starts with hcx- (CSS: advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.HCK, I = K.I, esc = K.esc;
  var S = [];

  /* ======================= 7. Accessible by default ======================= */
  var lum7 = function (hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; })
      .map(function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio7 = function (fg, bg) { var x = lum7(fg), y = lum7(bg); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  var A7 = { BG: '#ffffff', OLD: '#999999', NEW: '#595959', AA: 4.5 };
  var A7_OLD = ratio7(A7.OLD, A7.BG).toFixed(2), A7_NEW = ratio7(A7.NEW, A7.BG).toFixed(2);
  if (A7_OLD !== '2.85' || A7_NEW !== '7.00' || +A7_OLD >= A7.AA || +A7_NEW < A7.AA) throw new Error('accessibility: contrast data');
  var PASS7 = [0, 1, 2, 3, 4, 5, 6, 6, 6];
  var C7 = { code: {
    sr: ['"edit text, blank"', '"Email, edit text"', '"Email, edit text"', '"Sign up, button"', '"Sign up, button"',
      '"Komorebi Bakery, image"', '"Email, invalid entry. Enter an email like name@example.com"', '', ''],
    email: 'name@example.com'
  } };
  var CHECKS7 = ['すべての入力欄にラベルがある', '文字のコントラストが 4.5:1 以上', '操作は本物のボタン',
    'フォーカスが見え、順序が自然', '画像に役立つ alt テキストがある', 'エラーは色だけでなく言葉で'];
  var L7 = { code: [
    '<img src="logo.svg" alt="Komorebi Bakery">',
    '<label for="name">Name</label>',
    '<input id="name" autocomplete="name">',
    '<label for="email">Email</label>',
    '<input id="email" type="email"',
    '       aria-invalid="true" aria-describedby="email-err">',
    '<p id="email-err">Enter an email like name@example.com</p>',
    '<p class="hint">We send one email a month.</p>',
    '<button type="submit">Sign up</button>',
    '',
    '.hint { color: #595959; }   /* 7.00:1 on white; #999 was 2.85:1 */',
    ':focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }'
  ] }.code;
  var FL7 = K.finder(L7);
  var R7 = function (a, k) {
    var pass = PASS7[k];
    K.on(a, 'hcx-a7-f hcx-a7-ck', true);
    K.on(a, 'hcx-a7-l0 hcx-a7-l1', k >= 1);
    K.on(a, 'hcx-a7-ph0 hcx-a7-ph1', k === 0);
    a.css('hcx-a7-hint', 'color', k >= 2 ? A7.NEW : A7.OLD);
    K.cls(a, 'hcx-a7-btn', 'focus', k === 4);
    K.on(a, 'hcx-a7-t0 hcx-a7-t1 hcx-a7-t2', k === 4);
    K.cls(a, 'hcx-a7-logo', 'on', k === 5);
    K.on(a, 'hcx-a7-err', k >= 6);
    K.cls(a, 'hcx-a7-in1', 'bad', k >= 6);
    K.on(a, 'hcx-a7-sr', k <= 6);
    a.text('hcx-a7-srt', esc(C7.code.sr[k]));
    K.on(a, 'hcx-a7-test', k >= 7);
    CHECKS7.forEach(function (c, i) {
      var ok = i < pass;
      K.cls(a, 'hcx-a7-c' + i, 'hcx-good', ok);
      K.cls(a, 'hcx-a7-c' + i, 'hcx-bad', !ok);
      K.on(a, 'hcx-a7-ok' + i, ok);
      K.on(a, 'hcx-a7-no' + i, !ok);
    });
    a.text('hcx-a7-cr', (k >= 2 ? A7_NEW : A7_OLD) + ':1');
    a.text('hcx-a7-pn', String(pass));
    K.on(a, 'hcx-a7-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'accessibility', title: '最初からアクセシブルに', pillar: 'アクセシビリティ', file: 'signup.html',
    tag: 'アクセシビリティの大部分は<b>良い HTML と CSS</b> です。ラベル、コントラスト、本物のボタン、見えるフォーカス、alt テキスト、わかりやすいエラー。',
    code: L7.join('\n'),
    html:
      I('hcx-a7-f', 20, 16, '<div class="hcx-a7-form">' +
        '<div class="hcx-a7-top"><span class="hcx-a7-logo" id="hcx-a7-logo">K</span><b>パンクラブに入会</b></div>' +
        '<div class="hcx-a7-lab hidden" id="hcx-a7-l0">名前</div>' +
        '<div class="hcx-a7-in"><span id="hcx-a7-ph0">名前</span><span class="hcx-a7-tab hidden" id="hcx-a7-t0">1</span></div>' +
        '<div class="hcx-a7-lab hidden" id="hcx-a7-l1">メール</div>' +
        '<div class="hcx-a7-in" id="hcx-a7-in1"><span id="hcx-a7-ph1">メール</span><span class="hcx-a7-tab hidden" id="hcx-a7-t1">2</span></div>' +
        '<div class="hcx-a7-err hidden" id="hcx-a7-err">⚠ 次の形式で入力: ' + esc(C7.code.email) + '</div>' +
        '<div class="hcx-a7-hint" id="hcx-a7-hint">メールは月に1通です。</div>' +
        '<div class="hcx-a7-btn" id="hcx-a7-btn">登録する<span class="hcx-a7-tab hidden" id="hcx-a7-t2">3</span></div>' +
        '</div>', { w: 390, cls: 'hidden' }) +
      K.box('hcx-a7-sr', 440, 16, 340, '<div class="hcx-hd">スクリーンリーダーの読み上げ</div><div class="hcx-a7-sr" id="hcx-a7-srt"></div>', 'purple') +
      K.box('hcx-a7-test', 440, 16, 340, '<div class="hcx-hd">テストの方法</div>' +
        K.mini('キーボードだけ') + K.mini('スクリーンリーダー') + K.mini('200% に拡大') + K.mini('自動チェッカー') +
        '<div class="hcx-sub">自動ツールが見つけるのは問題の一部だけです。</div>', 'blue') +
      K.box('hcx-a7-ck', 440, 112, 340, '<div class="hcx-hd">チェックリスト · 合格 <b id="hcx-a7-pn"></b> / ' + CHECKS7.length + '</div>' +
        CHECKS7.map(function (c, i) {
          var right = i === 1 ? '<span id="hcx-a7-cr"></span>' : K.mini('OK', 'ok', 'hcx-a7-ok' + i) + K.mini('要修正', 'no', 'hcx-a7-no' + i);
          if (i === 1) right += '<span class="hidden" id="hcx-a7-ok1"></span><span class="hidden" id="hcx-a7-no1"></span>';
          return K.field('hcx-a7-c' + i, c, right);
        }).join(''), 'gray') +
      K.moral('hcx-a7-moral', '正しい要素を使い、キーボードとスクリーンリーダーで確かめる'),
    steps: K.steps(R7, [
      [FL7.ids('<input id="name"', '<input id="email"'), 'プレースホルダーはラベルではありません。入力すると消え、スクリーンリーダーは<b>「edit text」</b>としか言わないことがあります。', 3800],
      [FL7.ids('<label for="name">', '<label for="email">'), '入力欄の id と結びついた <b>&lt;label for&gt;</b> が名前を与えます。ラベルをクリックすると入力欄にもフォーカスします。', 3800, 'hcx-a7-c0'],
      [FL7.ids('.hint {', '<p class="hint">'), '白地にグレーの <b>#999</b> は <b>2.85:1</b> しかありません。WCAG AA は通常の文字に <b>4.5:1</b> を求めます。<b>#595959</b> なら 7.00:1 です。', 4200, 'hcx-a7-hint'],
      [FL7.ids('<button type="submit">'), '本物の <b>&lt;button&gt;</b> はボタンとして読み上げられ、Tab でフォーカスでき、Enter と Space で押せます。', 3800, 'hcx-a7-c2'],
      [FL7.ids(':focus-visible'), 'キーボード利用者は今どこにいるかを<b>見る</b>必要があります。代わりなしにアウトラインを消さず、<b>:focus-visible</b> をデザインしましょう。Tab の順序は HTML の順です。', 4200, 'hcx-a7-btn'],
      [FL7.ids('<img src="logo.svg"'), '情報を伝える画像には、何が写っているかを言う <b>alt テキスト</b>が必要です。純粋な飾りは <b>alt=""</b> にして読み飛ばさせます。', 3800, 'hcx-a7-logo'],
      [FL7.ids('aria-invalid', '<p id="email-err">'), 'エラーには赤い枠だけでなく<b>言葉</b>が必要です。<b>aria-describedby</b> で、スクリーンリーダーが入力欄と一緒にメッセージを読みます。', 4200, 'hcx-a7-err'],
      [FL7.ids('<label for="name">', '<button type="submit">'), '<b>キーボードだけ</b>、<b>スクリーンリーダー</b>、200% 拡大でテストします。自動チェッカーは役立ちますが、見つかるのは一部です。', 4000, 'hcx-a7-test'],
      [FL7.ids('<label for="email">', '<button type="submit">'), 'どの修正も HTML か CSS の小さな変更でした。最初から組み込めば、アクセシビリティのコストはわずかです。', 3400]
    ])
  });

  /* ======================= 8. Positioning and stacking ======================= */
  var P8 = { CARD: { x: 60, y: 110, w: 320, h: 180 }, REL: [20, 10], SCROLL: 50, HEADER: 40, STICKY_Y: 320 };
  var BLK8 = [0, 1, 2].map(function (i) { return P8.CARD.y + 44 + i * 42; });
  var BADGE8 = { x: P8.CARD.x + P8.CARD.w - 54, y: P8.CARD.y - 12 }, CORNER8 = { x: 424, y: 22 };
  if (BLK8.join() !== '154,196,238' || BADGE8.x !== 326 || BLK8[2] + 32 > P8.CARD.y + P8.CARD.h) throw new Error('positioning: data');
  var C8 = { code: {
    pos: ['static', 'relative', 'absolute', 'fixed', 'sticky'],
    cardA: '.card', cardB: '.card { position: relative }',
    head: 'header { position: fixed; top: 0 }', sticky: 'h2 { position: sticky; top: 40px }',
    par: ['parent · z-index: auto', 'parent · z-index: 1'], kid: 'child · z-index: 9999', sib: 'sibling · z-index: 2',
    names: ['A', 'B', 'C'], badge: 'NEW'
  } };
  var POSK8 = [0, 1, 2, 2, 3, 4, -1, -1, -1];
  var L8 = { code: [
    '.b     { position: relative; top: 10px; left: 20px; }',
    '.card  { position: relative; }   /* the anchor */',
    '.badge { position: absolute; top: -12px; right: 14px; }',
    '',
    'header { position: fixed; top: 0; }   /* stays on screen */',
    'h2     { position: sticky; top: 40px; } /* sticks while scrolling */',
    '',
    '.parent  { position: relative; z-index: 1; }  /* new stacking context */',
    '.child   { position: absolute; z-index: 9999; }',
    '.sibling { position: absolute; z-index: 2; }'
  ] }.code;
  var FL8 = K.finder(L8);
  var R8 = function (a, k) {
    var sc = k >= 4 ? P8.SCROLL : 0, gone = k >= 5;
    K.on(a, 'hcx-p8-vp', true);
    K.on(a, 'hcx-p8-card hcx-p8-b0 hcx-p8-b1 hcx-p8-b2', !gone);
    a.move('hcx-p8-card', P8.CARD.x, P8.CARD.y - sc);
    a.text('hcx-p8-cl', esc(k === 2 || k >= 4 ? C8.code.cardB : C8.code.cardA));
    BLK8.forEach(function (y, i) {
      var rel = i === 1 && k >= 1;
      a.move('hcx-p8-b' + i, 80 + (rel ? P8.REL[0] : 0), y - sc + (rel ? P8.REL[1] : 0));
    });
    K.tone(a, 'hcx-p8-b1', k >= 1 ? 'blue' : 'gray');
    K.on(a, 'hcx-p8-gh', k >= 1 && k <= 3);
    K.on(a, 'hcx-p8-bd', k >= 2 && !gone);
    if (k === 3) a.move('hcx-p8-bd', CORNER8.x, CORNER8.y); else a.move('hcx-p8-bd', BADGE8.x, BADGE8.y - sc);
    K.tone(a, 'hcx-p8-bd', k === 3 ? 'red' : 'amber');
    K.on(a, 'hcx-p8-hd', k >= 4);
    K.on(a, 'hcx-p8-st', k >= 4);
    a.move('hcx-p8-st', 40, gone ? P8.HEADER + 22 : P8.STICKY_Y - sc);
    K.tone(a, 'hcx-p8-st', gone ? 'purple' : 'gray');
    [0, 1, 2].forEach(function (i) {
      K.on(a, 'hcx-p8-p' + i, k >= 4);
      a.move('hcx-p8-p' + i, 40, (gone ? 110 : P8.STICKY_Y + 50 - sc) + i * 30);
    });
    C8.code.pos.forEach(function (p, i) {
      K.on(a, 'hcx-p8-k' + i, true);
      K.tone(a, 'hcx-p8-k' + i, POSK8[k] === i ? 'green' : 'gray');
      K.cls(a, 'hcx-p8-k' + i, 'glow', POSK8[k] === i);
    });
    K.on(a, 'hcx-p8-sx', k >= 6);
    a.css('hcx-p8-par', 'z-index', k >= 7 ? '1' : 'auto');
    a.text('hcx-p8-parl', esc(C8.code.par[k >= 7 ? 1 : 0]));
    K.on(a, 'hcx-p8-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'positioning-stacking', title: '配置と重なり順', pillar: 'レイアウト', file: 'position.css',
    tag: '<b>position</b> はボックスを5通りの方法で通常フローから外し、<b>z-index</b> が上に来るものを決めます。ただし自分の<b>スタッキングコンテキスト</b>の中だけです。',
    code: L8.join('\n'),
    html:
      I('hcx-p8-vp', 20, 16, '<span class="region-l">viewport</span>', { w: 460, h: 366, cls: 'region hidden' }) +
      I('hcx-p8-card', P8.CARD.x, P8.CARD.y, '<div class="hcx-tag" id="hcx-p8-cl"></div>', { w: P8.CARD.w, h: P8.CARD.h, cls: 'card gray hidden' }) +
      I('hcx-p8-gh', 80, BLK8[1], '', { w: 280, cls: 'hcx-p8-ghost hidden' }) +
      C8.code.names.map(function (n, i) { return I('hcx-p8-b' + i, 80, BLK8[i], n, { w: 280, cls: 'card gray hcx-p8-blk hidden' }); }).join('') +
      K.chip('hcx-p8-bd', BADGE8.x, BADGE8.y, esc(C8.code.badge), 'amber') +
      [0, 1, 2].map(function (i) { return I('hcx-p8-p' + i, 40, P8.STICKY_Y + 50 + i * 30, '', { w: 400 - i * 60, cls: 'hcx-p8-bar hidden' }); }).join('') +
      I('hcx-p8-st', 40, P8.STICKY_Y, '<span class="hcx-tag">' + esc(C8.code.sticky) + '</span>', { w: 420, cls: 'card gray hidden' }) +
      I('hcx-p8-hd', 20, 16, '<span class="hcx-tag">' + esc(C8.code.head) + '</span>', { w: 460, cls: 'card blue hidden' }) +
      C8.code.pos.map(function (p, i) { return K.chip('hcx-p8-k' + i, 510, 20 + i * 40, 'position: ' + p, 'gray'); }).join('') +
      K.raw('hcx-p8-sx', 500, 226, '<div class="hcx-p8-sx">' +
        '<div class="hcx-p8-par" id="hcx-p8-par"><span id="hcx-p8-parl"></span><div class="hcx-p8-kid">' + esc(C8.code.kid) + '</div></div>' +
        '<div class="hcx-p8-sib">' + esc(C8.code.sib) + '</div></div>') +
      K.moral('hcx-p8-moral', 'absolute には位置指定された祖先が必要。z-index はスタッキングコンテキストの中でだけ競う'),
    steps: K.steps(R8, [
      [FL8.ids('.card  {'), 'すべての要素は <b>position: static</b> から始まります。通常フローで1つずつ並び、top や left は効きません。'],
      [FL8.ids('.b     {'), '<b>relative</b> は B を 20px と 10px <b>見た目だけ</b>ずらします。元の場所は確保されたままで、ほかは動きません。', 3800, 'hcx-p8-b1'],
      [FL8.ids('.card  {', '.badge {'), '<b>absolute</b> はバッジをフローから外し、最も近い<b>位置指定された祖先</b>、つまりカードを基準に置きます。', 4000, 'hcx-p8-bd'],
      [FL8.ids('.badge {'), 'カードから position: relative を外すと、バッジはさらに上をたどり、<b>ページの角</b>に飛びます。よくあるバグです。', 4000, 'hcx-p8-bd'],
      [FL8.ids('header {'), '<b>fixed</b> はヘッダーを<b>ビューポート</b>に固定します。ページはその下をスクロールします。', 3600, 'hcx-p8-hd'],
      [FL8.ids('h2     {'), '<b>sticky</b> は top: 40px に届くまで普通にスクロールし、そこからはセクションが過ぎるまで貼り付きます。', 4000, 'hcx-p8-st'],
      [FL8.ids('.child', '.sibling'), '重なったボックスは <b>z-index</b> の順に積まれます。親が z-index auto なら、子 (9999) は兄弟 (2) より上です。', 4000, 'hcx-p8-sx'],
      [FL8.ids('.parent'), '親に <b>z-index: 1</b> を付けると<b>スタッキングコンテキスト</b>ができます。子の 9999 はその中でしか効かず、兄弟の下になります。', 4400, 'hcx-p8-sx'],
      [FL8.ids('.parent', '.child', '.sibling'), 'z-index が「効かない」ときは、スタッキングコンテキストを作った祖先を探しましょう。', 3400]
    ])
  });

  /* ======================= 9. Custom properties and theming ======================= */
  var T9 = { BLUE: '#1f6feb', TEAL: '#0f8b8d', ORANGE: '#d9480f', TEAL_D: '#3cc4c6', LBG: '#ffffff', LTX: '#1d2433', DBG: '#10141c', DTX: '#e6e9ef',
    SPACE: [8, 12], FALL: '#555555' };
  var HARD9 = { code: ['.btn   { background: ' + T9.BLUE + '; }', 'a      { color: ' + T9.BLUE + '; }', '.badge { border-color: ' + T9.BLUE + '; }'] }.code;
  var PAD9 = T9.SPACE.map(function (s) { return s * 2; });
  if (HARD9.filter(function (r) { return r.indexOf(T9.BLUE) >= 0; }).length !== 3 || PAD9.join() !== '16,24') throw new Error('custom-properties: data');
  /* per step: brand, bg, text, space, promo override */
  var ST9 = [
    [T9.BLUE, T9.LBG, T9.LTX, 8, ''], [T9.BLUE, T9.LBG, T9.LTX, 8, ''], [T9.TEAL, T9.LBG, T9.LTX, 8, ''],
    [T9.TEAL, T9.LBG, T9.LTX, 8, T9.ORANGE], [T9.TEAL, T9.LBG, T9.LTX, 8, T9.ORANGE], [T9.TEAL_D, T9.DBG, T9.DTX, 8, T9.ORANGE],
    [T9.TEAL, T9.LBG, T9.LTX, 8, T9.ORANGE], [T9.TEAL, T9.LBG, T9.LTX, 12, T9.ORANGE], [T9.TEAL, T9.LBG, T9.LTX, 12, T9.ORANGE]
  ];
  var C9 = { code: {
    hard: HARD9.join('\n'), names: ['--brand', '--bg', '--text', '--space', '--accent'],
    fall: '(not set) → ' + T9.FALL, promo: '.promo { --brand: ' + T9.ORANGE + '; }',
    theme: ['system: light', 'system: dark', 'system: dark · user: light'], badge: 'NEW'
  } };
  var L9 = { code: [
    ':root {',
    '  --brand: #1f6feb;',
    '  --bg: #ffffff;',
    '  --text: #1d2433;',
    '  --space: 8px;',
    '}',
    '.btn   { background: var(--brand); padding: var(--space) calc(var(--space) * 2); }',
    'a      { color: var(--brand); }',
    '.badge { border-color: var(--brand); }',
    '.promo { --brand: #d9480f; }       /* only inside .promo */',
    '.note  { color: var(--accent, #555555); }  /* fallback */',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root { --bg: #10141c; --text: #e6e9ef; }',
    '}',
    '[data-theme="light"] { --bg: #ffffff; --text: #1d2433; }',
    '.card { padding: calc(var(--space) * 2); }   /* 16px, then 24px */'
  ] }.code;
  var FL9 = K.finder(L9);
  var R9 = function (a, k) {
    var s = ST9[k];
    K.on(a, 'hcx-c9-hard', k === 0);
    K.on(a, 'hcx-c9-tok', k >= 1);
    K.on(a, 'hcx-c9-pvi', true);
    a.css('hcx-c9-pv', '--hb', s[0]);
    a.css('hcx-c9-pv', '--hbg', s[1]);
    a.css('hcx-c9-pv', '--htx', s[2]);
    a.css('hcx-c9-pv', '--hsp', s[3] + 'px');
    a.css('hcx-c9-promo', '--hb', s[4]);
    [s[0], s[1], s[2]].forEach(function (v, i) {
      a.text('hcx-c9-v' + i, '<i class="hcx-c9-sw" style="background:' + v + '"></i>' + v);
    });
    a.text('hcx-c9-v3', s[3] + 'px');
    K.cls(a, 'hcx-c9-t0', 'hcx-hot', k === 2);
    K.cls(a, 'hcx-c9-t1 hcx-c9-t2', 'hcx-hot', k === 5 || k === 6);
    K.cls(a, 'hcx-c9-t3', 'hcx-hot', k === 7);
    K.on(a, 'hcx-c9-t4', k >= 4);
    K.cls(a, 'hcx-c9-t4', 'hcx-hot', k === 4);
    K.on(a, 'hcx-c9-pr', k === 3);
    K.on(a, 'hcx-c9-th', k === 5 || k === 6);
    a.text('hcx-c9-th', esc(C9.code.theme[k === 6 ? 2 : 1]));
    K.on(a, 'hcx-c9-sp', k >= 7);
    a.text('hcx-c9-sp', 'padding = ' + s[3] + ' × 2 = ' + s[3] * 2 + 'px');
    K.on(a, 'hcx-c9-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'custom-properties', title: 'カスタムプロパティとテーマ', pillar: 'デザインシステム', file: 'tokens.css',
    tag: 'カスタムプロパティ (<b>--name</b>) はブラウザーが<b>その場で</b>解決する変数です。トークンを1つ変えると、それを使うすべてのルールが変わります。',
    code: L9.join('\n'),
    html:
      K.box('hcx-c9-hard', 20, 16, 330, '<div class="hcx-hd">同じ色を3回入力</div>' + K.code(C9.code.hard), 'red') +
      K.box('hcx-c9-tok', 20, 16, 330, '<div class="hcx-hd">:root のデザイントークン</div>' +
        C9.code.names.map(function (n, i) {
          return K.field('hcx-c9-t' + i, esc(n), i === 4 ? esc(C9.code.fall) : '<span id="hcx-c9-v' + i + '"></span>');
        }).join(''), 'blue') +
      K.raw('hcx-c9-pvi', 380, 16, '<div id="hcx-c9-pv">' +
        '<b style="font-size:16px">Komorebi Bakery</b>' +
        '<div class="hcx-c9-row"><span class="hcx-c9-btn">注文する</span><span class="hcx-c9-link">メニューを見る</span></div>' +
        '<div class="hcx-c9-promo" id="hcx-c9-promo"><div class="hcx-c9-row"><span class="hcx-c9-badge">' + esc(C9.code.badge) + '</span><span class="hcx-c9-link">冬のセール</span></div></div>' +
        '</div>') +
      K.chip('hcx-c9-pr', 380, 200, esc(C9.code.promo), 'amber') +
      K.chip('hcx-c9-th', 380, 200, '', 'purple') +
      K.chip('hcx-c9-sp', 380, 200, '', 'green') +
      K.moral('hcx-c9-moral', 'デザインの決定は一度だけトークンとして名前を付け、どこでも再利用する'),
    steps: K.steps(R9, [
      [FL9.ids('.btn   {', 'a      {', '.badge {'), '変数がないと、ブランド色 <b>' + T9.BLUE + '</b> を3つのルールに書くことになります。リブランドのたびに全ファイルを探し回ります。', 3800, 'hcx-c9-hard'],
      [FL9.ids(':root {', '--brand:', '--bg:', '--text:', '--space:'), '<b>デザイントークン</b>を <b>:root</b> に一度だけ定義します。ダッシュ2つで始まる名前がカスタムプロパティです。'],
      [FL9.ids('var(--brand); padding', 'color: var(--brand)', 'border-color: var(--brand)'), 'ルールは <b>var()</b> で読み出します。--brand をティールに変えると、ボタン、リンク、バッジがまとめて変わります。', 3800, 'hcx-c9-t0'],
      [FL9.ids('.promo {'), 'カスタムプロパティは<b>継承</b>され、どの要素にも設定できます。.promo の中では --brand がオレンジ、ほかはティールのままです。', 4000, 'hcx-c9-promo'],
      [FL9.ids('.note  {'), '<b>フォールバック</b>はカンマの後に書きます。--accent が未設定なので var(--accent, #555555) は #555555 になります。', 3600, 'hcx-c9-t4'],
      [FL9.ids('prefers-color-scheme', ':root { --bg: #10141c'), 'ダークモードはトークンの差し替えです。システムがダークを好むとき <b>--bg</b> と <b>--text</b> を上書きします。部品の CSS は変わりません。', 4000, 'hcx-c9-pvi'],
      [FL9.ids('[data-theme="light"]'), '利用者にも選ばせましょう。ページの <b>data-theme="light"</b> のような属性がシステム設定を上書きします。', 3800],
      [FL9.ids('.card {', '--space:'), '余白も同じです。--space を 12px にすると、<b>calc(var(--space) * 2)</b> はどこでも <b>24px</b> になります。', 3800, 'hcx-c9-sp'],
      [FL9.ids(':root {'), 'トークンはデザイナーと開発者の共通言語です。1つの名前、1つの値を、どこでも使います。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    accessibility: {
      facts: [['WCAG', 'W3C の Web コンテンツ・アクセシビリティ・ガイドライン。目標は通常レベル AA'],
        ['コントラスト (AA)', '通常の文字は 4.5:1、大きな文字は 3:1'],
        ['アクセシブルな名前', '支援技術が読み上げる名前。ラベル、内容、alt、aria-label から決まる'],
        [':focus-visible', 'キーボード操作時など、ブラウザーがフォーカス表示が必要と判断したときに一致'],
        ['aria-describedby', '名前の後に読まれる追加テキスト (ヒントやエラー) を指す']],
      pitfalls: ['代わりのフォーカススタイルなしに、すべての要素へ outline: none。',
        'エラーを色だけ (赤い枠) で示す。',
        'alt="image" やファイル名を alt にする。画像が利用者に伝える内容を書きましょう。',
        'ネイティブ要素なら無料でできることを ARIA で直そうとする。'],
      uses: ['公共機関、銀行、大手通販では契約で WCAG AA を求めることがよくあります。',
        '日本では国内規格 JIS X 8341-3 が WCAG と整合しています。最新の要件は公式情報を確認してください。',
        'アクセシビリティは誰の役にも立ちます。静かな電車での字幕、小さなスマホでの大きなタップ領域、わかりやすいエラー。'],
      interview: [{ q: 'アイコンだけのボタンをアクセシブルにするには?', a: 'button 要素を使い、名前を付けます。視覚的に隠したテキストか aria-label (例: aria-label="Close")。アイコン自体には aria-hidden を付けます。' },
        { q: '白地にグレー #767676 の文字は AA を満たす?', a: 'ぎりぎり満たします。約 4.54:1 で、通常の文字の 4.5:1 を上回ります。' }]
    },
    'positioning-stacking': {
      facts: [['static', '通常フロー。初期値'],
        ['relative', '見た目だけずらし、場所は残る。absolute の子の基準になる'],
        ['absolute', 'フローの外。最も近い位置指定された祖先を基準に配置'],
        ['fixed', 'ビューポートを基準に配置 (祖先に transform や filter がある場合を除く)'],
        ['スタッキングコンテキスト', 'z-index 付きの position、1 未満の opacity、transform、isolation: isolate などで作られる']],
      pitfalls: ['親に position: relative を付け忘れ、absolute の子がページの角に飛ぶ。',
        '本当の原因が親のスタッキングコンテキストなのに、z-index を 9999 に上げる。',
        '親に overflow: hidden がある、または top がないため sticky が貼り付かない。',
        'レイアウト全体を absolute で組む。内容の長さが変わった途端に崩れます。'],
      uses: ['カードに置くバッジ、ツールチップ、閉じるボタン。', '貼り付く表の見出しやセクション見出し。',
        '最上層のモーダルやトースト。ネイティブの dialog 要素はモーダルを最上層に表示します。'],
      interview: [{ q: 'absolute のツールチップが違う場所に出ます。まず何を確認しますか?', a: 'どの祖先が位置指定されているかです。ツールチップは static でない最も近い祖先を基準に置かれます。意図した親に position: relative を付けます。' },
        { q: 'z-index: 9999 の要素が z-index: 2 の要素の下に出るのはなぜ?', a: '別のスタッキングコンテキスト (例えば z-index: 1 の親) の中にあるからです。その z-index は親の中での順番しか決めません。' }]
    },
    'custom-properties': {
      facts: [['--name', 'カスタムプロパティ。大文字と小文字を区別し、既定で継承される'],
        ['var(--x, fallback)', '値を読む。未設定ならフォールバックを使う'],
        ['デザイントークン', '名前の付いたデザインの決定。色、余白、角丸、文字サイズ'],
        ['prefers-color-scheme', '利用者のシステムのライト/ダーク設定を調べるメディア特性'],
        ['@property', 'カスタムプロパティを型付きで登録し、アニメーションできるようにする']],
      pitfalls: ['メディアクエリの条件で変数が使えると思う。@media (min-width: var(--x)) は動きません。',
        'トークンを役割 (--brand) ではなく値 (--blue) で名付ける。リブランドで名前が嘘になります。',
        'var(--brnad) のような打ち間違いは、黙って継承値か初期値になることを忘れる。',
        '文字のダーク色だけ決めて、枠線や影を忘れる。'],
      uses: ['デザインシステムは、デザインツールと CSS の両方で使うトークンを提供します。', 'ホワイトラベル製品は、いくつかのトークンを上書きして顧客のブランドにします。',
        'ダークモードやハイコントラストのテーマをトークンのセットとして持つ。'],
      interview: [{ q: 'Sass の変数と CSS カスタムプロパティの違いは?', a: 'Sass の変数はビルド時に置き換えられます。カスタムプロパティはブラウザーの中に存在し、継承され、要素やメディアクエリごとに変えられ、実行時に JavaScript からも変更できます。' },
        { q: '既存のサイトにダークモードを加えるには?', a: '色をトークンに移し、prefers-color-scheme: dark でダークの値を設定し、localStorage に保存した data-theme 属性で利用者が上書きできるようにします。' }]
    }
  });
})();
