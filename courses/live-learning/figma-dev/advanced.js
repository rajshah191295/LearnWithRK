/* Figma for Developers track: Advanced lessons (level 'adv'): variables, modes and tokens; responsive rules
 * from two frames; Dev Mode, compare changes and Code Connect. Stage is 800 x 450 px; NOTES panel on the right.
 * Notes rows are [key, text]; steps find their lines by key, so translations never drift.
 * Every step paints its full end state (`when` + view(a, k)), so a jump looks exactly like playback.
 * Classes and ids: fgd3-* (advanced.css); shared fgd-* pieces live in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var cls = function (a, ids, c, on) { if (on) a.add(ids, c); else a.rm(ids, c); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        return [].map.call(arguments, function (k) {
          var i = keys.indexOf(k);
          if (i < 0) throw new Error(name + ': no note line ' + k);
          return i;
        });
      }
    };
  };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.when);
    S.push({
      level: 'adv', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag, code: o.n.code, html: o.html,
      steps: o.steps.map(function (st, k) {
        return {
          line: st.line, say: st.say, wait: st.wait || 3400,
          run: function (a) {
            ids.forEach(function (id) {
              var r = o.when[id];
              if (k >= r[0] && (r[1] === undefined || k <= r[1])) a.show(id); else a.hide(id);
            });
            if (o.view) o.view(a, k);
            if (st.fx) st.fx(a);
          }
        };
      })
    });
  };
  var lines = function (pre, rows) {
    return rows.map(function (t, k) { return '<div class="fgd-ln" id="' + pre + k + '">' + t + '</div>'; }).join('');
  };

  /* ======================= 1. Variables, Modes and Design Tokens ======================= */
  var vrN = notes('fd-variables', [
    ['h1', '# Variables, Modes and Design Tokens'],
    ['p1', 'A variable is a named, reusable value'],
    ['s1', ''],
    ['h2', '# Two layers'],
    ['p2', '- Primitives: blue/600 = #2563EB'],
    ['p3', '- Semantic: color/bg/brand → blue/600'],
    ['p4', '- Layers use the semantic name'],
    ['s2', ''],
    ['h3', '# Modes'],
    ['p5', '- One variable, a value per mode'],
    ['p6', '- Light / Dark, brands, languages'],
    ['s3', ''],
    ['h4', '# Types'],
    ['p7', '- Color, number, string, boolean'],
    ['s4', ''],
    ['h5', '# To code'],
    ['p8', '- Variables become CSS custom properties'],
    ['p9', '- Code syntax shows the name you use'],
    ['s5', ''],
    ['h6', '# Takeaway'],
    ['p10', '- Build with names, not hex codes']
  ]);
  var PRIM = [['blue/600', '#2563EB'], ['blue/300', '#93C5FD'], ['gray/900', '#111827'], ['white', '#FFFFFF']];
  var SEM = [['color/bg/brand', 'blue/600', 'blue/300'], ['color/text/on-brand', 'white', 'gray/900']];
  var hex = function (name) { for (var i = 0; i < PRIM.length; i++) if (PRIM[i][0] === name) return PRIM[i][1]; throw new Error('fd-variables: no primitive ' + name); };
  var resolve = function (sem, dark) { return hex(SEM[sem][dark ? 2 : 1]); };
  if (resolve(0, false) !== '#2563EB' || resolve(0, true) !== '#93C5FD' || resolve(1, true) !== '#111827') throw new Error('fd-variables: data drifted');
  var VR_CSS = [':root {', '  --color-bg-brand: var(--blue-600);', '}', '[data-theme="dark"] {', '  --color-bg-brand: var(--blue-300);', '}', '.btn { background: var(--color-bg-brand); }'];
  var sw = function (h) { return '<i class="fgd3-sw" style="background:' + h + '"></i> '; };
  lesson({
    id: 'fd-variables', title: 'Variables, Modes and Design Tokens', pillar: 'Tokens', file: 'variables.md',
    tag: 'Primitives hold values, <b>semantic variables</b> give them meaning, and <b>modes</b> switch them: your CSS custom properties.',
    n: vrN,
    html:
      I('fgd3-vr-pv', 30, 40, '<span class="fgd-flabel">Preview</span><div class="fgd3-pvbox"><span class="fgd3-mode" id="fgd3-vr-md">Mode: Light</span>' +
        '<span class="fgd3-btn" id="fgd3-vr-btn">Book now</span><span class="fgd-tag red" id="fgd3-vr-fill">#2563EB</span>' +
        '<span class="fgd-tag green" id="fgd3-vr-syn">var(--color-bg-brand)</span></div>', { w: 200, h: 170, cls: 'fgd-art fgd3-pv hidden' }) +
      I('fgd3-vr-prim', 250, 40, '<div class="hd">Primitives</div><div class="fgd3-var fgd3-one">' +
        PRIM.map(function (p, i) { return '<span id="fgd3-vr-p' + i + '">' + sw(p[1]) + p[0] + '</span><span>' + p[1] + '</span>'; }).join('') + '</div>', { w: 180, cls: 'card blue hidden' }) +
      I('fgd3-vr-sem', 450, 48, '<div class="hd">Semantic</div><div class="fgd3-var" id="fgd3-vr-grid"><span class="fgd3-th">name</span><span class="fgd3-th">Light</span>' +
        '<span class="fgd3-th" id="fgd3-vr-dh">Dark</span>' +
        SEM.map(function (s, i) {
          return '<span id="fgd3-vr-s' + i + '">' + s[0] + '</span><span id="fgd3-vr-l' + i + '">→ ' + s[1] + '</span><span id="fgd3-vr-d' + i + '">→ ' + s[2] + '</span>';
        }).join('') + '</div>', { w: 330, cls: 'card purple hidden' }) +
      I('fgd3-vr-css', 30, 222, '<div class="hd">CSS custom properties</div><div class="fgd-code">' + lines('fgd3-vr-c', VR_CSS) + '</div>', { w: 380, cls: 'card green hidden' }) +
      I('fgd3-vr-types', 430, 222, '<div class="hd">Variable types</div><div class="fgd3-types">' +
        '<span class="chip purple">color</span><span class="chip blue">number</span><span class="chip green">string</span><span class="chip amber">boolean</span></div>' +
        '<div class="field"><i>radius/md</i><b>8</b></div><div class="field"><i>space/400</i><b>16</b></div>', { w: 350, cls: 'card gray hidden' }) +
      moral('fgd3-vr-moral', 'Build with names, not hex codes'),
    when: {
      'fgd3-vr-pv': [0], 'fgd3-vr-prim': [1], 'fgd3-vr-sem': [2], 'fgd3-vr-types': [6], 'fgd3-vr-css': [7], 'fgd3-vr-moral': [9]
    },
    view: function (a, k) {
      var dark = k === 5 || k === 6;
      cls(a, 'fgd3-vr-pv', 'fgd3-dark', dark);
      a.text('fgd3-vr-md', dark ? 'Mode: Dark' : 'Mode: Light');
      a.css('fgd3-vr-btn', 'background', resolve(0, dark));
      a.css('fgd3-vr-btn', 'color', resolve(1, dark));
      a.text('fgd3-vr-fill', k >= 3 ? 'color/bg/brand' : '#2563EB');
      a.rm('fgd3-vr-fill', 'red purple'); a.add('fgd3-vr-fill', k >= 3 ? 'purple' : 'red');
      cls(a, 'fgd3-vr-syn', 'fgd-off', k < 8);
      cls(a, 'fgd3-vr-fill', 'fgd-off', k >= 8);
      cls(a, 'fgd3-vr-dh fgd3-vr-d0 fgd3-vr-d1', 'fgd-off', k < 4);
      cls(a, 'fgd3-vr-grid', 'fgd3-one', k < 4);
      cls(a, 'fgd3-vr-p0', 'fgd3-hit', k === 1 || k === 2 || k === 3);
      cls(a, 'fgd3-vr-p1', 'fgd3-hit', dark);
      cls(a, 'fgd3-vr-s0', 'fgd3-hit', k >= 2 && k <= 5);
      cls(a, 'fgd3-vr-l0', 'fgd3-hit', k === 2 || k === 3);
      cls(a, 'fgd3-vr-d0 fgd3-vr-d1', 'fgd3-hit', dark);
      VR_CSS.forEach(function (t, i) { cls(a, 'fgd3-vr-c' + i, 'fgd-on', (k === 7 && (i === 1 || i === 4)) || (k === 8 && i === 6)); });
    },
    steps: [
      { line: vrN.at('h1'), say: 'The button fill is typed in as <b>#2563EB</b>. Fifty screens later, changing the brand blue means a search-and-replace hunt.' },
      { line: vrN.at('p1', 'h2', 'p2'), say: '<b>Primitive variables</b> name the raw palette: blue/600 is #2563EB. Now the value lives in one place.' },
      { line: vrN.at('p3'), say: 'A <b>semantic variable</b> says what the colour is for: color/bg/brand points to (aliases) blue/600.', wait: 3600 },
      { line: vrN.at('p4'), say: 'The button now uses <b>color/bg/brand</b>, not the hex. In Dev Mode you see the variable name, which is what you should build with.', wait: 3800 },
      { line: vrN.at('h3', 'p5'), say: 'Add <b>modes</b> to the semantic collection: Light and Dark. One variable, one value per mode.' },
      { line: vrN.at('p6'), say: 'Switch the frame to <b>Dark</b>: the brand fill becomes blue/300 and the label gray/900. No layer was edited; only the mode changed.', wait: 3800 },
      { line: vrN.at('h4', 'p7'), say: 'Variables are not only colours: <b>number</b> (radius, spacing), <b>string</b> and <b>boolean</b> too. radius/md = 8, space/400 = 16.', wait: 3600 },
      { line: vrN.at('h5', 'p8'), say: 'In code they become <b>CSS custom properties</b>. Each mode is a selector that sets the same property to another value.', wait: 3600 },
      { line: vrN.at('p9'), say: 'Designers can set a <b>code syntax</b> per variable, so Dev Mode shows <b>var(--color-bg-brand)</b>: the exact name in your code.', wait: 3600 },
      { line: vrN.at('h6', 'p10'), say: 'Build with <b>names</b>, not hex codes.' }
    ]
  });

  /* ======================= 2. From Two Frames to Responsive Rules ======================= */
  var rsN = notes('fd-responsive', [
    ['h1', '# From Two Frames to Responsive Rules'],
    ['p1', 'Designs show a few widths: 375 and 1440'],
    ['p2', 'You build every width in between'],
    ['s1', ''],
    ['h2', '# Find the rule'],
    ['p3', '- Inspect: card width, gap, max width'],
    ['p4', '- Ask: what is the smallest card?'],
    ['s2', ''],
    ['h3', '# This grid'],
    ['p5', '- Card at least 280, gap 24, padding 24'],
    ['p6', '- Content at most 1200 wide'],
    ['p7', '- Columns = content + 24, divided by 304, rounded down'],
    ['s3', ''],
    ['h4', '# In CSS'],
    ['p8', '- Grid: auto-fill columns, each minmax 280px to 1fr'],
    ['p9', '- Auto layout wrap = flex-wrap: wrap'],
    ['s4', ''],
    ['h5', '# Takeaway'],
    ['p10', '- Ask for rules, not more frames']
  ]);
  var MIN = 280, GAPR = 24, SIDE = 24, MAXC = 1200, SCV = 0.4;
  var content = function (w) { return Math.min(w - 2 * SIDE, MAXC); };
  var cols = function (w) { return Math.floor((content(w) + GAPR) / (MIN + GAPR)); };
  var VW = [375, 768, 1024, 1440];
  if (cols(375) !== 1 || cols(768) !== 2 || cols(1024) !== 3 || cols(1440) !== 4 || (MAXC - 3 * GAPR) / 4 !== 282) throw new Error('fd-responsive: data drifted');
  var STEP_W = [0, 0, 0, 375, 768, 1024, 1440, 1440, 1440, 1440];
  var RS_CSS = ['.grid {', '  display: grid; gap: 24px;', '  grid-template-columns:', '    repeat(auto-fill, minmax(280px, 1fr));', '  max-width: 1200px; padding: 0 24px;', '}'];
  lesson({
    id: 'fd-responsive', title: 'From Two Frames to Responsive Rules', pillar: 'Responsive', file: 'responsive.md',
    tag: 'Two frames are two <b>samples</b>. Find the rule behind them, and the grid works at <b>every width</b>.',
    n: rsN,
    html:
      I('fgd3-rs-m', 30, 52, '<span class="fgd-flabel">Mobile 375</span><i></i><i></i><i></i>', { w: 44, h: 88, cls: 'fgd3-thumb hidden' }) +
      I('fgd3-rs-d', 116, 52, '<span class="fgd-flabel">Desktop 1440</span><i></i><i style="width:60%"></i>', { w: 136, h: 88, cls: 'fgd3-thumb hidden' }) +
      I('fgd3-rs-q', 266, 50, 'And at 768? At 1024? The file does not say.', { w: 330, cls: 'fgd3-bub hidden' }) +
      I('fgd3-rs-css', 264, 34, '<div class="hd">CSS</div><div class="fgd-code">' + lines('fgd3-rs-c', RS_CSS) + '</div>', { w: 344, cls: 'card green hidden' }) +
      I('fgd3-rs-vp', 30, 192, '<div class="fgd3-vpbar" id="fgd3-rs-bar"></div><div class="fgd3-cells" id="fgd3-rs-cells"></div>', { w: 150, h: 180, cls: 'fgd-art fgd3-vp hidden' }) +
      I('fgd3-rs-rule', 614, 48, '<div class="hd">Rule</div>' +
        '<div class="field"><i>card min</i><b>' + MIN + '</b></div><div class="field"><i>gap · side</i><b>' + GAPR + ' · ' + SIDE + '</b></div>' +
        '<div class="field"><i>max</i><b>' + MAXC + '</b></div>', { w: 170, cls: 'card purple hidden' }) +
      I('fgd3-rs-tbl', 614, 206, '<div class="hd">width → cols</div>' +
        VW.map(function (w, i) { return '<div class="field" id="fgd3-rs-t' + i + '"><i>' + w + '</i><b>' + cols(w) + '</b></div>'; }).join(''), { w: 170, cls: 'card blue fgd3-tbl hidden' }) +
      moral('fgd3-rs-moral', 'Ask for the rules, not for more frames'),
    when: {
      'fgd3-rs-m': [0], 'fgd3-rs-d': [0], 'fgd3-rs-q': [1, 6], 'fgd3-rs-rule': [2], 'fgd3-rs-vp': [3], 'fgd3-rs-tbl': [3], 'fgd3-rs-css': [7], 'fgd3-rs-moral': [9]
    },
    view: function (a, k) {
      var w = STEP_W[k] || 375, n = cols(w), c = content(w);
      a.css('fgd3-rs-vp', 'width', Math.round(w * SCV) + 'px');
      a.text('fgd3-rs-bar', 'viewport ' + w + ' · ' + n + (n === 1 ? ' column' : ' columns'));
      var cells = '';
      for (var i = 0; i < n * 2; i++) cells += '<b></b>';
      a.text('fgd3-rs-cells', cells);
      a.css('fgd3-rs-cells', 'width', (c * SCV).toFixed(1) + 'px');
      a.css('fgd3-rs-cells', 'grid-template-columns', 'repeat(' + n + ', 1fr)');
      VW.forEach(function (v, i) {
        cls(a, 'fgd3-rs-t' + i, 'fgd-off', v > w);
        cls(a, 'fgd3-rs-t' + i, 'fgd-sel', v === w && k <= 6);
      });
      cls(a, 'fgd3-rs-d', 'fgd-sel', k === 2);
      RS_CSS.forEach(function (t, i) { cls(a, 'fgd3-rs-c' + i, 'fgd-on', k === 7 && (i === 3 || i === 4)); });
    },
    steps: [
      { line: rsN.at('h1', 'p1'), say: 'The designer hands over two frames: <b>Mobile 375</b> and <b>Desktop 1440</b>. Users will open every width in between.' },
      { line: rsN.at('p2'), say: 'What should happen at 768 or 1024? Two frames are only <b>samples</b>. Your job is to find the rule behind them.' },
      { line: rsN.at('h2', 'p3', 'p4'), say: 'Inspect the desktop: content max <b>' + MAXC + '</b>, gap ' + GAPR + ', cards ' + (MAXC - 3 * GAPR) / 4 + ' wide. Ask the designer for the smallest card: <b>' + MIN + '</b>.', wait: 4000 },
      { line: rsN.at('h3', 'p5'), say: 'At <b>375</b>: content is 375 − 48 = ' + content(375) + '. Only <b>1</b> card of ' + MIN + ' fits.' },
      { line: rsN.at('p7'), say: 'At <b>768</b>: (' + content(768) + ' + 24) ÷ 304 = ' + ((content(768) + 24) / 304).toFixed(2) + ', so <b>2</b> columns. No designer drew this width.', wait: 3800 },
      { line: rsN.at('p7'), say: 'At <b>1024</b>: (' + content(1024) + ' + 24) ÷ 304 = ' + ((content(1024) + 24) / 304).toFixed(2) + ', so <b>3</b> columns.' },
      { line: rsN.at('p6', 'p7'), say: 'At <b>1440</b> the content stops at ' + MAXC + ': (' + MAXC + ' + 24) ÷ 304 = ' + ((MAXC + 24) / 304).toFixed(2) + ', <b>4</b> columns, exactly the desktop frame.', wait: 3800 },
      { line: rsN.at('h4', 'p8'), say: 'CSS grid does this maths for you: <b>repeat(auto-fill, minmax(280px, 1fr))</b> with a max width. One rule, every width.', wait: 3800 },
      { line: rsN.at('p9'), say: 'In Figma, horizontal auto layout can <b>wrap</b>, like flex-wrap. When a designer uses it, the rule is already in the file.', wait: 3600 },
      { line: rsN.at('h5', 'p10'), say: 'Ask for the <b>rules</b>, not for more frames.' }
    ]
  });

  /* ======================= 3. Dev Mode, Compare Changes and Code Connect ======================= */
  var dmN = notes('fd-dev-mode', [
    ['h1', '# Dev Mode, Compare and Code Connect'],
    ['p1', 'Dev Mode is the developer view of a file'],
    ['p2', 'Shift + D turns it on and off'],
    ['s1', ''],
    ['h2', '# Know what to build'],
    ['p3', '- Ready for dev: this part is done'],
    ['p4', '- Other areas may still change'],
    ['p5', '- Compare changes: what moved since then'],
    ['s2', ''],
    ['h3', '# Code panel'],
    ['p6', '- Snippets describe one layer'],
    ['p7', '- Fixed widths come from the frame size'],
    ['p8', '- Code Connect shows your real component'],
    ['s3', ''],
    ['h4', '# Talk in the file'],
    ['p9', '- Annotations hold rules and behaviour'],
    ['p10', '- Copy a link to the layer for the ticket'],
    ['s4', ''],
    ['h5', '# Takeaway'],
    ['p11', '- Build from ready parts, use your components']
  ]);
  var DIFF = [['Padding', '16', '20'], ['Label', 'Pay', 'Pay now'], ['Fill', 'hex', 'color/bg/brand']];
  if (DIFF.length !== 3) throw new Error('fd-dev-mode: data drifted');
  var GEN = ['width: 343px;', 'height: 48px;', 'padding: 12px 20px;', 'border-radius: 8px;', 'background: var(--color-bg-brand);'];
  var CC = ['&lt;Button', '  variant="primary"', '  size="lg"', '  fullWidth', '&gt;Pay now&lt;/Button&gt;'];
  lesson({
    id: 'fd-dev-mode', title: 'Dev Mode, Compare and Code Connect', pillar: 'Handoff', file: 'dev-mode.md',
    tag: 'Build only what is <b>ready for dev</b>, check what changed, and let <b>Code Connect</b> show your real components.',
    n: dmN,
    html:
      I('fgd3-dm-bar', 30, 14, '<div class="fgd3-modebar"><span id="fgd3-dm-m0">Design</span><span id="fgd3-dm-m1">Dev Mode</span></div>', { cls: 'hidden' }) +
      I('fgd3-dm-file', 30, 52, '<div class="hd">Page: Checkout</div>' +
        '<div class="fgd3-sec" id="fgd3-dm-s0"><b>Checkout v2 <span class="fgd-tag green" id="fgd3-dm-rd">Ready for dev</span></b><div class="fgd3-mini"><i></i><i></i><i></i></div></div>' +
        '<div class="fgd3-sec" id="fgd3-dm-s1"><b>Explorations</b><div class="fgd3-mini"><i></i><i></i></div></div>' +
        '<div class="fgd3-sec" id="fgd3-dm-s2"><b>Archive</b><div class="fgd3-mini"><i></i></div></div>', { w: 230, cls: 'card gray hidden' }) +
      I('fgd3-dm-pin', 104, 120, 'Disable until the form is valid', { w: 150, cls: 'fgd3-pin hidden' }) +
      I('fgd3-dm-diff', 285, 52, '<div class="hd">Compare changes</div>' +
        DIFF.map(function (d, i) { return '<div class="field" id="fgd3-dm-d' + i + '"><i>' + d[0] + '</i><b><s>' + d[1] + '</s> → <em>' + d[2] + '</em></b></div>'; }).join(''),
        { w: 245, cls: 'card amber fgd3-diff hidden' }) +
      I('fgd3-dm-gen', 548, 52, '<div class="hd">Code · CSS</div><div class="fgd-code">' + lines('fgd3-dm-g', GEN) + '</div>', { w: 234, cls: 'card blue hidden' }) +
      I('fgd3-dm-cc', 548, 52, '<div class="hd">Code Connect · React</div><div class="fgd-code">' + lines('fgd3-dm-k', CC) + '</div>', { w: 234, cls: 'card green hidden' }) +
      I('fgd3-dm-tk', 285, 236, '<div class="hd">Ticket FE-214</div><div class="fgd-note">Pay button: padding 20, label "Pay now"</div>' +
        '<div class="fgd-code"><div class="fgd-ln">figma.com/design/…?node-id=12-345</div></div>', { w: 300, cls: 'card purple hidden' }) +
      moral('fgd3-dm-moral', 'Build from ready parts, with your real components'),
    when: {
      'fgd3-dm-bar': [0], 'fgd3-dm-file': [0], 'fgd3-dm-diff': [2], 'fgd3-dm-gen': [4, 5], 'fgd3-dm-cc': [6], 'fgd3-dm-pin': [7], 'fgd3-dm-tk': [8], 'fgd3-dm-moral': [9]
    },
    view: function (a, k) {
      cls(a, 'fgd3-dm-m0', 'fgd3-act', false);
      cls(a, 'fgd3-dm-m1', 'fgd3-act', true);
      cls(a, 'fgd3-dm-s0', 'fgd3-ready', k >= 1);
      cls(a, 'fgd3-dm-rd', 'fgd-off', k < 1);
      cls(a, 'fgd3-dm-s1 fgd3-dm-s2', 'fgd3-dim', k >= 1);
      DIFF.forEach(function (d, i) { cls(a, 'fgd3-dm-d' + i, 'fgd-sel', (k === 3 && i === 0) || (k === 8 && i < 2)); });
      cls(a, 'fgd3-dm-g0', 'fgd3-warn', k === 5);
      cls(a, 'fgd3-dm-g2', 'fgd-on', k === 4);
      CC.forEach(function (t, i) { cls(a, 'fgd3-dm-k' + i, 'fgd-on', k === 6 && i >= 1 && i <= 3); });
    },
    steps: [
      { line: dmN.at('h1', 'p1', 'p2'), say: 'Press <b>Shift + D</b> to switch the file into <b>Dev Mode</b>: the same canvas, set up for inspecting and code.' },
      { line: dmN.at('h2', 'p3', 'p4'), say: 'Only <b>Checkout v2</b> is marked <b>Ready for dev</b>. Explorations and the archive may still change, so you do not build them.', wait: 3800 },
      { line: dmN.at('p5'), say: 'Later the designer tweaks the screen. <b>Compare changes</b> lists exactly what moved since it was marked ready: ' + DIFF.length + ' changes.', wait: 3600 },
      { line: dmN.at('p5'), say: 'Padding went from <b>16 to 20</b>. Small, easy to miss by eye, and exactly the kind of change that a diff catches.' },
      { line: dmN.at('h3', 'p6'), say: 'Select the button: the code panel shows a <b>CSS snippet</b> for this one layer. Padding and radius are handy to copy.' },
      { line: dmN.at('p7'), say: 'But <b>width: 343px</b> only comes from the mobile frame. The snippet describes a layer, not your layout. Do not paste it blindly.', wait: 3800 },
      { line: dmN.at('p8'), say: 'With <b>Code Connect</b>, your team maps the Figma component to the code component. Now the panel shows real usage: <b>&lt;Button variant="primary"&gt;</b>.', wait: 4000 },
      { line: dmN.at('h4', 'p9'), say: '<b>Annotations</b> carry what a picture cannot: "Disable until the form is valid". Read them before you estimate.', wait: 3600 },
      { line: dmN.at('p10'), say: 'Copy a <b>link to the layer</b> into the ticket. The node-id in the URL opens exactly this button for the reviewer.', wait: 3600 },
      { line: dmN.at('h5', 'p11'), say: 'Build from <b>ready</b> parts, with your real components.' }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fd-variables': {
      facts: [
        ['Collection', 'A group of variables; it can have several modes (for example Light and Dark)'],
        ['Alias', 'A variable whose value points to another variable instead of a raw value'],
        ['Mode', 'One column of values in a collection; a frame chooses which mode it uses'],
        ['Design token', 'A named design decision stored as data, often exported to JSON and code']
      ],
      pitfalls: [
        'Building with primitive names (blue-600) in components, so a theme change means editing every file.',
        'Different names in Figma and code, so nobody can tell which token is which.',
        'Copying the hex from the inspect panel when a variable is bound to the layer.'
      ],
      uses: [
        'Light and dark themes from one set of components.',
        'White-label products: one mode per brand.',
        'Spacing and radius scales shared by design and code.'
      ],
      interview: [
        { q: 'Why have both primitive and semantic tokens?', a: 'Primitives name the palette; semantic tokens name the purpose. Components use semantic tokens, so a theme or brand change only remaps the aliases.' },
        { q: 'How would you turn Figma modes into CSS?', a: 'One custom property per semantic variable, with a selector per mode, such as :root for light and [data-theme="dark"] for dark, that sets new values.' }
      ]
    },
    'fd-responsive': {
      facts: [
        ['Breakpoint frames', 'Common widths in files: 375 or 390 for phones, 768 for tablets, 1440 for desktop'],
        ['auto-fill + minmax', 'CSS grid makes as many columns as fit, each at least the minimum'],
        ['Max content width', 'Content stops growing at a limit and centres on wider screens'],
        ['Auto layout wrap', 'Horizontal auto layout can wrap items onto new lines']
      ],
      pitfalls: [
        'Building one fixed layout per frame and jumping between them at breakpoints.',
        'Treating a measured card width (282) as fixed instead of the result of a rule.',
        'Never testing the widths nobody drew, like 900 or 1100.'
      ],
      uses: [
        'Product grids, dashboards and card lists.',
        'Asking better questions in handoff: "what is the minimum card size?"'
      ],
      interview: [
        { q: 'You get only mobile and desktop designs. How do you build the tablet layout?', a: 'Find the rules (minimum sizes, gaps, max width), build them with flexible CSS, check the widths in between, and confirm odd cases with the designer.' },
        { q: 'How many 280 px columns with 24 px gaps fit in 1200 px?', a: 'floor((1200 + 24) / 304) = 4 columns, each 282 px wide.' }
      ]
    },
    'fd-dev-mode': {
      facts: [
        ['Dev Mode', 'The developer view of a Figma file: inspect, code snippets, statuses and changes'],
        ['Ready for dev', 'A status a designer puts on a section or frame when it can be built'],
        ['Compare changes', 'Shows what changed in a frame since it was marked ready'],
        ['Code Connect', 'Links Figma components to code components, so Dev Mode shows real code usage']
      ],
      pitfalls: [
        'Pasting generated snippets with fixed widths and absolute values into production code.',
        'Building explorations that were never marked ready.',
        'Re-reading the whole screen by eye after an update instead of checking the change list.'
      ],
      uses: [
        'Sprint handoff: only "ready" sections go into the backlog.',
        'Linking each ticket to the exact layer with a node-id URL.',
        'Design system teams use Code Connect so product teams copy the right component.'
      ],
      interview: [
        { q: 'Should you copy CSS from the Dev Mode code panel?', a: 'Use it for values such as padding, radius and colours, but not for layout: fixed widths and positions describe one frame, not your responsive component.' },
        { q: 'What does Code Connect solve?', a: 'It shows your real component and props in Dev Mode instead of generated CSS, so developers reuse the design system instead of rebuilding it.' }
      ]
    }
  });
})();
