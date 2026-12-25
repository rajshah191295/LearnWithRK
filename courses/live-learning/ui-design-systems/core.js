/* UI Design & Design Systems track: Foundations lessons (level 'core'):
 * visual hierarchy, spacing scales and the grid, type scale and colour contrast.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights note lines found by a
 * fixed key (notes() rows are [key, text]; keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or a jump lands on the same picture as playback. Every number on stage comes from the fixed
 * data below, with checks that throw if it drifts (contrast ratios use the WCAG 2.x formula).
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with uds1-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="uds1-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, t) { return I(id, 0, 396, '<span>' + t + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes rows are [key, text]; at('key', ...) returns the 0-indexed lines */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('ui-design-systems core ' + name + ': no note ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* set exactly the mode classes in `on` among `all` on one element */
  var modes = function (a, id, all, on) {
    all.forEach(function (c) { if (on.indexOf(c) >= 0) a.add(id, c); else a.rm(id, c); });
  };
  /* WCAG 2.x relative luminance and contrast ratio */
  var lum = function (hex) {
    var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16) / 255; })
      .map(function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  var ratio = function (fg, bg) {
    var x = lum(fg), y = lum(bg);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };

  var S = [];

  /* ======================= 1. Visual hierarchy ======================= */
  var N1 = notes('hierarchy', [
    ['h', '# Visual hierarchy · where the eye goes first'],
    ['why', 'Users scan; they do not read every word'],
    ['flat', 'All the same → nothing stands out'],
    ['', ''],
    ['tools', '# Four tools to rank elements'],
    ['size', '- Size: bigger reads first'],
    ['weight', '- Weight and colour: bold, filled, high contrast'],
    ['space', '- Space: group related things, separate the rest'],
    ['order', '- Position: top-left first in left-to-right UIs'],
    ['', ''],
    ['check', '# Check it'],
    ['squint', '- Squint test: blur the screen; what is left?'],
    ['one', '- One primary action per view'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Decide what matters most, then make it look that way']
  ]);
  /* type sizes on the card, in px: title, price, body, button */
  var H_SIZE = [24, 20, 14, 14];
  var H_RATIO = Math.round(100 * H_SIZE[0] / H_SIZE[2]) / 100;
  if (H_SIZE.length !== 4 || H_RATIO !== 1.71) throw new Error('hierarchy: data');
  var H_MODES = ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord', 'uds1-blur', 'uds1-two'];
  var H_ALL = ['uds1-a-mock', 'uds1-a-side', 'uds1-a-moral'];
  var hMock = function (a, on) { modes(a, 'uds1-a-mock', H_MODES, on); };
  var hNum = function (n) { return '<i class="uds1-n">' + n + '</i>'; };
  S.push({
    level: 'core', id: 'uids-hierarchy', title: 'Visual Hierarchy: Where the Eye Goes', pillar: 'Hierarchy', file: 'hierarchy.md',
    tag: 'Size, weight, colour and space tell the eye <b>what to read first</b>.',
    code: N1.code,
    html:
      I('uds1-a-mock', 40, 34, '<div class="uds1-img"></div>' +
        '<div class="uds1-t">' + hNum(1) + 'Kumo Coffee Box</div>' +
        '<div class="uds1-p">' + hNum(2) + '¥2,400 / month</div>' +
        '<div class="uds1-d">Fresh beans from small roasters, every two weeks.</div>' +
        '<div class="uds1-acts"><span class="uds1-b1">' + hNum(3) + 'Subscribe</span><span class="uds1-b2">' + hNum(4) + 'Send as a gift</span></div>',
        { w: 320, cls: 'uds1-mock hidden' }) +
      I('uds1-a-side', 400, 34, '', { w: 370, cls: 'card blue uds1-side hidden' }) +
      moral('uds1-a-moral', 'Decide what matters most, then make it look that way'),
    steps: [
      { line: N1.at('h', 'why', 'flat'), say: 'Here every element has the same size, weight and colour. The eye has <b>no place to start</b>, so people skim past it.', run: function (a) {
        hMock(a, []);
        a.text('uds1-a-side', hd('A flat card') + li('Title, price, text and buttons all look the same.') + li('Users <b>scan</b> a screen in a few seconds. Without a clear first thing, they miss the offer.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('tools', 'size'), say: '<b>Size</b> is the strongest signal: the title grows to ' + H_SIZE[0] + ' px and the price to ' + H_SIZE[1] + ' px, while body text stays at ' + H_SIZE[2] + ' px.', run: function (a) {
        hMock(a, ['uds1-sz']);
        a.text('uds1-a-side', hd('1 · Size') + li('Title <b>' + H_SIZE[0] + ' px</b> · price <b>' + H_SIZE[1] + ' px</b> · body <b>' + H_SIZE[2] + ' px</b>') +
          li('The title is ' + H_RATIO + '× the body size: a clear step, not a tiny one.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
        a.flash('uds1-a-mock');
      }, wait: 3800 },
      { line: N1.at('weight'), say: '<b>Weight and colour</b> rank the actions: the main button is filled; the second one becomes a quiet text link.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt']);
        a.text('uds1-a-side', hd('2 · Weight and colour') + li('A <b>filled</b> button in the brand colour says “this is the main action”.') +
          li('The gift option is still there, but as a lighter link.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('space'), say: '<b>Space</b> groups things: title and price sit close together; the buttons get their own area below.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp']);
        a.text('uds1-a-side', hd('3 · Space (proximity)') + li('Things that are <b>close</b> look related.') +
          li('More space <b>between</b> groups than <b>inside</b> them: the card now has three clear parts.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('order'), say: 'Now the reading order is clear: <b>1 title, 2 price, 3 main action, 4 second action</b>.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord']);
        a.text('uds1-a-side', hd('4 · Position and order') + li('In left-to-right languages the eye starts <b>top left</b> and moves down.') +
          li('Put the most important thing where the eye lands first.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('check', 'squint'), say: 'The <b>squint test</b>: blur the design. If the title and the main button still stand out, the hierarchy works.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-blur']);
        a.text('uds1-a-side', hd('Squint test') + li('Blur the screen (or step back and squint).') +
          li('You should still see: <b>one heading</b>, <b>one strong button</b>, and calm text.') + li('If everything blurs into grey, add contrast.', 'uds1-warn'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3800 },
      { line: N1.at('one'), say: 'Two filled buttons <b>compete</b>: which one should I press? The eye jumps back and forth.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-two']);
        a.text('uds1-a-side', hd('Competing actions') + li('“Subscribe” and “Send as a gift” now look equally important.', 'uds1-warn') +
          li('When everything is loud, nothing is.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
        a.flash('uds1-a-mock', 'shake');
      }, wait: 3600 },
      { line: N1.at('one'), say: 'Keep <b>one primary action per view</b>; other actions use quieter styles.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord']);
        a.text('uds1-a-side', hd('One primary action') + li('Primary: filled · secondary: outline or text link.', 'uds1-ok') +
          li('Ask the team: <b>what should most people do here?</b> That one gets the filled style.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side');
      }, wait: 3600 },
      { line: N1.at('take', 'take1'), say: 'Hierarchy is a <b>decision first</b> (what matters most?) and a style second.', run: function (a) {
        hMock(a, ['uds1-sz', 'uds1-wt', 'uds1-sp', 'uds1-ord']);
        a.text('uds1-a-side', hd('Recap') + li('Size → weight and colour → space → position.') + li('Check with the squint test.') + li('One primary action per view.'));
        paint(a, H_ALL, 'uds1-a-mock uds1-a-side uds1-a-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Spacing scale and grid ======================= */
  var N2 = notes('spacing', [
    ['h', '# Spacing scale · a short list of allowed gaps'],
    ['scale', '4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 px'],
    ['why', 'Fewer choices → faster work, a calmer page'],
    ['', ''],
    ['prox', '# Proximity rule'],
    ['inside', '- Gap inside a group < gap between groups'],
    ['', ''],
    ['grid', '# 12-column grid'],
    ['parts', 'Container 1200 · 12 columns · gutter 24'],
    ['col', 'Column = (1200 − 11 × 24) ÷ 12 = 78'],
    ['span', '- Span = n columns + (n − 1) gutters'],
    ['twelve', '- 12 splits into 1, 2, 3, 4, 6 or 12 equal parts'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'Pick gaps from the scale and widths from the grid']
  ]);
  var SCALE = [4, 8, 12, 16, 24, 32, 48, 64];
  var G = { W: 1200, COLS: 12, GUT: 24 };
  var G_COL = (G.W - (G.COLS - 1) * G.GUT) / G.COLS;
  var span = function (n) { return n * G_COL + (n - 1) * G.GUT; };
  if (G_COL !== 78 || span(3) !== 282 || span(9) !== 894 || span(3) + G.GUT + span(9) !== G.W || span(4) !== 384 ||
    4 * span(3) + 3 * G.GUT !== G.W || SCALE.length !== 8) throw new Error('spacing: data');
  /* form: three rows (label + input) and a button. gaps inside rows / between rows / before the button */
  var F_MESSY = { inner: [3, 13, 9], between: [7, 22], btn: 15 };
  var F_TIDY = { inner: [8, 8, 8], between: [24, 24], btn: 32 };
  if (sum(F_TIDY.inner) !== 24 || [8, 24, 32].some(function (v) { return SCALE.indexOf(v) < 0; })) throw new Error('spacing: form');
  var F_LAB = 18, F_IN = 34, F_TOP = 84, F_X = 60;
  /* y of each row and of the button for a set of gaps */
  var fLayout = function (g) {
    var y = F_TOP, rows = [];
    g.inner.forEach(function (gi, k) { rows.push(y); y += F_LAB + gi + F_IN + (k < 2 ? g.between[k] : g.btn); });
    return { rows: rows, btn: y };
  };
  var F_ROWS = ids('uds1-b-r', 3), F_TAGS = ids('uds1-b-g', 6), SC_BARS = ids('uds1-b-s', SCALE.length);
  var G_COLS = ids('uds1-b-c', G.COLS);
  var GX = 100, GPX = 0.5, GY = 92, GH = 210;
  var gx = function (col) { return GX + col * (G_COL + G.GUT) * GPX; };
  var CARD4 = ids('uds1-b-k', 4);
  var F_LABELS = ['Name', 'Email', 'Company'];
  var SP_ALL = F_ROWS.concat(F_TAGS, SC_BARS, G_COLS, CARD4, ['uds1-b-frame', 'uds1-b-btn', 'uds1-b-sh', 'uds1-b-side', 'uds1-b-gh',
    'uds1-b-sb', 'uds1-b-mn', 'uds1-b-f', 'uds1-b-moral']);
  var FORM = F_ROWS.concat(['uds1-b-frame', 'uds1-b-btn']).join(' ');
  /* place the form rows, the button and the six gap tags for a set of gaps; `good` colours the tags */
  var fForm = function (a, g, good) {
    var L = fLayout(g);
    F_ROWS.forEach(function (id, k) { a.move(id, F_X, L.rows[k]); a.css(id, '--g', g.inner[k] + 'px'); });
    a.move('uds1-b-btn', F_X, L.btn);
    var tags = [];
    g.inner.forEach(function (v, k) { tags.push([L.rows[k] + F_LAB + v / 2, v, 'in']); });
    g.between.forEach(function (v, k) { tags.push([L.rows[k] + F_LAB + g.inner[k] + F_IN + v / 2, v, 'out']); });
    tags.push([L.btn - g.btn / 2, g.btn, 'out']);
    tags.forEach(function (t, k) {
      var id = F_TAGS[k];
      a.move(id, 306, Math.round(t[0] - 11));
      a.text(id, t[1] + ' px');
      tone(a, id, good === 'prox' ? (t[2] === 'in' ? 'green' : 'blue') : good ? 'green' : (SCALE.indexOf(t[1]) < 0 ? 'red' : 'amber'));
    });
  };
  S.push({
    level: 'core', id: 'uids-spacing-grid', title: 'Spacing Scales and the 12-Column Grid', pillar: 'Layout', file: 'spacing.md',
    tag: 'A short <b>spacing scale</b> and a <b>column grid</b> turn guesswork into a few clear rules.',
    code: N2.code,
    html:
      I('uds1-b-frame', 40, 60, '', { w: 316, h: 330, cls: 'uds1-frame hidden' }) +
      F_ROWS.map(function (id, k) {
        return I(id, F_X, F_TOP, '<div class="uds1-lab">' + F_LABELS[k] + '</div><div class="uds1-in"></div>', { w: 230, cls: 'uds1-row hidden' });
      }).join('') +
      I('uds1-b-btn', F_X, 300, 'Send', { w: 110, h: 34, cls: 'uds1-btn hidden' }) +
      F_TAGS.map(function (id) { return I(id, 306, 100, '', { w: 62, cls: 'uds1-gap hidden' }); }).join('') +
      I('uds1-b-sh', 430, 46, 'Spacing scale (px)', { w: 320, cls: 'uds1-cap hidden' }) +
      SCALE.map(function (v, k) {
        return I(SC_BARS[k], 430, 76 + k * 36, '<b>' + v + '</b><i style="width:' + v * 3 + 'px"></i>', { w: 320, h: 26, cls: 'uds1-sbar hidden' });
      }).join('') +
      I('uds1-b-side', 420, 60, '', { w: 350, cls: 'card blue uds1-side hidden' }) +
      I('uds1-b-gh', GX, 46, 'Container ' + G.W + ' px · ' + G.COLS + ' columns · gutter ' + G.GUT + ' px (shown at half size)', { w: 600, cls: 'uds1-cap uds1-c hidden' }) +
      G_COLS.map(function (id, k) { return I(id, gx(k), GY, '', { w: G_COL * GPX, h: GH, cls: 'uds1-col hidden' }); }).join('') +
      I('uds1-b-sb', GX, GY + 20, '<b>sidebar · 3 cols</b><small>' + span(3) + ' px</small>', { w: span(3) * GPX, h: 170, cls: 'uds1-span purple hidden' }) +
      I('uds1-b-mn', gx(3), GY + 20, '<b>main · 9 cols</b><small>' + span(9) + ' px</small>', { w: span(9) * GPX, h: 170, cls: 'uds1-span blue hidden' }) +
      CARD4.map(function (id, k) {
        return I(id, gx(3 * k), GY + 40, '<b>3 cols</b><small>' + span(3) + ' px</small>', { w: span(3) * GPX, h: 130, cls: 'uds1-span green hidden' });
      }).join('') +
      I('uds1-b-f', 150, 318, '', { w: 500, cls: 'uds1-formula hidden' }) +
      moral('uds1-b-moral', 'Gaps from the scale, widths from the grid'),
    steps: [
      { line: N2.at('h'), say: 'This form uses whatever gap “looked right”: <b>3, 13, 9, 7, 22, 15 px</b>. None of them repeat, and the page feels uneasy.', run: function (a) {
        fForm(a, F_MESSY, false);
        a.text('uds1-b-side', hd('Random gaps') + li('Each designer and developer picked their own numbers.') + li('Red tags: values that are not on any scale.', 'uds1-warn') +
          li('Result: small, random differences everywhere.'));
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-side');
      }, wait: 3800 },
      { line: N2.at('scale', 'why'), say: 'A <b>spacing scale</b> is a short list of allowed gaps. Most teams build it on a 4 or 8 px base.', run: function (a) {
        fForm(a, F_MESSY, false);
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-sh ' + SC_BARS.join(' '));
      }, wait: 3600 },
      { line: N2.at('scale'), say: 'Now every gap comes from the scale: <b>8 px</b> inside a row, <b>24 px</b> between rows, <b>32 px</b> before the button.', run: function (a) {
        fForm(a, F_TIDY, true);
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-sh ' + SC_BARS.join(' '));
        [1, 4, 5].forEach(function (k) { a.flash(SC_BARS[k]); });
      }, wait: 3800 },
      { line: N2.at('prox', 'inside'), say: 'The <b>proximity rule</b>: the gap inside a group (green) is smaller than the gap between groups (blue). Each label now clearly belongs to its field.', run: function (a) {
        fForm(a, F_TIDY, 'prox');
        a.text('uds1-b-side', hd('Proximity') + li('<b>Inside</b> a group: 8 px (label → field).', 'uds1-ok') + li('<b>Between</b> groups: 24 px or more.') +
          li('If the two gaps are close in size, people cannot tell which label goes with which field.'));
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-side');
      }, wait: 4000 },
      { line: N2.at('grid', 'parts'), say: 'Widths come from a <b>grid</b>. A common web grid: a ' + G.W + ' px container, ' + G.COLS + ' columns and ' + G.GUT + ' px gutters.', run: function (a) {
        a.text('uds1-b-f', 'columns + gutters = the full container');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f ' + G_COLS.join(' '));
      }, wait: 3600 },
      { line: N2.at('col'), say: 'Column width = (container − 11 gutters) ÷ 12 = (' + G.W + ' − ' + (G.COLS - 1) * G.GUT + ') ÷ 12 = <b>' + G_COL + ' px</b>.', run: function (a) {
        a.text('uds1-b-f', '(' + G.W + ' − 11 × ' + G.GUT + ') ÷ 12 = <b>' + G_COL + ' px</b>');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f ' + G_COLS.join(' '));
        a.flash('uds1-b-f');
      }, wait: 3800 },
      { line: N2.at('span'), say: 'A block spans whole columns: 3 columns = ' + span(3) + ' px, 9 columns = ' + span(9) + ' px. With one gutter between them they fill exactly ' + G.W + ' px.', run: function (a) {
        a.text('uds1-b-f', span(3) + ' + ' + G.GUT + ' + ' + span(9) + ' = <b>' + G.W + ' px</b>');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f uds1-b-sb uds1-b-mn ' + G_COLS.join(' '));
      }, wait: 3800 },
      { line: N2.at('twelve'), say: '12 divides into 1, 2, 3, 4, 6 or 12 equal parts. Four cards of <b>3 columns</b> each fill the row with no leftover.', run: function (a) {
        a.text('uds1-b-f', '4 × ' + span(3) + ' + 3 × ' + G.GUT + ' = <b>' + G.W + ' px</b>');
        paint(a, SP_ALL, 'uds1-b-gh uds1-b-f ' + CARD4.join(' ') + ' ' + G_COLS.join(' '));
        CARD4.forEach(function (id, k) { a.later(k * 200, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: N2.at('take', 'take1'), say: 'Two small rule sets: <b>gaps from the scale</b>, <b>widths from the grid</b>. Reviews become “is it on the system?” instead of taste.', run: function (a) {
        fForm(a, F_TIDY, 'prox');
        a.text('uds1-b-side', hd('Recap') + li('Spacing scale: ' + SCALE.join(' · ') + ' px') + li('Inside a group < between groups.') +
          li('Grid: ' + G.COLS + ' columns of ' + G_COL + ' px, gutters of ' + G.GUT + ' px.'));
        paint(a, SP_ALL, FORM + ' ' + F_TAGS.join(' ') + ' uds1-b-side uds1-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Type scale and colour contrast ======================= */
  var N3 = notes('type-colour', [
    ['h', '# Type scale · sizes from one ratio'],
    ['ratio', 'Base 16 px × 1.25 per step → 16 · 20 · 25 · 31 · 39'],
    ['roles', '- Give each size a role: body, h3, h2, h1, display'],
    ['measure', '- Body text: about 45–75 characters per line'],
    ['lh', '- Line height about 1.5 for English body text'],
    ['', ''],
    ['c', '# Colour contrast (WCAG 2.x)'],
    ['formula', 'Ratio = (lighter + 0.05) ÷ (darker + 0.05), from 1:1 to 21:1'],
    ['aa', '- AA: 4.5:1 for normal text, 3:1 for large text'],
    ['ui', '- 3:1 for icons, borders and focus rings'],
    ['alone', '- Never use colour alone to carry meaning'],
    ['', ''],
    ['take', '# Takeaway'],
    ['take1', 'A small type scale and checked colour pairs']
  ]);
  var T_BASE = 16, T_R = 1.25, T_ROLES = ['body', 'h3', 'h2', 'h1', 'display'];
  var T_SIZES = T_ROLES.map(function (r, k) { return Math.round(T_BASE * Math.pow(T_R, k)); });
  if (T_SIZES.join(',') !== '16,20,25,31,39') throw new Error('type-colour: scale');
  /* contrast pairs: [text colour, background, label] */
  var PAIRS = [['#999999', '#FFFFFF', 'grey #999 on white'], ['#767676', '#FFFFFF', 'grey #767676 on white'],
    ['#FFFFFF', '#60A5FA', 'white on light blue #60A5FA'], ['#FFFFFF', '#2563EB', 'white on blue #2563EB']];
  var P_R = PAIRS.map(function (p) { return Math.round(100 * ratio(p[0], p[1])) / 100; });
  var AA = 4.5, AA_LARGE = 3;
  if (P_R.join(',') !== '2.85,4.54,2.54,5.17' || Math.round(ratio('#000000', '#FFFFFF')) !== 21) throw new Error('type-colour: contrast');
  var P_OK = P_R.map(function (r) { return r >= AA; });
  var T_LINES = ids('uds1-c-t', 5), P_TILES = ids('uds1-c-p', 4), P_MK = ids('uds1-c-m', 4);
  var MX = 60, MW = 680, MY = 312;
  var mx = function (r) { return MX + Math.round((r - 1) / 20 * MW); };
  var TC_ALL = T_LINES.concat(P_TILES, P_MK, ['uds1-c-side', 'uds1-c-wide', 'uds1-c-narrow', 'uds1-c-bar', 'uds1-c-q3', 'uds1-c-q45',
    'uds1-c-pal', 'uds1-c-note', 'uds1-c-e1', 'uds1-c-e2', 'uds1-c-moral']);
  var PARA = 'Good body text is easy to follow from the end of one line to the start of the next. Very long lines make the eye lose its place; very short ones break the rhythm.';
  var tLines = function (a, roles) {
    T_LINES.forEach(function (id, k) {
      a.text(id, '<b style="font-size:' + T_SIZES[k] + 'px">Aa</b><span>' + T_SIZES[k] + ' px' + (roles ? ' · ' + T_ROLES[k] : '') + '</span>');
    });
  };
  var METER = P_MK.join(' ') + ' uds1-c-bar uds1-c-q3 uds1-c-q45';
  S.push({
    level: 'core', id: 'uids-type-colour', title: 'Type Scale and Colour Contrast', pillar: 'Type & colour', file: 'type-colour.md',
    tag: 'Sizes from <b>one ratio</b>, and colour pairs <b>checked for contrast</b> before they ship.',
    code: N3.code,
    html:
      T_LINES.map(function (id, k) {
        var y = 40 + sum(T_SIZES.slice(0, k).map(function (s) { return s + 22; }));
        return I(id, 50, y, '', { w: 300, cls: 'uds1-tl hidden' });
      }).join('') +
      I('uds1-c-side', 420, 40, '', { w: 350, cls: 'card blue uds1-side hidden' }) +
      I('uds1-c-wide', 30, 56, '<small>Too wide</small><p>' + PARA + '</p>', { w: 740, cls: 'uds1-para uds1-bad hidden' }) +
      I('uds1-c-narrow', 30, 170, '<small>Comfortable width</small><p>' + PARA + '</p>', { w: 380, cls: 'uds1-para uds1-good hidden' }) +
      I('uds1-c-note', 440, 170, '', { w: 330, cls: 'card green uds1-side hidden' }) +
      I('uds1-c-pal', 40, 46, ['blue', 'gray', 'green', 'amber', 'red'].map(function (t, k) {
        return '<span class="uds1-sw ' + t + '"><i></i>' + ['primary', 'neutral', 'success', 'warning', 'danger'][k] + '</span>';
      }).join(''), { w: 720, cls: 'uds1-pal hidden' }) +
      PAIRS.map(function (p, k) {
        return I(P_TILES[k], 40 + k * 182, 112, '<div class="uds1-sam" style="color:' + p[0] + ';background:' + p[1] + '">Book now</div>' +
          '<small><i class="uds1-tn">' + (k + 1) + '</i> ' + p[2] + '</small><b>' + P_R[k] + ' : 1</b>', { w: 170, cls: 'uds1-tile hidden' });
      }).join('') +
      I('uds1-c-bar', MX, MY, '', { w: MW, h: 10, cls: 'uds1-mbar hidden' }) +
      I('uds1-c-q3', mx(AA_LARGE) - 112, MY + 18, '3 : 1 large text', { w: 110, cls: 'uds1-th uds1-r hidden' }) +
      I('uds1-c-q45', mx(AA) + 2, MY + 18, '4.5 : 1 normal text', { w: 130, cls: 'uds1-th hidden' }) +
      PAIRS.map(function (p, k) {
        return I(P_MK[k], mx(P_R[k]) - 9, MY - 28 - (k >= 2 ? 24 : 0), '<b>' + (k + 1) + '</b>', { w: 18, h: 18, cls: 'uds1-mk hidden' });
      }).join('') +
      I('uds1-c-e1', 60, 120, '<div class="uds1-lab">Email</div><div class="uds1-in uds1-err"></div>', { w: 280, cls: 'uds1-row hidden' }) +
      I('uds1-c-e2', 60, 230, '<div class="uds1-lab">Email</div><div class="uds1-in uds1-err"></div><div class="uds1-emsg">⚠ Enter an address like name@example.com</div>', { w: 300, cls: 'uds1-row hidden' }) +
      moral('uds1-c-moral', 'A small type scale and checked colour pairs'),
    steps: [
      { line: N3.at('h', 'ratio'), say: 'A <b>type scale</b> multiplies a base size by one ratio. From ' + T_BASE + ' px × ' + T_R + ' you get ' + T_SIZES.join(', ') + ' px.', run: function (a) {
        tLines(a, false);
        a.text('uds1-c-side', hd('Type scale') + li('Base <b>' + T_BASE + ' px</b>, ratio <b>' + T_R + '</b> (rounded to whole pixels).') + li('Five sizes cover almost every screen.'));
        paint(a, TC_ALL, T_LINES.join(' ') + ' uds1-c-side');
        T_LINES.forEach(function (id, k) { a.later(k * 220, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: N3.at('roles'), say: 'Each size gets a <b>role</b>, so nobody picks 17 or 22 px by eye.', run: function (a) {
        tLines(a, true);
        a.text('uds1-c-side', hd('Roles, not numbers') + li('Designers choose “h2”, not “25 px”.') + li('Code uses the same names, so design and build match.') +
          li('Add a size only when a real role needs it.'));
        paint(a, TC_ALL, T_LINES.join(' ') + ' uds1-c-side');
      }, wait: 3600 },
      { line: N3.at('measure', 'lh'), say: 'Line length matters too: very long lines tire the eye. Aim for roughly <b>45–75 characters</b> per line and a line height near <b>1.5</b>.', run: function (a) {
        a.text('uds1-c-note', hd('Line length') + li('Narrow column: about 60 characters per line.', 'uds1-ok') + li('Set a <b>max width</b> on text blocks, even on wide screens.'));
        paint(a, TC_ALL, 'uds1-c-wide uds1-c-narrow uds1-c-note');
      }, wait: 3800 },
      { line: N3.at('c'), say: 'Colours also get <b>roles</b>: primary, neutral, success, warning, danger. Each role must be readable on its background.', run: function (a) {
        paint(a, TC_ALL, 'uds1-c-pal');
        a.flash('uds1-c-pal');
      }, wait: 3400 },
      { line: N3.at('formula', 'aa'), say: 'WCAG measures <b>contrast</b> from 1:1 to 21:1. Normal text needs at least <b>4.5:1</b> (level AA); large text needs 3:1.', run: function (a) {
        P_TILES.forEach(function (id) { a.rm(id, 'uds1-pass uds1-fail'); });
        paint(a, TC_ALL, 'uds1-c-pal ' + P_TILES.join(' ') + ' uds1-c-bar uds1-c-q3 uds1-c-q45');
      }, wait: 3800 },
      { line: N3.at('aa'), say: 'Light grey <b>#999</b> on white is only ' + P_R[0] + ':1 and fails. The darker <b>#767676</b> reaches ' + P_R[1] + ':1 and passes.', run: function (a) {
        P_TILES.forEach(function (id, k) { a.rm(id, 'uds1-pass uds1-fail'); if (k < 2) a.add(id, P_OK[k] ? 'uds1-pass' : 'uds1-fail'); });
        paint(a, TC_ALL, 'uds1-c-pal ' + P_TILES.join(' ') + ' ' + METER.replace(P_MK[2], '').replace(P_MK[3], ''));
      }, wait: 4000 },
      { line: N3.at('aa', 'ui'), say: 'Button text too: white on light blue is ' + P_R[2] + ':1 (fail); on <b>#2563EB</b> it is ' + P_R[3] + ':1 (pass). Icons and borders need 3:1.', run: function (a) {
        P_TILES.forEach(function (id, k) { a.rm(id, 'uds1-pass uds1-fail'); a.add(id, P_OK[k] ? 'uds1-pass' : 'uds1-fail'); });
        paint(a, TC_ALL, 'uds1-c-pal ' + P_TILES.join(' ') + ' ' + METER);
      }, wait: 4000 },
      { line: N3.at('alone'), say: 'A red border alone fails people who cannot see red well. Add an <b>icon and a text message</b>.', run: function (a) {
        a.text('uds1-c-side', hd('Not colour alone') + li('Top: only the border turns red.', 'uds1-warn') + li('Bottom: icon + message say what is wrong and how to fix it.', 'uds1-ok'));
        paint(a, TC_ALL, 'uds1-c-e1 uds1-c-e2 uds1-c-side');
      }, wait: 3800 },
      { line: N3.at('take', 'take1'), say: 'Keep the scale <b>small</b>, give every size and colour a role, and <b>check each pair</b> with a contrast tool.', run: function (a) {
        tLines(a, true);
        a.text('uds1-c-side', hd('Recap') + li('Type: ' + T_SIZES.join(' · ') + ' px') + li('Text contrast ≥ 4.5:1 · large text and UI ≥ 3:1') + li('Colour + icon + words for meaning.'));
        paint(a, TC_ALL, T_LINES.join(' ') + ' uds1-c-side uds1-c-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'uids-hierarchy': {
      facts: [['Visual hierarchy', 'The order in which the eye notices elements, set by size, weight, colour, space and position'],
        ['Primary action', 'The one action most people should take on a view; it gets the strongest style'],
        ['Proximity', 'Elements placed close together are seen as one group (a Gestalt principle)'],
        ['Squint test', 'Blur the design to check that only the most important parts still stand out']],
      pitfalls: ['Making everything bold or brightly coloured: when everything is loud, nothing stands out.',
        'Two or three filled buttons side by side, so users hesitate.',
        'Using size steps that are too small to notice (for example 14 px and 15 px).'],
      uses: ['Reviewing a landing page before launch: what should a visitor notice first?',
        'Settling design debates by agreeing on the one primary action per screen.'],
      interview: [{ q: 'How do you make one element stand out without adding more colour?', a: 'Use size, weight and space: make it larger or bolder, give it more space around it, and move it to where the eye lands first. Quieter neighbours also make it stand out.' },
        { q: 'What is the squint test?', a: 'Blur the screen or squint at it. If the heading and the main action still stand out, the hierarchy works; if everything turns into the same grey, it does not.' }]
    },
    'uids-spacing-grid': {
      facts: [['Spacing scale', 'A short list of allowed gaps, often on a 4 or 8 px base'],
        ['Gutter', 'The fixed gap between grid columns'],
        ['Column span', 'n columns + (n − 1) gutters'],
        ['12 columns', 'Splits evenly into 1, 2, 3, 4, 6 or 12 parts, which is why it is so common']],
      pitfalls: ['Adding “just one more” value (like 10 or 18 px) until the scale means nothing.',
        'Equal gaps inside and between groups, so labels float between fields.',
        'Drawing the grid in design files but not using the same numbers in code.'],
      uses: ['Spacing tokens such as space-2 = 8 px used in both design tools and CSS.',
        'Dashboard layouts where cards span 3, 4 or 6 columns.'],
      interview: [{ q: 'Why use a spacing scale instead of free values?', a: 'Fewer choices make work faster and pages more consistent. Reviews can check “is it on the scale?” instead of arguing about taste.' },
        { q: 'A 1200 px container has 12 columns and 24 px gutters. How wide is a column?', a: '(1200 − 11 × 24) ÷ 12 = 78 px.' }]
    },
    'uids-type-colour': {
      facts: [['Type scale', 'Sizes made by multiplying a base size by one ratio (for example 16 px × 1.25)'],
        ['Contrast ratio', '(lighter luminance + 0.05) ÷ (darker luminance + 0.05); 1:1 to 21:1'],
        ['WCAG AA text', 'At least 4.5:1 for normal text and 3:1 for large text (about 24 px, or 18.66 px bold)'],
        ['Non-text contrast', 'Icons, input borders and focus indicators need at least 3:1 against what is next to them']],
      pitfalls: ['Light grey placeholder or helper text that fails contrast.',
        'Picking a brand colour first and finding out later that white text on it fails.',
        'Showing errors only by turning a border red.'],
      uses: ['Checking every text and background pair in a palette before it becomes a token.',
        'Defining text roles (body, h1–h3, caption) that design and code both use.'],
      interview: [{ q: 'What contrast does normal body text need under WCAG AA?', a: 'At least 4.5:1 against its background. Large text and meaningful non-text elements such as icons and focus rings need at least 3:1.' },
        { q: 'Why do teams use a modular type scale?', a: 'It gives a small set of sizes with clear steps between them, so hierarchy is visible and nobody invents in-between sizes.' }]
    }
  });
})();
